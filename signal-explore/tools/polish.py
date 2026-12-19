#!/usr/bin/env python3
"""Polish the prose of finished reports with Gemini 4 Neon, keeping every fact fixed.

    python3 -I tools/polish.py <root> [--only slug1,slug2] [--jobs 3] [--force] [--check-only]

Reads   <root>/reports/<slug>/report.md
Writes  <root>/reports/<slug>/report.neon.md   (front matter and every non-prose block copied verbatim)
        <root>/reports/<slug>/polish.json      (per-unit result, token use, which units fell back)

Only prose paragraphs, lists and block quotes in the reader-facing sections are sent. Links, inline code,
「…」 quotes and "…" quotes are replaced by placeholders before sending and put back after. A polished unit
is kept only if, after restoring, its digits, Latin words, Chinese numerals with a measure word, level words
and negation words are the same multiset as the original; otherwise it is retried once and then the
original unit is kept. So a fact can only ever stay as it was.

Backends (env):
  POLISH_BACKEND=vertex  (default)  GOOGLE_CLOUD_PROJECT=<project id>; token from `gcloud auth print-access-token`
  POLISH_BACKEND=openai             KIMI_BASE_URL, KIMI_API_KEY (never printed or written)
  POLISH_MODEL (default gemini-4-neon)
"""
import collections
import concurrent.futures as cf
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request

MODEL = os.environ.get("POLISH_MODEL", "gemini-4-neon")
BACKEND = os.environ.get("POLISH_BACKEND", "vertex")
POLISH_SECTIONS = {"判断路线", "原理", "为什么大家可能没注意到", "影响", "可能看错的地方", "接下来看什么", "可学的规律"}
BATCH_CHARS = 5000

PROMPT = """你是中文研究报告的文字编辑。读者是聪明但很忙的投资人，他们要在手机上一口气读懂。你的任务只有一个：让文字更好读。内容一个字都不能多，也不能少。

你会收到一个 JSON：{"title": 报告标题, "units": [{"id": 编号, "text": 一段 Markdown}]}。逐段改写，返回同样结构的 JSON：{"units": [{"id": 编号, "text": 改写后的这一段}]}，编号和段数都不变。

可以做的：
- 拆长句；把一句里塞了三四层修饰的话拆成两三句，主语放前面。
- 去掉翻译腔和公文腔（「进行」「对……加以」「的情况」「这一点上」之类），换成口语里会说的词。
- 调整语序，让结论先出现、理由跟在后面；连接词用得准（所以、但是、也就是说）。
- 删掉纯重复的字词。

绝对不能做的：
- 不改、不增、不删任何数字、日期、百分比、倍数、金额、单位、人名、机构名、产品名、论文编号、英文词。中文数字（如「两个」「三处」「十八倍」）也原样保留。
- 不改任何判断的强弱和层级词：线索、信号、确认、不成立、空白、未证实、不定级、另记、我的推断、本轮未取到 等，原样保留；「可能」「至少」「约」「不到」「只」这类限定词一个都不能丢。
- 不改否定：原文的「不」「没」「未」「无」「非」在改写后数量和位置的意思都要一样。
- 形如 ⟦3⟧ 的占位符代表链接或引文，必须原样、各出现一次，放在原来所指的那个位置附近，不要加引号或括号。
- 保留 Markdown：段首的「- 」「1. 」「> 」、加粗 ** **、换行结构（列表有几项就还是几项）。
- 不加小标题、不加总结、不加任何原文没有的解释或例子。原文已经好读的句子可以不改。

只输出 JSON。"""

PH = "⟦{}⟧"
PH_RE = re.compile(r"⟦(\d+)⟧")
PROTECT = re.compile(
    r"\[[^\]\n]*\]\([^)\s]+\)"      # markdown link
    r"|`[^`\n]+`"                    # inline code
    r"|「[^「」\n]*」"                # Chinese quotation
    r"|\"[^\"\n]{1,400}\""          # straight double quote
    r"|“[^”\n]{1,400}”"              # curly double quote
    r"|https?://\S+"
)
CN_NUM = r"[零〇一二两三四五六七八九十百千万亿半几]+"
MEASURE = r"(?:倍|个|份|条|家|年|月|天|日|次|成|层|处|种|道|台|名|位|项|篇|轮|步|段|句|类|档|组|周|季|半|点|张|笔|起|件|腿|方)"
CHECKS = {
    "digits": re.compile(r"\d+(?:\.\d+)?"),
    "latin": re.compile(r"[A-Za-z][A-Za-z0-9_+\-.]*"),
    "cn_numbers": re.compile(CN_NUM + MEASURE),
    "levels": re.compile(r"线索|信号|确认|不成立|空白|未证实|不定级|另记|推断|未取到|未核"),
    "symbols": re.compile(r"[%×＞＜≥≤>~～±]"),
    "neg": re.compile(r"[不没未无非]"),
}
LOCK = threading.Lock()


