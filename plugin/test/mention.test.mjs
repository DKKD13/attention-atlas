import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { AtlasData } from '../lib/data.js'
import { mentionCandidates, mentionLibrary, mentionAddress, mentionText } from '../lib/mention.js'
import { fixtureWeb } from './helpers.mjs'

const model = () => new AtlasData(join(fixtureWeb(), 'data')).get()

test('the @ menu offers signals first by priority, then directions, and narrows by every word', () => {
  const m = model()
  const all = mentionCandidates(m)
  assert.equal(all[0].ref, 'signal-1')  // the high-priority one
  assert.ok(all.some(x => x.section === '技术方向' && x.ref.startsWith('topic-')))
  const hit = mentionCandidates(m, '得分中心化')
  assert.deepEqual(hit.filter(x => x.section === '观察').map(x => x.ref), ['signal-13'])
  assert.deepEqual(mentionCandidates(m, '没有这个词 zzz'), [])
})

test('a reference opens an Atlas address and nothing else', () => {
  assert.equal(mentionAddress('signal-13'), 'signal-13')
  assert.equal(mentionAddress('lib:x:900023'), 'v=library&pin=x%3A900023')
  assert.equal(mentionAddress('javascript:alert(1)'), null)
  assert.equal(mentionAddress('https://example.com'), null)
})

test('the model is given the record, and a library row is read from the hub', async () => {
  const m = model()
  assert.match(await mentionText(m, 'signal-13'), /^\[Atlas signal-13\]\n观察 13：得分中心化/)
  const calls = []
  const fetchImpl = async (url, init) => { calls.push([url, JSON.parse(init.body)]); return new Response(JSON.stringify(JSON.parse(init.body).name === 'read_item'
    ? { uid: 'x:1', person_name: '甲', channel: 'x', published_at: '2026-12-01T00:00:00Z', title: '', text: '正文', url: 'https://x.com/a/1' }
    : { total: 1, items: [{ uid: 'x:1', person_name: '甲', published_at: '2026-12-01T00:00:00Z', title: '', text: '一条关于 KV cache 的帖子' }] })) }
  const t = await mentionText(m, 'lib:x:1', { base: 'http://127.0.0.1:1', fetchImpl })
  assert.match(t, /uid x:1\] 甲 · x · 2026-12-01\n原文：https:\/\/x\.com\/a\/1\n正文/)
  const rows = await mentionLibrary({ base: 'http://127.0.0.1:1', q: 'KV', fetchImpl })
  assert.deepEqual(rows, [{ ref: 'lib:x:1', section: '资料', label: '一条关于 KV cache 的帖子', description: '甲 · 2026-12-01' }])
  assert.deepEqual(await mentionLibrary({ base: 'http://127.0.0.1:1', q: '  ', fetchImpl }), [])  // no words, no search
  assert.match(await mentionText(m, 'lib:x:1'), /没有接资料库服务/)
})
