import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chmodSync, cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Runner, beijing, missingLayers, parseLauncherOutput, snapshotDay } from '../lib/runner.js'
import { describeAudit, describeExport, describeList, describePlan, describeStatus, describeStop, mergeText } from '../lib/tools.js'
import { fixtureWeb, tmp } from './helpers.mjs'

const FAKE = resolve(fileURLToPath(new URL('.', import.meta.url)), '../dev/fake-run.mjs')
const REPO = resolve(fileURLToPath(new URL('.', import.meta.url)), '../..')
const sleep = ms => new Promise(r => setTimeout(r, ms))
const STATUS_KEYS = ['label', 'phase', 'date', 'model', 'started', 'ended', 'agents_done', 'agents_seen', 'calls', 'prompt_tokens', 'minutes', 'last_event', 'signals', 'start_graph_ok', 'error', 'reason', 'stop_file', 'last_log_line', 'result']

function fake(seconds = '2', extra = {}) {
  const web = fixtureWeb(), dir = tmp('atlas-runs-')
  const env = { ATLAS_WEB_DIR: web, ATLAS_RUN_DIR: dir, ATLAS_FAKE_SECONDS: seconds, ...extra }
  const raw = (...args) => execFileSync(process.execPath, [FAKE, ...args], { env: { ...process.env, ...env } }).toString()
  const sh = (...args) => JSON.parse(raw(...args).trim())
  return { web, dir, env, sh, raw }
}
const refusal = (r, error) => { assert.deepEqual(Object.keys(r).slice(0, 3), ['ok', 'error', 'detail']); assert.equal(r.ok, false); assert.equal(r.error, error) }

test('fake list: one JSON line, ok first, the contract shape, missing layers visible', () => {
  const { sh, raw } = fake()
  const text = raw('list')
  assert.equal(text.trim().split('\n').length, 1)
  assert.ok(text.startsWith('{"ok":'))
  const l = sh('list')
  assert.deepEqual(Object.keys(l), ['ok', 'days', 'lines', 'models', 'parallel', 'launch_runs'])
  assert.deepEqual(l.days.map(d => d.date), ['2026-12-05', '2026-12-06', '2026-12-07'])
  assert.deepEqual(missingLayers(l.days[1]), ['researchers'])
  assert.deepEqual(Object.keys(l.lines[0]), ['label', 'model', 'days_done', 'last_day', 'running', 'pid', 'stopped', 'workspace', 'snapshots'])  // the real launcher's order (read-only check 2026-12-19)
  assert.deepEqual(Object.keys(l.models[0]), ['model', 'quota', 'default'])
  assert.equal(l.models.find(m => m.default).model, 'kimi-k3.1-pro-highspeed')
  assert.match(l.models.find(m => m.model === 'kimi-for-coding-highspeed').quota, /主人套餐额度/)
  assert.ok(!l.models.some(m => /gemini|k2\.7/.test(m.model)))
  assert.match(describeList(l), /2026-12-06（100 条，缺研究者层）/)
})

test('fake start --dry-run shape, default model, warnings; every refusal shape; status/stop/export/audit when empty', () => {
  const { sh } = fake()
  const plan = sh('start', '--date', '2026-12-07', '--dry-run')
  assert.deepEqual(Object.keys(plan), ['ok', 'dry_run', 'label', 'date', 'model', 'quota', 'rerun', 'from', 'workspace', 'would_run', 'warnings'])
  assert.equal(plan.model, 'kimi-k3.1-pro-highspeed'); assert.equal(plan.label, 'launch-2026-12-07-kimi-k3.1-pro-highspeed')
  assert.deepEqual(Object.keys(plan.from), ['line', 'snapshot', 'digest', 'files'])
  assert.equal(plan.from.line, '主线'); assert.equal(plan.from.snapshot, '2026-12-06')
  assert.deepEqual(plan.warnings, [])
  assert.match(sh('start', '--date', '2026-12-07', '--model', 'deepseek-v4.1-flash-1214', '--dry-run').warnings[0], /变慢/)
  assert.deepEqual(sh('status'), { ok: true, runs: [] }, 'a dry run starts nothing')
  const noInbox = sh('start', '--date', '2026-12-20', '--dry-run'); refusal(noInbox, 'no_inbox'); assert.equal(noInbox.latest_day, '2026-12-07')
  refusal(sh('start', '--date', '2026-12-07', '--model', 'gemini-4-neon', '--dry-run'), 'model_not_allowed')
  refusal(sh('start', '--date', '2026-12-07', '--from', '支线', '--dry-run'), 'no_such_line')
  refusal(sh('start', '--date', '2026-12-05', '--dry-run'), 'no_start_graph')
  refusal(sh('start', '--dry-run'), 'bad_arguments')
  refusal(sh('stop', '--label', 'nope'), 'no_such_label')
  refusal(sh('export', '--label', 'nope'), 'no_such_run')
  assert.equal(sh('audit').ok, true); refusal(sh('audit', '--line', 'nope'), 'no_such_line')
})

