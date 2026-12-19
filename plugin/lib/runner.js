/**
 * Runs: the backtest launcher behind "启动一次运行".
 *
 * The launcher is an external command (config `runCommand`, an argv list, run
 * in `runCwd`). Each subcommand prints one JSON line whose first field is `ok`;
 * a refusal is {ok:false, error, detail}:
 *   list | start --date D [--model M] [--from L] [--dry-run] [--rerun]
 *   status [--label L] | stop --label L | export --label L | audit [--line L]
 * `dev/fake-run.mjs` implements the same contract for tests.
 *
 * Starting is two steps. `plan()` runs the dry run and keeps a pending plan on
 * the host. Only `confirm(planId)` starts it, and it is called from the panel
 * route when the owner clicks 「确认启动」 (a POST that DSH has already checked
 * for the owner's auth cookie). No tool argument can start a run. A real start
 * and stop are off unless `allowStart` is set.
 *
 * Progress is read only through `status`. About a minute after a start the
 * runner checks start_graph_ok: false → stop at once, the run is void; still
 * null after five minutes → tell the owner.
 *
 * When a run reaches `done` and `appendCwd` (the Atlas repo root) is set, the
 * run is merged into the Atlas data: launcher `export --label L`, then
 * `python3 -I scripts/atlas_data.py append <folder of files[0]>` in that repo,
 * whose last stdout line is JSON with `ok` first. The append script builds in
 * a copy and swaps web/data only when everything passed. The result is kept
 * as `lastMerge` and passed to `onMerge`; the panels reload after a merge.
 * `merge(label)` does the same by hand for a done run. Run results are never
 * written here.
 */

import { execFile } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { dirname } from 'node:path'

/** Models the agent may pass; whose quota each uses comes from the launcher. */
export const MODELS = ['kimi-k3.1-pro-highspeed', 'coding-model-pro-1216', 'deepseek-v4.1-flash-1214', 'kimi-for-coding-highspeed']
export const DEFAULT_MODEL = MODELS[0]
export const MAIN_LINE = '主线'
export const SCALE = '一天约 20–60 分钟，约 1700 万–6400 万 prompt tokens'
export const LAYER_NAMES = { researchers: '研究者', field: '研究圈', outside: '外部' }
const PLAN_TTL = 15 * 60_000
/** The merge script, run from the Atlas repo root with the system Python (3.9+). The export folder is appended. */
export const APPEND_COMMAND = ['/usr/bin/python3', '-I', 'scripts/atlas_data.py', 'append']

export function commandArgv(cmd) {
  if (Array.isArray(cmd) && cmd.length) return cmd.map(String)
  return undefined
}

/** The one JSON line a launcher subcommand prints (the last line that parses as an object). */
export function parseLauncherOutput(stdout) {
  for (const l of String(stdout ?? '').trim().split('\n').reverse()) {
    const t = l.trim()
    if (!t.startsWith('{')) continue
    try { return JSON.parse(t) } catch { /* keep looking */ }
  }
  return undefined
}

/** Layers a day's inbox lacks, e.g. no researchers layer. */
export function missingLayers(day) {
  return Object.keys(LAYER_NAMES).filter(k => day?.layers?.[k] === null || day?.layers?.[k] === undefined)
}

/** A UTC time as Beijing time, "12-19 05:21". */
export function beijing(t) {
  const ms = Date.parse(t)
  if (!Number.isFinite(ms)) return null
  return new Date(ms + 8 * 3600_000).toISOString().slice(5, 16).replace('T', ' ')
}

/**
 * The day of the snapshot a plan starts from. The real launcher gives the snapshot's folder
 * (…/graph_snapshots/2026-12-07/after), the fake gives the day; only the day is ever shown.
 */
export function snapshotDay(from) {
  const m = String(from?.snapshot ?? '').match(/\d{4}-\d{2}-\d{2}/g)
  return m ? m.at(-1) : null
}

