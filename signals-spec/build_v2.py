#!/usr/bin/env python3
"""按《信号页规范》排版的样稿构建：build_v2.py <信号目录>
目录里放 summary.json、body.md（从「## 主图」开始）、sources.md。输出 <目录>/<slug>.html。
"""
import json, re, html, sys, pathlib, math
import markdown
D = pathlib.Path(sys.argv[1]).resolve()
CSS = pathlib.Path(sys.argv[2]).read_text(encoding='utf8')
S = json.loads((D / 'summary.json').read_text(encoding='utf8'))
body = (D / 'body.md').read_text(encoding='utf8')
src_md = (D / 'sources.md').read_text(encoding='utf8')
esc = html.escape
refs = {}
def norm(u): return u.rstrip('/').replace('http://', 'https://')
for l in src_md.split('\n'):
    if l.startswith('|') and not l.startswith('|---'):
        for u in re.findall(r'\]\((https?://[^)\s]+)\)', l):
            refs.setdefault(norm(u), len(refs) + 1)
def sup(u):
    n = refs.get(norm(u))
    return '<sup class="ref"><a href="#s%d" aria-label="来源 %d">%d</a></sup>' % (n, n, n) if n else ''
def md(s):
    h = markdown.markdown(s, extensions=['tables'])
    h = re.sub(r'\+\+(.+?)\+\+', r'<u>\1</u>', h, flags=re.S)
    h = re.sub(r'<a href="([^"]+)">(.*?)</a>', lambda m: '<a href="%s" target="_blank" rel="noopener">%s</a>%s' % (m.group(1), m.group(2), sup(html.unescape(m.group(1)))), h)
    h = re.sub(r'<a href="[^"]+" target="_blank" rel="noopener">·</a>(<sup.*?</sup>)', r'\1', h)
    h = re.sub(r'<p>— ', '<p class="by">', h)
    h = re.sub(r'<blockquote>\s*<p>「', '<blockquote class="q"><p class="orig">「', h)
    h = re.sub(r'<p>图注：', '<p class="cap">', h)
    h = re.sub(r'<p>表题：', '<p class="tt">', h)
    return h.replace('<table>', '<div class="tw"><table>').replace('</table>', '</table></div>')
def bars_html(block):
    rows, cap, log, title, sub, srcl = [], '', False, '', '', ''
    for l in block.strip().split('\n'):
        if not l.strip(): continue
        if l.startswith('#'): log = 'log' in l; continue
        if l.startswith('cap:'): cap = l[4:].strip(); continue
        if l[:6] in ('title:',): title = l[6:].strip(); continue
        if l[:4] == 'sub:': sub = l[4:].strip(); continue
        if l[:4] == 'src:': srcl = l[4:].strip(); continue
        p = [x.strip() for x in l.split('|')]
        rows.append((p[0], float(p[1]), p[2] if len(p) > 2 and p[2] else p[1], len(p) > 3 and p[3] == 'h'))
    mx = max(r[1] for r in rows); mn = min(r[1] for r in rows if r[1] > 0)
    out = []
    for name, v, disp, hl in rows:
        w = 4 + 96 * (math.log10(v) - math.log10(mn)) / (math.log10(mx) - math.log10(mn)) if log else 100 * v / mx
        out.append('<div><span>%s</span><span class="b%s" style="width:%.1f%%"></span><span>%s</span></div>' % (esc(name), ' h' if hl else '', max(w, 1), esc(disp)))
    return '<figure class="fig">%s%s<div class="bars">%s</div>%s%s</figure>' % ('<p class="ft">%s</p>' % esc(title) if title else '', '<p class="fs">%s</p>' % esc(sub) if sub else '', ''.join(out), '<p class="cap">%s</p>' % esc(cap) if cap else '', '<p class="cap">来源：%s</p>' % esc(srcl) if srcl else '')
def render(text):
    parts = re.split(r'```bars\n(.*?)```', text, flags=re.S)
    return '\n'.join(bars_html(p) if i % 2 else md(p) for i, p in enumerate(parts) if p.strip())
