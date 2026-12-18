import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Runner, missingLayers, parseLauncherOutput, progressOf } from '../lib/runner.js'
import { describeList, describePlan, describeStart, describeStatus } from '../lib/tools.js'
import { fixtureWeb, tmp } from './helpers.mjs'

const FAKE = resolve(fileURLToPath(new URL('.', import.meta.url)), '../dev/fake-run.mjs')
const sleep = ms => new Promise(r => setTimeout(r, ms))

function fake(seconds = '2') {
  const web = fixtureWeb(), dir = tmp('atlas-runs-')
  const env = { ATLAS_WEB_DIR: web, ATLAS_RUN_DIR: dir, ATLAS_FAKE_SECONDS: seconds }
  const raw = (...args) => execFileSync(process.execPath, [FAKE, ...args], { env: { ...process.env, ...env } }).toString()
  const sh = (...args) => JSON.parse(raw(...args).trim())
  return { web, dir, env, sh, raw }
}

test('fake launcher list: the contract shape, one JSON line, ok first, missing layers visible', () => {
  const { sh, raw } = fake()
  const text = raw('list')
  assert.equal(text.trim().split('\n').length, 1)
  assert.ok(text.startsWith('{"ok":'))
  const l = sh('list')
  for (const k of ['ok', 'days', 'lines', 'models', 'parallel', 'launch_runs']) assert.ok(k in l, k)
  assert.deepEqual(l.days.map(d => d.date), ['2026-12-05', '2026-12-06', '2026-12-07'])  // boot runs are not days
  assert.deepEqual(Object.keys(l.days[0]), ['date', 'layers', 'total'])
  assert.deepEqual(missingLayers(l.days[1]), ['researchers'])
  assert.deepEqual(missingLayers(l.days[0]), [])
  assert.deepEqual(Object.keys(l.lines[0]), ['label', 'model', 'days_done', 'last_day', 'running', 'stopped', 'workspace', 'snapshots'])
  assert.deepEqual(Object.keys(l.models[0]), ['model', 'quota', 'default'])
  assert.equal(l.models.find(m => m.default).model, 'kimi-k3.1-pro-highspeed')
  assert.match(l.models.find(m => m.model === 'kimi-for-coding-highspeed').quota, /主人套餐额度，5 小时上限/)
  assert.ok(!l.models.some(m => /k2\.7|gemini/.test(m.model)))
  assert.match(describeList(l), /2026-12-06（100 条，缺研究者层）/)
})

test('fake launcher start --dry-run and every refusal shape', () => {
  const { sh } = fake()
  const plan = sh('start', '--date', '2026-12-07', '--model', 'deepseek-v4.1-flash-1214', '--from', '主线', '--dry-run')
  assert.deepEqual(Object.keys(plan), ['ok', 'label', 'date', 'model', 'quota', 'from', 'workspace', 'would_run'])
  assert.equal(plan.label, 'launch-2026-12-07-deepseek-v4.1-flash-1214')
  assert.deepEqual(plan.from, { line: '主线', snapshot: '2026-12-06', files: 3 })
  assert.equal(sh('list').launch_runs.length, 0, 'a dry run starts nothing')
  const refusal = (r, error) => { assert.deepEqual(Object.keys(r).slice(0, 3), ['ok', 'error', 'detail']); assert.equal(r.ok, false); assert.equal(r.error, error) }
  const noInbox = sh('start', '--date', '2026-12-20', '--model', 'kimi-k3.1-pro-highspeed', '--from', '主线', '--dry-run')
  refusal(noInbox, 'no_inbox'); assert.equal(noInbox.latest_day, '2026-12-07')
  refusal(sh('start', '--date', '2026-12-07', '--model', 'gemini-4-neon', '--from', '主线', '--dry-run'), 'model_not_allowed')
  refusal(sh('start', '--date', '2026-12-07', '--model', 'kimi-k3.1-pro-highspeed', '--from', '支线', '--dry-run'), 'no_such_line')
  refusal(sh('start', '--date', '2026-12-05', '--model', 'kimi-k3.1-pro-highspeed', '--from', '主线', '--dry-run'), 'no_start_graph')
  assert.deepEqual(sh('status'), { ok: true, label: null, phase: null })
  refusal(sh('stop', '--label', 'nope'), 'no_such_line')
})

