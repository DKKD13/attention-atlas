#!/usr/bin/env python3
"""Atlas's own copy of what its build reads, and the build itself.

    python3 -I scripts/atlas_data.py take <folder with the agent page's index.json and run-<label>.json>
    python3 -I scripts/atlas_data.py append <export folder of one launcher run>
    python3 -I scripts/atlas_data.py build [--strict]

data/source/ holds only what the build reads from the research agent: index.json (generated, graph_label,
graph_final, the run records of the one chain of runs Atlas shows, and head = the line and day that chain
ends on) and one run-<label>.json per run with that run's inbox manifest.

take    fills data/source/ from a full copy of the agent page's data folder (the main line only).
append  adds the one run that the launcher exported (bench/goal_agent/launch.py export --label L): its
        record, its inbox manifest and the graph after it, then builds. Atlas shows one chain of runs, so
        the run must have started from the graph Atlas shows now: the line Atlas stands on, the next day.
        Appending the run Atlas already ends on only builds again.
build   runs the build scripts in order and writes web/data/. Cards are carried from the newest older
        graph where the agent's text is unchanged; a watch item whose stage nobody has read yet is shown
        as not placed (--strict stops there instead and prints what has to be read).

append and build print one line of JSON as their last line, `ok` first; a refusal is {ok:false, error,
detail}. They work in a copy and put the results in place only when every step has passed, so a failure
leaves data/source, notes/reader and web/data as they were. Standard library only (Python 3.9+).
"""
import datetime
import filecmp
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "source")
MAIN_LINE = "主线"
DAY = re.compile(r"\d{4}-\d{2}-\d{2}$")
READ = ("scripts", "notes", "data/source", "web/data")  # what a build reads, copied before it starts
BUILT = ("data/source", "notes/reader", "web/data")     # what it may change, put back in this order
SKIP = shutil.ignore_patterns("__pycache__", ".DS_Store")


class StepFailed(Exception):
    """A build script ended with an error; `output` is everything it printed."""

    def __init__(self, name, output):
        Exception.__init__(self, "%s: %s" % (name, "\n".join(output.strip().split("\n")[-12:])))
        self.output = output


def read_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def write_json(path, obj):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)  # one graph page or record field per line, so a diff can be read
        f.write("\n")
    os.replace(tmp, path)


def read_js(path):
    """The object a web/data file assigns to its global."""
    with open(path, encoding="utf-8") as f:
        text = f.read()
    return json.loads(text[text.index("=") + 1:].strip().rstrip(";"))


def out(d):
    sys.stdout.buffer.write((json.dumps(d, ensure_ascii=False) + "\n").encode("utf-8"))  # UTF-8 whatever the caller's locale
    sys.stdout.flush()
    sys.exit(0 if d.get("ok") else 1)


def chain(idx):
    """The finished runs Atlas shows, up to the graph's day, in order."""
    return [r for r in idx.get("runs", [])
            if r.get("done") and not r.get("track") and DAY.search(r.get("label", ""))
            and r["label"][-10:] <= idx.get("graph_label", "")]


def take(folder):
    idx = read_json(os.path.join(folder, "index.json"))
    runs = chain(idx)
    if not runs or not idx.get("graph_final"):
        sys.exit("%s: no finished main-line run or no graph_final in index.json" % folder)
    manifests = {}
    for r in runs:
        manifests[r["label"]] = read_json(os.path.join(folder, "run-%s.json" % r["label"])).get("manifest") or ""
        if not manifests[r["label"]]:
            sys.exit("run-%s.json has no manifest" % r["label"])
    os.makedirs(SRC, exist_ok=True)
    for f in glob.glob(os.path.join(SRC, "run-*.json")):
        os.remove(f)
    for label, manifest in manifests.items():
        write_json(os.path.join(SRC, "run-%s.json" % label), {"label": label, "manifest": manifest})
    write_json(os.path.join(SRC, "index.json"), {
        "generated": idx.get("generated", ""), "graph_label": idx["graph_label"],
        "head": {"line": MAIN_LINE, "date": idx["graph_label"]}, "runs": runs, "graph_final": idx["graph_final"]})
    print("data/source: %d main-line runs to %s, %d graph files" % (len(runs), idx["graph_label"], len(idx["graph_final"])))


