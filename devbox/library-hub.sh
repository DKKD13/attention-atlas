#!/bin/bash
# atlas-latest copy of plugin/dev/devbox/library-hub.sh: serves atlas-latest/web and runs hub.py through hub-atlas.py
# (adds reading/labelled to /api/meta). The original script is unchanged.
# The researcher hub on the dev machine, serving a SNAPSHOT of the mirrored store, so the Mac's sync can keep swapping
# ~/researcher-hub/data/hub.db (it refuses to swap while any process holds that file open).
#
#   library-hub.sh start      take a snapshot if there is none, then start hub.py on 127.0.0.1:18211
#   library-hub.sh refresh    take a fresh snapshot and restart (run it from cron, e.g. every 6 hours)
#   library-hub.sh stop | status
#
# The hub's assistant uses the same DeepSeek gateway as DSH (HUB_BASE_URL / HUB_API_KEY / HUB_MODEL).
set -euo pipefail

ATLAS_DEV="${ATLAS_DEV:-$HOME/atlas-dev}"
# machine-specific names (key file, its variable names) live in $ATLAS_DEV/atlas.env, not in the repo; see README
if [ -f "$ATLAS_DEV/atlas.env" ]; then . "$ATLAS_DEV/atlas.env"; fi
HUB_SRC="${HUB_SRC:-$HOME/researcher-hub}"
SNAP_DIR="$ATLAS_DEV/hub-snapshot"
SNAP="$SNAP_DIR/hub.db"
PORT="${ATLAS_HUB_PORT:-18211}"
WEB="${ATLAS_WEB:-$ATLAS_DEV/atlas-latest/web}"
KEY_FILE="${ATLAS_KEY_FILE:-}"
KEY_VAR="${ATLAS_KEY_VAR:-}"
BASE_VAR="${ATLAS_BASE_VAR:-}"
MODEL="${ATLAS_HUB_MODEL:-deepseek-v4.1-flash}"
DIR="$ATLAS_DEV/run"
LOG="$DIR/hub.log"
PID="$DIR/hub.pid"
DROP="$ATLAS_DEV/hub-drop"
mkdir -p "$DIR" "$SNAP_DIR" "$DROP"

# one value from the key file: NAME=value, optionally `export` and quotes; NAME must be a plain variable name
kv() {
  [[ "$1" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || { echo "变量名不对：$1" >&2; return 1; }
  sed -n "s/^\(export \)\{0,1\}$1=[\"']\{0,1\}\([^\"']*\)[\"']\{0,1\}\$/\2/p" "$KEY_FILE" | tail -1
}

running() { [ -f "$PID" ] && kill -0 "$(cat "$PID")" 2>/dev/null; }
stop() { if running; then kill "$(cat "$PID")"; rm -f "$PID"; for _ in $(seq 1 20); do ss -ltn "sport = :$PORT" | grep -q LISTEN || break; sleep 0.5; done; fi; }
snapshot() {
  # sqlite's online backup reads a consistent copy; the source is open only for the copy itself
  python3 -I - "$HUB_SRC/data/hub.db" "$SNAP.new" <<'PY'
import sqlite3, sys
src = sqlite3.connect(f"file:{sys.argv[1]}?mode=ro", uri=True, timeout=60)
dst = sqlite3.connect(sys.argv[2])
src.backup(dst)
dst.execute("PRAGMA journal_mode=DELETE")
ok = dst.execute("PRAGMA quick_check").fetchone()[0]
n = dst.execute("select count(*) from items").fetchone()[0]
dst.close(); src.close()
if ok != "ok": sys.exit(f"quick_check: {ok}")
print(f"snapshot: {n} items")
PY
  mv -f "$SNAP.new" "$SNAP"
  # a COPY of the mirror's drop/: the importer runs at start and writes _known_*.json into its drop folder, so it must
  # not point at the mirror; and an EMPTY drop would make it treat every portrait and file record as deleted
  rsync -a --delete "$HUB_SRC/drop/" "$DROP/"
}
start() {
  if running; then echo "资料库已经在跑（pid $(cat "$PID")），http://127.0.0.1:$PORT/"; return; fi
  [ -f "$SNAP" ] && [ -n "$(ls -A "$DROP")" ] || snapshot
  [ -n "$KEY_FILE" ] && [ -f "$KEY_FILE" ] || { echo "没有 key 文件：在 $ATLAS_DEV/atlas.env 里设 ATLAS_KEY_FILE。"; exit 1; }
  KEY="$(kv "$KEY_VAR")" || exit 1
  BASE="$(kv "$BASE_VAR")" || exit 1
  cd "$HUB_SRC"
  # fds 3-9 closed: cron runs this under `flock` on hub-refresh.lock, and a hub that inherits that fd keeps the lock
  # forever, so every later health check and refresh is skipped without a word
  # `env … python3` with nothing chained, so $! is the python process itself; stdin closed so an ssh session can leave
  setsid nohup env HUB_DB="$SNAP" HUB_HOST=127.0.0.1 HUB_PORT="$PORT" HUB_ATLAS_WEB="$WEB" HUB_IMPORT_EVERY=86400 \
      HUB_TRACKER="$ATLAS_DEV/none" HUB_DROP="$DROP" HUB_API_KEY="$KEY" HUB_BASE_URL="${BASE:?在 $KEY_FILE 里没找到 $BASE_VAR}" HUB_MODEL="$MODEL" HUB_AGENT_TURNS="${ATLAS_HUB_TURNS:-24}" \
      python3 "$ATLAS_DEV/atlas-latest/devbox/hub-atlas.py" < /dev/null > "$LOG" 2>&1 3>&- 4>&- 5>&- 6>&- 7>&- 8>&- 9>&- &
  echo $! > "$PID"
  cd - > /dev/null
  for _ in $(seq 1 60); do curl -fs "http://127.0.0.1:$PORT/api/meta" >/dev/null 2>&1 && break; sleep 1; done
  echo "资料库已启动（pid $(cat "$PID")）：http://127.0.0.1:$PORT/ ，读的是快照 $SNAP"
}

case "${1:-start}" in
  start) start ;;
  stop) stop; echo "已停止" ;;
  # stop first: replacing hub.db under a running hub leaves its -wal/-shm behind and corrupts the new file
  refresh) stop; rm -f "$SNAP-wal" "$SNAP-shm" "$SNAP.new-wal" "$SNAP.new-shm"; snapshot; python3 -I "$ATLAS_DEV/atlas-latest/devbox/reapply.py" "$SNAP"; start ;;
  health) if curl -fs -m 60 "http://127.0.0.1:$PORT/api/meta" >/dev/null; then echo ok; else echo "$(date -u +%FT%TZ) 资料库没有回应，重启"; stop; start; fi ;;
  status) if running; then echo "{\"ok\":true,\"running\":true,\"pid\":$(cat "$PID"),\"port\":$PORT}"; else echo "{\"ok\":true,\"running\":false,\"port\":$PORT}"; fi ;;
  *) echo "用法：$0 [start|refresh|stop|status|health]"; exit 2 ;;
esac
