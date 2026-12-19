#!/bin/bash
# Run Kimi Code rounds back to back in ~/Documents/signal-explore.
# Usage: tools/kimi_loop.sh start|stop|status
# Stops itself on: file STOP present, MAX_ROUNDS reached, or an auth/billing error (401/402/403) in a log.
# On a usage cap / 429 it waits WAIT_CAP seconds and tries again.
cd "$(dirname "$0")/.." || exit 1
DIR=$(pwd)
PIDF="$DIR/logs/kimi_loop.pid"
MAX_ROUNDS=${MAX_ROUNDS:-12}
WAIT_CAP=${WAIT_CAP:-1800}
ROUND_TIMEOUT=${ROUND_TIMEOUT:-9000}
# The exact non-interactive command is filled in after checking `kimi --help` on this Mac.
KIMI_CMD=${KIMI_CMD:-'kimi --print -w "$DIR" -c "$(cat "$DIR/RUN-kimi.md")"'}

loop() {
  n=0
  while [ $n -lt "$MAX_ROUNDS" ]; do
    [ -f "$DIR/STOP" ] && { echo "$(date '+%F %T') STOP file, exit" >>"$DIR/logs/loop.log"; break; }
    n=$((n+1))
    log="$DIR/logs/round-$(date +%Y%m%d-%H%M%S).log"
    echo "$(date '+%F %T') round $n start -> $log" >>"$DIR/logs/loop.log"
    ( eval "$KIMI_CMD" ) >"$log" 2>&1 &
    kp=$!
    ( sleep "$ROUND_TIMEOUT"; kill "$kp" 2>/dev/null ) & wp=$!
    wait "$kp"; rc=$?
    kill "$wp" 2>/dev/null
    echo "$(date '+%F %T') round $n exit $rc; $(grep -o 'ROUND DONE.*' "$log" | tail -1)" >>"$DIR/logs/loop.log"
    if ! grep -q 'ROUND DONE' "$log" && grep -Eqi '\b(401|402|403)\b|unauthori[sz]ed|payment required|insufficient balance|upgrade your plan' "$log"; then
      echo "$(date '+%F %T') auth/billing error, stopping" >>"$DIR/logs/loop.log"; break
    fi
    if grep -Eqi '\b429\b|rate limit|usage limit|quota' "$log" && ! grep -q 'ROUND DONE' "$log"; then
      echo "$(date '+%F %T') cap hit, waiting $WAIT_CAP s" >>"$DIR/logs/loop.log"; n=$((n-1)); sleep "$WAIT_CAP"
    fi
  done
  rm -f "$PIDF"
}

case "$1" in
  start)
    [ -f "$PIDF" ] && kill -0 "$(cat "$PIDF")" 2>/dev/null && { echo "already running pid $(cat "$PIDF")"; exit 0; }
    rm -f "$DIR/STOP"; mkdir -p "$DIR/logs"
    nohup bash "$0" _loop >/dev/null 2>&1 &
    echo $! >"$PIDF"; echo "started pid $!";;
  _loop) loop;;
  stop) touch "$DIR/STOP"; echo "will stop after the current round";;
  status) [ -f "$PIDF" ] && kill -0 "$(cat "$PIDF")" 2>/dev/null && echo "running pid $(cat "$PIDF")" || echo "not running"; tail -5 "$DIR/logs/loop.log" 2>/dev/null;;
  *) echo "usage: $0 start|stop|status";;
esac
