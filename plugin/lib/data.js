/**
 * Atlas data on disk, read the way the panel reads it.
 *
 * Every data file is `window.ATLAS_X = {json};`, so the JSON is everything
 * after the first `=`. Files are re-read when their mtime or size changes.
 * The derived model (active signals, their priority and stage) follows
 * `web/app.js`: priority is the agent's own word, found in the group heading,
 * the title bracket or the 加入 line; stage comes from reader.js and falls back
 * to the linked direction's state words. Atlas judges nothing itself, and
 * neither does this module.
 */

import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

export const FILES = { graph: 'graph.js', reader: 'reader.js', runs: 'runs.js', library: 'library.js' }
export const LAYERS = [['researchers', '研究者'], ['field', '研究圈'], ['outside', '外部']]
export const PRIORITIES = [['high', '高优先'], ['mid', '中优先'], ['other', '其他']]
const INSIDE = ['刚出现', '扩散中', '已成默认', '退潮']
const OUTSIDE = ['未见', '刚开始', '已广泛']

/** Parse one `window.ATLAS_X = {...};` file body. */
export function parseDataJs(text) {
  const at = text.indexOf('=')
  if (at < 0) throw new Error('不是 window.ATLAS_X = {...}; 格式')
  return JSON.parse(text.slice(at + 1).trim().replace(/;\s*$/, ''))
}