def log(*a):
    with LOCK:
        print(*a, flush=True)


# ---------- splitting ----------

def split_report(text):
    m = re.match(r"^(---\n.*?\n---\n)(.*)$", text, re.S)
    if not m:
        raise ValueError("missing front matter")
    return m.group(1), m.group(2)


def blocks(body):
    """Yield (kind, text) in order; joining the texts with '' gives the body back exactly."""
    lines = body.split("\n")
    out, buf, section, fence = [], [], None, False

    def flush():
        if buf:
            t = "\n".join(buf)
            out.append(("prose" if section in POLISH_SECTIONS and is_prose(t) else "keep", t))
            buf.clear()

    for i, line in enumerate(lines):
        if fence:
            buf.append(line)
            if line.startswith("```"):
                fence = False
                out.append(("keep", "\n".join(buf)))
                buf.clear()
            continue
        if line.startswith("```"):
            flush()
            buf.append(line)
            fence = True
            continue
        if line.startswith("#"):
            flush()
            if line.startswith("## "):
                section = line[3:].strip()
            out.append(("keep", line))
            continue
        if not line.strip():
            flush()
            out.append(("keep", line))
            continue
        buf.append(line)
    flush()
    return out


def join_blocks(bs):
    return "\n".join(t for _, t in bs)


def is_prose(t):
    s = t.lstrip()
    if s.startswith("|") or s.startswith("<") or s.startswith("来源：") or s.startswith("来源:"):
        return False
    return len(re.findall(r"[\u4e00-\u9fff]", t)) >= 20


def protect(t):
    store = []

    def sub(m):
        store.append(m.group(0))
        return PH.format(len(store))

    return PROTECT.sub(sub, t), store


def restore(t, store):
    return PH_RE.sub(lambda m: store[int(m.group(1)) - 1] if 0 < int(m.group(1)) <= len(store) else m.group(0), t)


def strip_protected(t):
    return PROTECT.sub(" ", t)


def fingerprint(t):
    t = strip_protected(t)
    return {k: collections.Counter(r.findall(t)) for k, r in CHECKS.items()}


def shape(t):
    lines = [l for l in t.split("\n") if l.strip()]
    marks = [re.match(r"\s*(?:[-*+] |\d+\. |> )?", l).group(0).strip() for l in lines]
    return [m for m in marks if m]


def verify(orig, new, store):
    """Return a list of problems; empty means the polished unit is safe to keep."""
    probs = []
    ids = collections.Counter(PH_RE.findall(new))
    want = collections.Counter(str(i) for i in range(1, len(store) + 1))
    if ids != want:
        probs.append("placeholders %s" % dict((ids - want) + (want - ids)))
    restored = restore(new, store)
    fo, fn = fingerprint(orig), fingerprint(restored)
    for k in CHECKS:
        if fo[k] != fn[k]:
            lost, added = fo[k] - fn[k], fn[k] - fo[k]
            probs.append("%s lost=%s added=%s" % (k, dict(lost), dict(added)))
    if shape(orig) != shape(restored):
        probs.append("markdown shape %s -> %s" % (shape(orig), shape(restored)))
    if orig.count("**") != restored.count("**"):
        probs.append("bold markers %d -> %d" % (orig.count("**"), restored.count("**")))
    if len(restored) < 0.6 * len(orig) or len(restored) > 1.5 * len(orig):
        probs.append("length %d -> %d" % (len(orig), len(restored)))
    return probs


# ---------- model ----------

def gcloud_token():
    return subprocess.run(["gcloud", "auth", "print-access-token"], capture_output=True, text=True, check=True).stdout.strip()


