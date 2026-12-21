#!/usr/bin/env python3
"""Lay out the research agent's graph for the Atlas map (v0.5).

    python3 scripts/build_graph_map.py [--graph web/data/graph.js] [--out web/data/gmap.js]

Reads data/graph.js (written by read_graph.py) and writes data/gmap.js (window.ATLAS_GMAP):
  objects  one hub per object page, placed by SMACOF from a classical-MDS start (same method as v0.4)
  points   one point per dated timeline entry of an object page, on a golden-angle spiral around its
           object in date order (older inside), so an object grows outward like tree rings
  anchors  one ring per signal and per watchlist item, just outside the first object it names

How close two objects sit is only a way to arrange them, not a judgement. Until an embedding model is
available, the similarity mixes what the agent wrote down: links between object pages (0.35), roster
people who appear on both timelines (0.2), shared evidence links (0.15), and the overlap of the words in
the title and "工程上是什么" (0.3; Chinese character pairs and Latin words); two objects in the same colour
group (notes/object_groups.json, Atlas's provisional grouping, not the agent's) get a small pull (0.12) so
that each colour reads as one region, as in Augur.
Standard library only (Python 3.9+).
"""
import argparse
import json
import math
import os
import re
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_map import GOLDEN, classical_mds, load_js, smacof, stress, write_js  # noqa: E402

SPREAD = (430, 290)  # widest hub from the centre on x and y (map units ~ CSS px when the map fits)
RADIUS = {"发了论文或代码": 5.2, "正在做": 4.6, "亲自测过": 4.2, "给出看法": 3.6, "顺口一提": 2.8}
TITLE_ONLY_R = 2.4
SAME_GROUP = 0.12


def words(text):
    text = text.lower()
    toks = re.findall(r"[a-z][a-z0-9\-]{2,}", text)
    for run in re.findall(r"[\u4e00-\u9fff]+", text):
        toks += [run[i:i + 2] for i in range(len(run) - 1)]
    return Counter(toks)


def cosine(a, b):
    num = sum(v * b[k] for k, v in a.items() if k in b)
    den = math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values()))
    return num / den if den else 0.0


def jaccard(a, b):
    return len(a & b) / len(a | b) if a | b else 0.0


