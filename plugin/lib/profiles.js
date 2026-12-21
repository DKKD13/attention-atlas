/**
 * atlas_read op=source / op=person: the same facts the page's 信息源分析 (#source-<id>) and 研究员介绍 (#person-<id>)
 * show, as text for the model. Read from the researcher hub's GET API (sources, source, person, items, facets) and the
 * Atlas graph the plugin already holds; nothing is estimated and nothing is written.
 */

const LAYER_ROLE = { researchers: '研究者一手', field: '研究圈', outside: '外部' }
const cut = (t, n) => { t = String(t ?? ''); return t.length > n ? t.slice(0, n) + '…' : t }
const day = t => String(t ?? '').slice(0, 10)

async function get(base, path, params, fetchImpl) {
  const url = new URL(`/api/${path}`, base)
  for (const [k, v] of Object.entries(params ?? {})) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v))
  const r = await fetchImpl(url.href, { signal: AbortSignal.timeout(20_000), redirect: 'error', headers: { accept: 'application/json' } })
  if (r.status === 404) return null
  if (!r.ok) throw new Error(`资料库服务答了 ${r.status}`)
  return r.json()
}

/** `source-semianalysis` or `semianalysis` → `semianalysis`; the same for person-. */
export const bareId = (raw, kind) => String(raw ?? '').trim().replace(/^#/, '').replace(new RegExp(`^${kind}-`), '')

const citedRefs = items => {
  const by = new Map()
  for (const it of items ?? []) for (const c of it.agent_cites ?? []) {
    const r = by.get(c.ref) ?? { ref: c.ref, title: c.title, n: 0 }
    r.n++; by.set(c.ref, r)
  }
  return [...by.values()].sort((a, b) => b.n - a.n)
}
const topVals = (list, n = 6) => (list ?? []).filter(x => x.n && x.value !== 'none').slice(0, n).map(x => `${x.label ?? x.value} ${x.n}`).join('、')

export async function sourceProfile({ base, id, fetchImpl = fetch }) {
  const key = bareId(id, 'source')
  if (!key) return '要给信息源编号，例如 source-semianalysis。编号在面板「资料库 → 信息源」里，或用 atlas_read op=library 查来源名。'
  if (!base) return '这台机器的 Atlas 没有接资料库服务（插件配置里没有 libraryHub），信息源分析读不到。'
  let s = await get(base, 'source', { id: key }, fetchImpl)
  if (!s) {
    const all = await get(base, 'sources', { q: key }, fetchImpl) ?? []
    if (all.length === 1) s = all[0]
    else return all.length ? `没有编号为 ${key} 的信息源。名字相近的：\n${all.slice(0, 8).map(x => `- source-${x.id}：${x.name}`).join('\n')}` : `没有编号为 ${key} 的信息源。`
  }
  const lines = [
    `信息源：${s.name}（地址 source-${s.id}）`,
    `类型 ${s.kind_label ?? s.kind ?? '没写'}；属于 ${LAYER_ROLE[s.layer] ?? s.layer ?? '没写'}；角色 ${s.role ?? '没写'}；分级 ${s.tier ? s.tier + ' 级' : '没有分级'}${s.owner_name ? `；${s.owner_name} 的个人渠道` : ''}`,
    s.note ? `说明：${s.note}` : null,
    s.n_items ? `库里 ${s.n_items} 条，${day(s.first_at)} 到 ${day(s.last_at)}；进过收件箱 ${s.n_read_by_agent} 条；agent 引用 ${s.n_cited} 条。` : '登记了，还没有接入，库里没有它的内容。',
  ]
  if (s.n_items) {
    const [facets, cited, rep] = await Promise.all([
      get(base, 'facets', { source: s.id }, fetchImpl).catch(() => null),
      s.n_cited ? get(base, 'items', { source: s.id, agent: 'cited', limit: 200, snippet: 1 }, fetchImpl).catch(() => null) : null,
      get(base, 'items', { source: s.id, sort: 'cited', limit: 5, snippet: 200 }, fetchImpl).catch(() => null),
    ])
    if (facets) lines.push(`讲得最多的方向：${topVals(facets.direction) || '还没有归类'}；话题：${topVals(facets.topic, 8) || '还没有'}`)
    const refs = citedRefs(cited?.items)
    if (refs.length) lines.push(`agent 引用它的地方：${refs.slice(0, 10).map(r => `${r.ref}（${r.n} 条）`).join('、')}`)
    for (const it of rep?.items ?? []) lines.push(`- ${day(it.published_at)} ${cut(it.title || it.text, 90)}${it.labels?.summary ? `：${cut(it.labels.summary, 160)}` : ''}（lib:${it.uid}）`)
  }
  lines.push(`在面板里看：atlas_open address=source-${s.id}`)
  return lines.filter(Boolean).join('\n')
}

export async function personProfile({ m, base, id, intros = {}, fetchImpl = fetch }) {
  const key = bareId(id, 'person')
  if (!key) return '要给研究者编号，例如 person-lucas-beyer。'
  const ap = (m?.people ?? []).find(p => p.id === key || p.handle === key) ?? null
  const hp = base ? await get(base, 'person', { id: key }, fetchImpl).catch(() => null) : null
  if (!ap && !hp) return base ? `没有编号为 ${key} 的研究者。` : `Atlas 的记录里没有 ${key}，这台机器也没有接资料库服务。`
  const name = ap?.name ?? hp.name
  const intro = intros[key] ?? (ap && intros[ap.id]) ?? (hp && intros[hp.id])
  const pt = hp?.portrait?.data?.summary
  const lines = [
    `研究者：${name}${hp?.name_zh ? `（${hp.name_zh}）` : ''}（地址 person-${ap?.id ?? hp.id}）`,
    intro?.text ? `简介（${intro.by || '来源没写'}${intro.at ? '，' + intro.at : ''}）：${intro.text}` : pt ? `简介（资料库画像）：${pt}` : hp?.profile?.work ? `资料库登记的主要工作：${hp.profile.work}` : '暂无简介。',
    hp ? `机构：${(hp.affiliations ?? []).filter(a => a?.org).slice(0, 3).map(a => [a.org, a.title].filter(Boolean).join(' ')).join('；') || hp.org || '没写'}` : null,
    hp ? `名下资料 ${Object.values(hp.by_channel ?? {}).reduce((n, c) => n + (c.n ?? 0), 0)} 条，报道与访谈 ${hp.about?.n ?? 0} 条。` : null,
    ap ? `agent 在跟的方向：${ap.attention.map(a => `${a.object}${a.depth ? `（${a.depth}）` : ''}`).join('；') || '没有'}` : null,
  ]
  if (hp) {
    const [first, cited] = await Promise.all([
      get(base, 'items', { person: hp.id, content: 'first_hand', limit: 5, snippet: 200 }, fetchImpl).catch(() => null),
      get(base, 'items', { person: hp.id, agent: 'cited', limit: 200, snippet: 1 }, fetchImpl).catch(() => null),
    ])
    const refs = citedRefs(cited?.items)
    if (refs.length) lines.push(`引用了他们材料的地方：${refs.slice(0, 10).map(r => `${r.ref}（${r.n} 条）`).join('、')}`)
    if (first?.items?.length) lines.push('最近的一手工作：', ...first.items.map(it => `- ${day(it.published_at)} ${cut(it.title || it.text, 90)}${it.labels?.summary ? `：${cut(it.labels.summary, 160)}` : ''}（lib:${it.uid}）`))
  }
  lines.push(`在面板里看：atlas_open address=person-${ap?.id ?? hp.id}`)
  return lines.filter(Boolean).join('\n')
}

/** web/data/person-intros.js as an object ({} when it is missing or unreadable). */
export function readIntros(path, readFile) {
  try {
    const m = String(readFile(path, 'utf8')).match(/window\.ATLAS_PERSON_INTROS\s*=\s*(\{[\s\S]*\})\s*;?\s*$/)
    return m ? JSON.parse(m[1]) : {}
  } catch { return {} }
}
