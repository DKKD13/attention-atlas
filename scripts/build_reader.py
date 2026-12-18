"""Build web/data/reader.js: plain-language rewrites of the agent's watch items (and the day) for one graph.

    python3 -I scripts/build_reader.py 2026-11-29

Reads notes/reader/input-<label>.json (the agent's text the writers saw) and every notes/reader/<writer>-<label>/
folder (<n>.json per watch item, optional day.json). A card keeps the agent's item title, so the page can refuse
a card whose title no longer matches the graph it is shown with, and the object pages the writers read, so the
page can link them. A card with a missing or mistyped field is skipped and named.
notes/reader/stage-<label>.json, when present, is copied in as "stage": for each watch item the agent's level
words for inside and outside the research circle, with the agent's sentence each was taken from.
"""
import glob, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# first one present is shown by default (user, 12-18: Gemini reads better; 12-19: write cards with the free Kimi coding model,
# and try Gemini 4 Neon as a polish pass over those cards to compare before and after)
WRITERS = {"gemini": "Gemini 4 Neon", "neon-polish": "Gemini 4 Neon 润色", "kimi-coding": "Kimi Coding Model Pro 1216", "claude": "Claude Opus 5.5"}
BASE = {"neon-polish": "kimi-coding"}  # a polish pass names the writer whose draft it reworded
KEYS = ["title", "summary", "terms", "background", "why", "evidence", "could_be_wrong", "next"]
TEXT = ["title", "summary", "background", "why", "next"]


def problems(card):
    out = [k for k in KEYS if k not in card]
    if out:
        return ["missing " + ", ".join(out)]
    out += [k for k in TEXT if not isinstance(card[k], str) or not card[k].strip()]
    rows = lambda k, fields: isinstance(card[k], list) and card[k] and all(
        isinstance(r, dict) and all(isinstance(r.get(f), str) for f in fields) for r in card[k])
    if not rows("terms", ["term", "explain"]):
        out.append("terms")
    if not rows("evidence", ["text", "source", "date"]):
        out.append("evidence")
    if not (isinstance(card["could_be_wrong"], list) and card["could_be_wrong"]
            and all(isinstance(x, str) for x in card["could_be_wrong"])):
        out.append("could_be_wrong")
    return out


def main(label):
    src = json.load(open(os.path.join(ROOT, "notes/reader/input-%s.json" % label), encoding="utf-8"))
    titles = {str(i["n"]): i["title"] for i in src["items"]}
    objects = {str(i["n"]): [s["path"][8:-3] for s in i["sources"] if s["path"].startswith("objects/")] for i in src["items"]}
    out = {"label": label, "writers": [], "cards": {}, "day": {}}
    for wid, name in WRITERS.items():
        d = os.path.join(ROOT, "notes/reader/%s-%s" % (wid, label))
        if not os.path.isdir(d):
            continue
        out["writers"].append(dict({"id": wid, "name": name}, **({"base": BASE[wid]} if wid in BASE else {})))
        for f in sorted(glob.glob(os.path.join(d, "*.json"))):
            n = os.path.basename(f)[:-5]
            card = json.load(open(f, encoding="utf-8"))
            if n == "day":
                out["day"][wid] = card
                continue
            if n not in titles or "error" in card:
                continue
            bad = problems(card)
            if bad:
                print("skip %s/%s: %s" % (wid, n, "; ".join(bad)))
                continue
            out["cards"].setdefault(n, {"src_title": titles[n], "objects": objects[n]})[wid] = {k: card[k] for k in KEYS}
    stage = os.path.join(ROOT, "notes/reader/stage-%s.json" % label)  # where each item stands inside and outside the research circle
    if os.path.exists(stage):
        st = json.load(open(stage, encoding="utf-8"))
        out["stage"] = {"by": st.get("by", ""), "compared_with": st.get("compared_with", ""), "items": {n: v for n, v in st["items"].items() if n in titles}}
    js = "window.ATLAS_READER=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    path = os.path.join(ROOT, "web/data/reader.js")
    open(path, "w", encoding="utf-8").write(js)
    print("wrote %s: %d cards, writers %s, %d bytes" % (path, len(out["cards"]), [w["id"] for w in out["writers"]], len(js.encode())))


if __name__ == "__main__":
    main(sys.argv[1])
