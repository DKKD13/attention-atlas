"""Export the ai-researcher-tracker SQLite DB into the static snapshot the Atlas UI reads.

Usage: python3 scripts/export_atlas.py --db path/to/tracker.db --config path/to/config --out-dir web/data

Writes two files:
  core.js   window.ATLAS_CORE: dates, researchers, topics, attention series, signals, runs (loaded first)
  items.js  window.ATLAS_ITEMS: every post / paper with its topics (loaded lazily, only for 原文 lists)

The renderer never reads SQLite directly: this script is the single state contract
(tracker DB -> atlas state -> stable renderer), same idea as Augur's data.js.
"""
import argparse
import json
import os
import sqlite3
from collections import defaultdict
from datetime import date, timedelta

SNIPPET = 280


def build_state(db, config):
    con = sqlite3.connect(db)
    con.row_factory = sqlite3.Row
    topics_cfg = json.load(open(os.path.join(config, "topics.json")))["topics"]

    researchers = [dict(r) for r in con.execute("SELECT id,name,x_handle,arxiv_name,grp,area FROM researchers")]
    topics = [{"id": k, "label": v["label"]} for k, v in topics_cfg.items()]

    item_topics = defaultdict(list)
    for row in con.execute("SELECT item_id,topic,weight FROM item_topics"):
        item_topics[row["item_id"]].append([row["topic"], round(row["weight"], 3)])

    items = []
    counts = defaultdict(lambda: defaultdict(int))
    for row in con.execute(
        "SELECT item_id,researcher_id,source,kind,created_at,text,url,likes FROM items ORDER BY created_at"
    ):
        items.append({
            "id": row["item_id"], "r": row["researcher_id"], "src": row["source"], "kind": row["kind"],
            "t": row["created_at"], "text": (row["text"] or "")[:SNIPPET], "url": row["url"],
            "likes": row["likes"] or 0, "topics": item_topics.get(row["item_id"], []),
        })
        counts[row["researcher_id"]][row["kind"]] += 1
    for r in researchers:
        r["counts"] = dict(counts.get(r["id"], {}))

    # attention snapshots: as_of -> [[researcher, topic, score, share_recent, share_base, n_recent], ...]
    attention = defaultdict(list)
    for row in con.execute("SELECT * FROM attention WHERE score > 0.02 ORDER BY as_of"):
        attention[row["as_of"]].append([
            row["researcher_id"], row["topic"], round(row["score"], 3),
            round(row["share_recent"] or 0, 3), round(row["share_base"] or 0, 3), row["n_recent"] or 0,
        ])

    signals = []
    for row in con.execute("SELECT * FROM signals ORDER BY as_of"):
        d = dict(row)
        d["evidence"] = json.loads(d["evidence"] or "[]")
        signals.append(d)

    runs = [dict(r) for r in con.execute("SELECT * FROM runs ORDER BY run_id")]
    return {
        "generated_from": os.path.basename(db), "dates": sorted(attention.keys()), "researchers": researchers,
        "topics": topics, "items": items, "attention": attention, "signals": signals, "runs": runs,
    }


def compact(state):
    """Turn per-date attention rows into one series per (researcher, topic) pair.

    p    = score / the researcher's total score that day (decayed attention share), per ten thousand
    rec  = share of the last 7 days, per mille;  base = share of the 56-day baseline, per mille
    n    = items in the last 7 days tagged with the topic
    """
    dates = state["dates"]
    rix = {r["id"]: i for i, r in enumerate(state["researchers"])}
    tix = {t["id"]: i for i, t in enumerate(state["topics"])}
    series = {}
    for di, d in enumerate(dates):
        rows = state["attention"].get(d, [])
        total = defaultdict(float)
        for rid, _, score, *_ in rows:
            total[rid] += score
        for rid, tid, score, rec, base, n in rows:
            if rid not in rix or tid not in tix:
                continue
            s = series.setdefault((rid, tid), [[0] * len(dates) for _ in range(4)])
            s[0][di] = round(10000 * score / total[rid]) if total[rid] else 0
            s[1][di] = round(1000 * rec)
            s[2][di] = round(1000 * base)
            s[3][di] = n
    att = [[rix[rid], tix[tid], *s] for (rid, tid), s in sorted(series.items())]

    # items per researcher in the 7 days ending on each snapshot date
    day_counts = defaultdict(lambda: defaultdict(int))
    for it in state["items"]:
        day_counts[it["r"]][it["t"][:10]] += 1
    recent7 = {}
    for rid, per_day in day_counts.items():
        row = []
        for d in dates:
            end = date.fromisoformat(d)
            row.append(sum(per_day.get((end - timedelta(days=k)).isoformat(), 0) for k in range(7)))
        recent7[rid] = row

    core = {
        "v": 3, "generated_from": state["generated_from"], "dates": dates, "researchers": state["researchers"],
        "topics": state["topics"], "att": att, "recent7": recent7, "signals": state["signals"], "runs": state["runs"],
    }
    return core, state["items"]


def write_js(path, var, value):
    with open(path, "w") as f:
        f.write(f"window.{var} = ")
        json.dump(value, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", required=True)
    ap.add_argument("--config", required=True, help="tracker config dir (researchers.json, topics.json)")
    ap.add_argument("--out-dir", default="web/data")
    a = ap.parse_args()

    core, items = compact(build_state(a.db, a.config))
    os.makedirs(a.out_dir, exist_ok=True)
    write_js(os.path.join(a.out_dir, "core.js"), "ATLAS_CORE", core)
    write_js(os.path.join(a.out_dir, "items.js"), "ATLAS_ITEMS", items)
    print(f"wrote {a.out_dir}: {len(core['researchers'])} researchers, {len(core['topics'])} topics, "
          f"{len(items)} items, {len(core['dates'])} snapshots, {len(core['signals'])} signals")


if __name__ == "__main__":
    main()
