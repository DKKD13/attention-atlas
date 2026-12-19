#!/usr/bin/env node
// Fake backtest launcher: the same contract and JSON shapes as the backtest
// team's launcher, for testing the run flow without a model.
//
//   list
//   start --date D [--model M] [--from <line>] [--dry-run] [--rerun]
//   status [--label L]
//   stop --label L
//   export --label L
//   audit [--line L]
//
// Each call prints exactly one line of JSON whose first field is `ok`; a
// refusal is {ok:false, error, detail, ...}. Days come from web/data/runs.js;
// the line 「主线」 has an end-of-day snapshot for every day there. A started
// run replays that day's numbers from runs.js over ATLAS_FAKE_SECONDS (default
// 40 s) and, when done, adds that day's snapshot to its own line. It calls no
// model, reads only web/data/runs.js, and never touches a research-agent folder.
// State: $ATLAS_RUN_DIR/fake-launcher.json.
//
// With ATLAS_REPO_DIR (the Atlas repo root) the fake also offers the day after the one Atlas shows
// (data/source/index.json head.date + 1, from head.line), and `export` writes a folder of the same shape as
// `launch.py export`: index.json {generated, graph_label, graph_final (Atlas's current graph), runs:[record],
// launch} and run-<record label>.json with a one-row inbox manifest. It only reads that repo.
//
// Test switches: ATLAS_FAKE_BAD_GRAPH=1 makes a run report start_graph_ok:false;
// ATLAS_FAKE_GRAPH_NULL=1 leaves it null; ATLAS_FAKE_FAIL=<error> refuses every start with that error.

import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = fileURLToPath(new URL('.', import.meta.url))
const SELF = fileURLToPath(import.meta.url)
const WEB = process.env.ATLAS_WEB_DIR || resolve(HERE, '../../web')
const DIR = resolve(process.env.ATLAS_RUN_DIR || resolve(HERE, '../.data/runs'))
const SECONDS = Math.max(2, Number(process.env.ATLAS_FAKE_SECONDS) || 40)
const STATE = join(DIR, 'fake-launcher.json')
const MAIN = '主线'
const AGENTS = 7

const MODELS = [
  { model: 'kimi-k3.1-pro-highspeed', quota: '公司 Kimi Token Hub', default: true },
  { model: 'coding-model-pro-1216', quota: '公司 Kimi Token Hub', default: false },
  { model: 'deepseek-v4.1-flash-1214', quota: '公司免费端点', default: false },
  { model: 'kimi-for-coding-highspeed', quota: '主人套餐额度，5 小时上限', default: false },
]
const DEFAULT = MODELS.find(m => m.default).model
const REPO = process.env.ATLAS_REPO_DIR ? resolve(process.env.ATLAS_REPO_DIR) : null
const nextDay = d => new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10)

/** Atlas's data/source/index.json, or null without a repo. */
function atlasSource() {
  if (!REPO) return null
  try { return JSON.parse(readFileSync(join(REPO, 'data', 'source', 'index.json'), 'utf8')) } catch { return null }
}

const out = o => { process.stdout.write(JSON.stringify(o) + '\n') }
const refuse = (error, detail, extra = {}) => { out({ ok: false, error, detail, ...extra }); process.exit(0) }
const iso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z')
const prevDay = d => new Date(Date.parse(d + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10)
const digest = s => createHash('sha256').update(s).digest('hex').slice(0, 12)

function args(argv) {
  const a = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i]
    if (x === '--dry-run') a.dryRun = true
    else if (x === '--rerun') a.rerun = true
    else if (x.startsWith('--')) a[x.slice(2)] = argv[++i]
    else a._.push(x)
  }
  return a
}

function days() {
  const text = readFileSync(join(WEB, 'data', 'runs.js'), 'utf8')
  const out = JSON.parse(text.slice(text.indexOf('=') + 1).trim().replace(/;\s*$/, '')).runs
    .filter(r => r.done && !r.boot && typeof r.read === 'number' && /^\d{4}-\d{2}-\d{2}$/.test(r.label) && !r.launch)
    .map(r => ({ date: r.label, layers: r.layers ?? {}, total: r.read, run: r }))
  const src = atlasSource()
  const head = src?.head
  if (head && !out.some(d => d.date === nextDay(head.date))) {
    out.push({ date: nextDay(head.date), layers: { field: null, outside: 1, researchers: null }, total: 1, run: { read: 1, signals: 0 }, next: true })
  }
  return out
}

