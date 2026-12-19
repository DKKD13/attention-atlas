import test from 'node:test'
import assert from 'node:assert/strict'
import { Hub, normalizeAddress, normalizeFilters, normalizeLibraryHub } from '../lib/hub.js'

test('addresses: plain names and hash queries, nothing else', () => {
  assert.equal(normalizeAddress('#signal-13'), 'signal-13')
  assert.equal(normalizeAddress('library-outside'), 'library-outside')
  assert.equal(normalizeAddress('v=people&f=outside'), 'v=people&f=outside')
  assert.equal(normalizeAddress('v=watch&pr=high'), 'v=watch&pr=high')
  assert.equal(normalizeAddress('v=library&layer=outside&role=投资分析,传话层'), 'v=library&layer=outside&role=投资分析,传话层')
  assert.equal(normalizeAddress('v=overview&priority=high&cell=刚出现|未见'), 'v=overview&priority=high&cell=刚出现|未见')
  for (const bad of ['', 'javascript:alert(1)', 'https://x.test', '../x', 'a b', 'signal-13"><script>']) assert.equal(normalizeAddress(bad), undefined, bad)
})

test('command queue: ids, since filter, layout, bounded length', () => {
  const hub = new Hub({ keep: 3 })
  const a = hub.open('signal-13')
  const b = hub.setLayout('side')
  assert.equal(a.id, 1); assert.equal(b.id, 2)
  assert.deepEqual(hub.snapshot(1).commands.map(c => c.id), [2])
  assert.equal(hub.snapshot().layout, 'side')
  assert.throws(() => hub.open('not an address'), /地址不对/)
  assert.throws(() => hub.setLayout('sideways'), /布局只能是/)
  for (let i = 0; i < 5; i++) hub.open('overview')
  assert.equal(hub.commands.length, 3)
})

test('acks: waitAck resolves with the panel count, or 0 after the timeout', async () => {
  const hub = new Hub()
  const c = hub.open('topic-jepa')
  const waiting = hub.waitAck(c.id, 2000)
  setTimeout(() => hub.ack(c.id, 2), 20)
  assert.equal(await waiting, 2)
  const d = hub.open('overview')
  assert.equal(await hub.waitAck(d.id, 50), 0)
})

test('long-poll wakes on change; view, notice and version are recorded', async () => {
  const hub = new Hub()
  const woke = hub.waitForChange(hub.rev, undefined, 2000)
  hub.setView({ view: 'signals', item: 'signal-13', run: '2026-12-07', hash: '#signal-13', junk: 1 }, 'side')
  await woke
  assert.deepEqual(hub.view.state, { view: 'signals', item: 'signal-13', run: '2026-12-07', hash: '#signal-13', filters: {}, blocks: null })
  const v = hub.version
  hub.bumpVersion('overlay')
  assert.equal(hub.version, v + 1)
  hub.say('已有运行在跑')
  assert.equal(hub.snapshot().notice.text, '已有运行在跑')
  assert.equal(hub.online(), true)
})

test('filters: open with a note, filter commands, filters and blocks kept in the view', () => {
  const hub = new Hub()
  const o = hub.open('v=library&layer=outside', '只看外部')
  assert.deepEqual([o.kind, o.address, o.note], ['open', 'v=library&layer=outside', '只看外部'])
  const f = hub.filter('library', { layer: 'outside', role: ['投资分析', '传话层'], q: '' }, '外部的投资分析和传话层')
  assert.deepEqual(f.filters, { layer: ['outside'], role: ['投资分析', '传话层'] })
  assert.deepEqual(normalizeFilters({ role: '投资分析,传话层' }), { role: ['投资分析', '传话层'] })
  assert.equal(normalizeFilters({ role: 'a&b' }), undefined)
  assert.equal(normalizeFilters({ 'bad key': 'x' }), undefined)
  assert.equal(normalizeFilters([1]), undefined)
  assert.throws(() => hub.filter('Library!', {}), /页面名不对/)
  hub.setView({ view: 'library', item: null, run: '2026-12-07', hash: '#v=library&layer=outside', filters: { layer: ['outside'] }, blocks: ['library', 'library.facets'] }, 'side')
  assert.deepEqual(hub.view.state.filters, { layer: ['outside'] })
  assert.deepEqual(hub.view.state.blocks, ['library', 'library.facets'])
  hub.setView({ view: 'overview' }, 'side')
  assert.deepEqual(hub.view.state.filters, {})
  assert.deepEqual(hub.view.state.blocks, ['library', 'library.facets'], 'blocks kept until the panel reports new ones')
  hub.setPlan({ id: 'p1' })
  assert.equal(hub.snapshot().plan.id, 'p1')
})

test('the library address: only a loopback http origin, and the panels are told', () => {
  for (const good of ['http://127.0.0.1:8765', 'http://localhost:8765/', 'http://127.0.0.1:8765 ', 'http://[::1]:8765'])
    assert.equal(normalizeLibraryHub(good), new URL(good.trim()).origin, good)
  for (const bad of ['', null, undefined, '1', 'true', '8765', 'https://127.0.0.1:8765', 'http://192.168.1.4:8765',
    'http://example.com', 'http://127.0.0.1:8765/api', 'http://127.0.0.1:8765/?x=1', 'http://127.0.0.1:8765/#a',
    'http://user:pw@127.0.0.1:8765', 'file:///etc/passwd', 'javascript:alert(1)'])
    assert.equal(normalizeLibraryHub(bad), undefined, String(bad))
  const hub = new Hub()
  assert.equal(hub.snapshot().libraryHub, null, 'nothing configured: the panel asks the store nothing')
  hub.libraryHub = normalizeLibraryHub('http://127.0.0.1:8765')
  assert.equal(hub.snapshot().libraryHub, 'http://127.0.0.1:8765')
})
