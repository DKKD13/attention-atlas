#!/usr/bin/env python3
"""Render signal-explore reports (reports/<slug>/report.md) into a static site.

Usage: python3 tools/render.py [root] [outdir]
  root   defaults to the folder above tools/
  outdir defaults to <root>/site
Output: <outdir>/index.html and <outdir>/r/<slug>.html
"""
import datetime as dt
import hashlib
import html
import pathlib
import re
import sys

import markdown
import yaml

ROOT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "site"

E = html.escape


def EB(s):
    """转义后再把成对的 ** 变成 <strong>：front matter 里的 Markdown 不能直接漏出星号。"""
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", E(str(s)), flags=re.S)


MDLINK = re.compile(r"\[([^\]]+)\]\((https?://[^)\s]+)\)")


def EBL(s, links=True):
    """行内安全渲染：转义、[文字](URL) 变链接（links=False 时只留文字，用在本身就是链接的卡片里）、** 变粗体。"""
    t = E(str(s))
    if links:
        t = MDLINK.sub(lambda m: f'<a href="{m.group(2)}" target="_blank" rel="noopener">{m.group(1)}</a>', t)
    else:
        t = MDLINK.sub(r"\1", t)
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t, flags=re.S)


def plain(s):
    """纯文本：去掉 ** 与反引号，[文字](URL) 只留文字。用于 title 属性与 meta description。"""
    return re.sub(r"[*`]", "", MDLINK.sub(r"\1", str(s)))

