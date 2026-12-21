#!/usr/bin/env python3
"""Carry reader cards forward to a newer graph, and list the items that need a new card.

    python3 -I scripts/carry_cards.py <older label> <newer label>

A card is carried when what its writer read is unchanged: the item has the same title, the same item text and
the same linked pages (path and text) in notes/reader/input-<older>.json and input-<newer>.json. The day's row
of the agent's per-item table is not compared: the agent writes a new one every day, and a card stands on the
item text and the pages. Carried cards are copied to notes/reader/<writer>-<newer>/<n>.json with "written_for"
naming the graph they were written for. Items that are new, or whose text or pages changed, are printed: they
need a new draft, and a new polish of that draft. A card already in the newer folder is never overwritten,
unless it is itself a carried copy. A carried copy is removed when it no longer holds: the item's text or pages
have changed since (the agent edited the graph, or another run took the label), or the card it was copied from
is gone. The day card is never carried.
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(what, label):
    items = json.load(open(os.path.join(ROOT, "notes/reader/input-%s.json" % label), encoding="utf-8"))["items"]
    return {i["n"]: (i["title"], i["watch_text"], [(s["path"], s["text"]) for s in i["sources"]]) for i in items}


def carried(path):
    """Is this file a copy that an earlier carry put here?"""
    return os.path.exists(path) and "written_for" in json.load(open(path, encoding="utf-8"))


def main(older, newer):
    a, b = read("input", older), read("input", newer)
    same = sorted(n for n in b if a.get(n) == b[n])
    new = sorted(n for n in b if n not in a)
    changed = sorted(n for n in b if n in a and a[n] != b[n])
    for f in sorted(glob.glob(os.path.join(ROOT, "notes/reader/*-%s/*.json" % newer))):
        n = os.path.basename(f)[:-5]
        if n.isdigit() and int(n) not in same and carried(f):
            os.remove(f)
            print("removed %s: what it was written from has changed" % os.path.relpath(f, ROOT))
    for src in sorted(glob.glob(os.path.join(ROOT, "notes/reader/*-%s" % older))):
        if not os.path.isdir(src):
            continue
        writer = os.path.basename(src)[:-len(older) - 1]
        dst = os.path.join(ROOT, "notes/reader/%s-%s" % (writer, newer))
        done, missing = [], []
        for n in same:
            f = os.path.join(src, "%d.json" % n)
            card = json.load(open(f, encoding="utf-8")) if os.path.exists(f) else None
            t = os.path.join(dst, "%d.json" % n)
            if not card or "error" in card:
                missing.append(n)
                if carried(t):
                    os.remove(t)
                continue
            if os.path.exists(t) and not carried(t):
                continue  # a card written for the newer graph stays
            os.makedirs(dst, exist_ok=True)
            card.setdefault("written_for", older)
            with open(t, "w", encoding="utf-8") as out:
                json.dump(card, out, ensure_ascii=False, indent=1)
                out.write("\n")
            done.append(n)
        print("%s: carried %d %s%s" % (writer, len(done), done, "; no card yet for %s" % missing if missing else ""))
    print("unchanged items: %d of %d" % (len(same), len(b)))
    print("need a new card, new items: %s" % ",".join(map(str, new)))
    print("need a new card, text or pages changed: %s" % ",".join(map(str, changed)))


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