def call(payload_text):
    if BACKEND == "vertex":
        project = os.environ.get("GOOGLE_CLOUD_PROJECT")
        if not project:
            sys.exit("GOOGLE_CLOUD_PROJECT is not set: stop and report")
        url = ("https://aiplatform.googleapis.com/v1/projects/%s/locations/global/publishers/google/models/%s:generateContent"
               % (project, MODEL))
        body = {"systemInstruction": {"parts": [{"text": PROMPT}]},
                "contents": [{"role": "user", "parts": [{"text": payload_text}]}],
                "generationConfig": {"responseMimeType": "application/json", "temperature": 0.3}}
        headers = {"Authorization": "Bearer " + gcloud_token()}
    else:
        base, key = os.environ.get("KIMI_BASE_URL"), os.environ.get("KIMI_API_KEY")
        if not (base and key):
            sys.exit("KIMI_BASE_URL / KIMI_API_KEY not set: stop and report")
        url = base.rstrip("/") + "/chat/completions"
        body = {"model": MODEL, "temperature": 0.3,
                "messages": [{"role": "system", "content": PROMPT}, {"role": "user", "content": payload_text}]}
        headers = {"Authorization": "Bearer " + key}
    headers["Content-Type"] = "application/json; charset=utf-8"
    for attempt in range(1, 6):
        req = urllib.request.Request(url, data=json.dumps(body, ensure_ascii=False).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                resp = json.loads(r.read().decode("utf-8"))
            break
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:400]
            if e.code in (401, 402, 403):
                raise SystemExit("HTTP %d from %s backend, stopping: %s" % (e.code, BACKEND, detail))
            if e.code in (429, 500, 502, 503, 504) and attempt < 5:
                time.sleep(30 * attempt)
                continue
            raise RuntimeError("HTTP %d: %s" % (e.code, detail))
        except OSError as e:
            if attempt < 5:
                time.sleep(10 * attempt)
                continue
            raise RuntimeError(str(e))
    if BACKEND == "vertex":
        parts = ((resp.get("candidates") or [{}])[0].get("content") or {}).get("parts") or []
        text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
        u = resp.get("usageMetadata") or {}
        usage = {"in": u.get("promptTokenCount", 0), "out": u.get("candidatesTokenCount", 0), "think": u.get("thoughtsTokenCount", 0),
                 "model_version": resp.get("modelVersion")}
    else:
        text = resp["choices"][0]["message"]["content"]
        u = resp.get("usage") or {}
        usage = {"in": u.get("prompt_tokens", 0), "out": u.get("completion_tokens", 0), "think": 0, "model_version": resp.get("model")}
    a, b = text.find("{"), text.rfind("}")
    return json.loads(text[a:b + 1]), usage


# ---------- per report ----------

def polish_report(path, force=False):
    slug = path.parent.name
    out = path.parent / "report.neon.md"
    rec_path = path.parent / "polish.json"
    src = path.read_text(encoding="utf-8")
    digest = hashlib.sha256(src.encode("utf-8")).hexdigest()[:16]
    if out.exists() and rec_path.exists() and not force:
        if json.loads(rec_path.read_text(encoding="utf-8")).get("source_sha") == digest:
            log("%s: up to date, skipped" % slug)
            return None
    fm, body = split_report(src)
    title = re.search(r"^title:\s*(.*)$", fm, re.M).group(1).strip()
    bs = blocks(body)
    assert join_blocks(bs) == body, "split is not lossless"
    units = [(i, t) for i, (k, t) in enumerate(bs) if k == "prose"]
    prot = {i: protect(t) for i, t in units}
    batches, cur, size = [], [], 0
    for i, _ in units:
        n = len(prot[i][0])
        if cur and size + n > BATCH_CHARS:
            batches.append(cur)
            cur, size = [], 0
        cur.append(i)
        size += n
    if cur:
        batches.append(cur)
    result = {}
    usage = collections.Counter()
    model_version = None
    t0 = time.time()

    def run(ids, note=None):
        nonlocal model_version
        payload = {"title": title, "units": [{"id": i, "text": prot[i][0]} for i in ids]}
        if note:
            payload["note"] = note
        ans, u = call(json.dumps(payload, ensure_ascii=False))
        usage.update({k: v for k, v in u.items() if isinstance(v, int)})
        model_version = u.get("model_version") or model_version
        got = {}
        for x in ans.get("units", []):
            try:
                got[int(x["id"])] = str(x["text"])
            except (KeyError, ValueError, TypeError):
                pass
        return got

    for ids in batches:
        try:
            got = run(ids)
        except (RuntimeError, ValueError) as e:
            log("%s: batch failed (%s); keeping originals" % (slug, e))
            got = {}
        retry = []
        for i in ids:
            orig = bs[i][1]
            new = got.get(i)
            probs = verify(orig, new, prot[i][1]) if new is not None else ["missing in answer"]
            if probs:
                retry.append((i, probs))
            else:
                result[i] = {"status": "polished", "text": restore(new, prot[i][1])}
        for i, probs in retry:
            note = ("上一次改写这一段没有通过核对：" + "；".join(probs) +
                    "。请重新改写，务必保留每一个数字、英文词、中文数字、层级词、否定词和占位符。")
            try:
                got = run([i], note)
                new = got.get(i)
                probs2 = verify(bs[i][1], new, prot[i][1]) if new is not None else ["missing in answer"]
            except (RuntimeError, ValueError) as e:
                probs2 = ["retry failed: %s" % e]
            if probs2:
                result[i] = {"status": "kept_original", "problems": probs2, "first_problems": probs}
            else:
                result[i] = {"status": "polished_on_retry", "text": restore(new, prot[i][1]), "first_problems": probs}

    new_bs = [(k, result[i]["text"] if i in result and "text" in result[i] else t) for i, (k, t) in enumerate(bs)]
    out.write_text(fm + join_blocks(new_bs), encoding="utf-8")
    counts = collections.Counter(r["status"] for r in result.values())
    rec = {"slug": slug, "source_sha": digest, "model": MODEL, "model_version": model_version, "backend": BACKEND,
           "units": len(units), "status": dict(counts), "seconds": round(time.time() - t0, 1), "tokens": dict(usage),
           "chars_before": sum(len(bs[i][1]) for i, _ in units),
           "chars_after": sum(len(new_bs[i][1]) for i, _ in units),
           "fallbacks": {str(i): r.get("problems") for i, r in result.items() if r["status"] == "kept_original"},
           "polished_at": time.strftime("%Y-%m-%dT%H:%M:%S%z")}
    rec_path.write_text(json.dumps(rec, ensure_ascii=False, indent=1), encoding="utf-8")
    log("%s: %d units, %s, %.0fs, tokens %s" % (slug, len(units), dict(counts), rec["seconds"], dict(usage)))
    return rec


