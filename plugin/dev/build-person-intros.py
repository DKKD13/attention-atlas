#!/usr/bin/env python3.12
"""研究员介绍: a 2–4 sentence Chinese intro per researcher for the Atlas page (#person-<id>).

  build-person-intros.py run      [--hub DB | --hub-ssh HOST:PATH --people a,b] [--people a,b] [--limit N] [--workers 32] [--redo a,b] [--strict] [--dry]
  build-person-intros.py build-js <out .js> [--graph web/data/graph.js]

run: reads the researcher hub read-only (sqlite immutable mode; data/hub.db is never written) and the item digests
(out/digests.jsonl, joined on uid), and asks the free-tokens gateway of Kimi Code (key read from ~/.kimi-code/config.toml
[providers.free-tokens_chat-completions], never printed) for one intro per person, 32 at a time.
  - Someone with a portrait in the hub: the model condenses the portrait (summary, career, directions, key works,
    recent) and may use nothing else. by = "模型生成 · 依据人物画像".
  - Everyone else: the model gets name, organisation, affiliations, the hub's inclusion evidence, channels, label and
    tag counts, and up to 12 items (recent first-hand plus representative papers / repos / releases), each as title +
    Chinese summary. by = "模型生成 · <model>".
Appends one line per person to out/person-intros.jsonl {id, text, by, model, at, n_items, src} and the exact input to
out/person-intro-inputs.jsonl. Resumable (ids already in the JSONL are skipped; --redo regenerates listed ids, the last
line for an id wins). Progress in out/person-intros-progress.json, failures in out/person-intros-failures.jsonl.
Touch out/person-intros.STOP to stop gracefully. Backs off on 429 / 5xx; no temperature is sent (the gateway allows
only the default).

build-js: writes web/data/person-intros.js from the JSONL:
  window.ATLAS_PERSON_INTROS = { "<id>": { "text": "…", "by": "…", "at": "YYYY-MM-DD" } };
keyed by hub person id, plus the agent page id (web/data/graph.js people) where that differs, matched the way
app.js's hubPerson() does (id, name parts, handle; lower-cased, spaces . - _ removed).
"""
import argparse, json, os, random, re, sqlite3, sys, threading, time, tomllib, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE = os.environ.get("ATLAS_INTRO_BASE_URL", "")  # empty: base_url of the same Kimi Code provider the key comes from
MODELS = ["coding-model-1217-yunchang", "coding-model-1217-xuande"]
HOME = os.path.expanduser("~")
HUB = f"{HOME}/Documents/researcher-hub/data/hub.db"
OUTDIR = f"{HOME}/Documents/atlas-digests/out"
DIGESTS = f"{OUTDIR}/digests.jsonl"
OUT = f"{OUTDIR}/person-intros.jsonl"
INPUTS = f"{OUTDIR}/person-intro-inputs.jsonl"
FAILS = f"{OUTDIR}/person-intros-failures.jsonl"
PROG = f"{OUTDIR}/person-intros-progress.json"
STOP = f"{OUTDIR}/person-intros.STOP"

RULES = """写 2 到 4 句中文，合计不超过 160 字，依次交代：这个人是谁（机构、职位或身份，材料里没有就不写）；主要研究方向；代表工作（写出具体的论文、模型、项目或代码库名）；最近在关注或在做什么（材料里有日期就以最近的为准）。
只用下面给的事实。不补充材料里没有的经历、头衔、学校、年份、数字、合作者或评价；不要根据名气或常识推断；作者自报的结果不要写成定论；材料不够就少写一句，不要凑。人名、机构名、模型名、论文名保持原样。
禁用词和句式（一个都不能出现）：深耕、致力于、专注于、领军、顶尖、知名、杰出、卓越、引领、赋能、开创性、重要贡献、业界、值得一提、此外、总之、重磅、颠覆；破折号「——」；「不是…而是…」；「不仅…还/更…」；「是…的重要力量」。不要用「他」「她」指代本人（材料没有给出性别），需要时重复名字或省略主语。不要用比喻、口号和夸张形容，一句话只讲一件事。
只输出 JSON：{"text": "简介"}"""
PROMPT_ITEMS = "你为投研页面写研究员简介。读者是中文投资研究员，要一眼知道这个人是谁、做什么方向、代表作是什么、最近在看什么。\n" + RULES
PROMPT_PORTRAIT = ("你为投研页面写研究员简介。读者是中文投资研究员。下面是资料库为此人整理好的画像，把它压缩成简介，"
                   "只能用画像里写到的事实。\n" + RULES)
