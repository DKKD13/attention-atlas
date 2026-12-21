#!/usr/bin/env python3
"""Build web/data/signal-v3.js: observation pages rebuilt as a full report.

usage: python3 build-signal-v3.py [--src DIR] [--web DIR] [--out FILE]

--src  a folder of signal folders (obs-<N>/ or <slug>/), or one such folder
       (default ~/Documents/atlas-dev-update-20261220/signals-v3)
--web  the Atlas web folder (default: the web/ folder next to plugin/); obs-v2.js there supplies src_title
--out  default <web>/data/signal-v3.js

Each folder holds summary.json (required), sources.md and report.md (both optional). summary.json names the signal by
"obs" (an observation number, the key and the page's 「观察 N」) or by "id" (the key and the address, with "eyebrow" as the
page's top line). The output is one assignment, window.ATLAS_SIGNAL_V3 = {"27": {...}, "sx-01": {...}};, whose first "="
is that assignment, so the plugin's parseDataJs reads it.
Rendering is in web/signal-v3.js. The only page wording here is the default chart captions in CHARTS; a chart's
"caption" in summary.json (charts.<chart id or data key>.caption) replaces the default.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEF_SRC = os.path.expanduser("~/Documents/atlas-dev-update-20261220/signals-v3")
DEF_WEB = os.path.normpath(os.path.join(HERE, "..", "..", "web"))

# report.md sections not rendered from markdown (summary.json covers them)
SKIP_SECTIONS = ("层级", "时间线", "关键数字")
# the derivation: 「## 推导过程」 with 「### 1. 一句话」, or the older 「## 判断路线」 with 「### 【动作】一句话」
STEP_SECTIONS = ("推导过程", "判断路线")
# folds, in page order: 「为什么大家可能没注意到」 and 「可学的规律」 merged; 数据口径 split in two (its text before the first
# ### → 「数据口径」, its ### subsections → 「用到的和没用到的信息源，修订记录」); the source ledger sits third
FOLD_MISSED = ("为什么大家可能没注意到，以及可学的规律", ("为什么大家可能没注意到", "可学的规律"))
FOLD_CALIBER, FOLD_USED = "数据口径", "用到的和没用到的信息源，修订记录"
# sources.md groups, by name: 资料库 → library entries (no outside link); 没有打开/没打开/打不开/未打开 → not opened;
# 打开过 → opened; any other name is counted under its own name. The 来源 cell lists the kinds in file order.
GROUP_KINDS = (("资料库", "资料库"), (("没有打开", "没打开", "打不开", "未打开"), "没打开"), ("打开过", "打开过"))
# a library entry's id as Atlas's library writes it (web/data/library-items.js, column 9)
LIB_ID_RX = re.compile(r"(?<![\w:/.-])[A-Za-z][\w.-]*:[^\s，,。；;|（）()「」、]+")

# Atlas's accent is its orange mark (--mark), so the captions say 橙 where the brief said 红
ACCENT_WORD = "橙"
CHARTS = {
    "27": [
        {"id": "compute", "kind": "bar-log", "data": "compute_vs_error", "min": 0.3, "max": 21000,
         "match": {"table": "| 模型 | 训练 GPU 小时 | 行走类全身误差（毫米） | GPU 小时的出处 |"},
         "caption": "条的长度是训练所用 GPU 小时，**对数刻度**，每长一截是十倍。右边的毫米数是行走类（Locomotion-80）全身位置误差，越小越好。红色两行来自 Holosoma 论文，用的是它自己的评测协议，和其余各行差约 1 毫米，不能排名次。GPU 小时的出处强度不一：前三行是榜单引用对方报告的总数，最后两行是榜单方实测。数字来自 sim2real 榜单数据文件（12-16 提交）和 Holosoma 论文。"},
        {"id": "stack", "kind": "flow", "match": {"para": "示意：上层决定做什么 →"},
         "rows": [{"label": "", "boxes": [{"t": "上层：决定做什么"}, {"t": "参考动作：遥操作或录好的动作"},
                                          {"t": "全身跟踪器，每秒 50 次", "accent": True}, {"t": "29 个关节的目标位置"}]}],
         "caption": "示意图。红框是这份报告讲的那一层。Holosoma 权重的元数据里写明控制频率 50 Hz、输出 29 维。"},
        {"id": "recipes", "kind": "flow", "match": {"table": "| 做法 | 步骤 | 算力 |"},
         "rows": [{"label": "PPO：靠试错", "boxes": [{"t": "26 万个仿真机器人同时试"}, {"t": "看哪些动作得分高"}, {"t": "小步调整策略"},
                                                      {"t": "重复 4 万轮，约 6,000 GPU 小时"}]},
                  {"label": "世界模型：靠求导", "boxes": [{"t": "用仿真数据学一个能预测下一刻的模型", "outline": True},
                                                          {"t": "在模型里往前想象几步", "outline": True},
                                                          {"t": "把误差沿模型反传，直接算出怎么改", "outline": True},
                                                          {"t": "36 GPU 小时到不足 1 GPU 小时", "accent": True}]}],
         "caption": "示意图。两行的算力数字出自 Holosoma 论文（6,000 与 36）和 sim2real 榜单的实测记录（不足 1）。三组数的语料大小不同，不是同一条件下的对照。"},
        {"id": "drift", "kind": "bar", "data": "real_robot_drift_m", "max": 0.65, "unit": " 米", "accent_if": "Global",
         "match": {"table": "| 配置 | 真机平均根部漂移 |"},
         "caption": "真机上根部位置的平均漂移，Holosoma 论文自报。分母是四段动作，每段 13.5 到 32 秒，对比的基线只有 SONIC v1.1 一个。它不是长时间作业的漂移，也没有第二方量过。"},
    ],
}


def split_sections(md, level):
    """[(heading, body)] for headings of exactly this level; text before the first heading is (None, body)."""
    rx = re.compile(r"^" + "#" * level + r"(?!#)\s*(.+?)\s*#*\s*$")
    out, head, buf, fence = [], None, [], False
    for line in md.splitlines():
        if line.strip().startswith("```"):
            fence = not fence
        m = None if fence else rx.match(line)
        if m:
            out.append((head, "\n".join(buf).strip("\n")))
            head, buf = m.group(1).strip(), []
        else:
            buf.append(line)
    out.append((head, "\n".join(buf).strip("\n")))
    return out


SOURCE_RX = re.compile(r"^\s*(?:[*_]{2})?来源(?:[*_]{2})?\s*[：:]")


def parse_step(i, head, body):
    # 「### 4. 排在一起看：…」 is shown as written; 「### 【动作】一句话」 loses its tags and gets its number
    title = head.strip()
    if not re.match(r"^\d+\s*[.、．]", title):
        title = f"{i}. " + re.sub(r"【[^】]*】", "", title).strip()
    paras, source = [], []
    for p in re.split(r"\n\s*\n", body.strip()):
        if p.strip():
            (source if SOURCE_RX.match(p) else paras).append(p.strip())
    src = SOURCE_RX.sub("", "\n\n".join(source), count=1).strip() if source else ""
    return {"title": title, "md": "\n\n".join(paras), "source": src}


# the signal-page spec (v0.6; tiers carry "basis"): 「## 主图」 or 「## 变了多少」 becomes the 变了多少 section under 要点;
# these three fold, in file order, before the source ledger; every other ## renders in file order. 「## 材料…」 becomes a
# four-column table (日期 | 谁做了什么 | 原文怎么写 | 这说明什么), from its 「### 月-日　标题」 entries (the logic of the spec's
# mat_table.py) or from a table already in that shape.
V4_FIGURE, V4_FOLDS, V4_MAT = ("主图", "变了多少"), ("数字核对表", "独立来源", "数据口径"), "材料"
MAT_HEAD = ["日期", "谁做了什么", "原文怎么写", "这说明什么"]
NOT_READ = "原文没有读到"


def quote_lines(lines):
    """a quote's lines → {"orig", "zh", "by"}: 「…」 is the original, 「— …」 the source line, anything else the meaning"""
    q = {"orig": "", "zh": "", "by": ""}
    for l in (x.strip() for x in lines):
        if not l:
            continue
        if re.match(r"^[—–]\s", l):
            q["by"] = re.sub(r"^[—–]\s*", "", l)
        elif l.startswith("「") and not q["orig"]:
            q["orig"] = l
        else:
            q["zh"] = (q["zh"] + " " + l).strip()
    return q


