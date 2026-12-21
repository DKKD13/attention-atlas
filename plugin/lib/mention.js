/**
 * What the conversation's @ menu offers from Atlas, and what the model is given when one is picked.
 * A reference is an Atlas address: signal-13, topic-jepa, or lib:<uid> for one row of the library.
 * Pure functions over the derived model; the library rows come from the hub's own search tool.
 */

import { signal, topic } from './data.js'
import { runHubTool } from './library.js'

const cut = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t }
const PRI_WORD = { high: '高优先', mid: '中优先', other: '观察' }

/** Signals and directions whose words contain every part of q; with no q, the high-priority signals first. */
export function mentionCandidates(m, q = '', limit = 12) {
  const parts = String(q).toLowerCase().split(/\s+/).filter(Boolean)
  const hit = text => parts.every(p => text.toLowerCase().includes(p))
  const out = []
  for (const f of m.formal) if (hit(`${f.title} ${f.id} 信号`)) out.push({ ref: f.address, label: cut(f.title, 48), section: '信号', description: `正式信号 · ${f.date}` })
  const rank = { high: 0, mid: 1, other: 2 }
  for (const s of [...m.signals].sort((a, b) => rank[a.pri] - rank[b.pri])) {
    if (hit(`${s.title} ${s.agentTitle} ${s.num} ${s.objects.join(' ')}`)) out.push({ ref: s.address, label: cut(s.title, 48), section: '观察', description: `${PRI_WORD[s.pri] ?? '观察'} · 编号 ${s.num}` })
  }
  const sigs = out.slice(0, parts.length ? limit : Math.ceil(limit / 2))
  const dirs = []
  for (const o of m.objects) {
    const name = o.index?.short || o.title
    if (hit(`${name} ${o.title} ${o.id}`)) dirs.push({ ref: `topic-${o.id}`, label: cut(name, 48), section: '技术方向', description: [o.state, o.last ? `最近 ${o.last}` : ''].filter(Boolean).join(' · ') })
  }
  return [...sigs, ...dirs.slice(0, limit)].slice(0, limit * 2)
}

/** Library rows for the same menu: the hub's full-text search, a handful of rows. */
export async function mentionLibrary({ base, q, fetchImpl, limit = 6 }) {
  if (!base || !String(q).trim()) return []
  try {
    const res = await runHubTool({ base, name: 'search_items', args: { q: String(q).trim(), limit }, view: 'shown', fetchImpl, timeoutMs: 8000 })
    return (res?.items ?? []).map(it => ({
      ref: `lib:${it.uid}`, section: '资料',
      label: cut(it.title || it.text, 48),
      description: [it.person_name || it.source_name, String(it.published_at ?? '').slice(0, 10)].filter(Boolean).join(' · '),
    }))
  } catch { return [] }
}

/** The Atlas page address a reference opens. */
export function mentionAddress(ref) {
  const r = String(ref ?? '')
  if (r.startsWith('lib:')) return `v=library&pin=${encodeURIComponent(r.slice(4))}`
  return /^(signal|topic)-[\w.:-]+$/.test(r) ? r : null
}

/** What the model reads in place of the chip: the record itself, not just its name. */
export async function mentionText(m, ref, { base, fetchImpl } = {}) {
  const r = String(ref ?? '')
  if (r.startsWith('signal-')) return `[Atlas ${r}]\n${signal(m, r)}`
  if (r.startsWith('topic-')) return `[Atlas ${r}]\n${topic(m, r.slice(6))}`
  if (r.startsWith('lib:')) {
    const uid = r.slice(4)
    if (!base) return `[Atlas 资料库 · uid ${uid}]（这台机器没有接资料库服务，用 library_read 读不到）`
    try {
      const it = await runHubTool({ base, name: 'read_item', args: { uid }, fetchImpl, timeoutMs: 15000 })
      const head = [it.person_name || it.source_name, it.channel, String(it.published_at ?? '').slice(0, 10)].filter(Boolean).join(' · ')
      return `[Atlas 资料库 · uid ${uid}] ${head}${it.title ? `\n标题：${it.title}` : ''}${it.url ? `\n原文：${it.url}` : ''}\n${cut(it.text, 6000)}`
    } catch (error) { return `[Atlas 资料库 · uid ${uid}]（没读到：${error?.message ?? error}；可以用 library_read 再读）` }
  }
  return `[Atlas ${r}]`
}
