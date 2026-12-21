/**
 * Browser routes on the DSH `/api` channel. Connection authenticates them with
 * the DSH browser cookie and lets only the owner through.
 *
 *   GET  /api/atlas/state         long-poll: version, layout, queued commands, last view, run status
 *   POST /api/atlas/action        {op:'view'|'ack'|'openChat'} from the panel client; {op:'confirm'|'cancel', plan} and {op:'stop', label}
 *                                 come only from the owner's clicks on the panel strip (owner cookie + same-origin header)
 *   GET  /api/atlas/app/<file>    the Atlas web folder, one exact route per file
 *   GET  /api/atlas/app/overlay.css   the CSS overlay (agent-editable)
 *   GET  /api/atlas/ui/panel.css  the plugin's own panel chrome (agent-editable)
 *   GET  /api/atlas/mention?q=    what the conversation's @ menu offers (signals, directions, library rows); ?ref= gives the text for the model
 *   GET  /api/atlas/runs          the launcher's `list` (days, lines, models), for the panel's run sheet
 *   GET  /api/atlas/hub/api/<ep>  the researcher hub's read API, forwarded to libraryHub (only when configured)
 *   POST /api/atlas/hub/api/chat  the hub's library assistant, forwarded the same way
 *   GET  /api/atlas/notes?target= notes, thinking cards and the owner's marks (自选, verdicts) for the page
 *   POST /api/atlas/notes         {op:'marks'|'migrate', mine, verdicts} and {op:'remove', id} from the page only
 *                                 (owner cookie + x-atlas-click header + a same-origin fetch)
 *   POST /api/atlas/pageview      {kind, id}: the page the owner opened (signal / direction / person / item), from the
 *                                 page only (same guard as notes); ?qa=1 or x-atlas-qa: 1 is dropped. See pageviews.js.
 */

import { readFileSync } from 'node:fs'
import { contentType, resolveInside, scan, withOverlay } from './files.js'
import { LIBRARY_PATH } from './hub.js'
import { mentionCandidates, mentionLibrary, mentionText } from './mention.js'

export const STATE_PATH = '/api/atlas/state'
export const ACTION_PATH = '/api/atlas/action'
export const APP_PREFIX = '/api/atlas/app/'
export const PANEL_CSS_PATH = '/api/atlas/ui/panel.css'
export const RUNS_PATH = '/api/atlas/runs'
export const MENTION_PATH = '/api/atlas/mention'
export const NOTES_PATH = '/api/atlas/notes'
export const PAGEVIEW_PATH = '/api/atlas/pageview'

const NO_STORE = { 'cache-control': 'no-store' }

// the hub endpoints the Atlas page reads (web/app.js hubGet) plus the assistant; nothing that writes to the store
export const HUB_GET = ['meta', 'facets', 'items', 'item', 'people', 'person', 'sources', 'source', 'people_facets', 'chat_progress']
export const HUB_POST = ['chat']
// how long the plugin waits for the hub before it answers 504: /api/meta counts the whole store (30 s on a large one),
// a list or one item 20 s; the page itself waits longer (35 s) and asks once more, so a slow hub reads as loading
export const HUB_TIMEOUT = { meta: 30_000, items: 20_000, item: 20_000 }
export const HUB_TIMEOUT_OTHER = 30_000

/** Forward one request to the hub on this machine and hand its answer back as is. */
export async function forwardHub({ base, ep, request, fetchImpl = fetch, timeoutMs }) {
  const url = new URL(request.url)
  const target = `${base}/api/${ep}${url.search}`
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeoutMs)
  const stop = () => ctl.abort()
  request.signal?.addEventListener?.('abort', stop, { once: true })
  try {
    const init = { method: request.method, signal: ctl.signal, headers: { accept: 'application/json' } }
    if (request.method === 'POST') {
      init.body = await request.text()
      init.headers['content-type'] = 'application/json'
    }
    const r = await fetchImpl(target, init)
    return new Response(await r.arrayBuffer(), { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json; charset=utf-8', ...NO_STORE } })
  } catch (error) {
    const timedOut = ctl.signal.aborted && !request.signal?.aborted
    return json({ error: timedOut ? 'hub_timeout' : 'hub_unreachable', detail: timedOut ? '资料库服务太久没有回应' : `读不到本机资料库：${error?.message ?? error}` }, timedOut ? 504 : 502)
  } finally {
    clearTimeout(timer)
    request.signal?.removeEventListener?.('abort', stop)
  }
}

function json(value, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...NO_STORE } })
}

function readOr(path, fallback = '') {
  try { return readFileSync(path, 'utf8') } catch { return fallback }
}

