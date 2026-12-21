"""Build the semantic map and the reading notes that Atlas v0.4 draws.

Usage: python3 scripts/build_map.py [--data web/data] [--notes notes/atlas_notes.json]

Reads data/core.js and data/items.js (written by export_atlas.py) and notes/atlas_notes.json (hand-written
reading notes), and writes:
  data/notes.js  window.ATLAS_NOTES: families, Chinese topic names, and per signal the attention object,
                 stance, reading, the five gates and the contributing items (loaded up front, small)
  data/map.js    window.ATLAS_MAP: topic hub positions, one frozen position per placed item, and an anchor
                 per signal (loaded lazily, together with items.js)

The layout follows Augur's semantic map (DKKD13/Augur, prototype/semantic_layout.js):
  1. topic distance D = 0.6 * data distance + 0.4 * family prior   (Augur: 0.6 * embedding + 0.4 * community)
     the data distance mixes item co-occurrence (Ochiai) and researcher co-attention (cosine of attention shares)
  2. SMACOF stress majorization from a classical-MDS start places the 20 topic hubs
  3. each item starts at the weighted barycentre of its topics' hubs; items that share a spot are laid on a
     golden-angle spiral in time order (older inside, so a topic grows outward like tree rings), then a few
     rounds of collision relaxation
  4. positions are frozen here: the browser never runs a physics simulation
Researchers are not nodes: the map is organised by what is said, not by who says it.
Standard library only, so it runs next to the tracker (Python 3.9+).
"""
import argparse
import json
import math
import os
import re
from collections import defaultdict
from datetime import date, timedelta

GOLDEN = math.pi * (3 - math.sqrt(5))  # 137.5 degrees, as in Augur's new-source spiral
RADIUS = {"paper": 5.2, "tweet": 3.4, "quote": 3.2, "reply": 2.6, "retweet": 2.2}
GAP = 1.1
HUB_SPREAD = (520, 330)  # widest hub from the centre on x and y (map units ~ CSS px when the map fits)
COST_KINDS = {"paper": "论文", "tweet": "原创推文"}  # weight >= 2 in the benchmark doc's cost table
KIND_ZH = {"paper": "论文", "tweet": "原创推文", "quote": "引用", "reply": "回复", "retweet": "转发"}


def load_js(path):
    s = open(path, encoding="utf-8").read()
    return json.loads(s[s.index("=") + 1:].strip().rstrip(";"))


