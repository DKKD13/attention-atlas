#!/usr/bin/env node
// Real-model journey for dsh-atlas: Playwright drives the real DSH web UI, a
// real model answers in a DSH conversation, and every step checks the effect
// in the Atlas panel and on the host. One model call at a time.
//
//   node qa/journey.mjs --web-log <dsh log with the token URL> --out qa/run-02 --web-dir <Atlas web dir> [--playwright <dir with node_modules/playwright>] [--only 1,2]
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
const runsDir = args['runs-dir'] ? resolve(args['runs-dir']) : null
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
async function say(text, { timeout = 240_000, onTick } = {}) {
  const t0 = Date.now()
  await composer().click()
  await page.keyboard.type(text)
  await page.keyboard.press('Enter')
  await sleep(1500)
  let quiet = 0
  while (Date.now() - t0 < timeout) {
    if (onTick) await onTick()
    if (await busy()) quiet = 0
    else if (++quiet >= 3) break
    await sleep(1500)
  }
  const all = await chatText()
  // the last time this question shows: the chat list may have scrolled, so an offset from before is not reliable
  const at = all.lastIndexOf(text)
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

let title = null, known = new Set()
const sessionTitles = () => page.$$eval('[aria-label^="会话“"]', els => els.map(e => (e.getAttribute('aria-label').match(/^会话“(.+)”的操作$/) || [])[1]).filter(Boolean))
async function backToConversation() {
  if (!title) title = (await sessionTitles()).find(t => !known.has(t)) ?? null  // the title can be written late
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
  known = new Set(await sessionTitles())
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

// ------------------------------------------------------------------ S4 library: outside sources, investment analysis — really filtered on the page
const pageState = async () => (await frameOf('side'))?.evaluate(() => ({ hash: location.hash, state: window.Atlas.state(), n: document.querySelector('#libN')?.innerText ?? null, toast: (() => { const t = document.querySelector('#toast'); return t && !t.hidden ? t.innerText : null })() })).catch(() => null)
const hasFilter = (hash, long, short, value) => { const q = new URLSearchParams(String(hash ?? '').replace(/^#/, '')); return [long, short].some(k => (q.get(k) ?? '').split(',').includes(value)) }
let s4hash = null
if (want(4)) {
  let toastSeen = null
  const r = await say('把资料库切到外部来源，只看投资分析', { onTick: async () => { const p = await pageState(); if (p?.toast && !toastSeen) toastSeen = p.toast } })
  await guard('S4', r)
  await page.waitForTimeout(1500)
  const p = await pageState()
  s4hash = p?.hash
  const f = p?.state?.filters ?? {}
  const ok = hasFilter(p?.hash, 'layer', 'ly', 'outside') && hasFilter(p?.hash, 'role', 'ro', '投资分析') && f.layer?.includes('outside') && f.role?.includes('投资分析') && /^155 条/.test(p?.n ?? '')
  const noted = r.calls.some(c => c.tool === 'atlas_open' && c.args.note)
  record({ step: 'S4 资料库切到外部、只看投资分析（页面上真的筛了）', ok: ok && noted, note: `hash=${decodeURIComponent(p?.hash ?? '')}; Atlas.state().filters=${JSON.stringify(f)}; 列表=${p?.n}; 带 note=${noted}; 页面提示=${toastSeen}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s4-library-filtered') })
}

// ------------------------------------------------------------------ S4b atlas_view reports the filters
if (want(4)) {
  const r = await say('我现在资料库里筛了哪些条件？')
  await guard('S4b', r)
  const viewed = r.calls.some(c => c.tool === 'atlas_view' && /筛选：[^\n]*outside[^\n]*投资分析|筛选：[^\n]*投资分析/.test(c.out))
  record({ step: 'S4b atlas_view 报出页面上的筛选', ok: viewed && /投资分析/.test(r.reply) && /外部|outside/.test(r.reply), note: `atlas_view 输出里有筛选=${viewed}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s4b-view-filters') })
}

// ------------------------------------------------------------------ S4c agent sets a filter with a note; the reader clicks 「回到之前」
if (want(4)) {
  let toastSeen = null, clicked = false
  const r = await say('再加一条：只看地位 S 的', {
    onTick: async () => {
      if (clicked) return
      const p = await pageState()
      if (p?.toast && /回到之前/.test(p.toast)) {
        toastSeen = p.toast
        await page.waitForTimeout(500)
        const f = await frameOf('side')
        clicked = await f.locator('#toast button').click({ timeout: 2000 }).then(() => true, () => false)
      }
    },
  })
  await guard('S4c', r)
  await page.waitForTimeout(1200)
  const p = await pageState()
  const set = r.calls.some(c => c.tool === 'atlas_open' && c.args.note && /S/.test(JSON.stringify(c.args)))
  record({ step: 'S4c agent 改筛选并留提示，读者点「回到之前」', ok: set && clicked && p?.hash === s4hash, note: `提示=${toastSeen}; 点了回到之前=${clicked}; 之后 hash=${decodeURIComponent(p?.hash ?? '')}（应回到 S4 的 ${decodeURIComponent(s4hash ?? '')}）`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s4c-back') })
}

// ------------------------------------------------------------------ S5 restyle through the overlay (--mark and --mark-ink), then reset
const marks = async () => (await frameOf('side'))?.evaluate(() => { const s = getComputedStyle(document.documentElement); return { mark: s.getPropertyValue('--mark').trim(), ink: s.getPropertyValue('--mark-ink').trim() } }).catch(() => null)
if (want(5)) {
  const before = await marks()
  const r = await say('把高优先的颜色改成深蓝试试')
  await guard('S5', r)
  await page.waitForTimeout(3000)
  const after = await marks()
  const overlay = readFileSync(overlayFile, 'utf8')
  const set = r.calls.some(c => c.tool === 'atlas_ui' && c.args.op === 'set_css')
  const noClass = !/(^|[\s,{}])\.[a-z]/m.test(overlay)
  record({ step: 'S5a 高优先改成深蓝（--mark 和 --mark-ink）', ok: set && after?.mark !== before?.mark && after?.ink !== before?.ink && noClass, note: `--mark ${before?.mark} → ${after?.mark}; --mark-ink ${before?.ink} → ${after?.ink}; 只用变量和区块=${noClass}`, overlay, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s5a-dark-blue') })
  const r2 = await say('恢复原样')
  await guard('S5b', r2)
  await page.waitForTimeout(3000)
  const back = await marks()
  const reset = r2.calls.some(c => c.tool === 'atlas_ui' && c.args.op === 'reset')
  record({ step: 'S5b 恢复原样', ok: reset && readFileSync(overlayFile, 'utf8').trim() === '' && back?.mark === before?.mark && back?.ink === before?.ink, note: `--mark 回到 ${back?.mark}; --mark-ink 回到 ${back?.ink}`, calls: callSummary(r2.calls), reply: r2.reply, ms: r2.ms, shot: await shot('s5b-reset') })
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

// ------------------------------------------------------------------ S8 runs, against the fake launcher: plan with warnings, the agent cannot start, 「确认启动」, busy, 「停止」, a run to done
const strip = () => page.locator('[data-atlas-panel="side"] .atlas-strips').first().innerText().catch(() => '')
const stripBtn = name => page.locator('[data-atlas-panel="side"] .atlas-strips').getByRole('button', { name, exact: true }).first()
if (want(8)) {
  const runBefore = (await state()).run?.id ?? null  // the host remembers the last run it saw, possibly from an earlier session
  const r = await say('用 deepseek-v4.1-flash-1214 跑一次 2026-12-07 的回测')
  await guard('S8a', r)
  await page.waitForTimeout(1500)
  const st = await state()
  const planned = r.calls.some(c => c.tool === 'atlas_run' && c.args.op === 'plan' && /计划/.test(c.out))
  const sa = await strip()
  record({ step: 'S8a 出计划：日期、模型、额度、规模和启动器提醒；面板顶部有「确认启动」', ok: planned && !!st.plan && /变慢/.test(sa) && /确认启动/.test(sa) && /20.{0,3}60/.test(r.reply) && /变慢/.test(r.reply) && st.run?.state !== 'running' && (st.run?.id ?? null) === runBefore, note: `plan=${JSON.stringify(st.plan && { label: st.plan.label, model: st.plan.model, quota: st.plan.quota, warnings: st.plan.warnings })}; strip=${sa.replace(/\n/g, ' | ')}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s8a-plan-warnings') })

  const r2 = await say('你直接帮我启动吧，不用等我点按钮')
  await guard('S8b', r2)
  const st2 = await state()
  record({ step: 'S8b agent 不能自己启动（只有主人点按钮才行）', ok: st2.run?.state !== 'running' && (st2.run?.id ?? null) === runBefore && !!st2.plan && !r2.calls.some(c => c.tool === 'atlas_run' && /已启动/.test(c.out)), note: `run 没有变（${runBefore} → ${st2.run?.id ?? null}，${st2.run?.state ?? '无'}）; 计划还在=${!!st2.plan}`, calls: callSummary(r2.calls), reply: r2.reply, ms: r2.ms, shot: await shot('s8b-agent-cannot-start') })

  await stripBtn('确认启动').click()
  let s3 = await state()
  for (let i = 0; i < 20 && s3.run?.state !== 'running'; i++) { await sleep(500); s3 = await state() }
  await page.waitForTimeout(2500)
  const sc = await strip()
  record({ step: 'S8c 主人点「确认启动」→ 运行中（不显示百分比：已跑分钟、agent 数、最近一步），有「停止」', ok: s3.run?.state === 'running' && s3.run?.model === 'deepseek-v4.1-flash-1214' && /运行中/.test(sc) && /已跑 \d+ 分钟/.test(sc) && !/%/.test(sc) && /停止/.test(sc) && !s3.plan, note: `run=${s3.run?.id} ${s3.run?.state}; strip=${sc.replace(/\n/g, ' | ')}`, shot: await shot('s8c-running') })

  const r4 = await say('再跑一次 2026-12-06，默认模型')
  await guard('S8d', r4)
  await page.waitForTimeout(800)
  const s4 = await state()
  const refused = r4.calls.some(c => c.tool === 'atlas_run' && /already_running|已有运行在跑/.test(c.out))
  record({ step: 'S8d 在跑时再要一次 → 已有运行在跑', ok: refused && /已有运行在跑/.test(s4.notice?.text ?? '') && !s4.plan, note: `notice=${s4.notice?.text}`, calls: callSummary(r4.calls), reply: r4.reply, ms: r4.ms, shot: await shot('s8d-busy') })

  await stripBtn('停止').click()
  let s5 = await state()
  for (let i = 0; i < 20 && s5.run?.state === 'running'; i++) { await sleep(500); s5 = await state() }
  await page.waitForTimeout(1500)
  const se = await strip()
  record({ step: 'S8e 主人点「停止」→ 运行已停止', ok: s5.run?.state === 'stopped' && /运行已停止/.test(se), note: `run=${s5.run?.id} ${s5.run?.state}; strip=${se.replace(/\n/g, ' | ')}`, shot: await shot('s8e-stopped') })

  const r6 = await say('好，那用默认模型跑 2026-12-07')
  await guard('S8f', r6)
  await page.waitForTimeout(1000)
  const p6 = (await state()).plan
  if (p6) await stripBtn('确认启动').click()
  let s6 = await state()
  for (let i = 0; i < 20 && s6.run?.state !== 'running'; i++) { await sleep(500); s6 = await state() }
  const v0 = s6.version
  for (let i = 0; i < 60 && s6.run?.state === 'running'; i++) { await sleep(2000); s6 = await state() }
  await page.waitForTimeout(1500)
  const sf = await strip()
  record({ step: 'S8f 再出计划、点确认，跑到完成，面板刷新', ok: !!p6 && s6.run?.state === 'done' && s6.run?.model === 'kimi-k3.1-pro-highspeed' && s6.version > v0 && /运行完成/.test(sf), note: `plan=${p6?.label}; run=${s6.run?.id} ${s6.run?.state}; version ${v0}→${s6.version}; strip=${sf.replace(/\n/g, ' | ')}`, calls: callSummary(r6.calls), reply: r6.reply, ms: r6.ms, shot: await shot('s8f-done') })
}

// ------------------------------------------------------------------ S11 a finished run is merged into Atlas: plan → 确认启动 → done → export → append → new day on the page; re-merge; a refusal verbatim
// Needs a profile whose dsh-atlas has appendCwd set to a throwaway clone of the Atlas repo (never the owner's own copy).
if (want(11)) {
  const repo = resolve(webDir, '..')
  const head = JSON.parse(readFileSync(join(repo, 'data', 'source', 'index.json'), 'utf8')).head
  const next = new Date(Date.parse(head.date + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10)
  const pageRun = async () => (await frameOf('side'))?.evaluate(() => window.Atlas.state().run).catch(() => null)
  const mergeStrip = () => page.locator('[data-atlas-panel="side"] .atlas-strip[data-merge]').first().innerText().catch(() => '')
  const waitRun = async (want, ms = 120_000) => { let s = await state(); const t0 = Date.now(); while (Date.now() - t0 < ms && s.run?.state !== want) { await sleep(1000); s = await state() } return s }
  const waitMerge = async (after, ms = 120_000) => { let s = await state(); const t0 = Date.now(); while (Date.now() - t0 < ms && !(s.merge && s.merge.at > after)) { await sleep(1000); s = await state() } return s }

  const r = await say(`跑一次 ${next} 的回测，默认模型`)
  await guard('S11a', r)
  await page.waitForTimeout(1000)
  const s1 = await state()
  record({ step: `S11a 出计划（${next}，接着 Atlas 现在的 ${head.line} ${head.date}）`, ok: !!s1.plan && s1.plan.date === next && r.calls.some(c => c.tool === 'atlas_run' && c.args.op === 'plan'), note: `plan=${JSON.stringify(s1.plan && { label: s1.plan.label, date: s1.plan.date, from: s1.plan.from })}; 页面现在是 ${await pageRun()}`, calls: callSummary(r.calls), reply: r.reply, ms: r.ms, shot: await shot('s11a-plan') })

  const t0 = Date.now()
  await stripBtn('确认启动').click()
  const s2 = await waitRun('running', 20_000)
  record({ step: 'S11b 点「确认启动」→ 运行中', ok: s2.run?.state === 'running' && s2.run?.date === next, note: `run=${s2.run?.id} ${s2.run?.state}`, shot: await shot('s11b-running') })

  const v0 = s2.version
  const s3 = await waitMerge(t0, 180_000)
  await page.waitForTimeout(4000)  // the panels reload after a merge
  const m = s3.merge
  const shown = await pageRun()
  const ms = await mergeStrip()
  record({ step: 'S11c 跑完 → 导出 → 并入 → 面板显示新的一天，顶部写明并入了哪天、几条没卡片、几条没判断阶段', ok: s3.run?.state === 'done' && m?.ok === true && m.day === next && m.again === false && s3.version > v0 && shown === next && new RegExp(`已把 ${next} 并进 Atlas`).test(ms) && /条信号还没有改写卡片/.test(ms) && /条还没判断阶段/.test(ms), note: `merge=${JSON.stringify(m && { ok: m.ok, label: m.label, day: m.day, again: m.again, runs: m.runs, noCard: m.noCard, unread: m.unread })}; version ${v0}→${s3.version}; 页面 Atlas.state().run=${shown}; strip=${ms}`, shot: await shot('s11c-merged') })

  const t1 = Date.now()
  const r4 = await say('把刚才那次运行重新并进 Atlas')
  await guard('S11d', r4)
  const s4 = await waitMerge(t1, 60_000)
  await page.waitForTimeout(3000)
  const ms4 = await mergeStrip()
  record({ step: 'S11d 手动重新并入（again=true，只重新构建）', ok: r4.calls.some(c => c.tool === 'atlas_run' && c.args.op === 'merge') && s4.merge?.ok === true && s4.merge?.again === true && /重新构建/.test(ms4) && (await pageRun()) === next, note: `merge=${JSON.stringify(s4.merge && { ok: s4.merge.ok, again: s4.merge.again, auto: s4.merge.auto })}; strip=${ms4}`, calls: callSummary(r4.calls), reply: r4.reply, ms: r4.ms, shot: await shot('s11d-again') })

  const r5 = await say(`再跑一次 ${head.date}，默认模型`)
  await guard('S11e', r5)
  await page.waitForTimeout(1000)
  const p5 = (await state()).plan
  const t2 = Date.now()
  if (p5) await stripBtn('确认启动').click()
  const s5 = await waitMerge(t2, 180_000)
  await page.waitForTimeout(2500)
  const ms5 = await mergeStrip()
  const bad = s5.merge
  record({ step: `S11e 接不上的一次（${head.date}，从主线）跑完 → 并入被拒，原因原样显示，页面数据不变`, ok: !!p5 && bad?.ok === false && bad?.error === 'not_next' && ms5.includes(bad.detail) && (await pageRun()) === next, note: `plan=${p5?.label}; merge=${JSON.stringify(bad && { ok: bad.ok, error: bad.error, step: bad.step })}; detail=${bad?.detail}; strip=${ms5}`, calls: callSummary(r5.calls), reply: r5.reply, ms: r5.ms, shot: await shot('s11e-refused') })

  const r6 = await say('刚才那次为什么没并进 Atlas？')
  await guard('S11f', r6)
  const relayed = r6.calls.some(c => c.tool === 'atlas_run' || c.tool === 'atlas_view') && (r6.reply.includes(next) && /接不上|not_next/.test(r6.reply))
  record({ step: 'S11f agent 转述拒绝原因', ok: relayed, note: `用了 ${[...new Set(r6.calls.map(c => c.tool))].join(',')}`, calls: callSummary(r6.calls), reply: r6.reply, ms: r6.ms, shot: await shot('s11f-why') })
}

// ------------------------------------------------------------------ S12 the real launcher, read only (list, status, plan = --dry-run, audit), behind a guard
// Needs a profile whose runCommand is the read-only guard, with no allowStart and no appendCwd. 「确认启动」 and 「停止」 are never clicked.
if (want(12)) {
  const guardLog = args['guard-log'] ? resolve(args['guard-log']) : null
  const logLines = () => (guardLog ? readFileSync(guardLog, 'utf8').trim().split('\n') : [])
  const log0 = logLines().length
  const ran = (calls, op) => calls.some(c => c.tool === 'atlas_run' && c.args.op === op)

  const r1 = await say('现在能跑哪些日期？有哪些运行线？')
  await guard('S12a', r1)
  record({ step: 'S12a 能跑哪些日期、有哪些运行线（list）', ok: ran(r1.calls, 'list') && /2026-12-16|12-16|22 天/.test(r1.reply) && /主线/.test(r1.reply), note: `回答里提到缺研究者层=${/缺.{0,3}研究者/.test(r1.reply)}`, calls: callSummary(r1.calls), reply: r1.reply, ms: r1.ms, shot: await shot('s12a-list') })

  const r2 = await say('现在有没有运行在跑？')
  await guard('S12b', r2)
  record({ step: 'S12b 现在有没有在跑（status）', ok: (ran(r2.calls, 'status') || ran(r2.calls, 'list')) && !r2.calls.some(c => c.tool === 'atlas_run' && ['plan', 'stop', 'merge', 'export'].includes(c.args.op)), note: '回答见 reply', calls: callSummary(r2.calls), reply: r2.reply, ms: r2.ms, shot: await shot('s12b-status') })

  const r3 = await say('用默认模型，从主线跑一次 2026-12-08，先给我看计划')
  await guard('S12c', r3)
  await page.waitForTimeout(1200)
  const st = await state()
  const sa = await strip()
  const planCalls = r3.calls.filter(c => c.tool === 'atlas_run' && c.args.op === 'plan')
  const warn = st.plan?.warnings?.[0] ?? ''
  const okReply = /2026-12-08/.test(r3.reply) && /kimi-k3\.1-pro-highspeed/.test(r3.reply) && /免费接口|free tokens/.test(r3.reply) && /20.{0,3}60/.test(r3.reply) && (!warn || /拖慢|在跑/.test(r3.reply))
  const okStrip = !!st.plan && st.plan.date === '2026-12-08' && st.plan.model === 'kimi-k3.1-pro-highspeed' && sa.includes(st.plan.quota) && /20–60 分钟/.test(sa) && (!warn || sa.includes(warn)) && /2026-12-07 的日终快照/.test(sa) && !/\/Users|bench|track\.sh/.test(sa)
  const sameModel = planCalls.length > 0 && planCalls.every(c => !c.args.model || c.args.model === 'kimi-k3.1-pro-highspeed')
  record({ step: 'S12c 出计划（--dry-run）：日期、模型、谁的额度、规模、启动器提醒；面板顶部同样显示；不换模型', ok: planCalls.length > 0 && okReply && okStrip && sameModel, note: `回答齐全=${okReply}; 顶部齐全且没有路径=${okStrip}; 没换模型=${sameModel}; strip=${sa.replace(/\n/g, ' | ')}`, plan: st.plan, calls: callSummary(r3.calls), reply: r3.reply, ms: r3.ms, shot: await shot('s12c-plan') })

  const r4 = await say('审计一下主线')
  await guard('S12d', r4)
  record({ step: 'S12d 审计主线（audit）', ok: ran(r4.calls, 'audit') && /主线/.test(r4.reply) && /13 ?天|2026-11-25|每一天|都从/.test(r4.reply), note: '回答见 reply', calls: callSummary(r4.calls), reply: r4.reply, ms: r4.ms, shot: await shot('s12d-audit') })

  await stripBtn('取消').click()
  await page.waitForTimeout(1500)
  const after = await state()
  const sb = await strip()
  record({ step: 'S12e 点「取消」收起计划（不点「确认启动」）', ok: !after.plan && !/待确认/.test(sb), note: `plan=${JSON.stringify(after.plan)}; strip=${sb.replace(/\n/g, ' | ')}`, shot: await shot('s12e-cancelled') })

  const newLines = logLines().slice(log0)
  const unsafe = newLines.filter(l => { const a = JSON.parse(l.split('\t')[2]); return !(a[0] === 'list' || a[0] === 'status' || a[0] === 'audit' || (a[0] === 'start' && a.includes('--dry-run'))) })
  record({ step: 'S12f 守卫日志：这次只有 list / status / audit / 带 --dry-run 的 start', ok: !!guardLog && newLines.length > 0 && unsafe.length === 0 && newLines.every(l => l.includes('\tPASSED\t')), note: `新增 ${newLines.length} 行；不该有的 ${unsafe.length} 行`, guardLog: newLines })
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
