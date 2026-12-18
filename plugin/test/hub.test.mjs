import test from 'node:test'
import assert from 'node:assert/strict'
import { Hub, normalizeAddress } from '../lib/hub.js'

test('addresses: plain names and hash queries, nothing else', () => {
  assert.equal(normalizeAddress('#signal-13'), 'signal-13')
  assert.equal(normalizeAddress('library-outside'), 'library-outside')
  assert.equal(normalizeAddress('v=people&f=outside'), 'v=people&f=outside')
  assert.equal(normalizeAddress('v=watch&pr=high'), 'v=watch&pr=high')
  assert.equal(normalizeAddress('v=library&f=outside'), 'v=people&f=outside')
  assert.equal(normalizeAddress('v=signals&pr=high'), 'v=watch&pr=high')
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
  assert.deepEqual(hub.view.state, { view: 'signals', item: 'signal-13', run: '2026-12-07', hash: '#signal-13' })
  const v = hub.version
  hub.bumpVersion('overlay')
  assert.equal(hub.version, v + 1)
  hub.say('已有运行在跑')
  assert.equal(hub.snapshot().notice.text, '已有运行在跑')
  assert.equal(hub.online(), true)
})
