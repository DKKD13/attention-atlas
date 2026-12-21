"""The researcher hub as Atlas's latest web expects it: the same server/hub.py, with /api/meta also carrying
`reading` (the items that have a Chinese digest, newest first) and `labelled` (how many items are classified).
Run from the hub folder: python3 <this file>. Everything else is hub.py unchanged."""
import os, sys
sys.path.insert(0, os.path.join(os.getcwd(), "server"))
import hub

_orig = hub.H._api_get

def _with_summaries(body):
    """List results: each row whose item has a Chinese digest gets labels.summary, so the list can show it first."""
    rows = [r for r in body.get("items") or [] if isinstance(r, dict) and r.get("uid")]
    if not rows:
        return
    con = hub.db()
    try:
        q = ",".join("?" * len(rows))
        got = dict(con.execute(f"SELECT uid, summary FROM item_digests WHERE uid IN ({q})", [r["uid"] for r in rows]).fetchall())
    finally:
        con.close()
    for r in rows:
        if got.get(r["uid"]):
            r.setdefault("labels", {})
            if isinstance(r["labels"], dict) and not r["labels"].get("summary"):
                r["labels"]["summary"] = got[r["uid"]]

def _api_get(self, ep, qs):
    if ep != "meta":
        if ep not in ("items", "person", "source"):
            return _orig(self, ep, qs)
        send, box = self._send, {}
        self._send = lambda code, body, *a, **k: box.update(v=(code, body, a, k))
        try:
            _orig(self, ep, qs)
        finally:
            self._send = send
        code, body, a, k = box["v"]
        if code == 200 and isinstance(body, dict):
            try:
                _with_summaries(body)
            except Exception as e:
                print("hub-atlas: summaries skipped:", e, flush=True)
        return send(code, body, *a, **k)
    send, box = self._send, {}
    self._send = lambda code, body, *a, **k: box.update(v=(code, body, a, k))
    try:
        _orig(self, ep, qs)
    finally:
        self._send = send
    code, body, a, k = box["v"]
    if code == 200 and isinstance(body, dict):
        con = hub.db()
        try:
            # the digests page lists the cited items that have a digest; with a digest for every item, the rest
            # are read on each item's own page, so only agent-read or -cited items are listed here
            body["reading"] = con.execute("SELECT uid, title, substr(text,1,75), published_at, by FROM items JOIN item_digests USING(uid) "
                                          "WHERE uid IN (SELECT k.uid FROM item_keys k WHERE k.key IN (SELECT key FROM agent_reads UNION SELECT key FROM agent_cites)) "
                                          "OR by NOT LIKE 'Kimi Code · coding-model%' ORDER BY item_digests.rowid DESC").fetchall()
            body["labelled"] = con.execute("SELECT count(*) FROM item_labels").fetchone()[0]
        finally:
            con.close()
    return send(code, body, *a, **k)

hub.H._api_get = _api_get
hub.main()
