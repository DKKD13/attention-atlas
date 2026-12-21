/**
 * The researcher hub's read-only tools as DSH tools, so questions about the whole library are answered by the DSH
 * agent (its runtime, sessions and model) instead of the hub's own assistant. Each tool runs the hub's tool of the same
 * meaning through POST <libraryHub>/api/tool {name, args} (researcher-hub API.md); library_show turns the hub's view into
 * an Atlas library address and opens it in the panel, like atlas_open.
 */

const S = { type: 'string' }
const N = { type: 'string', description: '最多返回几条，数字，默认 20' }
const FILTERS = {
  type: 'string',
  description: '更多筛选，JSON 对象，键和资料库页面相同：layer（researchers/field/outside）、role、tier、source（信息源 id）、about（报道这个人的）、' +
    'direction、topic（话题标签，先用 library_facets 查准确写法）、content（first_hand/teardown/tutorial/opinion/interview/relay/promo/conversation/other）、' +
    'substance（2 有可核对的一手细节 / 1 / 0）、agent（read/unread/cited）、run、cited_by、kind。多个值用英文逗号连。',
}
const TIME = { since: { ...S, description: 'YYYY-MM-DD' }, until: { ...S, description: 'YYYY-MM-DD' } }
const CITE = '回答里引用某一条时写出它的 uid，用户可以让你用 library_show 把它钉在面板最上面。用户贴进来的「[Atlas 资料库 · 当前筛选 v=library&…]」是他面板上的筛选，键可以原样放进 filters 或对应参数。'

// DSH tool name → [hub tool name, description, parameters]
export const LIBRARY_TOOLS = {
  library_search: ['search_items', `在资料库全部内容（研究者本人的帖子、论文、博客，研究圈和外部信息源）里全文检索。中英文都可以，空格分开的词同时出现。返回 uid、时间、人、渠道、标题、片段。不需要关键词时用 library_list。${CITE}`,
    { q: { ...S, required: true, description: '关键词' }, person: { ...S, description: '研究员 id（先用 library_people 查）' }, channel: S, ...TIME, include_reposts: { type: 'boolean' }, limit: N, filters: FILTERS }],
  library_list: ['list_items', `按时间倒序列资料库的内容，不需要关键词。用于「某人最近发了什么」「某个渠道或信息源最近有什么」。${CITE}`,
    { person: S, channel: S, ...TIME, include_reposts: { type: 'boolean' }, status: { ...S, description: '只看这些名单状态的人' }, limit: N, filters: FILTERS }],
  library_read: ['read_item', '按 uid 读一条记录和开头最多 12000 个字符。若 truncated 为真或正文短于 length，使用 library_passage 按原句或位置续读。回答前要引用原话时先读。用户贴进来的「[Atlas 资料库 · uid …]」说的就是这一条。',
    { uid: { ...S, required: true } }],
  library_passage: ['item', '按 uid 读现库正文的一段，最多 3500 字符。可给原句 quote 查首次出现处的上下文，或给位置 offset 继续读。按 nextOffset 续读，直到它为 null。收录文本不一定是全文，不能代表历史版本。',
    { uid: { ...S, required: true }, offset: { ...S, description: '从第几个字符开始，从 0 计。与 quote 二选一。' }, quote: { ...S, description: '要逐字查找的原句，最多 400 个字符。' } }],
  library_people: ['search_people', '列出资料库里的研究员：id、名字、机构、方向、名单状态、各渠道条数、最近一条的时间。所有参数可选。',
    { q: { ...S, description: '名字、机构或方向里的关键词' }, status: { ...S, description: 'current/candidate/watch/official/removed，逗号分隔' }, group: { ...S, description: '方向分组' }, region: { ...S, description: '海外 或 国内' }, channel: S, limit: N }],
  library_person: ['get_person', '读一个研究员的完整档案：机构、入选依据、全部渠道账号和核实程度、每个渠道抓到的条数和覆盖时间。',
    { id: { ...S, required: true } }],
  library_sources: ['search_sources', '列出不属于某一个人的信息源（实验室博客、通讯、分析师、媒体、论文榜、仓库发版等），带层、角色、分级、条数、最近一条时间、研究 agent 读过和引用的条数。',
    { q: S, layer: S, role: S, tier: S, region: S, kind: { ...S, description: 'lab/blog/newsletter/podcast/forum/analyst/vc/media/papers/releases' }, limit: N }],
  library_activity: ['activity', '统计一段时间内按人、按渠道或按信息源的条数，找最近最活跃的人或渠道。',
    { by: { ...S, required: true, enum: ['person', 'channel', 'source'] }, ...TIME, status: S, limit: N, filters: FILTERS }],
  library_facets: ['facets', '看一批内容在各维度上的条数：话题标签、方向、内容类型、信息量、渠道、类型。按话题筛之前先用它查标签的准确写法。',
    { person: S, channel: S, ...TIME, include_reposts: { type: 'boolean' }, dims: { ...S, description: '逗号分隔：topic,direction,content,substance,channel,kind,person,source' }, filters: FILTERS }],
  library_show: ['show_on_page', '把用户面板上的资料库切到一批内容（某个人、可选某个渠道，或全部按条件筛），uid 给出时把那一条钉在最上面。用户多半想自己逐条看时用；只回答一个事实时不要切。',
    { person: S, channel: S, q: S, ...TIME, status: S, group: S, region: S, no_reposts: { type: 'boolean' }, uid: { ...S, description: '钉在最上面的一条' }, note: { ...S, required: true, description: '给用户看的一句话，说面板上现在是什么' }, filters: FILTERS }],
}

