import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { AtlasData, describeAddress } from '../lib/data.js'
import { Hub, normalizeAddress } from '../lib/hub.js'
import { createTools } from '../lib/tools.js'
import { personProfile, readIntros, sourceProfile } from '../lib/profiles.js'
import { defineTool, fixtureWeb, tmp } from './helpers.mjs'

const BASE = 'http://127.0.0.1:18211'
const SOURCE = { id: 'semianalysis', name: 'SemiAnalysis', kind: 'blog', kind_label: '博客', layer: 'outside', role: '投资分析', tier: 'A', n_items: 40, first_at: '2025-01-02T00:00:00Z', last_at: '2026-12-10T00:00:00Z', n_read_by_agent: 12, n_cited: 3 }
const ITEM = { uid: 'u1', title: 'GPU 成本拆解', published_at: '2026-12-01T00:00:00Z', labels: { summary: '拆了一遍训练成本' }, agent_cites: [{ kind: 'signal', ref: 'signal-47', title: '推理成本' }, { kind: 'topic', ref: 'topic-jepa', title: 'JEPA' }] }
const PERSON = { id: 'hubonly', name: 'Hub Only', affiliations: [{ org: 'Lab X', title: 'Researcher' }], by_channel: { arxiv: { n: 5 }, x: { n: 7 } }, about: { n: 2 }, portrait: { data: { summary: '画像里的简介' } } }

/** A fake hub: answers the GET routes the profiles use and records every path it was asked for. */
function fakeHub() {
  const asked = []
  const fetchImpl = async (href) => {
    const u = new URL(href); asked.push(u.pathname + u.search)
    const json = body => ({ ok: true, status: 200, json: async () => body })
    const id = u.searchParams.get('id')
    if (u.pathname === '/api/source') return id === 'semianalysis' ? json(SOURCE) : { ok: false, status: 404 }
    if (u.pathname === '/api/sources') return json([{ id: 'semianalysis', name: 'SemiAnalysis' }, { id: 'semi-2', name: 'Semi 2' }])
    if (u.pathname === '/api/person') return id === 'hubonly' ? json(PERSON) : { ok: false, status: 404 }
    if (u.pathname === '/api/facets') return json({ total: 40, direction: [{ value: '推理', n: 9 }, { value: 'none', n: 30 }], topic: [{ value: 'GPU', n: 4 }] })
    if (u.pathname === '/api/items') return json({ total: 1, items: [ITEM] })
    return { ok: false, status: 500 }
  }
  return { asked, fetchImpl }
}

test('op=source: type, layer, counts, directions, where the agent cited it, representative items; never a write', async () => {
  const { asked, fetchImpl } = fakeHub()
  const out = await sourceProfile({ base: BASE, id: 'source-semianalysis', fetchImpl })
  assert.match(out, /信息源：SemiAnalysis（地址 source-semianalysis）/)
  assert.match(out, /属于 外部；角色 投资分析；分级 A 级/)
  assert.match(out, /库里 40 条，2025-01-02 到 2026-12-10；进过收件箱 12 条；agent 引用 3 条/)
  assert.match(out, /讲得最多的方向：推理 9；/)
  assert.doesNotMatch(out, /none/)
  assert.match(out, /signal-47（1 条）、topic-jepa（1 条）/)
  assert.match(out, /拆了一遍训练成本（lib:u1）/)
  assert.ok(asked.every(p => p.startsWith('/api/')))
  // bare id works the same; an unknown id lists close names instead of guessing
  assert.match(await sourceProfile({ base: BASE, id: 'semianalysis', fetchImpl }), /source-semianalysis/)
  const miss = await sourceProfile({ base: BASE, id: 'semi', fetchImpl })
  assert.match(miss, /没有编号为 semi 的信息源。名字相近的：\n- source-semianalysis：SemiAnalysis\n- source-semi-2：Semi 2/)
  assert.match(await sourceProfile({ base: null, id: 'semianalysis', fetchImpl }), /没有接资料库服务/)
})

