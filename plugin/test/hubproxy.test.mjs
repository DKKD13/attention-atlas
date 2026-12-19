import { test } from 'node:test'
import assert from 'node:assert/strict'
import { forwardHub, HUB_GET } from '../lib/http.js'
import { Hub, normalizeLibraryHub, LIBRARY_PATH } from '../lib/hub.js'

test('snapshot tells the panel to reach the hub through the plugin, only when one is configured', () => {
  const hub = new Hub()
  assert.equal(hub.snapshot().libraryPath, null)
  hub.libraryHub = normalizeLibraryHub('http://127.0.0.1:8765')
  assert.equal(hub.snapshot().libraryPath, LIBRARY_PATH)
})

test('a GET is forwarded with its query string and the answer comes back as is', async () => {
  let seen
  const fetchImpl = async (url, init) => { seen = { url, init }; return new Response('{"n":3}', { status: 200, headers: { 'content-type': 'application/json' } }) }
  const r = await forwardHub({ base: 'http://127.0.0.1:8765', ep: 'items', request: new Request('http://x/api/atlas/hub/api/items?limit=60&q=rl'), fetchImpl, timeoutMs: 1000 })
  assert.equal(seen.url, 'http://127.0.0.1:8765/api/items?limit=60&q=rl')
  assert.equal(seen.init.method, 'GET')
  assert.equal(r.status, 200)
  assert.deepEqual(await r.json(), { n: 3 })
  assert.ok(HUB_GET.includes('meta') && !HUB_GET.includes('read') && !HUB_GET.includes('import'), 'nothing that writes')
})

test('the assistant POST carries its body; a hub error status passes through', async () => {
  let body
  const fetchImpl = async (url, init) => { body = init.body; return new Response('{"error":"bad"}', { status: 400 }) }
  const r = await forwardHub({ base: 'http://127.0.0.1:8765', ep: 'chat', request: new Request('http://x/api/atlas/hub/api/chat', { method: 'POST', body: '{"messages":[]}' }), fetchImpl, timeoutMs: 1000 })
  assert.equal(body, '{"messages":[]}')
  assert.equal(r.status, 400)
})

test('a hub that is down or too slow gives a JSON error the page can show', async () => {
  const down = await forwardHub({ base: 'http://127.0.0.1:1', ep: 'meta', request: new Request('http://x/a'), fetchImpl: async () => { throw new Error('ECONNREFUSED') }, timeoutMs: 1000 })
  assert.equal(down.status, 502)
  assert.equal((await down.json()).error, 'hub_unreachable')
  const slow = await forwardHub({ base: 'http://127.0.0.1:1', ep: 'meta', request: new Request('http://x/a'), fetchImpl: (u, init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(new Error('aborted')))), timeoutMs: 50 })
  assert.equal(slow.status, 504)
})
