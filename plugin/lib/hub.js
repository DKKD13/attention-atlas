/**
 * What the host and the browser panels share: a change counter for long-polls,
 * the file version that makes panels reload, a queue of commands for the
 * panels (open an address, switch layout), their acknowledgements, and the
 * last view a panel reported. In memory only; nothing here outlives the host.
 */

const ADDRESS = /^[A-Za-z0-9][A-Za-z0-9_-]*$/
const HASH_QUERY = /^v=[a-z]+(&[A-Za-z0-9_-]+=[^&#\s]*)*$/

/** Normalise what an agent passes as an address: `#signal-13`, `signal-13`, `v=people&f=outside`. */
export function normalizeAddress(raw) {
  const a = String(raw ?? '').trim().replace(/^#/, '')
  if (ADDRESS.test(a)) return a
  if (HASH_QUERY.test(a)) {
    try { decodeURIComponent(a) } catch { return undefined }
    // the page's own view names are internal; accept the plain names agents see in addresses
    return a.replace(/^v=([a-z]+)/, (m, v) => `v=${VIEW_NAMES[v] ?? v}`)
  }
  return undefined
}

/** Plain address names → the page's internal view names (web/app.js PLAIN, reversed). */
const VIEW_NAMES = { signals: 'watch', signal: 'watch', topics: 'objects', topic: 'objects', library: 'people', runs: 'log' }

export const LAYOUTS = ['side', 'full']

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

  open(address) {
    const a = normalizeAddress(address)
    if (a === undefined) throw new Error(`地址不对：${address}。用 signal-13、topic-jepa、library-outside、overview 这样的名字，或 v=people&f=outside 这样的写法`)
    return this.command({ kind: 'open', address: a })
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
    this.view = { state: { view: state.view ?? null, item: state.item ?? null, run: state.run ?? null, hash: state.hash ?? null }, panel: panel ?? null, at: this.now() }
    this.changed()
  }

  setRun(run) {
    this.run = run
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
      lastCommand: this.seq, view: this.view, run: this.run, notice: this.notice, calls: this.calls,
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
