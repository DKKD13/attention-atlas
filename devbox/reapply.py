"""Put Atlas's own additions back into the hub snapshot after a refresh: Chinese digests and Codex's labels/tags,
from ~/atlas-dev/digests/*.jsonl, INSERT OR IGNORE. Only the snapshot is written."""
import sqlite3, json, os, glob, sys
D = os.path.expanduser("~/atlas-dev/digests")
c = sqlite3.connect(sys.argv[1], timeout=120)
c.execute("PRAGMA busy_timeout=120000")
c.execute("CREATE TABLE IF NOT EXISTS item_digests(uid TEXT PRIMARY KEY, summary TEXT, points TEXT, highlights TEXT, related TEXT, by TEXT, at TEXT)")
J = lambda v: json.dumps(v, ensure_ascii=False) if isinstance(v, (list, dict)) else v
spec = {"item_digests": ["uid", "summary", "points", "highlights", "related", "by", "at"],
        "item_labels": ["uid", "content", "substance", "note", "by", "at"], "item_tags": ["uid", "dim", "value"]}
files = {"item_digests": glob.glob(f"{D}/codex-item_digests.jsonl") + glob.glob(f"{D}/kimi-digests*.jsonl"),
         "item_labels": glob.glob(f"{D}/codex-item_labels.jsonl"), "item_tags": glob.glob(f"{D}/codex-item_tags.jsonl")}
for t, cols in spec.items():
    before = c.execute(f"select count(*) from {t}").fetchone()[0]
    for f in files[t]:
        rows = []
        for l in open(f, encoding="utf-8"):
            if l.strip():
                d = json.loads(l); rows.append(tuple(J(d.get(k)) for k in cols))
        c.executemany(f"INSERT OR IGNORE INTO {t}({','.join(cols)}) VALUES({','.join('?'*len(cols))})", rows)
    c.commit()
    print(t, before, "->", c.execute(f"select count(*) from {t}").fetchone()[0], flush=True)
