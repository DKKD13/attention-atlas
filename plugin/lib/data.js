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

export const FILES = { graph: 'graph.js', reader: 'reader.js', runs: 'runs.js', library: 'library.js', libraryItems: 'library-items.js', explore: 'explore.js', obsV2: 'obs-v2.js', obsV2Status: 'obs-v2-status.js', signalV3: 'signal-v3.js' }
export const LAYERS = [['researchers', '研究者'], ['field', '研究圈'], ['outside', '外部']]
export const PRIORITIES = [['high', '高优先'], ['mid', '中优先'], ['other', '其他']]
// the one grade a card shows: 高 / 中 / 低. In order: the card's own priority{level, why}; the agent's priority word
// (高优先 / 中优先 / 中高优先 / 低优先; none written = no word); the card's old alert level (立即提醒 → 高, 进周报 → 中,
// 存档 / 放下 → 低; a v3 card with a 信号 tier and no alert counts as 立即提醒). Nothing at all → 低.
// The reason is priority.why, else alert.why. Mirrored in web/app.js (gradeOf); keep the two in step.
export const ALERT_GRADE = { 立即提醒: '高', 进周报: '中', 存档: '低', 放下: '低' }
const GRADES = ['高', '中', '低']
const asObj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : null)
export function alertLevelOf(card) {
  const a = card ? card.alert : null
  if (asObj(a) && str(a.level).trim()) return str(a.level).trim()
  if (str(a).trim()) return str(a).trim()
  return Array.isArray(card?.tiers) && card.tiers.some(t => t && t.status === '信号') ? '立即提醒' : ''
}
export function gradeOf(card, priText = '') {
  const p = asObj(card?.priority), a = asObj(card?.alert)
  const why = str(p?.why).trim() || str(a?.why).trim()
  const own = (str(p?.level).trim() || str(card?.priority).trim()).replace(/优先$/, '')
  if (GRADES.includes(own)) return { level: own, why, from: 'priority' }
  const w = str(priText).trim()
  if (w) return { level: w === '高优先' ? '高' : /^中/.test(w) ? '中' : '低', why, from: 'agent' }
  const al = ALERT_GRADE[alertLevelOf(card)]
  return al ? { level: al, why, from: 'alert' } : { level: '低', why, from: 'none' }
}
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
// the panel's plain words for the agent's stage words (web/app.js IN_NAME / OUT_NAME / GROUPS): display only,
// the agent's own words stay in inside / outside and in every address (cell=刚出现|未见 …)
export const IN_NAME = { 刚出现: '刚冒头', 扩散中: '正在传开', 已成默认: '已当常识', 退潮: '在降温' }
export const OUT_NAME = { 未见: '还没人报道', 刚开始: '刚开始报道', 已广泛: '已广泛报道' }
export const GROUPS = [
  ['window', '前瞻窗口', '研究圈已传开，媒体还没跟上'],
  ['early', '最早期', '只有研究者在讨论'],
  ['follow', '媒体开始跟进', '研究圈刚冒头，媒体已开始报道'],
  ['common', '已是共识', '研究圈已当常识，或媒体已广泛报道'],
  ['cooling', '热度在退', '研究圈在降温'],
  ['none', '未判断阶段', '两边还没写全'],
]
export const OUT_SCOPE = '「外部」只指收录的分析师、投资机构和科技媒体，没收录到报道不等于没人知道'
/** The one group an observation falls in, from the agent's two stage words (same rule as the panel). */
export function groupOf(i, o) {
  if (i === '退潮') return 'cooling'
  if (i === '已成默认' || o === '已广泛') return 'common'
  if (i === '扩散中' && (o === '未见' || o === '刚开始')) return 'window'
  if (i === '刚出现' && o === '未见') return 'early'
  if (i === '刚出现' && o === '刚开始') return 'follow'
  return 'none'
}
const groupName = id => (GROUPS.find(g => g[0] === id) ?? GROUPS.at(-1))[1]
const hot = (i, o) => groupOf(i, o) === 'window'
const stageLine = s => `研究圈 ${s.inside ? `${IN_NAME[s.inside] ?? s.inside}（原词 ${s.inside}）` : '未定'} · 外部报道 ${s.outside ? `${OUT_NAME[s.outside] ?? s.outside}（原词 ${s.outside}）` : '未定'}`

