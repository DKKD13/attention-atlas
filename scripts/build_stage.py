#!/usr/bin/env python3
"""Where each active watch item stands, for the 「消化到哪一步」 board: notes/reader/stage-<label>.json.

    python3 -I scripts/build_stage.py [--graph web/data/graph.js] [--prev notes/reader/stage-<older label>.json] [--unread-ok]

inside = how far the research circle has taken the item, outside = how much the outside has covered it.
The levels are the agent's own words (圈内: 刚出现 扩散中 已成默认 退潮; 外部: 未见 刚开始 已广泛). Which of the
agent's sentences speaks about the item itself is a reading. Readings are kept in notes/reader/stage-readings.json,
each with a hash of the text it was made from: the 圈内状态 and 外部世界 fields of the item's direction page, or
the item's own text where the page states no level. A reading is used only while that text is unchanged. When
the agent has rewritten it, or an item is new, this script writes nothing and prints what has to be read.
With --unread-ok it prints the same list and writes those items as not placed (unread: true), so a new day can
be shown before anyone has read it.
--prev marks the items whose level differs from an older stage file (was: the older levels).
"""
import hashlib
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_map import load_js  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
READINGS = os.path.join(ROOT, "notes/reader/stage-readings.json")
NOTE = ("Where each active watch item stands: inside = how far the research circle has taken it, outside = how much "
        "the outside has covered it. Levels are the agent's own words. how=rule: the direction page's stage field "
        "starts with that word. how=read: the field speaks of both the parent direction and this item, and the "
        "half about this item was taken (outside: 未见 = the item itself not found outside, 刚开始 = its name or "
        "headline claim reported but not its mechanism, 已广泛 = the item itself widely covered); the quoted "
        "sentence is the agent's. from=item: the direction page states no level and the sentences come from the "
        "watch item's own text. was: the levels in an older stage file (compared_with), where they differ.")
UNREAD = "agent 新写或改写了这一条的阶段描述，要重新读过才能放进表里"


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def sha(text):
    return hashlib.sha1((text or "").encode("utf-8")).hexdigest()[:12]


def lead(text):
    """The agent's headline for a field: its first bold run, else its first sentence."""
    m = re.search(r"\*\*(.+?)\*\*", text or "")
    return (m.group(1) if m else (text or "").split("。")[0]).strip()


def main():
    g = load_js(arg("--graph", os.path.join(ROOT, "web/data/graph.js")))
    objects = {o["id"]: o for o in g["objects"]}
    readings = json.load(open(READINGS, encoding="utf-8"))["readings"]
    items, todo = {}, []
    for w in g["watchlist"]:
        if not re.match(r"^\d+$", w.get("num") or "") or "基线" in w["group"]:
            continue
        n = w["num"]
        o = next((objects[i] for i in w.get("objects", []) if i in objects), None)
        fi, fo = (o["fields"].get("圈内状态", ""), o["fields"].get("外部世界", "")) if o else ("", "")
        mine = [r for r in readings if r["num"] == n]
        r = next((r for r in mine if r.get("from") == "item" and r["item_sha"] == sha(w["raw"])), None) or \
            next((r for r in mine if o and r.get("object") == o["id"] and r.get("inside_sha") == sha(fi)
                  and r.get("outside_sha") == sha(fo)), None)
        if not r and not o:
            items[n] = {"inside": None, "outside": None, "why": "没有对应的技术方向页"}
        elif not r:
            todo.append((n, w, o, fi, fo))
            items[n] = {"inside": None, "outside": None, "object": o["id"], "why": UNREAD, "unread": True}
        elif not r["inside"] and not r["outside"]:
            items[n] = {"inside": None, "outside": None, "object": o["id"], "why": r["why"]}
        else:
            items[n] = {"inside": r["inside"], "outside": r["outside"], **({"object": o["id"]} if o else {}),
                        "inside_quote": r.get("inside_quote") or lead(fi), "outside_quote": r.get("outside_quote") or lead(fo),
                        "how": "rule" if o and o["state"] == r["inside"] and o["outside"] == r["outside"] else "read"}
            if r.get("from") == "item":
                items[n]["from"] = "item"
    if todo:
        for n, w, o, fi, fo in todo:
            print("== %s %s | page %s | parser %s / %s" % (n, w["title"][:60], o["id"], o["state"], o["outside"]))
            print('   "num": "%s", "object": "%s", "inside_sha": "%s", "outside_sha": "%s"  (item_sha "%s")'
                  % (n, o["id"], sha(fi), sha(fo), sha(w["raw"])))
            print("   圈内状态: %s" % (fi or "(the page has no such field)")[:600].replace("\n", " "))
            print("   外部世界: %s" % (fo or "(the page has no such field)")[:600].replace("\n", " "))
        if "--unread-ok" not in sys.argv:
            sys.exit("%d item(s) need a reading in %s; nothing written" % (len(todo), os.path.relpath(READINGS, ROOT)))
        print("%d item(s) need a reading in %s; written as not placed" % (len(todo), os.path.relpath(READINGS, ROOT)))
    if arg("--prev"):
        prev = json.load(open(arg("--prev"), encoding="utf-8"))
        for n, s in items.items():
            p = prev["items"].get(n) or {}
            if s["inside"] and s["outside"] and p.get("inside") and p.get("outside") and (p["inside"], p["outside"]) != (s["inside"], s["outside"]):
                s["was"] = {"inside": p["inside"], "outside": p["outside"], "label": prev["label"]}
    path = os.path.join(ROOT, "notes/reader/stage-%s.json" % g["label"])
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"label": g["label"], "by": "Claude", "note": NOTE, **({"compared_with": prev["label"]} if arg("--prev") else {}), "items": items},
                  f, ensure_ascii=False, indent=1)
        f.write("\n")
    tally = {}
    for n, s in items.items():
        key = "%s × %s%s" % (s["inside"] or "-", s["outside"] or "-", " [%s]" % s["how"] if s.get("how") else " (%s)" % s["why"])
        tally.setdefault(key, []).append(n)
    for k in sorted(tally):
        print("%-44s %s" % (k, " ".join(tally[k])))
    moved = ["%s: %s × %s → %s × %s" % (n, s["was"]["inside"], s["was"]["outside"], s["inside"], s["outside"]) for n, s in items.items() if s.get("was")]
    print("wrote %s: %d items, %d placed%s" % (path, len(items), sum(1 for s in items.values() if s["inside"] and s["outside"]),
                                              "; moved since %s: %s" % (prev["label"], "; ".join(moved) or "none") if arg("--prev") else ""))


if __name__ == "__main__":
    main()