test('fake launcher real start: progress via status, already_running, label_exists, done, next day needs the snapshot, stop', async () => {
  const { sh, dir } = fake()
  const started = sh('start', '--date', '2026-12-06', '--model', 'kimi-k3.1-pro-highspeed', '--from', '主线')
  for (const k of ['graph_files', 'state_file', 'lock', 'stop_file', 'logs', 'result', 'pid', 'parallel']) assert.ok(k in started, k)
  assert.equal(started.parallel, 2)
  const busy = sh('start', '--date', '2026-12-07', '--model', 'kimi-k3.1-pro-highspeed', '--from', '主线', '--dry-run')
  assert.equal(busy.error, 'already_running'); assert.match(busy.detail, /已有运行在跑/)
  await sleep(1200)
  const mid = sh('status', '--label', started.label)
  assert.deepEqual(Object.keys(mid), ['ok', 'label', 'phase', 'date', 'model', 'started', 'ended', 'agents_done', 'agents_seen', 'calls', 'prompt_tokens', 'minutes', 'last_event', 'signals', 'error', 'stop_file', 'last_log_line', 'result'])
  assert.equal(mid.phase, 'running'); assert.ok(progressOf(mid) > 0 && progressOf(mid) < 100, `progress ${progressOf(mid)}`)
  for (let i = 0; i < 40 && sh('status', '--label', started.label).phase === 'running'; i++) await sleep(150)
  const end = sh('status', '--label', started.label)
  assert.equal(end.phase, 'done'); assert.equal(progressOf(end), 100)
  assert.ok(existsSync(end.result) && end.result.startsWith(dir))
  assert.equal(JSON.parse(readFileSync(end.result, 'utf8')).read, 100)
  assert.equal(sh('start', '--date', '2026-12-06', '--model', 'kimi-k3.1-pro-highspeed', '--from', '主线', '--dry-run').error, 'label_exists')
  // 12-07 from the new line needs its 12-06 end snapshot, which it now has
  assert.equal(sh('start', '--date', '2026-12-07', '--model', 'coding-model-pro-1216', '--from', started.label, '--dry-run').ok, true)
  const again = sh('start', '--date', '2026-12-07', '--model', 'coding-model-pro-1216', '--from', started.label)
  const stopped = sh('stop', '--label', again.label)
  assert.deepEqual(Object.keys(stopped), ['ok', 'killed', 'kept', 'status'])
  assert.equal(stopped.status.phase, 'stopped')
})

test('Runner against a real-looking launcher: only list, status and dry-run; start and stop not enabled', async () => {
  const { env } = fake()
  const r = new Runner({ command: [process.execPath, FAKE], env })  // allowStart defaults to false
  assert.equal((await r.list()).ok, true)
  assert.equal(r.quota['deepseek-v4.1-flash-1214'], '公司免费端点')
  const plan = await r.dryRun({ date: '2026-12-07' })
  assert.equal(plan.ok, true); assert.equal(plan.model, 'kimi-k3.1-pro-highspeed')
  assert.match(describePlan(plan), /规模：一天约 20–60 分钟/)
  const st = await r.start({ date: '2026-12-07', confirmed: true })
  assert.equal(st.error, 'not_enabled'); assert.match(describeStart(st), /还没有开放/)
  assert.equal((await r.stop('x')).error, 'not_enabled')
  assert.deepEqual((await r.status()), { ok: true, label: null, phase: null })
})

test('Runner with the fake launcher: whitelist, confirmation, busy notice, progress, refresh hook, finish', async () => {
  const { env, dir } = fake()
  const statuses = [], notices = []
  let finished = null
  const marker = `${dir}/refreshed`
  const r = new Runner({ command: [process.execPath, FAKE], env, allowStart: true, pollMs: 150, refreshCommand: ['/bin/sh', '-c', `touch ${marker}`], onStatus: s => statuses.push(s), onFinish: s => { finished = s }, onNotice: t => notices.push(t) })
  assert.equal((await r.start({ date: '2026-12-07', model: 'gemini-4-neon', confirmed: true })).error, 'model_not_allowed')
  const unconfirmed = await r.start({ date: '2026-12-07' })
  assert.equal(unconfirmed.error, 'needs_confirmation'); assert.match(unconfirmed.detail, /20–60 分钟/)
  const go = await r.start({ date: '2026-12-07', confirmed: true })
  assert.equal(go.ok, true)
  const busy = await r.start({ date: '2026-12-06', confirmed: true })
  assert.equal(busy.error, 'already_running'); assert.match(notices.at(-1), /^已有运行在跑/)
  const bad = await r.dryRun({ date: '2026-12-06', model: 'coding-model-pro-1216' })
  assert.equal(bad.error, 'already_running')
  for (let i = 0; i < 60 && !finished; i++) await sleep(150)
  assert.equal(finished?.phase, 'done')
  assert.ok(existsSync(marker), 'refreshCommand ran on done')
  assert.ok(statuses.some(s => s.phase === 'running' && progressOf(s) > 0 && progressOf(s) < 100), 'saw progress')
  assert.match(describeStatus(finished), /已完成/)
  r.dispose()
})

test('Runner without runCommand refuses; output parsing; 429 says stop', async () => {
  const r = new Runner({})
  assert.equal((await r.list()).error, 'not_configured')
  assert.deepEqual(parseLauncherOutput('noise\n{"ok":true,"x":1}\n'), { ok: true, x: 1 })
  assert.equal(parseLauncherOutput('nothing'), undefined)
  assert.match(describeStatus({ ok: false, error: 'launcher_failed', detail: '429 Too Many Requests' }), /不要重试/)
})
