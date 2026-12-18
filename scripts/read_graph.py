#!/usr/bin/env python3
"""Read the research agent's graph (markdown pages) into one JSON for Atlas.

Input: the agent page's data/index.json (keys graph_final, graph_label), or a
folder that holds the graph's markdown files. The pages are written by the
agent, so parsing is lenient: a missing field stays empty, an odd line is kept
as raw text, and nothing is guessed beyond the words the agent wrote.

    python3 scripts/read_graph.py <index.json | graph folder> [--out web/data/graph.js]

Field names follow docs/FIELDS.md (v1, tentative).
"""
import argparse
import json
import os
import re
import sys

PEOPLE_FIELDS = ["角色", "为什么算研究者、从什么时候起", "实际在哪里发表", "可靠性备注"]
OBJECT_FIELDS = ["工程上是什么", "上位 / 相关对象", "圈内状态", "外部世界", "涉及机构", "立场分布",
                 "值得盯的参数", "证据限制"]
ROLES = ["做的人", "拆的人", "官方表态"]
DEPTHS = ["顺口一提", "给出看法", "亲自测过", "正在做", "发了论文或代码"]
STANCES = ["支持", "质疑", "否定", "探索", "告知", "跑题"]
STATES = ["刚出现", "扩散中", "已成默认", "退潮"]
OUTSIDE = ["未见", "刚开始", "已广泛"]

DATE = re.compile(r"(\d{4}-\d{2}-\d{2}|\d{4}-\d{2}|\d{4})")
LINK = re.compile(r"\[([^\]]+)\]\(([^)\s]+)\)")
CODE_ID = re.compile(r"`((?:x|bsky|arxiv|gh|blog|hf|lab|rel|a|t|h):[^`\s]+)`")
SEP = re.compile(r"\s*·\s*")
TITLE_ONLY = re.compile(r"仅标题|仅题名|题名级|只有题名|仅出现题名|正文为\s*0|正文为空")
# "标签：值", "**标签**：值" and "**标签：**值" (the colon inside the bold); a bold value after the label is kept
LABEL = re.compile(r"^(\*\*)?([^:：*]{1,24}?)(\*\*)?\s*[:：]\s*(?(1)(?(3)|\*\*))\s*(.*)$")
# the label inside the bold headline: "**圈内状态：精确组合刚出现、单团队。**当前档案只见…" (value keeps the headline bold)
LABEL_IN_BOLD = re.compile(r"^\*\*([^:：*]{1,24}?)[:：]\s*(?!\*\*)(.+?)\*\*(.*)$")


def plain(text):
    """Drop markdown emphasis and links, keep the words."""
    text = LINK.sub(r"\1", text)
    return re.sub(r"\*\*|__|`", "", text).strip()


def lead(text):
    """The agent's own headline for a field: its first bold run, else its first sentence."""
    m = re.match(r"\s*\*\*(.+?)\*\*", text or "")
    if m:
        return plain(m.group(1))
    return plain(re.split(r"(?<=[。；;])", text or "", maxsplit=1)[0])[:80]


def verdict(text):
    """A field's first sentence up to 。, keeping its ；-joined clauses, so a split verdict stays whole."""
    m = re.match(r"\s*\*\*(.+?)\*\*", text or "")
    if m:
        return plain(m.group(1))
    return plain(re.split(r"(?<=。)", text or "", maxsplit=1)[0])[:160]


def level_of(headline, words):
    """One of the agent's fixed words, only when the headline's first clause names exactly one
    and the rest of the headline names no other (a split verdict is left to the original text)."""
    clause = re.split(r"[；;，,。（(]", headline, maxsplit=1)[0]
    hits = first_of(words, clause)
    if len(hits) != 1 or set(first_of(words, headline)) - {hits[0]}:
        return None
    return hits[0]


def links(text):
    return [{"text": t, "url": u} for t, u in LINK.findall(text)]


def ids(text):
    found = [t for t, _ in LINK.findall(text) if re.match(r"^(x|bsky|arxiv|gh|blog|hf|lab|rel|a|t|h):", t)]
    return found + [i for i in CODE_ID.findall(text) if i not in found]


def first_of(words, text):
    """The agent's own word from a fixed list, in the order it wrote them."""
    hits = sorted((text.find(w), w) for w in words if w in text)
    return [w for _, w in hits]


