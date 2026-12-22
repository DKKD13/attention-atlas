# python3 raw_md_test.py     exits 1 on any failure
import re, sys
from raw_md import find_raw_md
OLD = re.compile(r"\[[^\]\n]+\]\([^)\n]+\)")
CASES = [
    # (text, number of leftovers the new rule must report, note)
    ("见[原文](https://example.org/a)。", 1, "行内链接，v2.1 已经能查到"),
    ("[搜索论文解读][unread1]", 1, "参考式，实测漏到页面上的写法"),
    ("先看[搜索论文解读][unread9]，再看[这篇][unread85]和[那篇][unread88]。", 3, ""),
    ("跳过的有[一][skip0]、[二][skip8]。", 2, ""),
    ("单字母标记：[论文][f]。", 1, ""),
    ("空标记：[论文][]。", 1, ""),
    ("[unread1]: https://example.org/x", 1, "定义行印在了页面上"),
    ("正文。\n  [skip3]: http://example.org/y\n下一段。", 1, "缩进的定义行"),
    ("[原文](https://a.b/c) 和 [另一篇][unread2]", 2, "两种写法同时出现"),
    # must not be reported
    ("普通的一句话，没有任何方括号。", 0, ""),
    ("带角标的句子[·]。", 0, "只有一个方括号"),
    ("数组下标 a[i][j] 和 x[0][1] 不是链接。", 0, "代码或数学里的下标"),
    ("函数 f(x)[0][1] 的返回值。", 0, ""),
    ("[注] 这是说明文字。", 0, "单个方括号后面跟空格"),
    ("范围是 [0, 1) 和 (0, 1]。", 0, "区间"),
    ("标记 [unread1] 单独出现但没有成对。", 0, "单个标记不成链接；属于别的检查"),
]
fail = old_missed = 0
for text, want, note in CASES:
    got = find_raw_md(text)
    ok = len(got) == want
    old = len(OLD.findall(text))
    if (old > 0) != (want > 0):
        old_missed += 1
    fail += not ok
    print("PASS" if ok else "FAIL", f"new={len(got)} want={want} old={old}", repr(text), note, got if not ok else "")
print(f"\n{len(CASES) - fail}/{len(CASES)} pass; old pattern verdict wrong on {old_missed}")
sys.exit(1 if fail else 0)
