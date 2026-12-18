#!/usr/bin/env node
// Fake backtest launcher: the same contract and JSON shapes as the backtest
// team's launcher, for testing the run flow without a model.
//
//   list
//   start --date D --model M --from <line> [--dry-run]
//   status [--label L]
//   stop --label L
//
// Each call prints exactly one line of JSON whose first field is `ok`. A refusal
// is {ok:false, error, detail}. Days come from web/data/runs.js; the main line
// 「主线」 holds an end-of-day snapshot for every day there. A started run
// replays that day's numbers from runs.js over ATLAS_FAKE_SECONDS (default 40 s)
// and, when done, adds that day's snapshot to its own line. It calls no model,
// reads only web/data/runs.js, and never touches a research-agent folder.
// State: $ATLAS_RUN_DIR/fake-launcher.json.

import { spawn } from 'node:child_process'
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

const out = o => { process.stdout.write(JSON.stringify(o) + '\n') }
const refuse = (error, detail, extra = {}) => { out({ ok: false, error, detail, ...extra }); process.exit(0) }
const iso = () => new Date().toISOString()
const prevDay = d => new Date(Date.parse(d + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10)

function args(argv) {
  const a = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i]
    if (x === '--dry-run') a.dryRun = true
    else if (x.startsWith('--')) a[x.slice(2)] = argv[++i]
    else a._.push(x)
  }
  return a
}

function days() {
  const text = readFileSync(join(WEB, 'data', 'runs.js'), 'utf8')
  return JSON.parse(text.slice(text.indexOf('=') + 1).trim().replace(/;\s*$/, '')).runs
    .filter(r => r.done && !r.boot && typeof r.read === 'number' && /^\d{4}-\d{2}-\d{2}$/.test(r.label))
    .map(r => ({ date: r.label, layers: r.layers ?? {}, total: r.read, run: r }))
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
    if (r.phase === 'running' && !young && !(r.pid && alive(r.pid))) { Object.assign(r, { phase: 'failed', ended: iso(), error: '后台进程不在了' }); changed = true }
  }
  if (changed) save(s)
  return s
}

function lines(s, all) {
  const main = { label: MAIN, model: null, days_done: all.map(d => d.date), last_day: all.at(-1)?.date ?? null, running: false, stopped: false, workspace: '(fake)/主线', snapshots: all.map(d => d.date) }
  const launched = s.runs.map(r => ({
    label: r.label, model: r.model, days_done: r.phase === 'done' ? [r.date] : [], last_day: r.phase === 'done' ? r.date : null,
    running: r.phase === 'running', stopped: r.phase === 'stopped', workspace: `(fake)/${r.label}`, snapshots: r.phase === 'done' ? [r.date] : [],
  }))
  return [main, ...launched]
}

const status = r => ({
  ok: true, label: r.label, phase: r.phase, date: r.date, model: r.model, started: r.started, ended: r.ended ?? null,
  agents_done: r.agents_done ?? 0, agents_seen: r.agents_seen ?? 0, calls: r.calls ?? 0, prompt_tokens: r.prompt_tokens ?? 0,
  minutes: r.minutes ?? 0, last_event: r.last_event ?? null, signals: r.signals ?? 0, error: r.error ?? null,
  stop_file: r.stop_file, last_log_line: r.last_log_line ?? null, result: r.result ?? null,
})

const a = args(process.argv.slice(2))
const cmd = a._[0]