CSS = r"""
:root{color-scheme:light dark;
--bg:light-dark(#ffffff,#10191e);--ink:light-dark(#121212,#e9eef0);--mute:light-dark(#4d5559,#a9b6bc);
--red:light-dark(#e3120b,#ff5a4e);--slate:light-dark(#2e6f8e,#7fb6d0);--panel:light-dark(#e3ecf0,#18262d);
--rule:light-dark(#d2d9dc,#2b3b43);--hi:light-dark(#fde3e1,#3a1d1c);
--on-red:light-dark(#ffffff,#10191e);--down-ink:light-dark(#a10c07,#ff8a80)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:72px}
body{margin:0;background:var(--bg);color:var(--ink);font:16.5px/1.75 Inter,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:"Source Serif 4","Noto Serif SC","Songti SC",serif;line-height:1.2;margin:0}
h1{font-size:clamp(30px,4.6vw,46px)}
h2{font-size:clamp(24px,3.2vw,34px);margin-bottom:12px}
h3{font-size:20px;margin:30px 0 10px}
a{color:var(--slate);text-underline-offset:2px;overflow-wrap:anywhere}
p,li,td,th,code,.lede,.key div{overflow-wrap:anywhere}
p{margin:0 0 14px}
.wrap{max-width:1180px;margin:0 auto}
.band{padding-block:clamp(26px,4vw,56px);padding-inline:max(5vw,16px)}
.top{border-bottom:1px solid var(--rule)}
.tab{display:inline-flex;align-items:center;min-height:44px;background:var(--red);color:var(--on-red);font-weight:600;font-size:14px;padding:3px 12px;margin-bottom:18px;text-decoration:none}
.lede{font-size:19px;max-width:780px;margin-top:16px}
.small{font-size:14px;color:var(--mute)}
.tiers{display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px;margin:12px 0 4px}
.tier{display:inline-block;max-width:100%;font-size:14px;font-weight:600;line-height:1.4;padding:3px 8px;border:1.5px solid var(--red);color:var(--red);text-wrap:pretty}
.tier.l1{border-color:var(--mute);color:var(--mute)}
.tier.l0{border:1.5px dashed var(--mute);color:var(--mute);font-weight:400}
.tier.l3{background:var(--slate);border-color:var(--slate);color:var(--on-red)}
.meta{font-size:14px;color:var(--mute);margin-top:8px}
.tierkey{margin:6px 0 0;font-size:13px;color:var(--mute)}
.foot .cols2>div>h3:first-child{margin-top:0}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.ver{display:inline-flex;border:1.5px solid var(--ink);margin:0 0 18px 10px;vertical-align:top;font-size:14px}
.ver a{display:inline-flex;align-items:center;min-height:44px;padding:3px 12px;color:var(--ink);text-decoration:none}
.ver a[aria-current=page]{background:var(--ink);color:var(--bg);font-weight:600}
.ver a:focus-visible{outline:3px solid var(--slate);outline-offset:2px}
.vernote{font-size:13px;color:var(--mute);margin:-8px 0 12px}
nav.scroll{display:flex;gap:18px;white-space:nowrap;overflow-x:auto;padding:4px max(5vw,16px);border-bottom:1px solid var(--rule);font-size:15px;background:var(--bg)}
@media(min-width:900px){nav.scroll{position:sticky;top:0;z-index:5}}
nav a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;color:var(--ink);text-decoration:none;border-bottom:2px solid transparent;flex:none}
nav a:is(:hover,:focus-visible){border-color:var(--red)}
.track{position:relative;height:104px;margin-top:22px}
.track .base{position:absolute;left:0;right:0;top:48px;height:2px;background:var(--rule)}
.track .span{position:absolute;top:47px;height:4px;background:var(--slate)}
.dot{position:absolute;top:42px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--bg);border:3px solid var(--slate)}
.dot.sig{background:var(--red);border-color:var(--red)}
.dot.ok{background:var(--slate)}
.dot.us{border-color:var(--mute);border-style:dashed}
.lab{position:absolute;font-size:13px;line-height:1.25;white-space:nowrap;color:var(--mute);max-width:min(320px,100%);overflow:hidden;text-overflow:ellipsis}
.lab.r{transform:translateX(-100%)}
.lab.clamped{transform:none}
.lab.sig{color:var(--red);font-weight:600}
.axis{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute)}
.evs{display:block;font-size:13.5px;color:var(--mute);line-height:1.6;margin:6px 0 0;padding-left:18px}
.evs.show{display:block}
@media(max-width:700px){.lab{display:none}.track{height:44px}.track .base,.track .span{top:20px}.dot{top:14px}.track.dense{display:none}}
.key{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:22px;border-top:2px solid var(--ink)}
.key div{padding:14px 16px 14px 0;border-bottom:1px solid var(--rule)}
.key strong{display:block;font-size:28px;font-family:"Source Serif 4","Noto Serif SC",serif;line-height:1.15}
.key div:first-child strong{color:var(--ink)}
.sec{border-top:6px solid var(--ink)}
.cols{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(20px,4vw,48px)}
.cols2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,4vw,48px)}
@media(max-width:860px){.cols,.cols2{grid-template-columns:1fr}}
.panel{background:var(--panel);padding:18px 20px}
ol.route{list-style:none;padding:0;margin:0;border-left:2px solid var(--rule)}
ol.route>li{position:relative;padding:0 0 24px 22px}
ol.route>li::before{content:"";position:absolute;left:-7px;top:9px;width:12px;height:12px;border-radius:50%;background:var(--bg);border:2px solid var(--mute)}
ol.route>li.up::before{background:var(--red);border-color:var(--red)}
ol.route>li.down::before{background:var(--bg);border-color:var(--red)}
ol.route>li.fix::before{background:var(--mute);border-color:var(--mute)}
ol.route>li.end::before{background:var(--ink);border-color:var(--ink)}
.mv{display:inline-block;font-size:13px;font-weight:600;padding:0 8px;margin-right:8px;border-radius:2px;background:var(--panel);color:var(--ink);vertical-align:2px}
li.up .mv{background:var(--red);color:var(--on-red)}
li.down .mv{background:var(--hi);color:var(--down-ink)}
li.end .mv{background:var(--ink);color:var(--bg)}
.st{font-weight:600}
.src{font-size:14px;color:var(--mute)}
sup.led{font-size:11px;line-height:1;margin-left:2px;white-space:nowrap}
sup.led a{color:var(--mute);text-decoration:none;border-bottom:1px dotted var(--mute)}
sup.led a:hover,sup.led a:focus{color:var(--ink);border-bottom-color:var(--ink)}
tr:target,li:target{outline:2px solid var(--red);outline-offset:-2px}
blockquote{margin:8px 0 14px;padding:6px 14px;border-left:3px solid var(--slate);font-size:15.5px;background:var(--panel)}
blockquote p{margin:4px 0}
ul,ol{padding-left:20px;margin:0 0 14px}li{margin-bottom:6px}
.tw{overflow-x:auto;margin:0 0 18px}
.tw:focus-visible{outline:2px solid var(--slate);outline-offset:2px}
.twhint{font-size:13px;color:var(--mute);margin:0 0 4px}
@media(min-width:760px){.twhint{display:none}}
table{border-collapse:collapse;width:100%;min-width:640px;font-size:14px;line-height:1.55;font-variant-numeric:tabular-nums}
th,td{text-align:left;vertical-align:top;padding:8px 10px 8px 0;border-bottom:1px solid var(--rule)}
th{border-bottom:2px solid var(--ink);font-weight:600;white-space:nowrap}
.fig{margin:6px 0 18px;background:var(--panel);padding:16px 18px}
.fig .cap{font-size:14px;color:var(--mute);margin-top:10px}
.lane{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:8px 0}
.lane .tag{width:100%;font-size:14px;font-weight:600}
.box{border:1.5px solid var(--ink);padding:3px 8px;font-size:13.5px;background:var(--bg)}
.box.t{border-color:var(--slate);color:var(--slate)}
.box.loop{border-color:var(--red);color:var(--red);font-weight:600}
.arr{color:var(--mute);font-size:14px}
.linkstep{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;max-width:100%}
.linkstep .box{white-space:normal}
.grid100{display:grid;grid-template-columns:repeat(20,1fr);gap:3px;max-width:420px}
.grid100 i{display:block;aspect-ratio:1;background:var(--rule)}
.grid100 i.on{background:var(--red)}
.bars div{display:grid;grid-template-columns:6.5em minmax(0,1fr) 6em;gap:8px;align-items:center;font-size:14px;margin:6px 0}
.bars span.b{display:block;height:16px;background:var(--slate);min-width:2px}
.bars span.b.zero{display:none}
.bars span.b.h{background:var(--red)}
.gate{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px;font-size:13.5px}
.gate div{padding:10px;background:var(--bg);border-top:3px solid var(--slate)}
.gate div.open{border-top:3px dashed var(--red)}
.gate b{display:block;font-size:14px;margin-bottom:4px}
.foot{border-top:1px solid var(--rule)}
.cards{display:grid;gap:0;border-top:2px solid var(--ink)}
.card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,260px);gap:24px;padding:22px 0;border-bottom:1px solid var(--rule);color:var(--ink);text-decoration:none}
.card:is(:hover,:focus-visible) h3{color:var(--slate)}
.card:focus-visible{outline:2px solid var(--slate);outline-offset:4px}
.card:active{background:var(--panel)}
.card h3{margin:0 0 8px}
@media(max-width:760px){.card{grid-template-columns:1fr;gap:6px}}
.flow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0 18px}
@media(max-width:600px){.flow{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));counter-reset:step}.flow .arr{display:none}.flow .box::before{counter-increment:step;content:counter(step) ". ";color:var(--mute)}}
.skip{position:absolute;left:16px;top:-48px;background:var(--bg);padding:8px;z-index:10}
.skip:focus{top:8px}
.empty{padding:24px 0;border-block:1px solid var(--rule)}
h1,h2,h3{text-wrap:balance}
p,li{text-wrap:pretty}
.key strong,.meta,.axis{font-variant-numeric:tabular-nums}
"""