const PRI_AT = [
  [w => w.group, /(?:^|（)((?:中高|高|中|低)优先)/],
  [w => w.title, /（((?:中高|高|中|低)优先)）\s*$/],
  [w => w.fields?.['加入'], /[；;]\s*((?:中高|高|中|低)优先)\s*[。；;]/],
]

/** Build the panel's view of the data: the same signals, priorities and stages it shows. */
export function deriveModel({ graph, reader, runs, library, libraryItems, explore, obsV2, obsV2Status, signalV3 }) {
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
    const v2c = obsV2 && typeof obsV2 === 'object' && Object.hasOwn(obsV2, w.num) ? obsV2[w.num] : null
    const v2 = v2c && typeof v2c === 'object' && str(v2c.title).trim() && v2c.src_title === w.title ? v2c : null  // observation card v2, same rule as the panel
    const stx = !v2 && obsV2Status && typeof obsV2Status === 'object' && Object.hasOwn(obsV2Status, w.num) ? obsV2Status[w.num] : null
    // an observation rebuilt as a full report (web/data/signal-v3.js), same rule as the panel
    const v3c = signalV3 && typeof signalV3 === 'object' && Object.hasOwn(signalV3, w.num) ? signalV3[w.num] : null
    const v3 = v3c && typeof v3c === 'object' && str(v3c.title).trim() && (!str(v3c.src_title) || v3c.src_title === w.title) ? v3c : null
    const rewrite = v2 || v3 ? '' : stx && stx.group === 'skipped' && stx.src_title === w.title ? 'skipped' : 'writing'  // 这轮没有重写 / 重写中
    const objects = uniq([...(w.objects ?? []), ...((mine?.objects) ?? []).filter(id => OI[id] !== undefined)])
    const priText = PRI_AT.reduce((got, [from, rx]) => got || ((from(w) || '').match(rx) || [])[1] || '', '')
    const pri = priText === '高优先' ? 'high' : /^中/.test(priText) ? 'mid' : 'other'
    const s = RD?.stage?.items?.[w.num]
    const o = objects.map(id => O[OI[id]]).find(x => x && (x.state || x.outside))
    const inside = s ? s.inside || null : o ? o.state || null : null
    const outside = s ? s.outside || null : o ? o.outside || null : null
    signals.push({
      num: w.num, address: `signal-${w.num}`,
      title: str(v3?.title) || str(v2?.title) || str(rd?.title) || plain(w.title), agentTitle: plain(w.title),
      pri, priText: priText || PRIORITIES.find(p => p[0] === pri)[1], grade: gradeOf(v3 || v2, priText), agentGroup: w.group ?? '',
      inside, outside, window: hot(inside, outside), group: groupOf(inside, outside),
      summary: v3 ? str(v3.lede) : v2 ? str(v2.judgment) : str(rd?.summary), objects, fields: w.fields ?? {}, v2, v3, rewrite, rewriteWhy: rewrite === 'skipped' ? str(stx.reason) : '',
    })
  }
  const formal = SG.map(s => ({ id: s.id, address: `signal-${s.id}`, title: plain(s.title), date: s.date ?? '', objects: s.objects ?? [] }))
  const runList = (runs?.runs ?? []).filter(r => r.done && typeof r.read === 'number')
  const run = runList.find(r => r.label === graph.label) ?? null
  const dayAll = RD?.day ?? null
  const day = dayAll ? writers.map(id => dayAll[id]).find(Boolean) ?? Object.values(dayAll)[0] ?? null : null
  const lib = library && library.graph_label === graph.label ? library : null
  const items = libraryItems && libraryItems.graph_label === graph.label ? libraryRows(libraryItems, lib) : null
  const ex = explore && Array.isArray(explore.reports) ? explore : null
  // a full report named by its id (summary.json "id", no observation number): graded by its own priority, newest first
  const byId = signalV3 && typeof signalV3 === 'object' ? Object.entries(signalV3).filter(([k, r]) => !/^\d+$/.test(k) && r && typeof r === 'object' && r.id === k && str(r.title).trim())
    .map(([k, r]) => ({ num: k, address: `signal-${k}`, title: str(r.title), v3: r, grade: gradeOf(r), day: str(r.signal_date) || (Array.isArray(r.timeline) ? r.timeline.filter(t => t && typeof t === 'object') : []).map(t => str(t.date)).reduce((a, d) => (d > a ? d : a), '') || str(r.as_of) }))
    .sort((a, b) => b.day.localeCompare(a.day) || a.num.localeCompare(b.num)) : []
  return { label: graph.label, objects: O, OI, signals, formal, run, runs: runList, day, library: lib, items, people: graph.people ?? [], explore: ex, byId }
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
  lines.push(`在观察 ${m.signals.length} 条（观察 = 可能在变、证据还不够；信号 = 证据够了、正式下结论）：${PRIORITIES.map(([k, n]) => `${n} ${count(k)}`).join('，')}；按阶段分组：${GROUPS.map(([id, n]) => `${n} ${m.signals.filter(s => s.group === id).length}`).join('，')}（前瞻窗口 = 研究圈已传开、媒体还没跟上）。正式信号 ${m.formal.length} 条。${OUT_SCOPE}。`)
  if (m.day) {
    lines.push(`这一天的结论：${m.day.title ?? ''}`)
    if (m.day.summary) lines.push(m.day.summary)
    if (m.day.next) lines.push(`接下来：${m.day.next}`)
  }
  const high = m.signals.filter(s => s.pri === 'high')
  if (high.length) lines.push('高优先的观察：', ...high.map(s => `- ${s.num}. ${s.title}（地址 ${s.address}）`))
  return lines.join('\n')
}