/**
 * The page's notes and marks. Reads are plain; a write must come from the Atlas page itself: the header a page script
 * sets (a cross-site form cannot, and a cross-site fetch with it needs a preflight nobody answers) and, where the
 * browser says, a same-origin fetch.
 */
export async function notesRoute(notes, request) {
  if (request.method === 'GET') {
    const target = new URL(request.url).searchParams.get('target') || undefined
    try { return json({ ok: true, ...notes.list(target), marks: notes.marks() }) } catch (error) { return json({ ok: false, error: 'bad_target', detail: String(error?.message ?? error) }, 400) }
  }
  const site = request.headers.get('sec-fetch-site')
  if (request.headers.get('x-atlas-click') !== '1' || (site && site !== 'same-origin')) return json({ ok: false, error: 'not_the_page', detail: '只有 Atlas 页面自己能改批注和标记' }, 403)
  let body
  try { body = await request.json() } catch { return json({ ok: false, error: 'bad_json', detail: '请求体不是 JSON' }, 400) }
  try {
    switch (body?.op) {
      case 'marks': return json({ ok: true, marks: notes.setMarks({ mine: body.mine, verdicts: body.verdicts }) })
      case 'migrate': return json({ ok: true, ...notes.migrate({ mine: body.mine, verdicts: body.verdicts }) })
      case 'remove': { const gone = notes.removeNote(body.id); return json({ ok: !!gone, ...(gone ? { removed: gone.id } : { error: 'not_found', detail: '没有这条批注' }) }, gone ? 200 : 404) }
      default: return json({ ok: false, error: 'bad_op', detail: `未知操作：${String(body?.op)}` }, 400)
    }
  } catch (error) { return json({ ok: false, error: 'bad_request', detail: String(error?.message ?? error) }, 400) }
}

/**
 * One page view from the Atlas page. Same guard as a notes write. A QA or test page says so with ?qa=1 (or the
 * x-atlas-qa: 1 header) and is answered without being logged; so is everything while the log is switched off.
 */
export async function pageviewRoute(pageviews, request) {
  const site = request.headers.get('sec-fetch-site')
  if (request.headers.get('x-atlas-click') !== '1' || (site && site !== 'same-origin')) return json({ ok: false, error: 'not_the_page' }, 403)
  if (new URL(request.url).searchParams.get('qa') === '1' || request.headers.get('x-atlas-qa') === '1') return json({ ok: true, result: 'qa' })
  let body
  try { body = await request.json() } catch { return json({ ok: false, error: 'bad_json' }, 400) }
  const result = pageviews.record(body)
  return json({ ok: result !== 'bad', result }, result === 'bad' ? 400 : 200)
}

/** Serve one file of webDir, re-checking the path at request time. */
export function serveApp({ webDir, rel, version }) {
  const full = resolveInside(webDir, rel)
  if (full === undefined) return new Response('not found', { status: 404, headers: NO_STORE })
  const type = contentType(full)
  if (rel === 'index.html') return new Response(withOverlay(readFileSync(full, 'utf8'), version), { headers: { 'content-type': type, ...NO_STORE } })
  return new Response(readFileSync(full), { headers: { 'content-type': type, ...NO_STORE } })
}

