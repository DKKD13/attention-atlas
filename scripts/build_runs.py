#!/usr/bin/env python3
"""Run records for the Atlas run strip and the run page.

    python3 -I scripts/build_runs.py <index.json> [--out web/data/runs.js]

Reads the goal-agent page's index.json and keeps the main line only (side tracks compare
models and are shown on the run panel, not here). Every number is copied from the run
record; nothing is derived except the minutes rounded to one decimal. A record that
atlas_data.py appended from a launcher export carries `launch`, the launcher's label.
"""
import json
import re
import sys
from pathlib import Path


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    if len(sys.argv) < 2 or sys.argv[1].startswith("--"):
        sys.exit(__doc__)
    idx = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = Path(arg("--out", "web/data/runs.js"))
    runs = []
    for r in idx.get("runs", []):
        if r.get("track") or not re.search(r"\d{4}-\d{2}-\d{2}$", r.get("label", "")):
            continue  # side tracks and aborted samples stay out
        inbox = r.get("inbox") or {}
        layers = inbox.get("by_layer") or {}
        ev = r.get("evidence") or {}
        runs.append({
            "label": r["label"],
            "date": re.search(r"\d{4}-\d{2}-\d{2}$", r["label"]).group(0),
            "boot": r["label"].startswith("boot-"),
            "done": bool(r.get("done")),
            "model": r.get("model") or "",
            "read": inbox.get("n"),
            "layers": {k: layers.get(k) for k in ("researchers", "field", "outside")} if layers else None,
            "signals": len(r.get("signals") or []),
            "minutes": round(r["minutes"], 1) if isinstance(r.get("minutes"), (int, float)) else None,
            "search": ev.get("search"), "read_doc": ev.get("read_doc"),
            "quote": ev.get("quote"), "quote_bad": ev.get("quote_bad"),
            **({"launch": r["launch"].get("label") or True} if r.get("launch") else {}),  # started through the launcher, outside the main line
        })
    data = {"generated": idx.get("generated", ""), "graph_label": idx.get("graph_label", ""), "runs": runs}
    out.write_text("window.ATLAS_RUNS = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    done = [r for r in runs if r["done"]]
    print(f"{out}: {len(runs)} main-line runs, {len(done)} finished, latest finished {done[-1]['label'] if done else '-'}")


if __name__ == "__main__":
    main()
