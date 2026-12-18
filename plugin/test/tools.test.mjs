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
  const runner = { list: async () => ({ ok: true }), status: async () => ({ ok: true, state: 'idle' }) }
  const tools = Object.fromEntries(createTools({ defineTool, data: new AtlasData(join(web, 'data')), hub, runner, webDir: web, overlayFile, panelCssFile: '/x/panel.css' }).map(t => [t.name, t]))
  return { web, overlayFile, hub, tools }
}

test('five tools with Chinese descriptions', () => {
  const { tools } = setup()
  assert.deepEqual(Object.keys(tools).sort(), ['atlas_open', 'atlas_read', 'atlas_run', 'atlas_ui', 'atlas_view'])
  for (const t of Object.values(tools)) assert.match(t.description, /[\u4e00-\u9fff]/)
})

test('overlay: set_css writes the file and bumps the version, reset empties it, get_css lists variables', async () => {
  const { overlayFile, hub, tools } = setup()
  const v = hub.version
  const ok = await tools.atlas_ui.execute({ op: 'set_css', css: ':root{--p-high:#1f3a93}' })
  assert.match(ok, /已写入覆盖样式/)
  assert.equal(readFileSync(overlayFile, 'utf8'), ':root{--p-high:#1f3a93}\n')
  assert.ok(hub.version > v)
  assert.match(await tools.atlas_ui.execute({ op: 'get_css' }), /--p-high: #ff4f00/)
  assert.match(await tools.atlas_ui.execute({ op: 'get_css' }), /还没有标 data-block/)
  assert.match(await tools.atlas_ui.execute({ op: 'set_css', css: '</style><script>alert(1)</script>' }), /不能有/)
  assert.match(await tools.atlas_ui.execute({ op: 'reset' }), /恢复原样/)
  assert.equal(readFileSync(overlayFile, 'utf8'), '')
  assert.deepEqual(cssVariables(':root { --a: 1px; --b: red; }'), ['--a: 1px', '--b: red'])
})

test('atlas_open reports whether a panel got it; atlas_view names the item', async () => {
  const { hub, tools } = setup()
  const pending = tools.atlas_open.execute({ address: '#signal-13' })
  setTimeout(() => hub.ack(hub.seq, 1), 30)
  assert.match(await pending, /已在 1 个 Atlas 面板里打开 #signal-13/)
  await assert.rejects(tools.atlas_open.execute({ address: 'javascript:x' }), /地址不对/)
  assert.match(await tools.atlas_view.execute({}), /还没有/)
  hub.setView({ view: 'signals', item: 'signal-13', run: '2026-12-07' }, 'side')
  assert.match(await tools.atlas_view.execute({}), /信号 13：得分中心化能否修正异步 RL/)
})
