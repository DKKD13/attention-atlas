#!/usr/bin/env python3
"""Mechanical checks on out/obs-<num>/ and rebuild out/index.json.

    python3 -I tools/check.py [--fetch] [nums...]

Checks: card.json parses and has the required fields and counts; levels/priority values are in the allowed sets;
every http link in report.md appears in sources.md; with --fetch, each evidence url is fetched and its quote
is searched for in the page text (whitespace/case-insensitive). Writes out/obs-<num>/check.json and out/index.json.
It never edits the agent's files.
"""
import html, json, pathlib, re, subprocess, sys, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
# 2026-12-22: the product has one concept (信号) and one grade (priority 高/中/低). `alert` is no longer
# required or read for checks. A card written before that date has only `alert`; its priority is derived
# from it by the fixed mapping below and a warning is added, so old cards still check clean.
PRIORITIES = {"高", "中", "低"}
LEGACY_ALERT = {"立即提醒": "高", "进周报": "中", "存档": "低", "放下": "低"}
LEVELS = {"线索", "信号", "确认", "不成立", "空白", "不定级", "另记", "未证实"}
REQ = ["num", "run", "src_title", "title", "judgment", "confidence", "levels", "replication", "outside",
       "counter", "why", "affected_tickers", "resolve_by", "priority", "evidence", "timeline"]


def norm(s, is_html=True):
    s = s or ""
    if is_html and ("<html" in s[:4000].lower() or "<body" in s[:4000].lower() or "<div" in s[:4000].lower()):
        s = html.unescape(re.sub(r"<[^>\n]{0,400}>", " ", s))
    s = re.sub(r"\\+(pm|times|approx|sim|%|,)", " ", s)
    s = s.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"')
    return re.sub(r"\s+", " ", s).strip().lower()


def fetch(url):
    try:
        r = subprocess.run(["curl", "-sL", "-m", "60", "-A", "Mozilla/5.0", url.split("#")[0]], capture_output=True, timeout=80)
        b = r.stdout
        if b[:5] == b"%PDF-":
            t = subprocess.run(["/opt/homebrew/bin/pdftotext", "-", "-"], input=b, capture_output=True, timeout=120)
            return t.stdout.decode("utf-8", "ignore")
        return b.decode("utf-8", "ignore")
    except Exception:
        return ""


def priority_of(c):
    """Return (level, from_legacy). `priority` may be {"level": ..} or a bare string."""
    pr = c.get("priority")
    lvl = pr.get("level") if isinstance(pr, dict) else pr
    if lvl in PRIORITIES:
        return lvl, False
    al = c.get("alert")
    al = al.get("level") if isinstance(al, dict) else al
    if lvl is None and al in LEGACY_ALERT:
        return LEGACY_ALERT[al], True
    return lvl, False