export function signal(m, num) {
  const key = String(num ?? '').replace(/^#?signal-/, '').trim()
  const s = m.signals.find(x => x.num === key) ?? (m.byId ?? []).find(x => x.num === key)
  if (!s) {
    const f = m.formal.find(x => String(x.id) === key)
    if (f) return `正式信号 ${f.id}：${f.title}（${f.date}）\n地址：${f.address}\n技术方向：${f.objects.join('、') || '无'}`
    return `没有编号为 ${key || '（空）'} 的观察或信号。现有编号：${[...m.signals, ...(m.byId ?? [])].map(x => x.num).join('、')}`
  }
  if (s.v3) return signalV3(s)
  if (s.v2) return signalV2(s)
  const lines = [
    `观察 ${s.num}：${s.title}`,
    s.agentTitle !== s.title ? `agent 原标题：${s.agentTitle}` : null,
    `级别：${s.priText}`,
    s.agentGroup ? `agent 原分组标题：${plain(s.agentGroup)}` : null,
    `阶段分组：${groupName(s.group)}（${(GROUPS.find(g => g[0] === s.group) ?? GROUPS.at(-1))[2]}）；${stageLine(s)}`,
    `地址：${s.address}`,
    s.summary ? `摘要：${s.summary}` : null,
    s.objects.length ? `技术方向：${s.objects.map(id => `topic-${id}`).join('、')}` : null,
  ]
  for (const k of ['加入', '当前', '本日更新', '还差', '下一触发']) if (s.fields[k]) lines.push(`${k}：${cut(plain(s.fields[k]), 400)}`)
  return lines.filter(Boolean).join('\n')
}

// observation card v2 (web/data/obs-v2.js): the panel's plain words, with the ladder codes kept for the agent
export const REPL_NAME = { R0: '只有说法', R1: '材料已公开，还没人复测', R2: '同一团队或厂商协助复测过', R3: '另一个团队用同样方法复测过', R4: '另一个团队用不同方法得出同一结论', R5: '已成默认做法，或被别人的产品用上' }
export const OUT_LEVEL_NAME = { E0: '收录的外部来源都没提', E1: '外面知道有这件事', E2: '外面讲清了是怎么回事', E3: '外面引用了关键数字', E4: '外面讲到对公司或产业的影响', E5: '卖方报告或价格已经反映' }
// ladder codes never reach the reader: R3 → 「另一个团队用同样方法复测过」, also inside the card's own sentences
// 「大白话（R3）」: the words are already there, so a bracketed code is dropped, never doubled into 「…」「…」
export const noCodes = t => String(t ?? '').replace(/\s*[（(]\s*[RE][0-5]\s*[）)]/g, '').replace(/ ?\b([RE][0-5])\b ?/g, (all, k) => (REPL_NAME[k] ?? OUT_LEVEL_NAME[k]) ? `「${REPL_NAME[k] ?? OUT_LEVEL_NAME[k]}」` : all)

// an observation rebuilt as a full report: what the panel shows, the report body as plain text, capped
export const V3_BODY_CAP = 12000
const mdPlain = t => String(t ?? '').replace(/\[([^\]]+)\]\((?:[^)\s]+)\)/g, '$1').replace(/\*\*|`/g, '').replace(/^\|?[\s:|-]+\|?\s*$/gm, '').replace(/\n{3,}/g, '\n\n').trim()
export function v3Body(r) {
  const rep = r?.report && typeof r.report === 'object' ? r.report : null
  if (!rep) return ''
  const objs = x => (Array.isArray(x) ? x.filter(y => y && typeof y === 'object') : [])
  const out = []
  for (const sec of objs(rep.sections)) {
    if (sec.steps) {
      out.push(`## ${sec.h}`, rep.steps_intro ? mdPlain(rep.steps_intro) : null)
      for (const st of objs(rep.steps)) out.push(`### ${mdPlain(st.title)}`, mdPlain(st.md), st.source ? `来源：${mdPlain(st.source)}` : null)
    } else out.push(`## ${sec.h}`, mdPlain(sec.md))
  }
  for (const f of objs(rep.folds)) if (f.key !== 'sources' && objs(f.parts).length) out.push(`## ${f.h}`, ...objs(f.parts).flatMap(p => [p.h ? `### ${p.h}` : null, mdPlain(p.md)]))
  return out.filter(Boolean).join('\n\n')
}
function signalV3(s) {
  const r = s.v3
  const objs = x => (Array.isArray(x) ? x.filter(y => y && typeof y === 'object') : [])
  const src = r.sources && typeof r.sources === 'object' ? r.sources : {}
  const body = v3Body(r)
  const lines = [
    r.id === s.num ? `信号 ${s.num}${str(r.eyebrow) ? `（${str(r.eyebrow)}）` : ''}：${r.title}` : `观察 ${s.num}：${r.title}`,
    `地址：${s.address}；在面板里打开：atlas_open address=${s.address}`,
    r.lede ? `导语：${r.lede}` : null,
    objs(r.tiers).length ? `结论：\n${objs(r.tiers).map(t => `- ${str(t.status)}：${str(t.label)}`).join('\n')}` : null,
    [r.signal_date && `信号日 ${r.signal_date}`, r.first_seen && `最早可见 ${r.first_seen}`, r.as_of && `截至 ${r.as_of}`, r.window && `等结果的窗口 ${r.window}`, r.author && `作者 ${r.author}`, r.reviewer && `复核 ${r.reviewer}`,
      (r.id === s.num || r.format === 'v4') && objs(src.groups).some(g => Number.isInteger(g.count) && g.count > 0) ? `来源 ${objs(src.groups).filter(g => Number.isInteger(g.count) && g.count > 0).map(g => `${str(g.kind)} ${g.count}`).join(' · ')}`
        : Number.isInteger(src.opened) ? `来源 ${src.opened} 条打开过，${src.unopened ?? 0} 条没打开` : null].filter(Boolean).join('；') || null,
    objs(r.key_numbers).length ? `关键数字：\n${objs(r.key_numbers).map(k => `- ${str(k.big)}：${str(k.text)}`).join('\n')}` : null,
    objs(r.timeline).length ? `时间线：\n${objs(r.timeline).map(t => `- ${str(t.date)} ${str(t.label)}${str(t.url) ? ` ${t.url}` : ''}`).join('\n')}` : null,
    body ? `报告正文：\n${body.length > V3_BODY_CAP ? body.slice(0, V3_BODY_CAP) + '\n……（正文较长，这里截到 ' + V3_BODY_CAP + ' 字）' : body}` : null,
    `完整报告（含图表和来源台账）在面板上：atlas_open address=${s.address}`,
  ]
  return lines.filter(Boolean).map(noCodes).join('\n')
}

