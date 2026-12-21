import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// The browser half, loaded the way DSH's module loader loads it, against a stand-in for DSH's right pane, to check
// 收起对话 / 展开对话: it uses the pane's own fullscreen switch, remembers the choice, and does nothing where DSH
// already covers the conversation by itself.
function load({ auto = false } = {}) {
  let mod
  const mem = new Map()
  const pane = { expanded: true, mode: 'push', targets: [], opened: 0 }
  const right = {
    isExpanded: () => pane.expanded, toggleExpanded: () => { pane.expanded = !pane.expanded },
    mountedSurface: () => ({ layout: { mode: pane.mode } }),
    commandTarget: (el) => { pane.targets.push(el); return { sessionId: 's' } },
    toggleFullscreen: () => { pane.mode = pane.mode === 'fullscreen' ? 'push' : 'fullscreen' },
    openTab: () => { pane.opened++ }, host: { autoFullscreen: () => auto }, mounted: { getSnapshot: () => 's' },
  }
  const replies = []
  let waiting = null
  globalThis.window = { __ModuleLoader__: { load: ({ factory }) => { mod = factory(() => ({ createElement: () => null, useState: x => [x, () => {}], useEffect: () => {}, useRef: () => ({}), Fragment: 'f' })) } }, addEventListener() {}, removeEventListener() {}, location: { origin: 'http://dsh.test' } }
  globalThis.document = { querySelector: () => null, createElement: () => ({ setAttribute() {}, getAttribute() {}, remove() {} }), head: { appendChild() {} } }
  globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) }
  globalThis.fetch = async (url, init = {}) => {
    if (init.method === 'POST') return new Response('{"ok":true}')
    if (replies.length) return new Response(JSON.stringify(replies.shift()))
    return new Promise((resolve, reject) => { waiting = resolve; init.signal?.addEventListener('abort', () => reject(new Error('aborted'))) })
  }
  new Function(readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8'))()
  const disposers = []
  const ctxOf = () => ({
    effect: (fn) => { const d = fn(); if (typeof d === 'function') disposers.push(d) },
    locale: { register: () => () => {}, bind: () => k => k },
    slots: { inject: (_n, fn) => fn(), register: () => () => {} },
    inject: (names, cb) => {
      if (names[0] === 'layout') cb({ ...ctxOf(), layout: { selectPanel() {} } })
      else if (names[0] === 'sidebarRightTabs') cb({ ...ctxOf(), sidebarRightTabs: { register: () => () => {} }, sidebarRight: right })
    },
  })
  mod.apply(ctxOf())
  const send = (snap) => { replies.push(snap); const w = waiting; waiting = null; w?.(new Response(JSON.stringify(replies.shift()))) }
  return { pane, mem, send, mod, stop: () => disposers.forEach(d => d()) }
}
const snap = (rev, commands) => ({ rev, version: 1, layout: null, commands, lastCommand: commands.length ? commands.at(-1).id : 0, view: null, run: null, plan: null, merge: null, notice: null, calls: [], notesRev: 0 })
const tick = ms => new Promise(r => setTimeout(r, ms))

test('atlas_ui wide folds the conversation with the pane\'s fullscreen switch and side brings it back; the choice is remembered', async () => {
  const { pane, mem, send, stop } = load()
  await tick(20)
  send(snap(1, []))
  await tick(20)
  send(snap(2, [{ id: 1, kind: 'layout', layout: 'wide', at: Date.now() }]))
  await tick(450)
  assert.equal(pane.mode, 'fullscreen')
  assert.equal(mem.get('dsh-atlas-chat-folded'), '1')
  assert.deepEqual(pane.targets, [null])  // the on-screen session's pane, not whatever has focus
  send(snap(3, [{ id: 2, kind: 'layout', layout: 'side', at: Date.now() }]))
  await tick(50)
  assert.equal(pane.mode, 'push')
  assert.equal(mem.get('dsh-atlas-chat-folded'), '0')
  stop()
})

test('below 768px DSH covers the conversation by itself: nothing is toggled', async () => {
  const { pane, send, stop } = load({ auto: true })
  await tick(20)
  send(snap(1, []))
  await tick(20)
  send(snap(2, [{ id: 1, kind: 'layout', layout: 'wide', at: Date.now() }]))
  await tick(450)
  assert.equal(pane.mode, 'push')
  assert.deepEqual(pane.targets, [])
  stop()
})

// 宽度 35% / 50% / 65%: DSH's own drag handle, driven by a press and a release, the way its DragHandle reads them
function withHandle({ frameW = 1600, paneW = 720 } = {}) {
  const calls = []
  // the capture methods live on the prototype, as on a real element: a scripted press has no live pointer to capture
  const proto = {
    setPointerCapture() { throw new Error('InvalidPointerId') },
    hasPointerCapture() { throw new Error('InvalidPointerId') },
    releasePointerCapture() { throw new Error('InvalidPointerId') },
  }
  const handle = Object.assign(Object.create(proto), {
    style: { left: `${frameW - paneW}px` },
    getBoundingClientRect: () => ({ left: frameW - paneW - 4, top: 0, width: 8, height: 900 }),
    // DSH DragHandle: pointerdown captures and records clientX; pointerup → setRightbar(base - (x - origin))
    dispatchEvent(e) {
      calls.push(e.type)
      if (e.type === 'pointerdown') { if (e.button !== 0) return; this.setPointerCapture(e.pointerId); this.origin = e.clientX; this.base = frameW - parseFloat(this.style.left) }
      if (e.type === 'pointerup') { const want = this.base - (e.clientX - this.origin); const w = Math.max(300, Math.min(frameW * 0.7, want)); this.style.left = `${frameW - w}px`; if (this.hasPointerCapture(e.pointerId)) this.releasePointerCapture(e.pointerId) }
      return true
    },
  })
  handle.parentElement = { getBoundingClientRect: () => ({ width: frameW }) }
  return { handle, calls, proto }
}

test('pane width presets move DSH\'s own drag handle to 35 / 50 / 65 % and are remembered; no handle, no switch', async () => {
  globalThis.PointerEvent = class { constructor(type, o) { Object.assign(this, o, { type }) } }
  const { mem, mod, stop } = load()
  const { handle, calls, proto } = withHandle()
  globalThis.document.querySelector = sel => (sel === '[data-side="rightbar"]' ? handle : null)
  const pw = mod._paneWidth
  assert.equal(pw.current(), null)  // 720 / 1600 = 45 %, DSH's first-open width: not a preset
  assert.ok(pw.available())
  for (const [key, px] of [['35', 560], ['50', 800], ['65', 1040]]) {
    assert.equal(pw.set(key), true)
    assert.equal(1600 - parseFloat(handle.style.left), px)
    assert.equal(pw.current(), key)
    assert.equal(mem.get('dsh-atlas-pane-width'), key)
  }
  assert.deepEqual(calls, ['pointerdown', 'pointerup', 'pointerdown', 'pointerup', 'pointerdown', 'pointerup'])
  for (const k of Object.keys(proto)) assert.equal(Object.hasOwn(handle, k), false)  // the element's own methods are back
  assert.throws(() => handle.setPointerCapture(1), /InvalidPointerId/)
  // already there: nothing is dispatched
  pw.set('65'); assert.equal(calls.length, 6)
  // no handle (chat folded away, narrow window): not available, nothing happens, the choice is still kept
  globalThis.document.querySelector = () => null
  assert.equal(pw.available(), false)
  assert.equal(pw.set('35'), false)
  assert.equal(mem.get('dsh-atlas-pane-width'), '35')
  stop()
})
