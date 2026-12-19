#!/bin/bash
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
HUB_SRC="${HUB_SRC:-$HOME/researcher-hub}"
SNAP_DIR="$ATLAS_DEV/hub-snapshot"
SNAP="$SNAP_DIR/hub.db"
PORT="${ATLAS_HUB_PORT:-18211}"
WEB="${ATLAS_WEB:-$ATLAS_DEV/attention-atlas/web}"
KEY_FILE="${ATLAS_KEY_FILE:-$HOME/.config/doudou-eval/hakko-newapi.env}"
MODEL="${ATLAS_HUB_MODEL:-deepseek-v4.1-flash}"
DIR="$ATLAS_DEV/run"
LOG="$DIR/hub.log"
PID="$DIR/hub.pid"
DROP="$ATLAS_DEV/hub-drop"
mkdir -p "$DIR" "$SNAP_DIR" "$DROP"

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
  KEY="$(sed -n 's/^\(export \)\{0,1\}HAKKO_NEWAPI_KEY=["'\'']\{0,1\}\([^"'\'']*\)["'\'']\{0,1\}$/\2/p' "$KEY_FILE" | tail -1)"
  BASE="$(sed -n 's/^\(export \)\{0,1\}HAKKO_NEWAPI_BASE=["'\'']\{0,1\}\([^"'\'']*\)["'\'']\{0,1\}$/\2/p' "$KEY_FILE" | tail -1)"
  cd "$HUB_SRC"
  # `env … python3` with nothing chained, so $! is the python process itself; stdin closed so an ssh session can leave
  setsid nohup env HUB_DB="$SNAP" HUB_HOST=127.0.0.1 HUB_PORT="$PORT" HUB_ATLAS_WEB="$WEB" HUB_IMPORT_EVERY=86400 \
      HUB_TRACKER="$ATLAS_DEV/none" HUB_DROP="$DROP" HUB_API_KEY="$KEY" HUB_BASE_URL="${BASE:-https://newapi.hakko.ai/v1}" HUB_MODEL="$MODEL" HUB_AGENT_TURNS="${ATLAS_HUB_TURNS:-24}" \
      python3 server/hub.py < /dev/null > "$LOG" 2>&1 &
  echo $! > "$PID"
  cd - > /dev/null
  for _ in $(seq 1 60); do curl -fs "http://127.0.0.1:$PORT/api/meta" >/dev/null 2>&1 && break; sleep 1; done
  echo "资料库已启动（pid $(cat "$PID")）：http://127.0.0.1:$PORT/ ，读的是快照 $SNAP"
}

case "${1:-start}" in
  start) start ;;
  stop) stop; echo "已停止" ;;
  refresh) snapshot; stop; start ;;
  status) if running; then echo "{\"ok\":true,\"running\":true,\"pid\":$(cat "$PID"),\"port\":$PORT}"; else echo "{\"ok\":true,\"running\":false,\"port\":$PORT}"; fi ;;
  *) echo "用法：$0 [start|refresh|stop|status]"; exit 2 ;;
esac