SEARCH = "中文信号判断路线报告集：每份报告讲一个正在发生的 AI 或半导体变化，按判断顺序写先看到什么、核对了什么、为什么升级或降级，附原理示意图、数字核对表、独立来源表和原文链接。版式像周刊社论页，白底黑字配红色强调。"

KIND_LABEL = {"start": "起点", "sig": "信号日", "ok": "确认", "us": "我们的 agent 记下", "ev": ""}
UP = {"升级", "定信号日"}
DOWN = {"降级", "压住层级", "分开层级"}
FIX = {"修正", "往回追", "核对", "找共识"}
END = {"结论"}

LEVEL_CLASS = {"线索": "l1", "信号": "l2", "确认": "l3", "不成立": "l0", "空白": "l0", "未证实": "l0", "不定级": "l0", "另记": "l0"}


def parse(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.S)
    if not m:
        raise SystemExit(f"{path}: missing front matter")
    _check_flow(str(path), m.group(1))
    meta = yaml.safe_load(m.group(1)) or {}
    body = m.group(2)
    sections = []
    cur = None
    for line in body.split("\n"):
        if line.startswith("## "):
            cur = [line[3:].strip(), []]
            sections.append(cur)
        elif cur is not None:
            cur[1].append(line)
    return meta, [(t, "\n".join(b).strip()) for t, b in sections]


def fig(kind, src):
    lines = [l for l in src.strip().split("\n") if l.strip()]
    cap = ""
    rest = []
    for l in lines:
        if l.startswith("cap:"):
            cap = l[4:].strip()
        else:
            rest.append(l)
    out = []
    if kind == "lane":
        i = 0
        while i < len(rest):
            tag = rest[i]
            steps = rest[i + 1] if i + 1 < len(rest) else ""
            i += 2
            parts = []
            for s in [x.strip() for x in steps.split(">")]:
                cls = ""
                mm = re.match(r"\[(t|loop)\](.*)", s)
                if mm:
                    cls, s = mm.group(1), mm.group(2)
                parts.append(f'<span class="box {cls}">{E(s)}</span>')
            # 箭头和它后面那一步包在一起，换行时不会把箭头孤零零留在行尾
            joined = parts[0] + "".join(f'<span class="linkstep"><span class="arr">→</span>{b}</span>' for b in parts[1:]) if parts else ""
            out.append(f'<div class="lane"><span class="tag">{E(tag)}</span>{joined}</div>')
    elif kind == "bars":
        rows = [[c.strip() for c in l.split("|")] for l in rest]
        mx = max(float(r[1]) for r in rows) or 1
        out.append('<div class="bars">')
        for r in rows:
            v = float(r[1])
            w = 0.0 if v == 0 else max(v / mx * 100, 0.8)
            hi = " h" if len(r) > 3 and r[3] == "hi" else ""
            hi += " zero" if v == 0 else ""
            out.append(f'<div><span>{E(r[0])}</span><span class="b{hi}" style="width:{w:.1f}%"></span><span>{E(r[2] if len(r) > 2 else r[1])}</span></div>')
        out.append("</div>")
    elif kind == "gate":
        out.append('<div class="gate">')
        for l in rest:
            c = [x.strip() for x in l.split("|")]
            op = " open" if len(c) > 2 and c[2] == "open" else ""
            out.append(f'<div class="{op.strip()}"><b>{E(c[0])}</b>{E(c[1] if len(c) > 1 else "")}</div>')
        out.append("</div>")
    elif kind == "grid":
        mm = re.match(r"\s*(\d+)\s*/\s*100", rest[0] if rest else "0/100")
        n = int(mm.group(1)) if mm else 0
        on = set(round(k * 100 / max(n, 1) + 100 / max(n, 1) / 2) % 100 for k in range(n))
        out.append('<div class="grid100">' + "".join('<i class="on"></i>' if i in on else "<i></i>" for i in range(100)) + "</div>")
    else:
        out.append(f"<pre>{E(src)}</pre>")
    if cap:
        out.append(f'<p class="cap">{EB(cap)}</p>')
    return '<div class="fig">' + "".join(out) + "</div>"


LEDGER = {}          # url -> anchor id, set per report by report_page()
KB_BASE = ""         # 用户的知识库前缀，等用户确认后填；为空时只链本页台账


def anch(url):
    return "s-" + hashlib.md5(url.encode("utf-8")).hexdigest()[:8]


def ledger_chips(h):
    """句内每个原文链接后面挂一个小「台账」链接，指向本页来源台账对应那一行。"""
    if not LEDGER:
        return h

    def add(m):
        url = m.group(1)
        if url not in LEDGER or url.startswith("#"):
            return m.group(0)
        return m.group(0) + f'<sup class="led"><a href="#{LEDGER[url]}" title="看这条来源在台账里的原文引句">台账</a></sup>'

    return re.sub(r'<a href="(https?://[^"]+)"[^>]*>.*?</a>', add, h, flags=re.S)


