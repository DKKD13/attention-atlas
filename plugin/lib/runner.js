/**
 * Runs: "启动一次运行" through the backtest launcher.
 *
 * The launcher is an external command (config `runCommand`, an argv list, run
 * in `runCwd`) with four subcommands, each printing one line of JSON whose
 * first field is `ok`; a refusal is {ok:false, error, detail}:
 *   list | start --date D --model M --from <line> [--dry-run] | status [--label L] | stop --label L
 * `dev/fake-run.mjs` implements the same contract for tests.
 *
 * What is wired: `list`, `status` and `start --dry-run`, for any launcher.
 * A real `start` and `stop` are not enabled yet; they work only against the
 * fake launcher (`allowStart`). Progress is read only through `status`, never
 * from logs. When a run reaches `done`, the optional `refreshCommand` runs and
 * then the panels reload. This module never writes run results.
 */

import { execFile } from 'node:child_process'

/** Models the agent may pass; the quota label shown to the owner comes from the launcher's `list`. */
export const MODELS = ['kimi-k3.1-pro-highspeed', 'coding-model-pro-1216', 'deepseek-v4.1-flash-1214', 'kimi-for-coding-highspeed']
export const DEFAULT_MODEL = MODELS[0]
export const MAIN_LINE = '主线'
export const SCALE = '一天约 20–60 分钟，约 1700 万–6400 万 prompt tokens'
export const LAYER_NAMES = { researchers: '研究者', field: '研究圈', outside: '外部' }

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

/** Days whose inbox lacks a layer, e.g. no researchers layer. */
export function missingLayers(day) {
  return Object.keys(LAYER_NAMES).filter(k => day?.layers?.[k] === null || day?.layers?.[k] === undefined)
}

export const progressOf = s => (s?.agents_seen > 0 ? Math.round((100 * (s.agents_done ?? 0)) / s.agents_seen) : null)

function run(argv, { cwd, env, timeoutMs }) {
  return new Promise(resolve => {
    execFile(argv[0], argv.slice(1), { cwd, env: { ...process.env, ...env }, timeout: timeoutMs, maxBuffer: 4 << 20 }, (error, stdout, stderr) => {
      resolve({ error, stdout: String(stdout ?? ''), stderr: String(stderr ?? '') })
    })
  })
}

export class Runner {
  constructor({ command, cwd, env = {}, allowStart = false, refreshCommand, refreshCwd, onStatus = () => {}, onFinish = () => {}, onNotice = () => {}, pollMs = 2000, timeoutMs = 60_000 }) {
    this.argv = commandArgv(command)
    this.cwd = cwd
    this.env = env
    this.allowStart = allowStart
    this.refresh = commandArgv(refreshCommand)
    this.refreshCwd = refreshCwd ?? cwd
    this.onStatus = onStatus
    this.onFinish = onFinish
    this.onNotice = onNotice
    this.pollMs = pollMs
    this.timeoutMs = timeoutMs
    this.timer = null
    this.last = null
    this.quota = {}
    this.lastRefresh = null
  }

  /** Call one launcher subcommand; resolves with its JSON, or {ok:false, error, detail}. */
  async call(args) {
    if (!this.argv) return { ok: false, error: 'not_configured', detail: '没有配置 runCommand（回测启动器），查不了也启动不了运行' }
    const { error, stdout, stderr } = await run([...this.argv, ...args], { cwd: this.cwd, env: this.env, timeoutMs: this.timeoutMs })
    const j = parseLauncherOutput(stdout)
    if (j && typeof j === 'object') return j
    return { ok: false, error: 'launcher_failed', detail: `启动器没有输出 JSON${error ? `（${error.message.split('\n')[0]}）` : ''}${stderr ? `：${stderr.trim().slice(0, 300)}` : ''}` }
  }

  async list() {
    const r = await this.call(['list'])
    if (r.ok) for (const m of r.models ?? []) this.quota[m.model] = m.quota
    return r
  }

  status(label) { return this.call(label ? ['status', '--label', String(label)] : ['status']) }

  check({ date, model }) {
    const m = model || DEFAULT_MODEL
    if (!MODELS.includes(m)) return { ok: false, error: 'model_not_allowed', detail: `模型 ${m} 不在允许名单里：${MODELS.join('、')}` }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return { ok: false, error: 'bad_args', detail: '要给日期 date，格式 2026-12-08' }
    return null
  }

  argsFor({ date, model, from }) {
    return ['start', '--date', String(date), '--model', model || DEFAULT_MODEL, '--from', String(from || MAIN_LINE)]
  }

  /** `start --dry-run`: the plan, nothing starts. Wired for every launcher. */
  async dryRun(o) {
    const bad = this.check(o)
    if (bad) return bad
    const r = await this.call([...this.argsFor(o), '--dry-run'])
    if (r.ok && r.model && r.quota) this.quota[r.model] = r.quota
    if (!r.ok) this.onNotice(r.detail ?? r.error)
    return r
  }

  /** A real start: refused unless enabled, confirmed, and nothing else is running. */
  async start(o) {
    if (!this.allowStart) return { ok: false, error: 'not_enabled', detail: '真正启动还没有开放：现在只能查看运行（list / status）和出计划（dry_run）。' }
    const bad = this.check(o)
    if (bad) return bad
    if (o.confirmed !== true) {
      return { ok: false, error: 'needs_confirmation', detail: `还没确认。先告诉主人：日期 ${o.date}、模型 ${o.model || DEFAULT_MODEL}${this.quota[o.model || DEFAULT_MODEL] ? `（${this.quota[o.model || DEFAULT_MODEL]}）` : ''}、规模（${SCALE}），等主人在对话里明确同意后，再带 confirmed=true 启动。` }
    }
    const now = await this.status()
    if (now?.ok && now.phase === 'running') {
      const r = { ok: false, error: 'already_running', detail: `已有运行在跑：${now.label}` }
      this.onNotice(r.detail)
      return r
    }
    const r = await this.call(this.argsFor(o))
    if (!r.ok) this.onNotice(r.error === 'already_running' && !/已有运行在跑/.test(r.detail ?? '') ? `已有运行在跑：${r.detail ?? ''}` : (r.detail ?? r.error))
    else this.poll()
    return r
  }

  async stop(label) {
    if (!this.allowStart) return { ok: false, error: 'not_enabled', detail: '停止运行还没有开放。' }
    const r = await this.call(['stop', '--label', String(label)])
    this.poll()
    return r
  }

  /** Poll status until the current run leaves `running`; on `done`, refresh and reload. */
  poll() {
    clearTimeout(this.timer)
    const tick = async () => {
      const s = await this.status()
      const before = this.last
      if (s?.ok && s.label) { this.last = s; this.onStatus(s) }
      if (s?.ok && s.phase === 'running') { this.timer = setTimeout(tick, this.pollMs); return }
      if (before?.phase === 'running' && s?.ok && s.label === before.label) {
        if (s.phase === 'done' && this.refresh) {
          const { error, stderr } = await run(this.refresh, { cwd: this.refreshCwd, env: this.env, timeoutMs: 10 * 60_000 })
          this.lastRefresh = { at: Date.now(), ok: !error, detail: error ? `${error.message.split('\n')[0]} ${stderr.trim().slice(0, 300)}` : null }
        }
        this.onFinish(s)
      }
    }
    void tick()
  }

  dispose() { clearTimeout(this.timer) }
}