export const minutesSince = (t, now = Date.now()) => (Number.isFinite(Date.parse(t)) ? Math.max(0, Math.round((now - Date.parse(t)) / 60_000)) : null)

function exec(argv, { cwd, env, timeoutMs }) {
  return new Promise(resolve => {
    execFile(argv[0], argv.slice(1), { cwd, env: { ...process.env, ...env }, timeout: timeoutMs, maxBuffer: 4 << 20 }, (error, stdout, stderr) => {
      resolve({ error, stdout: String(stdout ?? ''), stderr: String(stderr ?? '') })
    })
  })
}

const sleep = ms => new Promise(r => setTimeout(r, ms))

export class Runner {
  constructor({
    command, cwd, env = {}, allowStart = false, appendCwd, appendCommand = APPEND_COMMAND, appendTimeoutMs = 20 * 60_000,
    onStatus = () => {}, onFinish = () => {}, onNotice = () => {}, onPlan = () => {}, onMerge = () => {},
    pollMs = 3000, timeoutMs = 30_000, graphCheckMs = 60_000, graphGiveUpMs = 5 * 60_000, busyRetryMs = 3000,
  }) {
    this.argv = commandArgv(command)
    this.cwd = cwd
    this.env = env
    this.allowStart = allowStart
    this.appendCwd = appendCwd
    this.appendArgv = commandArgv(appendCommand)
    Object.assign(this, { onStatus, onFinish, onNotice, onPlan, onMerge, pollMs, timeoutMs, graphCheckMs, graphGiveUpMs, busyRetryMs, appendTimeoutMs })
    this.lastMerge = null
    this.merging = null
    this.timer = null
    this.watch = null      // { label, startedAt, warnedNull, voided }
    this.last = null
    this.plan = null       // { id, args, dry, at }
    this.quota = {}
  }

  /** Call one launcher subcommand; resolves with its JSON, or {ok:false, error, detail}. */
  async call(args, { timeoutMs = this.timeoutMs } = {}) {
    if (!this.argv) return { ok: false, error: 'not_configured', detail: '没有配置 runCommand（回测启动器），查不了也启动不了运行' }
    const { error, stdout, stderr } = await exec([...this.argv, ...args], { cwd: this.cwd, env: this.env, timeoutMs })
    const j = parseLauncherOutput(stdout)
    if (j && typeof j === 'object') return j
    return { ok: false, error: 'launcher_failed', detail: `启动器没有输出 JSON${error ? `（${error.message.split('\n')[0]}）` : ''}${stderr ? `：${stderr.trim().slice(0, 300)}` : ''}` }
  }

  /** `busy` means the launcher's lock is held for a moment: retry once. */
  async callRetry(args, opts) {
    const r = await this.call(args, opts)
    if (r?.ok === false && r.error === 'busy') { await sleep(this.busyRetryMs); return this.call(args, opts) }
    return r
  }

  async list() {
    const r = await this.call(['list'])
    if (r.ok) for (const m of r.models ?? []) this.quota[m.model] = m.quota
    return r
  }

  /** {ok, runs:[…]}; with a label, the runs with that label. */
  status(label) { return this.call(label ? ['status', '--label', String(label)] : ['status']) }

  /** The run that is going now, or the most recently started one. */
  async current() {
    const s = await this.status()
    if (!s?.ok) return { s, run: null }
    const runs = s.runs ?? []
    const run = runs.find(r => r.phase === 'running') ?? [...runs].sort((a, b) => String(a.started).localeCompare(String(b.started))).at(-1) ?? null
    return { s, run }
  }

  audit(line) { return this.call(line ? ['audit', '--line', String(line)] : ['audit']) }

  async export(label) {
    if (!label) return { ok: false, error: 'bad_arguments', detail: '要给 label' }
    // export writes files on the launcher's side, so it is gated like start and stop
    if (!this.allowStart) return { ok: false, error: 'not_enabled', detail: '导出还没有开放（allowStart 没打开）。' }
    return this.call(['export', '--label', String(label)], { timeoutMs: 120_000 })
  }

