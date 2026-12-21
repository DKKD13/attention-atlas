import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hubArgs, viewAddress, libraryTools, LIBRARY_TOOLS } from '../lib/library.js'
import { Hub, normalizeLibraryHub } from '../lib/hub.js'

test('hubArgs drops empties, spreads filters, joins arrays, numbers the limit', () => {
  assert.deepEqual(hubArgs({ q: 'RLVR', person: '', limit: '5', filters: '{"layer":"outside","role":["投资分析","传话层"]}' }),
    { q: 'RLVR', limit: 5, layer: 'outside', role: '投资分析,传话层' })
  assert.throws(() => hubArgs({ filters: '{bad' }), /JSON/)
})

test('a hub view becomes the Atlas library address with uid as pin', () => {
  assert.equal(viewAddress({ person: 'karpathy', no_reposts: true, uid: 'x:1', note: 'n' }), 'v=library&person=karpathy&no_reposts=1&pin=x%3A1')
})

test('tools call the hub tool of the same meaning; library_show opens the panel', async () => {
  const hub = new Hub()
  hub.libraryHub = normalizeLibraryHub('http://127.0.0.1:18211')
  const calls = []
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body); calls.push({ url, body })
    if (body.name === 'show_on_page') return new Response(JSON.stringify({ ok: true, view: { person: 'karpathy', uid: 'x:1' }, items_on_page: 12 }))
    return new Response(JSON.stringify([{ uid: 'x:1', title: 't' }]))
  }
  const tools = Object.fromEntries(libraryTools({ hub, fetchImpl }).map(t => [t.name, t]))
  assert.equal(Object.keys(tools).length, Object.keys(LIBRARY_TOOLS).length)
  const out = await tools.library_search.execute({ q: 'value network', limit: '3' })
  assert.equal(calls[0].url, 'http://127.0.0.1:18211/api/tool')
  assert.deepEqual(calls[0].body, { name: 'search_items', args: { q: 'value network', limit: 3 } })
  assert.match(out, /x:1/)
  const shown = await tools.library_show.execute({ person: 'karpathy', uid: 'x:1', note: '看 Karpathy' })
  assert.match(shown, /#v=library&person=karpathy&pin=x%3A1/)
  assert.match(shown, /12 条/)
  assert.equal(hub.snapshot().commands.at(-1).address, 'v=library&person=karpathy&pin=x%3A1')
})

test('a hub error comes back as a readable message', async () => {
  const hub = new Hub()
  hub.libraryHub = 'http://127.0.0.1:18211'
  const tools = Object.fromEntries(libraryTools({ hub, fetchImpl: async () => new Response('{"error":"substance 不认识 9"}', { status: 400 }) }).map(t => [t.name, t]))
  await assert.rejects(tools.library_list.execute({ filters: '{"substance":"9"}' }), /400.*substance 不认识 9/)
  const down = Object.fromEntries(libraryTools({ hub, fetchImpl: async () => { throw new Error('ECONNREFUSED') } }).map(t => [t.name, t]))
  await assert.rejects(down.library_read.execute({ uid: 'x' }), /读不到本机资料库/)
})