def mat_from_entries(body):
    """mat_table.py's rules: per dated entry, paragraphs before the first quote are 谁做了什么, quotes go to 原文怎么写,
    paragraphs after them to 这说明什么; a line ending in 「：」 is left out; with no quote and two or more paragraphs,
    the last one is 这说明什么. A ### without the full-width space after a date (「把这几条放在一起看」) stays as text after."""
    subs = split_sections(body, 3)
    intro, rows, after = subs[0][1].strip(), [], []
    for head, text in subs[1:]:
        if "\u3000" not in head:
            after.append(f"### {head}\n\n{text.strip()}")
            continue
        date, title = (x.strip() for x in head.split("\u3000", 1))
        did, quotes, means = [], [], []
        blocks = [x.strip() for x in re.split(r"\n\s*\n", text) if x.strip()]
        i = 0
        while i < len(blocks):
            x = blocks[i]
            if x.startswith(">"):
                q = [x]
                while i + 1 < len(blocks) and blocks[i + 1].startswith(">"):
                    i += 1
                    q.append(blocks[i])
                quotes.append(quote_lines(re.sub(r"^>\s?", "", l) for l in "\n".join(q).split("\n")))
            elif x.endswith("："):
                pass
            elif not quotes:
                did.append(x)
            else:
                means.append(x)
            i += 1
        if not quotes and len(did) > 1:
            means = [did.pop()]
        rows.append({"date": date, "title": title, "did": did, "quotes": quotes, "means": means})
    return {"intro": intro, "rows": rows, "after": "\n\n".join(after)}


