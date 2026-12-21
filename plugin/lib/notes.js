/**
 * Notes beside the Atlas data: judgements on an observation, a direction or a library item (atlas_note), thinking
 * cards on an observation (atlas_think), and the owner's own marks from the page (自选 and verdicts on signals, which
 * used to live only in the browser's localStorage). One JSON file under the plugin's dataDir, written atomically
 * (temp file + rename). Nothing here touches the Atlas data files in web/data.
 */

import { randomUUID } from 'node:crypto'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const STATUSES = ['待核', '像真信号', '像误报', '其他']
export const AUTHORS = ['agent', 'user']
export const THINK_FIELDS = [['hypothesis', '假设'], ['confirm', '什么能证实'], ['refute', '什么能证伪'], ['next', '下一步查什么']]
const VERDICTS = ['tp', 'fp', 'unsure']
const MAX_REASON = 300
const MAX_FIELD = 400
const MAX_NOTES = 2000

const clean = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n)

/**
 * The thing a note is about, in the panel's own address form: signal-13 (an observation, also 观察 13 / 13 / #signal-13),
 * topic-jepa (a technical direction), lib:<uid> (a library item). Anything else is refused.
 */
export function normalizeTarget(raw) {
  const s = String(raw ?? '').trim().replace(/^#/, '')
  let m
  if ((m = s.match(/^(?:观察\s*|signal-)?(\d{1,5})$/))) return `signal-${m[1]}`
  if (/^topic-[A-Za-z0-9][A-Za-z0-9_.-]{0,80}$/.test(s)) return s
  if ((m = s.match(/^(?:lib|library):(\S{1,200})$/))) return `lib:${m[1]}`
  return undefined
}

const TARGET_HELP = '对象写成 signal-13（观察 13）、topic-jepa（技术方向）或 lib:<uid>（资料库一条）'

export class NoteStore {
  constructor(dataDir, { now = () => new Date() } = {}) {
    this.file = join(dataDir, 'notes.json')
    this.now = now
    this.rev = 0
  }

  read() {
    let d
    try { d = JSON.parse(readFileSync(this.file, 'utf8')) } catch { d = {} }
    return {
      notes: Array.isArray(d.notes) ? d.notes : [],
      thinks: Array.isArray(d.thinks) ? d.thinks : [],
      marks: normalizeMarks(d.marks) ?? { mine: { o: [], p: [] }, verdicts: {}, migrated: false },
    }
  }

  write(d) {
    const tmp = `${this.file}.${process.pid}.${randomUUID().slice(0, 8)}.tmp`
    writeFileSync(tmp, JSON.stringify(d, null, 1))
    renameSync(tmp, this.file)
    this.rev++
    this.onChange?.()
  }

  list(target) {
    const d = this.read()
    const t = target === undefined || target === '' ? undefined : normalizeTarget(target)
    if (target && !t) throw new Error(`对象写法不对：${target}。${TARGET_HELP}`)
    return { notes: t ? d.notes.filter(n => n.target === t) : d.notes, thinks: t ? d.thinks.filter(c => c.target === t) : d.thinks }
  }

  addNote({ target, status, reason, author = 'agent' }) {
    const t = normalizeTarget(target)
    if (!t) throw new Error(`对象写法不对：${target}。${TARGET_HELP}`)
    if (!STATUSES.includes(status)) throw new Error(`判断只能是 ${STATUSES.join(' / ')}`)
    const r = clean(reason, MAX_REASON)
    if (!r) throw new Error('要写一句理由')
    if (!AUTHORS.includes(author)) throw new Error('author 只能是 agent 或 user')
    const d = this.read()
    const note = { id: `n-${randomUUID().slice(0, 8)}`, target: t, status, reason: r, author, at: this.now().toISOString() }
    d.notes.push(note)
    if (d.notes.length > MAX_NOTES) d.notes.splice(0, d.notes.length - MAX_NOTES)
    this.write(d)
    return note
  }

  removeNote(id) {
    const d = this.read()
    const i = d.notes.findIndex(n => n.id === String(id ?? ''))
    if (i < 0) return null
    const [gone] = d.notes.splice(i, 1)
    this.write(d)
    return gone
  }

  /** One thinking card per observation: a call fills or replaces the fields it gives and keeps the others. */
  setThink({ target, author = 'agent', ...fields }) {
    const t = normalizeTarget(target)
    if (!t || !t.startsWith('signal-')) throw new Error(`思考卡只挂在观察上，对象写成 signal-13（观察 13）：${target}`)
    if (!AUTHORS.includes(author)) throw new Error('author 只能是 agent 或 user')
    const d = this.read()
    const old = d.thinks.find(c => c.target === t)
    const card = { ...(old ?? { target: t }) }
    let given = 0
    for (const [k] of THINK_FIELDS) if (fields[k] !== undefined && fields[k] !== null && String(fields[k]).trim()) { card[k] = clean(fields[k], MAX_FIELD); given++ }
    if (!given) throw new Error(`至少写一项：${THINK_FIELDS.map(([k, n]) => `${k}（${n}）`).join('、')}`)
    if (!old && !card.hypothesis) throw new Error('新的思考卡要先写假设（hypothesis）')
    card.author = author
    card.at = this.now().toISOString()
    d.thinks = [...d.thinks.filter(c => c.target !== t), card]
    this.write(d)
    return { card, updated: !!old }
  }

  marks() { return this.read().marks }

  /** The page's marks, replaced whole (the page holds the full set). */
  setMarks(raw) {
    const m = normalizeMarks(raw)
    if (!m) throw new Error('marks 要写成 {mine:{o:[],p:[]}, verdicts:{id:{v,at}}}')
    const d = this.read()
    d.marks = { ...m, migrated: true }
    this.write(d)
    return d.marks
  }

  /** First load of a page that still has marks in localStorage: merge them in once, the store's own entries win. */
  migrate(raw) {
    const d = this.read()
    if (d.marks.migrated) return { marks: d.marks, merged: false }
    const m = normalizeMarks(raw) ?? { mine: { o: [], p: [] }, verdicts: {} }
    d.marks = {
      mine: { o: [...new Set([...d.marks.mine.o, ...m.mine.o])], p: [...new Set([...d.marks.mine.p, ...m.mine.p])] },
      verdicts: { ...m.verdicts, ...d.marks.verdicts },
      migrated: true,
    }
    this.write(d)
    return { marks: d.marks, merged: true }
  }
}

const ID = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,120}$/
function normalizeMarks(raw) {
  if (!raw || typeof raw !== 'object') return undefined
  const ids = a => (Array.isArray(a) ? [...new Set(a.map(String).filter(x => ID.test(x)))].slice(0, 1000) : [])
  const mine = { o: ids(raw.mine?.o), p: ids(raw.mine?.p) }
  const verdicts = {}
  for (const [k, v] of Object.entries(raw.verdicts && typeof raw.verdicts === 'object' ? raw.verdicts : {})) {
    if (!ID.test(k) || !v || !VERDICTS.includes(v.v)) continue
    verdicts[k] = { v: v.v, at: typeof v.at === 'string' ? v.at.slice(0, 40) : null }
  }
  return { mine, verdicts, migrated: raw.migrated === true }
}

const when = iso => { const t = Date.parse(iso); return Number.isFinite(t) ? new Date(t + 8 * 3600_000).toISOString().slice(0, 16).replace('T', ' ') : '?' }
const who = a => (a === 'user' ? '主人' : 'agent')
export const noteLine = n => `- [${n.id}] ${n.target} · ${n.status} · ${n.reason}（${who(n.author)}，${when(n.at)} 北京时间）`
export const thinkText = c => [`${c.target} 的思考卡（${who(c.author)}，${when(c.at)} 北京时间）`, ...THINK_FIELDS.map(([k, n]) => `${n}：${c[k] || '（没写）'}`)].join('\n')