def md(text):
    figs = []

    def keep(m):
        figs.append(fig(m.group(1), m.group(2)))
        return f"\n\nFIGPLACEHOLDER{len(figs) - 1}X\n\n"

    text = re.sub(r"```fig-(\w+)\n(.*?)```", keep, text, flags=re.S)
    h = markdown.markdown(text, extensions=["tables", "sane_lists"])
    h = re.sub(r"<script.*?</script>", "", h, flags=re.S | re.I)
    h = re.sub(r"\son\w+=\"[^\"]*\"", "", h)
    h = label_tables(h)
    h = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', h)
    for i, f in enumerate(figs):
        h = h.replace(f"<p>FIGPLACEHOLDER{i}X</p>", f)
    h = re.sub(r"<p>(来源：.*?)</p>", r'<p class="src">\1</p>', h, flags=re.S)
    return ledger_chips(h)


def route(text):
    items = re.split(r"^### ", text, flags=re.M)
    out = ['<ol class="route">']
    for it in items:
        it = it.strip()
        if not it:
            continue
        head, _, body = it.partition("\n")
        if "|" in head:
            tag, title = [x.strip() for x in head.split("|", 1)]
        else:
            tag, title = "", head.strip()
        cls = "up" if tag in UP else "down" if tag in DOWN else "fix" if tag in FIX else "end" if tag in END else ""
        b = md(body.strip())
        lead = f'<span class="mv">{E(tag)}</span>' if tag else ""
        if title and title[-1] not in "。：:！？.?!）)":
            title += "。"
        lead += f'<span class="st">{E(title)}</span>'
        if b.startswith("<p>"):
            b = "<p>" + lead + b[3:]
        else:
            b = f"<p>{lead}</p>" + b
        out.append(f'<li class="{cls}">{b}</li>')
    out.append("</ol>")
    return "\n".join(out)


def d(s):
    if isinstance(s, dt.date):
        return s
    t = str(s)[:10].strip()
    # 只给到月份（2023-04）或只给到年（2023）时，按该月 / 该年的最后一天放点。
    # 显示用的是 stamp()，保留原始精度，不会把 2024-01 写成 01-31。
    if len(t) == 7 and t[4] == "-":
        y, m = int(t[:4]), int(t[5:7])
        nxt = dt.date(y + (m == 12), 1 if m == 12 else m + 1, 1)
        return nxt - dt.timedelta(days=1)
    if len(t) == 4:
        return dt.date(int(t), 12, 31)
    return dt.date.fromisoformat(t)


def stamp(s, full=False):
    """显示用的时间戳，保留原文精度：完整日期写 MM-DD（full=True 时写全 YYYY-MM-DD），只给到月或年就原样写。"""
    raw = str(s)[:10].strip()
    return raw[5:] if len(raw) == 10 and not full else raw


