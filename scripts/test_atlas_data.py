#!/usr/bin/env python3
"""Checks for atlas_data.py. Every case works on a throwaway copy of this repo's own data, never on the repo.

    python3 -I scripts/test_atlas_data.py

The copy starts as the repo stands: data/source, notes and web/data of the newest main-line day. A case then
makes the export a launcher run of the next day would leave (the same graph with one sentence added somewhere,
an inbox of one row) and appends it.
"""
import datetime
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILT = ("data/source", "notes/reader", "web/data")
ADDED = " 测试加的一句。"
STATE_LINE = re.compile(r"- (\*\*)?圈内状态")  # the field as one list item; a few pages write it as a section instead


def read_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def read_js(path):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    return json.loads(text[text.index("=") + 1:].strip().rstrip(";"))


class Case(unittest.TestCase):
    def setUp(self):
        self.box = tempfile.mkdtemp(prefix="atlas-test-")
        for d in ("scripts", "notes", "data/source", "web/data"):
            shutil.copytree(os.path.join(ROOT, d), os.path.join(self.box, d), ignore=shutil.ignore_patterns("__pycache__"))
        self.n = 0

    def tearDown(self):
        shutil.rmtree(self.box, ignore_errors=True)

    def path(self, *parts):
        return os.path.join(self.box, *parts)

    def source(self):
        return read_json(self.path("data", "source", "index.json"))

    def tree(self):
        """Every file a build may change, with a hash of its bytes."""
        out = {}
        for d in BUILT:
            for folder, _, files in os.walk(self.path(d)):
                for name in files:
                    with open(os.path.join(folder, name), "rb") as f:
                        out[os.path.relpath(os.path.join(folder, name), self.box)] = hashlib.sha1(f.read()).hexdigest()
        return out

    def call(self, *args):
        p = subprocess.run([sys.executable, "-I", self.path("scripts", "atlas_data.py")] + list(args),
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        lines = p.stdout.decode("utf-8").strip().split("\n")
        return (json.loads(lines[-1]) if lines[-1].startswith("{") else {"text": p.stdout.decode("utf-8")}), p.returncode

    def export(self, graph=None, **launch):
        """The folder `launch.py export` would leave for a run of the day after the one Atlas stands on."""
        idx = self.source()
        head = idx["head"]
        date = launch.pop("date", (datetime.date.fromisoformat(head["date"]) + datetime.timedelta(days=1)).isoformat())
        label = launch.pop("label", "launch-%s-test-model" % date)
        rows = launch.pop("rows", 1)
        rec = {"label": "%s@%s" % (date, label), "run_date": date, "done": True, "track": True, "model": label,
               "inbox": {"label": date, "n": rows, "by_layer": {"outside": rows}}, "minutes": 12.34, "signals": [],
               "evidence": {"search": 3, "read_doc": 2, "quote": 1, "quote_bad": 0}}
        info = {"label": label, "date": date, "model": "test-model", "quota": "测试", "from_line": head["line"],
                "started": "t0", "ended": "t1", "minutes": 12.3, "signals": 0, "start_graph_ok": True}
        info.update(launch)
        self.n += 1
        folder = self.path("export-%d" % self.n)
        os.makedirs(folder)
        manifest = ("# 收件箱 %s\n\n## outside（1 条）\n\n| 编号 | 文件 | 时间 | 来源 | 角色/地位 | 作者 | 类型 | 标题或开头 | 字数 |\n"
                    "|---|---|---|---|---|---|---|---|---|\n"
                    "| a:test%s | outside/a_test.md | %sT00:00 | Test Source | 传话层/B | Tester | article | A test row | 10 |\n" % (date, date, date))
        with open(os.path.join(folder, "index.json"), "w", encoding="utf-8") as f:
            json.dump({"generated": "test", "graph_label": date, "graph_final": graph or idx["graph_final"], "runs": [rec], "launch": info}, f, ensure_ascii=False)
        with open(os.path.join(folder, "run-%s.json" % rec["label"]), "w", encoding="utf-8") as f:
            json.dump({"label": rec["label"], "manifest": manifest}, f, ensure_ascii=False)
        return folder, label, date

    def picks(self):
        """Two watch items of the graph Atlas shows. `placed` has a card and stands on the board by what its
        direction page says, and its card was written from that page. `carded` has a card and nothing to do
        with that page, and its place on the board does not hang on its own text."""
        label = self.source()["graph_label"]
        reader = read_js(self.path("web", "data", "reader.js"))
        stage = reader["stage"]["items"]
        items = {str(i["n"]): i for i in read_json(self.path("notes", "reader", "input-%s.json" % label))["items"]}
        uses = lambda n, page: any(s["path"] == "objects/%s.md" % page for s in items[n]["sources"])
        one_line = lambda page: sum(1 for l in self.source()["graph_final"]["objects/%s.md" % page].split("\n") if STATE_LINE.match(l)) == 1
        by_page = lambda n: stage[n].get("inside") and stage[n].get("outside") and stage[n].get("object") and stage[n].get("from") != "item"
        placed = next(n for n in items if n in reader["cards"] and by_page(n) and uses(n, stage[n]["object"]) and one_line(stage[n]["object"]))
        page = stage[placed]["object"]
        carded = next(n for n in items if n in reader["cards"] and n != placed and stage[n].get("from") != "item" and not uses(n, page)
                      and stage[n].get("object") != page)
        return items[carded], int(placed), page

    def edited_graph(self, item=None, page=None):
        """The graph with a sentence added to a watch item's text, or to the 圈内状态 field of a direction page."""
        graph = dict(self.source()["graph_final"])
        if item:
            head = "### %d. %s\n" % (item["n"], item["title"])
            self.assertEqual(graph["watchlist.md"].count(head), 1)
            graph["watchlist.md"] = graph["watchlist.md"].replace(head, head + "\n-" + ADDED + "\n")
        if page:
            lines = graph["objects/%s.md" % page].split("\n")
            at = [k for k, l in enumerate(lines) if STATE_LINE.match(l)]
            self.assertEqual(len(at), 1)
            lines[at[0]] += ADDED
            graph["objects/%s.md" % page] = "\n".join(lines)
        return graph

    def refused(self, error, *args):
        before = self.tree()
        r, code = self.call(*args)
        self.assertEqual((r.get("ok"), r.get("error"), code), (False, error, 1), r)
        self.assertTrue(r.get("detail"))
        self.assertEqual(self.tree(), before, "a refusal must leave every file as it was")
        return r

    # ---- the build ----

    def test_build_reproduces_what_is_committed(self):
        before = self.tree()
        r, code = self.call("build")
        self.assertEqual((r["ok"], code), (True, 0), r)
        self.assertEqual(r["label"], self.source()["graph_label"])
        self.assertEqual(self.tree(), before)

    def test_take_keeps_the_main_line_only(self):
        page = self.path("page")
        shutil.copytree(self.path("data", "source"), page)
        idx = read_json(os.path.join(page, "index.json"))
        idx["runs"] += [{"label": "%s@other-model" % idx["graph_label"], "done": True, "track": True, "inbox": {"n": 1}},
                        {"label": "sample-aborted", "done": False}]
        idx.pop("head")
        with open(os.path.join(page, "index.json"), "w", encoding="utf-8") as f:
            json.dump(idx, f, ensure_ascii=False)
        before = self.tree()
        p = subprocess.run([sys.executable, "-I", self.path("scripts", "atlas_data.py"), "take", page], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertEqual(self.tree(), before)

    # ---- appending a run ----

    def test_append_the_next_day(self):
        before = self.source()
        carded, placed, page = self.picks()
        folder, label, date = self.export(self.edited_graph(item=carded, page=page))
        r, code = self.call("append", folder)
        self.assertEqual((r["ok"], code, r["appended"], r["again"], r["label"]), (True, 0, label, False, date), r)
        self.assertEqual(r["runs"], len(before["runs"]) + 1)
        self.assertIn(carded["n"], r["no_card"], "a card must not be carried once the item's text has changed")
        self.assertIn(placed, r["no_card"], "nor once a page the card was written from has changed")
        self.assertIn(placed, r["unread"], "a stage is not kept once the agent has rewritten the sentence it was read from")
        self.assertIn(placed, r["not_placed"])
        self.assertNotIn(carded["n"], r["unread"])
        self.assertFalse(r["day_card"])
        now = self.source()
        self.assertEqual((now["head"], now["graph_label"]), ({"line": label, "date": date}, date))
        last = now["runs"][-1]
        self.assertEqual((last["label"], last["model"], last["launch"]["label"], "track" in last), (date, "test-model", label, False))
        self.assertEqual(now["runs"][:-1], before["runs"])
        row = read_js(self.path("web", "data", "runs.js"))["runs"][-1]
        self.assertEqual((row["date"], row["launch"], row["read"], row["model"], row["minutes"]), (date, label, 1, "test-model", 12.3))
        self.assertEqual(read_js(self.path("web", "data", "graph.js"))["label"], date)
        reader = read_js(self.path("web", "data", "reader.js"))
        self.assertEqual((reader["label"], reader["stage"]["compared_with"]), (date, before["graph_label"]))
        self.assertNotIn(str(carded["n"]), reader["cards"])
        self.assertTrue(reader["cards"], "the cards of unchanged items are carried")
        library = read_js(self.path("web", "data", "library.js"))
        self.assertEqual((library["runs"][-1], library["totals"]["outside"]),
                         (date, read_js(os.path.join(ROOT, "web", "data", "library.js"))["totals"]["outside"] + 1))

        # the same run once more only builds again
        after = self.tree()
        r, code = self.call("append", folder)
        self.assertEqual((r["ok"], r["again"]), (True, True), r)
        self.assertEqual(self.tree(), after)

        # with --strict the build stops at the stage nobody has read, and changes nothing
        r = self.refused("build_failed", "build", "--strict")
        self.assertIn("need a reading", r["detail"])

        # the day after, started from this run's line
        folder2, label2, date2 = self.export()
        r, code = self.call("append", folder2)
        self.assertEqual((r["ok"], r["label"], r["runs"]), (True, date2, len(before["runs"]) + 2), r)
        self.assertEqual(self.source()["head"], {"line": label2, "date": date2})

        # the agent edits the newest graph after its cards were carried: the carried card must go
        idx = self.source()
        carried = next(i for i in read_json(self.path("notes", "reader", "input-%s.json" % date2))["items"]
                       if str(i["n"]) in read_js(self.path("web", "data", "reader.js"))["cards"])
        head = "### %d. %s\n" % (carried["n"], carried["title"])
        idx["graph_final"]["watchlist.md"] = idx["graph_final"]["watchlist.md"].replace(head, head + "\n-" + ADDED + "\n")
        with open(self.path("data", "source", "index.json"), "w", encoding="utf-8") as f:
            json.dump(idx, f, ensure_ascii=False)
        r, code = self.call("build")
        self.assertEqual(r["ok"], True, r)
        self.assertIn(carried["n"], r["no_card"])

    def test_a_run_that_does_not_continue_is_refused(self):
        head = self.source()["head"]
        day = lambda k: (datetime.date.fromisoformat(head["date"]) + datetime.timedelta(days=k)).isoformat()
        r = self.refused("not_next", "append", self.export(date=day(2))[0])
        self.assertEqual(r["atlas"], head)
        self.refused("not_next", "append", self.export(date=head["date"])[0])
        self.refused("not_next", "append", self.export(date=day(-1))[0])
        self.refused("not_next", "append", self.export(from_line="launch-of-another-line")[0])

    def test_a_run_with_a_wrong_or_unchecked_start_is_refused(self):
        self.refused("invalid_start", "append", self.export(start_graph_ok=False)[0])
        self.refused("invalid_start", "append", self.export(start_graph_ok=None)[0])

    def test_an_incomplete_export_is_refused(self):
        def broken(change):
            folder = self.export()[0]
            exp = read_json(os.path.join(folder, "index.json"))
            change(exp, folder)
            with open(os.path.join(folder, "index.json"), "w", encoding="utf-8") as f:
                json.dump(exp, f, ensure_ascii=False)
            return folder
        self.refused("export_incomplete", "append", broken(lambda e, f: e.pop("launch")))
        self.refused("export_incomplete", "append", broken(lambda e, f: e["runs"].append(e["runs"][0])))
        self.refused("export_incomplete", "append", broken(lambda e, f: e.update(graph_final={})))
        self.refused("export_incomplete", "append", broken(lambda e, f: e["launch"].update(date="2020-01-01")))
        self.refused("export_incomplete", "append", broken(lambda e, f: e["runs"][0].update(done=False)))
        self.refused("export_unreadable", "append", broken(lambda e, f: os.remove(os.path.join(f, "run-%s.json" % e["runs"][0]["label"]))))
        self.refused("export_unreadable", "append", self.path("no-such-folder"))
        folder = self.export()[0]
        with open(os.path.join(folder, "index.json"), "w", encoding="utf-8") as f:
            f.write("{not json")
        self.refused("export_unreadable", "append", folder)

    def test_a_failing_step_changes_nothing(self):
        # early: the record says five rows came in, the manifest has one
        r = self.refused("build_failed", "append", self.export(rows=5)[0])
        self.assertIn("build_library.py", r["detail"])
        # late: every step before the map has already written its files in the copy
        groups = self.path("notes", "object_groups.json")
        with open(groups, "w", encoding="utf-8") as f:
            f.write("{not json")
        r = self.refused("build_failed", "append", self.export()[0])
        self.assertIn("build_graph_map.py", r["detail"])
        self.refused("build_failed", "build")

    def test_without_a_source_nothing_runs(self):
        folder = self.export()[0]
        shutil.rmtree(self.path("data", "source"))
        for args in (("build",), ("append", folder)):
            r, code = self.call(*args)
            self.assertEqual((r.get("error"), code), ("no_source", 1), r)


if __name__ == "__main__":
    unittest.main(verbosity=2)