// an observation with a v2 card reads as the card the page shows; the 12-14 card is only a short tail
function signalV2(s) {
  const c = s.v2
  const old = [`级别 ${s.priText}`, s.summary && plain(s.summary) !== plain(c.judgment) ? `摘要：${cut(plain(s.summary), 200)}` : null].filter(Boolean).join('；')
  const lines = [
    `观察 ${s.num}：${str(c.title) || s.title}（新写法的观察卡，和面板上显示的一致）`,
    `阶段分组：${groupName(s.group)}（${(GROUPS.find(g => g[0] === s.group) ?? GROUPS.at(-1))[2]}）；${stageLine(s)}`,
    `地址：${s.address}；完整报告：#v=signals&n=${s.num}&doc=report；来源台账：#v=signals&n=${s.num}&doc=sources`,
    s.objects.length ? `技术方向：${s.objects.map(id => `topic-${id}`).join('、')}` : null,
    ...v2Lines(c, s.address),
    `旧版要点（12-14 版卡片，仅供对照）：${old}`,
  ]
  return lines.filter(Boolean).map(noCodes).join('\n')
}

// 「原话核对：逐字 X · 数字对上 Y · 没找到 Z」 (zero parts left out) when the build sorted the quotes, else 「原话核过 N / M 条」
export function quoteLine(c) {
  const q = c && typeof c.quote_counts === 'object' && c.quote_counts ? c.quote_counts : null
  if (q) { const parts = [['逐字', 'verbatim'], ['数字对上', 'numbers'], ['没找到', 'missing']].filter(([, k]) => Number.isInteger(q[k]) && q[k] > 0).map(([l, k]) => `${l} ${q[k]}`); return parts.length ? `原话核对：${parts.join(' · ')}` : null }
  return Number.isInteger(c?.quotes_verified) ? `原话核过 ${c.quotes_verified}${Number.isInteger(c.quotes_total) ? ` / ${c.quotes_total}` : ''} 条` : null
}