def check(num, do_fetch):
    d = OUT / f"obs-{num}"
    res = {"num": num, "problems": [], "warnings": []}
    p = res["problems"]
    cj = d / "card.json"
    if not cj.exists():
        res["status"] = "缺 card.json"
        return res
    try:
        c = json.loads(cj.read_text("utf-8"))
    except Exception as e:
        res["status"] = "card.json 解析失败"
        p.append(str(e))
        return res
    prio, legacy = priority_of(c)
    for k in REQ:
        if k not in c and not (k == "priority" and legacy):
            p.append(f"缺字段 {k}")
    if legacy:
        res["warnings"].append(f"旧卡：没有 priority，按 alert 的固定对应记为 {prio}")
    t = c.get("title", "")
    if re.search(r"[？?]|能否|是否|吗$", t):
        p.append("标题是问句")
    if not (10 <= len(t) <= 40):
        res["warnings"].append(f"标题长度 {len(t)}")
    if prio not in PRIORITIES:
        p.append("priority 不在允许集合（高、中、低）")
    for lv in c.get("levels", []):
        if lv.get("level") not in LEVELS:
            res["warnings"].append(f"层级词 {lv.get('level')}")
    if len(c.get("counter", [])) < 2:
        p.append("反例少于 2 条")
    rb = c.get("resolve_by", {}) or {}
    if prio in {"高", "中"} and not (rb.get("date") and rb.get("right_if") and rb.get("wrong_if")):
        p.append("见分晓缺日期/对/错")
    for tk in c.get("affected_tickers", []):
        if tk.get("status") != "未核实":
            p.append(f"标的 {tk.get('ticker')} 未标未核实")
    ev = c.get("evidence", [])
    if len(ev) < 2:
        p.append("依据少于 2 条")
    if not re.search(r"\d", c.get("title", "") + c.get("judgment", "") + json.dumps(c.get("new_actions", []), ensure_ascii=False)):
        res["warnings"].append("标题/判断/新动作里没有数字")
    rep = d / "report.md"
    src = d / "sources.md"
    if not rep.exists():
        p.append("缺 report.md")
    if not src.exists():
        p.append("缺 sources.md")
    if rep.exists() and src.exists():
        st = src.read_text("utf-8")
        links = set(re.findall(r"\]\((https?://[^)\s]+)\)", rep.read_text("utf-8")))
        miss = [u for u in links if u not in st]
        if miss:
            res["warnings"].append(f"{len(miss)} 个正文链接不在台账：" + " ".join(miss[:5]))
        if "<div" in rep.read_text("utf-8") or "<span" in rep.read_text("utf-8"):
            p.append("report.md 嵌了 HTML")
    if not do_fetch:                     # keep what an earlier --fetch run established
        old = d / "check.json"
        if old.exists():
            try:
                o = json.loads(old.read_text("utf-8"))
                for k in ("quotes", "quotes_verified", "quotes_total"):
                    if k in o:
                        res[k] = o[k]
            except Exception:
                pass
    if do_fetch:
        qr = []
        for e in ev:
            u, q = e.get("url", ""), e.get("quote", "")
            if not u or not q:
                qr.append({"url": u, "result": "无链接或无引句"})
                continue
            raw = fetch(u)
            page = norm(raw)
            nq = norm(q)
            if not page:
                r = "打不开"
            elif nq in page:
                r = "逐字找到"
            elif nq[:60] and nq[:60] in page:
                r = "前段找到"
            elif len(re.findall(r"\d", nq)) >= 3 and all(tok in page for tok in re.findall(r"[0-9][0-9.,]*", nq)):
                r = "数字逐个找到"
            else:
                r = "没找到"
            qr.append({"url": u, "result": r})
            time.sleep(0.5)
        res["quotes"] = qr
        res["quotes_verified"] = sum(1 for x in qr if x["result"] in ("逐字找到", "前段找到", "数字逐个找到"))
        res["quotes_total"] = len(qr)
        bad = [x for x in qr if x["result"] == "没找到"]
        if bad:
            res["warnings"].append(f"{len(bad)} 条引句在页面里没找到（可能是动态页，需人工看）")
    # cross-check the priority against the criteria, mechanically
    lvl = prio
    na = c.get("new_actions", [])
    R = (c.get("replication") or {}).get("level", "")
    E = (c.get("outside") or {}).get("level", "")
    recent = [a for a in na if (a.get("date") or "") >= "2026-12-07"]
    rn = int(R[1]) if R[:1] == "R" and R[1:2].isdigit() else -1
    en = int(E[1]) if E[:1] == "E" and E[1:2].isdigit() else -1
    if not na:
        want = "低"
    elif not recent:
        want = "低"
    elif rn >= 3 and en <= 2:
        want = "高"
    else:
        want = "中"
    res["priority_suggested"] = want
    if lvl != want:
        res["warnings"].append(f"优先级 {lvl}，按 R{rn}/E{en} 和新动作日期算应为 {want}")
    res["priority"] = lvl
    res["mode"] = c.get("mode")
    res["title"] = t
    res["status"] = "完成" if not p else "部分"
    return res


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    do_fetch = "--fetch" in sys.argv
    inputs = json.loads((ROOT / "inputs" / "_index.json").read_text("utf-8"))
    nums = args or [i["num"] for i in inputs["items"]]
    for n in nums:
        r = check(n, do_fetch)
        if (OUT / f"obs-{n}").exists():
            (OUT / f"obs-{n}" / "check.json").write_text(json.dumps(r, ensure_ascii=False, indent=1), "utf-8")
        print(n, r.get("status"), r.get("priority"), r.get("mode"), "|", "; ".join(r["problems"] + r["warnings"])[:300])
    # index over all
    items = []
    for i in inputs["items"]:
        d = OUT / f"obs-{i['num']}"
        ck = d / "check.json"
        r = json.loads(ck.read_text("utf-8")) if ck.exists() else {"status": "跳过", "problems": ["还没跑"]}
        card = {}
        if (d / "card.json").exists():
            try:
                card = json.loads((d / "card.json").read_text("utf-8"))
            except Exception:
                pass
        rl = (card.get("replication") or {}).get("level", "")
        ol = (card.get("outside") or {}).get("level", "")
        rn = int(rl[1]) if rl[:1] == "R" and rl[1:2].isdigit() else None
        en = int(ol[1]) if ol[:1] == "E" and ol[1:2].isdigit() else None
        gap = (rn - en) if (rn is not None and en is not None) else None
        items.append({"num": i["num"], "src_title": i["title"], "status": r.get("status"),
                      "replication": rl, "outside": ol, "gap": gap,
                      "gap_note": "差距 = 复测级别减外部级别，越大越是圈内已验证而外部还没讲",
                      "new_action_latest": max([a.get("date", "") for a in card.get("new_actions", [])] or [""]),
                      "quotes_verified": r.get("quotes_verified"), "quotes_total": r.get("quotes_total"),
                      "confidence": (card.get("confidence") or {}).get("level", ""),
                      "signal_day": card.get("signal_day", ""),
                      "reason": "; ".join(r.get("problems", [])), "title": card.get("title", ""),
                      "priority": priority_of(card)[0] or "", "mode": card.get("mode", ""),
                      "author": card.get("author", ""), "reviewer": card.get("reviewer", ""),
                      "files": sorted(p.name for p in d.glob("*")) if d.exists() else []})
    idx = {"generated": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "run": inputs["run"], "asof": "2026-12-20",
           "models": {"research": "gpt-6.3-astra (Kimi CLI free-tokens)", "review": "Claude (this thread)",
                      "polish": "gemini-4-neon"},
           "items": items}
    (OUT / "index.json").write_text(json.dumps(idx, ensure_ascii=False, indent=1), "utf-8")


if __name__ == "__main__":
    main()
