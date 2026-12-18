#!/usr/bin/env python3
"""Rewrite Atlas watch items with a model behind an OpenAI-compatible chat API, e.g. the Kimi coding models
(standard library only, Python 3.9+).

    python3 run_kimi.py --model <model id> --input input-<label>.json --out kimi-coding-<label>
    python3 run_kimi.py --model <model id> --input input-<label>.json --out out-a --only 3,7
    python3 run_kimi.py --model <model id> --prompt prompt-day.md --input input-<label>-day.json --out out-day

Same prompt, input and output files as run_gemini.py, under the out folder next to this file: <n>.json (the
parsed card), <n>.raw.json (the whole response), all.json (every card), usage.json. The API base URL and key
are read from the environment variables named by --base-env and --key-env (default KIMI_BASE_URL and
KIMI_API_KEY); they are never printed or written. 429 and 5xx are retried, waiting 30 s longer each time;
any other refusal (401, 402, 403 ...) stops the run.
"""
import json
import os
import sys
import time
import urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from run_gemini import arg, parse_card, post, user_text  # noqa: E402


def main():
    model, input_name = arg("--model"), arg("--input")
    base, key = os.environ.get(arg("--base-env", "KIMI_BASE_URL")), os.environ.get(arg("--key-env", "KIMI_API_KEY"))
    if not (model and input_name and base and key):
        sys.exit("need --model, --input, and the base URL and key in the environment: stop and report")
    only = set(arg("--only").split(",")) if "--only" in sys.argv else None
    prompt = open(os.path.join(HERE, arg("--prompt", "prompt.md")), encoding="utf-8").read()
    data = json.load(open(os.path.join(HERE, input_name), encoding="utf-8"))
    out = os.path.join(HERE, arg("--out", "out"))
    os.makedirs(out, exist_ok=True)
    usage_path = os.path.join(out, "usage.json")
    usage = json.load(open(usage_path)) if os.path.exists(usage_path) else {}
    url, headers = base.rstrip("/") + "/chat/completions", {"Authorization": "Bearer " + key}
    for item in data["items"]:
        n = item["n"]
        if only and str(n) not in only:
            continue
        body = {"model": model, "messages": [{"role": "system", "content": prompt}, {"role": "user", "content": user_text(item)}]}
        attempt = 0
        while True:
            attempt += 1
            t0 = time.time()
            try:
                resp = post(url, body, headers)
            except urllib.error.HTTPError as e:
                detail = e.read().decode("utf-8", "replace")[:300]
                if e.code in (429, 500, 502, 503, 504) and attempt < 6:
                    print("item %s: HTTP %d, retry in %ds" % (n, e.code, 30 * attempt))
                    time.sleep(30 * attempt)
                    continue
                json.dump(usage, open(usage_path, "w"), indent=1)
                sys.exit("item %s: HTTP %d: %s" % (n, e.code, detail))
            except OSError as e:  # URLError, socket timeouts, dropped connections
                if attempt < 4:
                    print("item %s: %s, retry" % (n, e))
                    time.sleep(15)
                    continue
                json.dump(usage, open(usage_path, "w"), indent=1)
                sys.exit("item %s: %s" % (n, e))
            secs = round(time.time() - t0, 1)
            json.dump(resp, open(os.path.join(out, "%s.raw.json" % n), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            msg = ((resp.get("choices") or [{}])[0]).get("message") or {}
            try:
                card, ok = parse_card(msg.get("content") or ""), True
            except ValueError as e:
                card, ok = {"error": str(e)}, False
            json.dump(card, open(os.path.join(out, "%s.json" % n), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            u = resp.get("usage") or {}
            usage[str(n)] = {"ok": ok, "seconds": secs, "prompt_tokens": u.get("prompt_tokens"),
                             "output_tokens": u.get("completion_tokens"),
                             "thinking_tokens": (u.get("completion_tokens_details") or {}).get("reasoning_tokens"),
                             "model_version": resp.get("model")}
            print("item %s: %s, %.1fs, %s" % (n, "ok" if ok else "NOT PARSED", secs, usage[str(n)]))
            json.dump(usage, open(usage_path, "w"), indent=1)
            break
    cards = {}
    for item in data["items"]:
        p = os.path.join(out, "%s.json" % item["n"])
        if os.path.exists(p):
            cards[str(item["n"])] = json.load(open(p, encoding="utf-8"))
    json.dump({"model": model, "graph_label": data["graph_label"], "cards": cards, "usage": usage},
              open(os.path.join(out, "all.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote %s/all.json with %d cards" % (os.path.basename(out), len(cards)))


if __name__ == "__main__":
    main()