def timeline(meta):
    pts = meta.get("timeline") or []
    if not pts:
        return ""
    dates = [d(p["date"]) for p in pts]
    lo = min(dates)
    hi = max(max(dates), d(meta.get("asof", max(dates))))
    lo = lo - dt.timedelta(days=3)
    span = max((hi - lo).days, 1)

    def x(day):
        return (d(day) - lo).days / span * 100

    xs = sorted(x(p["date"]) for p in pts)
    # 窄屏可用轨道约 337px，两点至少要隔 18px 才分得开，折算约 5.3%。
    # 点多、或任意两点挨得太近，窄屏都只留日期轴和完整列表——只按点数判断会漏掉近点。
    uniq = sorted(set(round(v, 4) for v in xs))
    gap = min((b - a for a, b in zip(uniq, uniq[1:])), default=100.0)
    dense = len(pts) > 6 or gap < 5.3
    h = [f'<div class="track{" dense" if dense else ""}"><div class="base"></div>']
    h.append(f'<div class="span" style="left:{xs[0]:.1f}%;width:{xs[-1] - xs[0]:.1f}%"></div>')
    lis = []
    lanes = {0: [], 1: [], 2: [], 3: []}
    tops = {0: 0, 1: 19, 2: 64, 3: 83}
    order = [0, 2, 1, 3]
    ordered = sorted(pts, key=lambda p: d(p["date"]))
    # 同一天的几个点会完全叠在一起，看上去只剩一个，归属就读错了：一天只画一个点，
    # 圆环取这一天里最重要的那种，title 写明这天有几条，细节都在完整列表里。
    PRIO_DOT = {"sig": 0, "ok": 1, "start": 2, "us": 3, "ev": 4}
    byday = {}
    for p in ordered:
        byday.setdefault(str(p["date"])[:10], []).append(p)
    for day, group in byday.items():
        px = x(group[0]["date"])
        kind = min((g.get("kind", "ev") for g in group), key=lambda k: PRIO_DOT.get(k, 4))
        tip = day if len(group) == 1 else f"{day}，{len(group)} 条"
        h.append(f'<div class="dot {E(kind)}" style="left:{px:.1f}%" title="{E(tip)}"></div>')
    # 标签按重要性先占车道，再按日期，免得末尾的关键点被挤掉
    PRIO = {"sig": 0, "ok": 1, "start": 1, "us": 2, "ev": 3}
    dropped = 0
    for p in sorted(pts, key=lambda p: (PRIO.get(p.get("kind", "ev"), 3), d(p["date"]))):
        k = p.get("kind", "ev")
        px = x(p["date"])
        lab = f'{stamp(p["date"])} {p.get("label", "")}'
        w = sum(1.15 if ord(c) > 255 else 0.62 for c in lab) + 0.8
        # 默认左对齐；放不下就右对齐；右对齐也放不下，就从点出发、裁断并用省略号
        if px + w <= 100:
            r, iv = "", (px, px + w)
        elif px - w >= 0:
            r, iv = " r", (px - w, px)
        else:
            r, iv = " clamped", (px, min(100.0, px + w))
        lane = None
        prefer = order if k in ("sig", "ok", "start") else order
        for ln in prefer:
            if all(iv[1] < a or iv[0] > b for a, b in lanes[ln]):
                lane = ln
                break
        sig = " sig" if k == "sig" else ""
        if lane is not None:
            lanes[lane].append(iv)
            # 标签永远从它自己的点出发（左对齐或右对齐），不再钉到估算宽度，否则标签会和点错开
            h.append(f'<span class="lab{r}{sig}" style="left:{px:.1f}%;top:{tops[lane]}px" title="{E(plain(lab))}">{EBL(lab, links=False)}</span>')
        else:
            dropped += 1
    # 跨年的时间线，事件列表写完整日期——窄屏隐藏轨道后只剩这个列表，MM-DD 看不出年份
    multi_year = len({str(p["date"])[:4] for p in pts}) > 1
    for p in ordered:
        k = p.get("kind", "ev")
        lab = f'{stamp(p["date"], multi_year)} {p.get("label", "")}'
        link = f' · <a href="{E(p["url"])}" target="_blank" rel="noopener">原文</a>' if p.get("url") else ""
        kl = KIND_LABEL.get(k, "")
        suf = f"（{kl}）" if kl and not str(lab).rstrip().endswith(f"（{kl}）") else ""
        lis.append(f'<li>{"<b>" if k == "sig" else ""}{EBL(lab, links=False)}{suf}{"</b>" if k == "sig" else ""}{link}</li>')
    h.append("</div>")
    h.append(f'<div class="axis"><span>{lo.isoformat()}</span><span>{hi.isoformat()}</span></div>')
    # 车道放不下的事件在桌面端会没有标签，这时把完整事件列表一并显示出来
    # 图上的标签会被省略号裁断，而 title 只有鼠标读得到，所以完整清单始终显示
    h.append('<ul class="evs show">' + "".join(lis) + "</ul>")
    if dropped:
        h.append(f'<p class="small">有 {dropped} 个时间点在图上放不下标签，完整清单见上方列表。</p>')
    h.append('<p class="small">红点是信号日（第二个独立方测出），实心蓝点是确认，虚线圈是我们自己的 agent 记下的日子。窄屏下看列表。</p>')
    return "".join(h)


def label_tables(h, ctx=""):
    """每个可滚动表格用最近的上一个标题命名，读屏才分得出同页的几张表。"""
    out, last, pos, n = [], ctx, 0, 0
    for m in re.finditer(r"<h[23][^>]*>(.*?)</h[23]>|<table>", h, flags=re.S):
        out.append(h[pos:m.start()])
        if m.group(1) is not None:
            last = re.sub(r"<[^>]+>", "", m.group(1)).strip()
            out.append(m.group(0))
        else:
            n += 1
            name = f"{last}：表格" if last else f"表格 {n}"
            out.append(f'<p class="twhint">左右滑动看完整表格</p><div class="tw" tabindex="0" role="region" aria-label="{E(name)}，可横向滚动"><table>')
        pos = m.end()
    out.append(h[pos:])
    return "".join(out).replace("</table>", "</table></div>")


LEVEL_EXTRA = {"待检验": "l0", "本轮未检出": "l0", "未在统一任务下比较过": "l0",
               "已确认存在口径差异，尚未证实有人因此误判": "l0", "已确认方法差异，尚未证实误判": "l0",
               "成立到学术转述层": "l1", "成立到转述层": "l1"}
LEVEL_ORDER = {"l3": 3, "l2": 2, "l1": 1, "l0": 0}
UNMAPPED = set()


def level_base(lvl):
    """层级值规范化：去括号说明；「确认但匿名」这类以定级词开头的取开头那个词。"""
    base = re.split(r"[（(]", str(lvl), maxsplit=1)[0].strip()
    if base in LEVEL_CLASS or base in LEVEL_EXTRA:
        return base
    for k in ("确认", "信号", "线索", "不成立", "空白", "不定级", "未证实", "另记"):
        if base.startswith(k):
            return k
    return base


def level_class(lvl):
    # 「确认（但两组不可比）」这类带括号说明的状态，分类只看括号前那个词，
    # 显示文字保持原样；否则任何带说明的状态都会掉回 l1，被画成线索的颜色。
    base = level_base(lvl)
    if base in LEVEL_CLASS:
        return LEVEL_CLASS[base]
    if base in LEVEL_EXTRA:
        return LEVEL_EXTRA[base]
    UNMAPPED.add(base)
    return "l1"


def tiers(meta):
    out = []
    for lv in meta.get("levels") or []:
        lvl = str(lv.get("level", ""))
        c = level_class(lvl)
        out.append(f'<span class="tier {c}">{E(str(lv.get("layer", "")))}：{E(lvl)}</span>')
    return '<div class="tiers">' + "".join(out) + "</div>"


LEFT = ["为什么大家可能没注意到", "可学的规律", "对 Skills 的启示"]
RIGHT = ["影响", "可能看错的地方", "接下来看什么"]
WIDE = ["数字核对表", "独立来源"]
FOOT = ["用到的信息源", "没用到的", "看过但没采用", "修订记录"]


