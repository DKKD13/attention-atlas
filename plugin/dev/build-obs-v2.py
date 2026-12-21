#!/usr/bin/env python3
"""Sync observation card v2 into Atlas: web/data/obs-v2.js and web/obs-v2/<num>/ from a signal-deep-v2 out/ folder.

usage: python3 plugin/dev/build-obs-v2.py [--out OUT_DIR] [--web WEB_DIR] [--allow 11,21 | --none]

  OUT_DIR  the folder holding index.json and obs-<num>/ (default: ~/Documents/signal-deep-v2/out)
  WEB_DIR  the Atlas web/ folder (default: web/ next to this plugin)
  (no list) every index.json item with status 完成 that passes its check.json
  --allow  only these observation numbers (each must still be 完成 and pass check.json)
  --none   publish nothing: writes window.ATLAS_OBS_V2 = {} and removes web/obs-v2/

Rerunning overwrites the old outputs: web/obs-v2/ is rebuilt from scratch and obs-v2.js rewritten.

An item passes check.json when the file exists, its problems list is empty, no evidence quote or link is reported as
unverified (quotes[].result other than 逐字找到 / 前段找到 / 数字逐个找到, or a warning about quotes not found or links missing from
the ledger). When check.json lists quote results, a quote not found is marked quote_unverified, and check.json's
quotes_verified / quotes_total are published (the per-quote count when check.json has no totals); a disagreement with
the per-quote list or with index.json is printed. 数字逐个找到 counts as found, as in the research thread's check.py.
--hide-overview (default 18) marks cards overview_hide: true; the overview leaves them out of its lists, nowhere else.
Each published card gets quote_counts {verbatim, numbers, missing}: 逐字找到 / 前段找到 are verbatim, 数字逐个找到 is
numbers (that evidence keeps its quote and gets quote_numbers_only: true), anything else is missing. When a check.json
has no per-quote results, --quote-checks DIR supplies them from DIR/obs-<num>/check.json (the same tools/check.py run
with --fetch, written outside out/). web/data/obs-v2-status.js gets {num: {status, reason, group, src_title}} for every
index.json item not published: group "skipped" for 跳过 whose reason is not 还没跑, else "writing".
card.neon.json and report.neon.md (the polished versions) are used when present, else card.json and report.md.
The card's fields are copied as written (the R0-R5 / E0-E5 codes stay in the data for agents; the page shows plain
words). Nothing is filled in. Before writing, every string is scanned for keys, tokens, emails and local paths; a hit
is replaced with [已省略] and only the count is printed.
"""
import argparse, json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("--out", default=os.path.expanduser("~/Documents/signal-deep-v2/out"))
ap.add_argument("--web", default=os.path.normpath(os.path.join(HERE, "..", "..", "web")))
ap.add_argument("--quote-checks", default=None, help="folder of obs-<num>/check.json with per-quote results, used when out/ has none")
ap.add_argument("--hide-overview", default="18", help="observation numbers kept off the overview's lists, comma-separated; empty for none")
g = ap.add_mutually_exclusive_group()
g.add_argument("--allow", default=None)
g.add_argument("--none", action="store_true")
a = ap.parse_args()

web_dir = os.path.join(a.web, "obs-v2")
data_file = os.path.join(a.web, "data", "obs-v2.js")
if not os.path.isdir(os.path.join(a.web, "data")):
    sys.exit(f"not an Atlas web folder: {a.web}")

# ---- what must never be published: keys and tokens, emails, local paths
SECRET = re.compile("|".join([
    r"\b(?:sk|pk|rk)-[A-Za-z0-9_-]{16,}", r"\bgh[pousr]_[A-Za-z0-9]{20,}", r"\bxox[abprs]-[A-Za-z0-9-]{10,}", r"\bAKIA[0-9A-Z]{16}\b",
    r"\bAIza[0-9A-Za-z_-]{30,}", r"(?i:\bbearer\s+[A-Za-z0-9._~+/=-]{16,})", r"(?i:(?:api[_-]?key|access[_-]?token|secret|password|passwd)\s*[=:]\s*['\"]?[^\s'\"|，。]{6,})",
    r"(?<![/\w.%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b",  # an email, not a file name inside a URL path
    r"(?<![\w.:/])/(?:Users|home|private/tmp|var/folders)/[^\s|)）\"'`，。；]+", r"(?<![\w/])~/[^\s|)）\"'`，。；]*",
]))
hits = 0
def scrub(t):
    global hits
    out, n = SECRET.subn("[已省略]", t)
    hits += n
    return out