SPAN_RX = re.compile(r'^<span class="(orig|by)">(.*)</span>$', re.S)


def mat_from_table(body):
    """the same table already written out (mat_table.py's output): its <br>, <span class="orig|by"> mini-markup is read
    back into fields here; any other markup stays text (the page escapes it)"""
    lines = body.splitlines()
    at = next(i for i, l in enumerate(lines) if l.strip().startswith("|") and [c.strip() for c in l.strip().strip("|").split("|")] == MAT_HEAD)
    end = at + 2
    while end < len(lines) and lines[end].strip().startswith("|"):
        end += 1
    split = lambda c: [x.strip() for x in re.split(r"<br>\s*<br>", c) if x.strip()]
    rows = []
    for l in lines[at + 2:end]:
        c = [x.strip() for x in re.split(r"(?<!\\)\|", l.strip().strip("|"))]
        c = [x.replace("\\|", "|") for x in c] + [""] * (4 - len(c))
        who = split(c[1])
        m = re.match(r"^\*\*(.+?)\*\*(?:<br>)?(.*)$", who[0], re.S) if who else None
        title, did = (m.group(1), ([m.group(2).strip()] if m.group(2).strip() else []) + who[1:]) if m else ("", who)
        quotes = []
        for q in ([] if c[2].strip() == NOT_READ else split(c[2])):
            parts = [x.strip() for x in re.split(r"<br>", q)]
            d = {"orig": "", "zh": "", "by": ""}
            for x in parts:
                sm = SPAN_RX.match(x)
                if sm:
                    d[sm.group(1)] = sm.group(2).strip()
                elif x:
                    d["zh"] = (d["zh"] + " " + x).strip()
            quotes.append(d)
        rows.append({"date": c[0], "title": title, "did": did, "quotes": quotes, "means": split(c[3])})
    return {"intro": "\n".join(lines[:at]).strip(), "rows": rows, "after": "\n".join(lines[end:]).strip()}