/** The args the hub tool takes: the named fields, the filters JSON spread in, nothing empty. */
export function hubArgs(args) {
  const out = {}
  for (const [k, v] of Object.entries(args ?? {})) {
    if (k === 'filters' || v === undefined || v === null || v === '') continue
    out[k] = k === 'limit' && /^\d+$/.test(String(v)) ? Number(v) : v
  }
  if (args?.filters) {
    let f
    try { f = typeof args.filters === 'string' ? JSON.parse(args.filters) : args.filters } catch { throw new Error('filters 不是合法的 JSON') }
    for (const [k, v] of Object.entries(f ?? {})) if (v !== undefined && v !== null && v !== '') out[k] = Array.isArray(v) ? v.join(',') : v
  }
  return out
}

/** A hub view (show_on_page) as an Atlas library address: the same keys, uid → pin. */
export function viewAddress(view) {
  const q = new URLSearchParams({ v: 'library' })
  for (const [k, v] of Object.entries(view ?? {})) {
    if (k === 'note' || v === undefined || v === null || v === '' || v === false) continue
    q.set(k === 'uid' ? 'pin' : k, v === true ? '1' : String(v))
  }
  return q.toString()
}

const MAX_OUT = 24_000

// Read the same local record as the standalone reader. No page command or model call.
async function passage(base, { uid, offset, quote }, fetchImpl = fetch) {
  if (typeof uid !== 'string' || !uid.trim()) throw new Error('需要资料编号')
  if (quote != null && (offset != null || typeof quote !== 'string' || !quote.trim() || Array.from(quote).length > 400)) {
    throw new Error('请单独提供一段不超过 400 字符的原句')
  }
  if (offset != null && (!['number', 'string'].includes(typeof offset) || !/^(0|[1-9][0-9]*)$/.test(String(offset)))) {
    throw new Error('起点必须是从 0 计的整数')
  }
  const url = new URL('/api/item', base)
  url.searchParams.set('uid', uid)
  const response = await fetchImpl(url.href, { signal: AbortSignal.timeout(15000), redirect: 'error' })
  if (!response.ok) throw new Error(response.status === 404 ? '没有这个 uid' : '读不到本机资料库')
  const item = await response.json()
  if (item.uid !== uid || typeof item.text !== 'string') throw new Error('返回的资料与编号不符')
  const chars = Array.from(item.text), length = chars.length
  if (item.truncated || length !== item.length) throw new Error('未读全收录文本，无法按位置核对')
  let start = Number(offset ?? 0), found
  if (quote != null) {
    const i = item.text.indexOf(quote)
    if (i < 0) return JSON.stringify({ uid, length, matched: false, note: '现库正文中未逐字找到，不能据此推断原始文章中不存在。' })
    const at = Array.from(item.text.slice(0, i)).length
    start = Math.max(0, at - 900)
    found = { matched: true, at, repeated: item.text.indexOf(quote, i + 1) >= 0 }
  }
  if (start && start >= length) throw new Error('起点超出正文范围')
  const end = Math.min(start + 3500, length)
  return JSON.stringify({ uid, length, ...found, offset: start, nextOffset: end < length ? end : null, text: chars.slice(start, end).join('') })
}

export async function runHubTool({ base, name, args, view, fetchImpl = fetch, timeoutMs = 60_000 }) {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const r = await fetchImpl(`${base}/api/tool`, { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify(view ? { name, args, view } : { name, args }) })
    const text = await r.text()
    if (!r.ok) {
      let msg = text
      try { msg = JSON.parse(text).error ?? text } catch { /* keep the text */ }
      throw new Error(`资料库回答 ${r.status}：${String(msg).slice(0, 300)}`)
    }
    return JSON.parse(text)
  } catch (error) {
    if (ctl.signal.aborted) throw new Error('资料库服务太久没有回应')
    if (String(error?.message ?? '').startsWith('资料库')) throw error
    throw new Error(`读不到本机资料库：${error?.message ?? error}`)
  } finally {
    clearTimeout(timer)
  }
}

/** Tool definitions (in tools.js's `add` shape) for every LIBRARY_TOOLS entry. */
export function libraryTools({ hub, fetchImpl }) {
  return Object.entries(LIBRARY_TOOLS).map(([name, [hubName, description, parameters]]) => ({
    name,
    description,
    parameters,
    async execute(args) {
      if (!hub.libraryHub) return '这台机器的 Atlas 没有接资料库服务（插件配置里没有 libraryHub）。'
      if (name === 'library_passage') return passage(hub.libraryHub, args, fetchImpl)
      const res = await runHubTool({ base: hub.libraryHub, name: hubName, args: hubArgs(args), fetchImpl })
      if (name === 'library_read' && typeof res?.text === 'string' && Array.from(res.text).length < res.length) res.truncated = true
      if (name === 'library_show') {
        if (!res?.ok) return `没有切换：${res?.error ?? JSON.stringify(res)}`
        const address = viewAddress(res.view)
        const cmd = hub.open(address, args.note)
        const panels = await hub.waitAck(cmd.id, 6000)
        return `${panels > 0 ? '面板已切到' : '已发出切换命令（面板还没确认）'} #${address}，这一批共 ${res.items_on_page} 条。`
      }
      const out = JSON.stringify(res)
      return out.length > MAX_OUT ? out.slice(0, MAX_OUT) + `…（截断，原文 ${out.length} 字；缩小范围或减小 limit）` : out
    },
  }))
}
