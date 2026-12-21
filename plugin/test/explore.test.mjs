import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { AtlasData, GROUPS, groupOf, listSignals, signal, overview } from '../lib/data.js'
import { Hub, normalizeAddress } from '../lib/hub.js'
import { scan } from '../lib/files.js'
import { createTools } from '../lib/tools.js'
import { defineTool, fixtureWeb, tmp } from './helpers.mjs'

const EXPLORE = {
  asOf: '2026-12-20', site: 'reports/index.html', md: '# 我独立挖出的信号\n\n正文',
  reports: [
    { slug: 'kv-cache-to-ssd', neon: true, title: 'KV 缓存下放到硬盘已经是产品', tiers: [{ l: 'l3', t: '广义下放：确认' }, { l: 'l1', t: '近乎无损：线索' }], say: '冷 KV 放 SSD 不是新方向。', meta: ['截至 2026-12-19', '信号日 2026-01-06'] },
    { slug: 'reasoning-leaves-cot', neon: false, title: '推理正在离开写出来的文字', tiers: [{ l: 'l3', t: '研究层：确认' }], say: '不写思考过程也能解的题越来越难。', meta: [] },
  ],
}

function setup() {
  const web = fixtureWeb()
  writeFileSync(join(web, 'data', 'explore.js'), `window.ATLAS_EXPLORE = ${JSON.stringify(EXPLORE)};\n`)
  const hub = new Hub()
  const runner = { list: async () => ({ ok: true }), status: async () => ({ ok: true, runs: [] }), quota: {} }
  const data = new AtlasData(join(web, 'data'))
  const tools = Object.fromEntries(createTools({ defineTool, data, hub, runner, webDir: web, overlayFile: join(tmp('o-'), 'o.css'), panelCssFile: '/x' }).map(t => [t.name, t]))
  return { web, hub, data, tools }
}

test('atlas_read op=explore lists the reports with addresses and opens one; atlas_open takes explore addresses', async () => {
  const { hub, tools } = setup()
  const all = await tools.atlas_read.execute({ op: 'explore' })
  assert.match(all, /独立挖掘：2 份信息探索报告，截至 2026-12-20/)
  assert.match(all, /KV 缓存下放到硬盘已经是产品（explore-kv-cache-to-ssd）：广义下放：确认。冷 KV 放 SSD 不是新方向。/)
  const one = await tools.atlas_read.execute({ op: 'explore', id: 'explore-kv-cache-to-ssd' })
  assert.match(one, /定级：广义下放：确认；近乎无损：线索/)
  assert.match(one, /reports\/r\/kv-cache-to-ssd\.html（润色版 reports\/r\/kv-cache-to-ssd\.neon\.html）/)
  assert.match(await tools.atlas_read.execute({ op: 'explore', id: '推理正在' }), /explore-reasoning-leaves-cot/)
  assert.match(await tools.atlas_read.execute({ op: 'explore', id: 'nope' }), /没有叫 nope 的报告/)
  assert.equal(normalizeAddress('#explore-kv-cache-to-ssd'), 'explore-kv-cache-to-ssd')
  assert.equal(normalizeAddress('explore'), 'explore')
  const pending = tools.atlas_open.execute({ address: 'explore-kv-cache-to-ssd', note: '打开这份报告' })
  setTimeout(() => hub.ack(hub.seq, 1), 30)
  assert.match(await pending, /已在 1 个 Atlas 面板里打开 #explore-kv-cache-to-ssd/)
  hub.setView({ view: 'explore', item: 'explore-kv-cache-to-ssd' }, 'side')
  assert.match(await tools.atlas_view.execute({}), /独立挖掘报告：KV 缓存下放到硬盘已经是产品/)
  assert.match(tools.atlas_open.description, /explore-reasoning-leaves-cot/)
})

test('without explore.js the op says so instead of failing', async () => {
  const web = fixtureWeb()
  const tools = Object.fromEntries(createTools({ defineTool, data: new AtlasData(join(web, 'data')), hub: new Hub(), runner: {}, webDir: web, overlayFile: join(tmp('o-'), 'o.css'), panelCssFile: '/x' }).map(t => [t.name, t]))
  assert.match(await tools.atlas_read.execute({ op: 'explore' }), /没有独立挖掘的数据/)
})

test('every file of the copied report site is a route DSH accepts', () => {
  const web = new URL('../../web', import.meta.url).pathname
  const { files, skipped } = scan(web)
  const reports = files.filter(f => f.startsWith('reports/'))
  assert.deepEqual(skipped, [])
  assert.ok(reports.includes('reports/index.html'))
  assert.ok(reports.length >= 100, `only ${reports.length} report files`)
  // every card in explore.js has its page, and the neon version where it says so
  const ex = JSON.parse(readFileSync(join(web, 'data', 'explore.js'), 'utf8').replace(/^window\.ATLAS_EXPLORE = /, '').replace(/;\s*$/, ''))
  for (const r of ex.reports) {
    assert.ok(reports.includes(`reports/r/${r.slug}.html`), r.slug)
    if (r.neon) assert.ok(reports.includes(`reports/r/${r.slug}.neon.html`), r.slug + ' neon')
  }
})

test('stage groups: one group per observation, the agent words kept beside the plain words', () => {
  const cases = [['扩散中', '未见', 'window'], ['扩散中', '刚开始', 'window'], ['刚出现', '未见', 'early'], ['刚出现', '刚开始', 'follow'], ['已成默认', '未见', 'common'], ['刚出现', '已广泛', 'common'], ['扩散中', '已广泛', 'common'], ['退潮', '已广泛', 'cooling'], [null, null, 'none'], ['刚出现', null, 'none']]
  for (const [i, o, g] of cases) assert.equal(groupOf(i, o), g, `${i}|${o}`)
  assert.deepEqual(GROUPS.map(g => g[0]), ['window', 'early', 'follow', 'common', 'cooling', 'none'])
  const { data } = setup()
  const m = data.get()
  assert.match(signal(m, '13'), /阶段分组：前瞻窗口（研究圈已传开，媒体还没跟上）；研究圈 正在传开（原词 扩散中） · 外部报道 还没人报道（原词 未见）/)
  assert.match(listSignals(m, { stage: 'window' }), /共 2 条/)
  assert.match(listSignals(m, { stage: '前瞻窗口' }), /共 2 条/)
  assert.match(listSignals(m, { stage: '扩散中' }), /共 2 条/)
  assert.match(listSignals(m, { stage: '正在传开' }), /共 2 条/)
  assert.match(listSignals(m, { stage: '胡说' }), /不认识的阶段/)
  assert.match(overview(m), /按阶段分组：前瞻窗口 2/)
  assert.doesNotMatch(overview(m) + signal(m, '13') + listSignals(m), /样本未见|外部样本/)
})

test('layouts: wide folds the conversation, side brings it back', () => {
  const hub = new Hub()
  assert.equal(hub.setLayout('wide').layout, 'wide')
  assert.equal(hub.layout, 'wide')
  assert.throws(() => hub.setLayout('huge'), /布局只能是/)
})
