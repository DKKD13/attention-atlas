#!/usr/bin/env python3
"""Neon-polish the reader-facing text fields of out/obs-<num>/card.json into card.neon.json.

    python3 -I tools/polish_card.py [nums...]      (env as tools/polish.sh sets it)

Same guard as polish.py: links/quotes protected, digits/latin/level words/negations must match, else the
original field is kept. Never touches quotes, urls, dates, levels or tickers.
"""
import json, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import polish as P  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
FIELDS = [("title",), ("judgment",), ("confidence", "why"), ("why",), ("second_layer",), ("background",),
          ("resolve_by", "right_if"), ("resolve_by", "wrong_if"), ("comes_back_if",), ("priority", "why"),
          ("replication", "note"), ("outside", "note")]


def get(c, path):
    for k in path:
        c = c.get(k, {}) if isinstance(c, dict) else {}
    return c if isinstance(c, str) else ""


def put(c, path, v):
    for k in path[:-1]:
        c = c[k]
    c[path[-1]] = v


def one(num):
    d = ROOT / "out" / f"obs-{num}"
    src = d / "card.json"
    if not src.exists():
        return
    c = json.loads(src.read_text("utf-8"))
    units = {}
    for i, path in enumerate(FIELDS):
        t = get(c, path)
        if t.strip():
            units[f"f{i}"] = (path, t)
    for j, t in enumerate(c.get("counter", [])):
        units[f"c{j}"] = (("counter", j), t)
    prot = {k: P.protect(t) for k, (_, t) in units.items()}
    payload = {"title": c.get("title", ""), "units": [{"id": k, "text": prot[k][0]} for k in units]}
    try:
        ans, _ = P.call(json.dumps(payload, ensure_ascii=False))
    except Exception as e:
        print(num, "call failed", e)
        return
    out = json.loads(json.dumps(c))
    kept, fell = 0, 0
    for x in ans.get("units", []):
        k = str(x.get("id"))
        if k not in units:
            continue
        path, orig = units[k]
        new = x.get("text", "")
        if P.verify(orig, new, prot[k][1]):
            fell += 1
            continue
        val = P.restore(new, prot[k][1])
        if path[0] == "counter":
            out["counter"][path[1]] = val
        else:
            put(out, path, val)
        kept += 1
    out["polished_by"] = P.MODEL
    (d / "card.neon.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), "utf-8")
    print(num, f"polished {kept}, kept original {fell}")


if __name__ == "__main__":
    nums = sys.argv[1:] or sorted(p.name[4:] for p in (ROOT / "out").glob("obs-*"))
    for n in nums:
        one(n)