def depth_of(text):
    """Map the agent's depth wording onto its five levels; None if it does not say."""
    t = plain(text)
    exact = first_of(DEPTHS, t)
    if exact:
        return exact[-1] if "发了论文或代码" in exact else exact[0]
    for level, words in (("发了论文或代码", ("发表", "论文", "代码", "开源", "发布")),
                         ("正在做", ("正在做", "在做", "在建")),
                         ("亲自测过", ("测过", "实测", "复测", "亲自测")),
                         ("给出看法", ("看法", "观点", "评论", "判断", "认真阅读")),
                         ("顺口一提", ("一提", "提及", "顺带"))):
        if any(w in t for w in words):
            return level
    return None


def split_page(md):
    """Return (title, top bullets before the first ##, {section: body})."""
    lines = md.splitlines()
    title = ""
    head, sections, current = [], {}, None
    for line in lines:
        if not title and line.startswith("# "):
            title = line[2:].strip()
            continue
        m = re.match(r"^##\s+(.+?)\s*$", line)
        if m:
            current = m.group(1)
            sections[current] = []
            continue
        (sections[current] if current else head).append(line)
    return title, "\n".join(head), {k: "\n".join(v) for k, v in sections.items()}


def bullets(body):
    """Top-level bullets with their indented continuation lines."""
    out = []
    for line in body.splitlines():
        if re.match(r"^[-*]\s+", line):
            out.append({"text": re.sub(r"^[-*]\s+", "", line), "more": []})
        elif out and line.strip() and (line.startswith(" ") or line.startswith("\t")):
            out[-1]["more"].append(re.sub(r"^\s*[-*]\s+", "", line).strip())
    return out


def fields(head, names):
    """Labelled bullets ('- 标签: 值', '- **标签**：值', '- **标签：**值', '- **标签：值的头一句。**余下'), lenient about bold and colons.
    A label that only starts with a wanted name ('当前／为什么在看' for '当前') counts when nothing matched exactly."""
    found = {}
    for b in bullets(head):
        m = LABEL.match(b["text"])
        if m:
            label, first = m.group(2), m.group(4)
        else:
            m = LABEL_IN_BOLD.match(b["text"])
            if not m:
                continue
            label, first = m.group(1), "**%s**%s" % (m.group(2), m.group(3))
        label = re.sub(r"\s*/\s*", " / ", label.strip())
        value = "\n".join([first] + b["more"]).strip()
        if label in names:
            found[label] = value
        else:
            near = next((n for n in names if label.startswith(n)), None)
            if near:
                found.setdefault(near, value)
    return found


def section(sections, name):
    for key, body in sections.items():
        if key.startswith(name):
            return body
    return ""


def timeline_body(sections):
    """The object's timeline: the first section whose heading names 时间线 ('时间线', '概念与工程时间线')."""
    return next((body for key, body in sections.items() if "时间线" in key), "")


def dated(b):
    t = b["text"]
    m = DATE.search(plain(t)[:24])
    return {"date": m.group(1) if m else None, "text": plain(t), "links": links(t), "ids": ids(t),
            "more": [plain(x) for x in b["more"]]}


def parse_attention(b):
    parts = SEP.split(b["text"])
    obj = plain(parts[0])
    note = ""
    if "：" in obj:
        obj, note = obj.split("：", 1)
    item = {"object": obj.strip(), "note": note.strip(), "depth_raw": "", "depth": None,
            "stance_raw": "", "stances": [], "first_seen": None, "links": links(b["text"]),
            "more": [plain(x) for x in b["more"]]}
    detail = []
    for p in parts[1:]:
        q = plain(p)
        if q.startswith("深度"):
            item["depth_raw"] = q.split("：", 1)[-1].split(":", 1)[-1].strip()
        elif q.startswith("立场"):
            item["stance_raw"] = q.split("：", 1)[-1].split(":", 1)[-1].strip()
        elif DATE.search(q) and (re.search(r"首次|最早|早期", q) or re.fullmatch(r"[\d\-/ ]+", q)):
            item["first_seen"] = DATE.search(q).group(1)
        elif not item["depth_raw"] and depth_of(q):
            item["depth_raw"] = q
        elif not item["stance_raw"] and first_of(STANCES, q) and len(q) < 80:
            item["stance_raw"] = q
        elif q:
            detail.append(q)
    if detail and not item["note"]:
        item["note"] = " · ".join(detail)
    item["depth"] = depth_of(item["depth_raw"]) if item["depth_raw"] else None
    item["stances"] = first_of(STANCES, item["stance_raw"])
    return item