STRICT = ("\n\n额外要求（严格模式）：每一个事实都必须能在输入里找到原文依据；输入里没有出现的职位、机构、年份、数字、作品名、"
          "合作者一律不写；拿不准的宁可删掉。一句只写一个事实，禁用词表里的词一个都不能出现。写完逐句对照输入自查一遍再输出。")
PORTRAIT_BY = "模型生成 · 依据人物画像"
BANNED = re.compile(r"深耕|致力于|专注于|领军|顶尖|知名|杰出|卓越|引领|赋能|开创性|重要贡献|业界|值得一提|此外|总之|——"
                    r"|不是[^。！？]{0,40}而是|不仅[^。！？]{0,40}(还|更)|是[^。！？]{0,30}的重要力量|(?<!其)[他她]")

ap = argparse.ArgumentParser()
ap.add_argument("cmd", choices=["run", "build-js"])
ap.add_argument("js", nargs="?", help="build-js: output .js path")
ap.add_argument("--graph", default="", help="build-js: graph.js for agent page id aliases")
ap.add_argument("--people", default="")
ap.add_argument("--hub", default=HUB, help="hub db path (opened read-only)")
ap.add_argument("--hub-ssh", default="", help="HOST:PATH of a hub db on another machine: pulls only the --people rows over ssh, read-only")
ap.add_argument("--redo", default="", help="regenerate these ids even if present")
ap.add_argument("--strict", action="store_true", help="add the strict no-new-facts instruction")
ap.add_argument("--limit", type=int, default=0)
ap.add_argument("--workers", type=int, default=32)
ap.add_argument("--dry", action="store_true", help="print the input for the first person and stop")
a = ap.parse_args()

lock = threading.Lock()


def provider():
    cfg = tomllib.load(open(f"{HOME}/.kimi-code/config.toml", "rb"))
    return cfg["providers"]["free-tokens_chat-completions"]


def key():
    return provider()["api_key"]


def base():
    return (BASE or provider()["base_url"]).rstrip("/")


def chat(model, messages, k, max_tokens=2500):
    body = {"model": model, "messages": messages, "max_tokens": max_tokens}  # no temperature: the gateway allows only 1
    req = urllib.request.Request(base() + "/chat/completions", data=json.dumps(body).encode(),
                                 headers={"Authorization": f"Bearer {k}", "content-type": "application/json"})
    delay = 5
    for attempt in range(6):
        try:
            r = json.load(urllib.request.urlopen(req, timeout=240))
            c = r["choices"][0]
            out = c["message"].get("content") or ""
            if not out.strip() and c.get("finish_reason") == "length" and max_tokens < 8000:
                return chat(model, messages, k, 8000)  # the budget went to thinking: once more with room
            if not out.strip():
                raise RuntimeError(f"empty answer (finish_reason={c.get('finish_reason')})")
            return out
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and attempt < 5:
                with lock:
                    STATS["http_retry"][str(e.code)] = STATS["http_retry"].get(str(e.code), 0) + 1
                time.sleep(delay + random.random() * 3); delay = min(delay * 2, 120); continue
            raise RuntimeError(f"http {e.code}")
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if attempt < 3:
                time.sleep(delay); delay = min(delay * 2, 60); continue
            raise RuntimeError(type(e).__name__)
    raise RuntimeError("gave up")


def parse(text):
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip())
    m = re.search(r"\{.*\}", text, re.S)
    return json.loads(m.group(0) if m else text)


def J(v, d):
    try:
        return json.loads(v) if v else d
    except ValueError:
        return d


def norefs(x):
    """drop refs / source urls from portrait parts: the model does not need them and they bloat the prompt"""
    if isinstance(x, dict):
        return {k: norefs(v) for k, v in x.items() if k not in ("refs", "ref", "source") and v not in (None, "", [])}
    if isinstance(x, list):
        return [norefs(v) for v in x]
    return x


def portrait_input(row, pt):
    pid, name, zh, org = row[:4]
    keep = {k: norefs(pt.get(k)) for k in ("summary", "resume", "directions", "key_works", "recent") if pt.get(k)}
    if isinstance(keep.get("resume"), dict):  # education and career are identity; honours stay too
        keep["resume"] = {k: v for k, v in keep["resume"].items() if v}
    for k, n in (("key_works", 6), ("recent", 4), ("directions", 6)):
        if isinstance(keep.get(k), list):
            keep[k] = keep[k][:n]
    return {"name": name, "name_zh": zh, "org": org, "portrait": keep}