export function registerRoutes(ctx, { hub, runner, chat, data, notes, pageviews, webDir, overlayFile, panelCssFile, logger, fetchImpl }) {
  const disposers = []
  const reg = route => ctx.connection.fetch.register({ requestBody: 'buffered', ...route })

  disposers.push(reg({
    path: STATE_PATH, methods: ['GET'],
    fetch: async (request) => {
      const url = new URL(request.url)
      const since = Number(url.searchParams.get('since'))
      const cmd = Number(url.searchParams.get('cmd')) || 0
      if (url.searchParams.get('wait') === '1' && Number.isFinite(since)) await hub.waitForChange(since, request.signal)
      return json(hub.snapshot(cmd))
    },
  }))

  disposers.push(reg({
    path: ACTION_PATH, methods: ['POST'],
    fetch: async (request) => {
      let body
      try { body = await request.json() } catch { return json({ error: '请求体不是 JSON' }, 400) }
      switch (body?.op) {
        case 'view': hub.setView(body.state, body.panel); return json({ ok: true })
        case 'ack': hub.ack(Number(body.id), body.panels); return json({ ok: true })
        case 'openChat': {
          // the Atlas conversation: find it again or create it (owner cookie; the client then opens it)
          if (!chat) return json({ ok: false, error: 'not_configured', detail: 'DSH 无会话服务' })
          try { return json({ ok: true, sessionId: await chat.ensure() }) } catch (error) { return json({ ok: false, error: 'chat_failed', detail: String(error?.message ?? error) }) }
        }
        case 'confirm': case 'cancel': case 'stop': {
          // a click in the panel: the browser sends this header only from the plugin's own buttons (same origin, owner cookie)
          if (request.headers.get('x-atlas-click') !== '1') return json({ ok: false, error: 'not_a_click', detail: '只有面板上的按钮能做这个' }, 403)
          if (!runner) return json({ ok: false, error: 'not_configured', detail: '没有配置启动器' })
          if (body.op === 'cancel') return json({ ok: runner.cancelPlan(String(body.plan ?? '')) })
          if (body.op === 'stop') return json(await runner.stop(String(body.label ?? '')))
          return json(await runner.confirm(String(body.plan ?? '')))
        }
        default: return json({ error: `未知操作：${String(body?.op)}` }, 400)
      }
    },
  }))

  if (notes) {
    disposers.push(reg({
      path: NOTES_PATH, methods: ['GET', 'POST'],
      fetch: request => notesRoute(notes, request),
    }))
  }

  if (pageviews) {
    disposers.push(reg({
      path: PAGEVIEW_PATH, methods: ['POST'],
      fetch: request => pageviewRoute(pageviews, request),
    }))
  }

  disposers.push(reg({
    path: RUNS_PATH, methods: ['GET'],
    fetch: async () => json(runner ? await runner.list() : { ok: false, error: 'not_configured', detail: '没有配置启动器' }),
  }))

  disposers.push(reg({
    path: MENTION_PATH, methods: ['GET'],
    fetch: async (request) => {
      if (!data) return json({ ok: false, error: 'not_configured', items: [] })
      const url = new URL(request.url)
      let m
      try { m = data.get() } catch (error) { return json({ ok: false, error: 'no_data', detail: String(error?.message ?? error), items: [] }) }
      const ref = url.searchParams.get('ref')
      if (ref) return json({ ok: true, text: await mentionText(m, ref, { base: hub.libraryHub, fetchImpl }) })
      const q = url.searchParams.get('q') ?? ''
      const [own, lib] = await Promise.all([mentionCandidates(m, q), mentionLibrary({ base: hub.libraryHub, q, fetchImpl })])
      return json({ ok: true, items: [...own, ...lib] })
    },
  }))

  // the researcher hub, reached through DSH's own origin so its login guards it and a remote browser can use it
  if (hub.libraryHub) {
    for (const ep of HUB_GET) disposers.push(reg({ path: `${LIBRARY_PATH}/api/${ep}`, methods: ['GET'], fetch: request => forwardHub({ base: hub.libraryHub, ep, request, fetchImpl, timeoutMs: HUB_TIMEOUT[ep] ?? HUB_TIMEOUT_OTHER }) }))
    for (const ep of HUB_POST) disposers.push(reg({ path: `${LIBRARY_PATH}/api/${ep}`, methods: ['POST'], fetch: request => forwardHub({ base: hub.libraryHub, ep, request, fetchImpl, timeoutMs: 180_000 }) }))
  }

  disposers.push(reg({
    path: `${APP_PREFIX}overlay.css`, methods: ['GET'],
    fetch: async () => new Response(readOr(overlayFile), { headers: { 'content-type': 'text/css; charset=utf-8', ...NO_STORE } }),
  }))
  disposers.push(reg({
    path: PANEL_CSS_PATH, methods: ['GET'],
    fetch: async () => new Response(readOr(panelCssFile), { headers: { 'content-type': 'text/css; charset=utf-8', ...NO_STORE } }),
  }))

  // one exact route per file of webDir, kept in step with the folder
  const fileRoutes = new Map()
  const sync = () => {
    const { files, skipped } = scan(webDir)
    const want = new Set(files.filter(f => f !== 'overlay.css'))
    for (const [rel, dispose] of fileRoutes) if (!want.has(rel)) { fileRoutes.delete(rel); void dispose() }
    for (const rel of want) {
      if (fileRoutes.has(rel)) continue
      try {
        fileRoutes.set(rel, reg({ path: APP_PREFIX + rel, methods: ['GET'], fetch: async () => serveApp({ webDir, rel, version: hub.version }) }))
      } catch (error) { logger?.warn?.(`dsh-atlas: route ${rel}: ${error?.message ?? error}`) }
    }
    if (skipped.length) logger?.warn?.(`dsh-atlas: ${skipped.length} files not served (names DSH routes refuse): ${skipped.slice(0, 5).join(', ')}`)
    return files.length
  }
  sync()

  return {
    sync,
    files: () => [...fileRoutes.keys()],
    dispose: async () => {
      hub.close()
      await Promise.all([...disposers, ...fileRoutes.values()].map(d => d()))
    },
  }
}
