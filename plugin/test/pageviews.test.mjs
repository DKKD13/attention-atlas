import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Hub } from '../lib/hub.js'
import { PAGEVIEW_PATH, pageviewRoute, registerRoutes } from '../lib/http.js'
import { normalizeView, PageViewLog } from '../lib/pageviews.js'
import { tmp } from './helpers.mjs'

const lines = f => (existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [])
const clock = (start = Date.parse('2026-12-21T07:00:00Z')) => { let t = start; const now = () => new Date(t); now.add = ms => { t += ms }; return now }
const post = (body, { qa = false, headers = {} } = {}) => new Request(`http://x${PAGEVIEW_PATH}${qa ? '?qa=1' : ''}`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-atlas-click': '1', 'sec-fetch-site': 'same-origin', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
})

test('views: the four kinds with plain ids; anything else is refused', () => {
  assert.deepEqual(normalizeView({ kind: 'signal', id: '27' }), { kind: 'signal', id: '27' })
  assert.deepEqual(normalizeView({ kind: 'direction', id: 'holosoma-open-whole-body-tracker' }), { kind: 'direction', id: 'holosoma-open-whole-body-tracker' })
  assert.deepEqual(normalizeView({ kind: 'person', id: 'lucas-beyer' }), { kind: 'person', id: 'lucas-beyer' })
  assert.deepEqual(normalizeView({ kind: 'item', id: 'blog:https://openai.com/index/x' }), { kind: 'item', id: 'blog:https://openai.com/index/x' })
  for (const bad of [{}, { kind: 'signal' }, { kind: 'page', id: '1' }, { kind: 'signal', id: '<b>' }, { kind: 'item', id: 'a b' }, { kind: 'person', id: '../etc' }, { kind: 'item', id: 'x'.repeat(201) }])
    assert.equal(normalizeView(bad), undefined, JSON.stringify(bad))
})

test('record writes one line {at, kind, id} and nothing else; a redraw within 2 s counts once', () => {
  const dir = tmp('atlas-pv-'), now = clock()
  const log = new PageViewLog(dir, { now, env: {} })
  assert.equal(log.record({ kind: 'signal', id: '27', title: 'not kept', text: 'not kept' }), 'logged')
  now.add(500); assert.equal(log.record({ kind: 'signal', id: '27' }), 'repeat')
  now.add(500); assert.equal(log.record({ kind: 'direction', id: 'jepa' }), 'logged')
  now.add(3000); assert.equal(log.record({ kind: 'direction', id: 'jepa' }), 'logged')
  assert.equal(log.record({ kind: 'nope', id: '1' }), 'bad')
  const got = lines(join(dir, 'pageviews.jsonl'))
  assert.deepEqual(got.map(l => Object.keys(l).sort()), [['at', 'id', 'kind'], ['at', 'id', 'kind'], ['at', 'id', 'kind']])
  assert.deepEqual(got.map(l => [l.kind, l.id, l.at]), [['signal', '27', '2026-12-21T07:00:00.000Z'], ['direction', 'jepa', '2026-12-21T07:00:01.000Z'], ['direction', 'jepa', '2026-12-21T07:00:04.000Z']])
})

test('off switch: ATLAS_PAGEVIEWS=0, or a pageviews_off file in dataDir (checked on every view)', () => {
  const dir = tmp('atlas-pv-')
  assert.equal(new PageViewLog(dir, { env: { ATLAS_PAGEVIEWS: '0' } }).record({ kind: 'signal', id: '1' }), 'off')
  const log = new PageViewLog(dir, { env: {} })
  writeFileSync(join(dir, 'pageviews_off'), '')
  assert.equal(log.record({ kind: 'signal', id: '1' }), 'off')
  assert.equal(existsSync(join(dir, 'pageviews.jsonl')), false)
})

test('route: only the page itself; ?qa=1 and x-atlas-qa are answered but not logged; bad bodies refused', async () => {
  const dir = tmp('atlas-pv-'), log = new PageViewLog(dir, { env: {} }), file = join(dir, 'pageviews.jsonl')
  let r = await pageviewRoute(log, post({ kind: 'signal', id: '3' }, { headers: { 'x-atlas-click': '' } }))
  assert.equal(r.status, 403)
  r = await pageviewRoute(log, post({ kind: 'signal', id: '3' }, { headers: { 'sec-fetch-site': 'cross-site' } }))
  assert.equal(r.status, 403)
  r = await pageviewRoute(log, post({ kind: 'signal', id: '3' }, { qa: true }))
  assert.deepEqual(await r.json(), { ok: true, result: 'qa' })
  r = await pageviewRoute(log, post({ kind: 'signal', id: '3' }, { headers: { 'x-atlas-qa': '1' } }))
  assert.deepEqual(await r.json(), { ok: true, result: 'qa' })
  assert.deepEqual(lines(file), [])
  r = await pageviewRoute(log, post('not json'))
  assert.equal(r.status, 400)
  r = await pageviewRoute(log, post({ kind: 'signal', id: 'a b' }))
  assert.equal(r.status, 400)
  r = await pageviewRoute(log, post({ kind: 'person', id: 'lucas-beyer' }))
  assert.deepEqual(await r.json(), { ok: true, result: 'logged' })
  assert.deepEqual(lines(file).map(l => [l.kind, l.id]), [['person', 'lucas-beyer']])
})

test('registerRoutes adds the pageview route only when a log is given', () => {
  const reg = pv => {
    const routes = new Map()
    const ctx = { connection: { fetch: { register: r => { routes.set(r.path, r); return () => {} } } } }
    registerRoutes(ctx, { hub: new Hub(), webDir: '/nonexistent', ...(pv ? { pageviews: pv } : {}) })
    return routes
  }
  assert.equal(reg(null).has(PAGEVIEW_PATH), false)
  const r = reg(new PageViewLog(tmp('atlas-pv-'), { env: {} })).get(PAGEVIEW_PATH)
  assert.deepEqual(r.methods, ['POST'])
})
