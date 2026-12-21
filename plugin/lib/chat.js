/**
 * The Atlas conversation: one real DSH session the plugin creates once and finds again, the way DSH Projects keeps a
 * session per project (its lib/driver.js ensureAgent). Opening Atlas to ask something lands in this session, with the
 * Atlas panel beside it, so every question runs on the DSH runtime and stays in the session list.
 */

import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export class AtlasChat {
  /** @param {{ dataDir: string, cwd?: string, title?: string, rename?: (session: unknown, title: string) => unknown }} o */
  constructor({ dataDir, cwd, title = 'Atlas', rename }) {
    this.file = join(dataDir, 'chat.json')
    this.cwd = cwd
    this.title = title
    this.rename = rename
    this.controller = undefined
    this.busy = null
  }

  setController(controller) { this.controller = controller }

  /** Make sure the 投研 workspace exists, so a new session lands in it instead of asking for a workspace. */
  async ensureWorkspace() {
    if (!this.registry || !this.cwd) return null
    if (!existsSync(this.cwd)) mkdirSync(this.cwd, { recursive: true })
    return this.registry.create(this.cwd, '投研')
  }

  saved() {
    try { return JSON.parse(readFileSync(this.file, 'utf8')).sessionId || null } catch { return null }
  }

  /** The Atlas session's id: the saved one when the host still knows it, else a new one. One at a time. */
  async ensure() {
    if (this.busy) return this.busy
    this.busy = this._ensure().finally(() => { this.busy = null })
    return this.busy
  }

  async _ensure() {
    const c = this.controller
    if (!c) throw new Error('DSH 会话服务还没就绪（需要带 dsh-web-app 的 profile）')
    const old = this.saved()
    if (old) {
      try {
        const agent = await c.resolveAgent(old)
        if (agent) {
          if (this.registry && this.cwd) {
            const workspace = await this.registry.create(this.cwd, '投研')
            if (!workspace.sessionIds.includes(old)) await workspace.attachSession(old)
          }
          return old
        }
      } catch { /* gone: make a new one */ }
    }
    const sessionId = `session-${randomUUID()}`
    if (this.cwd && !existsSync(this.cwd)) mkdirSync(this.cwd, { recursive: true })
    const workspace = this.registry && this.cwd ? await this.registry.create(this.cwd, '投研') : null
    const created = await c.create({ sessionId, ...(workspace ? { workspaceId: workspace.id } : this.cwd ? { cwd: this.cwd } : {}) })
    const id = created?.sessionId ?? sessionId
    const agent = await c.resolveAgent(id)
    try { if (this.rename && agent?.session) await this.rename(agent.session, this.title) } catch { /* a title is a nicety */ }
    writeFileSync(this.file, JSON.stringify({ sessionId: id, at: new Date().toISOString() }))
    return id
  }
}
