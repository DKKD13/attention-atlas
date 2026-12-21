import test from 'node:test'
import assert from 'node:assert/strict'
import { check, checkAll } from '../../scripts/check_design.mjs'

test('the stylesheets follow docs/DESIGN.md', () => {
  assert.deepEqual(checkAll().flatMap((x) => x.bad), [])
})

test('check_design reports each kind of break, and nothing on a clean rule', () => {
  const css = (rule) => `/* ---------- type roles: */\n.h-sec { font-size: var(--fs-h2); line-height: var(--lh-h2); }\n/* ---------- rest ---------- */\n${rule}\n`
  const one = (rule, file = 'web/style.css') => check(file, css(rule), 0).bad
  assert.deepEqual(one('.a { font-size: var(--fs-body); line-height: var(--lh-read); font-weight: var(--fw-strong); padding: 8px 12px; }'), [])
  assert.match(one('.a { font-size: 14px; line-height: var(--lh-body); }')[0], /not one of the five/)
  assert.match(one('.a { font-size: var(--fs-body-l); line-height: var(--lh-body); }')[0], /not one of the five/)
  assert.match(one('.a { font-weight: 500; }')[0], /only 400 and 600/)
  assert.match(one('.a { line-height: 1.7; }')[0], /by hand/)
  assert.match(one('.a { font: 13px/1.5 sans-serif; }')[0], /by hand/)
  assert.match(one('.a { font-size: var(--fs-label); }')[0], /without its line height/)
  assert.match(one('.a { font-size: var(--fs-h3); line-height: var(--lh-label); }')[0], /with var\(--lh-label\)/)
  assert.match(one('@container view (max-width: 1px) { .card .h-sec { font-size: var(--fs-h3); line-height: var(--lh-h3); } }')[0], /heading role/)
  assert.match(one('.card .btn { height: 36px; margin: 8px; }')[0], /height: a button's look belongs/)
  assert.deepEqual(one('.card .btn { flex: none; margin: 8px; }'), [])
  assert.match(one('.card .tag { height: 20px; }')[0], /a tag's box belongs/)
  assert.match(one('.a { border-radius: 7px; }')[0], /corner sizes/)
  assert.match(one('.a { padding: 7px; }')[0], /4px scale/)
  assert.match(one('.a { font-size: 12px; }', 'plugin/ui/panel.css').join(), /not one of the five/)
  assert.deepEqual(one('.a { font-size: 17px; /* ds-ok: a glyph */ }'), [])
})
