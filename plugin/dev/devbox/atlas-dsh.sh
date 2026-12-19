#!/bin/bash
# DeepSeek Harness with dsh-atlas on the dev machine, as its own instance next to DSH Projects (which it never touches).
#
#   atlas-dsh.sh            start it (or say it is already running), then print the login address
#   atlas-dsh.sh stop       stop the one this script started
#   atlas-dsh.sh status     one JSON line
#
# Everything lives under $ATLAS_DEV (default ~/atlas-dev): its own DSH_HOME, profile `atlas`, port 18210 on 127.0.0.1.
# The model key is read from $ATLAS_KEY_FILE (default ~/.config/doudou-eval/hakko-newapi.env, HAKKO_NEWAPI_KEY) into the
# dsh process's environment as DOUDOU_DS_API_KEY, the same gateway DSH Projects uses; it is never printed or written.
set -euo pipefail

ATLAS_DEV="${ATLAS_DEV:-$HOME/atlas-dev}"
PROFILE="${ATLAS_PROFILE:-atlas}"
PORT="${ATLAS_PORT:-18210}"
export DSH_HOME="${ATLAS_DSH_HOME:-$ATLAS_DEV/dsh-home}"
DSH_BIN="${ATLAS_DSH_BIN:-/home/wangzhenhao/.npm-global/bin/dsh}"
NODE_DIR="${ATLAS_NODE_DIR:-/home/wangzhenhao/.local/state/mira-projects/toolchains/node-v24.15.0-linux-x64/bin}"
KEY_FILE="${ATLAS_KEY_FILE:-$HOME/.config/doudou-eval/hakko-newapi.env}"
DIR="$ATLAS_DEV/run"
LOG="$DIR/dsh.log"
PID="$DIR/dsh.pid"
mkdir -p "$DIR"

running() { [ -f "$PID" ] && kill -0 "$(cat "$PID")" 2>/dev/null; }
url() { grep -o "http://127\.0\.0\.1:$PORT/?token=[A-Za-z0-9_-]*" "$LOG" 2>/dev/null | tail -1 || true; }

case "${1:-start}" in
  stop)
    if running; then kill "$(cat "$PID")"; echo "已停止 Atlas 的 dsh（pid $(cat "$PID")）"; rm -f "$PID"; else echo "没有在跑的 Atlas dsh（这个脚本启动的）"; fi
    exit 0 ;;
  status)
    if running; then echo "{\"ok\":true,\"running\":true,\"pid\":$(cat "$PID"),\"port\":$PORT,\"profile\":\"$PROFILE\"}"; else echo "{\"ok\":true,\"running\":false,\"port\":$PORT}"; fi
    exit 0 ;;
  start) ;;
  *) echo "用法：$0 [start|stop|status]"; exit 2 ;;
esac

if running; then
  echo "Atlas 的 dsh 已经在跑（pid $(cat "$PID")）。"
else
  if ss -ltn "sport = :$PORT" 2>/dev/null | grep -q LISTEN; then echo "端口 $PORT 被别的程序占着。"; exit 1; fi
  export PATH="$NODE_DIR:$PATH"
  node -e 'process.exit(+process.versions.node.split(".")[0] >= 24 ? 0 : 1)' || { echo "需要 Node 24（DSH 0.2 的要求），在 $NODE_DIR 没找到。"; exit 1; }
  [ -d "$DSH_HOME/profiles/$PROFILE" ] || { echo "还没有 profile $PROFILE（$DSH_HOME/profiles/$PROFILE），先照 README 建一次。"; exit 1; }
  DOUDOU_DS_API_KEY="$(sed -n 's/^\(export \)\{0,1\}HAKKO_NEWAPI_KEY=["'\'']\{0,1\}\([^"'\'']*\)["'\'']\{0,1\}$/\2/p' "$KEY_FILE" | tail -1)"
  [ -n "$DOUDOU_DS_API_KEY" ] || { echo "在 $KEY_FILE 里没找到 HAKKO_NEWAPI_KEY。"; exit 1; }
  export DOUDOU_DS_API_KEY
  setsid nohup "$DSH_BIN" --profile "$PROFILE" --no-open --port "$PORT" --host 127.0.0.1 < /dev/null > "$LOG" 2>&1 &
  echo $! > "$PID"
  unset DOUDOU_DS_API_KEY
  for _ in $(seq 1 60); do grep -q 'token=' "$LOG" && break; sleep 1; done
  echo "Atlas 的 dsh 已启动（pid $(cat "$PID")），日志：$LOG"
fi

U="$(url)"
if [ -n "$U" ]; then
  echo "登录地址（只给自己用，不要转发；从别的电脑看先做 ssh -L $PORT:127.0.0.1:$PORT）："
  echo "$U"
else
  echo "还没在日志里看到登录地址，过几秒再运行一次。"
fi