def write_js(path, var, value):
    with open(path, "w", encoding="utf-8") as f:
        f.write(f"window.{var} = ")
        json.dump(value, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")


# ---------- 1. topic distances ----------
def topic_distances(n, items, att, fam_of, tix):
    occ = [0] * n
    co = [[0] * n for _ in range(n)]
    for it in items:
        ts = [tix[t] for t, _ in it["topics"] if t in tix]
        for a in ts:
            occ[a] += 1
        for i in range(len(ts)):
            for j in range(i + 1, len(ts)):
                co[ts[i]][ts[j]] += 1
                co[ts[j]][ts[i]] += 1
    och = [[co[a][b] / math.sqrt(occ[a] * occ[b]) if a != b and occ[a] and occ[b] else 0.0
            for b in range(n)] for a in range(n)]
    vec = [defaultdict(float) for _ in range(n)]
    for r, t, p, *_ in att:
        vec[t][r] = sum(p) / len(p)

    def cos(a, b):
        num = sum(v * vec[b].get(k, 0.0) for k, v in vec[a].items())
        da = math.sqrt(sum(v * v for v in vec[a].values()))
        db = math.sqrt(sum(v * v for v in vec[b].values()))
        return num / (da * db) if da and db else 0.0

    cat = [[cos(a, b) if a != b else 0.0 for b in range(n)] for a in range(n)]
    m1 = max(max(r) for r in och) or 1.0
    m2 = max(max(r) for r in cat) or 1.0
    return [[0.0 if a == b else
             0.6 * (1 - 0.5 * och[a][b] / m1 - 0.5 * cat[a][b] / m2) + 0.4 * (fam_of[a] != fam_of[b])
             for b in range(n)] for a in range(n)]


# ---------- 2. classical MDS start + SMACOF ----------
def classical_mds(D, k=2):
    n = len(D)
    D2 = [[d * d for d in row] for row in D]
    rm = [sum(r) / n for r in D2]
    gm = sum(rm) / n
    B = [[-0.5 * (D2[i][j] - rm[i] - rm[j] + gm) for j in range(n)] for i in range(n)]
    shift = max(sum(abs(x) for x in row) for row in B)  # makes every eigenvalue positive for power iteration
    cols = []
    for c in range(k):
        v = [math.sin(1.7 * i + c + 1) for i in range(n)]
        lam = 0.0
        for _ in range(1000):
            w = [sum(B[i][j] * v[j] for j in range(n)) + shift * v[i] for i in range(n)]
            norm = math.sqrt(sum(x * x for x in w)) or 1.0
            v = [x / norm for x in w]
            lam = norm - shift
        cols.append([x * math.sqrt(max(lam, 1e-9)) for x in v])
        B = [[B[i][j] - lam * v[i] * v[j] for j in range(n)] for i in range(n)]  # deflate
    return [[cols[0][i], cols[1][i]] for i in range(n)]


def smacof(D, X, iters=400):
    n = len(D)
    for _ in range(iters):
        nx = [[0.0, 0.0] for _ in range(n)]
        for i in range(n):
            for j in range(n):
                if i == j:
                    continue
                dx, dy = X[i][0] - X[j][0], X[i][1] - X[j][1]
                b = D[i][j] / (math.hypot(dx, dy) or 1e-9)
                nx[i][0] += b * dx
                nx[i][1] += b * dy
        X = [[x / n, y / n] for x, y in nx]
    return X


def stress(D, X):
    num = den = 0.0
    n = len(D)
    for i in range(n):
        for j in range(i + 1, n):
            d = math.hypot(X[i][0] - X[j][0], X[i][1] - X[j][1])
            num += (d - D[i][j]) ** 2
            den += D[i][j] ** 2
    return math.sqrt(num / den)


def orient(X, fam_of, fams):
    """Centre, turn the long axis horizontal, flip so the layout is stable from run to run, scale."""
    n = len(X)
    mx, my = sum(p[0] for p in X) / n, sum(p[1] for p in X) / n
    X = [[x - mx, y - my] for x, y in X]
    sxx = sum(x * x for x, _ in X)
    syy = sum(y * y for _, y in X)
    sxy = sum(x * y for x, y in X)
    a = 0.5 * math.atan2(2 * sxy, sxx - syy)
    ca, sa = math.cos(-a), math.sin(-a)
    X = [[x * ca - y * sa, x * sa + y * ca] for x, y in X]

    def centroid(fid):
        pts = [X[i] for i in range(n) if fams[fam_of[i]]["id"] == fid]
        return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)) if pts else (0, 0)
    if centroid("train")[0] > 0:
        X = [[-x, y] for x, y in X]
    if centroid("world")[1] < 0:
        X = [[x, -y] for x, y in X]
    # screens are wider than tall: fit the hubs in an ellipse rather than a circle
    sx = HUB_SPREAD[0] / max(abs(x) for x, _ in X)
    sy = HUB_SPREAD[1] / max(abs(y) for _, y in X)
    return [[x * sx, y * sy] for x, y in X]