def step(root, args):
    p = subprocess.run([sys.executable, "-I", "-X", "utf8", os.path.join(root, "scripts", args[0])] + args[1:], cwd=root,
                       stdout=subprocess.PIPE, stderr=subprocess.STDOUT, universal_newlines=True, encoding="utf-8", errors="replace")
    if p.returncode:
        raise StepFailed(args[0], p.stdout)
    return p.stdout


def build(root, strict=False):
    """Run the build scripts on root's data/source and return the report. Everything is read and written under root."""
    notes = os.path.join(root, "notes", "reader")
    index = os.path.join(root, "data", "source", "index.json")
    idx = read_json(index)
    label = idx["graph_label"]

    def older(pattern):
        """The newest label before this one that has a notes/reader file of this pattern."""
        seen = [m.group(1) for m in (re.search(r"(\d{4}-\d{2}-\d{2})\.json$", f) for f in glob.glob(os.path.join(notes, pattern))) if m]
        return max([x for x in seen if x < label], default=None)

    step(root, ["read_graph.py", index, "--out", "web/data/graph.js"])
    step(root, ["build_runs.py", index])
    step(root, ["build_library.py", os.path.dirname(index)])
    prev_input = older("input-????-??-??.json")
    step(root, ["build_reader_input.py", index] + (["--prev", os.path.join(notes, "input-%s.json" % prev_input)] if prev_input else []))
    if prev_input:
        step(root, ["carry_cards.py", prev_input, label])
    # an existing stage file keeps the graph it was compared with; a new day is compared with the newest older one
    stage_file = os.path.join(notes, "stage-%s.json" % label)
    prev_stage = (read_json(stage_file).get("compared_with") if os.path.exists(stage_file) else None) or older("stage-????-??-??.json")
    step(root, ["build_stage.py"] + ([] if strict else ["--unread-ok"])
         + (["--prev", os.path.join(notes, "stage-%s.json" % prev_stage)] if prev_stage else []))
    step(root, ["build_graph_map.py", "--groups", "notes/object_groups.json"])
    step(root, ["build_reader.py", label])

    items = read_json(os.path.join(notes, "input-%s.json" % label))["items"]
    reader = read_js(os.path.join(root, "web", "data", "reader.js"))
    stage = read_json(stage_file)["items"]
    grouped = read_json(os.path.join(root, "notes", "object_groups.json"))["objects"]
    return {"label": label, "runs": len(chain(idx)), "items": len(items), "cards": len(reader["cards"]),
            "no_card": [i["n"] for i in items if str(i["n"]) not in reader["cards"]],
            "day_card": bool(reader["day"]),
            "not_placed": sorted((int(n) for n, s in stage.items() if not (s.get("inside") and s.get("outside")))),
            "unread": sorted(int(n) for n, s in stage.items() if s.get("unread")),
            "no_colour_group": [o["id"] for o in read_js(os.path.join(root, "web", "data", "graph.js"))["objects"] if o["id"] not in grouped]}


def put(src, dst):
    """Make dst hold exactly what src holds. A file is written only when its bytes differ, each one in a single step."""
    for folder, _, files in os.walk(src):
        to = os.path.normpath(os.path.join(dst, os.path.relpath(folder, src)))
        os.makedirs(to, exist_ok=True)
        for name in files:
            a, b = os.path.join(folder, name), os.path.join(to, name)
            if not (os.path.isfile(b) and filecmp.cmp(a, b, shallow=False)):
                shutil.copyfile(a, b + ".tmp")
                os.replace(b + ".tmp", b)
    for folder, dirs, files in os.walk(dst):
        skip = SKIP(folder, dirs + files)
        gone = lambda name: name not in skip and not os.path.lexists(os.path.join(src, os.path.relpath(folder, dst), name))
        for d in [d for d in dirs if gone(d)]:
            shutil.rmtree(os.path.join(folder, d))
        dirs[:] = [d for d in dirs if d not in skip and not gone(d)]
        for f in [f for f in files if gone(f)]:
            os.remove(os.path.join(folder, f))