def parse_mat(body):
    has_table = any(l.strip().startswith("|") and [c.strip() for c in l.strip().strip("|").split("|")] == MAT_HEAD for l in body.splitlines())
    mat = mat_from_table(body) if has_table else mat_from_entries(body)
    for r in mat["rows"]:
        if len(r["quotes"]) > 2:
            print(f"  note: 材料 {r['date']} has {len(r['quotes'])} quotes (the spec allows 2 per row)")
    return mat


def parse_report_v4(md):
    out = {"steps_intro": "", "steps": [], "sections": [], "folds": [], "figure": ""}
    for head, body in split_sections(md, 2):
        if head is None:
            continue
        name = re.sub(r"^\s*\d+\s*[.、．]\s*", "", head)
        if name.startswith(SKIP_SECTIONS):
            continue
        if name in V4_FIGURE:
            out["figure"] = body.strip()
        elif name.startswith(V4_MAT):
            out["sections"].append({"h": name, "mat": parse_mat(body)})
        elif name.startswith(STEP_SECTIONS):
            subs = split_sections(body, 3)
            out["steps_intro"] = subs[0][1].strip()
            out["steps"] = [parse_step(i, h, b) for i, (h, b) in enumerate(subs[1:], 1)]
            out["sections"].append({"h": "推导过程", "steps": True})
        elif name.startswith(V4_FOLDS):
            out["folds"].append({"key": f"f{len(out['folds']) + 1}", "h": name, "parts": [{"h": "", "md": body.strip()}]})
        else:
            out["sections"].append({"h": name, "md": body.strip()})
    out["folds"].append({"key": "sources", "h": "来源台账", "parts": []})
    return out


def parse_report(md):
    """report.md → {"steps_intro", "steps", "sections", "folds"}; sections keep report order ({"h", "steps": true} marks
    where the derivation goes); folds are [{"key", "h", "parts": [{"h", "md"}]}] with the ledger as key "sources"."""
    out = {"steps_intro": "", "steps": [], "sections": [], "folds": []}
    missed, caliber, used = [], [], []
    for head, body in split_sections(md, 2):
        if head is None:
            continue  # the H1, 层级, lede and 「截至 … · 复核 …」 line: summary.json has them
        name = re.sub(r"^\s*\d+\s*[.、．]\s*", "", head)
        if name.startswith(SKIP_SECTIONS):
            continue
        if name.startswith(STEP_SECTIONS):
            subs = split_sections(body, 3)
            out["steps_intro"] = subs[0][1].strip()
            out["steps"] = [parse_step(i, h, b) for i, (h, b) in enumerate(subs[1:], 1)]
            out["sections"].append({"h": "推导过程", "steps": True})
        elif name.startswith(FOLD_MISSED[1]):
            missed.append({"h": name, "md": body.strip()})
        elif name.startswith(FOLD_CALIBER):
            subs = split_sections(body, 3)
            if subs[0][1].strip():
                caliber.append({"h": "", "md": subs[0][1].strip()})
            used += [{"h": h, "md": b.strip()} for h, b in subs[1:]]
        else:
            out["sections"].append({"h": name, "md": body.strip()})
    for key, title, parts in (("missed", FOLD_MISSED[0], missed), ("caliber", FOLD_CALIBER, caliber), ("sources", "来源台账", None), ("used", FOLD_USED, used)):
        if parts is None or parts:
            out["folds"].append({"key": key, "h": title, "parts": parts or []})
    return out


def parse_tables(md):
    """sources.md → [{"name", "cols", "rows"}], one per ## section's table; cells stay markdown."""
    tables = []
    cells = lambda l: [c.strip() for c in re.split(r"(?<!\\)\|", l.strip().strip("|"))]
    for head, body in split_sections(md, 2):
        if head is None:
            continue
        lines = [l.strip() for l in body.splitlines() if l.strip().startswith("|")]
        rows = [cells(l) for l in lines[2:] if not re.fullmatch(r"[|\s:-]+", l)] if len(lines) >= 2 else []
        tables.append({"name": head, "cols": cells(lines[0]) if lines else [], "rows": rows})
    return tables