if (cmd === 'list') {
  const s = settle(load()), all = days()
  out({
    ok: true,
    days: all.map(d => ({ date: d.date, layers: { field: d.layers.field ?? null, outside: d.layers.outside ?? null, researchers: d.layers.researchers ?? null }, total: d.total })),
    lines: lines(s, all), models: MODELS, parallel: 2,
    launch_runs: s.runs.map(r => ({ label: r.label, date: r.date, model: r.model, running: r.phase === 'running' })),
  })
} else if (cmd === 'start') {
  const all = days(), s = settle(load())
  const day = all.find(d => d.date === a.date)
  if (!day) refuse('no_inbox', `${a.date ?? '（没给 --date）'} 没有收件箱`, { latest_day: all.at(-1)?.date ?? null })
  const m = MODELS.find(x => x.model === a.model)
  if (!m) refuse('model_not_allowed', `模型 ${a.model ?? '（没给 --model）'} 不在允许名单里`)
  const from = lines(s, all).find(l => l.label === a.from)
  if (!from) refuse('no_such_line', `没有 ${a.from ?? '（没给 --from）'} 这条线`)
  const need = prevDay(a.date)
  if (!from.snapshots.includes(need)) refuse('no_start_graph', `${from.label} 没有 ${need} 的日终快照，不能从它开始跑 ${a.date}`)
  const label = `launch-${a.date}-${m.model}`
  if (s.runs.some(r => r.label === label)) refuse('label_exists', `${label} 已经存在`)
  const busy = s.runs.find(r => r.phase === 'running')
  if (busy) refuse('already_running', `已有运行在跑：${busy.label}`)
  const plan = { ok: true, label, date: a.date, model: m.model, quota: m.quota, from: { line: from.label, snapshot: need, files: 3 }, workspace: `(fake)/${label}`, would_run: `fake replay of ${a.date} from ${from.label}@${need}` }
  if (a.dryRun) { out(plan); process.exit(0) }
  const run = {
    label, date: a.date, model: m.model, phase: 'running', started: iso(), agents_seen: AGENTS, agents_done: 0, calls: 0, prompt_tokens: 0, minutes: 0,
    stop_file: join(DIR, `${label}.stop`), last_event: '排队', signals: 0,
  }
  s.runs.push(run)
  save(s)
  const child = spawn(process.execPath, [SELF, '_work', '--label', label], { detached: true, stdio: 'ignore', env: process.env })
  child.unref()
  run.pid = child.pid
  save(s)
  out({
    ...plan, graph_files: 3, state_file: STATE, lock: join(DIR, 'fake.lock'), stop_file: run.stop_file,
    logs: { line: join(DIR, `${label}.line.log`), day: join(DIR, `${label}.day.log`), graph_check: join(DIR, `${label}.check.log`) },
    result: join(DIR, `${label}.record.json`), pid: child.pid, parallel: 2,
  })
} else if (cmd === 'status') {
  const s = settle(load())
  const r = a.label ? s.runs.find(x => x.label === a.label) : (s.runs.find(x => x.phase === 'running') ?? s.runs.at(-1))
  if (!r) a.label ? refuse('no_such_line', `没有 ${a.label} 这次运行`) : out({ ok: true, label: null, phase: null })
  else out(status(r))
} else if (cmd === 'stop') {
  const s = load()
  const r = s.runs.find(x => x.label === a.label)
  if (!r) refuse('no_such_line', `没有 ${a.label ?? '（没给 --label）'} 这次运行`)
  const killed = r.phase === 'running' && !!r.pid && alive(r.pid)
  if (killed) { try { process.kill(r.pid) } catch { /* gone */ } }
  if (r.phase === 'running') Object.assign(r, { phase: 'stopped', ended: iso(), last_event: '主人停止' })
  save(s)
  out({ ok: true, killed, kept: [r.label], status: status(r) })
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
  const t0 = Date.now()
  for (let i = 0; i < events.length; i++) {
    await new Promise(res => setTimeout(res, (SECONDS * 1000) / events.length))
    update({ agents_done: i + 1, last_event: events[i], last_log_line: `[fake] ${events[i]}`, calls: (i + 1) * 40, prompt_tokens: (i + 1) * 2_500_000, minutes: Math.round((Date.now() - t0) / 600) / 100 })
  }
  const result = join(DIR, `${a.label}.record.json`)
  writeFileSync(result, JSON.stringify({ label: a.label, fake: true, replay_of: day.date, model: run.model, read: r.read, layers: ly, signals: r.signals ?? 0, finished: iso() }, null, 2))
  update({ phase: 'done', ended: iso(), signals: r.signals ?? 0, result, last_event: `完成：读入 ${r.read} 条` })
} else {
  refuse('bad_args', '用法：list | start --date D --model M --from <line> [--dry-run] | status [--label L] | stop --label L')
}