def check_only(root):
    """Re-verify every existing report.neon.md against its report.md, block by block (no model calls)."""
    bad = 0
    for p in sorted((root / "reports").glob("*/report.neon.md")):
        o = (p.parent / "report.md").read_text(encoding="utf-8")
        n = p.read_text(encoding="utf-8")
        fo, bo = split_report(o)
        fn, bn = split_report(n)
        if fo != fn:
            print("%s: front matter differs" % p.parent.name)
            bad += 1
            continue
        ob, nb = blocks(bo), blocks(bn)
        if len(ob) != len(nb):
            print("%s: block count %d -> %d (source changed since polish?)" % (p.parent.name, len(ob), len(nb)))
            bad += 1
            continue
        for (ko, to), (kn, tn) in zip(ob, nb):
            if ko == "keep" and to != tn:
                print("%s: a non-prose block changed: %r" % (p.parent.name, to[:60]))
                bad += 1
            elif ko == "prose" and to != tn:
                t, store = protect(to)
                tn_p = tn
                for j, s in enumerate(store, 1):
                    tn_p = tn_p.replace(s, PH.format(j), 1)
                probs = verify(to, tn_p, store)
                if probs:
                    print("%s: %s | %r" % (p.parent.name, probs, to[:50]))
                    bad += 1
    print("check-only: %d problem(s)" % bad)
    return bad


def main():
    args = sys.argv[1:]
    root = pathlib.Path(args[0]) if args and not args[0].startswith("--") else pathlib.Path(__file__).resolve().parent.parent
    if "--check-only" in args:
        sys.exit(1 if check_only(root) else 0)
    only = set(args[args.index("--only") + 1].split(",")) if "--only" in args else None
    jobs = int(args[args.index("--jobs") + 1]) if "--jobs" in args else 3
    force = "--force" in args
    paths = [p for p in sorted((root / "reports").glob("*/report.md")) if not only or p.parent.name in only]
    log("polishing %d report(s) with %s via %s, %d at a time" % (len(paths), MODEL, BACKEND, jobs))
    with cf.ThreadPoolExecutor(jobs) as ex:
        futs = {ex.submit(polish_report, p, force): p for p in paths}
        for f in cf.as_completed(futs):
            try:
                f.result()
            except SystemExit as e:
                log("STOP: %s" % e)
                os._exit(2)
            except Exception as e:  # keep going with the other reports
                log("%s: ERROR %r" % (futs[f].parent.name, e))


if __name__ == "__main__":
    main()