def _bare_link(m):
    """裸 URL 转链接：已排除空白与中文标点；再剥掉句尾 ASCII 标点，括号按开闭平衡处理。"""
    u = m.group(0)
    tail = ""
    while u:
        c = u[-1]
        if c in ".,;:!?'\"":
            tail = c + tail
            u = u[:-1]
        elif c == ")" and u.count(")") > u.count("("):
            tail = c + tail
            u = u[:-1]
        else:
            break
    return f"[{u}]({u}){tail}" if u else m.group(0)


def sources_section(path):
    """把同目录的 sources.md 渲染成「来源台账」一节，每行给一个锚点，并登记 url→锚点。"""
    LEDGER.clear()
    f = path.parent / "sources.md"
    if not f.exists():
        return ""
    raw = f.read_text(encoding="utf-8")
    # 台账里的裸 URL 先变成链接，否则 markdown 不会渲染
    raw = re.sub(r"(?<![\(\[<\w])https?://[^\s|\]<>\u3000-\u303f\uff01-\uff0f\uff1a-\uff20]+", _bare_link, raw)
    h = markdown.markdown(raw, extensions=["tables", "sane_lists"])
    h = re.sub(r"<script.*?</script>", "", h, flags=re.S | re.I)
    h = re.sub(r"\son\w+=\"[^\"]*\"", "", h)
    h = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', h)
    h = h.replace("<h1>", "<h3>").replace("</h1>", "</h3>").replace("<h2>", "<h3>").replace("</h2>", "</h3>")
    used = {}

    def uid(url):
        """同一个 URL 在台账里出现多次：首个条目用原锚点（正文「台账」指向它），后续加 -2、-3。"""
        a = anch(url)
        n = used.get(a, 0) + 1
        used[a] = n
        return a if n == 1 else f"{a}-{n}"

    def row(m):
        inner = m.group(1)
        u = re.search(r'href="(https?://[^"]+)"', inner)
        if not u:
            return m.group(0)
        a = uid(u.group(1))
        LEDGER.setdefault(u.group(1), a)
        return f'<tr id="{a}">{inner}</tr>'

    h = re.sub(r"<tr>(.*?)</tr>", row, h, flags=re.S)

    def item(m):
        inner = m.group(1)
        u = re.search(r'href="(https?://[^"]+)"', inner)
        if not u:
            return m.group(0)
        a = uid(u.group(1))
        LEDGER.setdefault(u.group(1), a)
        return f'<li id="{a}">{inner}</li>'

    # 台账也常写成列表（「- 日期 · URL · 证明什么」），同样给锚点
    h = re.sub(r"<li>(.*?)</li>", item, h, flags=re.S)
    h = re.sub(r"<table>", '<p class="twhint">左右滑动看完整表格</p><div class="tw" tabindex="0" role="region" aria-label="来源台账，可横向滚动"><table>', h).replace("</table>", "</table></div>")
    return h


VER_JS = """<script>(function(){var K='se-ver';document.querySelectorAll('.ver a').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem(K,a.dataset.v);var h=document.documentElement;sessionStorage.setItem('se-y',String(window.scrollY/Math.max(1,h.scrollHeight-h.clientHeight)))}catch(e){}})});try{var y=sessionStorage.getItem('se-y');if(y!==null){sessionStorage.removeItem('se-y');addEventListener('load',function(){var h=document.documentElement;scrollTo(0,parseFloat(y)*(h.scrollHeight-h.clientHeight))})}}catch(e){}})();</script>"""


def switch(meta, variant):
    """原文／Neon 润色 切换。variant None = 没有润色版；'orig' 或 'neon' = 当前这一页是哪一版。"""
    if not variant:
        return ""
    slug = E(str(meta["slug"]))
    on = lambda v: ' aria-current="page"' if v == variant else ""
    note = ""
    if variant == "neon":
        pol = meta.get("_polish") or {}
        st = pol.get("status") or {}
        kept = st.get("kept_original", 0)
        done = st.get("polished", 0) + st.get("polished_on_retry", 0)
        note = (f'<p class="vernote">这一版由 {E(str(pol.get("model", "Gemini 4 Neon")))} 只改了文字：{done} 段改写，'
                f'{kept} 段没通过数字和名称核对、保留原文。标题、摘要句、表格、时间线、数字卡片、链接和引文都与原文逐字相同。</p>')
    return (f'<span class="ver" role="group" aria-label="版本"><a href="{slug}.html" data-v="orig"{on("orig")}>原文</a>'
            f'<a href="{slug}.neon.html" data-v="neon"{on("neon")}>Neon 润色</a></span>{note}{VER_JS}')