def parse_person(pid, md):
    title, head, sections = split_page(md)
    m = re.match(r"^(.*?)[（(]([^）)]+)[）)]\s*$", title)
    inside = m.group(2).strip() if m else ""
    pieces = re.split(r"[；;，,]", inside, maxsplit=1)
    handle, rest = pieces[0], pieces[1] if len(pieces) > 1 else ""
    f = fields(head, PEOPLE_FIELDS)
    return {
        "id": pid, "name": (m.group(1) if m else title).strip(), "handle": handle.strip(),
        "aka": re.findall(r"[A-Z][a-z]+(?: [A-Z][a-z]+)+", rest or ""),
        "fields": f, "roles": first_of(ROLES, f.get("角色", "")),
        "attention": [parse_attention(b) for b in bullets(section(sections, "现在在关注"))],
        "reacting": [dated(b) for b in bullets(section(sections, "在评价"))],
        "fading": [dated(b) for b in bullets(section(sections, "淡出"))],
        "history": [dated(b) for b in bullets(section(sections, "历史"))],
    }


def labelled(text, name):
    m = re.search(name + r"\s*[:：]\s*([^；;。·]+)", text)
    return m.group(1).strip() if m else ""


# The agent's own depth wording in a timeline part, mapped onto its five levels (only sizes the map's points;
# pages show the agent's words). Exact level names first, then these phrasings, in this order.
DEPTH_RULES = [
    ("发了论文或代码", r"发了论文|发表论文|发论文|(发布|公开|开源|放出)[^，,。；;]{0,8}(论文|代码|原型|配方|模型|权重|数据集)"),
    ("正在做", r"正在做|在做|在建|在训"),
    ("亲自测过", r"亲自测|实测|复测|测过|一手(系统)?实验"),
    ("给出看法", r"给出看法|看法|观点|评论|点评|技术立场"),
    ("顺口一提", r"顺口|一提|提及|顺带"),
]


def depth_word(q):
    if re.search(r"不作判断|仅标题|题名", q):
        return None
    exact = first_of(DEPTHS, q)
    if exact:
        return exact[0]
    return next((level for level, rx in DEPTH_RULES if re.search(rx, q)), None)


def parse_timeline(b):
    parts = SEP.split(b["text"])
    lead = plain(parts[0])
    d = DATE.search(lead)
    who = plain(parts[1]) if len(parts) > 2 else ""
    if d and lead.replace(d.group(1), "").strip(" ·/0123456789"):
        rest = lead[d.end():].strip(" ·/0123456789")
        who = who or rest
    tail = [plain(p) for p in parts[2:]] if len(parts) > 2 else [plain(p) for p in parts[1:]]
    text = " · ".join(t for t in tail if t)
    title_only = bool(TITLE_ONLY.search(text) or (TITLE_ONLY.search(who) and not re.search(r"拆解|\+", who)))
    depth_raw, stance_raw = labelled(text, "深度"), labelled(text, "立场")
    for q in tail[1:]:  # template: what · depth · stance · link
        q = re.sub(r"[（(][^）)]*[）)]", "", q).strip(" 。.；;")
        if not q or len(q) > 40:
            continue
        if not depth_raw and depth_word(q):
            depth_raw = q
        elif not stance_raw and re.match("|".join(STANCES), q):
            stance_raw = q
    depth = depth_word(depth_raw) if depth_raw else None
    return {"date": d.group(1) if d else None, "who": who, "text": text,
            "depth": depth, "depth_raw": depth_raw, "stances": first_of(STANCES, stance_raw),
            "stance_raw": stance_raw, "title_only": title_only,
            "links": links(b["text"]), "ids": ids(b["text"]), "more": [plain(x) for x in b["more"]]}


def parse_object(slug, md):
    title, head, sections = split_page(md)
    f = fields(head, OBJECT_FIELDS)
    state = f.get("圈内状态", "")
    outside = f.get("外部世界", "")
    related = sorted({u[:-3] for _, u in LINK.findall(f.get("上位 / 相关对象", "") + head)
                      if u.endswith(".md") and "/" not in u and u[:-3] != slug})
    extra = {k: v.strip() for k, v in sections.items() if "时间线" not in k}
    return {
        "id": slug, "title": title, "fields": f,
        "state": level_of(verdict(state), STATES), "outside": level_of(verdict(outside), OUTSIDE),
        "state_text": verdict(state), "outside_text": verdict(outside),
        "related": related,
        "timeline": [parse_timeline(b) for b in bullets(timeline_body(sections))],
        "sections": extra,
    }


