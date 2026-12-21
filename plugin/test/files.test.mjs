import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { contentType, resolveInside, routable, scan, withOverlay } from '../lib/files.js'
import { serveApp } from '../lib/http.js'
import { fixtureWeb, tmp } from './helpers.mjs'

test('path traversal is refused', () => {
  const web = fixtureWeb()
  const outside = tmp('atlas-secret-')
  writeFileSync(join(outside, 'secret.txt'), 'nope')
  symlinkSync(join(outside, 'secret.txt'), join(web, 'link.txt'))
  symlinkSync(outside, join(web, 'escape'))
  assert.ok(resolveInside(web, 'index.html'))
  assert.ok(resolveInside(web, 'data/graph.js'))
  for (const bad of ['../secret.txt', 'data/../../x', '/etc/passwd', '%2e%2e/x', 'data/%2E%2E/%2E%2E/etc', 'link.txt', 'escape/secret.txt', 'data', '', 'a\\..\\b', 'x\0y', '%E0%A4%A'])
    assert.equal(resolveInside(web, bad), undefined, bad)
})

test('scan lists routable files and skips dotfiles and odd names', () => {
  const web = fixtureWeb()
  writeFileSync(join(web, '.hidden'), 'x')
  writeFileSync(join(web, 'has space.js'), 'x')
  mkdirSync(join(web, 'img'))
  writeFileSync(join(web, 'img', 'a.png'), 'x')
  const { files, skipped } = scan(web)
  assert.ok(files.includes('index.html') && files.includes('data/graph.js') && files.includes('img/a.png'))
  assert.ok(!files.includes('.hidden'))
  assert.deepEqual(skipped, ['has space.js'])
  assert.equal(routable('a/../b'), false)
})

test('content types and the overlay link in index.html', async () => {
  assert.equal(contentType('a.js'), 'text/javascript; charset=utf-8')
  assert.equal(contentType('a.css'), 'text/css; charset=utf-8')
  assert.equal(contentType('a.html'), 'text/html; charset=utf-8')
  assert.equal(contentType('a.bin'), 'application/octet-stream')
  assert.match(withOverlay('<head></head>', 7), /overlay\.css\?v=7.*<\/head>/s)
  const web = fixtureWeb()
  const res = serveApp({ webDir: web, rel: 'index.html', version: 3 })
  assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8')
  const html = await res.text()
  assert.ok(html.indexOf('style.css') < html.indexOf('overlay.css?v=3'), 'overlay comes after the page CSS')
  assert.equal(serveApp({ webDir: web, rel: '../x', version: 1 }).status, 404)
  assert.ok((await serveApp({ webDir: web, rel: 'data/runs.js', version: 1 }).text()).startsWith('window.ATLAS_RUNS'))
})

test('说明 page files under help/ are routable and served as text', () => {
  for (const rel of ['help/body.md', 'help/orig/agent-lead-run.md', 'help/orig/card-v2-diagnosis.md', 'help/orig/explore-explore-round.md'])
    assert.equal(routable(rel), true, rel)
  assert.equal(contentType('help/body.md'), 'text/plain; charset=utf-8')
  const web = fixtureWeb()
  mkdirSync(join(web, 'help', 'orig'), { recursive: true })
  writeFileSync(join(web, 'help', 'orig', 'agent-goal.md'), '# x')
  assert.ok(scan(web).files.includes('help/orig/agent-goal.md'))
  assert.ok(resolveInside(web, 'help/orig/agent-goal.md'))
})
