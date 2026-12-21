#!/usr/bin/env python3
"""The sources the agent reads, for the Atlas library page.

    python3 -I scripts/build_library.py <folder with index.json and run-<label>.json> [--out web/data/library.js]

Every run file carries the run's inbox manifest: the agent's own table of what came in (id, time,
source, role/rank, author, kind, title or opening). This script counts those rows over the finished
main-line runs up to the graph's day. Researcher-layer rows are grouped by author, the other two
layers by source name (names that differ only in letter case are one source). Nothing is estimated:
every number is a row count, and role and rank are the values written in the manifest.

It also writes every row itself to a second file (--items, default web/data/library-items.js), which the
library page loads when it is opened, so the rows can be searched and filtered one by one:
[run index, time, layer index, source, author, role, rank, kind, title, id, characters].
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

LAYERS = ("researchers", "field", "outside")


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def rows(manifest):
    """(layer, row dict) for every table row of a manifest. A row whose author or title holds a line break
    runs over several lines; they are joined until the row has all its cells."""
    layer, head, part = None, None, ""
    for line in manifest.split("\n"):
        m = re.match(r"^## (\w+)（\d+ 条）", line)
        if m:
            layer, head, part = m.group(1), None, ""
        elif line.startswith("| 编号"):
            head = [c.strip() for c in line.strip().strip("|").split("|")]
        elif layer and head and line.strip() and (part or line.startswith("|")) and not line.startswith("|---"):
            part = (part + " " + line.strip()).strip()
            cells = [c.strip() for c in part.strip("|").split("|")]
            if len(cells) < len(head) or not part.endswith("|"):
                continue
            part = ""
            if len(cells) > len(head):  # a title with a pipe in it: the title is the next-to-last column
                k = len(head) - 2
                cells = cells[:k] + ["|".join(cells[k:len(cells) - 1])] + cells[-1:]
            yield layer, dict(zip(head, cells))


def main():
    if len(sys.argv) < 2 or sys.argv[1].startswith("--"):
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    out = Path(arg("--out", "web/data/library.js"))
    idx = json.loads((src / "index.json").read_text(encoding="utf-8"))
    label = idx.get("graph_label", "")
    runs = [r["label"] for r in idx.get("runs", [])
            if r.get("done") and not r.get("track") and re.search(r"\d{4}-\d{2}-\d{2}$", r.get("label", ""))
            and r["label"][-10:] <= label]
    found = {}
    totals = Counter()
    every = []
    for run in runs:
        n = 0
        manifest = json.loads((src / f"run-{run}.json").read_text(encoding="utf-8")).get("manifest") or ""
        for layer, row in rows(manifest):
            n += 1
            totals[layer] += 1
            name = row["作者"] if layer == "researchers" else row["来源"]
            e = found.setdefault((layer, name.lower()), {"layer": layer, "names": Counter(), "tier": Counter(), "n": 0, "cur": 0, "via": Counter(), "items": []})
            e["names"][name] += 1
            e["tier"][row["角色/地位"]] += 1
            e["n"] += 1
            e["cur"] += run == label
            e["via"][row["来源"]] += 1
            e["items"].append((row["时间"], row["类型"], row["标题或开头"]))
            role, _, rank = row["角色/地位"].partition("/")
            every.append([runs.index(run), row["时间"], LAYERS.index(layer), row["来源"], row["作者"], role, rank,
                          row["类型"], row["标题或开头"], row["编号"], int(row["字数"]) if row["字数"].isdigit() else None])
        want = next(r for r in idx["runs"] if r["label"] == run).get("inbox", {}).get("n")
        if want != n:
            sys.exit(f"{run}: the manifest has {n} rows, the run record says {want}")
    sources = []
    for e in found.values():
        role, _, rank = e["tier"].most_common(1)[0][0].partition("/")
        items = sorted(e["items"], reverse=True)
        own = [x for x in items if x[1] != "retweet"] or items  # a retweet says little about the source itself
        s = {"layer": e["layer"], "name": e["names"].most_common(1)[0][0], "role": role, "rank": rank,
             "n": e["n"], "cur": e["cur"], "last": items[0][0][:10],
             "recent": [{"d": t[:10], "k": k, "t": title} for t, k, title in own[:3]]}
        if e["layer"] == "researchers":
            s["via"] = dict(e["via"].most_common())
        sources.append(s)
    sources.sort(key=lambda s: (LAYERS.index(s["layer"]), -s["n"], s["name"]))
    data = {"generated": idx.get("generated", ""), "graph_label": label, "runs": runs,
            "totals": {k: totals[k] for k in LAYERS}, "sources": sources}
    out.write_text("window.ATLAS_LIBRARY = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"{out}: {len(runs)} runs to {label}, {sum(totals.values())} rows, "
          + ", ".join(f"{k} {sum(1 for s in sources if s['layer'] == k)} sources / {totals[k]} rows" for k in LAYERS))
    if len({r[9] for r in every}) != len(every):
        sys.exit("the same id is in two manifests: decide which run keeps it before writing the items")
    items = Path(arg("--items", str(out.with_name("library-items.js"))))
    every.sort(key=lambda r: r[1], reverse=True)
    rows_out = {"graph_label": label, "runs": runs, "rows": every}
    items.write_text("window.ATLAS_LIBRARY_ITEMS = " + json.dumps(rows_out, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"{items}: {len(every)} rows")


if __name__ == "__main__":
    main()
