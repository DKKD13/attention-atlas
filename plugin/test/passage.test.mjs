import { test } from 'node:test'
import assert from 'node:assert/strict'
import { libraryTools } from '../lib/library.js'

const hub = { libraryHub: 'http://127.0.0.1:18765' }
const uid = 'news:https://example.test/a?b=c&x=1#后文'
const text = '开头'.repeat(6000) + '𠮷' + '一句话。'.repeat(2)
const item = { uid, text, length: Array.from(text).length, truncated: false }
const get = (fetchImpl, name = 'library_passage') => libraryTools({ hub, fetchImpl }).find(t => t.name === name).execute

test('a long record reports the prefix limit without changing its length or uid', async () => {
  const call = get(async () => Response.json({ ...item, text: text.slice(0, 12000) }), 'library_read')
  const row = JSON.parse(await call({ uid }))
  assert.equal(row.length, item.length)
  assert.equal(row.text.length, 12000)
  assert.equal(row.truncated, true)
  assert.equal(row.uid, uid)
})

test('preserve the whole uid as one parameter and count Unicode code points', async () => {
  const call = get(async (url, init) => {
    const u = new URL(url)
    assert.equal(u.origin + u.pathname, hub.libraryHub + '/api/item')
    assert.deepEqual([...u.searchParams], [['uid', uid]])
    assert.equal(init.redirect, 'error')
    return Response.json(item)
  })
  const row = JSON.parse(await call({ uid, offset: '12001' }))
  assert.equal(row.text, '一句话。一句话。')
  assert.equal(row.nextOffset, null)
  const found = JSON.parse(await call({ uid, quote: '一句话' }))
  assert.equal(found.at, 12001)
  assert.equal(found.repeated, true)
  assert.equal(JSON.parse(await call({ uid, quote: '别的内容' })).matched, false)
})

test('invalid positions and ambiguous requests do not silently fall back to the start', async () => {
  const call = get(async () => Response.json(item))
  for (const args of [{}, { uid: '' }, { uid, quote: '' }, { uid, quote: 'a'.repeat(401) }, { uid, quote: 'b', offset: 0 }, ...[-1, item.length, 0.1, '1e2', 'NaN', true].map(offset => ({ uid, offset }))]) {
    await assert.rejects(call(args))
  }
})

test('missing, incomplete and mismatched records cannot be cited', async () => {
  for (const body of [{ ...item, uid: 'other' }, { ...item, length: 1 }, { ...item, truncated: true }, { ...item, text: null }]) {
    await assert.rejects(get(async () => Response.json(body))({ uid }))
  }
  await assert.rejects(get(async () => new Response(null, { status: 404 }))({ uid }), /uid/)
  await assert.rejects(get(async () => new Response(null, { status: 503 }))({ uid }))
  const blank = JSON.parse(await get(async () => Response.json({ uid, length: 0, text: '' }))({ uid }))
  assert.equal(blank.nextOffset, null)
  assert.equal(blank.text, '')
})
