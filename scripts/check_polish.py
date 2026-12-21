#!/usr/bin/env python3
"""Did a polish pass keep the draft's facts?

    python3 -I scripts/check_polish.py <polish folder> <draft folder> [<draft folder> ...]

Folders are under notes/reader/. For every card in the polish folder it compares the numbers, dates and
Latin-letter words with the draft it was made from, and the shape of the card. Anything added is the
polisher's own; anything dropped is a fact that went missing. A person still reads the flagged cards.
"""
import json
import os
import re
import sys

READER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "notes", "reader")
TOKEN = re.compile(r"\d[\d.,:/\-–~%]*\d|\d|[A-Za-z][A-Za-z0-9.+_\-/]*[A-Za-z0-9]|[A-Za-z]")


def flat(x):
    if isinstance(x, dict):
        return " ".join(flat(v) for v in x.values())
    if isinstance(x, list):
        return " ".join(flat(v) for v in x)
    return str(x)


def tokens(card):
    return {t.lower().rstrip(".,") for t in TOKEN.findall(flat(card))}


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    polish, drafts = sys.argv[1], sys.argv[2:]
    flagged = total = 0
    for name in sorted(os.listdir(os.path.join(READER, polish)), key=lambda s: (not s[:-5].isdigit(), int(s[:-5]) if s[:-5].isdigit() else 0)):
        n = name[:-5]
        if not name.endswith(".json") or not (n.isdigit() or n == "day"):
            continue
        after = json.load(open(os.path.join(READER, polish, name), encoding="utf-8"))
        src = next((os.path.join(READER, d, name) for d in drafts if os.path.exists(os.path.join(READER, d, name))), None)
        if not src:
            print("%s: no draft found" % n)
            continue
        before = json.load(open(src, encoding="utf-8"))
        total += 1
        notes = []
        if "error" in after:
            notes.append("not parsed")
        else:
            if list(after) != list(before):
                notes.append("fields differ: %s" % sorted(set(after) ^ set(before)))
            for k in ("terms", "evidence", "could_be_wrong"):
                if isinstance(before.get(k), list) and len(after.get(k) or []) != len(before[k]):
                    notes.append("%s %d -> %d" % (k, len(before[k]), len(after.get(k) or [])))
            for a, b in zip(after.get("evidence") or [], before.get("evidence") or []):
                if (a.get("source"), a.get("date")) != (b.get("source"), b.get("date")):
                    notes.append("evidence source/date changed: %s | %s" % (b.get("source"), a.get("source")))
            added, dropped = sorted(tokens(after) - tokens(before)), sorted(tokens(before) - tokens(after))
            if added:
                notes.append("added: " + ", ".join(added))
            if dropped:
                notes.append("dropped: " + ", ".join(dropped))
            title = after.get("title", "")
            if n != "day" and not 15 <= len(title) <= 28:
                notes.append("title %d chars" % len(title))
        flagged += bool(notes)
        print("%s: %s" % (n, "; ".join(notes) if notes else "same facts"))
    print("%d cards, %d flagged" % (total, flagged))


if __name__ == "__main__":
    main()
