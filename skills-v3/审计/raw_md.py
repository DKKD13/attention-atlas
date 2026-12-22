"""Markdown link syntax that survived into a rendered signal page. Used by checkid.v2.2.py.

checkid.v2.1 looked for one form only, the inline link  [text](url).  Reference links were missed, and 23 of them
reached pages as literal text such as  [搜索论文解读][unread1].  All forms are listed here in one place:

  inline       [text](url)            unchanged from v2.1
  reference    [text][label]          label may be empty: [text][]
  definition   [label]: https://...   a reference definition printed as a line of text

A reference match is skipped when the first bracket directly follows a letter, digit, _ , ] or ) because that is
array indexing in code or maths (a[i][j], x[0][1]), not a link. Anything else is reported; a person can look.
"""
import re

INLINE = re.compile(r"\[[^\]\n]+\]\([^)\n]+\)")
REFERENCE = re.compile(r"(?<![A-Za-z0-9_\])])\[[^\]\n]+\]\[[^\]\n]*\]")
DEFINITION = re.compile(r"(?m)^\s*\[[^\]\n]+\]:\s*https?://\S+")


def find_raw_md(text):
    """Return every leftover in order of appearance, as strings."""
    hits = [(m.start(), m.group(0)) for rx in (INLINE, REFERENCE, DEFINITION) for m in rx.finditer(text)]
    return [s for _, s in sorted(hits)]
