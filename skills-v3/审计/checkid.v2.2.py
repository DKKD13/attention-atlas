# checkid.v2.2.py = checkid.v2.1.py with ONE change: raw_md also finds reference-style links and printed link
# definitions (see raw_md.py, same folder). v2.1 found only [text](url). Every other check is byte-for-byte v2.1.
import json, re, subprocess, sys, time, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from raw_md import find_raw_md
from playwright.sync_api import sync_playwright
web, key, shots = sys.argv[1:4]; os.makedirs(shots, exist_ok=True); port = 18797
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "-d", web], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BANNED = ["obs-", "sx-01", "R0", "R1", "R2", "R3", "R4", "R5", "E0", "E1", "E2", "E3", "E4", "E5", "共识差距这条腿", "世界层", "价格层", "做的人", "拆的人", "undefined", "NaN", "Neon", "样稿", "[object", "起点", "线索"]
# 白名单：整词命中时不算违规。「计时起点」是有实义的复合词（按每条提交时间起算
# 还是按每批开始时间起算），2026-12-21 定；单独的「起点」继续禁。
ALLOW = ["计时起点", "Gemini 4 Neon"]
# 「Gemini 4 Neon」是 Google 的模型名，不是我们的工具。2026-12-22 定：
# 两处用法（general-model-robot-benchmarks 的 51%、looped-transformer 的 109 分钟）都带角标、
# 来源台账里有对应行，核过才加的白名单；单独的「Neon」继续禁。
STATUS = ["两方独立", "已核实", "推断", "信号", "确认", "线索"]
bad = 0
try:
  with sync_playwright() as w:
    b = w.chromium.launch(channel="chrome", headless=True)
    for W, H in ((1440, 900), (390, 844)):
        ctx = b.new_context(viewport={"width": W, "height": H}); p = ctx.new_page(); errs = []
        p.on("pageerror", lambda e: errs.append("PE " + str(e)[:200]))
        p.on("console", lambda m: m.type == "error" and errs.append("CE " + m.text[:200]))
        p.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded"); p.wait_for_timeout(3000)
        errs[:] = [e for e in errs if "404" not in e]  # /api/meta probe on a static serve
        p.evaluate(f"location.hash='#signal-{key}'"); p.wait_for_timeout(3000)
        a = p.locator("article.v3")
        if a.count() != 1: print(W, "FAIL not rendered", errs[:3]); bad += 1; continue
        t = a.inner_text()
        eb = p.evaluate("(()=>{const e=document.querySelector('article.v3 .v3-eyebrow');return e?e.textContent.trim():''})()")
        lk = p.evaluate("""(()=>{const bad=[];const A=[...document.querySelectorAll('article.v3 a')];A.forEach(a=>{const h=a.getAttribute('href')||'';if(!(/^https?:\\/\\//.test(h)||(h.startsWith('#')&&h.length>1)))bad.push(h+'|'+a.textContent.slice(0,20))});
          const G=[...document.querySelectorAll('article.v3 [data-v3-go]')];G.forEach(x=>{const id=x.getAttribute('data-v3-go');if(!id||!(document.getElementById(id)||document.querySelector('[data-v3-id="'+id+'"]')))bad.push('go:'+id)});
          const sup=[...document.querySelectorAll('article.v3 sup, article.v3 .v3-cite, article.v3 [data-cite-n]')];
          const chips=[...document.querySelectorAll('article.v3 span, article.v3 em, article.v3 b, article.v3 i')].filter(e=>e.children.length===0&&/^(两方独立|已核实|推断|信号|确认|线索)$/.test(e.textContent.trim())).map(e=>e.className+':'+e.textContent.trim());
          const ledger=document.querySelectorAll('article.v3 [id^="v3-src"], article.v3 tr[id], article.v3 li[id]').length;
          return {links:A.length,go:G.length,sup:sup.length,bad:bad.slice(0,8),chips,ledger}})()""")
        ids = sorted(set(re.findall(r"obs-\d+|观察\s*\d+|sx-\d+", t)))
        tb = re.sub(r"DeepSeek[ -]R1", "DeepSeek", t)  # a model name, not a repro code (the audit makes the same exception)
        tba = tb
        for w in ALLOW: tba = tba.replace(w, "〇"*len(w))  # whitelisted compounds are masked before the ban test
        ban = [x for x in BANNED if re.search(r"(?<![A-Za-z0-9])" + re.escape(x) + r"(?![0-9])", tba)]
        raw_md = find_raw_md(t)  # markdown links that survived into the rendered body: inline, reference-style, definitions
        raw_md_n = len(raw_md); raw_md = raw_md[:3]
        hs = p.evaluate("document.documentElement.scrollWidth>innerWidth+1")
        dash = [l for l in t.splitlines() if l.strip() in ("—", "–", "-")]
        ok = not (errs or eb or lk["bad"] or lk["chips"] or ids or ban or hs or dash or raw_md)
        bad += not ok
        print(W, "PASS" if ok else "FAIL", json.dumps({"errs": errs[:3], "eyebrow": eb, **lk, "ids": ids, "banned": ban, "hscroll": hs, "dash_only": dash, "raw_md": raw_md, "raw_md_n": raw_md_n, "chars": len(t)}, ensure_ascii=False))
        p.screenshot(path=f"{shots}/{key}-{W}-top.png")
        if W == 1440:
            for name in ("原理", "材料"):
                h = p.locator("article.v3 h2", has_text=name).first
                if h.count(): h.scroll_into_view_if_needed(); p.wait_for_timeout(400); p.screenshot(path=f"{shots}/{key}-1440-{name}.png")
        ctx.close()
    b.close()
finally:
  srv.terminate()
sys.exit(1 if bad else 0)