def items_input(con, row, digests):
    pid, name, zh, org, aff, dirs, prof, incl, notes = row
    sel = ("SELECT i.uid, i.kind, i.title, substr(i.text,1,500), i.published_at, l.content, l.note, i.channel FROM items i "
           "LEFT JOIN item_labels l ON l.uid=i.uid WHERE i.person_id=? AND i.is_material=0 AND i.kind NOT IN ('repost','reply','comment') ")
    recent = con.execute(sel + "AND l.content='first_hand' ORDER BY i.published_at DESC LIMIT 6", (pid,)).fetchall()
    if len(recent) < 6:
        seen = {r[0] for r in recent}
        more = con.execute(sel + "ORDER BY i.published_at DESC LIMIT 20", (pid,)).fetchall()
        recent += [r for r in more if r[0] not in seen][: 6 - len(recent)]
    seen = {r[0] for r in recent}
    rep = con.execute(sel + "AND i.kind IN ('paper','repo','release','article','podcast','talk') "
                      "ORDER BY i.n_cites DESC, COALESCE(l.substance,0) DESC, (l.content='first_hand') DESC, i.published_at DESC LIMIT 30",
                      (pid,)).fetchall()
    rep = [r for r in rep if r[0] not in seen][: 12 - len(recent)]

    def one(r, why):
        uid, kind, title, text, at, content, note, ch = r
        s = digests.get(uid) or note or (text or "").strip()
        return {"why": why, "date": (at or "")[:10], "kind": kind, "channel": ch,
                "title": (title or (text or "").split("\n")[0])[:160], "summary": (s or "")[:320]}
    items = [one(r, "近期") for r in recent] + [one(r, "代表") for r in rep]
    chans = sorted({r[0] for r in con.execute("SELECT channel FROM channels WHERE person_id=?", (pid,))})
    labels = dict(con.execute("SELECT l.content, count(*) FROM items i JOIN item_labels l ON l.uid=i.uid WHERE i.person_id=? "
                              "GROUP BY 1 ORDER BY 2 DESC", (pid,)).fetchall())
    tags = {}
    for dim in ("direction", "topic"):
        tags[dim] = [v for v, _ in con.execute("SELECT t.value, count(*) n FROM items i JOIN item_tags t ON t.uid=i.uid "
                                               "WHERE i.person_id=? AND t.dim=? AND t.value!='none' GROUP BY 1 ORDER BY n DESC LIMIT 6",
                                               (pid, dim))]
    n_all = con.execute("SELECT count(*) FROM items WHERE person_id=? AND is_material=0", (pid,)).fetchone()[0]
    aff = [{k: x.get(k) for k in ("org", "title", "from", "to") if x.get(k)} for x in J(aff, []) if isinstance(x, dict)][:4]
    incl = [{k: x.get(k) for k in ("basis", "evidence", "date") if x.get(k)} for x in J(incl, []) if isinstance(x, dict)][:4]
    return {"name": name, "name_zh": zh, "org": org, "affiliations": aff, "directions": J(dirs, [])[:4],
            "inclusion_evidence": incl, "work": (J(prof, {}) or {}).get("work"), "notes": notes or None,
            "channels": chans, "item_count": n_all, "content_labels": labels, "tags": tags, "items": items}


def load_digests(uids):
    d = {}
    with open(DIGESTS, encoding="utf-8") as f:
        for line in f:
            u = line[9:line.find('"', 9)] if line.startswith('{"uid": "') else None
            if u in uids:
                try:
                    x = json.loads(line)
                    if x.get("summary"):
                        d[x["uid"]] = x["summary"]
                except ValueError:
                    pass
    return d


def done_ids(path):
    s = {}
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            try:
                x = json.loads(line); s[x["id"]] = x
            except (ValueError, KeyError):
                pass
    return s


STATS = {"started": time.strftime("%Y-%m-%dT%H:%M:%S"), "ok": 0, "failed": 0, "todo": 0, "http_retry": {}, "fails": []}


def save_progress():
    STATS["updated"] = time.strftime("%Y-%m-%dT%H:%M:%S")
    tmp = PROG + ".tmp"
    json.dump(STATS, open(tmp, "w"), ensure_ascii=False, indent=1)
    os.replace(tmp, PROG)


