/**
 * dsh-atlas: the Atlas research panel inside DeepSeek Harness.
 *
 * Host half. It serves the Atlas `web/` folder on exact routes, keeps a small
 * hub the browser panels long-poll (reload version, queued commands, the last
 * view a panel reported, run progress), and gives every conversation the
 * atlas_* tools (read, open, view, ui, run, note, think, status). The browser
 * half lives in `./client.js`.
 */

import { watch, mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { AtlasData } from './data.js'
import { Hub, normalizeLibraryHub } from './hub.js'
import { registerRoutes } from './http.js'
import { Runner } from './runner.js'
import { createTools } from './tools.js'
import { AtlasChat } from './chat.js'
import { NoteStore } from './notes.js'
import { PageViewLog } from './pageviews.js'
import { atlasSkills, skillProvider } from './skills.js'

export const name = 'dsh-atlas'
export const inject = ['tools', 'connection']

const PLUGIN_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ webDir?: string, dataDir?: string, overlayFile?: string, runCommand?: string[] | 'fake', runCwd?: string, runEnv?: Record<string,string>, allowStart?: boolean, appendCwd?: string, appendCommand?: string[], libraryHub?: string, chatCwd?: string }} [config]
 */
export function apply(ctx, config = {}) {
  const home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')
  const webDir = resolve(PLUGIN_DIR, config.webDir || '../web')
  const dataDir = resolve(config.dataDir || join(home, 'dsh-atlas'))
  const overlayFile = resolve(PLUGIN_DIR, config.overlayFile || 'ui/overlay.css')
  const panelCssFile = resolve(PLUGIN_DIR, 'ui/panel.css')
  mkdirSync(dataDir, { recursive: true })
  mkdirSync(dirname(overlayFile), { recursive: true })
  if (!existsSync(overlayFile)) writeFileSync(overlayFile, '')

  const hub = new Hub()
  // the researcher hub on this machine: with it the page in the panel reads the whole store, not just the rows the
  // agent read. Only a loopback http address is taken; anything else is refused loudly and the panel stays as it was.
  if (config.libraryHub) {
    hub.libraryHub = normalizeLibraryHub(config.libraryHub) ?? null
    if (!hub.libraryHub) console.warn(`dsh-atlas: libraryHub ${JSON.stringify(config.libraryHub)} 不是本机地址（只接受 http://127.0.0.1:<端口> 或 http://localhost:<端口>），已忽略`)
  }
  const data = new AtlasData(join(webDir, 'data'))
  // judgements, thinking cards and the owner's marks: one file in dataDir, never in web/data
  const notes = new NoteStore(dataDir)
  notes.onChange = () => hub.touchNotes()
  // which page the owner opened, one line each in dataDir/pageviews.jsonl; off with ATLAS_PAGEVIEWS=0 or dataDir/pageviews_off
  const pageviews = new PageViewLog(dataDir)
  // the Atlas conversation (a real DSH session, created once); the web profile provides sessionController
  const chat = new AtlasChat({
    dataDir,
    cwd: config.chatCwd ? resolve(config.chatCwd) : join(dataDir, 'workspace'),  // same as chatCwd below
    rename: (session, title) => ctx.get?.('sessionTitle')?.rename(session, title),
  })
  ctx.inject?.(['sessionController'], (webCtx) => {
    chat.registry = webCtx.get?.('workspaceRegistry')
    chat.setController(webCtx.sessionController)
    chat.ensureWorkspace().then(() => chat.saved() && chat.ensure()).catch((e) => console.warn(`dsh-atlas: 投研工作区没建好：${e?.message ?? e}`))
    webCtx.effect?.(() => () => chat.setController(undefined), 'dsh-atlas: session controller')
  })
  const fake = config.runCommand === 'fake'
  const runCommand = fake ? [process.execPath, join(PLUGIN_DIR, 'dev/fake-run.mjs')] : config.runCommand
  const runner = new Runner({
    command: runCommand,
    cwd: config.runCwd ? resolve(config.runCwd) : undefined,
    // starting and stopping: always for the fake launcher; for a real one only when the profile says allowStart: true
    allowStart: fake || config.allowStart === true,
    // merging a finished run into Atlas: the repo root the append script runs in (off when unset)
    appendCwd: config.appendCwd ? resolve(config.appendCwd) : undefined,
    ...(config.appendCommand ? { appendCommand: config.appendCommand } : {}),
    env: fake
      ? { ATLAS_WEB_DIR: webDir, ATLAS_RUN_DIR: join(dataDir, 'runs'), ATLAS_REPO_DIR: config.appendCwd ? resolve(config.appendCwd) : dirname(webDir), ...(config.runEnv ?? {}) }
      : (config.runEnv ?? {}),
    onStatus: s => hub.setRun(publicRun(s, runner.quota)),
    onFinish: () => hub.bumpVersion('run'),
    onNotice: text => hub.say(text),
    onPlan: plan => hub.setPlan(plan),
    onMerge: m => {
      hub.setMerge(m)
      if (m.ok) hub.bumpVersion('merge')  // web/data changed: the panels reload
    },
  })
  mkdirSync(join(dataDir, 'runs'), { recursive: true })
  // pick up a run that was already going when the host started (a real launcher is only asked for status)
  if (runCommand) runner.poll()

  // the two 投研 skills ship with the plugin: a skill provider offers them only to conversations in the 投研 workspace
  const chatCwd = config.chatCwd ? resolve(config.chatCwd) : join(dataDir, 'workspace')
  ctx.inject?.(['skills'], (sctx) => {
    const skills = atlasSkills(join(PLUGIN_DIR, 'skills'))
    // the same call DSH's own skill-office plugin makes in its apply; the registry ties it to this context's lifetime
    sctx.skills.registerProvider(() => skillProvider({ skills, cwd: chatCwd }))
  })

  for (const definition of createTools({ defineTool, data, hub, runner, webDir, overlayFile, panelCssFile, notes })) {
    ctx.effect(() => ctx.tools.register(definition), `dsh-atlas: tool ${definition.name}`)
  }

  ctx.effect(() => {
    const routes = registerRoutes(ctx, { hub, runner, chat, data, notes, pageviews, webDir, overlayFile, panelCssFile, logger: console })
    // Any change under webDir, the overlay or the panel chrome reloads the panels.
    let timer
    const changed = (why) => {
      clearTimeout(timer)
      timer = setTimeout(() => { routes.sync(); hub.bumpVersion(why) }, 250)
    }
    const watchers = []
    const watchDir = (dir, why) => {
      try { watchers.push(watch(dir, { recursive: true }, () => changed(why))) } catch (error) { console.warn(`dsh-atlas: cannot watch ${dir}: ${error?.message ?? error}`) }
    }
    watchDir(webDir, 'web')
    watchDir(dirname(overlayFile), 'ui')
    return async () => {
      clearTimeout(timer)
      for (const w of watchers) w.close()
      runner.dispose()
      await routes.dispose()
    }
  }, 'dsh-atlas: routes')
}

/** What the panel strip needs, from one run of the launcher's status. */
function publicRun(s, quota = {}) {
  if (!s?.label) return null
  return {
    id: s.label, state: s.phase, step: s.last_event ?? null,
    agentsSeen: s.agents_seen ?? null, agentsDone: s.agents_done ?? null,
    model: s.model ?? null, quota: quota[s.model] ?? null, date: s.date ?? null, graphOk: s.start_graph_ok ?? null,
    startedAt: Date.parse(s.started) || null, endedAt: Date.parse(s.ended) || null, error: s.error ?? null, reason: s.reason ?? null,
  }
}
