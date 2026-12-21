import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { AtlasData } from '../lib/data.js'
import { Hub } from '../lib/hub.js'
import { notesRoute } from '../lib/http.js'
import { NoteStore, normalizeTarget } from '../lib/notes.js'
import { atlasSkills, skillProvider, parseSkill } from '../lib/skills.js'
import { createTools } from '../lib/tools.js'
import { defineTool, fixtureWeb, tmp } from './helpers.mjs'

function setup({ libraryHub = null, fetchImpl } = {}) {
  const web = fixtureWeb()
  const dir = tmp('atlas-notes-')
  const hub = new Hub()
  hub.libraryHub = libraryHub
  const notes = new NoteStore(dir)
  notes.onChange = () => hub.touchNotes()
  const runner = { list: async () => ({ ok: true }), status: async () => ({ ok: true, runs: [] }), quota: {} }
  const tools = Object.fromEntries(createTools({ defineTool, data: new AtlasData(join(web, 'data')), hub, runner, webDir: web, overlayFile: join(dir, 'o.css'), panelCssFile: '/x/panel.css', notes, fetchImpl }).map(t => [t.name, t]))
  return { web, dir, hub, notes, tools }
}

test('targets: observations, directions and library items; anything else is refused', () => {
  assert.equal(normalizeTarget('观察 13'), 'signal-13')
  assert.equal(normalizeTarget('#signal-13'), 'signal-13')
  assert.equal(normalizeTarget('13'), 'signal-13')
  assert.equal(normalizeTarget('topic-jepa'), 'topic-jepa')
  assert.equal(normalizeTarget('lib:a:1'), 'lib:a:1')
  for (const bad of ['', 'signal-x', 'topic-', '<script>', 'lib:a b', '../etc']) assert.equal(normalizeTarget(bad), undefined, bad)
})

test('atlas_note adds, lists and removes; writes only notes.json, atomically, and tells the panels', async () => {
  const { web, dir, hub, tools } = setup()
  const before = readFileSync(join(web, 'data', 'graph.js'), 'utf8')
  const rev = hub.notesRev
  const out = await tools.atlas_note.execute({ op: 'add', target: '观察 13', status: '待核', reason: '只有题名，还差全文。' })
  assert.match(out, /signal-13 · 待核 · 只有题名，还差全文。（agent，/)
  assert.ok(hub.notesRev > rev)
  await tools.atlas_note.execute({ op: 'add', target: 'topic-jepa', status: '像真信号', reason: '两家独立复现', author: 'user' })
  assert.match(await tools.atlas_note.execute({ op: 'list', target: 'signal-13' }), /批注 1 条/)
  const all = await tools.atlas_note.execute({ op: 'list' })
  assert.match(all, /批注 2 条/); assert.match(all, /主人/)
  await assert.rejects(tools.atlas_note.execute({ op: 'add', target: 'signal-13', status: '真的', reason: 'x' }), /判断只能是/)
  await assert.rejects(tools.atlas_note.execute({ op: 'add', target: 'signal-13', status: '其他', reason: '  ' }), /理由/)
  await assert.rejects(tools.atlas_note.execute({ op: 'add', target: 'nope', status: '其他', reason: 'x' }), /对象写法不对/)
  const id = all.match(/\[(n-[0-9a-f]+)\] signal-13/)[1]
  assert.match(await tools.atlas_note.execute({ op: 'remove', id }), /已删掉批注/)
  assert.match(await tools.atlas_note.execute({ op: 'remove', id }), /没有 id/)
  assert.deepEqual(readdirSync(dir).filter(f => f.endsWith('.tmp')), [])
  assert.equal(readFileSync(join(web, 'data', 'graph.js'), 'utf8'), before)
  assert.match(tools.atlas_note.description, /不改 Atlas 的数据文件/)
})

