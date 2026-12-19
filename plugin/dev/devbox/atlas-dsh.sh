#!/bin/bash
# DeepSeek Harness with dsh-atlas on the dev machine, as its own instance next to DSH Projects (which it never touches).
#
#   atlas-dsh.sh            start it (or say it is already running), then print the login address
#   atlas-dsh.sh stop       stop the one this script started
#   atlas-dsh.sh status     one JSON line
#   atlas-dsh.sh push       tell the public entry the current login token again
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
# public entry (a Cloudflare Worker in front, see README): its host name in run/public-host, its push key in run/entry-push.key
PUBLIC_HOST="${ATLAS_PUBLIC_HOST:-$(cat "$DIR/public-host" 2>/dev/null || true)}"
PUSH_KEY_FILE="$DIR/entry-push.key"
LOG="$DIR/dsh.log"
PID="$DIR/dsh.pid"
mkdir -p "$DIR"

# Tell the public entry the new DSH login token, the way DSH Projects' serve.py does (report_token): POST the bare token as
# text/plain to https://<host>/__token with the push key in x-dshp-push; 5 tries, 10 s apart. Neither value is printed.
push_token() {
  [ -n "$PUBLIC_HOST" ] && [ -s "$PUSH_KEY_FILE" ] || return 0
  local tok hdr i
  tok="$(grep -o 'token=[A-Za-z0-9_-]*' "$LOG" 2>/dev/null | tail -1 | cut -d= -f2)"
  [ -n "$tok" ] || { echo "日志里还没有登录口令，没有报给公网入口。"; return 0; }
  hdr="$(mktemp)"; chmod 600 "$hdr"
  printf 'x-dshp-push: %s\n' "$(tr -d '[:space:]' < "$PUSH_KEY_FILE")" > "$hdr"
  for i in 1 2 3 4 5; do
    if printf '%s' "$tok" | curl -fsS -m 20 -o /dev/null -X POST -H @"$hdr" -H 'content-type: text/plain' -A atlas-launcher --data-binary @- "https://$PUBLIC_HOST/__token"; then
      echo "已把登录口令报给 https://$PUBLIC_HOST"; rm -f "$hdr"; return 0
    fi
    sleep 10
  done
  rm -f "$hdr"; echo "报给公网入口失败了 5 次；公网入口暂时进不去，本机转发仍可用。"
}

running() { [ -f "$PID" ] && kill -0 "$(cat "$PID")" 2>/dev/null; }
url() { grep -o "https\{0,1\}://[A-Za-z0-9.:-]*/?token=[A-Za-z0-9_-]*" "$LOG" 2>/dev/null | tail -1 || true; }

case "${1:-start}" in
  stop)
    if running; then kill "$(cat "$PID")"; echo "已停止 Atlas 的 dsh（pid $(cat "$PID")）"; rm -f "$PID"; else echo "没有在跑的 Atlas dsh（这个脚本启动的）"; fi
    exit 0 ;;
  status)
    if running; then echo "{\"ok\":true,\"running\":true,\"pid\":$(cat "$PID"),\"port\":$PORT,\"profile\":\"$PROFILE\"}"; else echo "{\"ok\":true,\"running\":false,\"port\":$PORT}"; fi
    exit 0 ;;
  start) ;;
  push) push_token; exit 0 ;;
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
  PUBLIC_ARGS=()
  [ -n "$PUBLIC_HOST" ] && PUBLIC_ARGS=(--public-url "https://$PUBLIC_HOST" --trusted-host "$PUBLIC_HOST")
  setsid nohup "$DSH_BIN" --profile "$PROFILE" --no-open --port "$PORT" --host 127.0.0.1 "${PUBLIC_ARGS[@]}" < /dev/null > "$LOG" 2>&1 &
  echo $! > "$PID"
  unset DOUDOU_DS_API_KEY
  for _ in $(seq 1 60); do grep -q 'token=' "$LOG" && break; sleep 1; done
  echo "Atlas 的 dsh 已启动（pid $(cat "$PID")），日志：$LOG"
  push_token
fi

U="$(url)"
if [ -n "$PUBLIC_HOST" ]; then
  echo "从公网入口进：https://$PUBLIC_HOST （先输入口令；DSH 刚重启的话，入口大约 1 分钟后才认新的登录）"
elif [ -n "$U" ]; then
  echo "登录地址（只给自己用，不要转发；从别的电脑看先做 ssh -L $PORT:127.0.0.1:$PORT）："
  echo "$U"
else
  echo "还没在日志里看到登录地址，过几秒再运行一次。"
fi