  check({ date, model }) {
    const m = model || DEFAULT_MODEL
    if (!MODELS.includes(m)) return { ok: false, error: 'model_not_allowed', detail: `模型 ${m} 不在允许名单里：${MODELS.join('、')}` }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return { ok: false, error: 'bad_arguments', detail: '要给日期 date，格式 2026-12-08' }
    return null
  }

  argsFor({ date, model, from, rerun }) {
    const a = ['start', '--date', String(date), '--model', model || DEFAULT_MODEL]
    if (from) a.push('--from', String(from))
    if (rerun) a.push('--rerun')
    return a
  }

  /**
   * The dry run, kept as the pending plan the owner can confirm in the panel.
   * Returns the launcher's dry-run JSON plus `plan_id` when it is ok.
   */
  async makePlan(o) {
    const bad = this.check(o)
    if (bad) return bad
    const r = await this.callRetry([...this.argsFor(o), '--dry-run'])
    if (!r?.ok) {
      if (r?.error === 'already_running') this.onNotice(/已有运行在跑/.test(r.detail ?? '') ? r.detail : `已有运行在跑：${r.label ?? r.detail ?? ''}`)
      return r
    }
    if (r.model && r.quota) this.quota[r.model] = r.quota
    this.plan = { id: randomBytes(9).toString('base64url'), args: { date: o.date, model: o.model || DEFAULT_MODEL, from: o.from || null, rerun: !!o.rerun }, dry: r, at: Date.now() }
    this.onPlan(this.publicPlan())
    // the agent is told whether a start is open at all, so it does not send the owner to a button that refuses
    return { ...r, plan_id: this.plan.id, enabled: !!this.allowStart }
  }

  publicPlan() {
    const p = this.plan
    if (!p) return null
    const d = p.dry
    return {
      id: p.id, label: d.label, date: d.date, model: d.model, quota: d.quota ?? this.quota[d.model] ?? null, rerun: !!d.rerun,
      // no launcher paths, workspace or command line go to the browser: the line and the snapshot's day only
      from: d.from ? { line: d.from.line ?? null, day: snapshotDay(d.from) } : null,
      warnings: d.warnings ?? [], scale: SCALE, at: p.at, expiresAt: p.at + PLAN_TTL, enabled: !!this.allowStart,
    }
  }

  cancelPlan(id) {
    if (!this.plan || (id && this.plan.id !== id)) return false
    this.plan = null
    this.onPlan(null)
    return true
  }

  /**
   * The owner clicked 「确认启动」 on plan `id`. Only reachable from the panel's
   * authenticated POST. Starts the run with exactly the planned arguments.
   */
  async confirm(id) {
    const p = this.plan
    if (!p || p.id !== id) return { ok: false, error: 'no_plan', detail: '这份计划已经不在了，请让 agent 重新出计划' }
    if (Date.now() - p.at > PLAN_TTL) { this.cancelPlan(id); return { ok: false, error: 'plan_expired', detail: '计划超过 15 分钟没确认，已作废，请重新出计划' } }
    if (!this.allowStart) return { ok: false, error: 'not_enabled', detail: '真正启动还没有开放（allowStart 没打开）。' }
    this.plan = null
    this.onPlan(null)
    const r = await this.callRetry(this.argsFor(p.args), { timeoutMs: 30_000 })
    if (!r?.ok) {
      this.onNotice(r?.error === 'already_running' ? (/已有运行在跑/.test(r.detail ?? '') ? r.detail : `已有运行在跑：${r.label ?? ''}`) : (r?.detail ?? r?.error ?? '启动失败'))
      return r
    }
    this.watch = { label: r.label, startedAt: Date.now(), warnedNull: false, voided: false }
    this.poll()
    return r
  }

  async stop(label) {
    if (!this.allowStart) return { ok: false, error: 'not_enabled', detail: '停止运行还没有开放（allowStart 没打开）。' }
    if (!label) return { ok: false, error: 'bad_arguments', detail: '要给 label' }
    const r = await this.call(['stop', '--label', String(label)], { timeoutMs: 20_000 })
    this.poll()
    return r
  }

