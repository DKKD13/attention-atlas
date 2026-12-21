/**
 * Page views: which Atlas page the owner opened, and when. One line per view in <dataDir>/pageviews.jsonl:
 *   {"at":"2026-12-21T07:13:40.575Z","kind":"signal","id":"27"}
 * kind is signal (an observation, by number or slug), direction (a technical direction id), person (a researcher id)
 * or item (a library item uid). Nothing else is kept: no text, no selections, no questions.
 *
 * Off switch, per instance: env ATLAS_PAGEVIEWS=0, or a file named pageviews_off in dataDir (checked on every view).
 * Delete the history: delete pageviews.jsonl. A view the page marks as QA (?qa=1) is dropped.
 */

import { appendFileSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'

export const KINDS = ['signal', 'direction', 'person', 'item']
const ID = {
  signal: /^[A-Za-z0-9][A-Za-z0-9-]{0,80}$/,
  direction: /^[A-Za-z0-9][A-Za-z0-9_.-]{0,120}$/,
  person: /^[A-Za-z0-9][A-Za-z0-9_.-]{0,120}$/,
  item: /^[^\s"\\]{1,200}$/,
}
const MAX_BYTES = 20 * 1024 * 1024  // a runaway client stops being logged here instead of filling the disk
const REPEAT_MS = 2000               // the same page reported again within 2 s (a redraw) counts once

export function normalizeView(raw) {
  const kind = String(raw?.kind ?? '')
  const id = String(raw?.id ?? '').trim()
  if (!KINDS.includes(kind) || !ID[kind].test(id)) return undefined
  return { kind, id }
}

export class PageViewLog {
  constructor(dataDir, { now = () => new Date(), env = process.env } = {}) {
    this.dataDir = dataDir
    this.file = join(dataDir, 'pageviews.jsonl')
    this.now = now
    this.env = env
    this.last = null
  }

  enabled() {
    return String(this.env.ATLAS_PAGEVIEWS ?? '').trim() !== '0' && !existsSync(join(this.dataDir, 'pageviews_off'))
  }

  /** @returns {'logged'|'off'|'bad'|'repeat'|'full'} */
  record(raw) {
    if (!this.enabled()) return 'off'
    const v = normalizeView(raw)
    if (!v) return 'bad'
    const t = this.now()
    const key = `${v.kind}:${v.id}`
    if (this.last && this.last.key === key && t - this.last.t < REPEAT_MS) return 'repeat'
    let size = 0
    try { size = statSync(this.file).size } catch { /* no file yet */ }
    if (size > MAX_BYTES) return 'full'
    appendFileSync(this.file, JSON.stringify({ at: t.toISOString(), kind: v.kind, id: v.id }) + '\n')
    this.last = { key, t }
    return 'logged'
  }
}
