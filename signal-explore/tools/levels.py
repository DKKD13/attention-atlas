#!/usr/bin/env python3
"""Scan every reports/<slug>/report.md front matter and print each report's levels plus the two counts
used in the core doc's count line:
  - 共识不成立: reports with a layer whose name contains 「共识」 and whose level starts with 「不成立」
  - 空白: reports with any layer whose level starts with 「空白」
Also lists reports that have no 共识 layer at all, so the denominator stays honest.
Usage: python3 tools/levels.py [root] [--verbose]
"""
import os, re, sys

def levels(path):
    s = open(path, encoding='utf-8').read()
    m = re.match(r'---\n(.*?)\n---', s, re.S)
    fm = m.group(1) if m else ''
    return re.findall(r'\{layer:\s*(.*?),\s*level:\s*(.*?)\}\s*$', fm, re.M)

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    root = args[0] if args else '.'
    verbose = '--verbose' in sys.argv
    rdir = os.path.join(root, 'reports')
    slugs = sorted(d for d in os.listdir(rdir) if os.path.isfile(os.path.join(rdir, d, 'report.md')))
    no_cons, cons_no, blank = [], [], []
    for slug in slugs:
        lv = levels(os.path.join(rdir, slug, 'report.md'))
        cons = [l for n, l in lv if '共识' in n]
        if not cons:
            no_cons.append(slug)
        elif any(l.strip().startswith('不成立') for l in cons):
            cons_no.append(slug)
        if any(l.strip().startswith('空白') for n, l in lv):
            blank.append(slug)
        if verbose:
            print(slug + ': ' + '；'.join(f'{n} {l}' for n, l in lv))
    print(f'报告 {len(slugs)} 份；共识腿不成立 {len(cons_no)} 份；用了空白层 {len(blank)} 份；没有共识层 {len(no_cons)} 份')
    if no_cons:
        print('没有共识层：' + '、'.join(no_cons))

if __name__ == '__main__':
    main()
