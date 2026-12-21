// Build the 独立挖掘 page's data from the reading version (markdown) and the report site, and copy the site into
// web/reports/. Run again when either source changes:
//   node plugin/dev/build-explore.mjs <reading.md> <site dir> <web dir>
// The site is copied as is, except that its Google Fonts stylesheet is loaded without blocking the page (the CSS
// already falls back to system fonts), so a network that blocks Google shows the reports at once.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [readingFile, siteDir, webDir] = process.argv.slice(2)
if (!readingFile || !siteDir || !webDir) { console.error('usage: build-explore.mjs <reading.md> <site dir> <web dir>'); process.exit(1) }

const out = join(webDir, 'reports')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
cpSync(siteDir, out, { recursive: true })
const FONT = /<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/[^"]+)">/g
const files = ['index.html', ...readdirSync(join(out, 'r')).map(f => `r/${f}`)].filter(f => f.endsWith('.html'))
for (const f of files) {
  const p = join(out, f)
  const html = readFileSync(p, 'utf8')
  writeFileSync(p, html.replace(FONT, '<link rel="stylesheet" href="$1" media="print" onload="this.media=\'all\'">'))
}

// the cards of the site's index: slug, title, tier lines, one-paragraph conclusion, the small meta lines
const strip = s => s.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim()
const index = readFileSync(join(siteDir, 'index.html'), 'utf8')
const reports = [...index.matchAll(/<a class="card" href="r\/([a-z0-9-]+)\.html"( data-neon="1")?>([\s\S]*?)<\/a>/g)].map(([, slug, neon, body]) => ({
  slug, neon: !!neon,
  title: strip((body.match(/<h3>([\s\S]*?)<\/h3>/) || [])[1] || slug),
  tiers: [...body.matchAll(/<span class="tier ?(l\d)?">([\s\S]*?)<\/span>/g)].map(m => ({ l: m[1] || 'l2', t: strip(m[2]) })),
  say: strip((body.match(/<p>([\s\S]*?)<\/p>/) || [])[1] || ''),
  meta: strip((body.match(/<div class="small">([\s\S]*?)<\/div>/) || [])[1] || '').split('\n').map(s => s.trim()).filter(Boolean),
}))
for (const r of reports) for (const v of r.neon ? ['', '.neon'] : ['']) readFileSync(join(out, 'r', `${r.slug}${v}.html`))  // every card has its page

// the reading version: the link to the original artifact becomes the copy served here
const md = readFileSync(readingFile, 'utf8').replace(/报告站：https:\/\/claude\.ai\/artifact\/\S+/, '报告站：见右栏「打开报告站」')
const asOf = (md.match(/截至 (\d{4}-\d{2}-\d{2})/) || [])[1] || ''
writeFileSync(join(webDir, 'data', 'explore.js'), `window.ATLAS_EXPLORE = ${JSON.stringify({ asOf, md, site: 'reports/index.html', reports })};\n`)
console.log(`reports: ${reports.length} cards, ${files.length} html files copied; reading version ${md.length} chars, as of ${asOf}`)