def scrub_obj(x):
    if isinstance(x, str): return scrub(x)
    if isinstance(x, list): return [scrub_obj(v) for v in x]
    if isinstance(x, dict): return {k: scrub_obj(v) for k, v in x.items()}
    return x

FOUND = ("逐字找到", "前段找到", "数字逐个找到")  # the results signal-deep-v2 tools/check.py counts in quotes_verified
def check_totals(d):
    """check.json's own quotes_verified / quotes_total when both are integers, else None."""
    try: ck = json.load(open(os.path.join(d, "check.json"), encoding="utf-8"))
    except Exception: return None
    v, t = ck.get("quotes_verified"), ck.get("quotes_total")
    return (v, t) if all(isinstance(x, int) and not isinstance(x, bool) for x in (v, t)) else None
def check_says(d):
    """(ok, reason, quote results or None) from check.json. Only hard errors (problems) keep a card off; a single quote
    not found verbatim only demotes that evidence entry, and a card with more than half its quotes unfound stays off."""
    p = os.path.join(d, "check.json")
    if not os.path.isfile(p): return False, "没有 check.json", None
    try: ck = json.load(open(p, encoding="utf-8"))
    except Exception as e: return False, f"check.json 读不了：{e}", None
    probs = ck.get("problems") or []
    if isinstance(probs, list) and probs: return False, "check.json 有硬错误：" + "；".join(map(str, probs))[:160], None
    if isinstance(probs, int) and probs: return False, f"check.json 有 {probs} 个硬错误", None
    quotes = ck.get("quotes")
    if not (isinstance(quotes, list) and quotes) and a.quote_checks:
        try: quotes = json.load(open(os.path.join(a.quote_checks, os.path.basename(d), "check.json"), encoding="utf-8")).get("quotes")
        except Exception: quotes = None
        if isinstance(quotes, list) and quotes: from_elsewhere.append(os.path.basename(d)[4:])
    if isinstance(quotes, list) and quotes:
        res = [str(q.get("result")) if isinstance(q, dict) else "" for q in quotes]
        ok = [r in FOUND for r in res]
        if sum(ok) * 2 < len(ok): return False, f"原话一半以上没核过（{sum(ok)} / {len(ok)}）", None
        return True, "", res
    return True, "", None


def mark_quotes(card, ok):
    """check.json lists one result per evidence entry that has a quote, in order (url must agree)."""
    ev = [e for e in card.get("evidence") or [] if isinstance(e, dict) and str(e.get("quote") or "").strip()]
    if len(ev) != len(ok): return None
    for e, r in zip(ev, ok):
        if r not in FOUND:
            e.pop("quote", None); e["quote_unverified"] = True
        elif r == "数字逐个找到": e["quote_numbers_only"] = True
    card["quote_counts"] = {"verbatim": sum(r in ("逐字找到", "前段找到") for r in ok), "numbers": sum(r == "数字逐个找到" for r in ok), "missing": sum(r not in FOUND for r in ok)}
    return sum(r in FOUND for r in ok), len(ok)


idx = json.load(open(os.path.join(a.out, "index.json"), encoding="utf-8"))
by_num = {str(it.get("num")): it for it in idx.get("items", [])}
if a.none: want = []
elif a.allow is not None: want = [x.strip() for x in a.allow.split(",") if x.strip()]
else: want = [n for n, it in by_num.items() if it.get("status") == "完成"]