SIGNAL_FIELDS = ["是什么", "为什么值得看", "证据", "全局位置", "把握", "什么情况说明我错了", "接下来盯什么", "粗略旁证",
                 "复核结论"]


def parse_signal(stem, md):
    title, head, sections = split_page(md)
    f = {}
    for b in bullets(head):
        m = LABEL.match(b["text"])
        if m:
            label = re.sub(r"[（(].*$", "", m.group(2)).strip()
            if label in SIGNAL_FIELDS:
                f[label] = "\n".join([m.group(4)] + ["- " + x for x in b["more"]]).strip()
    d = DATE.search(stem) or DATE.search(title)
    return {"id": stem, "date": d.group(1) if d else None, "title": re.sub(r"^标题[:：]\s*", "", title),
            "fields": f, "confidence": (first_of(["高", "中", "低"], plain(f.get("把握", ""))[:4]) or [None])[0],
            "objects": sorted({os.path.basename(u)[:-3] for _, u in LINK.findall(md) if u.endswith(".md") and "objects/" in u}),
            "ids": ids(f.get("证据", "")), "raw": md}


# a whole ## section that is one active item: "## 新增活跃观察 #40：EXPO2（中优先，2026-12-27）", from 12-07 also
# "## 唯一新增活跃 #41：Dex-DAgger（中优先，2026-12-28）" (a range, "#35–#37", is a group)
SOLO = re.compile(r"^(?:唯一)?新增活跃(?:观察)?\s*#(\d+)[：:]\s*(.+?)\s*(?:（[^（）]*）)?$")
ITEM_FIELDS = ["加入", "当前", "本日更新", "还差", "下一触发"]


def parse_watchlist(md):
    """### items under ## priority groups, plus each group's own text (tables, bullets) and the intro.
    Deeper headings (####) stay inside the item or group they belong to."""
    items, groups, intro, solo = [], [], "", None
    for block in re.split(r"(?m)^(?=#{2,3}\s)", md):
        lines = block.strip().splitlines()
        m = re.match(r"^(#{2,3})\s+(.+)$", lines[0]) if lines else None
        if not m:
            intro = "\n".join(l for l in lines if not l.startswith("# ")).strip()
            continue
        body = "\n".join(lines[1:]).strip()
        num = re.match(r"^(\d+|[A-Z])\.\s", m.group(2))  # 1. 2. … = active items; A. B. … = the agent's reading queue
        if m.group(1) == "##":
            groups.append({"title": m.group(2).strip(), "body": body, "items": 0})
            s = SOLO.match(m.group(2).strip())
            solo = {"title": s.group(2), "num": s.group(1), "group": groups[-1]["title"], "fields": {}, "objects": [],
                    "raw": body, "solo": True} if s else None
            if not solo:
                continue
            groups[-1].update(body="", items=1)  # the section's text is the item's, not the group's
            items.append(solo)
        elif solo and not num:
            solo["raw"] = "%s\n\n### %s\n\n%s" % (solo["raw"], m.group(2).strip(), body)  # its own sub-headings
        else:
            solo = None
            if groups:
                groups[-1]["items"] += 1
            items.append({"title": re.sub(r"^\d+\.\s*", "", m.group(2)).strip(), "num": num.group(1) if num else "",
                          "group": groups[-1]["title"] if groups else "", "fields": {}, "objects": [], "raw": body})
        it = items[-1]
        it["raw"] = it["raw"].strip()
        it["fields"] = fields(it["raw"], ITEM_FIELDS)
        it["objects"] = sorted({os.path.basename(u)[:-3] for _, u in LINK.findall(it["raw"]) if "objects/" in u and u.endswith(".md")})
    return items, groups, intro


def table_rows(body):
    """Cells of the markdown pipe table in body, header and rule rows dropped."""
    rows = [l.strip() for l in body.splitlines() if l.strip().startswith("|")]
    return [[c.strip() for c in r.strip("|").split("|")] for r in rows[2:]]


def parse_index(md):
    """The agent's own short name and one-line baseline for each person and object (index.md tables)."""
    _, _, sections = split_page(md)
    out = {"people": {}, "objects": {}}
    for key, kind in (("人物", "people"), ("对象", "objects")):
        for cells in table_rows(section(sections, key)):
            m = LINK.search(cells[0]) if cells else None
            if m and len(cells) > 1 and m.group(2).endswith(".md"):
                out[kind][os.path.basename(m.group(2))[:-3]] = {"short": plain(m.group(1)), "line": cells[1]}
    return out


