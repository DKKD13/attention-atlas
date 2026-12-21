/**
 * The 投研 workspace's skills, shipped inside the plugin (skills/<name>/SKILL.md) and offered through DSH's skill
 * registry the way DSH's own skill-office plugin does it: a provider on ctx.skills. The provider lists them only for
 * conversations whose working directory is the 投研 workspace (or inside it), so other workspaces do not see them.
 * Deploying is just the plugin: nothing is copied into the workspace or the user's skills folder.
 */

import { readdirSync, readFileSync, realpathSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join, sep } from 'node:path'

export const PROVIDER = 'dsh-atlas'
const RANK = 350  // between DSH's project (100/200) and user (400/500) roots: a project skill of the same name still wins
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Frontmatter `name` and `description` plus the body, the shape DSH's filesystem provider reads. */
export function parseSkill(raw, path) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw)
  if (!m) throw new Error(`dsh-atlas: ${path} 没有 frontmatter`)
  const field = k => { const x = new RegExp(`^${k}:\\s*(.+)$`, 'm').exec(m[1]); return x ? x[1].trim().replace(/^["']|["']$/g, '') : '' }
  const name = field('name'), description = field('description')
  if (!NAME.test(name) || !description) throw new Error(`dsh-atlas: ${path} 的 name 或 description 不对`)
  return { name, description, content: raw.slice(m[0].length).trim() }
}

/** Every skills/<dir>/SKILL.md of the plugin. */
export function atlasSkills(root) {
  let dirs = []
  try { dirs = readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort() } catch { return [] }
  return dirs.map(d => {
    const path = join(root, d, 'SKILL.md')
    const { name, description } = parseSkill(readFileSync(path, 'utf8'), path)
    return { name, description, directory: join(root, d), path }
  })
}

const real = p => { try { return realpathSync(p) } catch { return p } }
export const inside = (cwd, root) => { if (!cwd) return false; const c = real(cwd), r = real(root); return c === r || c.startsWith(r + sep) }

/** A provider for ctx.skills.registerProvider: list() for the 投研 workspace only, get() reads the body fresh. */
export function skillProvider({ skills, cwd }) {
  const candidates = skills.map(s => ({
    name: s.name, description: s.description,
    invocation: { modelInvocable: true, userInvocable: true },
    provider: PROVIDER, source: 'plugin', rank: RANK,
    resourceBase: { kind: 'directory', path: s.directory.split(sep).join('/') },
    path: s.path, locator: s.path,
  }))
  return {
    name: PROVIDER,
    list: (options = {}) => Promise.resolve(inside(options.cwd, cwd) ? candidates : []),
    async get(candidate, options = {}) {
      const { rank: _rank, locator, ...summary } = candidate
      const raw = await readFile(locator, { encoding: 'utf8', signal: options.signal })
      return { ...summary, content: parseSkill(raw, locator).content }
    },
  }
}