def report_page(meta, secs, path=None, variant=None):
    sd = dict(secs)
    srch = sources_section(path) if path else ""
    nav = []
    body = []
    title = str(meta.get("title", ""))
    head = f"""<header class="band top"><div class="wrap">
<a class="tab" href="../index.html">信息探索报告 · 截至 {E(str(meta.get('asof', '')))}</a>{switch(meta, variant)}
<h1>{E(title)}</h1>
{tiers(meta)}
<p class="tierkey">灰色虚框＝非定级或另记类收尾（不成立／空白／未证实／不定级／另记），不是禁用，也不是没加载完。</p>
<p class="lede">{EBL(meta.get('one_line', ''))}</p>
<p class="meta">信号日 {E(str(meta.get('signal_day', '未定')))} · 窗口 {E(str(meta.get('window', '')))} · 作者 {E(str(meta.get('author', '')))} · 复核 {E(str(meta.get('reviewer', '')))}</p>
{timeline(meta)}
<div class="key">{''.join(f'<div><strong>{EBL(k.get("big", ""))}</strong>{EBL(k.get("text", ""))}</div>' for k in meta.get('key_numbers') or [])}</div>
</div></header>"""
    if "判断路线" in sd:
        nav.append(("route", "判断路线"))
        right = ""
        if "原理" in sd:
            nav.append(("principle", "原理"))
            right = f"<div><h2 id=\"principle\">原理</h2>{md(sd['原理'])}</div>"
        body.append(f'<section class="band sec" id="route"><div class="wrap cols"><div><h2>判断路线</h2>{route(sd["判断路线"])}</div>{right}</div></section>')
    wide = [t for t in WIDE if t in sd]
    if wide:
        nav.append(("check", "核对"))
        body.append('<section class="band sec" id="check"><div class="wrap">' + "".join(f"<h2>{E(t)}</h2>{md(sd[t])}" for t in wide) + "</div></section>")
    l = [t for t in LEFT if t in sd]
    r = [t for t in RIGHT if t in sd]
    if l or r:
        nav.append(("read", "影响与规律"))
        body.append('<section class="band sec" id="read"><div class="wrap cols2"><div>' + "".join(f"<h2>{E(t)}</h2>{md(sd[t])}" for t in l) + "</div><div>" + "".join(f"<h2>{E(t)}</h2>{md(sd[t])}" for t in r) + "</div></div></section>")
    known = set(["判断路线", "原理"] + WIDE + LEFT + RIGHT + FOOT)
    other = [t for t, _ in secs if t not in known]
    for i, t in enumerate(other):
        sid = "data-scope" if t == "数据口径" else f"sec-{i + 1}"
        nav.append((sid, t))
        body.append(f'<section class="band sec" id="{sid}"><div class="wrap"><h2>{E(t)}</h2>{md(sd[t])}</div></section>')
    if srch:
        nav.append(("ledger", "来源台账"))
        body.append('<section class="band sec" id="ledger"><div class="wrap"><h2>来源台账</h2>'
                    '<p class="small">正文里每个原文链接后面的「台账」二字，跳到下表对应那一行，那里有逐字引句、打开日期和这条来源用来证明什么。</p>'
                    + srch + '</div></section>')
    f = [t for t in FOOT if t in sd]
    if f:
        nav.append(("notes", "来源与修订"))
        half = (len(f) + 1) // 2
        body.append('<footer class="band foot" id="notes"><div class="wrap cols2"><div>' + "".join(f"<h3>{E(t)}</h3>{md(sd[t])}" for t in f[:half]) + "</div><div>" + "".join(f"<h3>{E(t)}</h3>{md(sd[t])}" for t in f[half:]) + "</div></div></footer>")
    seen = set()
    navh = "".join(f'<a href="#{a}">{E(b)}</a>' for a, b in nav if not (b in seen or seen.add(b)))
    navh = '<a href="../index.html">← 全部报告</a>' + navh
    return page(title, "".join(body), str(meta.get("one_line", "")), pre=head + f'<nav class="scroll" aria-label="章节">{navh}</nav>')


def page(title, inner, desc, pre=""):
    return f"""<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&family=Noto+Serif+SC:wght@400;600;700&display=swap">
<meta name="claude:search" content="{E(SEARCH)}">
<meta name="description" content="{E(plain(desc))}">
<style>{CSS}</style></head><body>
<a class="skip" href="#main">跳到正文</a>
{pre}<main id="main" tabindex="-1">
{inner}
</main>
</body></html>"""


def index_switch(reports):
    n = sum(1 for m, _ in reports if m.get("_has_neon"))
    if not n:
        return ""
    return f"""<section class="band" style="padding-bottom:0"><div class="wrap"><span class="ver" role="group" aria-label="打开报告时默认看哪一版" style="margin-left:0"><a href="#" data-v="orig">看原文</a><a href="#" data-v="neon">看 Neon 润色版</a></span>
<p class="small">{n} 份有 Neon 润色版：只改文字，数字、日期、人名、链接和引文逐段核对过，没通过的段落保留原文。进了报告页，顶上也能随时切换。</p></div></section>
<script>(function(){{var K='se-ver';function apply(v){{document.querySelectorAll('a.card').forEach(function(a){{var b=a.getAttribute('href').replace(/\\.neon\\.html$/,'.html');a.setAttribute('href',v==='neon'&&a.dataset.neon?b.replace(/\\.html$/,'.neon.html'):b)}});document.querySelectorAll('.ver a').forEach(function(a){{if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}})}}var v='orig';try{{v=localStorage.getItem(K)||'orig'}}catch(e){{}}apply(v);document.querySelectorAll('.ver a').forEach(function(a){{a.addEventListener('click',function(ev){{ev.preventDefault();try{{localStorage.setItem(K,a.dataset.v)}}catch(e){{}}apply(a.dataset.v)}})}})}})();</script>"""