test('fake real start: shapes, already_running, progress through status, done, label_exists → rerun, stop, export', async () => {
  const { sh, dir } = fake()
  const started = sh('start', '--date', '2026-12-06')
  for (const k of ['ok', 'label', 'date', 'model', 'quota', 'parallel', 'rerun', 'from', 'pid', 'warnings', 'stop_file', 'result']) assert.ok(k in started, k)
  assert.deepEqual(Object.keys(started.from), ['line', 'snapshot', 'digest', 'graph_files'])
  assert.equal(started.parallel, 2)
  const busy = sh('start', '--date', '2026-12-07', '--dry-run'); refusal(busy, 'already_running'); assert.equal(busy.label, started.label)
  const early = sh('status', '--label', started.label)
  assert.deepEqual(Object.keys(early), ['ok', 'runs']); assert.deepEqual(Object.keys(early.runs[0]), STATUS_KEYS)
  assert.equal(early.runs[0].agents_done, null); assert.equal(early.runs[0].minutes, null); assert.equal(early.runs[0].signals, null)
  await sleep(900)
  const mid = sh('status').runs[0]
  assert.equal(mid.phase, 'running'); assert.ok(mid.agents_seen > 0); assert.equal(mid.start_graph_ok, true)
  assert.match(describeStatus({ ok: true, runs: [mid] }), /已跑 \d+ 分钟，看到 \d 个 agent/)
  for (let i = 0; i < 40 && sh('status').runs[0].phase === 'running'; i++) await sleep(150)
  const end = sh('status').runs[0]
  assert.equal(end.phase, 'done'); assert.equal(end.agents_done, 7); assert.equal(typeof end.minutes, 'number'); assert.equal(end.signals, 0)
  assert.ok(existsSync(end.result) && end.result.startsWith(dir))
  assert.equal(JSON.parse(readFileSync(end.result, 'utf8')).read, 100)
  const again = sh('start', '--date', '2026-12-06', '--dry-run'); refusal(again, 'label_exists'); assert.equal(again.rerun_label, `${started.label}-r2`)
  assert.equal(sh('start', '--date', '2026-12-06', '--rerun', '--dry-run').label, `${started.label}-r2`)
  const ex = sh('export', '--label', started.label)
  assert.deepEqual(Object.keys(ex), ['ok', 'label', 'date', 'files', 'page_untouched'])
  assert.match(describeExport(ex, sh('status')), /模型 kimi-k3\.1-pro-highspeed/)
  // 12-07 from the new line needs its 12-06 end snapshot, which it now has
  const next = sh('start', '--date', '2026-12-07', '--model', 'coding-model-pro-1216', '--from', started.label)
  refusal(sh('export', '--label', next.label), 'not_done')
  const stopped = sh('stop', '--label', next.label)
  assert.deepEqual(Object.keys(stopped), ['ok', 'label', 'killed', 'exited', 'kept', 'status'])
  assert.equal(stopped.status.phase, 'stopped')
  const twice = sh('stop', '--label', next.label)
  assert.deepEqual(Object.keys(twice), ['ok', 'killed', 'already', 'status']); assert.equal(twice.already, 'stopped')
  assert.match(describeStop(twice), /不用停/)
})

