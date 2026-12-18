#!/usr/bin/env python3
"""Build notes/reader/input-<label>.json: what each card writer reads for one graph.

    python3 -I scripts/build_reader_input.py <index.json | graph folder> [--items 1-9,12] [--prev <older input.json>]

One entry per active watch item (the numbered "### N." items outside the baseline sections): the
item's own text, its row in the per-item review table of the graph's own day, and the full text of
the object and person pages the item links. An item that links no page keeps the pages an older
input gave the item of the same title (--prev). All of it is the agent's text, verbatim.
Also writes input-<label>-day.json: the 最终结论 section of that day's journal, for the overview's lead card.
"""
import argparse
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from read_graph import LINK, load, parse_watchlist, table_rows  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = re.compile(r"((?:objects|people)/[\w.-]+\.md)$")
MAX_PAGES = 3
NO_ROW = "这一条是当天新加入的，当天的逐项复核表里没有它的行；当天的情况见观察项原文。"
NO_TABLE = "当天 agent 没有写逐项的表；当天的情况见观察项原文。"


def day_rows(md, groups, label):
    """(item number -> the item's cell in the per-item table the agent wrote on the graph's own day, that column's
    heading), or (None, "") when that day has no such table. The heading goes to the model with the cell: a cell
    such as "无新正文。**12-24**" under 「今日边界与锁定复查日」 ends with the next review date, and a model that
    is not told so writes it as the date the item was last checked. The table's heading changes between days ("旧 #1–#31 的 2026-12-02
    逐项复核", "旧 #1–#39 逐项期限锁定（另加新 #40）"): without a dated 逐项复核 heading it is the per-item table
    inside the day's own block of the watchlist ("# 2026-12-06 当前控制层 …")."""
    num = lambda c: c[0].strip().strip("*").strip()  # the day's new item can be a bold row: "| **41** | **Dex-DAgger …** |"
    numbered = lambda g: [c for c in table_rows(g["body"]) if len(c) >= 3 and num(c).isdigit()]
    g = next((g for g in reversed(groups) if "逐项复核" in g["title"] and label in g["title"] and "基线" not in g["title"]), None)
    if not g:
        heads = [m.start() for m in re.finditer(r"(?m)^# .*$", md) if label in m.group()]
        day_groups = parse_watchlist(md[heads[-1]:])[1] if heads else []
        g = next((x for x in day_groups if "逐项" in x["title"] and "基线" not in x["title"] and numbered(x)), None)
    if not g:
        return None, ""
    head = [c.strip() for c in next(l for l in g["body"].splitlines() if l.strip().startswith("|")).strip().strip("|").split("|")]
    return {num(c): c[2] for c in numbered(g)}, head[2] if len(head) > 2 else ""


def section(md, name):
    """The text under '## <name>' up to the next '## ' heading."""
    m = re.search(r"^## %s[^\n]*\n(.*?)(?=^## |\Z)" % re.escape(name), md, re.M | re.S)
    return m.group(1).strip() if m else ""


def wanted(spec):
    out = set()
    for part in (spec or "").split(","):
        if "-" in part:
            a, b = part.split("-")
            out |= set(range(int(a), int(b) + 1))
        elif part.strip():
            out.add(int(part))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--items")
    ap.add_argument("--prev")
    o = ap.parse_args()
    files, label, _ = load(o.src)
    items, groups, _ = parse_watchlist(files.get("watchlist.md", ""))
    (rows, head), only = day_rows(files.get("watchlist.md", ""), groups, label), wanted(o.items)
    run_day = "运行日期：%s。" % label  # what "today" and "so far" mean in the card
    row_text = lambda cell: "%s当天逐项表里这一栏的表头：%s。这一条的原文：%s" % (run_day, head, cell)
    prev = {i["title"]: [s["path"] for s in i["sources"]]
            for i in (json.load(open(o.prev, encoding="utf-8"))["items"] if o.prev else [])}
    out = []
    for it in items:
        if not it["num"].isdigit() or "基线" in it["group"]:
            continue
        n = int(it["num"])
        if only and n not in only:
            continue
        paths = []
        for _, url in LINK.findall(it["raw"]):
            m = PAGE.search(url.split("#")[0])
            if m and m.group(1) not in paths and m.group(1) in files:
                paths.append(m.group(1))
        paths = paths or [p for p in prev.get(it["title"], []) if p in files]
        out.append({"n": n, "group": it["group"], "title": it["title"],
                    "watch_text": "### %d. %s\n%s" % (n, it["title"], it["raw"]),
                    "status_run_day": run_day + NO_TABLE if rows is None else row_text(rows[str(n)]) if rows.get(str(n)) else run_day + NO_ROW,
                    "sources": [{"path": p, "text": files[p]} for p in paths[:MAX_PAGES]]})
    out.sort(key=lambda i: i["n"])
    note = ("Active watch items of the research agent's watchlist (graph %s), each with its row in that day's "
            "per-item review table and up to %d linked object or person pages, verbatim." % (label, MAX_PAGES))
    path = os.path.join(ROOT, "notes/reader/input-%s.json" % label)
    json.dump({"graph_label": label, "note": note, "items": out}, open(path, "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print("wrote %s: %d items, %d without a row in the day's table, %d without a linked page" % (
        path, len(out), sum(1 for i in out if i["status_run_day"].endswith((NO_ROW, NO_TABLE))), sum(1 for i in out if not i["sources"])))
    day = section(files.get("journal/%s.md" % label, ""), "最终结论")
    if day:
        path = os.path.join(ROOT, "notes/reader/input-%s-day.json" % label)
        json.dump({"graph_label": label, "note": "The 最终结论 section of the agent's journal of %s, verbatim." % label,
                   "items": [{"n": "day", "title": "day", "text": "## 当天日志的「最终结论」\n\n" + day}]},
                  open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("wrote %s: %d characters" % (path, len(day)))


if __name__ == "__main__":
    main()