  /** start_graph_ok after the first minute: false → stop, the run is void; null for five minutes → tell the owner. */
  async checkGraph(run) {
    const w = this.watch
    if (!w || w.label !== run.label || run.phase !== 'running') return
    const age = Date.now() - w.startedAt
    if (age < this.graphCheckMs) return
    if (run.start_graph_ok === false && !w.voided) {
      w.voided = true
      this.onNotice(`运行 ${run.label} 的起始图谱不对，已停止，这次运行作废`)
      await this.call(['stop', '--label', run.label], { timeoutMs: 20_000 })
    } else if (run.start_graph_ok === null && age >= this.graphGiveUpMs && !w.warnedNull) {
      w.warnedNull = true
      this.onNotice(`运行 ${run.label} 启动 5 分钟了，还没确认起始图谱对不对`)
    }
  }

  /** Poll status until the current run leaves `running`; on `done`, merge it into Atlas (when configured) and reload. */
  poll() {
    clearTimeout(this.timer)
    const tick = async () => {
      const { s, run } = await this.current()
      const before = this.last
      if (run) { this.last = run; this.onStatus(run) }
      if (run?.phase === 'running') {
        await this.checkGraph(run)
        this.timer = setTimeout(tick, this.pollMs)
        return
      }
      if (s?.ok && before?.phase === 'running' && run && run.label === before.label) {
        if (run.phase === 'done' && this.appendCwd) await this.merge(run.label, { auto: true })
        this.onFinish(run)
      }
    }
    void tick()
  }

  /**
   * Merge a done run into the Atlas data: export, then append. Resolves with the merge record:
   * {label, ok, again, day, runs, noCard, unread, error, detail, at, auto}. Only one merge at a time.
   */
  async merge(label, { auto = false } = {}) {
    if (!label) return this.noteMerge({ label: null, ok: false, error: 'bad_arguments', detail: '要给 label', auto })
    if (!this.appendCwd) return this.noteMerge({ label, ok: false, error: 'not_configured', detail: '没有配置 appendCwd（Atlas 仓库的位置），不能并入', auto })
    if (this.merging) return { label, ok: false, error: 'merging', detail: `正在并入 ${this.merging}，等它做完` }
    this.merging = label
    try {
      const ex = await this.call(['export', '--label', String(label)], { timeoutMs: 120_000 })
      if (!ex?.ok) return this.noteMerge({ label, ok: false, step: 'export', error: ex?.error ?? 'export_failed', detail: ex?.detail ?? '导出失败', auto })
      const first = ex.files?.[0]?.path
      if (!first) return this.noteMerge({ label, ok: false, step: 'export', error: 'export_empty', detail: '启动器的导出里没有文件', auto })
      const folder = dirname(first)
      const { error, stdout, stderr } = await exec([...this.appendArgv, folder], { cwd: this.appendCwd, env: {}, timeoutMs: this.appendTimeoutMs })
      const r = parseLauncherOutput(stdout)
      if (!r) return this.noteMerge({ label, ok: false, step: 'append', error: 'append_failed', detail: `并入脚本没有输出 JSON${error ? `（${error.message.split('\n')[0]}）` : ''}${stderr ? `：${stderr.trim().split('\n').slice(-3).join(' ').slice(0, 300)}` : ''}`, auto })
      if (!r.ok) return this.noteMerge({ label, ok: false, step: 'append', error: r.error, detail: r.detail ?? r.error, atlas: r.atlas ?? null, run: r.run ?? null, auto })
      return this.noteMerge({ label, ok: true, again: !!r.again, day: r.label, runs: r.runs, noCard: r.no_card ?? [], unread: r.unread ?? [], auto })
    } finally {
      this.merging = null
    }
  }

  noteMerge(m) {
    this.lastMerge = { ...m, at: Date.now() }
    this.onMerge(this.lastMerge)
    return this.lastMerge
  }

  dispose() { clearTimeout(this.timer) }
}
