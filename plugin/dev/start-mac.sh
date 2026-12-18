#!/bin/bash
# Start DeepSeek Harness with the atlas-qa profile on http://127.0.0.1:18190, for trying dsh-atlas on this Mac.
#
#   plugin/dev/start-mac.sh         start it (or say it is already running), then print the login address
#   plugin/dev/start-mac.sh stop    stop the one this script started
#
# The model key is read from ~/.kimi-code/config.toml into an environment variable for the dsh process only;
# it is never printed or written to a file. The log and pid live in ~/.dsh/profiles/atlas-qa/dsh-atlas-data/.
set -euo pipefail

PROFILE=atlas-qa
PORT=18190
DIR="$HOME/.dsh/profiles/$PROFILE/dsh-atlas-data"
LOG="$DIR/dsh.log"
PID="$DIR/dsh.pid"
mkdir -p "$DIR"

running() { [ -f "$PID" ] && kill -0 "$(cat "$PID")" 2>/dev/null; }

if [ "${1:-}" = "stop" ]; then
  if running; then kill "$(cat "$PID")"; echo "已停止 dsh（pid $(cat "$PID")）"; rm -f "$PID"; else echo "没有在跑的 dsh（这个脚本启动的）"; fi
  exit 0
fi

if running; then
  echo "dsh 已经在跑（pid $(cat "$PID")）。"
else
  if lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then echo "端口 $PORT 被别的程序占着，先关掉它再试。"; exit 1; fi
  [ -d "$HOME/.local/node24/bin" ] && export PATH="$HOME/.local/node24/bin:$PATH"
  node -e 'process.exit(+process.versions.node.split(".")[0] >= 24 ? 0 : 1)' || { echo "需要 Node 24（DSH 0.2 的要求）。"; exit 1; }
  KTH_API_KEY="$(awk '/^\[providers\.free-tokens_chat-completions\]/{f=1;next} /^\[/{f=0} f' "$HOME/.kimi-code/config.toml" | sed -n 's/^api_key = "\(.*\)"$/\1/p')"
  [ -n "$KTH_API_KEY" ] || { echo "在 ~/.kimi-code/config.toml 里没找到模型的 key。"; exit 1; }
  export KTH_API_KEY
  nohup dsh --profile "$PROFILE" --no-open --port "$PORT" --host 127.0.0.1 > "$LOG" 2>&1 &
  echo $! > "$PID"
  unset KTH_API_KEY
  for _ in $(seq 1 60); do grep -q 'token=' "$LOG" && break; sleep 1; done
  echo "dsh 已启动（pid $(cat "$PID")），日志：$LOG"
fi

URL="$(grep -o 'http://127\.0\.0\.1:[0-9]*/?token=[A-Za-z0-9_-]*' "$LOG" | tail -1 || true)"
if [ -n "$URL" ]; then
  echo "在浏览器里打开这个地址登录（只给你自己用，不要转发）："
  echo "$URL"
else
  echo "还没在日志里看到登录地址，过几秒再运行一次这个脚本。"
fi
