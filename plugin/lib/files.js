/**
 * Serving the Atlas `web/` folder on DSH's exact-route channel.
 *
 * DSH 0.2 only has exact routes (no prefix match), so the host scans webDir
 * and registers one route per file. A file is served only when its real path
 * is inside the real webDir; names DSH's route grammar refuses are skipped.
 */

import { readdirSync, realpathSync, statSync } from 'node:fs'
import { extname, join, relative, resolve, sep } from 'node:path'

export const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8',
}

export const contentType = path => TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream'

/** DSH's endpoint segment grammar: letters, digits, `_ $ . -`, never `.` or `..`. */
const SEGMENT = /^[A-Za-z0-9_$.-]+$/
export const routable = rel => rel.split('/').every(s => s !== '' && s !== '.' && s !== '..' && SEGMENT.test(s))

/**
 * Resolve a request path under root, or undefined when it escapes root
 * (`..`, absolute paths, symlinks pointing out, encoded slashes).
 */
export function resolveInside(root, rel) {
  let p
  try { p = decodeURIComponent(String(rel ?? '')) } catch { return undefined }
  if (p === '' || p.includes('\0') || p.startsWith('/') || p.includes('\\')) return undefined
  if (p.split('/').some(s => s === '..' || s === '.' || s === '')) return undefined
  let realRoot
  try { realRoot = realpathSync(root) } catch { return undefined }
  const full = resolve(realRoot, p)
  let real
  try { real = realpathSync(full) } catch { return undefined }
  if (real !== realRoot && !real.startsWith(realRoot + sep)) return undefined
  try { if (!statSync(real).isFile()) return undefined } catch { return undefined }
  return real
}

/** Every servable file under root, as forward-slash relative paths. */
export function scan(root, { max = 2000 } = {}) {
  const out = [], skipped = []
  const walk = dir => {
    let entries
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const e of entries) {
      if (e.name.startsWith('.')) continue
      const full = join(dir, e.name)
      const rel = relative(root, full).split(sep).join('/')
      if (e.isDirectory()) { walk(full); continue }
      if (!e.isFile() && !e.isSymbolicLink()) continue
      if (!routable(rel)) { skipped.push(rel); continue }
      if (out.length >= max) { skipped.push(rel); continue }
      out.push(rel)
    }
  }
  walk(root)
  return { files: out.sort(), skipped }
}

/** index.html with the overlay stylesheet linked after the page's own CSS. */
export function withOverlay(html, version) {
  const link = `<link rel="stylesheet" href="overlay.css?v=${version}" data-atlas-overlay>`
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${link}\n</head>`) : link + html
}