test('op=person: intro from person-intros.js first, then the hub portrait; hub-only people work too', async () => {
  const { fetchImpl } = fakeHub()
  const m = { people: [{ id: 'lucas-beyer', name: 'Lucas Beyer', attention: [{ object: 'ViT', depth: '深' }] }] }
  const intros = { 'lucas-beyer': { text: '一段简介', by: 'Kimi Code · coding-model-1217-yunchang', at: '2026-12-21' } }
  const a = await personProfile({ m, base: null, id: 'person-lucas-beyer', intros, fetchImpl })
  assert.match(a, /研究者：Lucas Beyer（地址 person-lucas-beyer）/)
  assert.match(a, /简介（Kimi Code · coding-model-1217-yunchang，2026-12-21）：一段简介/)
  assert.match(a, /agent 在跟的方向：ViT（深）/)
  const h = await personProfile({ m, base: BASE, id: 'hubonly', intros: {}, fetchImpl })
  assert.match(h, /简介（资料库画像）：画像里的简介/)
  assert.match(h, /机构：Lab X Researcher/)
  assert.match(h, /名下资料 12 条，报道与访谈 2 条/)
  assert.match(h, /引用了他们材料的地方：signal-47（1 条）/)
  assert.match(h, /atlas_open address=person-hubonly/)
  assert.match(await personProfile({ m, base: BASE, id: 'nobody', intros: {}, fetchImpl }), /没有编号为 nobody 的研究者/)
})

test('readIntros: the data file as an object, {} when missing or broken', () => {
  const dir = tmp('atlas-intros-')
  const f = join(dir, 'person-intros.js')
  writeFileSync(f, '/* c */\nwindow.ATLAS_PERSON_INTROS = {"a": {"text": "x", "by": "人工", "at": ""}};\n')
  assert.deepEqual(readIntros(f, readFileSync), { a: { text: 'x', by: '人工', at: '' } })
  assert.deepEqual(readIntros(join(dir, 'none.js'), readFileSync), {})
  writeFileSync(f, 'window.ATLAS_PERSON_INTROS = {broken;')
  assert.deepEqual(readIntros(f, readFileSync), {})
})

test('atlas_read op=source / op=person go through the tool; atlas_open takes both addresses', async () => {
  const web = fixtureWeb()
  mkdirSync(join(web, 'data'), { recursive: true })
  writeFileSync(join(web, 'data', 'person-intros.js'), 'window.ATLAS_PERSON_INTROS = {"hubonly": {"text": "文件里的简介", "by": "人工", "at": "2026-12-21"}};\n')
  const hub = new Hub(); hub.libraryHub = BASE
  const { fetchImpl } = fakeHub()
  const tools = Object.fromEntries(createTools({ defineTool, data: new AtlasData(join(web, 'data')), hub, runner: { quota: {} }, webDir: web, overlayFile: join(tmp('ov-'), 'o.css'), panelCssFile: '/x/panel.css', fetchImpl }).map(t => [t.name, t]))
  assert.ok(tools.atlas_read.parameters.op.enum.includes('source'))
  assert.ok(tools.atlas_read.parameters.op.enum.includes('person'))
  assert.match(await tools.atlas_read.execute({ op: 'source', id: 'source-semianalysis' }), /信息源：SemiAnalysis/)
  assert.match(await tools.atlas_read.execute({ op: 'person', id: 'person-hubonly' }), /简介（人工，2026-12-21）：文件里的简介/)
  for (const a of ['source-semianalysis', 'person-hubonly']) assert.equal(normalizeAddress(a), a)
  assert.match(await tools.atlas_open.execute({ address: 'source-semianalysis' }), /source-semianalysis/)
  assert.equal(describeAddress({ people: [], signals: [], formal: [], objects: [], OI: {} }, 'source-semianalysis'), '信息源分析：semianalysis')
  assert.equal(describeAddress({ people: [], signals: [], formal: [], objects: [], OI: {} }, 'person-hubonly'), '研究者：hubonly')
})
