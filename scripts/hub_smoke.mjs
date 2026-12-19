// The library over a researcher hub's whole store, checked in a real browser against whatever the hub holds.
// Every check compares the page with the hub's own answers, so it runs on any store, real or test.
//
//   node scripts/hub_smoke.mjs --base http://127.0.0.1:8765 [--out <folder for screenshots>] [--playwright <dir with node_modules/playwright>]
//
// It only reads: GET requests to the hub and clicks in the page. Screenshots show the hub's content, so --out
// should be a folder on the same machine that is not synced or committed anywhere.
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const args = {}
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1]
const BASE = (args.base || 'http://127.0.0.1:8765').replace(/\/$/, '')
const pw = args.playwright ? await import(pathToFileURL(join(args.playwright, 'node_modules/playwright/index.mjs')).href) : await import('playwright')
const chromium = pw.chromium || pw.default.chromium
if (args.out) mkdirSync(args.out, { recursive: true })

const api = async (path) => { const t = Date.now(), r = await fetch(`${BASE}/api/${path}`); return { status: r.status, ms: Date.now() - t, body: r.ok ? await r.json() : null } }
const norm = (s) => String(s || '').toLowerCase().replace(/[\s\-_.]/g, '')
const num = (s) => +String(s || '').replace(/,/g, '').match(/\d+/)?.[0]
let pass = 0, fail = 0
const ok = (name, cond, detail) => { if (cond) pass++; else fail++; console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail === undefined ? '' : '  ' + JSON.stringify(detail))) }

// ---- what the hub says, before any page is opened
const meta = await api('meta')
if (meta.status !== 200) { console.log(`FAIL the hub at ${BASE} does not answer /api/meta (status ${meta.status})`); process.exit(2) }
const M = meta.body
console.log(`hub: ${M.n_items} items, ${M.n_people} people, ${M.n_sources} sources; atlas ${M.atlas}; /api/meta ${meta.ms} ms`)
if (M.atlas !== true) { console.log('FAIL the hub does not host the Atlas page (meta.atlas is not true): set HUB_ATLAS_WEB to the web/ folder, or put it where the hub looks'); process.exit(2) }
const facets = await api('facets'), people = await api('people?sort=items'), sources = await api('sources?sort=layer')
const first = await api('items?limit=200&snippet=600')
ok('the hub answers facets, people, sources, items', [facets, people, sources, first].every((r) => r.status === 200), { facets: facets.ms, people: people.ms, sources: sources.ms, items: first.ms })
const F = facets.body, of = (dim, value) => (F[dim] || []).find((x) => x.value === value)?.n ?? 0
// the shapes the page relies on
const items = first.body.items, shape = (v) => (v === null ? 'null' : Array.isArray(v) ? 'list' : typeof v)
const shapes = { published_at: [...new Set(items.map((x) => String(x.published_at || '').replace(/\d/g, '9')))].slice(0, 4), parent: [...new Set(items.map((x) => shape(x.parent ?? null)))],
  agent_runs: [...new Set(items.map((x) => shape(x.agent_runs ?? null)))], agent_cites: [...new Set(items.map((x) => shape(x.agent_cites ?? null)))], text: [...new Set(items.map((x) => shape(x.text ?? null)))] }
ok('items have the shapes the page reads', shapes.published_at.every((s) => /^9999-99-99T99:99:99Z$/.test(s)) && shapes.parent.every((s) => ['null', 'object'].includes(s)) && shapes.agent_runs.every((s) => ['null', 'list'].includes(s)) && shapes.agent_cites.every((s) => ['null', 'list'].includes(s)), shapes)

