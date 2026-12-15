"""Export the ai-researcher-tracker SQLite DB into one static snapshot for the Atlas UI.

Usage: python3 scripts/export_atlas.py --db path/to/tracker.db --config path/to/config --out web/data/atlas.js

The renderer never reads SQLite directly: this script is the single state contract
(tracker DB -> atlas state JSON -> stable renderer), same idea as Augur's data.js.
"""
import argparse
import json
import os
import re
import sqlite3
from collections import defaultdict

SNIPPET = 400


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", required=True)
    ap.add_argument("--config", required=True, help="tracker config dir (researchers.json, topics.json)")
    ap.add_argument("--out", default="web/data/atlas.js")
    a = ap.parse_args()

    con = sqlite3.connect(a.db)
    con.row_factory = sqlite3.Row
    topics_cfg = json.load(open(os.path.join(a.config, "topics.json")))["topics"]

    researchers = [dict(r) for r in con.execute("SELECT id,name,x_handle,arxiv_name,grp,area FROM researchers")]
    handle_to_id = {(r["x_handle"] or "").lower(): r["id"] for r in researchers if r["x_handle"]}

    topics = [{"id": k, "label": v["label"]} for k, v in topics_cfg.items()]

    item_topics = defaultdict(list)
    for row in con.execute("SELECT item_id,topic,weight FROM item_topics"):
        item_topics[row["item_id"]].append([row["topic"], round(row["weight"], 3)])

    items = []
    mentions = defaultdict(lambda: {"n": 0, "items": []})
    counts = defaultdict(lambda: defaultdict(int))
    for row in con.execute(
        "SELECT item_id,researcher_id,source,kind,created_at,text,url,likes,views FROM items ORDER BY created_at"
    ):
        text = row["text"] or ""
        items.append({
            "id": row["item_id"], "r": row["researcher_id"], "src": row["source"], "kind": row["kind"],
            "t": row["created_at"], "text": text[:SNIPPET], "url": row["url"],
            "likes": row["likes"] or 0, "topics": item_topics.get(row["item_id"], []),
        })
        counts[row["researcher_id"]][row["kind"]] += 1
        # researcher -> researcher links: @mentions of another tracked researcher (replies, quotes)
        for h in set(m.lower() for m in re.findall(r"@([A-Za-z0-9_]{1,15})", text)):
            tgt = handle_to_id.get(h)
            if tgt and tgt != row["researcher_id"]:
                key = tuple(sorted((row["researcher_id"], tgt)))
                mentions[key]["n"] += 1
                mentions[key]["items"].append(row["item_id"])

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

    state = {
        "generated_from": os.path.basename(a.db),
        "dates": sorted(attention.keys()),
        "researchers": researchers,
        "topics": topics,
        "items": items,
        "links": [{"a": k[0], "b": k[1], "n": v["n"], "items": v["items"][:20]} for k, v in mentions.items()],
        "attention": attention,
        "signals": signals,
        "runs": runs,
    }
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, "w") as f:
        f.write("window.ATLAS = ")
        json.dump(state, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(f"wrote {a.out}: {len(researchers)} researchers, {len(topics)} topics, {len(items)} items, "
          f"{len(state['links'])} mention links, {len(state['dates'])} snapshots, {len(signals)} signals")


if __name__ == "__main__":
    main()