function v2Lines(c, address) {
  const ob = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {})
  const objs = x => (Array.isArray(x) ? x.filter(y => y && typeof y === 'object') : [])
  const lv = (x, names) => { const k = str(ob(x).level); return k ? `${names[k] ?? k}${str(ob(x).note) ? `。${str(ob(x).note)}` : ''}` : '' }
  const cf = ob(c.confidence), rb = ob(c.resolve_by)
  const ev = objs(c.evidence)
  const out = [
    str(c.judgment) ? `判断：${c.judgment}` : null,
    str(cf.level) ? `把握：${cf.level}${str(cf.why) ? `。${cf.why}` : ''}` : null,
    ...objs(c.new_actions).map(a => `新动作：${[a.date, a.who, a.where].filter(x => str(x)).join(' · ')}：${str(a.what)}${str(a.url) ? ` ${a.url}` : ''}`),
    lv(c.replication, REPL_NAME) ? `能不能独立复测：${lv(c.replication, REPL_NAME)}` : null,
    lv(c.outside, OUT_LEVEL_NAME) ? `外面知道多少：${lv(c.outside, OUT_LEVEL_NAME)}` : null,
    ...(Array.isArray(c.counter) ? c.counter.filter(x => str(x)).map(x => `反例：${x}`) : []),
    str(c.why) ? `为什么重要：${c.why}` : null,
    str(c.second_layer) ? `第二层：${c.second_layer}` : null,
    ...objs(c.affected_tickers).map(t => `可能影响的标的：${str(t.ticker)}（${str(t.status) || '未写状态'}）${str(t.why) ? `：${t.why}` : ''}`),
    str(rb.date) || str(rb.right_if) || str(rb.wrong_if) ? `到哪天见分晓：${str(rb.date)}；算对：${str(rb.right_if)}；算错：${str(rb.wrong_if)}` : null,
    ((g) => (g.from === 'priority' || g.from === 'alert' ? `优先级：${g.level}${g.why ? `。${g.why}` : ''}` : null))(gradeOf(c)),
    ev.length ? `依据 ${ev.length} 条（支持 ${ev.filter(e => e.stance === 'support').length} / 质疑 ${ev.filter(e => e.stance === 'oppose').length}）：` : null,
    ...ev.map(e => `- ${[e.date, e.who, e.role].filter(x => str(x)).join(' · ')}${str(e.claim) ? `：${e.claim}` : ''}${str(e.quote) ? `「${e.quote}」` : ''}${e.quote_unverified ? '（原话没能在原文里逐字找到，只给要点）' : ''}${str(e.quote) && e.quote_numbers_only ? '（原文措辞不同，数字一致）' : ''}${str(e.url) ? ` ${e.url}` : ''}`),
    quoteLine(c),
    [str(c.author) && `初稿 ${c.author}`, str(c.reviewer) && `复核 ${c.reviewer}`, str(c.asof) && `材料截至 ${c.asof}`].filter(Boolean).join('，') || null,
    c.files && typeof c.files === 'object' && Object.keys(c.files).length ? `全文（面板 webDir 下）：${Object.values(c.files).join('、')}；在面板里打开这条：atlas_open address=${address}` : null,
  ]
  return out.filter(Boolean)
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
    const g = GROUPS.find(x => x[0] === st || x[1] === st)
    const inWord = INSIDE.includes(st) ? st : Object.keys(IN_NAME).find(k => IN_NAME[k] === st)
    const outWord = OUTSIDE.includes(st) ? st : Object.keys(OUT_NAME).find(k => OUT_NAME[k] === st)
    if (g) rows = rows.filter(s => s.group === g[0])
    else if (inWord) rows = rows.filter(s => s.inside === inWord)
    else if (outWord) rows = rows.filter(s => s.outside === outWord)
    else if (st === 'unplaced' || st === '未定') rows = rows.filter(s => !s.inside)
    else return `不认识的阶段 ${st}。分组：${GROUPS.map(([id, n]) => `${id}（${n}）`).join(' / ')}；圈内原词：${INSIDE.join(' / ')}；外部原词：${OUTSIDE.join(' / ')}；或 unplaced（未定）`
    notes.push(`阶段 ${st}`)
  }
  // reports named by an id come first, newest first; a stage filter keeps them only for unplaced (they have no stage)
  const ids = (m.byId ?? []).filter(s => !priority || s.grade.level === { high: '高', mid: '中', other: '低' }[priority]).filter(() => !stage || ['unplaced', '未定'].includes(String(stage).trim()))
  const idLines = ids.map(s => `- ${s.num}. ${s.title} · 优先级 ${s.grade.level} · 地址 ${s.address}`)
  const head = `${notes.length ? notes.join('，') + '：' : '全部观察：'}共 ${rows.length + ids.length} 条`
  const tail = s => (s.v2 || s.v3 ? '' : s.rewrite === 'skipped' ? ` · 12-14 版，这轮没有重写${s.rewriteWhy ? `（${s.rewriteWhy}）` : ''}` : ' · 12-14 版，重写中')
  const body = rows.slice(0, limit).map(s => `- ${s.num}. ${s.title} · 优先级 ${s.grade.level}${s.v3?.main_tier ? ` · ${s.v3.main_tier}` : ''} · ${groupName(s.group)} · ${stageLine(s)}${tail(s)}`)
  const all = [...idLines, ...body.map(noCodes)], more = rows.length + ids.length - Math.min(limit, all.length)
  return [head, ...all.slice(0, limit), more > 0 ? `……还有 ${more} 条` : null].filter(Boolean).join('\n')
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
    sigs.length ? `挂在这里的观察：${sigs.map(s => `${s.num}. ${s.title}`).join('；')}` : '这个方向上没有观察。',
  ].filter(Boolean).join('\n')
}