test('atlas_think writes one card per observation, updates only the fields given, lists', async () => {
  const { tools, notes } = setup()
  await assert.rejects(tools.atlas_think.execute({ op: 'set', target: 'topic-jepa', hypothesis: 'x' }), /只挂在观察上/)
  await assert.rejects(tools.atlas_think.execute({ op: 'set', target: 'signal-13', next: 'x' }), /先写假设/)
  assert.match(await tools.atlas_think.execute({ op: 'set', target: 'signal-13', hypothesis: '能修正', confirm: '有复现', refute: '没改善', next: '读全文' }), /已写下思考卡/)
  const up = await tools.atlas_think.execute({ op: 'set', target: '13', next: '读第 4 节', author: 'user' })
  assert.match(up, /已更新思考卡/); assert.match(up, /假设：能修正/); assert.match(up, /下一步查什么：读第 4 节/); assert.match(up, /主人/)
  assert.equal(notes.list().thinks.length, 1)
  assert.match(await tools.atlas_think.execute({ op: 'list' }), /signal-13 的思考卡/)
})

test('atlas_status: data version, file times, hub reachable with counts, the panel view; says how it differs from atlas_view', async () => {
  const fetchImpl = async (url) => { assert.equal(String(url), 'http://127.0.0.1:18211/api/meta'); return new Response(JSON.stringify({ n_items: 194337, n_sources: 570, n_people: 752, n_labeled: 19935, reading: [['a:1'], ['a:2']], last_import: '2026-12-20T13:57:13Z' })) }
  const { hub, tools } = setup({ libraryHub: 'http://127.0.0.1:18211', fetchImpl })
  hub.setView({ view: 'signals', item: 'signal-13', run: '2026-12-07' }, 'side')
  const out = await tools.atlas_status.execute({})
  assert.match(out, /运行日期：2026-12-07/)
  assert.match(out, /graph\.js：\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}，\d+ 字节/)
  assert.match(out, /explore\.js：没有这个文件/)
  assert.match(out, /连得上。共 194337 条，570 个信息源，752 位研究者，已标注 19935 条，精读 2 篇/)
  assert.match(out, /面板当前页面：signals · signal-13/)
  assert.match(tools.atlas_status.description, /atlas_view 只回答用户正在看哪一页/)
  const down = setup({ libraryHub: 'http://127.0.0.1:18211', fetchImpl: async () => { throw new Error('ECONNREFUSED') } })
  assert.match(await down.tools.atlas_status.execute({}), /连不上（ECONNREFUSED）/)
  assert.match(await setup().tools.atlas_status.execute({}), /没有配置/)
})

const req = (method, body, headers = {}) => new Request('http://dsh.test/api/atlas/notes' + (method === 'GET' ? (body ?? '') : ''), { method, headers: { 'content-type': 'application/json', ...headers }, body: method === 'POST' ? JSON.stringify(body) : undefined })
const page = { 'x-atlas-click': '1', 'sec-fetch-site': 'same-origin' }

test('notes route: reads; marks and migration only from the page; migration runs once and keeps the store first', async () => {
  const { notes } = setup()
  notes.addNote({ target: 'signal-13', status: '待核', reason: 'r' })
  let r = await (await notesRoute(notes, req('GET', '?target=signal-13'))).json()
  assert.equal(r.ok, true); assert.equal(r.notes.length, 1); assert.equal(r.marks.migrated, false)
  for (const h of [{}, { 'x-atlas-click': '1', 'sec-fetch-site': 'cross-site' }]) {
    const res = await notesRoute(notes, req('POST', { op: 'marks', mine: { o: ['x'], p: [] }, verdicts: {} }, h))
    assert.equal(res.status, 403)
  }
  r = await (await notesRoute(notes, req('POST', { op: 'migrate', mine: { o: ['jepa', 'bad id!'], p: ['lucas-beyer'] }, verdicts: { 'sig-1': { v: 'tp', at: '2026-12-01' }, 'sig-2': { v: 'nope' } } }, page))).json()
  assert.equal(r.merged, true); assert.deepEqual(r.marks.mine, { o: ['jepa'], p: ['lucas-beyer'] }); assert.deepEqual(Object.keys(r.marks.verdicts), ['sig-1'])
  r = await (await notesRoute(notes, req('POST', { op: 'migrate', mine: { o: ['other'], p: [] }, verdicts: {} }, page))).json()
  assert.equal(r.merged, false); assert.deepEqual(r.marks.mine.o, ['jepa'])
  r = await (await notesRoute(notes, req('POST', { op: 'marks', mine: { o: [], p: ['lucas-beyer'] }, verdicts: { 'sig-1': { v: 'fp', at: 'x' } } }, page))).json()
  assert.equal(r.marks.verdicts['sig-1'].v, 'fp'); assert.deepEqual(notes.marks().mine.o, [])
  const id = notes.list().notes[0].id
  assert.equal((await notesRoute(notes, req('POST', { op: 'remove', id }, page))).status, 200)
  assert.equal((await notesRoute(notes, req('POST', { op: 'remove', id }, page))).status, 404)
  assert.equal((await notesRoute(notes, req('GET', '?target=<x>'))).status, 400)
  assert.equal((await notesRoute(notes, req('POST', { op: 'drop' }, page))).status, 400)
})