LINK_RX = re.compile(r"\[([^\]]+)\]\((https?://[^)\s]+)\)")


def group_kind(name):
    for words, kind in GROUP_KINDS:
        if any(w in name for w in ((words,) if isinstance(words, str) else words)):
            return kind
    return name


def ledger(tables, lib_ids=frozenset()):
    """number the rows 1, 2, 3… in file order: a linked row by its link's first appearance (same URL, same number), a row
    naming an Atlas library entry (lib_ids) by that entry; other rows get none. Rows become {"n", "cells"} plus "lib" (the
    entry's id) where one matched. Returns url → {n, label, date, what}, and the groups [{"kind", "count"}] in file order."""
    n, by_url, groups = 0, {}, []
    for t in tables:
        ci = {c: i for i, c in enumerate(t["cols"])}
        rows = []
        for r in t["rows"]:
            cell = lambda k: r[ci[k]] if k in ci and ci[k] < len(r) else ""
            m = LINK_RX.search(cell("链接")) or next((x for x in map(LINK_RX.search, r) if x), None)
            lib = next((x for c in r for x in LIB_ID_RX.findall(c) if x in lib_ids), "") if not m else ""
            key = m.group(2) if m else ("lib:" + lib if lib else "")
            num = 0
            if key:
                if key not in by_url:
                    n += 1
                    label = m.group(1) if m else re.sub(r"[，,]\s*" + re.escape(lib) + r"\s*$", "", cell("条目") or lib)
                    by_url[key] = {"n": n, "label": label, "date": cell("日期"), "what": cell("用来证明什么")}
                num = by_url[key]["n"]
            rows.append({"n": num, "cells": r, **({"lib": lib} if lib else {})})
        t["rows"] = rows
        kind = group_kind(t["name"])
        g = next((x for x in groups if x["kind"] == kind), None)
        if g:
            g["count"] += len(rows)
        else:
            groups.append({"kind": kind, "count": len(rows)})
    return by_url, groups


def library_ids(web):
    p = os.path.join(web, "data", "library-items.js")
    if not os.path.exists(p):
        return frozenset()
    t = open(p, encoding="utf-8").read()
    d = json.loads(t[t.index("=") + 1:].strip().rstrip(";"))
    return frozenset(r[9] for r in d.get("rows", []) if isinstance(r, list) and len(r) > 9 and isinstance(r[9], str) and r[9])


def accent_words(x):
    if isinstance(x, str):
        return x.replace("红色", ACCENT_WORD + "色").replace("红框", ACCENT_WORD + "框")
    if isinstance(x, list):
        return [accent_words(y) for y in x]
    if isinstance(x, dict):
        return {k: accent_words(v) for k, v in x.items()}
    return x


ID_RX = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")


def chart_list(key, s):
    """the default charts for this signal, each with summary.json's own caption where it gives one"""
    given = s.get("charts") if isinstance(s.get("charts"), dict) else {}
    out = []
    for c in CHARTS.get(key, []):
        c = dict(c)
        for k in (c.get("id"), c.get("data")):
            cap = given.get(k, {}).get("caption") if k and isinstance(given.get(k), dict) else None
            if isinstance(cap, str) and cap.strip():
                c["caption"] = cap.strip()
                break
        out.append(c)
    return out


def priority(s):
    """summary.json "priority": 「高」/「中」/「低」, or {"level": …}; anything else is left empty"""
    p = s.get("priority")
    p = p.get("level") if isinstance(p, dict) else p
    p = p.strip().rstrip("优先") if isinstance(p, str) else ""
    return p if p in ("高", "中", "低") else ""


