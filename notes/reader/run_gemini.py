#!/usr/bin/env python3
"""Rewrite Atlas watch items with Gemini 4 Neon (standard library only, Python 3.9+).

    python3 run_gemini.py                         # all items in the input file, Vertex AI
    python3 run_gemini.py --only 3,7              # redo some items
    python3 run_gemini.py --location us-central1  # Vertex AI locations to try, in order
    python3 run_gemini.py --key-env NAME          # Gemini API with the key held in env var NAME
    python3 run_gemini.py --input input-<label>.json --out out-<label>
    python3 run_gemini.py --prompt prompt-day.md --input input-<label>-day.json --out out-day  # the day's lead card

Reads prompt.md (or --prompt) and the input file next to this file and writes, under the out folder:
<n>.json (the parsed card), <n>.raw.json (the whole response), all.json (every card), usage.json.
Vertex AI auth is `gcloud auth print-access-token`; the project is GOOGLE_CLOUD_PROJECT or
`gcloud config get-value project`. With --key-env the key is read from the environment and never printed.
A 403 at the last location is retried (--retry403 N, default 8, waiting 15 s longer each time; the
billing check behind it refuses some calls and passes others), then stops the run (exit code 3).
"""
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = "gemini-4-neon"
LOCATIONS = ["global", "us-central1"]


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def gcloud(*args):
    return subprocess.run(["gcloud", *args], capture_output=True, text=True, check=True).stdout.strip()


def vertex_url(project, location, model):
    host = "aiplatform.googleapis.com" if location == "global" else location + "-aiplatform.googleapis.com"
    return "https://%s/v1/projects/%s/locations/%s/publishers/google/models/%s:generateContent" % (host, project, location, model)


def user_text(item):
    if "text" in item:  # one block of the agent's text, e.g. the day's conclusion for prompt-day.md
        return item["text"]
    parts = ["## 观察项原文\n\n" + item["watch_text"], "## 运行当天的状态\n\n" + item["status_run_day"]]
    for s in item["sources"]:
        parts.append("## 相关页面：%s\n\n%s" % (s["path"], s["text"]))
    return "\n\n".join(parts)


def post(url, body, headers):
    req = urllib.request.Request(url, data=json.dumps(body, ensure_ascii=False).encode("utf-8"), method="POST",
                                 headers=dict(headers, **{"Content-Type": "application/json; charset=utf-8"}))
    with urllib.request.urlopen(req, timeout=900) as r:
        return json.loads(r.read().decode("utf-8"))


def answer_text(resp):
    cands = resp.get("candidates") or []
    if not cands:
        return ""
    parts = (cands[0].get("content") or {}).get("parts") or []
    return "".join(p.get("text", "") for p in parts if not p.get("thought"))


def parse_card(text):
    t = text.strip()
    a, b = t.find("{"), t.rfind("}")
    if a < 0 or b < a:
        raise ValueError("no JSON object in the answer")
    return json.loads(t[a:b + 1])


def main():
    only = set(arg("--only").split(",")) if "--only" in sys.argv else None
    model = arg("--model", MODEL)
    key_env = arg("--key-env")
    retry403 = int(arg("--retry403", "8"))
    input_name = arg("--input", "input-2026-11-29.json")
    out = os.path.join(HERE, arg("--out", "out"))
    prompt = open(os.path.join(HERE, arg("--prompt", "prompt.md")), encoding="utf-8").read()
    data = json.load(open(os.path.join(HERE, input_name), encoding="utf-8"))
    if key_env:
        key = os.environ.get(key_env)
        if not key:
            sys.exit("env var %s is empty: stop and report" % key_env)
        routes = [("gemini-api", "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % model,
                   lambda: {"x-goog-api-key": key})]
    else:
        project = os.environ.get("GOOGLE_CLOUD_PROJECT") or gcloud("config", "get-value", "project")
        if not project:
            sys.exit("no gcloud project is set: stop and report")
        token = lambda: {"Authorization": "Bearer " + gcloud("auth", "print-access-token")}
        routes = [(loc, vertex_url(project, loc, model), token) for loc in arg("--location", ",".join(LOCATIONS)).split(",")]
    os.makedirs(out, exist_ok=True)
    usage_path = os.path.join(out, "usage.json")
    usage = json.load(open(usage_path)) if os.path.exists(usage_path) else {}
    r = 0
    for item in data["items"]:
        n = item["n"]
        if only and str(n) not in only:
            continue
        body = {
            "systemInstruction": {"parts": [{"text": prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_text(item)}]}],
            "generationConfig": {"responseMimeType": "application/json"},
        }
        attempt = denied = 0
        while True:
            attempt += 1
            name, url, headers = routes[r]
            t0 = time.time()
            try:
                resp = post(url, body, headers())
            except urllib.error.HTTPError as e:
                detail = e.read().decode("utf-8", "replace")[:600]
                if e.code in (403, 404) and r + 1 < len(routes):
                    print("item %s: %s answered %d, trying %s" % (n, name, e.code, routes[r + 1][0]))
                    r += 1
                    continue
                if e.code == 403 and denied < retry403:
                    denied += 1
                    print("item %s: HTTP 403 at %s, retry %d/%d in %ds" % (n, name, denied, retry403, 15 * denied))
                    time.sleep(15 * denied)
                    continue
                if e.code in (429, 500, 502, 503, 504) and attempt < 4:
                    print("item %s: HTTP %d, retry in %ds" % (n, e.code, 20 * attempt))
                    time.sleep(20 * attempt)
                    continue
                json.dump(usage, open(usage_path, "w"), indent=1)
                print("item %s: HTTP %d at %s: %s" % (n, e.code, name, detail))
                sys.exit(3 if e.code == 403 else 1)
            except OSError as e:  # URLError, socket timeouts
                if attempt < 4:
                    print("item %s: %s, retry" % (n, e))
                    time.sleep(10)
                    continue
                json.dump(usage, open(usage_path, "w"), indent=1)
                sys.exit("item %s: %s" % (n, e))
            secs = round(time.time() - t0, 1)
            json.dump(resp, open(os.path.join(out, "%s.raw.json" % n), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            meta = resp.get("usageMetadata") or {}
            try:
                card = parse_card(answer_text(resp))
                ok = True
            except ValueError as e:
                card, ok = {"error": str(e)}, False
            json.dump(card, open(os.path.join(out, "%s.json" % n), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            usage[str(n)] = {"ok": ok, "seconds": secs, "location": name,
                             "prompt_tokens": meta.get("promptTokenCount"), "output_tokens": meta.get("candidatesTokenCount"),
                             "thinking_tokens": meta.get("thoughtsTokenCount"), "model_version": resp.get("modelVersion")}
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