def index_page(reports):
    cards = []
    for meta, secs in reports:
        slug = meta["slug"]
        sig = meta.get("signal_day", "未定")
        cards.append(f"""<a class="card" href="r/{E(slug)}.html"{' data-neon="1"' if meta.get('_has_neon') else ''}><div><h3>{E(str(meta.get('title', '')))}</h3>{tiers(meta)}<p>{EBL(meta.get('one_line', ''), links=False)}</p></div>
<div class="small">截至 {E(str(meta.get('asof', '')))}<br>信号日 {E(str(sig))}<br>窗口 {E(str(meta.get('window', '')))}<br>作者 {E(str(meta.get('author', '')))} · 复核 {E(str(meta.get('reviewer', '')))}</div></a>""")
    steps = ["选题", "起点", "往回追", "数独立来源", "找共识", "讲原理", "写报告", "独立复核", "修订", "收尾学习"]
    flow = '<div class="flow">' + '<span class="arr">→</span>'.join(f'<span class="box">{s}</span>' for s in steps) + "</div>"
    inner = f"""<header class="band top"><div class="wrap">
<span class="tab">信息探索报告</span>
<h1>信号判断路线，一题一份</h1>
<p class="lede">每份报告只讲一个正在发生的变化，按判断的真实顺序写：先看到哪条材料，去核对了什么，哪一步升级或降级，最后为什么定这个层级。世界层、投资层分开定级，价格单独记。</p>
<p class="small">共 {len(reports)} 份。层级：线索（一条腿站稳或只有一家）/ 信号（三条腿都有证据，至少两个独立来源）/ 确认（第二家独立证实或已成公开事实）。灰色虚框 = 非定级或另记类收尾：不成立（这条腿拿不出被误读的原句）/ 空白（这件事确定还没有发生，比如零判例、零复现）/ 未证实 / 不定级 / 另记；它不是禁用，也不是没加载完。信号日 = 第二个独立方用自己的方法测出的那天。</p>
</div></header>
{index_switch(reports)}<section class="band"><div class="wrap"><h2 class="sr-only">全部报告</h2><div class="cards">{''.join(cards)}</div></div></section>
<section class="band sec"><div class="wrap cols"><div><h2>每一份是怎么做出来的</h2>{flow}
<p>每一步是一个 Skill，写的是原则和已知的坑，不是死流程。一份报告由一个模型写，另一个模型逐条打开链接复核，作者按复核意见修订。每轮结束把踩到的坑写进 LESSONS，再合并回 Skill，下一轮更少犯同样的错。</p></div>
<div class="panel small" style="color:var(--ink)"><b>判断规则</b><ul><li>每个数字、日期、引语都有能打开的原文链接。</li><li>二手转述回到一手；同一条新闻被转述十次只算一个来源。</li><li>原因和能力分开判断；推断标明「我的推断」。</li><li>截至日之后的事不能用来证明当时的判断。</li></ul></div></div></section>"""
    return page("信息探索报告", inner, "信号判断路线报告集")


def _check_flow(path, text):  # FLOWCOMMA
    import re as _re
    for i, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith("- {") and _re.search(r"(?<=\d),(?=\d)", line):
            for part in _re.findall(r"(?:big|text|label): (?!\")([^,}]*\d,\d[^,}]*)", line):
                print(f"  ! {path}:{i} 流式映射里有未加引号的英文逗号，会被截断：{part.strip()}")


def neon_variant(p):
    """reports/<slug>/report.neon.md，只有当 polish.json 记下的原文摘要等于现在的 report.md 时才用（原文改过就不显示旧润色）。"""
    import json
    n, rec = p.parent / "report.neon.md", p.parent / "polish.json"
    if not (n.exists() and rec.exists()):
        return None
    pol = json.loads(rec.read_text(encoding="utf-8"))
    if pol.get("source_sha") != hashlib.sha256(p.read_bytes()).hexdigest()[:16]:
        print(f"  ! {p.parent.name}: 润色版落后于原文，本次不显示")
        return None
    meta, secs = parse(n)
    return meta, secs, pol


def main():
    reports = []
    for p in sorted((ROOT / "reports").glob("*/report.md")):
        meta, secs = parse(p)
        meta.setdefault("slug", p.parent.name)
        reports.append((meta, secs, p))
    order = {"确认": 3, "信号": 2, "线索": 1}
    # 先按截至日倒序，再按最高层级稳定排序：同一档里新的在前
    reports.sort(key=lambda r: str(r[0].get("asof")), reverse=True)
    # 用 levels 的第一条（世界层）排，不用最高的那条：
    # 否则「论文内部结果：确认、世界层：线索」这种会被排到最前面，看起来像强结论
    reports.sort(key=lambda r: -LEVEL_ORDER[level_class(str((r[0].get("levels") or [{}])[0].get("level", "")))])
    (OUT / "r").mkdir(parents=True, exist_ok=True)
    for meta, secs, p in reports:
        neon = neon_variant(p)
        meta["_has_neon"] = bool(neon)
        (OUT / "r" / f"{meta['slug']}.html").write_text(report_page(meta, secs, p, "orig" if neon else None), encoding="utf-8")
        stale = OUT / "r" / f"{meta['slug']}.neon.html"
        if neon:
            nmeta, nsecs, pol = neon
            nmeta.setdefault("slug", meta["slug"])
            nmeta["_polish"] = pol
            stale.write_text(report_page(nmeta, nsecs, p, "neon"), encoding="utf-8")
        elif stale.exists():
            stale.unlink()
    print(f"neon variants: {sum(1 for m, _, _ in reports if m.get('_has_neon'))}")
    (OUT / "index.html").write_text(index_page([(m, s) for m, s, _ in reports]), encoding="utf-8")
    print(f"rendered {len(reports)} reports -> {OUT}")
    if UNMAPPED:
        print("WARNING levels 值未映射（按线索色显示）: " + "、".join(sorted(UNMAPPED)))


if __name__ == "__main__":
    main()
