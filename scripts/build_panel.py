#!/usr/bin/env python3
"""Build the data of the run back-office panel (panel/web) from the research
agent's run records, as the transparency page publishes them.

Input: a folder laid out like that page's data/ folder:
    index.json, run-<label>.json, run-<label>/NN.json (one trace per agent)
Output (--out): runs.json for the overview and run/<label>.json per run.
The raw files are not rewritten; the panel fetches them from data/raw/.

Everything here is counted by rule from the records. No model writes any of it:
the only prose the panel shows is the agents' own (conclusion, task briefs,
reports, the lead's narration) and the reasoning text the model returned.

    python3 -I scripts/build_panel.py /tmp/panel/raw --out panel/web/data
"""
import argparse
import json
import os
import re
import sys
from datetime import datetime, timedelta

TOOL_LABEL = {
    "search_archive": "搜档案", "read_doc": "读原文", "read_file": "读文件",
    "list_dir": "看目录", "check_quote": "核对引文", "write_file": "写文件",
    "append_file": "追加", "delegate": "派任务", "rough_counts": "粗计数",
    "finish": "交回",
}
STAGE = {  # skill -> stage label shown on the panel
    "lead-run": "主 agent", "read-inbox": "读收件", "field-view": "全圈定位",
    "digest-to-graph": "写进图谱", "judge-change": "判断变化",
    "write-signal": "写信号和观察清单", "review": "复核信号", "roster": "研究者名单",
    "bootstrap": "冷启动",
}
STAGE_ORDER = ["lead-run", "roster", "read-inbox", "field-view", "digest-to-graph",
               "judge-change", "write-signal", "review"]
TRACKS = [  # id, name, note
    ("main", "主线", "公司免费接口。11-24 冷启动到 11-28 用 kimi-k3.1-pro，11-29 起换高速版 kimi-k3.1-pro-highspeed，同一份图谱接着跑。"),
    ("deepseek-v4.1-flash-1214", "对照线 · deepseek", "公司免费接口。独立工作区，从 11-25 结束时的图谱出发。"),
    ("kimi-for-coding-highspeed", "Kimi Code 额度线", "你自己的 Kimi Code 额度。独立工作区，从 11-25 结束时的图谱出发。"),
    ("kimi-k2.7-code-highspeed", "免费接口快线 · k2.7", "公司免费接口。接 Kimi Code 额度线 11-29 结束时的图谱，从 11-30 往后跑。"),
    ("sample", "中止的样例", "设计定稿前的一次中止运行，留作故障样本。"),
]
DAY = re.compile(r'"day": "(\d{4}-\d{2}-\d{2})"')
BRIEF = re.compile(r"runs/[^/]+/briefs/([^/]+)\.md$")