# ---------- 3. items around the hubs ----------
def place_items(items, H, tix):
    pos, target, rad, main = {}, {}, {}, {}
    groups = defaultdict(list)
    size = defaultdict(int)
    for it in items:
        ts = [(tix[t], w) for t, w in it["topics"] if t in tix]
        if ts:
            size[max(ts, key=lambda x: x[1])[0]] += 1
    for i, it in enumerate(items):
        ts = [(tix[t], w) for t, w in it["topics"] if t in tix]
        if not ts:
            continue
        # the item belongs to its main topic (ties go to the bigger topic); other topics only turn it toward
        # them, onto the rim of the main cluster, so bridges read as tails instead of dust in the middle
        p = max(ts, key=lambda x: (x[1], size[x[0]]))[0]
        sw = sum(w for _, w in ts) or 1.0
        bx = sum(H[t][0] * w for t, w in ts) / sw - H[p][0]
        by = sum(H[t][1] * w for t, w in ts) / sw - H[p][1]
        d = math.hypot(bx, by)
        reach = min(d, 4.3 * math.sqrt(size[p]) + 12)
        tx = H[p][0] + (bx / d * reach if d else 0.0)
        ty = H[p][1] + (by / d * reach if d else 0.0)
        target[i] = (tx, ty)
        main[i] = p
        rad[i] = RADIUS.get(it["kind"], 2.6)
        groups[(round(tx, 1), round(ty, 1))].append(i)
    spacing = 2 * 2.9 + GAP
    for (tx, ty), idxs in groups.items():
        idxs.sort(key=lambda i: items[i]["t"])
        for k, i in enumerate(idxs):
            r = spacing * 0.62 * math.sqrt(k + 0.5)
            pos[i] = [tx + r * math.cos(k * GOLDEN), ty + r * math.sin(k * GOLDEN)]

    ids = list(pos)
    cell = 2 * max(RADIUS.values()) + GAP
    for step in range(90):
        grid = defaultdict(list)
        for i in ids:
            grid[(int(pos[i][0] // cell), int(pos[i][1] // cell))].append(i)
        for (gx, gy), members in grid.items():
            near = [j for dx in (-1, 0, 1) for dy in (-1, 0, 1) for j in grid.get((gx + dx, gy + dy), ())]
            for i in members:
                for j in near:
                    if j <= i:
                        continue
                    dx, dy = pos[j][0] - pos[i][0], pos[j][1] - pos[i][1]
                    d = math.hypot(dx, dy)
                    m = rad[i] + rad[j] + GAP
                    if d >= m:
                        continue
                    if d < 1e-6:
                        a = (i * 0.618 + j) % (2 * math.pi)
                        dx, dy, d = math.cos(a), math.sin(a), 1.0
                    push = (m - d) / 2
                    ux, uy = dx / d, dy / d
                    pos[i][0] -= ux * push
                    pos[i][1] -= uy * push
                    pos[j][0] += ux * push
                    pos[j][1] += uy * push
        k = 0.04 if step < 80 else 0.0  # weak pull home, then let the last rounds settle overlaps
        for i in ids:
            pos[i][0] += (target[i][0] - pos[i][0]) * k
            pos[i][1] += (target[i][1] - pos[i][1]) * k
    return pos, main


def hub_radius(ti, H, items, pos, tix):
    ds = sorted(math.hypot(pos[i][0] - H[ti][0], pos[i][1] - H[ti][1])
                for i, it in enumerate(items) if i in pos and [tix.get(t) for t, _ in it["topics"]] == [ti])
    if not ds:
        return 10.0
    return ds[min(len(ds) - 1, int(0.9 * len(ds)))] + 4


# ---------- 4. signals ----------
def contributors(sig, items, researchers, url_ix):
    """Items behind a signal: the evidence plus the same people's items on the topic in the rule's 7-day window."""
    end = date.fromisoformat(sig["as_of"])
    start = end - timedelta(days=6)
    who = set()
    if sig.get("researcher_id"):
        who.add(sig["researcher_id"])
    else:
        m = re.search(r"首次参与[：:](.+?)。", sig.get("why") or "")
        names = [x.strip() for x in m.group(1).split(",")] if m else []
        by_name = {r["name"]: r["id"] for r in researchers}
        who |= {by_name[x] for x in names if x in by_name}
    ev = [url_ix[e["url"]] for e in sig.get("evidence", []) if e.get("url") in url_ix]
    who |= {items[i]["r"] for i in ev}
    con = [i for i, it in enumerate(items)
           if it["r"] in who and any(t == sig["topic"] for t, _ in it["topics"])
           and start <= date.fromisoformat(it["t"][:10]) <= end and i not in ev]
    return ev, con, sorted(who)


def gates(sig, ev, con, items, core, tix, rix, note):
    """The five gates of the benchmark doc's definition 5. Mechanical where the data allows; notes override."""
    out = {}
    di = core["dates"].index(sig["as_of"]) if sig["as_of"] in core["dates"] else None
    why = sig.get("why") or ""
    if sig["type"] == "topic_convergence":
        k = re.search(r"(\d+)\s*位研究者", why)
        b = re.search(r"平均\s*([\d.]+)\s*位", why)
        p = re.search(r"p\s*=\s*([\d.eE+-]+)", why)
        out["surprise"] = [True, f"本周 {k.group(1) if k else '?'} 人，平时每周 {b.group(1) if b else '?'} 人"
                           + (f"（p = {float(p.group(1)):.3f}）" if p else "")]
    else:
        pair = next((a for a in core["att"] if di is not None and a[0] == rix.get(sig["researcher_id"])
                     and a[1] == tix.get(sig["topic"])), None)
        if pair:
            rec, base = round(pair[3][di] / 10), round(pair[4][di] / 10)
            if sig["type"] == "new_direction_paper":
                out["surprise"] = [True, f"这个方向在他过去 56 天只占 {base}%，这是一篇论文"]
            else:
                ratio = f"{rec / base:.1f} 倍" if base else "此前几乎没有"
                out["surprise"] = [True, f"56 天基线 {base}% → 近 7 天 {rec}%，{ratio}"]
        else:
            out["surprise"] = [True, "规则按个人基线触发"]

    kinds = defaultdict(int)
    for i in ev:
        kinds[items[i]["kind"]] += 1
    desc = "、".join(f"{n} 条{KIND_ZH.get(k, k)}" if k != "paper" else f"{n} 篇论文"
                     for k, n in sorted(kinds.items(), key=lambda x: -x[1]))
    costly = [k for k in kinds if k in COST_KINDS]
    out["cost"] = [bool(costly), f"证据里有 {desc}" if costly else f"证据是 {desc}，没有论文、长文或原创技术推文"]

    people = {items[i]["r"] for i in ev + con}
    if len(people) >= 3:
        inst = re.search(r"(\d+)\s*个不同机构", why)
        out["independent"] = [True, f"{len(people)} 人" + (f"，来自 {inst.group(1)} 个机构" if inst else "")]
    else:
        out["independent"] = [False, "只有他一个人"]
    out["early"] = [None, "还没接入媒体数据，判断不了共识是否已经形成"]
    links = sum(1 for e in sig.get("evidence", []) if e.get("url"))
    out["verifiable"] = [links >= 2, f"{links} 条一手原文链接"]
    for k, v in (note.get("gates") or {}).items():
        out[k] = v
    order = [("surprise", "意外"), ("cost", "有成本"), ("independent", "独立汇聚"), ("early", "早于共识"),
             ("verifiable", "可核对")]
    return [[k, label, out[k][0], out[k][1]] for k, label in order]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="web/data")
    ap.add_argument("--notes", default="notes/atlas_notes.json")
    a = ap.parse_args()

    core = load_js(os.path.join(a.data, "core.js"))
    items = load_js(os.path.join(a.data, "items.js"))
    notes = json.load(open(a.notes, encoding="utf-8"))
    T = [t["id"] for t in core["topics"]]
    tix = {t: i for i, t in enumerate(T)}
    rix = {r["id"]: i for i, r in enumerate(core["researchers"])}
    fams = notes["families"]
    fam_of = [next(fi for fi, f in enumerate(fams) if t in f["topics"]) for t in T]

    D = topic_distances(len(T), items, core["att"], fam_of, tix)
    X0 = classical_mds(D)
    X = smacof(D, X0)
    H = orient(X, fam_of, fams)
    pos, main = place_items(items, H, tix)
    hr = [hub_radius(ti, H, items, pos, tix) for ti in range(len(T))]

    url_ix = {it["url"]: i for i, it in enumerate(items) if it.get("url")}
    sig_notes, anchors = {}, {}
    per_hub = defaultdict(list)
    for s in core["signals"]:
        note = notes["signals"].get(s["signal_id"], {})
        ev, con, who = contributors(s, items, core["researchers"], url_ix)
        sig_notes[s["signal_id"]] = {
            "object": note.get("object", ""), "short": note.get("short", ""), "stance": note.get("stance", "neutral"),
            "reading": note.get("reading", ""), "view": note.get("view", "unsure"), "view_note": note.get("view_note", ""),
            "hl": note.get("hl", []),
            "gates": gates(s, ev, con, items, core, tix, rix, note), "ev": ev, "con": con, "who": who,
        }
        per_hub[tix[s["topic"]]].append((s, ev))

    # anchor each signal just outside its topic's cluster, leaning toward where its evidence sits
    for ti, lst in per_hub.items():
        hx, hy = H[ti]
        out_a = math.atan2(hy, hx) if math.hypot(hx, hy) > 1 else -math.pi / 2
        angs = []
        for s, ev in lst:
            pts = [pos[i] for i in ev if i in pos]
            if pts:
                cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
                d = math.hypot(cx - hx, cy - hy)
                lean = min(1.0, d / 30)
                vx, vy = math.cos(out_a) + lean * (cx - hx) / (d or 1), math.sin(out_a) + lean * (cy - hy) / (d or 1)
                angs.append([math.atan2(vy, vx), s])
            else:
                angs.append([out_a, s])
        angs.sort(key=lambda x: x[0])
        sep = math.radians(42)
        for _ in range(20):  # spread signals that share a hub
            for k in range(1, len(angs)):
                gap = angs[k][0] - angs[k - 1][0]
                if gap < sep:
                    angs[k - 1][0] -= (sep - gap) / 2
                    angs[k][0] += (sep - gap) / 2
        for ang, s in angs:
            r = hr[ti] + 22
            for _ in range(12):  # step out until clear of every item
                x, y = hx + r * math.cos(ang), hy + r * math.sin(ang)
                if all(math.hypot(x - p[0], y - p[1]) > 13 for p in pos.values()):
                    break
                r += 6
            anchors[s["signal_id"]] = [round(x, 1), round(y, 1)]

    xs = [p[0] for p in pos.values()] + [h[0] for h in H] + [p[0] for p in anchors.values()]
    ys = [p[1] for p in pos.values()] + [h[1] for h in H] + [p[1] for p in anchors.values()]
    placed = sorted(pos)
    the_map = {
        "v": 1,
        "bounds": [round(min(xs) - 30), round(min(ys) - 30), round(max(xs) + 30), round(max(ys) + 30)],
        "hubs": [[round(h[0], 1), round(h[1], 1), round(r, 1)] for h, r in zip(H, hr)],
        "ix": placed,
        "xy": [c for i in placed for c in (round(pos[i][0], 1), round(pos[i][1], 1))],
        "tp": [main[i] for i in placed],  # the topic each item is placed with (its colour on the map)
        "sig": anchors,
        "stress": round(stress(D, X), 4),
    }
    out_notes = {
        "v": 1,
        "families": [{"id": f["id"], "label": f["label"], "desc": f["desc"]} for f in fams],
        "topic_family": fam_of,
        "topic_zh": [notes["topics"].get(t, [t, t])[0] for t in T],
        "topic_short": [notes["topics"].get(t, [t, t])[1] for t in T],
        "signals": sig_notes,
        "placed": len(placed),
        "items": len(items),
    }
    write_js(os.path.join(a.data, "map.js"), "ATLAS_MAP", the_map)
    write_js(os.path.join(a.data, "notes.js"), "ATLAS_NOTES", out_notes)
    print(f"placed {len(placed)} of {len(items)} items around {len(T)} topic hubs, stress {the_map['stress']}, "
          f"{len(anchors)} signals; map.js {os.path.getsize(os.path.join(a.data, 'map.js')) // 1024} KB, "
          f"notes.js {os.path.getsize(os.path.join(a.data, 'notes.js')) // 1024} KB")


if __name__ == "__main__":
    main()
