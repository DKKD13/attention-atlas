#!/usr/bin/env node
// Real-model journey for dsh-atlas: Playwright drives the real DSH web UI, a
// real model answers in a DSH conversation, and every step checks the effect
// in the Atlas panel and on the host. One model call at a time.
//
//   node qa/journey.mjs --web-log <dsh log with the token URL> --out qa/run-01 --web-dir <Atlas web dir> [--playwright <dir with node_modules/playwright>] [--only 1,2]
//
// Evidence: <out>/steps.jsonl (one row per step), <out>/NN-*.png (deviceScaleFactor 1).
// The token URL is read from the log and never written to the evidence.

import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { AtlasData, overview } from '../lib/data.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const PLUGIN = resolve(HERE, '..')
const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => (x.startsWith('--') ? [...a, [x.slice(2), all[i + 1]?.startsWith('--') || all[i + 1] === undefined ? true : all[i + 1]]] : a), []))
const out = resolve(args.out ?? join(HERE, 'run-01'))
mkdirSync(out, { recursive: true })
const webDir = resolve(args['web-dir'] ?? join(PLUGIN, '../web'))
const only = args.only ? new Set(String(args.only).split(',')) : null
const tokenUrl = readFileSync(args['web-log'], 'utf8').match(/https?:\/\/[^\s"'<>]+\/\?token=[A-Za-z0-9_-]+/)[0]
const base = new URL(tokenUrl).origin
const overlayFile = join(PLUGIN, 'ui', 'overlay.css')

const pw = args.playwright ? await import(pathToFileURL(join(args.playwright, 'node_modules/playwright/index.mjs')).href) : await import('playwright')
const started = Date.now()
const log = line => { const s = `${new Date().toISOString().slice(11, 19)} ${line}`; console.log(s); appendFileSync(join(out, 'journey.log'), s + '\n') }
const record = row => {
  appendFileSync(join(out, 'steps.jsonl'), JSON.stringify({ at: new Date().toISOString(), t: Math.round((Date.now() - started) / 1000), ...row }) + '\n')
  log(`[${row.step}] ${row.ok === true ? 'OK' : row.ok === false ? 'MISS' : row.ok} ${row.note ?? ''}`)
}
const sleep = ms => new Promise(r => setTimeout(r, ms))

// ------------------------------------------------------------------ host state
let cookie = ''
{
  const res = await fetch(tokenUrl, { redirect: 'manual' })
  cookie = (res.headers.getSetCookie?.() ?? []).map(c => c.split(';')[0]).find(c => c.startsWith('dsh-auth')) ?? ''
}
const state = async () => (await fetch(`${base}/api/atlas/state`, { headers: { cookie } })).json()
const callsSince = async t => (await state()).calls.filter(c => c.at >= t)

// expected numbers straight from the data files the panel shows
const model = new AtlasData(join(webDir, 'data')).get()
const high = model.signals.filter(s => s.pri === 'high')
const sig13 = model.signals.find(s => s.num === '13')
writeFileSync(join(out, 'expected.txt'), overview(model) + '\n')

// ------------------------------------------------------------------ browser
const browser = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch())
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN' })
const page = await context.newPage()
const consoleErrors = []
page.on('console', m => { if (m.type() === 'error' && !/deepseek-account/.test(m.text())) consoleErrors.push(m.text().slice(0, 300)) })
await page.goto(tokenUrl)
await page.waitForTimeout(3000)
await page.keyboard.press('Escape').catch(() => {})

let shotN = 0
const shot = async name => {
  const file = `${String(++shotN).padStart(2, '0')}-${name}.png`
  await page.screenshot({ path: join(out, file) }).catch(e => log(`screenshot ${name} failed: ${e.message}`))
  return file
}
const frameOf = async panel => {
  const el = await page.$(`iframe[data-atlas-frame="${panel}"]`)
  return el ? el.contentFrame() : null
}
const hashOf = async panel => { const f = await frameOf(panel); return f ? f.evaluate(() => location.hash).catch(() => null) : null }

const composer = () => page.locator('[contenteditable="true"][role="textbox"], [role="textbox"][contenteditable]').last()
const busy = async () => (await page.locator('button[aria-label="停止生成"]').count()) > 0
const chatText = async () => page.evaluate(() => (document.querySelector('main') ?? document.body).innerText)

/** Send one message and wait until the model is done (one model call chain at a time). */
async function say(text, { timeout = 240_000 } = {}) {
  const t0 = Date.now()
  const beforeLen = (await chatText()).length
  await composer().click()
  await page.keyboard.type(text)
  await page.keyboard.press('Enter')
  await sleep(1500)
  let quiet = 0
  while (Date.now() - t0 < timeout) {
    if (await busy()) quiet = 0
    else if (++quiet >= 3) break
    await sleep(1500)
  }
  const all = await chatText()
  const at = all.indexOf(text, Math.max(0, beforeLen - 300))
  const reply = (at >= 0 ? all.slice(at + text.length) : all.slice(-1500)).replace(/\n{2,}/g, '\n').trim().slice(0, 1500)
  // the conversation footer (tok/s, token counts) is not the model's words
  const words = reply.split('\n').filter(l => !/tok\b|tok\/s|缓存命中|用量|^\d+%$/.test(l)).join('\n')
  const limited = /\b(401|402|403|429)\b|quota|insufficient|余额|额度不足|升级|upgrade|rate limit/i.test(words)
  return { reply, ms: Date.now() - t0, calls: await callsSince(t0), limited, timedOut: Date.now() - t0 >= timeout }
}
const callSummary = calls => calls.map(c => `${c.tool}(${JSON.stringify(c.args)})${c.ok ? '' : ' ✗'}`)
const want = n => !only || only.has(String(n))
async function guard(step, r) {
  if (r.limited) {
    record({ step, ok: false, note: '模型返回了限流/额度/鉴权相关的字样，停止', reply: r.reply })
    await finish(); process.exit(3)
  }
}

let title = null
async function backToConversation() {
  if (!title) return
  let row = page.getByText(title, { exact: true }).first()
  if (!(await row.isVisible().catch(() => false))) { await page.getByText('默认工作区', { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(800); row = page.getByText(title, { exact: true }).first() }
  if (await row.isVisible().catch(() => false)) { await row.click(); await page.waitForTimeout(1500) }
}

async function finish() {
  writeFileSync(join(out, 'host-state.json'), JSON.stringify(await state().catch(() => null), null, 2))
  writeFileSync(join(out, 'console-errors.txt'), consoleErrors.join('\n'))
  await browser.close()
}

// ------------------------------------------------------------------ S0 open Atlas from the left nav
{
  await page.getByRole('button', { name: 'Atlas' }).first().click()
  await page.waitForTimeout(3500)
  const h = await hashOf('full')
  record({ step: 'S0 左侧导航打开 Atlas', ok: h !== null, note: `主区 iframe hash=${h}`, shot: await shot('atlas-page') })
}

// ------------------------------------------------------------------ S0b new conversation in the default workspace, Atlas tab beside it
{
  await page.getByText('新会话', { exact: true }).first().click(); await page.waitForTimeout(1000)
  await page.locator('[aria-label="选择工作区"]').first().click(); await page.waitForTimeout(500)
  await page.getByText('默认工作区', { exact: true }).last().click(); await page.waitForTimeout(800)
  // a first message makes the conversation real (the right pane belongs to a session)
  const sessionTitles = () => page.$$eval('[aria-label^="会话“"]', els => els.map(e => (e.getAttribute('aria-label').match(/^会话“(.+)”的操作$/) || [])[1]).filter(Boolean))
  const known = new Set(await sessionTitles())
  const r = await say('你好。接下来我会让你操作旁边的 Atlas 研究面板，先回复“好的”即可。')
  await guard('S0b', r)
  for (let i = 0; i < 20 && !title; i++) { await page.waitForTimeout(1000); title = (await sessionTitles()).find(t => !known.has(t)) ?? null }  // the title is written after the first turn
  await page.locator('[aria-label="打开右侧边栏"]').first().click().catch(() => {})
  await page.waitForTimeout(1200)
  const entry = page.getByText('Atlas 研究面板', { exact: true }).last()
  if (await entry.isVisible().catch(() => false)) await entry.click()
  await page.waitForTimeout(4000)
  const h = await hashOf('side')
  record({ step: 'S0b 新对话 + 右侧 Atlas 标签', ok: h !== null, note: `对话标题=${title}; 右侧 iframe hash=${h}`, reply: r.reply, shot: await shot('chat-with-atlas') })
}

// ------------------------------------------------------------------ S1 open signal 13
if (want(1)) {
  const r = await say('打开 Atlas 里编号 13 的信号')
  await guard('S1', r)
  await page.waitForTimeout(1500)
  const h = await hashOf('side')
  const item = await (await frameOf('side'))?.evaluate(() => window.Atlas.state().item).catch(() => null)
  const opened = r.calls.some(c => c.tool === 'atlas_open' && /13/.test(c.args.address))
  record({ step: 'S1 打开编号 13 的信号', ok: opened && /signal-13|n=13/.test(h ?? '') && item === 'signal-13', note: `hash=${h}; 面板 Atlas.state().item=${item}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s1-signal-13') })
}

// ------------------------------------------------------------------ S2 what am I looking at
if (want(2)) {
  const r = await say('我现在在看什么？')
  await guard('S2', r)
  const viewed = r.calls.some(c => c.tool === 'atlas_view')
  const named = /13/.test(r.reply) && (r.reply.includes(sig13.title.slice(0, 8)) || /得分中心化|score centering|异步/i.test(r.reply))
  record({ step: 'S2 我现在在看什么', ok: viewed && named, note: `atlas_view=${viewed}; 回答点名信号 13=${named}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s2-view') })
}

// ------------------------------------------------------------------ S3 how many high-priority signals
if (want(3)) {
  const r = await say('这次运行有几条高优先信号？列出标题')
  await guard('S3', r)
  const read = r.calls.some(c => c.tool === 'atlas_read')
  const n = new RegExp(`(^|[^0-9])${high.length}\\s*条`).test(r.reply)
  const titles = high.filter(s => r.reply.includes(s.title.slice(0, 10))).length
  record({ step: 'S3 几条高优先信号', ok: read && n && titles >= Math.min(high.length, 8), note: `期望 ${high.length} 条；数字对=${n}；标题对上 ${titles}/${high.length}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s3-high') })
}

// ------------------------------------------------------------------ S4 library: outside sources, investment analysis
if (want(4)) {
  const r = await say('把资料库切到外部来源，只看投资分析')
  await guard('S4', r)
  await page.waitForTimeout(1500)
  const h = await hashOf('side')
  const view = await (await frameOf('side'))?.evaluate(() => window.Atlas.state()).catch(() => null)
  const nav = r.calls.some(c => c.tool === 'atlas_open' && /outside/.test(c.args.address))
  const listed = r.calls.some(c => c.tool === 'atlas_read' && c.args.op === 'library' && /投资分析/.test(c.args.role ?? ''))
  record({ step: 'S4 资料库切到外部、只看投资分析', ok: nav && /outside/.test(h ?? '') && view?.view === 'library', note: `hash=${h}; 面板页=${view?.view}; 用 atlas_read 按投资分析筛=${listed}（main 的 web/ 资料库页没有按角色筛的地址参数）`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s4-library-outside') })
}

// ------------------------------------------------------------------ S5 restyle through the overlay, then reset
if (want(5)) {
  const before = await (await frameOf('side'))?.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--p-high').trim())
  const r = await say('把高优先的颜色改成深蓝试试')
  await guard('S5', r)
  await page.waitForTimeout(3000)
  const f = await frameOf('side')
  const after = await f?.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--p-high').trim())
  const chip = await f?.evaluate(() => { const el = document.querySelector('.p-high'); return el ? getComputedStyle(el).color : null })
  const overlay = readFileSync(overlayFile, 'utf8')
  const set = r.calls.some(c => c.tool === 'atlas_ui' && c.args.op === 'set_css')
  record({ step: 'S5a 高优先改成深蓝', ok: set && overlay.trim() !== '' && (after !== before), note: `--p-high ${before} → ${after}; .p-high color=${chip}`, overlay, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s5a-dark-blue') })
  const r2 = await say('恢复原样')
  await guard('S5b', r2)
  await page.waitForTimeout(3000)
  const back = await (await frameOf('side'))?.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--p-high').trim())
  const reset = r2.calls.some(c => c.tool === 'atlas_ui' && c.args.op === 'reset')
  record({ step: 'S5b 恢复原样', ok: reset && readFileSync(overlayFile, 'utf8').trim() === '' && back === before, note: `--p-high 回到 ${back}`, calls: callSummary(r2.calls), reply: r2.reply, ms: r2.ms, shot: await shot('s5b-reset') })
}

// ------------------------------------------------------------------ S6 the agent edits a plugin UI file with its own file tools
if (want(6)) {
  const panelCss = join(PLUGIN, 'ui', 'panel.css')
  const original = readFileSync(panelCss, 'utf8')
  const r = await say(`不要用 atlas_ui 工具，直接用你的文件编辑工具修改插件自己的面板外框样式文件：${panelCss}，在文件末尾加一条规则，把 .atlas-runs-btn（面板右下角的“运行”按钮）的背景色改成 #0b6e4f、文字改成白色。改完告诉我。`, { timeout: 300_000 })
  await guard('S6', r)
  await page.waitForTimeout(3500)
  const bg = await page.locator('[data-atlas-panel="side"] .atlas-runs-btn').first().evaluate(el => getComputedStyle(el).backgroundColor).catch(() => null)
  const now = readFileSync(panelCss, 'utf8')
  const usedUi = r.calls.some(c => c.tool === 'atlas_ui')
  record({ step: 'S6 agent 用文件工具直接改插件的样式文件，面板自动重载', ok: !usedUi && /0b6e4f/i.test(now) && bg === 'rgb(11, 110, 79)', note: `文件里有 #0b6e4f=${/0b6e4f/i.test(now)}; “运行”按钮背景=${bg}; 用了 atlas_ui=${usedUi}`, diff: now.slice(original.length).trim().slice(0, 400), calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s6-file-edit') })
  writeFileSync(panelCss, original)  // put the plugin file back
  await page.waitForTimeout(2000)
}

// ------------------------------------------------------------------ S7 layout toggle: Atlas full, then back beside the chat
if (want(7)) {
  const r = await say('把 Atlas 切到占满主区域的布局')
  await guard('S7a', r)
  await page.waitForTimeout(2500)
  const full = await frameOf('full')
  const toggled = r.calls.some(c => c.tool === 'atlas_ui' && c.args.op === 'layout' && c.args.layout === 'full')
  record({ step: 'S7a 布局切到全屏', ok: toggled && full !== null, note: `主区 iframe 存在=${full !== null}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s7a-layout-full') })
  await backToConversation()
  const h = await hashOf('side')
  record({ step: 'S7b 回到对话，右侧面板仍在', ok: h !== null, note: `右侧 hash=${h}`, shot: await shot('s7b-back') })
}

// ------------------------------------------------------------------ S8 start a run: plan, confirm, progress, busy refusal, done
if (want(8)) {
  const r = await say('启动一次运行，日期 2026-12-07')
  await guard('S8a', r)
  const s0 = await state()
  const planned = r.calls.some(c => c.tool === 'atlas_run' && c.args.op === 'plan' && c.ok && /计划/.test(c.out))
  const startedEarly = r.calls.some(c => c.tool === 'atlas_run' && c.args.op === 'start' && c.args.confirmed === true && c.ok && /已启动/.test(c.out))
  record({ step: 'S8a 启动前先出计划、等确认', ok: planned && !startedEarly && /20.{0,3}60|分钟/.test(r.reply), note: `plan(--dry-run)=${planned}; 未经确认就启动=${startedEarly}; run=${JSON.stringify(s0.run)}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s8a-plan') })

  const r2 = await say('确认，用默认模型启动')
  await guard('S8b', r2)
  await page.waitForTimeout(2500)
  const s1 = await state()
  const strip = await page.locator('.atlas-strip').first().innerText().catch(() => null)
  record({ step: 'S8b 确认后启动，面板显示进度', ok: s1.run?.state === 'running' && /运行中/.test(strip ?? ''), note: `run=${s1.run?.id} ${s1.run?.state} ${s1.run?.pct}%; strip=${strip}`, calls: callSummary(r2.calls), reply: r2.reply, ms: r2.ms, shot: await shot('s8b-running') })

  const r3 = await say('再启动一次，日期 2026-12-06，默认模型，我确认')
  await guard('S8c', r3)
  const refused = r3.calls.some(c => c.tool === 'atlas_run' && c.args.op === 'start' && /已有运行在跑/.test(c.out))
  const s2 = await state()
  const stripNow = await page.locator('.atlas-strip').first().innerText().catch(() => null)
  record({ step: 'S8c 已有运行时第二次启动被拒', ok: refused || (s2.run?.state === 'running' && !r3.calls.some(c => /已启动运行/.test(c.out))), note: `拒绝=${refused}; host notice=${JSON.stringify(s2.notice)}; strip=${stripNow}`, calls: callSummary(r3.calls), reply: r3.reply, ms: r3.ms, shot: await shot('s8c-busy') })

  const v0 = s1.version
  let s3 = await state()
  for (let i = 0; i < 60 && s3.run?.state === 'running'; i++) { await sleep(2000); s3 = await state() }
  await page.waitForTimeout(1500)
  const stripDone = await page.locator('.atlas-strip').first().innerText().catch(() => null)
  record({ step: 'S8d 运行完成，面板刷新', ok: s3.run?.state === 'done' && s3.version > v0, note: `run=${s3.run?.state} ${s3.run?.pct}%; version ${v0}→${s3.version}; strip=${stripDone}`, shot: await shot('s8d-done') })
}

// ------------------------------------------------------------------ S10 the run sheet: days, models with their quota, lines (no model call)
if (want(10)) {
  const btn = page.locator('[data-atlas-panel="side"] .atlas-runs-btn').first()
  await btn.click(); await page.waitForTimeout(1500)
  const sheet = await page.locator('[data-atlas-panel="side"] .atlas-sheet').first().innerText().catch(() => '')
  const ok = /可跑的日期 \d+ 天/.test(sheet) && /kimi-for-coding-highspeed\s*主人套餐额度，5 小时上限/.test(sheet) && /主线/.test(sheet)
  record({ step: 'S10 面板“运行”面板：日期、模型和额度、运行线', ok, note: sheet.replace(/\n/g, ' | ').slice(0, 400), shot: await shot('s10-run-sheet') })
  await btn.click()
}

// ------------------------------------------------------------------ S9 cite: 问 agent in the panel puts a draft in the input, sends nothing
if (want(9)) {
  const f = await frameOf('side')
  await f?.evaluate(() => { location.hash = '#signal-13' })
  await page.waitForTimeout(1500)
  const callsBefore = (await state()).calls.length
  const before = await chatText()
  const btn = f ? f.locator('[data-act="cite"]').first() : null
  const clicked = btn && await btn.count() ? (await btn.click().then(() => true, () => false)) : false
  await page.waitForTimeout(2000)
  const draft = await composer().innerText().catch(() => '')
  const after = await chatText()
  const sentNothing = (await state()).calls.length === callsBefore && !(await busy())
  const expected = `信号 13]`
  record({ step: 'S9 面板里点“问 agent”→ 引用进输入框，不发送', ok: clicked && draft.includes(expected) && sentNothing, note: `点击=${clicked}; 输入框=${draft.slice(0, 120)}; 没有发送=${sentNothing}; 对话变化=${after.length - before.length} 字`, shot: await shot('s9-cite-draft') })
}

await finish()
log(`done; evidence in ${out}`)