const load = () => { try { return JSON.parse(readFileSync(STATE, 'utf8')) } catch { return { runs: [] } } }
function save(s) {
  mkdirSync(DIR, { recursive: true })
  writeFileSync(STATE + '.tmp', JSON.stringify(s, null, 2))
  renameSync(STATE + '.tmp', STATE)
}
const alive = pid => { try { process.kill(pid, 0); return true } catch { return false } }
/** A run marked running whose worker died is failed. Saves only when something changed. */
function settle(s) {
  let changed = false
  for (const r of s.runs) {
    const young = Date.now() - Date.parse(r.started) < 5000  // the worker may not have written its pid yet
    if (r.phase === 'running' && !young && !(r.pid && alive(r.pid))) { Object.assign(r, { phase: 'failed', ended: iso(), error: 'worker_gone', reason: '后台进程不在了' }); changed = true }
  }
  if (changed) save(s)
  return s
}

function lines(s, all) {
  const mainDays = all.filter(d => !d.next).map(d => d.date)
  const main = { label: MAIN, model: null, days_done: mainDays, last_day: mainDays.at(-1) ?? null, running: false, stopped: false, workspace: '(fake)/主线', snapshots: mainDays }
  const launched = s.runs.map(r => ({
    label: r.label, model: r.model, days_done: r.phase === 'done' ? [r.date] : [], last_day: r.phase === 'done' ? r.date : null,
    running: r.phase === 'running', stopped: r.phase === 'stopped', workspace: `(fake)/${r.label}`, snapshots: r.phase === 'done' ? [r.date] : [],
  }))
  return [main, ...launched]
}

// what the real launcher prints for a line: days_done the finished days, snapshots the folder, pid when running
const lineOut = l => ({ label: l.label, model: l.model, days_done: l.days_done, last_day: l.last_day, running: l.running, pid: null, stopped: l.stopped, workspace: l.workspace, snapshots: `(fake)/${l.label}/graph_snapshots` })

const KEYS = ['label', 'phase', 'date', 'model', 'started', 'ended', 'agents_done', 'agents_seen', 'calls', 'prompt_tokens', 'minutes', 'last_event', 'signals', 'start_graph_ok', 'error', 'reason', 'stop_file', 'last_log_line', 'result']
const statusOf = r => Object.fromEntries(KEYS.map(k => [k, r[k] ?? null]))

const a = args(process.argv.slice(2))
const cmd = a._[0]