def staged(change=None, strict=False):
    """Build in a copy; the repo's own files are replaced only after every step has passed."""
    tmp = tempfile.mkdtemp(prefix="atlas-build-")
    try:
        for d in READ:
            shutil.copytree(os.path.join(ROOT, d), os.path.join(tmp, d), ignore=SKIP)
        if change:
            change(os.path.join(tmp, "data", "source"))
        report = build(tmp, strict)
        for d in BUILT:
            put(os.path.join(tmp, d), os.path.join(ROOT, d))
        return report
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def source_index():
    path = os.path.join(SRC, "index.json")
    if not os.path.exists(path):
        out({"ok": False, "error": "no_source", "detail": "data/source/index.json 不在。先用 take 从研究 agent 展示页的数据建一份"})
    return read_json(path)


def failed(e, what):
    if isinstance(e, StepFailed):
        sys.stderr.buffer.write(e.output.encode("utf-8", "replace"))
    out({"ok": False, "error": "build_failed", "detail": "%s，页面数据保持原样。%s: %s" % (what, type(e).__name__, e)})


def append(folder):
    try:
        exp = read_json(os.path.join(folder, "index.json"))
        runs, launch, date = exp.get("runs") or [], exp.get("launch") or {}, exp.get("graph_label") or ""
        rec = runs[0] if len(runs) == 1 else {}
        manifest = read_json(os.path.join(folder, "run-%s.json" % rec["label"])).get("manifest") if rec else None
    except Exception as e:
        out({"ok": False, "error": "export_unreadable", "detail": "读不了导出目录 %s：%s: %s" % (folder, type(e).__name__, e)})
    if not (rec.get("done") and DAY.match(date) and exp.get("graph_final") and manifest
            and launch.get("label") and launch.get("from_line") and launch.get("date") == date):
        out({"ok": False, "error": "export_incomplete",
             "detail": "导出里要有一条跑完的运行记录、它的收件箱清单、运行后的图谱和启动信息（launch：标签、日期、接着哪条线）"})
    if launch.get("start_graph_ok") is not True:
        out({"ok": False, "error": "invalid_start",
             "detail": "%s %s，这次结果不并入" % (launch["label"], "不是从预定的起点图谱开始跑的" if launch.get("start_graph_ok") is False else "的起点图谱没有核对过")})
    idx = source_index()
    head = idx.get("head") or {"line": MAIN_LINE, "date": idx["graph_label"]}
    next_day = (datetime.date.fromisoformat(head["date"]) + datetime.timedelta(days=1)).isoformat()
    again = launch["label"] == head["line"] and date == head["date"]
    if not again and not (launch["from_line"] == head["line"] and date == next_day):
        out({"ok": False, "error": "not_next", "atlas": head,
             "run": {"label": launch["label"], "date": date, "from_line": launch["from_line"]},
             "detail": "Atlas 现在显示到「%s」的 %s，能并入的是接着它跑的 %s。这次运行（%s）读的是 %s，接着「%s」跑的，接不上，没有并入"
                       % (head["line"], head["date"], next_day, launch["label"], date, launch["from_line"])})

    def change(src):
        record = dict(rec, label=date, model=launch.get("model") or rec.get("model") or "", launch=launch)
        record.pop("track", None)
        idx["runs"] = [r for r in chain(idx) if r["label"] != date] + [record]
        idx.update(generated=exp.get("generated", ""), graph_label=date, graph_final=exp["graph_final"],
                   head={"line": launch["label"], "date": date})
        write_json(os.path.join(src, "run-%s.json" % date), {"label": date, "manifest": manifest})
        write_json(os.path.join(src, "index.json"), idx)

    try:
        report = staged(change)
    except Exception as e:
        failed(e, "%s 的结果没能并进 Atlas" % launch["label"])
    out(dict({"ok": True, "appended": launch["label"], "again": again}, **report))


def main(argv):
    if len(argv) == 2 and argv[0] == "take":
        take(argv[1])
    elif len(argv) == 2 and argv[0] == "append":
        append(argv[1])
    elif argv in (["build"], ["build", "--strict"]):
        source_index()
        try:
            report = staged(strict="--strict" in argv)
        except Exception as e:
            failed(e, "构建没有完成")
        out(dict({"ok": True}, **report))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