hide = {x.strip() for x in a.hide_overview.split(",") if x.strip()}
out, skipped, notes, from_elsewhere = {}, [], [], []
for n in want:
    it = by_num.get(n)
    if not it: skipped.append((n, "index.json 里没有")); continue
    if it.get("status") != "完成": skipped.append((n, f"状态是 {it.get('status')}")); continue
    d = os.path.join(a.out, f"obs-{n}")
    ok, why, qres = check_says(d)
    if not ok: skipped.append((n, why)); continue
    card_path = next((p for p in (os.path.join(d, "card.neon.json"), os.path.join(d, "card.json")) if os.path.isfile(p)), None)
    if not card_path: skipped.append((n, "没有 card.json")); continue
    card = json.load(open(card_path, encoding="utf-8"))
    if not isinstance(card, dict) or not isinstance(card.get("title"), str) or not card["title"].strip():
        skipped.append((n, "卡片没有标题")); continue
    if card.get("src_title") and it.get("src_title") and card["src_title"] != it["src_title"]:
        skipped.append((n, "卡片和 index.json 说的不是同一条观察")); continue
    card.pop("self_check", None)  # the writer's own checklist, not for readers
    item = dict(card)
    item["num"] = n
    item["src_title"] = card.get("src_title") or it.get("src_title") or ""
    item["polished"] = card_path.endswith(".neon.json")
    for k in ("author", "reviewer"):  # index.json is the run's record of who wrote and who reviewed
        if it.get(k): item[k] = it[k]
    if isinstance(it.get("gap"), (int, float)) and not isinstance(it.get("gap"), bool): item["gap"] = it["gap"]
    if qres is not None:
        counted = mark_quotes(item, qres)
        if counted is None: skipped.append((n, "check.json 的原话条数和卡片依据对不上")); continue
        totals = check_totals(d) or counted
        if totals != counted: notes.append(f"{n}: check.json 记 {totals[0]} / {totals[1]}，逐条结果数出 {counted[0]} / {counted[1]}，用 check.json 的")
        if isinstance(it.get("quotes_verified"), int) and (it.get("quotes_verified"), it.get("quotes_total")) != tuple(totals):
            notes.append(f"{n}: index.json 记 {it.get('quotes_verified')} / {it.get('quotes_total')}，check.json 是 {totals[0]} / {totals[1]}")
        item["quotes_verified"], item["quotes_total"] = totals
    if n in hide: item["overview_hide"] = True
    if isinstance(idx.get("models"), dict): item["models"] = idx["models"]
    if idx.get("run") and not item.get("run"): item["run"] = idx["run"]
    files = {}
    for key, names in (("report", ("report.neon.md", "report.md")), ("sources", ("sources.md",))):
        src = next((os.path.join(d, x) for x in names if os.path.isfile(os.path.join(d, x))), None)
        if src: files[key] = src
    item["files"] = {k: f"obs-v2/{n}/{k}.md" for k in files}
    out[n] = (scrub_obj(item), files)

# web/obs-v2/ holds only what this build publishes
if os.path.isdir(web_dir): shutil.rmtree(web_dir)
for n, (item, files) in out.items():
    for key, src in files.items():
        dst = os.path.join(a.web, "obs-v2", n, key + ".md")
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        open(dst, "w", encoding="utf-8").write(scrub(open(src, encoding="utf-8").read()))

data = {n: item for n, (item, _) in out.items()}
head = ("/* 观察卡 v2, written by plugin/dev/build-obs-v2.py: {observation number: card}. A card is shown only for the\n"
        "   observation whose src_title it names. Rerun the script to sync; it overwrites this file and web/obs-v2/. */\n")
with open(data_file, "w", encoding="utf-8") as f:
    f.write(head + "window.ATLAS_OBS_V2 = " + json.dumps(data, ensure_ascii=False, indent=1 if data else None) + ";\n")
print(f"obs-v2.js: {len(data)} cards ({', '.join(data) or 'none'}); web/obs-v2/: {sum(len(f) for _, f in out.values())} files")
for n, why in skipped: print(f"skipped {n}: {why}")
for x in notes: print(f"quote count: {x}")
print(f"kept off the overview: {', '.join(n for n in data if data[n].get('overview_hide')) or 'none'}")
if from_elsewhere: print(f"per-quote results from --quote-checks: {', '.join(from_elsewhere)}")
# the observations not published: 这轮没有重写 (skipped by the run, for a reason) or 重写中
PENDING = {"还没跑"}  # check.py's reason for an item it has not reached yet: still to be written
status = {}
for n, it in by_num.items():
    if n in data: continue
    st, why = str(it.get("status") or ""), str(it.get("reason") or "").strip()
    status[n] = {"status": st, "reason": scrub(why), "group": "skipped" if st == "跳过" and why not in PENDING else "writing", "src_title": it.get("src_title") or ""}
with open(os.path.join(a.web, "data", "obs-v2-status.js"), "w", encoding="utf-8") as f:
    f.write("/* 观察卡 v2: the observations not published, from index.json, written by plugin/dev/build-obs-v2.py.\n"
            "   group skipped: 这轮没有重写 (shown with its reason); writing: 重写中. No equals sign before the data (parseDataJs). */\n"
            "window.ATLAS_OBS_V2_STATUS = " + json.dumps(status, ensure_ascii=False, indent=1 if status else None) + ";\n")
for g, l in (("writing", "重写中"), ("skipped", "这轮没有重写")):
    shown = ["%s（%s%s）" % (n, x["status"], "：" + x["reason"] if x["reason"] else "") for n, x in status.items() if x["group"] == g]
    print(l + ": " + ("、".join(shown) or "none"))
print(f"scrubbed: {hits} hits replaced with [已省略]")