if (cmd === 'list') {
  const s = settle(load()), all = days()
  out({
    ok: true,
    days: all.map(d => ({ date: d.date, layers: { field: d.layers.field ?? null, outside: d.layers.outside ?? null, researchers: d.layers.researchers ?? null }, total: d.total })),
    lines: lines(s, all).map(lineOut), models: MODELS, parallel: 2,
    launch_runs: s.runs.map(r => ({ label: r.label, date: r.date, model: r.model, running: r.phase === 'running' })),
  })
} else if (cmd === 'start') {
  if (!a.date) refuse('bad_arguments', '缺 --date')
  if (process.env.ATLAS_FAKE_FAIL) refuse(process.env.ATLAS_FAKE_FAIL, `（假启动器模拟）${process.env.ATLAS_FAKE_FAIL}`)
  const all = days(), s = settle(load())
  const day = all.find(d => d.date === a.date)
  if (!day) refuse('no_inbox', `${a.date} 没有收件箱`, { latest_day: all.at(-1)?.date ?? null })
  const model = a.model || DEFAULT
  const m = MODELS.find(x => x.model === model)
  if (!m) refuse('model_not_allowed', `模型 ${model} 不在允许名单里`)
  const fromLabel = a.from || MAIN
  const from = lines(s, all).find(l => l.label === fromLabel)
  if (!from) refuse('no_such_line', `没有 ${fromLabel} 这条线`)
  const need = prevDay(a.date)
  if (!from.snapshots.includes(need)) refuse('no_start_graph', `${from.label} 没有 ${need} 的日终快照，不能从它开始跑 ${a.date}`)
  const base = `launch-${a.date}-${m.model}`
  const taken = s.runs.filter(r => r.label === base || r.label.startsWith(base + '-r')).length
  if (taken && !a.rerun) refuse('label_exists', `${base} 已经存在`, { rerun_label: `${base}-r${taken + 1}` })
  const label = taken ? `${base}-r${taken + 1}` : base
  const busy = s.runs.find(r => r.phase === 'running')
  if (busy) refuse('already_running', `已有运行在跑：${busy.label}`, { label: busy.label })
  const warnings = m.model === 'deepseek-v4.1-flash-1214' ? ['同一个免费端点上的其他运行线会变慢'] : []
  const snap = { line: from.label, snapshot: need, digest: digest(`${from.label}@${need}`) }
  if (a.dryRun) {
    out({ ok: true, dry_run: true, label, date: a.date, model: m.model, quota: m.quota, rerun: !!a.rerun, from: { ...snap, files: 3 }, workspace: `(fake)/${label}`, would_run: `fake replay of ${a.date} from ${from.label}@${need}`, warnings })
    process.exit(0)
  }
  const run = { label, from: from.label, phase: 'running', date: a.date, model: m.model, started: iso(), agents_seen: 0, calls: 0, prompt_tokens: 0, last_event: '排队', start_graph_ok: null, stop_file: join(DIR, `${label}.stop`) }
  s.runs.push(run)
  save(s)
  const child = spawn(process.execPath, [SELF, '_work', '--label', label], { detached: true, stdio: 'ignore', env: process.env })
  child.unref()
  run.pid = child.pid
  save(s)
  out({
    ok: true, label, date: a.date, model: m.model, quota: m.quota, parallel: 2, rerun: !!a.rerun, from: { ...snap, graph_files: 3 },
    workspace: `(fake)/${label}`, state_file: STATE, lock: join(DIR, 'fake.lock'), stop_file: run.stop_file,
    logs: { line: join(DIR, `${label}.line.log`), day: join(DIR, `${label}.day.log`), graph_check: join(DIR, `${label}.check.log`) },
    result: join(DIR, `${label}.record.json`), pid: child.pid, warnings,
  })
} else if (cmd === 'status') {
  const s = settle(load())
  const runs = (a.label ? s.runs.filter(x => x.label === a.label) : s.runs).map(statusOf)
  out({ ok: true, runs })
} else if (cmd === 'stop') {
  if (!a.label) refuse('bad_arguments', '缺 --label')
  const s = load()
  const r = s.runs.find(x => x.label === a.label)
  if (!r) refuse('no_such_label', `没有 ${a.label} 这次运行`)
  if (r.phase !== 'running') { out({ ok: true, killed: false, already: r.phase, status: statusOf(r) }); process.exit(0) }
  const killed = !!r.pid && alive(r.pid)
  if (killed) { try { process.kill(r.pid) } catch { /* gone */ } }
  Object.assign(r, { phase: 'stopped', ended: iso(), last_event: '主人停止', reason: 'stopped_by_owner' })
  save(s)
  out({ ok: true, label: r.label, killed, exited: true, kept: [r.stop_file], status: statusOf(r) })
} else if (cmd === 'export') {
  if (!a.label) refuse('bad_arguments', '缺 --label')
  const r = load().runs.find(x => x.label === a.label)
  if (!r) refuse('no_such_run', `没有 ${a.label} 这次运行`)
  if (r.phase !== 'done') refuse('not_done', `${a.label} 还没跑完（${r.phase}）`)
  if (r.start_graph_ok === false) refuse('invalid_start', `${a.label} 的起始图谱不对，这次运行作废`)
  const folder = join(DIR, 'export', r.label)
  mkdirSync(folder, { recursive: true })
  const src = atlasSource()
  const recLabel = `${r.date}@${r.label}`
  const rec = {
    label: recLabel, run_date: r.date, done: true, track: true, model: r.label,
    inbox: { label: r.date, n: 1, by_layer: { outside: 1 } }, minutes: r.minutes ?? 0, signals: [],
    evidence: { search: 3, read_doc: 2, quote: 1, quote_bad: 0 },
  }
  const launch = {
    label: r.label, date: r.date, model: r.model, quota: (MODELS.find(m => m.model === r.model) ?? {}).quota ?? '', from_line: r.from ?? MAIN,
    started: r.started, ended: r.ended, minutes: r.minutes ?? 0, signals: r.signals ?? 0, start_graph_ok: r.start_graph_ok ?? null,
  }
  const manifest = `# 收件箱 ${r.date}\n\n## outside（1 条）\n\n| 编号 | 文件 | 时间 | 来源 | 角色/地位 | 作者 | 类型 | 标题或开头 | 字数 |\n` +
    `|---|---|---|---|---|---|---|---|---|\n` +
    `| a:fake${r.date} | outside/a_fake.md | ${r.date}T00:00 | Fake Source | 传话层/B | Fake | article | A fake row from the fake launcher | 10 |\n`
  const files = [join(folder, 'index.json'), join(folder, `run-${recLabel}.json`)]
  writeFileSync(files[0], JSON.stringify({ generated: 'fake', graph_label: r.date, graph_final: src?.graph_final ?? {}, runs: [rec], launch }))
  writeFileSync(files[1], JSON.stringify({ label: recLabel, manifest }))
  out({ ok: true, label: r.label, date: r.date, files: files.map(path => ({ path, bytes: readFileSync(path).length })), page_untouched: true })
} else if (cmd === 'audit') {
  const s = settle(load()), all = days()
  const ls = lines(s, all).filter(l => !a.line || l.label === a.line)
  if (a.line && !ls.length) refuse('no_such_line', `没有 ${a.line} 这条线`)
  // the real shape: per line, each day that has a start graph and whether it is the previous day's end graph
  out({ ok: true, lines: ls.map(l => ({ label: l.label, days: l.snapshots.map((d, i) => ({ date: d, start_files: 3, prev_end_files: i ? 3 : null, starts_from_previous_end: i ? true : null })) })) })
} else if (cmd === '_work') {
  const s0 = load()
  const run = s0.runs.find(r => r.label === a.label)
  const day = days().find(d => d.date === run?.date)
  if (!run || !day) process.exit(1)
  const r = day.run, ly = day.layers
  const events = [
    `读收件箱：研究者 ${ly.researchers ?? '缺'} 条`, `读收件箱：研究圈 ${ly.field ?? '缺'} 条`, `读收件箱：外部 ${ly.outside ?? '缺'} 条`,
    `检索 ${r.search ?? 0} 次，读原文 ${r.read_doc ?? 0} 篇`, `核对引文 ${r.quote ?? 0} 处`, `更新图谱，正式信号 ${r.signals ?? 0} 条`, '写日志',
  ]
  const update = patch => {
    const s = load()
    const x = s.runs.find(y => y.label === a.label)
    if (!x || x.phase !== 'running') process.exit(0)  // stopped meanwhile
    Object.assign(x, patch, { pid: process.pid })  // the worker owns its pid; the launcher's own write may race this one
    save(s)
  }
  const graphOk = process.env.ATLAS_FAKE_BAD_GRAPH ? false : process.env.ATLAS_FAKE_GRAPH_NULL ? null : true
  const t0 = Date.now()
  for (let i = 0; i < events.length; i++) {
    await new Promise(res => setTimeout(res, (SECONDS * 1000) / events.length))
    update({ agents_seen: Math.min(AGENTS, i + 2), last_event: events[i], last_log_line: `[fake] ${events[i]}`, calls: (i + 1) * 40, prompt_tokens: (i + 1) * 2_500_000, start_graph_ok: graphOk })
  }
  const result = join(DIR, `${a.label}.record.json`)
  writeFileSync(result, JSON.stringify({ label: a.label, fake: true, replay_of: day.date, model: run.model, read: r.read, layers: ly, signals: r.signals ?? 0, finished: iso() }, null, 2))
  update({ phase: 'done', ended: iso(), agents_done: AGENTS, agents_seen: AGENTS, minutes: Math.round((Date.now() - t0) / 600) / 100, signals: r.signals ?? 0, result, last_event: `完成：读入 ${r.read} 条` })
} else {
  refuse('bad_arguments', '用法：list | start --date D [--model M] [--from <line>] [--dry-run] [--rerun] | status [--label L] | stop --label L | export --label L | audit [--line L]')
}