// ------------------------------------------------------------------ library items (web/data/library-items.js), filtered the way the page filters them

const LEN = [['s', 200], ['m', 2000], ['l', 20000], ['xl', Infinity]]
const cleanSrc = n => String(n || '').replace(/[，,]\s*仅标题）/, '）').replace(/（仅标题）/, '')
/** The page's facet keys (full names) and what each row has for them. `cited` needs the graph's links and is page-only. */
export const LIBRARY_FACETS = ['layer', 'role', 'rank', 'kind', 'source', 'run', 'length']

/** Rows as the page builds them: [run, time, layer, via, author, role, rank, kind, title, id, chars]. */
function libraryRows(L, lib) {
  const shown = new Map()
  if (lib) for (const s of lib.sources ?? []) if (s.layer !== 'researchers') shown.set(s.name.toLowerCase(), cleanSrc(s.name))
  return (L.rows ?? []).map(r => {
    const layer = LAYERS[r[2]]?.[0] ?? ''
    const author = r[4] || ''
    const source = layer === 'researchers' ? author : shown.get(String(r[3] || '').toLowerCase()) || cleanSrc(r[3])
    const chars = r[10]
    return {
      run: L.runs?.[r[0]] ?? '', time: r[1] || '', layer, source, author, role: r[5] || '', rank: r[6] || '', kind: r[7] || '', title: r[8] || '', id: r[9] || '', chars,
      length: typeof chars === 'number' ? LEN.find(([, top]) => chars <= top)[0] : '',
      hay: `${r[8] || ''} ${author} ${source}`.toLowerCase(),
    }
  })
}

