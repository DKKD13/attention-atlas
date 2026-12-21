#!/usr/bin/env python3
"""Generate the help page's skills-text.js from skills-v3/skills.json.

Where this lives:  repo DKKD13/attention-atlas, branch claude/project-thread-0gyy5r, skills-v3/工具/build-skills-text.py
                   (copy on the Mac: ~/Documents/skills-v3/build-skills-text.py)
Data source:       ~/Documents/skills-v3/skills.json  (a list; each entry has group, id, name, what, and `new_text` (empty when the Skill was not changed, then `cur_text` is the text),
                   the full current text of the running Skill file; rebuilt whenever a running file changes)
Output:            the help page's skills-text.js: {"groups":[{id,name,skills:[{key,anchor,zh,en,what,step,lead,text}]}]}

    python3 build-skills-text.py --skills skills.json --old web/help/skills-text.js --out /tmp/skills-text.new.js

--old is the file now live. The header lines and whatever comes before the first "{" and after the last "}" of its
data line are copied from it, so the page loads the new file exactly as it loads the old one. `en`, `step`, `lead`
are kept from --old for a Skill that already exists there. The script never writes over --old: it writes --out and
prints a comparison (keys, zh, what, text lengths). Replace the live file yourself after reading the comparison.
"""
import argparse, json, statistics, sys

GROUPS = [("agent", "研究 agent"), ("explore", "信息探索"), ("library", "研究员资料库"),
          ("card", "写卡和润色"), ("deep", "深挖信号")]


def split_js(src):
    """Return (prefix, data, suffix): data is the JSON object, prefix/suffix the JS around it."""
    a = src.index('{"groups"') if '{"groups"' in src else src.index("{")
    b = src.rindex("}") + 1
    return src[:a], json.loads(src[a:b]), src[b:]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--skills", required=True)
    ap.add_argument("--old", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    if a.out == a.old:
        sys.exit("--out must not be the live file")
    rows = json.load(open(a.skills, encoding="utf-8"))
    prefix, old, suffix = split_js(open(a.old, encoding="utf-8").read())
    gid = {name: i for i, name in GROUPS}
    for g in old["groups"]:                      # the live file's own ids and names win
        gid[g["name"]] = g["id"]
    oldsk = {(g["id"], s["key"]): s for g in old["groups"] for s in g["skills"]}
    order = [g["id"] for g in old["groups"]] + [i for i, _ in GROUPS]
    names = {g["id"]: g["name"] for g in old["groups"]}
    out = {}
    for r in rows:
        if r["group"] not in gid:
            sys.exit(f"unknown group {r['group']!r}: add it to GROUPS")
        g = gid[r["group"]]
        text = r.get("new_text") or r.get("cur_text") or ""
        if not text.strip():
            sys.exit(f"{g}/{r['id']}: empty text, refusing to write a page with an empty Skill")
        o = oldsk.get((g, r["id"]), {})
        out.setdefault(g, []).append({
            "key": r["id"], "anchor": f"skill-{g}-{r['id']}", "zh": r["name"], "en": o.get("en", r["id"]),
            "what": r["what"], "step": o.get("step", ""), "lead": o.get("lead", ""), "text": text})
    groups = []
    for g in dict.fromkeys(order):
        if g in out:
            groups.append({"id": g, "name": names.get(g) or dict(GROUPS)[g], "skills": out[g]})
    new = {"groups": groups}
    open(a.out, "w", encoding="utf-8").write(prefix + json.dumps(new, ensure_ascii=False) + suffix)

    # comparison
    newsk = {(g["id"], s["key"]): s for g in groups for s in g["skills"]}
    print(f"groups old {[(g['id'], len(g['skills'])) for g in old['groups']]}")
    print(f"groups new {[(g['id'], len(g['skills'])) for g in groups]}")
    print("only in old:", sorted(set(oldsk) - set(newsk)))
    print("only in new:", sorted(set(newsk) - set(oldsk)))
    for f in ("zh", "what"):
        d = [k for k in oldsk if k in newsk and oldsk[k][f] != newsk[k][f]]
        print(f"{f} differs in {len(d)}:")
        for k in d:
            print(f"   {k[0]}/{k[1]}: {oldsk[k][f][:50]!r} -> {newsk[k][f][:50]!r}")
    for label, sk in (("old", oldsk), ("new", newsk)):
        ln = sorted(len(s["text"]) for s in sk.values())
        print(f"text length {label}: n={len(ln)} min={ln[0]} median={int(statistics.median(ln))} max={ln[-1]}")
    ch = [k for k in oldsk if k in newsk and oldsk[k]["text"] != newsk[k]["text"]]
    print(f"text changed in {len(ch)} of {len(set(oldsk) & set(newsk))}:", [f"{g}/{k}" for g, k in ch])
    print("wrote", a.out)


if __name__ == "__main__":
    main()
