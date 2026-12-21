#!/usr/bin/env python3
"""Input for a polish pass over cards another model already wrote.

    python3 -I scripts/build_polish_input.py <label> <draft folder> [<draft folder> ...] [--out <name>.json]

Each draft folder is a writer's output folder under notes/reader/ (kimi-coding-<label>, or the lanes of a
batch that is still running). Every <n>.json found (and day.json) that was written for this graph becomes
one item whose text is the draft card itself: the polisher sees no other material, so anything in its answer that is not in the draft is its
own addition and easy to find. Writes notes/reader/input-<label>-polish.json for run_kimi.py --prompt
prompt-polish.md.
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
READER = os.path.join(ROOT, "notes", "reader")
LIMITS = {"card": "summary 不超过 60 个字", "day": "title 12 到 24 个字，summary 120 到 220 个字"}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 2:
        sys.exit(__doc__)
    label, folders = args[0], args[1:]
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "input-%s-polish.json" % label
    if out in folders:
        folders.remove(out)
    src = json.load(open(os.path.join(READER, "input-%s.json" % label), encoding="utf-8"))
    titles = {str(i["n"]): i["title"] for i in src["items"]}
    items, seen = [], set()
    for folder in folders:
        for f in sorted(glob.glob(os.path.join(READER, folder, "*.json"))):
            n = os.path.basename(f)[:-5]
            if n in seen or not (n in titles or n == "day"):
                continue  # usage.json, all.json, <n>.raw.json
            card = json.load(open(f, encoding="utf-8"))
            if not isinstance(card, dict) or "error" in card or "title" not in card:
                continue
            if "written_for" in card:
                continue  # carried from an older graph (carry_cards.py): it is polished under that graph's label
            seen.add(n)
            text = "## 卡片初稿（%s）\n\n```json\n%s\n```" % (LIMITS["day" if n == "day" else "card"], json.dumps(card, ensure_ascii=False, indent=1))
            items.append({"n": n, "title": titles.get(n, "day"), "from": folder, "text": text})
    items.sort(key=lambda i: (i["n"] == "day", int(i["n"]) if i["n"].isdigit() else 0))
    data = {"graph_label": label, "note": "drafts to polish; each item's text is the draft card and nothing else", "items": items}
    path = os.path.join(READER, out)
    json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("%s: %d drafts (%s)" % (os.path.relpath(path, ROOT), len(items), ", ".join(i["n"] for i in items)))


if __name__ == "__main__":
    main()