const plain = t => String(t ?? '').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*\*|`/g, '')
const str = x => (typeof x === 'string' ? x : '')
const uniq = a => [...new Set(a)]
const cut = (t, n) => { t = String(t ?? ''); return t.length > n ? t.slice(0, n) + '…' : t }
const hot = (i, o) => (i === '刚出现' || i === '扩散中') && (o === '未见' || o === '刚开始')

const PRI_AT = [
  [w => w.group, /(?:^|（)((?:中高|高|中|低)优先)/],
  [w => w.title, /（((?:中高|高|中|低)优先)）\s*$/],
  [w => w.fields?.['加入'], /[；;]\s*((?:中高|高|中|低)优先)\s*[。；;]/],
]

/** Build the panel's view of the data: the same signals, priorities and stages it shows. */
export function deriveModel({ graph, reader, runs, library }) {
  if (!graph) throw new Error('graph.js 没有载入')
  const O = graph.objects ?? [], WL = graph.watchlist ?? [], SG = graph.signals ?? []
  const OI = Object.fromEntries(O.map((o, i) => [o.id, i]))
  const RD = reader && reader.label === graph.label ? reader : null
  const writers = RD ? (RD.writers ?? []).map(w => w.id) : []
  const signals = []
  for (const w of WL) {
    const active = /^\d+$/.test(w.num || '') && !/基线/.test(w.group || '')
    if (!active) continue
    const c = RD?.cards?.[w.num]
    const mine = c && c.src_title === w.title ? c : null  // a rewrite made for another title is never shown
    const rd = mine ? writers.map(id => mine[id]).find(Boolean) ?? null : null
    const objects = uniq([...(w.objects ?? []), ...((mine?.objects) ?? []).filter(id => OI[id] !== undefined)])
    const priText = PRI_AT.reduce((got, [from, rx]) => got || ((from(w) || '').match(rx) || [])[1] || '', '')
    const pri = priText === '高优先' ? 'high' : /^中/.test(priText) ? 'mid' : 'other'
    const s = RD?.stage?.items?.[w.num]
    const o = objects.map(id => O[OI[id]]).find(x => x && (x.state || x.outside))
    const inside = s ? s.inside || null : o ? o.state || null : null
    const outside = s ? s.outside || null : o ? o.outside || null : null
    signals.push({
      num: w.num, address: `signal-${w.num}`,
      title: str(rd?.title) || plain(w.title), agentTitle: plain(w.title),
      pri, priText: priText || PRIORITIES.find(p => p[0] === pri)[1], group: w.group ?? '',
      inside, outside, window: hot(inside, outside),
      summary: str(rd?.summary), objects, fields: w.fields ?? {},
    })
  }
  const formal = SG.map(s => ({ id: s.id, address: `signal-${s.id}`, title: plain(s.title), date: s.date ?? '', objects: s.objects ?? [] }))
  const runList = (runs?.runs ?? []).filter(r => r.done && typeof r.read === 'number')
  const run = runList.find(r => r.label === graph.label) ?? null
  const dayAll = RD?.day ?? null
  const day = dayAll ? writers.map(id => dayAll[id]).find(Boolean) ?? Object.values(dayAll)[0] ?? null : null
  const lib = library && library.graph_label === graph.label ? library : null
  return { label: graph.label, objects: O, OI, signals, formal, run, runs: runList, day, library: lib, people: graph.people ?? [] }
}

/** Atlas data from one folder, cached by file mtime and size. */
export class AtlasData {
  constructor(dir) {
    this.dir = dir
    this.cache = new Map()
    this.model = null
    this.stamp = ''
  }

  read(key) {
    const path = join(this.dir, FILES[key])
    let st
    try { st = statSync(path) } catch { return { path, stamp: `${path}:missing`, value: null } }
    const stamp = `${path}:${st.mtimeMs}:${st.size}`
    const hit = this.cache.get(key)
    if (hit && hit.stamp === stamp) return hit
    const entry = { path, stamp, value: parseDataJs(readFileSync(path, 'utf8')) }
    this.cache.set(key, entry)
    return entry
  }

  /** The derived model, rebuilt only when a file changed. */
  get() {
    const parts = Object.fromEntries(Object.keys(FILES).map(k => [k, this.read(k)]))
    const stamp = Object.values(parts).map(p => p.stamp).join('|')
    if (this.model && stamp === this.stamp) return this.model
    this.model = deriveModel(Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, v.value])))
    this.stamp = stamp
    return this.model
  }
}

// ------------------------------------------------------------------ queries (plain Chinese text for the model)

const priName = k => (PRIORITIES.find(p => p[0] === k) ?? PRIORITIES[2])[1]

export function overview(m) {
  const lines = [`Atlas · 运行 ${m.label}`]
  if (m.run) {
    const ly = m.run.layers ?? {}
    lines.push(`读入 ${m.run.read} 条：${LAYERS.map(([k, n]) => `${n} ${ly[k] ?? 0}`).join('，')}。正式发出信号 ${m.run.signals ?? 0} 条；用时 ${m.run.minutes ?? '?'} 分钟。`)
  } else lines.push('这次运行没有读入记录（runs.js 里找不到同一天）。')
  const count = k => m.signals.filter(s => s.pri === k).length
  lines.push(`观察中的信号 ${m.signals.length} 条：${PRIORITIES.map(([k, n]) => `${n} ${count(k)}`).join('，')}；其中前瞻窗口（圈内已在动、外面还少）${m.signals.filter(s => s.window).length} 条。正式信号 ${m.formal.length} 条。`)
  if (m.day) {
    lines.push(`这一天的结论：${m.day.title ?? ''}`)
    if (m.day.summary) lines.push(m.day.summary)
    if (m.day.next) lines.push(`接下来：${m.day.next}`)
  }
  const high = m.signals.filter(s => s.pri === 'high')
  if (high.length) lines.push('高优先信号：', ...high.map(s => `- ${s.num}. ${s.title}（地址 ${s.address}）`))
  return lines.join('\n')
}

export function signal(m, num) {
  const key = String(num ?? '').replace(/^#?signal-/, '').trim()
  const s = m.signals.find(x => x.num === key)
  if (!s) {
    const f = m.formal.find(x => String(x.id) === key)
    if (f) return `正式信号 ${f.id}：${f.title}（${f.date}）\n地址：${f.address}\n技术方向：${f.objects.join('、') || '无'}`
    return `没有编号为 ${key || '（空）'} 的信号。现有编号：${m.signals.map(x => x.num).join('、')}`
  }
  const lines = [
    `信号 ${s.num}：${s.title}`,
    s.agentTitle !== s.title ? `agent 原标题：${s.agentTitle}` : null,
    `级别：${s.priText}（分组：${plain(s.group)}）`,
    `阶段：圈内 ${s.inside ?? '未定'} · 外部 ${s.outside ?? '未定'}${s.window ? ' · 在前瞻窗口' : ''}`,
    `地址：${s.address}`,
    s.summary ? `摘要：${s.summary}` : null,
    s.objects.length ? `技术方向：${s.objects.map(id => `topic-${id}`).join('、')}` : null,
  ]
  for (const k of ['加入', '当前', '本日更新', '还差', '下一触发']) if (s.fields[k]) lines.push(`${k}：${cut(plain(s.fields[k]), 400)}`)
  return lines.filter(Boolean).join('\n')
}

export function listSignals(m, { priority, stage, limit = 50 } = {}) {
  if (priority === 'formal') {
    return m.formal.length ? m.formal.map(f => `- ${f.id}. ${f.title}（${f.date}，${f.address}）`).join('\n') : '这次运行没有正式发出的信号。'
  }
  let rows = m.signals
  const notes = []
  if (priority) {
    if (!PRIORITIES.some(p => p[0] === priority)) return `不认识的级别 ${priority}，可用 high / mid / other / formal`
    rows = rows.filter(s => s.pri === priority)
    notes.push(priName(priority))
  }
  if (stage) {
    const st = String(stage).trim()
    if (st === 'window' || st === '前瞻窗口') rows = rows.filter(s => s.window)
    else if (INSIDE.includes(st)) rows = rows.filter(s => s.inside === st)
    else if (OUTSIDE.includes(st)) rows = rows.filter(s => s.outside === st)
    else if (st === 'unplaced' || st === '未定') rows = rows.filter(s => !s.inside)
    else return `不认识的阶段 ${st}。圈内：${INSIDE.join(' / ')}；外部：${OUTSIDE.join(' / ')}；或 window（前瞻窗口）、unplaced（未定）`
    notes.push(`阶段 ${st}`)
  }
  const head = `${notes.length ? notes.join('，') + '：' : '全部观察中的信号：'}共 ${rows.length} 条`
  const body = rows.slice(0, limit).map(s => `- ${s.num}. ${s.title} · ${s.priText} · 圈内 ${s.inside ?? '未定'} / 外部 ${s.outside ?? '未定'}${s.window ? ' · 前瞻窗口' : ''}`)
  return [head, ...body, rows.length > limit ? `……还有 ${rows.length - limit} 条` : null].filter(Boolean).join('\n')
}

export function topic(m, id) {
  const key = String(id ?? '').replace(/^#?topic-/, '').trim()
  const o = m.objects[m.OI[key]]
  if (!o) {
    const q = key.toLowerCase()
    const hits = q ? m.objects.filter(x => (x.id + ' ' + x.title + ' ' + (x.index?.short ?? '')).toLowerCase().includes(q)).slice(0, 10) : []
    return hits.length
      ? `没有 id 为 ${key} 的技术方向。相近的：\n${hits.map(x => `- topic-${x.id}：${x.index?.short || x.title}`).join('\n')}`
      : `没有 id 为 ${key || '（空）'} 的技术方向。共 ${m.objects.length} 个，例如：${m.objects.slice(0, 8).map(x => x.id).join('、')}`
  }
  const sigs = m.signals.filter(s => s.objects.includes(o.id))
  const tl = (o.timeline ?? []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5)
  return [
    `技术方向：${o.index?.short || o.title}（地址 topic-${o.id}）`,
    `全称：${plain(o.title)}`,
    `圈内状态：${o.state || '未写'}${o.state_text ? ` —— ${cut(plain(o.state_text), 300)}` : ''}`,
    `外部世界：${o.outside || '未写'}${o.outside_text ? ` —— ${cut(plain(o.outside_text), 300)}` : ''}`,
    o.index?.line ? `一句话：${cut(plain(o.index.line), 300)}` : null,
    `时间线 ${o.timeline?.length ?? 0} 条，最近：`,
    ...tl.map(t => `- ${t.date ?? ''} ${cut(plain(t.text ?? t.line ?? t.title ?? ''), 160)}`),
    sigs.length ? `挂在这里的信号：${sigs.map(s => `${s.num}. ${s.title}`).join('；')}` : '没有信号挂在这个方向上。',
  ].filter(Boolean).join('\n')
}

export function library(m, { layer, role, rank, text, limit = 20 } = {}) {
  const L = m.library
  if (!L) return 'library.js 不是这次运行的（或没有载入），资料库查不到。'
  const want = layer ? (LAYERS.find(([k, n]) => k === layer || n === layer) ?? [])[0] : undefined
  if (layer && !want) return `不认识的层 ${layer}，可用 researchers / field / outside（研究者 / 研究圈 / 外部）`
  const q = String(text ?? '').trim().toLowerCase()
  const src = L.sources.filter(s => (!want || s.layer === want) && (!role || s.role === role) && (!rank || s.rank === rank)
    && (!q || (s.name + ' ' + (s.recent ?? []).map(r => r.t).join(' ')).toLowerCase().includes(q)))
  const layerName = k => (LAYERS.find(l => l[0] === k) ?? [k, k])[1]
  const lines = [`资料库（${L.runs.length} 次运行）：符合条件的信息源 ${src.length} 个${[want && layerName(want), role, rank && `地位 ${rank}`, q && `含「${text}」`].filter(Boolean).map(x => ' · ' + x).join('')}`]
  for (const s of src.slice(0, limit)) lines.push(`- ${s.name} · ${layerName(s.layer)} · ${s.role}/${s.rank} · 累计 ${s.n} 条，这次 ${s.cur} 条，最近 ${s.last}`)
  if (src.length > limit) lines.push(`……还有 ${src.length - limit} 个`)
  if (q) {
    const li = LAYERS.findIndex(l => l[0] === want)
    const items = L.items.filter(it => (li < 0 || it[2] === li) && (!role || it[5] === role) && (!rank || it[6] === rank)
      && (`${it[3]} ${it[4]} ${it[8]}`).toLowerCase().includes(q)).slice(0, 10)
    if (items.length) lines.push(`含「${text}」的读入条目（最近 ${items.length} 条）：`, ...items.map(it => `- ${String(it[1]).slice(0, 10)} ${it[4] || it[3]}：${cut(it[8], 100)}（${it[9]}）`))
  }
  lines.push(`可用的角色：${uniq(L.sources.map(s => s.role)).join(' / ')}；地位：${uniq(L.sources.map(s => s.rank)).join(' / ')}`)
  return lines.join('\n')
}

/** Title of whatever an address points at, for atlas_view. */
export function describeAddress(m, item) {
  if (!item) return null
  const sm = String(item).match(/^signal-(.+)$/)
  if (sm) {
    const s = m.signals.find(x => x.num === sm[1]) ?? m.formal.find(x => String(x.id) === sm[1])
    return s ? `信号 ${sm[1]}：${s.title}` : null
  }
  const tm = String(item).match(/^topic-(.+)$/)
  if (tm) { const o = m.objects[m.OI[tm[1]]]; return o ? `技术方向：${o.index?.short || o.title}` : null }
  const pm = String(item).match(/^person-(.+)$/)
  if (pm) { const p = m.people.find(x => x.id === pm[1]); return p ? `研究者：${p.name}` : null }
  return null
}
