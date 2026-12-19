import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { AtlasChat } from '../lib/chat.js'

const fakeController = () => {
  const known = new Set(); const made = []
  return { made, known,
    async create({ sessionId, cwd }) { made.push({ sessionId, cwd }); known.add(sessionId); return { sessionId } },
    async resolveAgent(id) { if (!known.has(id)) throw new Error('no such session'); return { session: { id } } } }
}

test('creates the Atlas session once, in its own folder, and finds it again', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'chat-'))
  const titles = []
  const chat = new AtlasChat({ dataDir: dir, cwd: join(dir, 'ws'), rename: (s, t) => titles.push([s.id, t]) })
  await assert.rejects(chat.ensure(), /会话服务还没就绪/)
  const c = fakeController(); chat.setController(c)
  const [a, b] = await Promise.all([chat.ensure(), chat.ensure()])
  assert.equal(a, b, 'two clicks at once make one session')
  assert.equal(c.made.length, 1)
  assert.equal(c.made[0].cwd, join(dir, 'ws'))
  assert.ok(existsSync(join(dir, 'ws')))
  assert.deepEqual(titles, [[a, 'Atlas']])
  assert.equal(await chat.ensure(), a)
  assert.equal(c.made.length, 1)
  // the host forgot it (archived, new DSH_HOME): a new one
  c.known.clear()
  const n = await chat.ensure()
  assert.notEqual(n, a)
  assert.equal(c.made.length, 2)
})
