/**
 * Browser routes on the DSH `/api` channel. Connection authenticates them with
 * the DSH browser cookie and lets only the owner through.
 *
 *   GET  /api/atlas/state         long-poll: version, layout, queued commands, last view, run status
 *   POST /api/atlas/action        {op:'view'|'ack'} from the panel client; {op:'confirm'|'cancel', plan} and {op:'stop', label}
 *                                 come only from the owner's clicks on the panel strip (owner cookie + same-origin header)
 *   GET  /api/atlas/app/<file>    the Atlas web folder, one exact route per file
 *   GET  /api/atlas/app/overlay.css   the CSS overlay (agent-editable)
 *   GET  /api/atlas/ui/panel.css  the plugin's own panel chrome (agent-editable)
 *   GET  /api/atlas/runs          the launcher's `list` (days, lines, models), for the panel's run sheet
 */

import { readFileSync } from 'node:fs'
import { contentType, resolveInside, scan, withOverlay } from './files.js'

export const STATE_PATH = '/api/atlas/state'
export const ACTION_PATH = '/api/atlas/action'
export const APP_PREFIX = '/api/atlas/app/'
export const PANEL_CSS_PATH = '/api/atlas/ui/panel.css'
export const RUNS_PATH = '/api/atlas/runs'

const NO_STORE = { 'cache-control': 'no-store' }

function json(value, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...NO_STORE } })
}

function readOr(path, fallback = '') {
  try { return readFileSync(path, 'utf8') } catch { return fallback }
}

/** Serve one file of webDir, re-checking the path at request time. */
export function serveApp({ webDir, rel, version }) {
  const full = resolveInside(webDir, rel)
  if (full === undefined) return new Response('not found', { status: 404, headers: NO_STORE })
  const type = contentType(full)
  if (rel === 'index.html') return new Response(withOverlay(readFileSync(full, 'utf8'), version), { headers: { 'content-type': type, ...NO_STORE } })
  return new Response(readFileSync(full), { headers: { 'content-type': type, ...NO_STORE } })
}

export function registerRoutes(ctx, { hub, runner, webDir, overlayFile, panelCssFile, logger }) {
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

  disposers.push(reg({
    path: RUNS_PATH, methods: ['GET'],
    fetch: async () => json(runner ? await runner.list() : { ok: false, error: 'not_configured', detail: '没有配置启动器' }),
  }))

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