// ---- the page
// Playwright's own browser where it is installed, this machine's Chrome otherwise
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const p = await ctx.newPage()
const errs = [], bad = []
p.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 300)))
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 300)) })
p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + new URL(r.url()).pathname) })
const settle = async () => { await p.waitForFunction(() => { const r = document.querySelector('#libRes'); return !r || r.getAttribute('aria-busy') === 'false' }, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(150) }
// the counts beside the list come in after it: on a large store the hub needs longer to count every group than to list a page
const counted = async () => { const t = Date.now(); await p.waitForFunction(() => { const s = document.querySelector('#libSide'); return !s || s.getAttribute('aria-busy') === 'false' }, null, { timeout: 30000 }).catch(() => {}); return Date.now() - t }
const go = async (hash) => { const t = Date.now(); await p.goto(`${BASE}/${hash}`, { waitUntil: 'load' }); await p.waitForFunction(() => window.Atlas && window.Atlas.state().library === 'full', null, { timeout: 15000 }).catch(() => {}); await settle(); return Date.now() - t }
const jump = async (hash) => { const t = Date.now(); await p.evaluate((h) => { location.hash = h }, hash); await p.waitForTimeout(200); await settle(); return Date.now() - t }
const info = () => p.evaluate(() => {
  const t = (s) => (document.querySelector(s) || {}).textContent || ''
  return { hash: decodeURIComponent(location.hash), library: window.Atlas.state().library, n: t('#libN'), rows: document.querySelectorAll('#libList .it').length, nav: t('#nLibrary'), head: t('#libHead .h-item'),
    tabs: [...document.querySelectorAll('#libHead .tabs a')].map((a) => a.textContent.trim()), chips: [...document.querySelectorAll('.chips .chip-x')].map((a) => a.textContent.trim()), marks: document.querySelectorAll('#libList mark').length }
})
const shot = async (name) => { if (args.out) await p.screenshot({ path: join(args.out, name) }) }
const facetN = (group, value) => p.evaluate(([g, v]) => { const a = [...document.querySelectorAll(`[data-facet="${g}"] li a`)].find((x) => (x.dataset.fk || '') === `${g}:${v}`); return a ? +a.querySelector('.n').textContent.replace(/,/g, '') : null }, [group, value])

let ms = await go('#library')
let i = await info()
ok('the library shows the whole store', i.library === 'full' && num(i.n) === M.n_items && num(i.nav) === M.n_items && i.rows === Math.min(60, M.n_items), { ms, n: i.n, nav: i.nav, rows: i.rows })
const counts_ms = await counted()
await shot('1-library.png')
const groups = await p.evaluate(() => [...document.querySelectorAll('.facets [data-facet]')].map((x) => x.dataset.facet))
ok('groups of filters, once the counts are in', ['ly', 'ki', 'time', 'agent'].every((g) => groups.includes(g)), { counts_ms, groups })
const layers = {}
for (const v of ['researchers', 'field', 'outside']) layers[v] = { page: await facetN('ly', v), hub: of('layer', v) || null }
ok('the first group counts what the hub counts', Object.values(layers).every((x) => x.page === x.hub), layers)

// one layer, then a role inside it
if (of('layer', 'outside')) {
  ms = await jump('#library-outside'); i = await info()
  ok('外部: as many as the hub counts', num(i.n) === of('layer', 'outside') && i.chips.length === 1, { ms, n: i.n })
  const role = await api('facets?layer=outside'), top = (role.body.role || []).filter((x) => x.value !== 'none' && x.n).sort((a, b) => b.n - a.n)[0]
  if (top) { ms = await jump(`#v=library&layer=outside&role=${encodeURIComponent(top.value)}`); i = await info(); ok(`外部 and ${top.value}: as many as the hub counts`, num(i.n) === top.n && i.chips.length === 2, { ms, n: i.n, hub: top.n, facets_ms: role.ms }) }
}

// what the agent read and cited
for (const [value, word] of [['read', 'agent 读过'], ['cited', 'agent 引用过']]) {
  if (!of('agent', value)) { console.log(`     no item is marked ${value} by the agent in this store`); continue }
  ms = await jump(`#v=library&agent=${value}`); i = await info()
  ok(`${word}: as many as the hub counts`, num(i.n) === of('agent', value) && i.chips.includes(word), { ms, n: i.n })
}
const cites = await p.evaluate(() => [...document.querySelectorAll('#libList .it-m a[href^="#"]')].slice(0, 40).map((a) => a.getAttribute('href')))
if (of('agent', 'cited')) ok('a cited item links to where the agent used it', cites.length > 0 && cites.every((h) => /^#(signal|topic|person)-/.test(h)), cites.slice(0, 3))

// search and dates
ms = await go('#library')
await p.fill('#libq', 'agent'); await p.waitForTimeout(500); const t0 = Date.now(); await settle(); i = await info()
const q = await api('items?limit=1&q=agent')
ok('search "agent": as many as the hub finds, words marked', num(i.n) === q.body.total && (q.body.total === 0 || i.marks > 0), { ms: Date.now() - t0 + 500, n: i.n, hub_ms: q.ms })
await p.fill('#libq', ''); await p.waitForTimeout(500); await settle()
const newest = String(items[0]?.published_at || '').slice(0, 10)
if (newest) {
  const since = new Date(Date.parse(newest) - 30 * 864e5).toISOString().slice(0, 10), d = await api(`items?limit=1&since=${since}&until=${newest}`)
  await p.fill('[data-date="since"]', since); await p.waitForTimeout(200); await settle()
  await p.fill('[data-date="until"]', newest); await p.waitForTimeout(200); await settle(); i = await info()
  ok(`dates ${since} to ${newest}: as many as the hub counts`, num(i.n) === d.body.total && i.chips.length === 2, { n: i.n, hub: d.body.total })
  await p.click('#libDatesClear'); await p.waitForTimeout(200); await settle()
}

// the order of the list. A hub that does not know `sort` answers newest first whatever is asked: then there is nothing to check.
const old = await api('items?limit=5&sort=old'), oldest = old.body ? old.body.items : []
if (oldest.length && items.length && oldest[0].uid !== items[0].uid && (await p.$('#libSort'))) {
  await p.selectOption('#libSort', 'old'); await p.waitForTimeout(200); await settle(); i = await info()
  const top = await p.evaluate(() => (document.querySelector('#libList .it') || { dataset: {} }).dataset.uid || '')
  ok('旧的在前: the first row is the oldest item the hub holds', oldest.filter((x) => x.published_at === oldest[0].published_at).some((x) => x.uid === top) && /sort=old/.test(i.hash) && num(i.n) === M.n_items, { hash: i.hash, hub_ms: old.ms })
  await p.selectOption('#libSort', 'new'); await p.waitForTimeout(200); await settle()
} else console.log('     this hub does not order items, or the page has no order control: order not checked')

// the whole text of one item, and more rows
const opener = await p.$('#libList .it [data-act="hub-open"]')
if (opener) {
  const li = await opener.evaluateHandle((b) => b.closest('li')), uid = await li.evaluate((x) => x.dataset.uid), before = await li.evaluate((x) => (x.querySelector('.it-x') || { textContent: '' }).textContent.length)
  await opener.click(); await p.waitForSelector(`#libList .it[data-uid="${uid.replace(/["\\]/g, '\\$&')}"] .it-x.full`, { timeout: 10000 }).catch(() => {})
  const full = await p.evaluate((u) => { const x = [...document.querySelectorAll('#libList .it')].find((li) => li.dataset.uid === u); const f = x && x.querySelector('.it-x.full'); return f ? f.textContent.length : 0 }, uid)
  ok('展开全文 shows more than the row did', full > before, { before, full })
  await shot('2-open.png')
  await p.click('#libList .it [data-act="hub-close"]'); await p.waitForTimeout(150)
} else console.log('     no row on the first page is long enough to open')
if (M.n_items > 60) { await p.click('[data-act="hub-more"]'); await p.waitForFunction((n) => document.querySelectorAll('#libList .it').length === n, Math.min(120, M.n_items), { timeout: 15000 }).catch(() => {}); i = await info(); ok('60 more rows', i.rows === Math.min(120, M.n_items), i.rows) }

// 按来源看
ms = await go('#library-sources')
const sv = await p.evaluate(() => ({ people: document.querySelectorAll('#hubPeople tbody tr').length, secs: [...document.querySelectorAll('[data-block^="library.sources."]')].map((x) => x.dataset.block.split('.').pop()) }))
ok('按来源看 lists every person the hub follows', sv.people === people.body.length && sv.secs.includes('researchers'), { ms, ...sv, hub_people: people.body.length, hub_sources: sources.body.length })
await shot('3-sources.png')

// the people the agent keeps a page for: does the hub know each of them?
const atlasPeople = await p.evaluate(() => (window.ATLAS_GRAPH.people || []).map((x) => ({ id: x.id, name: x.name, handle: x.handle, aka: x.aka || [] })))
const hubBy = new Map(); people.body.forEach((h) => [h.id, h.name, h.name_zh].filter(Boolean).forEach((n) => hubBy.set(norm(n), h)))
const match = (a) => [a.id, ...String(a.name).split(' / '), a.handle].map((n) => hubBy.get(norm(n))).find(Boolean) || null
const matched = atlasPeople.filter(match), missing = atlasPeople.filter((a) => !match(a))
ok(`the hub knows the people the agent keeps a page for (${matched.length} of ${atlasPeople.length})`, missing.length === 0, missing.map((a) => `${a.id} / ${a.name} / ${a.handle}`))
const pick = matched.map((a) => ({ a, h: match(a) })).sort((x, y) => y.h.n_items - x.h.n_items)[0]
if (pick) {
  await go(`#person-${pick.a.id}`)
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.item-page .tabs.sub a')].map((x) => ({ t: x.textContent.trim(), h: decodeURIComponent(x.getAttribute('href')), on: x.getAttribute('aria-current') })))
  ok(`${pick.a.name}: the agent's page carries the three tabs`, tabs.length === 3 && tabs[0].on === 'true' && num(tabs[1].t) === pick.h.n_items && num(tabs[2].t) === (pick.h.n_about || 0), tabs.map((x) => x.t))
  ms = await jump(`#v=library&person=${pick.a.id}`); i = await info()
  ok(`${pick.a.name}: own posts, as many as the hub holds`, num(i.n) === pick.h.n_items && i.hash === `#v=library&person=${pick.h.id}` && i.tabs.length === 3, { ms, n: i.n, hash: i.hash })
  await p.waitForFunction(() => document.querySelectorAll('.hub-ch li').length > 0, null, { timeout: 8000 }).catch(() => {})
  const ch = await p.evaluate(() => [...document.querySelectorAll('.hub-ch li')].map((x) => x.textContent.trim()))
  ok(`${pick.a.name}: where the person publishes is listed`, ch.length > 0, ch.slice(0, 6))
  await shot('4-person.png')
  ms = await jump(`#v=library&about=${pick.h.id}`); i = await info()
  ok(`${pick.a.name}: reports and interviews, as many as the hub holds`, num(i.n) === (pick.h.n_about || 0), { ms, n: i.n, hub: pick.h.n_about || 0 })
}
const only = people.body.filter((h) => h.n_items && !atlasPeople.some((a) => match(a) === h))[0]
if (only) {
  await go(`#person-${only.id}`); i = await info()
  // 画像 is a tab of its own where the library has written one for this person
  ok(`${only.name}: a person only the hub knows gets a list of their own`, num(i.n) === only.n_items && i.tabs.length === (only.portrait ? 3 : 2) && i.hash === `#v=library&person=${only.id}`, { n: i.n, hash: i.hash, head: i.head, tabs: i.tabs })
}

// a source by its name, and one run
const src = sources.body.filter((s) => s.n_items).sort((a, b) => b.n_items - a.n_items)[0]
if (src) { ms = await go(`#v=library&source=${encodeURIComponent(src.name)}`); i = await info(); ok(`source by name (${src.name}): as many as the hub holds`, num(i.n) === src.n_items && i.head === src.name, { ms, n: i.n, hub: src.n_items }) }
const run = (M.agent_runs || []).slice(-1)[0]
if (run) { ms = await go(`#v=library&run=${encodeURIComponent(run.run)}`); i = await info(); ok(`one run (${run.run}): as many as the hub counts`, num(i.n) === run.n, { ms, n: i.n, hub: run.n }) }

// 知识归类: the column's four groups, and one content type against the hub's own count
if (M.n_labeled) {
  const fac = await api('facets')
  const top = (dim) => (fac.body[dim] || []).filter((x) => x.n).sort((a, b) => b.n - a.n)[0]
  const c = top('content'), tp = top('topic')
  ms = await go('#library')
  const shown = await p.evaluate(() => ['content', 'substance', 'direction', 'topic'].filter((k) => document.querySelector(`[data-facet="${k}"]`)))
  ok(`归类: ${M.n_labeled} of ${M.n_items} items are labelled, and the column has their groups`, shown.length === 4, shown)
  if (c) {
    const inCol = await facetN('content', c.value)
    ms = await go(`#v=library&content=${encodeURIComponent(c.value)}`)
    i = await info()
    const hub = await api(`items?content=${encodeURIComponent(c.value)}&limit=1`)
    const lb = await p.evaluate(() => { const r = document.querySelector('#libList .it .it-lb'); return r ? [...r.children].map((x) => x.textContent) : null })
    ok(`归类 ${c.label}: the column's count, the list and the hub agree`, inCol === c.n && num(i.n) === hub.body.total && i.chips.some((x) => x.startsWith(c.label)),
      { ms, col: inCol, n: i.n, hub: hub.body.total, chips: i.chips })
    ok(`归类 ${c.label}: the chip says it, so the rows do not repeat it`, lb === null || !lb.includes(c.label), lb)
  }
  if (tp) {
    ms = await go(`#v=library&topic=${encodeURIComponent(tp.value)}`)
    i = await info()
    const hub = await api(`items?topic=${encodeURIComponent(tp.value)}&limit=1`)
    ok(`归类 话题 ${tp.value}: as many as the hub holds`, num(i.n) === hub.body.total, { ms, n: i.n, hub: hub.body.total })
  }
  ms = await go('#v=library&labeled=1')
  i = await info()
  ok('归类: 只看归过类的 is the hub\'s own count', num(i.n) === M.n_labeled, { ms, n: i.n, hub: M.n_labeled })
} else {
  console.log('note: this store has no 知识归类 yet (meta.n_labeled is 0), so those checks are skipped')
}

// narrow and dark
await p.setViewportSize({ width: 390, height: 844 }); await go('#library')
const over = await p.evaluate(() => { const v = document.querySelector('#view'); return { view: v.scrollWidth - v.clientWidth, doc: document.documentElement.scrollWidth - innerWidth } })
ok('390 px wide: nothing runs off the side', over.view <= 1 && over.doc <= 1, over)
await shot('5-narrow.png')

ok('no page errors, no failed requests', errs.length === 0 && bad.length === 0, { errs: errs.slice(0, 5), bad: bad.slice(0, 5) })
console.log(`\n${pass} passed, ${fail} failed`)
await browser.close()
process.exit(fail ? 1 : 0)
