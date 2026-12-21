#!/usr/bin/env python3
"""Build web/data/signal-v3.js: observation pages rebuilt as a full report.

usage: python3 build-signal-v3.py [--src DIR] [--web DIR] [--out FILE]

--src  a folder of obs-<N>/ folders, or one obs-<N>/ folder
       (default ~/Documents/atlas-dev-update-20261220/signals-v3)
--web  the Atlas web folder (default: the web/ folder next to plugin/); obs-v2.js there supplies src_title
--out  default <web>/data/signal-v3.js

Each obs folder holds summary.json (required), sources.md and report.md (both optional). The output is one assignment,
window.ATLAS_SIGNAL_V3 = {"27": {...}};, whose first "=" is that assignment, so the plugin's parseDataJs reads it.
Rendering is in web/signal-v3.js. The only page wording here is the chart captions in CHARTS (not in the source files).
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
# sources.md tables: a name containing 打开过 counts as opened, one containing 打不开 as not opened
OPENED_WORD, UNOPENED_WORD = "打开过", "打不开"
TIER_ORDER = ("信号", "确认", "线索")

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


def ledger(tables):
    """number the linked rows 1, 2, 3… by the link's first appearance across the tables (same URL, same number; a row
    without a link gets none). Rows become {"n", "cells"}; returns url → {n, label, date, what}, opened, not opened."""
    n, by_url, opened, unopened = 0, {}, 0, 0
    for t in tables:
        ci = {c: i for i, c in enumerate(t["cols"])}
        rows = []
        for r in t["rows"]:
            cell = lambda k: r[ci[k]] if k in ci and ci[k] < len(r) else ""
            m = LINK_RX.search(cell("链接")) or next((x for x in map(LINK_RX.search, r) if x), None)
            num = 0
            if m:
                if m.group(2) not in by_url:
                    n += 1
                    by_url[m.group(2)] = {"n": n, "label": m.group(1), "date": cell("日期"), "what": cell("用来证明什么")}
                num = by_url[m.group(2)]["n"]
            rows.append({"n": num, "cells": r})
        t["rows"] = rows
        if UNOPENED_WORD in t["name"]:
            unopened += len(rows)
        elif OPENED_WORD in t["name"]:
            opened += len(rows)
    return by_url, opened, unopened


def accent_words(x):
    if isinstance(x, str):
        return x.replace("红色", ACCENT_WORD + "色").replace("红框", ACCENT_WORD + "框")
    if isinstance(x, list):
        return [accent_words(y) for y in x]
    if isinstance(x, dict):
        return {k: accent_words(v) for k, v in x.items()}
    return x


def build_one(folder, v2):
    s = json.load(open(os.path.join(folder, "summary.json"), encoding="utf-8"))
    num = str(s["obs"])
    tiers = [t for t in s.get("tiers", []) if isinstance(t, dict)]
    rank = lambda t: TIER_ORDER.index(t.get("status")) if t.get("status") in TIER_ORDER else len(TIER_ORDER)
    tiers = sorted(tiers, key=rank)  # the source is already ordered; a stable sort keeps same-status rows in place
    srcp, repp = os.path.join(folder, "sources.md"), os.path.join(folder, "report.md")
    tables = parse_tables(open(srcp, encoding="utf-8").read()) if os.path.exists(srcp) else []
    by_url, opened, unopened = ledger(tables)
    report = parse_report(open(repp, encoding="utf-8").read()) if os.path.exists(repp) else None
    tl = [t for t in s.get("timeline", []) if isinstance(t, dict)]
    card = v2.get(num) if isinstance(v2.get(num), dict) else {}
    return num, {
        "num": num, "slug": s.get("slug", ""), "src_title": card.get("src_title", ""),
        "title": s.get("title", ""), "lede": s.get("lede", ""),
        "tiers": tiers, "main_tier": tiers[0].get("status", "") if tiers else "",
        "signal_date": s.get("signal_date", ""), "first_seen": tl[0].get("date", "") if tl else "",
        "as_of": s.get("as_of", ""), "window": s.get("window", ""), "author": s.get("author", ""), "reviewer": s.get("reviewer", ""),
        "alert": s.get("alert"), "timeline": tl, "key_numbers": s.get("key_numbers", []), "data": s.get("charts", {}),
        "charts": accent_words(CHARTS.get(num, [])),
        "sources": {"tables": tables, "by_url": by_url, "opened": opened, "unopened": unopened},
        "report": report,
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
    folders = [src] if os.path.exists(os.path.join(src, "summary.json")) else sorted(
        os.path.join(src, d) for d in os.listdir(src) if os.path.exists(os.path.join(src, d, "summary.json")))
    data = {}
    for f in folders:
        num, rec = build_one(f, v2)
        data[num] = rec
        r = rec["report"]
        print(f"obs {num}: {len(rec['tiers'])} tiers, {len(rec['timeline'])} timeline rows, {len(rec['sources']['by_url'])} numbered sources, "
              f"opened {rec['sources']['opened']} / not opened {rec['sources']['unopened']}; "
              + (f"report: {len(r['steps'])} steps, sections {[x['h'] for x in r['sections']]}, folds {[(x['h'], len(x['parts'])) for x in r['folds']]}" if r else "no report.md"))
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    open(out, "w", encoding="utf-8").write("window.ATLAS_SIGNAL_V3 = " + body + ";\n")
    print(f"wrote {out} ({len(body):,} chars)")


if __name__ == "__main__":
    main(sys.argv[1:])