secs, order = {}, []
for chunk in re.split(r'^## ', body, flags=re.M)[1:]:
    name, b = chunk.split('\n', 1); secs[name.strip()] = b; order.append(name.strip())
def route(b):
    out = []
    for it in re.split(r'^### ', b, flags=re.M)[1:]:
        hl, t = it.split('\n', 1); m = re.match(r'(\d+)\.\s*(.*)', hl)
        out.append('<li><h3 class="stp"><span class="mv">%s</span>%s</h3>%s</li>' % (m.group(1), esc(m.group(2)), render(t)))
    return '<ol class="route">%s</ol>' % '\n'.join(out)
verdict = ''.join('<li><strong>%s。</strong>%s</li>' % (esc(t['label']), esc(t.get('basis', ''))) for t in S['tiers'])
tl = []
for t in S['timeline']:
    extra = {'start': '（最早能看到的一天）', 'sig': '（信号日）'}.get(t['kind'], '')
    link = ' <a href="%s" target="_blank" rel="noopener">原文</a>%s' % (esc(t['url']), sup(t['url'])) if t.get('url') else ''
    tl.append('<li class="%s"><span class="d">%s</span><span class="t">%s%s%s</span></li>' % (t['kind'], t['date'][5:], esc(t['label']), extra, link))
FOLD = ['数字核对表', '独立来源', '数据口径']
main, toc, n = [], [('verdict', '结论'), ('timeline', '时间线')], 0
for name in order:
    if name in FOLD or name == '主图': continue
    n += 1; i = 'm%d' % n
    short = name.split('：')[0]
    body_h = route(secs[name]) if name == '推导过程' else render(secs[name])
    if name == '原理':
        body_h = re.sub(r'<h3>(.*?)</h3>\s*<p><strong>(.*?)[。.]?</strong></p>', r'<h3>\2</h3>', body_h, flags=re.S)
    body_h = re.sub(r'<h3>(\d\d-\d\d|\d+ 月初)\u3000', r'<h3 class="ev"><span class="d">\1</span>', body_h)
    if name.startswith('材料'): body_h = body_h.replace('<table>', '<table class="mat">', 1)
    main.append('<h2 id="%s">%s</h2>%s' % (i, esc(name), body_h))
    toc.append((i, short))
folds = ''.join('<details><summary>%s</summary><div class="body">%s</div></details>' % (esc(x), render(secs[x])) for x in FOLD if x in secs)
def ledger():
    h = markdown.markdown(src_md.split('\n', 1)[1], extensions=['tables']); seen = set()
    def row(m):
        r = m.group(0)
        for u in re.findall(r'<a href="([^"]+)"', r):
            k = refs.get(norm(html.unescape(u)))
            if k and k not in seen:
                seen.add(k); r = r.replace('<tr>', '<tr id="s%d">' % k, 1).replace('<td>', '<td><span class="small">%d</span> ' % k, 1); break
        return r
    h = re.sub(r'<tr>.*?</tr>', row, h, flags=re.S)
    h = re.sub(r'<a href="([^"]+)">', r'<a href="\1" target="_blank" rel="noopener">', h)
    return h.replace('<h2>', '<h3>').replace('</h2>', '</h3>').replace('<table>', '<div class="tw"><table>').replace('</table>', '</table></div>')