def jload(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def track_of(run):
    if run.get("sample"):
        return "sample"
    lab = run["label"]
    return lab.split("@", 1)[1] if "@" in lab else "main"


def date_of(run):
    m = re.search(r"\d{4}-\d{2}-\d{2}", run["label"])
    return run.get("run_date") or (m.group(0) if m else None)


def parse_json(s):
    try:
        return json.loads(s)
    except (ValueError, TypeError):
        return None


def bj(iso):
    """UTC timestamp from the records -> 'HH:MM' Beijing time."""
    if not iso:
        return None
    t = datetime.fromisoformat(iso[:19]) + timedelta(hours=8)
    return t.strftime("%H:%M")


def paren_after(text, start):
    """Text inside the full-width parentheses that open at text[start]."""
    if start >= len(text) or text[start] != "（":
        return None
    depth = 0
    for i in range(start, len(text)):
        if text[i] == "（":
            depth += 1
        elif text[i] == "）":
            depth -= 1
            if depth == 0:
                return text[start + 1:i]
    return None


def track_states(progress):
    """From the page's generated progress notes: which day of a track is
    running, and which day stopped and why (the page's own words)."""
    out = {}
    for line in (progress or "").split("\n"):
        m = re.match(r"- \*\*(.+?)\*\*", line)
        if not m:
            continue
        head = m.group(1)
        tid = ("main" if head.startswith("主线") else
               "deepseek-v4.1-flash-1214" if "deepseek" in head else
               "kimi-for-coding-highspeed" if "kimi-for-coding" in head else
               "kimi-k2.7-code-highspeed" if "k2.7" in head else None)
        if not tid:
            continue
        for r in re.finditer(r"\*\*(\d{4}-\d{2}-\d{2}) 正在跑\*\*", line):
            out.setdefault(tid, {})[r.group(1)] = {"state": "running"}
        for r in re.finditer(r"\*\*(\d{4}-\d{2}-\d{2}) 未跑成\*\*", line):
            why = paren_after(line, r.end()) or ""
            why = re.sub(r"\s*(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2})?Z?",
                         lambda m: "（" + (datetime.fromisoformat(m.group(1)) + timedelta(hours=8)).strftime("%m-%d %H:%M") + " 北京时间）", why)
            out.setdefault(tid, {})[r.group(1)] = {"state": "stopped", "why": why}
    return out


def flatten(events):
    """Events in reading order. Each think turn and each tool call gets an
    E number (1-based); a result is attached to its call, in call order."""
    rows, queue, unpaired = [], [], 0
    for ev in events:
        if ev.get("k") == "think":
            rows.append({"kind": "turn", "ev": ev})
            queue = []
            for c in ev.get("calls") or []:
                row = {"kind": "call", "call": c, "turn": ev.get("turn"), "result": None}
                rows.append(row)
                queue.append(row)
        elif ev.get("k") == "result":
            hit = next((r for r in queue if r["call"]["name"] == ev.get("name")), None)
            if hit is None:
                unpaired += 1
                continue
            queue.remove(hit)
            hit["result"] = ev.get("result")
    for i, r in enumerate(rows, 1):
        r["E"] = i
    return rows, unpaired


ERR_KIND = [
    ("文件不存在", "文件或目录不存在"), ("不是目录", "文件或目录不存在"),
    ("on or before the run date", "要读的材料晚于运行日，被拦下"),
    ("SQLite", "档案库自己出错"), ("bad query", "检索写法不对"),
    ("model unreachable", "派出的 agent 连不上模型"), ("timed out", "派出的 agent 连不上模型"),
    ("改过", "写之前别人改过，被拦下"),
]


def err_kind(msg):
    return next((k for pat, k in ERR_KIND if pat in msg), "其他")


def norm(s):
    return re.sub(r"\s+", "", s or "")


def qnorm(s):
    """Quote text for matching: lower case, no spaces or punctuation (so `vision--language`,
    `Gemma~4` and curly quotes match their plain forms)."""
    return re.sub(r"[\W_]+", "", (s or "").lower())


def agent_stats(agent, events, run_date, failed_names):
    rows, unpaired = flatten(events)
    tools, quotes_bad, quotes_ok, errors, cutoff, writes = {}, [], [], [], [], []
    turns = reasoning_turns = content_turns = reasoning_chars = results = 0
    first_brief, delegated, n_quote = None, [], 0
    for r in rows:
        if r["kind"] == "turn":
            ev = r["ev"]
            turns += 1
            if ev.get("reasoning"):
                reasoning_turns += 1
                reasoning_chars += len(ev["reasoning"])
            if (ev.get("content") or "").strip():
                content_turns += 1
            continue
        name = r["call"]["name"]
        tools[name] = tools.get(name, 0) + 1
        args = parse_json(r["call"].get("args")) or {}
        res = r["result"]
        if res is not None:
            results += 1
        resj = parse_json(res) if res else None
        if isinstance(resj, dict) and "error" in resj:
            errors.append({"E": r["E"], "tool": name, "msg": str(resj["error"])[:160]})
        if name == "read_file" and first_brief is None:
            m = BRIEF.search(str(args.get("path", "")))
            if m:
                first_brief = m.group(1)
        if name in ("write_file", "append_file") and args.get("path"):
            writes.append(args["path"])
        if name == "delegate":
            delegated.append(args.get("name"))
        found = None
        if name == "check_quote":
            n_quote += 1
            found = resj.get("found") if isinstance(resj, dict) else ('"found": false' not in (res or ""))
            if found is False:
                q = str(args.get("quote") or args.get("text") or "")
                short = len(qnorm(q)) < 12  # a bare number or a word: no way to tell where it went
                quotes_bad.append({
                    "E": r["E"], "doc": args.get("doc_id") or args.get("doc") or args.get("id"),
                    "quote": q[:200], "short": short, "q": qnorm(q), "in_notes": False})
            elif found:
                quotes_ok.append(qnorm(str(args.get("quote") or args.get("text") or "")))
        if name in ("search_archive", "read_doc") and res and run_date:
            late = sorted({d for d in DAY.findall(res) if d > run_date})
            if late:
                cutoff.append({"E": r["E"], "tool": name, "days": late[:3]})
    return {
        "turns": turns, "tools": tools, "results": results, "unpaired": unpaired,
        "reasoning_turns": reasoning_turns, "content_turns": content_turns,
        "reasoning_chars": reasoning_chars,
        "finished": tools.get("finish", 0) > 0,
        "failed": agent["name"] in failed_names,
        "quotes": n_quote, "quotes_bad": quotes_bad, "quotes_ok": quotes_ok,
        "errors": errors, "cutoff": cutoff, "writes": writes,
        "delegated": delegated, "first_brief": first_brief,
    }, rows


WRITE_KIND = [  # path pattern -> what was written, in plain words
    (r"/plan\.md$", "写计划"), (r"/briefs/", "写任务说明"), (r"/notes/", "写笔记"),
    (r"^graph/journal/", "写当日日志"), (r"^graph/index\.md$", "写图谱总览"),
    (r"^graph/watchlist\.md$", "改观察清单"), (r"^graph/signals/", "写信号"),
    (r"^graph/objects/", "改对象页"), (r"^graph/people/", "改人物页"),
    (r"^graph/", "改图谱"),
]
READ_KIND = [
    (r"^inbox/", "读收件"), (r"^graph/", "读图谱"), (r"^skills/|GOAL|BACKEND", "读规则"),
    (r"^runs/.*/notes/", "读笔记"), (r"^runs/", "读运行记录"),
]


def kind_of(path, table, default):
    for pat, label in table:
        if re.search(pat, path or ""):
            return label
    return default


def node_title(calls, stage_of):
    """Plain words for what one stretch of the lead's turns did, from its tool calls."""
    parts, seen = [], {}
    for name, args in calls:
        if name == "delegate":
            k = "派出 agent"
        elif name in ("write_file", "append_file"):
            k = kind_of(str(args.get("path", "")), WRITE_KIND, "写文件")
        elif name in ("read_file", "list_dir"):
            k = kind_of(str(args.get("path", "")), READ_KIND, "读文件")
        else:
            k = TOOL_LABEL.get(name, name)
        seen[k] = seen.get(k, 0) + 1
        if seen[k] == 1:
            parts.append(k)
    out = []
    for k in parts:
        n = seen[k]
        if k == "派出 agent":
            names = [a.get("name") for nm, a in calls if nm == "delegate"]
            stages = []
            for nm in names:
                s = stage_of.get(nm)
                if s and s not in stages:
                    stages.append(s)
            out.append(f"派出 {n} 个 agent" + (f"（{'、'.join(stages)}）" if stages else ""))
        elif k in ("核对引文", "搜档案", "读原文"):
            out.append(f"{k} {n} 次")
        else:
            out.append(k)
    return "、".join(out[:4]) if out else "思考"


def lead_nodes(rows, agents_by_name, stage_of):
    """Split the lead's trace into stretches. With enough narration, a new
    stretch starts at each turn where the lead says something; otherwise at
    each turn that sends agents out, else every few turns."""
    turns = [r for r in rows if r["kind"] == "turn"]
    say = [r for r in turns if (r["ev"].get("content") or "").strip()]
    if len(say) >= 3:
        starts = {r["E"] for r in say}
    else:
        starts = set()
        for i, r in enumerate(rows):
            if r["kind"] == "turn":
                deleg = any(c["name"] == "delegate" for c in r["ev"].get("calls") or [])
                if deleg or not starts:
                    starts.add(r["E"])
        if len(starts) < 2:  # no delegation at all: one stretch per 6 turns
            starts = {r["E"] for k, r in enumerate(turns) if k % 6 == 0}
    nodes, cur = [], None
    for r in rows:
        if r["kind"] == "turn" and (r["E"] in starts or cur is None):
            cur = {"E0": r["E"], "E1": r["E"], "turns": [], "say": [], "think": None,
                   "calls": [], "tools": {}, "agents": [], "writes": []}
            nodes.append(cur)
        cur["E1"] = r["E"]
        if r["kind"] == "turn":
            ev = r["ev"]
            cur["turns"].append(ev.get("turn"))
            c = (ev.get("content") or "").strip()
            if c:
                cur["say"].append(c)
            if cur["think"] is None and ev.get("reasoning"):
                cur["think"] = ev["reasoning"][:220]
            continue
        name = r["call"]["name"]
        args = parse_json(r["call"].get("args")) or {}
        cur["calls"].append((name, args))
        cur["tools"][name] = cur["tools"].get(name, 0) + 1
        if name == "delegate" and args.get("name") in agents_by_name:
            cur["agents"].append(agents_by_name[args["name"]])
        if name in ("write_file", "append_file") and args.get("path"):
            if args["path"] not in cur["writes"]:
                cur["writes"].append(args["path"])
    out = []
    for n in nodes:
        out.append({
            "E0": n["E0"], "E1": n["E1"], "turns": [n["turns"][0], n["turns"][-1]],
            "title": node_title(n["calls"], stage_of),
            "say": "\n\n".join(n["say"]), "think": None if n["say"] else n["think"],
            "tools": n["tools"], "agents": n["agents"], "writes": n["writes"][:12],
        })
    return out


# Item-by-item reviews done after a run (by Claude in this project, not by the user). Shown beside the
# rule's own result, never in its place: run label -> {check key, or "why" for the stop reason: text}
_K27_1130 = ("笔记里打 ✓ 的 22 条都有核对通过的记录；唯一的问题是 graph/people/natolambert.md 里有一句"
             "把 5 个没核过的演讲标题也说成了已核。")
REVIEWS = {
    "2026-11-30@kimi-k2.7-code-highspeed": {"quotes_notes": "Claude 12-18 逐条复核：" + _K27_1130},
    "2026-12-01@kimi-k2.7-code-highspeed": {
        "why": "Claude 12-18 逐条复核了 11-30：「8 条仍被写进笔记并标 ✓」不成立。" + _K27_1130},
}

OPENER = re.compile(r"^(?:\S+ )?(?:运行完成|冷启动第一周已完成)。\s*")
NAMED = re.compile(r"(?:runs/[^\s`'\"]+?/)?notes/[\w.-]+\.md|graph/[\w./-]+?\.md")


def headline_of(conclusion, lead_report):
    """The agent's own words for the day's outcome: the first paragraph of its
    conclusion, else the line of its report that says how the day ended."""
    text = (conclusion or "").strip()
    if not text:
        text = OPENER.sub("", (lead_report or "").strip())
        if not text:
            return None
        para = text.split("\n\n")[0]
        items = [ln[2:] for ln in para.split("\n") if ln.startswith("- ")]
        text = next((ln for ln in items if "信号" in ln), items[0]) if items else para
    text = text.split("\n\n")[0]
    if len(text) > 400:
        cut = text.rfind("。", 0, 400)
        text = text[:cut + 1] if cut > 0 else text[:400] + "…"
    return text


def build_run(raw, run, states):
    lab = run["label"]
    path = os.path.join(raw, f"run-{lab}.json")
    base = {
        "label": lab, "track": track_of(run), "date": date_of(run),
        "model": run.get("model"), "done": bool(run.get("done")),
        "minutes": run.get("minutes"), "calls": run.get("calls"),
        "agents_n": run.get("agents"), "failures_n": run.get("failures"),
        "signals": len(run.get("signals") or []),
        "started_bj": run.get("started_bj"), "ended_bj": run.get("ended_bj"),
        "inbox": run.get("inbox"), "has_record": os.path.exists(path),
    }
    st = states.get(base["track"], {}).get(base["date"] or "")
    if base["done"]:
        base["state"] = "done"
    elif run.get("sample"):
        base["state"] = "aborted"
    else:
        base["state"] = (st or {}).get("state", "unfinished")
        if st and st.get("why"):
            base["why"] = st["why"]
    review = REVIEWS.get(lab, {})
    if base.get("why") and review.get("why"):
        base["why_review"] = review["why"]
    if not base["has_record"]:
        return base, None
    d = jload(path)
    s = d.get("summary") or {}
    base["model"] = base["model"] or s.get("model") or next(
        (a.get("model") for a in d.get("agents", []) if a.get("model")), None)
    usage = s.get("usage") or {}
    base["prompt_tokens"] = usage.get("prompt_tokens")
    base["completion_tokens"] = usage.get("completion_tokens")
    base["headline"] = headline_of(s.get("conclusion"), s.get("lead_report"))
    run_date = base["date"]
    notes_raw = "\n".join(v for k, v in (d.get("files") or {}).items()
                          if k.startswith("notes/") and isinstance(v, str))
    notes_text = norm(notes_raw)
    failed_names = {f.get("name") for f in s.get("failures") or []}
    agents, rows_by = [], {}
    t_start = min((a["at"] for a in d.get("agents", []) if a.get("at")), default=None)

    def rel(iso):
        if not iso or not t_start:
            return None
        return round((datetime.fromisoformat(iso[:26]) - datetime.fromisoformat(t_start[:26])).total_seconds())

    for i, a in enumerate(d.get("agents", [])):
        tr = a.get("trace")
        tpath = os.path.join(raw, tr[len("data/"):]) if tr else None
        events = jload(tpath) if tpath and os.path.exists(tpath) else []
        stats, rows = agent_stats(a, events, run_date, failed_names)
        rows_by[a["name"]] = rows
        agents.append({
            "i": i, "name": a["name"], "skill": a.get("skill"),
            "stage": STAGE.get(a.get("skill"), a.get("skill")), "lead": bool(a.get("lead")),
            "model": a.get("model"), "trace": tr, "n_tool": a.get("n_tool"),
            "at": bj(a.get("at")), "ended": bj(a.get("ended")),
            "t0": rel(a.get("at")), "t1": rel(a.get("ended")),
            "brief": a.get("brief_read") or a.get("user"),
            "brief_lead": a.get("brief_lead") if a.get("brief_same") is False else None,
            "brief_same": a.get("brief_same"), "report": a.get("report"),
            **stats,
        })
    by_name = {a["name"]: a["i"] for a in agents}
    stage_of = {a["name"]: a["stage"] for a in agents}
    cap = {True: 120, False: 90}  # turn limits of the tool loop (lead, stage agent)
    for a in agents:
        # a trace filed under the wrong agent shows up as reading another live agent's brief
        other = agents[by_name[a["first_brief"]]] if a["first_brief"] in by_name else None
        a["owner_ok"] = a["lead"] or not (other and other["name"] != a["name"] and not other["failed"])
        if a["finished"]:
            a["end"] = "finish"
        elif a["failed"]:
            a["end"] = "failed"
        elif a["turns"] >= cap[a["lead"]]:
            a["end"] = "turn_cap"
        elif not a["t1"] and base["done"]:
            a["end"] = "record_cut"
        elif not a["t1"]:
            a["end"] = "running"
        else:
            a["end"] = "no_finish"
    files = d.get("files") or {}
    for a in agents:
        if a["failed"]:
            nxt = [b for b in agents if b["i"] != a["i"] and b["skill"] == a["skill"] and b["finished"]
                   and (b["t0"] or 0) > (a["t0"] or 0)
                   and (a["name"] in b["name"] or b["first_brief"] in (a["name"], a["first_brief"]))]
            a["taken_over_by"] = nxt[0]["i"] if nxt else None
            a["covered_by"] = None
            if not nxt:  # did someone later write a file this agent's brief named?
                text = "\n".join(x for x in (a["brief"], files.get(f"briefs/{a['name']}.md"),
                                              files.get(f"briefs/{a['first_brief']}.md")) if isinstance(x, str))
                named = set(NAMED.findall(text))
                for b in agents:
                    if b["i"] == a["i"] or not (b["lead"] or (b["finished"] and (b["t0"] or 0) > (a["t0"] or 0))):
                        continue
                    hit = next((w for w in b["writes"] if any(w == q or w.endswith("/" + q) for q in named)), None)
                    if hit:
                        a["covered_by"] = {"agent": b["i"], "path": hit}
                        break
    lead = next((a for a in agents if a["lead"]), None)
    process = lead_nodes(rows_by[lead["name"]], by_name, stage_of) if lead else []

    # checks, counted by rule
    in_progress = base["state"] in ("running", "unfinished", "stopped")
    checks = []
    nq = sum(a["quotes"] for a in agents)
    notes_q = qnorm(notes_raw)
    ok = [p for a in agents for p in a.pop("quotes_ok")]
    for a in agents:
        for q in a["quotes_bad"]:
            t = q.pop("q")  # in the notes, and not verified anywhere in the run in this or a fuller form
            q["in_notes"] = not q["short"] and t in notes_q and not any(t in p for p in ok)
    bad = [dict(q, agent=a["i"]) for a in agents for q in a["quotes_bad"]]
    bad_notes = [q for q in bad if q["in_notes"]]
    n_short = sum(1 for q in bad if q["short"])
    checks.append({"key": "quotes", "label": "原话核对", "status": "info" if bad else "ok",
                   "value": (f"{nq} 次，没核上 {len(bad)} 次" + (f"（其中 {n_short} 次只是一个数字或词）" if n_short else "")) if nq else "没有核对过原话",
                   "items": bad[:40]})
    if len(bad) > n_short:
        checks.append({"key": "quotes_notes", "label": "没核上的原话在笔记里有没有出现",
                       "status": "info" if bad_notes else "ok",
                       "value": f"{len(bad_notes)} 条出现了" if bad_notes else "都没有出现",
                       "note": "去掉空格和标点后拿整句在当天笔记里找；在别处核对通过的同一句不算，只是一个数字或词的不查。"
                               "这条只看文字在不在：出现的可能是从另一份原文读到的同一句，也看不出笔记有没有把它说成已核，所以不算问题，要看上下文。",
                       "items": bad_notes[:40]})
    late = [dict(c, agent=a["i"]) for a in agents for c in a["cutoff"]]
    checks.append({"key": "cutoff", "label": f"有没有看到 {run_date} 之后的材料",
                   "status": "warn" if late else "ok",
                   "value": f"{len(late)} 次检索或读原文碰到更晚的日期" if late else "没有",
                   "items": late[:40]})
    END_WHY = {"turn_cap": "用满了轮数上限，没交回就停了", "record_cut": "页面上的记录停在中途，比这次运行结束得早",
               "running": "还在跑", "no_finish": "结束时没有交回"}
    nofin = [a for a in agents if a["end"] in END_WHY]
    real = [a for a in nofin if a["end"] in ("turn_cap", "no_finish")]
    checks.append({"key": "finish", "label": "agent 有没有都交回",
                   "status": "warn" if real else ("info" if nofin else "ok"),
                   "value": f"{len(nofin)} 个没交回" if nofin else f"{len(agents) - sum(1 for a in agents if a['failed'])} 个都交回了",
                   "items": [{"agent": a["i"], "why": END_WHY[a["end"]]} for a in nofin]})
    fails = s.get("failures") or []
    if fails:
        fa = [agents[by_name[f["name"]]] if f.get("name") in by_name else None for f in fails]
        redo = sum(1 for a in fa if a and a["taken_over_by"] is not None)
        wrote = sum(1 for a in fa if a and a["taken_over_by"] is None and a["covered_by"])
        open_ = len(fails) - redo - wrote
        parts = ([f"{redo} 个有 agent 重做"] if redo else []) + ([f"{wrote} 个由后来的 agent 写了它任务里点名的文件"] if wrote else []) \
            + ([f"{open_} 个没人接手"] if open_ else [])
        checks.append({"key": "failures", "label": "连不上模型而中断的 agent", "status": "warn" if open_ else "info",
                       "value": f"{len(fails)} 个：" + "，".join(parts),
                       "items": [{"agent": by_name.get(f.get("name")), "msg": str(f.get("error"))[:200],
                                  "taken_over_by": a["taken_over_by"] if a else None,
                                  "covered_by": a["covered_by"] if a else None}
                                 for f, a in zip(fails, fa)]})
    mism = [a["i"] for a in agents if a["n_tool"] is not None and a["results"] != a["n_tool"]]
    owner = [a["i"] for a in agents if a["owner_ok"] is False]
    checks.append({"key": "trace", "label": "轨迹有没有缺、有没有放错人",
                   "status": "warn" if (mism or owner) else "ok",
                   "value": f"{len(mism) + len(owner)} 份有问题" if (mism or owner) else "工具返回条数都对得上，没有读到别人的任务说明",
                   "items": [{"agent": i, "why": "工具返回条数和记录不一致"} for i in mism]
                   + [{"agent": i, "why": "读的第一份任务说明不是自己的"} for i in owner]})
    diff = [a["i"] for a in agents if a["brief_same"] is False]
    if s.get("brief_overwritten") or diff:
        checks.append({"key": "brief", "label": "主 agent 交代的任务有没有原样送到", "status": "warn",
                       "value": f"{len(diff)} 份不一致", "items": [{"agent": i} for i in diff]})
    errs = [dict(e, agent=a["i"], kind=err_kind(e["msg"])) for a in agents for e in a["errors"]]
    if errs:
        kinds = {}
        for e in errs:
            kinds[e["kind"]] = kinds.get(e["kind"], 0) + 1
        checks.append({"key": "tool_errors", "label": "工具报错",
                       "status": "warn" if "档案库自己出错" in kinds else "info",
                       "value": f"{len(errs)} 次：" + "，".join(f"{k} {n}" for k, n in sorted(kinds.items(), key=lambda x: -x[1])),
                       "items": errs[:60]})
    ids = [i for i in re.findall(r"^\| ([^|\s]+) \| ", d.get("manifest") or "", re.M)
           if i not in ("编号",) and not set(i) <= set("-:")]
    if ids:
        miss = [i for i in ids if i not in notes_text]
        checks.append({"key": "inbox", "label": "收件有没有都记进笔记", "status": ("info" if in_progress else "warn") if miss else "ok",
                       "value": f"{len(ids) - len(miss)}/{len(ids)} 条记进了",
                       "note": "只按收件编号在当天笔记里查。笔记里只写标题、没写编号的条目，也会算成没写进。",
                       "items": [{"id": i} for i in miss[:60]]})
    graph = [{"path": g.get("path"), "status": g.get("status")} for g in d.get("graph_diff") or []]
    files = sorted((d.get("files") or {}).keys())
    detail = dict(base)
    detail.update({
        "summary": {k: s.get(k) for k in ("finished_at", "parallel_final", "error", "no_delegate",
                                          "brief_overwritten", "lead_report", "conclusion")},
        "failures": fails, "agents": agents, "process": process, "checks": checks,
        "graph": graph, "files": files, "raw": f"raw/run-{lab}.json",
    })
    for c in checks:
        if c["key"] in review:
            c["review"] = review[c["key"]]
    base["warn"] = [c["label"] + "：" + c["value"] for c in checks if c["status"] == "warn"]
    base["quotes"] = nq
    base["quotes_bad"] = len(bad)
    base["searches"] = sum(a["tools"].get("search_archive", 0) for a in agents)
    base["graph_new"] = sum(1 for g in graph if g["status"] == "新建")
    base["graph_changed"] = sum(1 for g in graph if g["status"] != "新建")
    return base, detail


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("raw")
    ap.add_argument("--out", required=True)
    o = ap.parse_args()
    ix = jload(os.path.join(o.raw, "index.json"))
    states = track_states(ix.get("progress"))
    os.makedirs(os.path.join(o.out, "run"), exist_ok=True)
    runs = []
    for run in ix.get("runs") or []:
        base, detail = build_run(o.raw, run, states)
        runs.append(base)
        if detail:
            with open(os.path.join(o.out, "run", f"{run['label']}.json"), "w", encoding="utf-8") as f:
                json.dump(detail, f, ensure_ascii=False, separators=(",", ":"))
    tracks = [{"id": t, "name": n, "note": note, "runs": [r["label"] for r in runs if r["track"] == t]}
              for t, n, note in TRACKS]
    tracks = [t for t in tracks if t["runs"]]
    out = {"generated": ix.get("generated"), "graph_label": ix.get("graph_label"),
           "tracks": tracks, "runs": runs, "tool_label": TOOL_LABEL, "stage": STAGE,
           "stage_order": [STAGE[s] for s in STAGE_ORDER]}
    with open(os.path.join(o.out, "runs.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    for r in runs:
        print(f"{r['label']:40s} {r['state']:10s} q={r.get('quotes', '-')}/{r.get('quotes_bad', '-')} warn={len(r.get('warn') or [])}")


if __name__ == "__main__":
    sys.exit(main())
