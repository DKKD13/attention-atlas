#!/usr/bin/env python3
"""对全部报告做一次规则自检。只报告问题，不改文件。
检查项来自 skills 里几条反复踩中的规则。"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REP = os.path.join(ROOT, "reports")

def body(path):
    t = open(path, encoding="utf-8").read()
    return t

def check(slug, t):
    out = []
    if "复查日" not in t and "复查点" not in t:
        out.append("升级条件没有复查日：到期无法验收")
    if "到期" not in t:
        out.append("没有写「到期没发生怎么办」")
    # 共识腿：断言没人讲，但没有给出被误读的原句
    for m in re.finditer(r"[^\n]*(没人讲|没有人讲|很少讲|没人按|都没把|没人拆|市场没有区分)[^\n]*", t):
        line = m.group(0)
        if any(k in line for k in ("初稿", "不成立", "尚未证实", "没有核到", "降为线索", "不能说", "反例", "渠道差异")):
            continue
        out.append("共识腿疑似无原句支撑：" + line.strip()[:40])
    # 表格列数不齐
    for tb in re.findall(r"(?:^\|.*\n)+", t, re.M):
        rows = [r for r in tb.strip().split("\n") if r.startswith("|")]
        if len(rows) < 3:
            continue
        ncol = [r.count("|") for r in rows]
        if len(set(ncol)) > 1:
            out.append("表格列数不齐：%s" % rows[0][:40])
    return out

bad = 0
for slug in sorted(os.listdir(REP)):
    p = os.path.join(REP, slug, "report.md")
    if not os.path.exists(p):
        continue
    probs = check(slug, body(p))
    if probs:
        bad += 1
        print("## " + slug)
        seen = set()
        for x in probs:
            if x in seen:
                continue
            seen.add(x)
            print("   - " + x)
print("\n%d / %d 份有待看的地方" % (bad, len(os.listdir(REP))))

missing = [d for d in sorted(os.listdir(REP))
           if os.path.isdir(os.path.join(REP, d))
           and not os.path.exists(os.path.join(REP, d, "sources.md"))]
if missing:
    print("%d / %d 份缺 sources.md（GOAL 要求每份报告都有）：%s"
          % (len(missing), len(os.listdir(REP)), ", ".join(missing)))