def build_one(folder, v2, lib_ids=frozenset()):
    s = json.load(open(os.path.join(folder, "summary.json"), encoding="utf-8"))
    if s.get("obs") is not None:
        num, sid = str(s["obs"]), ""
    elif isinstance(s.get("id"), str) and ID_RX.match(s["id"]) and not s["id"].isdigit():
        num = sid = s["id"]
    else:
        raise SystemExit(f"{folder}/summary.json: needs \"obs\" (a number) or \"id\" (lower-case letters, digits, '-')")
    tiers = [t for t in s.get("tiers", []) if isinstance(t, dict)]  # in the file's order
    v4 = any(isinstance(t.get("basis"), str) and t["basis"].strip() for t in tiers)
    srcp, repp = os.path.join(folder, "sources.md"), os.path.join(folder, "report.md")
    if not os.path.exists(repp):
        repp = os.path.join(folder, "body.md")  # the spec's file name: the body from 「## 主图」 on
    tables = parse_tables(open(srcp, encoding="utf-8").read()) if os.path.exists(srcp) else []
    by_url, groups = ledger(tables, lib_ids)
    opened = sum(g["count"] for g in groups if g["kind"] == "打开过")
    unopened = sum(g["count"] for g in groups if g["kind"] == "没打开")
    report = (parse_report_v4 if v4 else parse_report)(open(repp, encoding="utf-8").read()) if os.path.exists(repp) else None
    tl = [t for t in s.get("timeline", []) if isinstance(t, dict)]
    card = v2.get(num) if isinstance(v2.get(num), dict) else {}
    return num, {
        "num": num, "id": sid, "eyebrow": s.get("eyebrow", "") if isinstance(s.get("eyebrow"), str) else "",
        "slug": s.get("slug", ""), "src_title": card.get("src_title", "") if not sid else "",
        "title": s.get("title", ""), "lede": s.get("lede", ""),
        "tiers": tiers, "main_tier": tiers[0].get("status", "") if tiers else "",
        "signal_date": s.get("signal_date", ""), "first_seen": tl[0].get("date", "") if tl else "",
        "as_of": s.get("as_of", ""), "window": s.get("window", ""), "author": s.get("author", ""), "reviewer": s.get("reviewer", ""),
        "alert": s.get("alert"), "timeline": tl, "key_numbers": s.get("key_numbers", []), "data": s.get("charts", {}),
        "charts": accent_words(chart_list(num, s)),
        "sources": {"tables": tables, "by_url": by_url, "opened": opened, "unopened": unopened, "groups": groups},
        "report": report, **({"format": "v4", "priority": priority(s)} if v4 else {}),
    }


def main(argv):
    arg = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
    src, web = os.path.expanduser(arg("--src", DEF_SRC)), arg("--web", DEF_WEB)
    out = arg("--out", os.path.join(web, "data", "signal-v3.js"))
    v2 = {}
    v2p = os.path.join(web, "data", "obs-v2.js")
    if os.path.exists(v2p):
        t = open(v2p, encoding="utf-8").read()
        v2 = json.loads(t[t.index("=") + 1:].strip().rstrip(";"))
    lib_ids = library_ids(web)
    folders = [src] if os.path.exists(os.path.join(src, "summary.json")) else sorted(
        os.path.join(src, d) for d in os.listdir(src) if os.path.exists(os.path.join(src, d, "summary.json")))
    data = {}
    for f in folders:
        num, rec = build_one(f, v2, lib_ids)
        if num in data:
            raise SystemExit(f"two folders give the key {num}: {data[num]['slug']} and {os.path.basename(f)}")
        data[num] = rec
        r = rec["report"]
        print(f"{'obs ' if not rec['id'] else ''}{num}: {len(rec['tiers'])} tiers, {len(rec['timeline'])} timeline rows, {len(rec['sources']['by_url'])} numbered sources, "
              f"{' · '.join(g['kind'] + ' ' + str(g['count']) for g in rec['sources']['groups'])}; "
              + (f"report: {len(r['steps'])} steps, sections {[x['h'] for x in r['sections']]}, folds {[(x['h'], len(x['parts'])) for x in r['folds']]}" if r else "no report.md"))
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    open(out, "w", encoding="utf-8").write("window.ATLAS_SIGNAL_V3 = " + body + ";\n")
    print(f"wrote {out} ({len(body):,} chars)")


if __name__ == "__main__":
    main(sys.argv[1:])
