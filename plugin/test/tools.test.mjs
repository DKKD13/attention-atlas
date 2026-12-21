import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { AtlasData } from '../lib/data.js'
import { Hub } from '../lib/hub.js'
import { createTools, cssVariables } from '../lib/tools.js'
import { defineTool, fixtureWeb, tmp } from './helpers.mjs'

function setup() {
  const web = fixtureWeb()
  const overlayFile = join(tmp('atlas-ui-'), 'overlay.css')
  writeFileSync(overlayFile, '')
  const hub = new Hub()
  const runner = { list: async () => ({ ok: true }), status: async () => ({ ok: true, runs: [] }), quota: {} }
  const tools = Object.fromEntries(createTools({ defineTool, data: new AtlasData(join(web, 'data')), hub, runner, webDir: web, overlayFile, panelCssFile: '/x/panel.css' }).map(t => [t.name, t]))
  return { web, overlayFile, hub, tools }
}

test('the atlas tools with Chinese descriptions; the agent has no way to start a run', () => {
  const { tools } = setup()
  assert.ok(!tools.atlas_run.parameters.op.enum.includes('start'))
  assert.ok(!('confirmed' in tools.atlas_run.parameters))
  assert.ok(tools.atlas_run.parameters.op.enum.includes('merge'))
  assert.deepEqual(Object.keys(tools).sort(), ['atlas_open', 'atlas_read', 'atlas_run', 'atlas_status', 'atlas_ui', 'atlas_view'])
  assert.match(tools.atlas_run.description, /只有主人在面板上点「确认启动」才会启动/)
  for (const n of ['atlas_read', 'atlas_status']) assert.match(tools[n].description, /只读/)
  assert.match(tools.atlas_ui.description, /不改 Atlas 的数据文件/)
  for (const t of Object.values(tools)) assert.match(t.description, /[\u4e00-\u9fff]/)
})

test('overlay: set_css writes the file and bumps the version, reset empties it, get_css lists variables', async () => {
  const { overlayFile, hub, tools } = setup()
  const v = hub.version
  const ok = await tools.atlas_ui.execute({ op: 'set_css', css: ':root{--mark:#1f3a93;--mark-ink:#1f3a93}' })
  assert.match(ok, /已写入覆盖样式/)
  assert.equal(readFileSync(overlayFile, 'utf8'), ':root{--mark:#1f3a93;--mark-ink:#1f3a93}\n')
  assert.ok(hub.version > v)
  const css = await tools.atlas_ui.execute({ op: 'get_css' })
  assert.match(css, /--mark: #ff4f00/); assert.match(css, /--mark-ink: #d94300/)
  assert.match(css, /从源码里读的[^\n]*library\.sources\.\*/); assert.match(css, /overview\.lead/)
  hub.setView({ view: 'library', blocks: ['shell.nav', 'library.sources.outside'] }, 'side')
  assert.match(await tools.atlas_ui.execute({ op: 'get_css' }), /面板此刻页面上的）：shell\.nav、library\.sources\.outside/)
  assert.doesNotMatch(tools.atlas_ui.description, /\.brand|p-high/)
  assert.match(await tools.atlas_ui.execute({ op: 'set_css', css: '</style><script>alert(1)</script>' }), /不能有/)
  assert.match(await tools.atlas_ui.execute({ op: 'reset' }), /恢复原样/)
  assert.equal(readFileSync(overlayFile, 'utf8'), '')
  assert.deepEqual(cssVariables(':root { --a: 1px; --b: red; }'), ['--a: 1px', '--b: red'])
})

test('atlas_open reports whether a panel got it; atlas_view names the item', async () => {
  const { hub, tools } = setup()
  const pending = tools.atlas_open.execute({ address: '#signal-13', note: '打开信号 13' })
  setTimeout(() => hub.ack(hub.seq, 1), 30)
  assert.match(await pending, /已在 1 个 Atlas 面板里打开 #signal-13/)
  await assert.rejects(tools.atlas_open.execute({ address: 'javascript:x', note: 'x' }), /地址不对/)
  const filt = tools.atlas_open.execute({ view: 'library', filters: '{"layer":"outside","role":["投资分析"]}', note: '只看外部的投资分析' })
  setTimeout(() => hub.ack(hub.seq, 1), 30)
  assert.match(await filt, /library 页的筛选/)
  assert.deepEqual(hub.commands.at(-1), { ...hub.commands.at(-1), kind: 'filter', view: 'library', filters: { layer: ['outside'], role: ['投资分析'] }, note: '只看外部的投资分析' })
  assert.match(await tools.atlas_open.execute({ view: 'library', filters: '{oops', note: 'x' }), /不是合法的 JSON/)
  assert.match(tools.atlas_open.description, /role=投资分析/)
  assert.match(await tools.atlas_view.execute({}), /还没有/)
  hub.setView({ view: 'signals', item: 'signal-13', run: '2026-12-07' }, 'side')
  assert.match(await tools.atlas_view.execute({}), /观察 13：得分中心化能否修正异步 RL/)
  assert.match(await tools.atlas_view.execute({}), /没有筛选/)
  hub.setView({ view: 'library', run: '2026-12-07', filters: { layer: ['outside'], role: ['投资分析'] } }, 'side')
  assert.match(await tools.atlas_view.execute({}), /筛选：layer=outside；role=投资分析/)
  hub.setMerge({ label: 'launch-2026-12-08-m', ok: false, error: 'not_next', step: 'append', detail: 'Atlas 现在显示到「主线」的 2026-12-07……没有并入' })
  assert.match(await tools.atlas_view.execute({}), /最近一次把运行并进 Atlas：launch-2026-12-08-m 没有并进 Atlas（not_next，在并入这一步）：Atlas 现在显示到「主线」的 2026-12-07……没有并入/)
  assert.equal(hub.snapshot().merge.error, 'not_next')
})
