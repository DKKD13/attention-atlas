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

# ---- atlas-hidden: display rule (begin) ----
# Items on the hidden list stay in the store as raw material, but the Atlas page does not show them. Only requests
# that carry view=shown (the Atlas page's hubGet and its two meta reads; the @ menu's search_items with body view=shown)
# run on a connection where items / item_labels / item_keys are read-only views without the hidden uids, so lists,
# search, people and source pages and every count agree. Everything else (the agent's /api/tool, /api/item, /api/chat,
# atlas_read's profile reads, the hub's own /library/ page) is unchanged and still sees every item.
# The list: ATLAS_HIDDEN_DB (default ~/atlas-dev/atlas-hidden/hidden.db), table hidden(uid PRIMARY KEY, reason, why).
# No file = no filtering. Edits to the file take effect on the next request (the cache key carries its mtime).
import sqlite3 as _sq, threading as _th, urllib.parse as _up, time as _time, traceback as _tb
HIDDEN_DB = os.path.expanduser(os.environ.get("ATLAS_HIDDEN_DB", "~/atlas-dev/atlas-hidden/hidden.db"))
_SHOWN = _th.local()
_SHOWN_GET = {"meta", "facets", "items", "people", "people_facets", "person", "sources", "source"}
_db0, _cached0, _get0, _post0 = hub.db, hub.cached, hub.H._api_get, hub.H._api_post

def _hidden_stamp():
    try:
        return os.stat(HIDDEN_DB).st_mtime_ns
    except OSError:
        return None

def _shown_db():
    if not getattr(_SHOWN, "on", False):
        return _db0()
    uri = lambda p: "file:" + _up.quote(os.path.abspath(p)) + "?mode=ro"
    con = _sq.connect(uri(hub.importer.DB), uri=True, timeout=30)  # the page's reads never write
    con.execute("PRAGMA busy_timeout=30000")
    con.execute("ATTACH DATABASE ? AS hid", (uri(HIDDEN_DB),))
    con.executescript(
        "CREATE TEMP VIEW items AS SELECT rowid AS rowid, * FROM main.items WHERE uid NOT IN (SELECT uid FROM hid.hidden);"
        "CREATE TEMP VIEW item_labels AS SELECT * FROM main.item_labels WHERE uid NOT IN (SELECT uid FROM hid.hidden);"
        "CREATE TEMP VIEW item_keys AS SELECT * FROM main.item_keys WHERE uid NOT IN (SELECT uid FROM hid.hidden);")
    return con

def _shown_cached(con, key, compute):
    if getattr(_SHOWN, "on", False):
        key = ("view=shown", _SHOWN.stamp) + tuple(key)
    return _cached0(con, key, compute)

def _shown_get(self, ep, qs):
    want = qs.pop("view", None) == "shown"
    _SHOWN.stamp = _hidden_stamp()
    _SHOWN.on = want and ep in _SHOWN_GET and _SHOWN.stamp is not None
    try:
        return _get0(self, ep, qs)
    finally:
        _SHOWN.on = False

def _shown_post(self, ep, body):
    want = isinstance(body, dict) and body.pop("view", None) == "shown"
    _SHOWN.stamp = _hidden_stamp()
    _SHOWN.on = want and ep == "tool" and _SHOWN.stamp is not None
    try:
        return _post0(self, ep, body)
    finally:
        _SHOWN.on = False

hub.db, hub.cached = _shown_db, _shown_cached

def _shown_warm():
    """The page's first screen (meta, unfiltered facets) is computed ahead for view=shown too, as warm_loop does."""
    seen = None
    while True:
        _time.sleep(25)
        stamp = _hidden_stamp()
        if stamp is None:
            continue
        _SHOWN.on, _SHOWN.stamp = True, stamp
        try:
            con = hub.db()
            try:
                now = (hub._stamp(con), stamp)
                if now != seen:
                    hub.cached(con, ("meta",), lambda: hub.queries.meta(con))
                    hub.cached(con, ("facets", ()), lambda: hub._facets(con, {}))
                    seen = now
            finally:
                con.close()
        except Exception:
            _tb.print_exc()
        finally:
            _SHOWN.on = False

_th.Thread(target=_shown_warm, daemon=True).start()
hub.H._api_get, hub.H._api_post = _shown_get, _shown_post
# ---- atlas-hidden: display rule (end) ----
hub.main()