test('Runner: plan then confirm is the only way to start; whitelist; not enabled without allowStart', async () => {
  const { env } = fake('3')
  const off = new Runner({ command: [process.execPath, FAKE], env })
  const p0 = await off.makePlan({ date: '2026-12-07' })
  assert.equal(p0.ok, true); assert.ok(p0.plan_id)
  assert.equal(off.publicPlan().enabled, false)
  // the agent must not send the owner to a button that refuses: with allowStart off the plan says so itself
  assert.equal(p0.enabled, false)
  assert.doesNotMatch(describePlan(p0), /请主人在面板顶部点「确认启动」/)
  assert.match(describePlan(p0), /还没有开放/)
  assert.equal((await off.confirm(p0.plan_id)).error, 'not_enabled')
  assert.equal((await off.stop('x')).error, 'not_enabled')
  assert.deepEqual(await off.status(), { ok: true, runs: [] })

  const plans = [], notices = []
  const r = new Runner({ command: [process.execPath, FAKE], env, allowStart: true, pollMs: 150, onPlan: p => plans.push(p), onNotice: t => notices.push(t) })
  assert.equal((await r.makePlan({ date: '2026-12-07', model: 'gemini-4-neon' })).error, 'model_not_allowed')
  const plan = await r.makePlan({ date: '2026-12-07', model: 'deepseek-v4.1-flash-1214' })
  const pub = plans.at(-1)
  assert.equal(pub.id, plan.plan_id); assert.equal(pub.quota, '公司免费端点'); assert.match(pub.warnings[0], /变慢/); assert.match(pub.scale, /20–60 分钟/)
  assert.ok(!JSON.stringify(pub).includes('args'), 'the public plan carries no launcher arguments')
  assert.match(describePlan(plan), /确认启动/); assert.match(describePlan(plan), /提醒：同一个免费端点/)
  assert.equal((await r.confirm('forged')).error, 'no_plan')
  const go = await r.confirm(plan.plan_id)
  assert.equal(go.ok, true); assert.equal(go.model, 'deepseek-v4.1-flash-1214'); assert.equal(plans.at(-1), null)
  assert.equal((await r.confirm(plan.plan_id)).error, 'no_plan', 'a plan starts once')
  const busy = await r.makePlan({ date: '2026-12-06' })
  assert.equal(busy.error, 'already_running'); assert.match(notices.at(-1), /^已有运行在跑/)
  const p2 = await r.makePlan({ date: '2026-12-05' })
  assert.equal(p2.error, 'no_start_graph')
  assert.equal(r.cancelPlan('nope'), false)
  const st = await r.stop(go.label)
  assert.equal(st.ok, true); assert.equal(st.status.phase, 'stopped')
  r.dispose(); off.dispose()
})

test('Runner: progress via status, finish', async () => {
  const { env } = fake('2')
  const statuses = []
  let finished = null
  const r = new Runner({ command: [process.execPath, FAKE], env, allowStart: true, pollMs: 150, onStatus: s => statuses.push(s), onFinish: s => { finished = s } })
  const plan = await r.makePlan({ date: '2026-12-07' })
  assert.equal((await r.confirm(plan.plan_id)).ok, true)
  for (let i = 0; i < 80 && !finished; i++) await sleep(100)
  assert.equal(finished?.phase, 'done')
  assert.equal(r.lastMerge, null, 'no appendCwd: nothing is merged')
  assert.ok(statuses.some(s => s.phase === 'running' && s.agents_seen > 0))
  r.dispose()
})

/** A throwaway copy of this repo's Atlas data and build scripts, as scripts/test_atlas_data.py makes one. */
function atlasCopy() {
  const box = tmp('atlas-repo-')
  for (const d of ['scripts', 'notes', 'data/source', 'web/data']) cpSync(join(REPO, d), join(box, d), { recursive: true, filter: p => !p.includes('__pycache__') })
  return box
}
const headOf = box => JSON.parse(readFileSync(join(box, 'data', 'source', 'index.json'), 'utf8')).head
const graphLabel = box => { const t = readFileSync(join(box, 'web', 'data', 'graph.js'), 'utf8'); return JSON.parse(t.slice(t.indexOf('=') + 1).trim().replace(/;\s*$/, '')).label }