start = next((t['date'] for t in S['timeline'] if t['kind'] == 'start'), S['timeline'][0]['date'])
kv = [('信号日', S['signal_date']), ('最早可见', start), ('截至', S['as_of'])]
footline = '<p class="small" style="margin-top:24px">来源 %d 条打开过 · 复核 %s</p>' % (len(refs), esc(S['reviewer']))
P = S.get('principle')
pr = '<h2>一句话原理</h2><p style="margin:0 0 28px">%s</p>' % esc(P['one_line']) if P else ''
page = ('<!DOCTYPE html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>%s</title><style>\n%s\nfigure.fig{margin:8px 0 20px}p.tt{font-size:16px;font-weight:600;margin:20px 0 6px}.fig .ft{font-size:16px;font-weight:600;margin:0 0 2px;color:var(--ink)}.fig .fs{font-size:13px;color:var(--graphite);margin:0 0 14px}ul.keys{padding-left:20px;margin:0 0 8px}ul.keys li{margin:0 0 10px;font-size:15px}u{text-decoration:underline;text-decoration-color:var(--mark);text-decoration-thickness:2px;text-underline-offset:5px}u a{text-decoration:none}a{color:var(--brand)}ol.concl{list-style:none;counter-reset:c;padding:0;margin:0;border-top:1px solid var(--rule)}ol.concl li{counter-increment:c;position:relative;padding:12px 0 12px 32px;margin:0;border-bottom:1px solid var(--rule)}ol.concl li::before{content:counter(c);position:absolute;left:0;top:12px;font-size:16px;color:var(--graphite);font-variant-numeric:tabular-nums}ol.concl p.c{font-size:16px;font-weight:600;margin:0 0 2px}ol.concl p.basis{font-size:15px;color:var(--soft);margin:0}p.q{font-size:13px;color:var(--graphite);margin:28px 0 2px}h3.a{margin:0 0 10px}h3.ev{margin-top:32px;padding-top:20px;border-top:1px solid var(--rule)}h3.ev .d{display:block;font-size:13px;font-weight:400;color:var(--graphite);font-variant-numeric:tabular-nums;margin-bottom:2px}table .orig{color:var(--ink)}table .by{font-size:13px;color:var(--graphite)}table.mat{table-layout:fixed}table.mat td{padding:14px 16px 14px 0}table.mat th:nth-child(1){width:5.5em}table.mat td:nth-child(1){white-space:nowrap;color:var(--graphite);font-size:13px}table.mat th:nth-child(2){width:31%%}table.mat th:nth-child(3){width:31%%;padding-left:16px}table.mat td:nth-child(3){color:var(--soft);border-left:2px solid var(--brand);padding-left:14px}@media(max-width:700px){table.mat{min-width:0}table.mat thead{display:none}table.mat,table.mat tbody,table.mat tr,table.mat td{display:block;width:auto!important}table.mat td{border-bottom:0;padding:4px 0}table.mat td:nth-child(3){padding-left:14px;margin:6px 0}table.mat tr{border-bottom:1px solid var(--rule);padding:12px 0}}blockquote.q{background:none;border-left:2px solid var(--brand);padding:4px 16px;margin:12px 0 16px}blockquote.q p{margin:0 0 4px;color:var(--soft)}blockquote.q p.orig{color:var(--ink)}blockquote.q p.by{font-size:13px;color:var(--graphite);margin:0}sup.ref{margin-left:1px}sup.ref+sup.ref{margin-left:4px}.tw td:first-child{min-width:4.5em}</style></head>'
        '<body><div class="page"><main><p class="eyebrow">%s</p><h1>%s</h1><p class="lede">%s</p>'
        '<h2 id="verdict" style="margin-top:8px">要点</h2><ul class="keys">%s</ul><h2 id="change">变了多少</h2>%s'
        '<h2 id="timeline">时间线</h2><ul class="tl">%s</ul>%s%s<details id="ledger"><summary>来源台账</summary><div class="body">%s</div></details>%s</main>'
        '<aside class="rail"><div class="in"><h2>基本信息</h2><dl class="kv">%s</dl><h2>本页</h2><ul class="toc">%s</ul></div></aside></div>'
        '<script>function go(){if(!location.hash)return;var e=document.querySelector(location.hash);if(!e)return;var d=e.closest("details");if(d&&!d.open){d.open=true;e.scrollIntoView({block:"center"})}}go();addEventListener("hashchange",go)</script></body></html>\n'
        % (esc(S['title']), CSS, esc(S.get('eyebrow', '信号')), esc(S['title']), esc(S['lede']), verdict, render(secs.get('主图', '')), ''.join(tl), ''.join(main), folds, ledger(), footline,
           ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (a, esc(str(b))) for a, b in kv),
           ''.join('<li><a href="#%s">%s</a></li>' % (a, esc(b)) for a, b in toc)))
(D / (S['slug'] + '.html')).write_text(page, encoding='utf8')
miss = sorted({u for u in re.findall(r'\]\((https?://[^)\s]+)\)', body) if norm(u) not in refs})
print('ok', len(refs), miss)