const list = v => (Array.isArray(v) ? v : String(v ?? '').split(',')).map(x => String(x).trim()).filter(Boolean)

/** Filter library items like the page does: values in one facet are OR, facets are AND, q is every word in title/author/source. */
export function filterItems(items, f = {}) {
  const sel = Object.fromEntries(LIBRARY_FACETS.map(k => [k, list(f[k])]))
  sel.layer = sel.layer.map(v => (LAYERS.find(([k, n]) => k === v || n === v) ?? [v])[0])
  const words = String(f.q ?? f.text ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  return items.filter(it => words.every(w => it.hay.includes(w)) && LIBRARY_FACETS.every(k => !sel[k].length || sel[k].includes(it[k])))
}

export function library(m, args = {}) {
  const items = m.items
  if (!items) return 'library-items.js 不是这次运行的（或没有载入），资料库查不到。'
  const { limit = 15 } = args
  const rows = filterItems(items, args)
  const sort = args.sort === 'old' ? (a, b) => a.time.localeCompare(b.time) : args.sort === 'long' ? (a, b) => (b.chars || 0) - (a.chars || 0) : (a, b) => b.time.localeCompare(a.time)
  rows.sort(sort)
  const layerName = k => (LAYERS.find(l => l[0] === k) ?? [k, k])[1]
  const picked = LIBRARY_FACETS.filter(k => list(args[k]).length).map(k => `${k}=${list(args[k]).join(',')}`)
  const q = String(args.q ?? args.text ?? '').trim()
  const count = (k, n = 8) => {
    const c = {}
    for (const r of rows) if (r[k]) c[r[k]] = (c[r[k]] || 0) + 1
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n).map(([v, x]) => `${k === 'layer' ? layerName(v) : v} ${x}`).join('，')
  }
  const lines = [
    `资料库（运行 ${m.label}，共 ${items.length} 条）：符合条件的读入条目 ${rows.length} 条${picked.length || q ? `（${[...picked, q && `q=${q}`].filter(Boolean).join('；')}）` : ''}`,
    rows.length ? `按层：${count('layer')}；按角色：${count('role')}；按地位：${count('rank')}；来源最多：${count('source', 6)}` : null,
    ...rows.slice(0, limit).map(r => `- ${r.time.slice(0, 10)} ${r.source}${r.author && r.author !== r.source ? `（${r.author}）` : ''} · ${r.role}/${r.rank} · ${r.kind}：${cut(r.title, 90)}`),
    rows.length > limit ? `……还有 ${rows.length - limit} 条` : null,
    '筛选键：layer（researchers/field/outside）、role（一手研究/深度拆解/投资分析/传话层）、rank（S/A/B/C/按人定）、kind、source、run、length（s/m/l/xl）、q；多个值用逗号连。在面板里看同样的结果：atlas_open 地址 v=library&layer=…&role=…',
  ]
  return lines.filter(Boolean).join('\n')
}