test('skills ship with the plugin and are offered only in the 投研 workspace', async () => {
  const root = new URL('../skills', import.meta.url).pathname
  const skills = atlasSkills(root)
  assert.deepEqual(skills.map(s => s.name), ['atlas-verify-observation', 'atlas-write-observation-card'])
  for (const s of skills) assert.match(s.description, /[\u4e00-\u9fff]/)
  assert.match(skills[0].description, /核一条观察/); assert.match(skills[1].description, /写观察卡/)
  const ws = tmp('atlas-ws-')
  mkdirSync(join(ws, 'sub'))
  const provider = skillProvider({ skills, cwd: ws })
  assert.equal(provider.name, 'dsh-atlas')
  assert.deepEqual(await provider.list({ cwd: '/somewhere/else' }), [])
  assert.deepEqual(await provider.list({}), [])
  const listed = await provider.list({ cwd: join(ws, 'sub') })
  assert.equal(listed.length, 2)
  for (const c of listed) { assert.match(c.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/); assert.equal(c.provider, 'dsh-atlas'); assert.equal(typeof c.rank, 'number'); assert.deepEqual(c.invocation, { modelInvocable: true, userInvocable: true }) }
  const full = await provider.get(listed[0], {})
  assert.ok(!('rank' in full) && !('locator' in full))
  assert.match(full.content, /atlas_note/); assert.match(full.content, /atlas_think/)
  assert.throws(() => parseSkill('no frontmatter', 'x'), /frontmatter/)
  assert.throws(() => parseSkill('---\nname: Bad Name\ndescription: x\n---\n', 'x'), /name/)
})

test('atlas_status: priority counts cover every signal, overview-hidden ones included; descriptions ask for plain words', async () => {
  const { web, tools } = setup()
  const sg = new AtlasData(join(web, 'data')).get().signals
  const card = (n, level, hide) => ({ num: String(n), src_title: sg.find(s => s.num === String(n)).title, title: `卡 ${n}`, judgment: '判断', alert: { level }, ...(hide ? { overview_hide: true } : {}) })
  const cards = Object.fromEntries(sg.slice(0, 3).map((s, i) => [s.num, card(s.num, ['立即提醒', '进周报', '存档'][i], i === 0)]))
  const fresh = setup(); writeFileSync(join(fresh.web, 'data', 'obs-v2.js'), `window.ATLAS_OBS_V2 = ${JSON.stringify(cards)};\n`)
  const out = await fresh.tools.atlas_status.execute({})
  const m = out.match(/优先级（全部 (\d+) 条信号都算，含概览上不显示的 (\S+?)）：高 (\d+) · 中 (\d+) · 低 (\d+)。回答各优先级条数时以这一行为准/)
  assert.ok(m, out)
  assert.equal(m[2], sg[0].num)
  assert.equal(Number(m[1]), sg.length)
  assert.equal(Number(m[3]) + Number(m[4]) + Number(m[5]), sg.length)
  assert.doesNotMatch(out, /提醒级别|立即提醒|进周报/)
  assert.match(fresh.tools.atlas_status.description, /有几条高优先/)
  assert.match(fresh.tools.atlas_read.description, /不写 R0–R5、E0–E5 这类代号/)
  assert.match(fresh.tools.atlas_read.description, /以 atlas_status 为准/)
})