def link_people(people, objects):
    """Join a person's attention item to object pages that cite the same evidence link."""
    norm = lambda u: u.rstrip("/").split("#")[0]
    by_url = {}
    for o in objects:
        for t in o["timeline"]:
            for l in t["links"]:
                by_url.setdefault(norm(l["url"]), set()).add(o["id"])
    for p in people:
        for a in p["attention"]:
            hits = set()
            for l in a["links"]:
                hits |= by_url.get(norm(l["url"]), set())
            a["objects"] = sorted(hits)
    names = {p["id"]: [n for n in [p["name"], p["handle"]] + p.get("aka", []) if n] for p in people}
    for o in objects:
        for t in o["timeline"]:
            t["people"] = [pid for pid, ns in names.items() if any(n in t["who"] or n in t["text"][:80] for n in ns)]


def load(src):
    if os.path.isdir(src):
        files = {}
        for root, _, names in os.walk(src):
            for n in names:
                if n.endswith(".md"):
                    path = os.path.join(root, n)
                    files[os.path.relpath(path, src)] = open(path, encoding="utf-8").read()
        return files, os.path.basename(os.path.normpath(src)), ""
    data = json.load(open(src, encoding="utf-8"))
    return data.get("graph_final") or {}, data.get("graph_label"), data.get("generated") or ""


def build(files, label):
    people, objects, signals, journal = [], [], [], {}
    for path in sorted(files):
        md = files[path]
        stem = os.path.splitext(os.path.basename(path))[0]
        if path.startswith("people/"):
            people.append(parse_person(stem, md))
        elif path.startswith("objects/"):
            objects.append(parse_object(stem, md))
        elif path.startswith("signals/"):
            signals.append(parse_signal(stem, md))
        elif path.startswith("journal/"):
            journal[stem] = md
    link_people(people, objects)
    watch, groups, intro = parse_watchlist(files.get("watchlist.md", ""))
    index = parse_index(files.get("index.md", ""))
    for kind, pages in (("people", people), ("objects", objects)):
        for page in pages:
            page["index"] = index[kind].get(page["id"])
    return {"v": 1, "label": label, "files": len(files), "people": people, "objects": objects,
            "signals": signals, "watchlist": watch, "watch_groups": groups, "watch_intro": intro,
            "journal": journal, "index": files.get("index.md", ""),
            "candidates": files.get("roster-candidates.md", "")}


def report(g):
    att = [a for p in g["people"] for a in p["attention"]]
    tl = [t for o in g["objects"] for t in o["timeline"]]
    rows = [
        ("people pages", len(g["people"])),
        ("  with all 4 header fields", sum(len(p["fields"]) == 4 for p in g["people"])),
        ("  role tag found", sum(bool(p["roles"]) for p in g["people"])),
        ("attention items", len(att)),
        ("  depth mapped to a level", sum(bool(a["depth"]) for a in att)),
        ("  stance word found", sum(bool(a["stances"]) for a in att)),
        ("  first-seen date", sum(bool(a["first_seen"]) for a in att)),
        ("  joined to an object page", sum(bool(a["objects"]) for a in att)),
        ("object pages", len(g["objects"])),
        ("  圈内状态 mapped", sum(bool(o["state"]) for o in g["objects"])),
        ("  外部世界 mapped", sum(bool(o["outside"]) for o in g["objects"])),
        ("  links to other objects", sum(bool(o["related"]) for o in g["objects"])),
        ("  listed in index.md", sum(bool(o["index"]) for o in g["objects"])),
        ("timeline entries", len(tl)),
        ("  dated", sum(bool(t["date"]) for t in tl)),
        ("  depth mapped", sum(bool(t["depth"]) for t in tl)),
        ("  stance word found", sum(bool(t["stances"]) for t in tl)),
        ("  title only", sum(t["title_only"] for t in tl)),
        ("  matched to a person page", sum(bool(t["people"]) for t in tl)),
        ("watchlist items", len(g["watchlist"])),
        ("watchlist groups", len(g["watch_groups"])),
        ("signals", len(g["signals"])),
    ]
    for k, v in rows:
        print(f"{k:32s} {v}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--out", default="web/data/graph.js")
    args = ap.parse_args()
    files, label, generated = load(args.src)
    if not files:
        sys.exit("no graph pages found")
    g = build(files, label)
    g["generated"] = generated
    report(g)
    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write("window.ATLAS_GRAPH=" + json.dumps(g, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("wrote", args.out, os.path.getsize(args.out), "bytes")


if __name__ == "__main__":
    main()