def distances(objs, fam):
    n = len(objs)
    ids = [o["id"] for o in objs]
    text = [words(o["title"] + " " + o["fields"].get("工程上是什么", "")) for o in objs]
    people = [{p for t in o["timeline"] for p in t.get("people", [])} for o in objs]
    ev = [{l["url"] for t in o["timeline"] for l in t["links"]} for o in objs]
    D = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1, n):
            link = 1.0 if ids[j] in objs[i]["related"] or ids[i] in objs[j]["related"] else 0.0
            sim = 0.35 * link + 0.2 * jaccard(people[i], people[j]) + 0.15 * jaccard(ev[i], ev[j]) + 0.3 * cosine(text[i], text[j])
            sim += SAME_GROUP if fam[i] >= 0 and fam[i] == fam[j] else 0.0
            D[i][j] = D[j][i] = max(0.08, 1.0 - sim)
    return D


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--graph", default="web/data/graph.js")
    ap.add_argument("--out", default="web/data/gmap.js")
    ap.add_argument("--groups", default="notes/object_groups.json")
    args = ap.parse_args()
    g = load_js(args.graph)
    objs = g["objects"]
    n = len(objs)
    groups = json.load(open(args.groups, encoding="utf-8")) if os.path.exists(args.groups) else {"families": [], "objects": {}}
    fids = [f["id"] for f in groups["families"]]
    fam = [fids.index(groups["objects"][o["id"]]) if groups["objects"].get(o["id"]) in fids else -1 for o in objs]
    D = distances(objs, fam)
    X = smacof(D, classical_mds(D), iters=300) if n > 2 else [[math.cos(i), math.sin(i)] for i in range(n)]
    s = stress(D, X) if n > 2 else 0.0
    cx, cy = sum(x for x, _ in X) / n, sum(y for _, y in X) / n
    mx = max(abs(x - cx) for x, _ in X) or 1.0
    my = max(abs(y - cy) for _, y in X) or 1.0
    hubs = [[(x - cx) / mx * SPREAD[0], (y - cy) / my * SPREAD[1]] for x, y in X]

    points, hub_r = [], []
    for oi, o in enumerate(objs):
        entries = sorted((t for t in o["timeline"] if t["date"]), key=lambda t: t["date"])
        r_max = 10.0
        for k, t in enumerate(entries):
            rad = TITLE_ONLY_R if t.get("title_only") else RADIUS.get(t["depth"], 3.2)
            dist = 9.0 + 7.4 * math.sqrt(k + 0.5)
            ang = k * GOLDEN
            x, y = hubs[oi][0] + dist * math.cos(ang), hubs[oi][1] + dist * math.sin(ang)
            points.append([oi, o["timeline"].index(t), round(x, 1), round(y, 1), rad])
            r_max = max(r_max, dist + rad)
        hub_r.append(round(r_max + 4, 1))

    # keep hubs from overlapping: push apart pairs whose discs collide, a few rounds
    for _ in range(60):
        moved = False
        for i in range(n):
            for j in range(i + 1, n):
                dx, dy = hubs[j][0] - hubs[i][0], hubs[j][1] - hubs[i][1]
                d = math.hypot(dx, dy) or 1e-6
                need = hub_r[i] + hub_r[j] + 18
                if d < need:
                    push = (need - d) / 2
                    ux, uy = dx / d, dy / d
                    hubs[i][0] -= ux * push; hubs[i][1] -= uy * push
                    hubs[j][0] += ux * push; hubs[j][1] += uy * push
                    moved = True
        if not moved:
            break
    # re-place points around the moved hubs (same offsets)
    by_obj = {}
    for p in points:
        by_obj.setdefault(p[0], []).append(p)
    for oi, ps in by_obj.items():
        entries = sorted((t for t in objs[oi]["timeline"] if t["date"]), key=lambda t: t["date"])
        for k, p in enumerate(sorted(ps, key=lambda q: objs[oi]["timeline"][q[1]]["date"])):
            dist = 9.0 + 7.4 * math.sqrt(k + 0.5)
            p[2] = round(hubs[oi][0] + dist * math.cos(k * GOLDEN), 1)
            p[3] = round(hubs[oi][1] + dist * math.sin(k * GOLDEN), 1)

    idx = {o["id"]: i for i, o in enumerate(objs)}
    anchors, used = [], Counter()
    marks = [("signal", s["id"], s.get("objects") or []) for s in g["signals"]]
    marks += [("watch", str(k), w["objects"]) for k, w in enumerate(g["watchlist"])
              if w["num"].isdigit() and "基线" not in w["group"]]  # active items only, as in app.js
    for kind, key, oids in marks:
        oi = next((idx[x] for x in oids if x in idx), None)
        if oi is None:
            continue
        k = used[oi]
        used[oi] += 1
        hx, hy = hubs[oi]
        ang = math.atan2(hy, hx) + (k - 0.5) * 0.7  # outward from the centre, fanned when several share a hub
        d = hub_r[oi] + 14
        anchors.append([kind, key, oi, round(hx + d * math.cos(ang), 1), round(hy + d * math.sin(ang), 1)])

    xs = [h[0] for h in hubs] + [p[2] for p in points] + [a[3] for a in anchors]
    ys = [h[1] for h in hubs] + [p[3] for p in points] + [a[4] for a in anchors]
    idx_edges = sorted({tuple(sorted((i, idx[r]))) for i, o in enumerate(objs) for r in o["related"] if r in idx})
    out = {"v": 1, "label": g.get("label"), "stress": round(s, 4),
           "families": groups["families"], "groups_note": groups.get("note", ""), "fam": fam,
           "edges": [list(e) for e in idx_edges],
           "bounds": [min(xs) - 30, min(ys) - 30, max(xs) + 30, max(ys) + 30],
           "hubs": [[round(h[0], 1), round(h[1], 1), hub_r[i]] for i, h in enumerate(hubs)],
           "points": points, "anchors": anchors}
    write_js(args.out, "ATLAS_GMAP", out)
    print(f"{n} objects, {len(points)} points, {len(anchors)} anchors, stress {s:.3f} -> {args.out}")


if __name__ == "__main__":
    main()
