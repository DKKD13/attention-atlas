/**
 * What the host and the browser panels share: a change counter for long-polls,
 * the file version that makes panels reload, a queue of commands for the
 * panels (open an address, switch layout), their acknowledgements, and the
 * last view a panel reported. In memory only; nothing here outlives the host.
 */

const ADDRESS = /^[A-Za-z0-9][A-Za-z0-9_-]*$/
const HASH_QUERY = /^v=[a-z]+(&[A-Za-z0-9_-]+=[^&#\s]*)*$/

/** Normalise what an agent passes as an address: `#signal-13`, `signal-13`, `v=library&layer=outside&role=投资分析`. */
export function normalizeAddress(raw) {
  const a = String(raw ?? '').trim().replace(/^#/, '')
  if (ADDRESS.test(a)) return a
  if (HASH_QUERY.test(a)) {
    try { decodeURIComponent(a) } catch { return undefined }
    return a
  }
  return undefined
}

const VIEW = /^[a-z]+$/
const FILTER_KEY = /^[A-Za-z]+$/
/** Filters for Atlas.filter: {key: value | [values]}; values are strings without & # or line breaks. */
export function normalizeFilters(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const out = {}
  for (const [k, v] of Object.entries(raw)) {
    if (!FILTER_KEY.test(k)) return undefined
    const vals = (Array.isArray(v) ? v : String(v ?? '').split(',')).map(x => String(x).trim()).filter(Boolean)
    if (vals.some(x => /[&#\n]/.test(x))) return undefined
    if (vals.length) out[k] = vals
  }
  return out
}

// side: Atlas beside the conversation; full: Atlas page in the main area; wide: the right pane covers the conversation (收起对话)
export const LAYOUTS = ['side', 'full', 'wide']

/**
 * The address of the researcher hub on this machine, so the page in the panel can read the whole store instead of
 * the rows the agent read. Only a loopback http origin is allowed: the store holds material gathered with the
 * owner's own logins, and it must never be asked for over the network.
 */
/** Where the panel's page reaches the researcher hub: the plugin forwards it to libraryHub (see http.js). */
export const LIBRARY_PATH = '/api/atlas/hub'

export function normalizeLibraryHub(raw) {
  const s = String(raw ?? '').trim()
  if (!s) return undefined
  let u
  try { u = new URL(s) } catch { return undefined }
  if (u.protocol !== 'http:') return undefined
  if (!['127.0.0.1', 'localhost', '::1'].includes(u.hostname.replace(/^\[|\]$/g, ''))) return undefined
  if ((u.pathname && u.pathname !== '/') || u.search || u.hash || u.username || u.password) return undefined
  return u.origin
}

export class Hub {
  constructor({ now = () => Date.now(), keep = 50 } = {}) {
    this.now = now
    this.keep = keep
    this.rev = 0
    this.version = 1
    this.seq = 0
    this.commands = []
    this.acks = new Map()
    this.ackWaiters = new Map()
    this.view = null
    this.layout = null
    this.lastPoll = 0
    this.run = null
    this.notice = null
    this.calls = []
    this.noticeSeq = 0
    this.libraryHub = null
    this.notesRev = 0
    this.waiters = new Set()
  }

  changed() {
    this.rev++
    for (const wake of [...this.waiters]) wake()
  }

  bumpVersion(reason) {
    this.version++
    this.lastReload = { at: this.now(), reason }
    this.changed()
  }

  /** Queue a command for every connected panel. */
  command(cmd) {
    const c = { id: ++this.seq, at: this.now(), ...cmd }
    this.commands.push(c)
    if (this.commands.length > this.keep) this.commands.splice(0, this.commands.length - this.keep)
    if (cmd.kind === 'layout') this.layout = cmd.layout
    this.changed()
    return c
  }

  /** Move the reader's page; `note` is shown on the page with 「回到之前」. */
  open(address, note) {
    const a = normalizeAddress(address)
    if (a === undefined) throw new Error(`地址不对：${address}。用 signal-13、topic-jepa、library、overview 这样的名字，或 v=library&layer=outside&role=投资分析 这样的写法`)
    return this.command({ kind: 'open', address: a, note: note ? String(note).slice(0, 120) : null })
  }

  /** Set a view's filters on the page (Atlas.filter). */
  filter(view, filters, note) {
    if (!VIEW.test(String(view ?? ''))) throw new Error(`页面名不对：${view}`)
    const f = normalizeFilters(filters)
    if (f === undefined) throw new Error('筛选条件要写成 {键: 值或值的列表}，值里不能有 & 或 #')
    return this.command({ kind: 'filter', view, filters: f, note: note ? String(note).slice(0, 120) : null })
  }

  setLayout(layout) {
    if (!LAYOUTS.includes(layout)) throw new Error(`布局只能是 ${LAYOUTS.join(' / ')}`)
    return this.command({ kind: 'layout', layout })
  }

  /** A panel says it applied a command; `panels` is how many iframes got it. */
  ack(id, panels) {
    const n = Math.max(0, Number(panels) || 0)
    this.acks.set(id, (this.acks.get(id) ?? 0) + n)
    for (const wake of this.ackWaiters.get(id) ?? []) wake()
  }

  /** Resolve with the number of panels that applied command `id`, after the first ack or the timeout. */
  waitAck(id, ms = 5000) {
    if (this.acks.has(id)) return Promise.resolve(this.acks.get(id))
    return new Promise(resolve => {
      const list = this.ackWaiters.get(id) ?? []
      const done = () => {
        clearTimeout(timer)
        this.ackWaiters.delete(id)
        // give other open browser tabs a moment to add theirs
        setTimeout(() => resolve(this.acks.get(id) ?? 0), 300)
      }
      const timer = setTimeout(() => { this.ackWaiters.delete(id); resolve(this.acks.get(id) ?? 0) }, ms)
      list.push(done)
      this.ackWaiters.set(id, list)
    })
  }

  setView(state, panel) {
    if (!state || typeof state !== 'object') return
    const filters = state.filters && typeof state.filters === 'object' ? JSON.parse(JSON.stringify(state.filters)) : {}
    const blocks = Array.isArray(state.blocks) ? state.blocks.map(String).slice(0, 200) : (this.view?.state.blocks ?? null)
    this.view = { state: { view: state.view ?? null, item: state.item ?? null, run: state.run ?? null, hash: state.hash ?? null, filters, blocks }, panel: panel ?? null, at: this.now() }
    this.changed()
  }

  setRun(run) {
    this.run = run
    this.changed()
  }

  /** The result of the last merge of a run into the Atlas data (export + append), for the strip and the tools. */
  setMerge(merge) {
    this.merge = merge
    this.changed()
  }

  /** The run plan waiting for the owner's 「确认启动」 click in the panel (no secret in it: the token stays on the host). */
  setPlan(plan) {
    this.plan = plan
    this.changed()
  }

  /** Notes, thinking cards or the owner's marks changed: open pages fetch them again (no reload). */
  touchNotes() {
    this.notesRev++
    this.changed()
  }

  /** Remember an agent tool call (last 40). */
  noteCall(call) {
    this.calls.push({ ...call, args: JSON.parse(JSON.stringify(call.args ?? {})) })
    if (this.calls.length > 40) this.calls.splice(0, this.calls.length - 40)
    this.changed()
  }

  /** A short line every panel shows for a few seconds, e.g. 已有运行在跑. */
  say(text) {
    this.notice = { text: String(text).slice(0, 120), at: this.now(), id: ++this.noticeSeq }
    this.changed()
  }

  /** Whether a browser polled recently: a panel may be there to receive a command. */
  online(windowMs = 45_000) {
    return this.now() - this.lastPoll < windowMs
  }

  snapshot(since = 0) {
    this.lastPoll = this.now()
    return {
      rev: this.rev, version: this.version, layout: this.layout,
      commands: this.commands.filter(c => c.id > since),
      lastCommand: this.seq, view: this.view, run: this.run, plan: this.plan ?? null, merge: this.merge ?? null, notice: this.notice, calls: this.calls,
      libraryHub: this.libraryHub ?? null,
      notesRev: this.notesRev,
      // the page asks the store through the plugin's own routes (same origin, behind the DSH login), so it also works
      // when DSH is opened from another machine; libraryHub stays for older panels
      libraryPath: this.libraryHub ? LIBRARY_PATH : null,
    }
  }

  waitForChange(since, signal, ms = 20_000) {
    return new Promise(resolve => {
      if (this.rev !== since) return resolve()
      const done = () => { this.waiters.delete(done); clearTimeout(timer); resolve() }
      const timer = setTimeout(done, ms)
      this.waiters.add(done)
      signal?.addEventListener?.('abort', done, { once: true })
    })
  }

  close() {
    for (const wake of [...this.waiters]) wake()
  }
}