test('merge: a done run is exported and appended to Atlas; re-merge only rebuilds; a run that does not continue is refused verbatim', { skip: !existsSync(join(REPO, 'scripts', 'atlas_data.py')) && 'no scripts/atlas_data.py in this repo', timeout: 240_000 }, async () => {
  const box = atlasCopy()
  const head = headOf(box)
  const next = new Date(Date.parse(head.date + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10)
  const dir = tmp('atlas-runs-')
  const env = { ATLAS_WEB_DIR: join(box, 'web'), ATLAS_RUN_DIR: dir, ATLAS_FAKE_SECONDS: '2', ATLAS_REPO_DIR: box }
  const merges = []
  let finished = null
  const r = new Runner({ command: [process.execPath, FAKE], env, allowStart: true, pollMs: 150, appendCwd: box, onMerge: m => merges.push(m), onFinish: s => { finished = s } })
  // the fake offers the day after the one Atlas shows, from the line it stands on
  const l = await r.list()
  assert.equal(l.days.at(-1).date, next)
  const plan = await r.makePlan({ date: next, from: head.line })
  assert.equal(plan.ok, true, JSON.stringify(plan))
  await r.confirm(plan.plan_id)
  for (let i = 0; i < 300 && !finished; i++) await sleep(100)
  assert.equal(finished?.phase, 'done')
  const m = merges.at(-1)
  assert.equal(m.ok, true, JSON.stringify(m))
  assert.deepEqual([m.label, m.day, m.again, m.auto], [plan.label, next, false, true])
  assert.ok(Array.isArray(m.noCard) && Array.isArray(m.unread))
  assert.deepEqual(headOf(box), { line: plan.label, date: next })
  assert.equal(graphLabel(box), next, 'web/data now shows the new day')
  assert.match(mergeText(m), new RegExp(`已把 ${next} 并进 Atlas.*条信号还没有改写卡片.*条还没判断阶段`))

  // the export has the launcher's shape
  const ex = await r.export(plan.label)
  const exp = JSON.parse(readFileSync(ex.files[0].path, 'utf8'))
  assert.deepEqual(Object.keys(exp), ['generated', 'graph_label', 'graph_final', 'runs', 'launch'])
  assert.deepEqual([exp.launch.from_line, exp.launch.date, exp.launch.start_graph_ok, exp.runs.length], [head.line, next, true, 1])

  // by hand, again: only builds again
  const again = await r.merge(plan.label)
  assert.deepEqual([again.ok, again.again, again.auto], [true, true, false], JSON.stringify(again))

  // a run of a day that does not follow the one Atlas now shows: refused, page data untouched, detail verbatim
  finished = null
  const p2 = await r.makePlan({ date: head.date })
  assert.equal(p2.ok, true, JSON.stringify(p2))
  await r.confirm(p2.plan_id)
  for (let i = 0; i < 300 && !finished; i++) await sleep(100)
  const bad = merges.at(-1)
  assert.deepEqual([bad.ok, bad.error, bad.step], [false, 'not_next', 'append'], JSON.stringify(bad))
  assert.match(bad.detail, new RegExp(`Atlas 现在显示到「${plan.label}」的 ${next}`))
  assert.equal(mergeText(bad), `${p2.label} 没有并进 Atlas（not_next，在并入这一步）：${bad.detail}`)
  assert.equal(graphLabel(box), next, 'a refusal leaves web/data as it was')
  r.dispose()
})

test('merge: not configured, an unknown run, a script that prints no JSON', async () => {
  const { env } = fake('2')
  assert.equal((await new Runner({ command: [process.execPath, FAKE], env }).merge('x')).error, 'not_configured')
  const box = tmp('atlas-none-')
  const r = new Runner({ command: [process.execPath, FAKE], env, appendCwd: box, appendCommand: ['/bin/sh', '-c', 'echo oops; echo boom >&2; exit 1', 'sh'] })
  const unknown = await r.merge('nope')
  assert.deepEqual([unknown.ok, unknown.step, unknown.error], [false, 'export', 'no_such_run'])
  assert.match(mergeText(unknown), /nope 没有并进 Atlas（no_such_run，在导出这一步）：没有 nope 这次运行/)
  // a done run whose append prints no JSON
  const go = new Runner({ command: [process.execPath, FAKE], env, allowStart: true, pollMs: 100 })
  const plan = await go.makePlan({ date: '2026-12-07' })
  await go.confirm(plan.plan_id)
  for (let i = 0; i < 60 && (await go.status(plan.label)).runs[0].phase === 'running'; i++) await sleep(100)
  go.dispose()
  const noJson = await r.merge(plan.label)
  assert.deepEqual([noJson.ok, noJson.error], [false, 'append_failed'])
  assert.match(noJson.detail, /没有输出 JSON.*boom/)
})

test('Runner: start_graph_ok false → stopped at once and the owner told the run is void; null too long → told', async () => {
  {
    const { env } = fake('4', { ATLAS_FAKE_BAD_GRAPH: '1' })
    const notices = []
    const r = new Runner({ command: [process.execPath, FAKE], env, allowStart: true, pollMs: 150, graphCheckMs: 200, onNotice: t => notices.push(t) })
    const plan = await r.makePlan({ date: '2026-12-07' })
    const go = await r.confirm(plan.plan_id)
    for (let i = 0; i < 40 && !notices.some(n => /作废/.test(n)); i++) await sleep(100)
    assert.ok(notices.some(n => /起始图谱不对，已停止，这次运行作废/.test(n)), notices.join('|'))
    await sleep(300)
    const s = await r.status(go.label)
    assert.equal(s.runs[0].phase, 'stopped')
    r.dispose()
  }
  {
    const { env } = fake('4', { ATLAS_FAKE_GRAPH_NULL: '1' })
    const notices = []
    const r = new Runner({ command: [process.execPath, FAKE], env, allowStart: true, pollMs: 150, graphCheckMs: 100, graphGiveUpMs: 300, onNotice: t => notices.push(t) })
    const plan = await r.makePlan({ date: '2026-12-07' })
    const go = await r.confirm(plan.plan_id)
    for (let i = 0; i < 40 && !notices.length; i++) await sleep(100)
    assert.match(notices[0] ?? '', /还没确认起始图谱/)
    await r.stop(go.label)
    r.dispose()
  }
})

test('Runner: busy is retried once; refusals pass detail through; no runCommand; output parsing; Beijing time', async () => {
  const { env } = fake('2', { ATLAS_FAKE_FAIL: 'busy' })
  const r = new Runner({ command: [process.execPath, FAKE], env, busyRetryMs: 50 })
  const t0 = Date.now()
  const b = await r.makePlan({ date: '2026-12-07' })
  assert.equal(b.error, 'busy'); assert.ok(Date.now() - t0 >= 50, 'retried after a pause')
  assert.match(describePlan({ ok: false, error: 'on_battery', detail: '电脑在用电池，不启动' }), /启动器拒绝（on_battery）：电脑在用电池，不启动/)
  assert.match(describePlan({ ok: false, error: 'label_exists', detail: 'x 已经存在', rerun_label: 'x-r2' }), /可以重跑成 x-r2/)
  assert.equal((await new Runner({}).list()).error, 'not_configured')
  assert.deepEqual(parseLauncherOutput('noise\n{"ok":true,"x":1}\n'), { ok: true, x: 1 })
  assert.equal(parseLauncherOutput('nothing'), undefined)
  assert.match(describeStatus({ ok: false, error: 'launcher_failed', detail: '429 Too Many Requests' }), /不要重试/)
  assert.equal(beijing('2026-12-18T21:21:00Z'), '12-19 05:21')
})

// Shapes the real launcher answered with (read-only test, 2026-12-19); paths shortened to /repo.
const REAL_DRY = { ok: true, dry_run: true, label: 'launch-2026-12-08-kimi-k3.1-pro-highspeed', date: '2026-12-08', model: 'kimi-k3.1-pro-highspeed', quota: '公司 free tokens（免费接口）', rerun: false,
  from: { line: '主线', snapshot: '/repo/data/bench/goal_agent/graph_snapshots/2026-12-07/after', files: 101, digest: 'b6c71c0f952673ff' },
  workspace: '/repo/data/bench/goal_agent/tracks/launch-2026-12-08-kimi-k3.1-pro-highspeed/ws', would_run: 'cd /repo/bench/goal_agent/plumbing && GOAL_PROVIDER=x ./track.sh launch-2026-12-08 2026-12-08',
  warnings: ['现在还有 2 条线在跑（coding-model-pro-1216、gemini-4-neon-free），共用接口时会互相拖慢'] }

test('real launcher shapes: the plan shows the snapshot day, never a path, workspace or command line', async () => {
  const dir = tmp('atlas-real-')
  const script = join(dir, 'launcher.sh')
  writeFileSync(script, `#!/bin/sh\necho "$@" >> '${join(dir, 'calls')}'\necho '${JSON.stringify(REAL_DRY)}'\n`)
  chmodSync(script, 0o755)
  const plans = []
  const r = new Runner({ command: [script], onPlan: p => plans.push(p) })
  const p = await r.makePlan({ date: '2026-12-08', from: '主线' })
  assert.equal(p.ok, true)
  assert.equal(snapshotDay(p.from), '2026-12-07')
  assert.equal(snapshotDay({ snapshot: '2026-12-06' }), '2026-12-06')
  assert.equal(snapshotDay({}), null)
  const pub = JSON.stringify(plans.at(-1))
  assert.deepEqual(plans.at(-1).from, { line: '主线', day: '2026-12-07' })
  for (const leak of ['/repo', 'bench', 'track.sh', 'workspace', 'GOAL_']) assert.ok(!pub.includes(leak), `public plan leaks ${leak}`)
  const text = describePlan(p, r.quota)
  assert.match(text, /从「主线」2026-12-07 的日终快照接着跑/)
  assert.match(text, /额度：公司 free tokens（免费接口）/)
  assert.match(text, /启动器的提醒：现在还有 2 条线在跑（coding-model-pro-1216、gemini-4-neon-free），共用接口时会互相拖慢/)
  for (const leak of ['/repo', 'track.sh', 'GOAL_']) assert.ok(!text.includes(leak), `plan text leaks ${leak}`)
  // with allowStart unset, start, stop and export never reach the launcher
  const seen = () => readFileSync(join(dir, 'calls'), 'utf8').trim().split('\n')
  const before = seen().length
  assert.equal((await r.confirm(p.plan_id)).error, 'not_enabled')
  assert.equal((await r.stop('x')).error, 'not_enabled')
  assert.equal((await r.export('x')).error, 'not_enabled')
  assert.equal(describeExport(await r.export('x')), '导出还没有开放（allowStart 没打开）。')
  assert.equal(seen().length, before)
  r.dispose()
})

test('real launcher shapes: audit reads as text; status with no launcher runs; a day without a layer key', () => {
  const audit = { ok: true, lines: [
    { label: '主线', days: [{ date: '2026-11-25', start_files: 35, prev_end_files: null, starts_from_previous_end: null }, { date: '2026-11-26', start_files: 38, prev_end_files: 38, starts_from_previous_end: true }] },
    { label: 'x-fault', days: [{ date: '2026-11-25', start_files: 35, prev_end_files: null, starts_from_previous_end: null }, { date: '2026-11-26', start_files: 30, prev_end_files: 38, starts_from_previous_end: false }] },
  ] }
  const t = describeAudit(audit)
  assert.match(t, /- 主线：有 2 天的起跑图谱（2026-11-25 到 2026-11-26，最后一天不一定跑完.*）；每一天都从前一天的日终图谱开始/)
  assert.match(t, /- x-fault：有 2 天的起跑图谱.*有 1 天不是从前一天的日终图谱开始的：2026-11-26（起始 30 个文件，前一天结束 38 个）/)
  assert.ok(!t.includes('{')); assert.ok(!/\blist\b|op=/.test(t))
  assert.match(describeStatus({ ok: true, runs: [] }), /启动器发起的运行：现在没有/)
  assert.match(describeStatus({ ok: true, runs: [] }, ['coding-model-pro-1216', 'gemini-4-neon-free']), /另外有 2 条运行线在跑，不是从这里发起的.*coding-model-pro-1216、gemini-4-neon-free/)
  assert.match(describeStatus({ ok: true, runs: [] }, []), /其他运行线也都没有在跑/)
  assert.ok(!/op=/.test(describeStatus({ ok: true, runs: [] }, ['x'])))
  const list = { ok: true, days: [], models: [], lines: [{ label: 'coding-model-pro-1216', model: 'coding-model-pro-1216', days_done: ['2026-11-29', '2026-11-30'], last_day: '2026-11-30', running: true, pid: 1, stopped: false, workspace: '/repo/ws', snapshots: '/repo/graph_snapshots' }] }
  assert.match(describeList(list), /coding-model-pro-1216（在跑），跑完 2 天，最新日终快照 2026-11-30/)
  assert.ok(!describeList(list).includes('/repo'))
  list.lines.push({ label: 'x-fault', model: 'm', days_done: ['2026-11-26'], last_day: '2026-11-26', running: false, pid: null, stopped: true, workspace: '/repo/ws2', snapshots: '/repo/s2' })
  assert.match(describeList(list), /x-fault（被停过，没在跑），跑完 1 天/)
  assert.deepEqual(missingLayers({ date: '2026-12-15', layers: { field: 61, outside: 89 }, total: 150 }), ['researchers'])
})
