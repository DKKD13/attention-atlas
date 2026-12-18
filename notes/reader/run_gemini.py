#!/usr/bin/env python3
"""Rewrite Atlas watch items with Gemini 4 Neon on Vertex AI (standard library only, Python 3.9+).

    python3 run_gemini.py                 # all items in the input file
    python3 run_gemini.py --only 3,7      # redo some items

Reads prompt.md and input-2026-11-29.json next to this file and writes, under out/:
<n>.json (the parsed card), <n>.raw.json (the whole response), all.json (every card), usage.json.
Auth is `gcloud auth print-access-token`; the project is GOOGLE_CLOUD_PROJECT or `gcloud config get-value project`.
"""
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
MODEL = "gemini-4-neon"
LOCATIONS = ["global", "us-central1"]


def gcloud(*args):
    return subprocess.run(["gcloud", *args], capture_output=True, text=True, check=True).stdout.strip()


def endpoint(project, location):
    host = "aiplatform.googleapis.com" if location == "global" else location + "-aiplatform.googleapis.com"
    return "https://%s/v1/projects/%s/locations/%s/publishers/google/models/%s:generateContent" % (host, project, location, MODEL)


def user_text(item):
    parts = ["## 观察项原文\n\n" + item["watch_text"], "## 运行当天的状态\n\n" + item["status_run_day"]]
    for s in item["sources"]:
        parts.append("## 相关页面：%s\n\n%s" % (s["path"], s["text"]))
    return "\n\n".join(parts)


def post(url, body):
    token = gcloud("auth", "print-access-token")
    req = urllib.request.Request(url, data=json.dumps(body, ensure_ascii=False).encode("utf-8"), method="POST",
                                 headers={"Authorization": "Bearer " + token, "Content-Type": "application/json; charset=utf-8"})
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
    only = None
    if "--only" in sys.argv:
        only = {int(x) for x in sys.argv[sys.argv.index("--only") + 1].split(",")}
    prompt = open(os.path.join(HERE, "prompt.md"), encoding="utf-8").read()
    data = json.load(open(os.path.join(HERE, "input-2026-11-29.json"), encoding="utf-8"))
    project = os.environ.get("GOOGLE_CLOUD_PROJECT") or gcloud("config", "get-value", "project")
    if not project:
        sys.exit("no gcloud project is set: stop and report")
    os.makedirs(OUT, exist_ok=True)
    usage_path = os.path.join(OUT, "usage.json")
    usage = json.load(open(usage_path)) if os.path.exists(usage_path) else {}
    loc = 0
    for item in data["items"]:
        n = item["n"]
        if only and n not in only:
            continue
        body = {
            "systemInstruction": {"parts": [{"text": prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_text(item)}]}],
            "generationConfig": {"responseMimeType": "application/json"},
        }
        for attempt in range(1, 5):
            t0 = time.time()
            try:
                resp = post(endpoint(project, LOCATIONS[loc]), body)
            except urllib.error.HTTPError as e:
                detail = e.read().decode("utf-8", "replace")[:600]
                if e.code == 404 and loc + 1 < len(LOCATIONS):
                    print("item %d: %s answered 404, trying %s" % (n, LOCATIONS[loc], LOCATIONS[loc + 1]))
                    loc += 1
                    continue
                if e.code in (429, 500, 502, 503, 504) and attempt < 4:
                    print("item %d: HTTP %d, retry in %ds" % (n, e.code, 20 * attempt))
                    time.sleep(20 * attempt)
                    continue
                sys.exit("item %d: HTTP %d: %s" % (n, e.code, detail))
            except OSError as e:  # URLError, socket timeouts
                if attempt < 4:
                    print("item %d: %s, retry" % (n, e))
                    time.sleep(10)
                    continue
                sys.exit("item %d: %s" % (n, e))
            secs = round(time.time() - t0, 1)
            json.dump(resp, open(os.path.join(OUT, "%d.raw.json" % n), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            meta = resp.get("usageMetadata") or {}
            try:
                card = parse_card(answer_text(resp))
                ok = True
            except ValueError as e:
                card, ok = {"error": str(e)}, False
            json.dump(card, open(os.path.join(OUT, "%d.json" % n), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            usage[str(n)] = {"ok": ok, "seconds": secs, "location": LOCATIONS[loc],
                             "prompt_tokens": meta.get("promptTokenCount"), "output_tokens": meta.get("candidatesTokenCount"),
                             "thinking_tokens": meta.get("thoughtsTokenCount"), "model_version": resp.get("modelVersion")}
            print("item %d: %s, %.1fs, %s" % (n, "ok" if ok else "NOT PARSED", secs, usage[str(n)]))
            break
    json.dump(usage, open(usage_path, "w"), indent=1)
    cards = {}
    for item in data["items"]:
        p = os.path.join(OUT, "%d.json" % item["n"])
        if os.path.exists(p):
            cards[str(item["n"])] = json.load(open(p, encoding="utf-8"))
    json.dump({"model": MODEL, "graph_label": data["graph_label"], "cards": cards, "usage": usage},
              open(os.path.join(OUT, "all.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote out/all.json with %d cards" % len(cards))


if __name__ == "__main__":
    main()