/** Title of whatever an address points at, for atlas_view. */
export function describeAddress(m, item) {
  if (!item) return null
  const sm = String(item).match(/^signal-(.+)$/)
  if (sm) {
    const s = m.signals.find(x => x.num === sm[1]) ?? m.formal.find(x => String(x.id) === sm[1])
    return s ? `${m.signals.includes(s) ? '观察' : '正式信号'} ${sm[1]}：${s.title}` : null
  }
  const tm = String(item).match(/^topic-(.+)$/)
  if (tm) { const o = m.objects[m.OI[tm[1]]]; return o ? `技术方向：${o.index?.short || o.title}` : null }
  const pm = String(item).match(/^person-(.+)$/)
  if (pm) { const p = m.people.find(x => x.id === pm[1]); return `研究者：${p ? p.name : pm[1]}` }
  const srm = String(item).match(/^source-(.+)$/)
  if (srm) return `信息源分析：${srm[1]}`
  const em = String(item).match(/^explore-(.+)$/)
  if (em) { const r = m.explore?.reports.find(x => x.slug === em[1]); return r ? `独立挖掘报告：${r.title}` : null }
  return null
}

/**
 * 独立挖掘 (web/data/explore.js): the reports' titles, tier lines, conclusions and Atlas addresses; with a report name
 * (or explore-<name>) the one report in full, plus where its page is served.
 */
export function explore(m, which) {
  const ex = m.explore
  if (!ex) return '这一版 Atlas 没有独立挖掘的数据（web/data/explore.js 不在）。'
  const key = String(which ?? '').trim().replace(/^#?explore-/, '')
  const page = r => `reports/r/${r.slug}.html${r.neon ? `（润色版 reports/r/${r.slug}.neon.html）` : ''}`
  if (key) {
    const r = ex.reports.find(x => x.slug === key) ?? ex.reports.find(x => x.title.includes(key))
    if (!r) return `没有叫 ${key} 的报告。共 ${ex.reports.length} 份，例如：${ex.reports.slice(0, 6).map(x => x.slug).join('、')}`
    return [
      `独立挖掘报告：${r.title}（地址 explore-${r.slug}）`,
      `定级：${r.tiers.map(t => t.t).join('；')}`,
      `结论：${r.say}`,
      r.meta.length ? `记录：${r.meta.join('；')}` : null,
      `报告页（面板的 webDir 下）：${page(r)}；全文用文件工具读这个 HTML，或 atlas_open address=explore-${r.slug} 在面板里打开。`,
    ].filter(Boolean).join('\n')
  }
  return [
    `独立挖掘：${ex.reports.length} 份信息探索报告${ex.asOf ? `，截至 ${ex.asOf}` : ''}（地址 explore；阅读版在页面上方，报告站在 ${ex.site}）。`,
    ...ex.reports.map(r => `- ${r.title}（explore-${r.slug}）：${r.tiers[0]?.t ?? ''}。${cut(r.say, 120)}`),
  ].join('\n')
}