PULL = r"""
import json, os, sqlite3, sys
ids = sys.argv[2].split(",")
c = sqlite3.connect("file:" + os.path.expanduser(sys.argv[1]) + "?mode=ro", uri=True)
q = ",".join("?" * len(ids))
uids = "SELECT uid FROM items WHERE person_id IN (%s)" % q
out = {"schema": {}, "rows": {}}
for t, w in (("people", "id IN (%s)" % q), ("portraits", "person_id IN (%s)" % q), ("channels", "person_id IN (%s)" % q),
             ("items", "person_id IN (%s)" % q), ("item_labels", "uid IN (%s)" % uids), ("item_tags", "uid IN (%s)" % uids),
             ("item_digests", "uid IN (%s)" % uids)):
    out["schema"][t] = c.execute("SELECT sql FROM sqlite_master WHERE type='table' AND name=?", (t,)).fetchone()[0]
    out["rows"][t] = c.execute("SELECT * FROM %s WHERE %s" % (t, w), ids).fetchall()
print(json.dumps(out))
"""


def pull_remote(spec, ids):
    """copy only these people's rows from a hub on another machine (read-only there) into a small local db"""
    import subprocess, tempfile
    host, path = spec.split(":", 1)
    r = subprocess.run(["ssh", host, "python3", "-", path, ",".join(ids)], input=PULL, capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    local = os.path.join(tempfile.mkdtemp(prefix="hub-pull-"), "hub.db")
    con = sqlite3.connect(local)
    for t, sql in d["schema"].items():
        con.execute(sql)
        for row in d["rows"][t]:
            con.execute(f"INSERT INTO {t} VALUES ({','.join('?' * len(row))})", row)
    con.commit(); con.close()
    print(f"pulled {len(d['rows']['people'])} people, {len(d['rows']['items'])} items from {spec}", file=sys.stderr)
    return local


def run():
    hub = a.hub
    if a.hub_ssh:
        if not a.people:
            sys.exit("--hub-ssh needs --people")
        hub = pull_remote(a.hub_ssh, [x.strip() for x in a.people.split(",") if x.strip()])
    con = sqlite3.connect(f"file:{hub}?mode=ro&immutable=1", uri=True, check_same_thread=False)
    rows = {r[0]: r for r in con.execute("SELECT id, name, name_zh, org, affiliations, directions, profile, inclusion, notes FROM people")}
    portraits = {pid: J(d, {}) for pid, d in con.execute("SELECT person_id, data FROM portraits WHERE bad IS NULL OR bad=''")}
    have = done_ids(OUT)
    redo = {x.strip() for x in a.redo.split(",") if x.strip()}
    ids = [x.strip() for x in a.people.split(",") if x.strip()] or sorted(rows)
    ids = [i for i in ids if i in rows]
    todo = [i for i in ids if i not in have or i in redo]
    if a.limit:
        todo = todo[: a.limit]
    STATS["todo"] = len(todo); STATS["already"] = len(ids) - len([i for i in ids if i not in have])
    print(f"{len(ids)} people, {len(have)} already written, {len(todo)} to go", file=sys.stderr, flush=True)
    # build all inputs up front (cheap): the digest join only for people who go through items
    need = [i for i in todo if not (portraits.get(i) or {}).get("summary")]
    uids = set()
    for i in need:
        uids |= {r[0] for r in con.execute("SELECT uid FROM items WHERE person_id=? AND is_material=0", (i,))}
    digests = load_digests(uids) if uids else {}
    digests.update({u: s for u, s in con.execute("SELECT uid, summary FROM item_digests") if s and u not in digests})
    jobs = []
    for n, i in enumerate(todo):
        pt = portraits.get(i)
        if pt and pt.get("summary"):
            jobs.append((i, "portrait", PROMPT_PORTRAIT, portrait_input(rows[i], pt)))
        else:
            jobs.append((i, "items", PROMPT_ITEMS, items_input(con, rows[i], digests)))
    if a.dry:
        print(json.dumps(jobs[0][3], ensure_ascii=False, indent=1)); return
    k = key()
    out = open(OUT, "a", encoding="utf-8"); inp = open(INPUTS, "a", encoding="utf-8"); fails = open(FAILS, "a", encoding="utf-8")
    stop = threading.Event()

    def work(n, job):
        pid, src, prompt, facts = job
        if stop.is_set():
            return None
        model = MODELS[n % len(MODELS)]
        sysmsg = prompt + (STRICT if a.strict else "")
        user = json.dumps(facts, ensure_ascii=False, indent=1)
        msgs = [{"role": "system", "content": sysmsg}, {"role": "user", "content": user}]
        text, note = "", ""
        for attempt in range(2):  # one mechanical re-ask if the answer breaks a stated rule
            for t in range(3):
                try:
                    text = str(parse(chat(model, msgs, k, 4000 if t else 2500)).get("text") or "").strip()
                    break
                except (ValueError, AttributeError, RuntimeError) as e:
                    if t == 2:
                        raise
                    model = MODELS[(n + t + 1) % len(MODELS)]
            sents = len([s for s in re.split(r"[。！？]", text) if s.strip()])
            note = ("空" if not text else "用了禁用词或句式" if BANNED.search(text) else
                    f"写了 {sents} 句" if not 2 <= sents <= 4 else "超过 200 字" if len(text) > 200 else "")
            if not note:
                break
            msgs = msgs[:2] + [{"role": "assistant", "content": json.dumps({"text": text}, ensure_ascii=False)},
                               {"role": "user", "content": f"上一版{note}，不符合要求。按原要求重写，只输出 JSON。"}]
        if not text:
            raise RuntimeError("empty")
        at = time.strftime("%Y-%m-%dT%H:%M:%S")
        rec = {"id": pid, "text": text, "by": PORTRAIT_BY if src == "portrait" else f"模型生成 · {model}", "model": model, "at": at,
               "n_items": len(facts.get("items") or []), "src": src, "strict": a.strict, "rule_note": note or None}
        with lock:
            out.write(json.dumps(rec, ensure_ascii=False) + "\n"); out.flush()
            inp.write(json.dumps({"id": pid, "at": at, "src": src, "model": model, "system": sysmsg, "input": facts},
                                 ensure_ascii=False) + "\n"); inp.flush()
        return rec

    T0 = time.time()
    with ThreadPoolExecutor(a.workers) as pool:
        futs = {pool.submit(work, n, j): j[0] for n, j in enumerate(jobs)}
        for f in as_completed(futs):
            pid = futs[f]
            if f.cancelled():
                continue
            try:
                rec = f.result()
                if rec:
                    STATS["ok"] += 1
            except Exception as e:  # noqa: BLE001 — one person failing does not stop the run
                STATS["failed"] += 1; STATS["fails"].append(pid)
                with lock:
                    fails.write(json.dumps({"id": pid, "err": str(e)[:200], "at": time.strftime("%Y-%m-%dT%H:%M:%S")}) + "\n"); fails.flush()
            STATS["elapsed_s"] = round(time.time() - T0)
            save_progress()
            if os.path.exists(STOP) and not stop.is_set():
                stop.set(); STATS["stopped"] = "STOP file"
                for g in futs:
                    g.cancel()
    STATS["finished"] = time.strftime("%Y-%m-%dT%H:%M:%S"); save_progress()
    print(json.dumps({k: v for k, v in STATS.items() if k != "fails"}, ensure_ascii=False), file=sys.stderr)


HEAD = ("/* 研究员介绍, written by plugin/dev/build-person-intros.py build-js from person-intros.jsonl: {person id: {text, by, at}}.\n"
        "   by = \"模型生成 · 依据人物画像\" when condensed from the hub portrait, \"模型生成 · <model>\" when written from the hub's items. */\n")


def build_js():
    have = done_ids(OUT)  # last line per id wins
    intros = {pid: {"text": x["text"], "by": x["by"], "at": str(x["at"])[:10]} for pid, x in have.items() if x.get("text")}
    aliases = 0
    if a.graph:
        con = sqlite3.connect(f"file:{a.hub}?mode=ro&immutable=1", uri=True)
        norm = lambda s: re.sub(r"[\s\-_.]", "", str(s or "").lower())
        by = {}
        for pid, name, zh in con.execute("SELECT id, name, name_zh FROM people"):
            for n in (pid, name, zh):
                if n:
                    by[norm(n)] = pid  # later wins, as HUB.personBy.set does
        src = open(a.graph, encoding="utf-8").read()
        g = json.loads(src[src.index("{"): src.rindex("}") + 1])
        for p in g.get("people", []):
            hid = next((by[norm(n)] for n in [p["id"], *str(p.get("name", "")).split(" / "), p.get("handle")] if n and norm(n) in by), None)
            if hid and hid != p["id"] and hid in intros and p["id"] not in intros:
                intros[p["id"]] = intros[hid]; aliases += 1
    tmp = a.js + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(HEAD + "window.ATLAS_PERSON_INTROS = " + json.dumps(intros, ensure_ascii=False, indent=1, sort_keys=True) + ";\n")
    os.replace(tmp, a.js)
    print(f"wrote {len(intros)} keys ({aliases} agent-page aliases) to {a.js}", file=sys.stderr)


if __name__ == "__main__":
    run() if a.cmd == "run" else build_js()
