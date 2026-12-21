#!/usr/bin/env python3
"""把 body.md 里「材料」一节的按日期条目转成四列表格：mat_table.py <in.md> <out.md>"""
import re, sys
s = open(sys.argv[1], encoding='utf8').read()
a = s.index('## 材料'); b = s.index('## 推导过程')
sec = s[a:b]
head, *items = re.split(r'^### ', sec, flags=re.M)
rows, tail = [], ''
for it in items:
    title, body = it.split('\n', 1)
    if '\u3000' not in title:
        tail = '### ' + it; continue
    date, name = title.split('\u3000', 1)
    blocks = [x.strip() for x in re.split(r'\n\s*\n', body) if x.strip()]
    did, quotes, means, cur = [], [], [], None
    i = 0
    while i < len(blocks):
        x = blocks[i]
        if x.startswith('>'):
            q = [x]
            while i + 1 < len(blocks) and blocks[i + 1].startswith('>'):
                i += 1; q.append(blocks[i])
            lines = [re.sub(r'^>\s?', '', l).strip() for l in '\n'.join(q).split('\n')]
            lines = [l for l in lines if l]
            out = []
            for l in lines:
                if l.startswith('— '): out.append('<span class="by">%s</span>' % l[2:])
                elif l.startswith('「'): out.append('<span class="orig">%s</span>' % l)
                else: out.append(l)
            quotes.append('<br>'.join(out))
        elif x.endswith('：'):
            pass
        elif not quotes: did.append(x)
        else: means.append(x)
        i += 1
    if not quotes and len(did) > 1: means = [did.pop()]
    cell = lambda xs: '<br><br>'.join(xs).replace('|', '\\|').replace('\n', ' ')
    rows.append('| %s | **%s**<br>%s | %s | %s |' % (date, name, cell(did), cell(quotes) or '原文没有读到', cell(means)))
table = '| 日期 | 谁做了什么 | 原文怎么写 | 这说明什么 |\n|---|---|---|---|\n' + '\n'.join(rows) + '\n\n'
open(sys.argv[2], 'w', encoding='utf8').write(s[:a] + head + table + tail.replace('### 把这几条放在一起看\n', '### 把这几条放在一起看\n') + s[b:])
