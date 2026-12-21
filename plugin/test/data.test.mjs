import test from 'node:test'
import assert from 'node:assert/strict'
import { utimesSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AtlasData, parseDataJs, overview, signal, listSignals, topic, library, describeAddress, noCodes, quoteLine } from '../lib/data.js'

test('quote labels: only a word-for-word quote is 逐字; zero parts left out; totals only when the quotes were not sorted', () => {
  assert.equal(quoteLine({ quote_counts: { verbatim: 7, numbers: 2, missing: 1 }, quotes_verified: 9, quotes_total: 10 }), '原话核对：逐字 7 · 数字对上 2 · 没找到 1')
  assert.equal(quoteLine({ quote_counts: { verbatim: 5, numbers: 0, missing: 0 } }), '原话核对：逐字 5')
  assert.equal(quoteLine({ quotes_verified: 9, quotes_total: 10 }), '原话核过 9 / 10 条')
  assert.equal(quoteLine({}), null)
})

test('a numbers-only quote keeps its quote with a note; the 12-14 cards split into 重写中 and 这轮没有重写', () => {
  const web = fixtureWeb()
  const g = parseDataJs(readFileSync(join(web, 'data', 'graph.js'), 'utf8'))
  const w = (g.watchlist ?? []).filter(x => /^\d+$/.test(x.num || '') && !/基线/.test(x.group || ''))
  const card = { num: w[0].num, src_title: w[0].title, title: '新卡', judgment: '判断', alert: { level: '进周报' },
    evidence: [{ who: '甲', quote: '表里的 4.59 和 12.3', claim: 'c', quote_numbers_only: true }, { who: '乙', claim: 'd', quote_unverified: true }],
    quote_counts: { verbatim: 0, numbers: 1, missing: 1 }, quotes_verified: 1, quotes_total: 2 }
  writeFileSync(join(web, 'data', 'obs-v2.js'), `window.ATLAS_OBS_V2 = ${JSON.stringify({ [w[0].num]: card })};\n`)
  writeFileSync(join(web, 'data', 'obs-v2-status.js'), `window.ATLAS_OBS_V2_STATUS = ${JSON.stringify({ [w[1].num]: { status: '跳过', reason: '并入观察 13', group: 'skipped', src_title: w[1].title } })};\n`)
  const m = new AtlasData(join(web, 'data')).get()
  const out = signal(m, w[0].num)
  assert.match(out, /「表里的 4\.59 和 12\.3」（原文措辞不同，数字一致）/)
  assert.match(out, /原话核对：数字对上 1 · 没找到 1/)
  assert.doesNotMatch(out, /逐字核过/)
  assert.equal(m.signals.find(s => s.num === w[1].num).rewrite, 'skipped')
  assert.ok(m.signals.filter(s => !s.v2 && s.num !== w[1].num).every(s => s.rewrite === 'writing'))
  assert.match(listSignals(m), new RegExp(`${w[1].num}\\. .*12-14 版，这轮没有重写（并入观察 13）`))
})

test('noCodes drops a bracketed ladder code after its plain words and still names a bare one', () => {
  assert.equal(noCodes('大白话（R3）'), '大白话')
  assert.equal(noCodes('已到 外面讲到对公司或产业的影响 ( E4 )，'), '已到 外面讲到对公司或产业的影响，')
  assert.equal(noCodes('复测到 R1'), '复测到「材料已公开，还没人复测」')
  assert.equal(noCodes('arXiv 2611.R3x 和 (R9) 不动'), 'arXiv 2611.R3x 和 (R9) 不动')
})
import { fixtureWeb } from './helpers.mjs'

test('parseDataJs slices after the first =', () => {
  assert.deepEqual(parseDataJs('window.ATLAS_X = {"a":"x=y"};\n'), { a: 'x=y' })
  assert.throws(() => parseDataJs('nothing here'))
})

test('signals follow the panel: active numbered items only, agent priority words, reader stage', () => {
  const m = new AtlasData(join(fixtureWeb(), 'data')).get()
  assert.deepEqual(m.signals.map(s => s.num), ['1', '13', '20'])  // baseline and queue items are not signals
  assert.deepEqual(m.signals.map(s => s.pri), ['high', 'mid', 'other'])
  const s13 = m.signals.find(s => s.num === '13')
  assert.equal(s13.title, '得分中心化能否修正异步 RL')  // the rewrite for the same title
  assert.equal(s13.inside, '扩散中'); assert.equal(s13.outside, '未见'); assert.equal(s13.window, true)
  assert.equal(m.signals.find(s => s.num === '1').inside, '扩散中')  // falls back to the linked direction's words
  assert.equal(m.signals.find(s => s.num === '20').priText, '低优先')
})

test('queries answer in Chinese with the numbers on disk', () => {
  const m = new AtlasData(join(fixtureWeb(), 'data')).get()
  const ov = overview(m)
  assert.match(ov, /读入 174 条：研究者 55，研究圈 54，外部 65/)
  assert.match(ov, /高优先 1，中优先 1，其他 1/)
  assert.match(ov, /本次没有正式发出信号/)
  assert.match(signal(m, '13'), /观察 13：得分中心化/)
  assert.match(signal(m, 'signal-13'), /地址：signal-13/)
  assert.match(signal(m, '99'), /没有编号为 99/)
  assert.match(listSignals(m, { priority: 'high' }), /共 1 条[\s\S]*1\. 跨实验室/)
  assert.match(listSignals(m, { stage: 'window' }), /共 2 条/)
  assert.match(listSignals(m, { stage: '胡说' }), /不认识的阶段/)
  assert.match(topic(m, 'jepa'), /技术方向：JEPA/)
  assert.match(topic(m, 'JEP'), /相近的/)
  const lib = library(m, { layer: 'outside', role: '投资分析' })
  assert.match(lib, /读入条目 2 条/); assert.match(lib, /Stratechery/); assert.doesNotMatch(lib, /NVIDIA 新卡/)
  assert.match(library(m, { layer: 'outside', role: '投资分析,传话层' }), /读入条目 3 条/)
  assert.match(library(m, { layer: 'outside', role: ['投资分析', '传话层'], rank: 'S' }), /读入条目 1 条/)
  assert.match(library(m, { source: '量子位' }), /读入条目 1 条/)
  assert.match(library(m, { q: 'nvidia' }), /读入条目 2 条/)  // title, any case
  assert.match(library(m, { layer: '外部', run: '2026-12-06' }), /读入条目 1 条/)
  assert.match(library(m, { length: 'xl' }), /Nvidia and the moat/)
  assert.match(library(m, { q: 'capex' }), /AI capex is rising/)
  assert.match(library(m, { source: 'Lucas Beyer' }), /读入条目 1 条/)  // researchers: the source is the person
  assert.equal(describeAddress(m, 'signal-13'), '观察 13：得分中心化能否修正异步 RL')
  assert.equal(describeAddress(m, 'person-lucas-beyer'), '研究者：Lucas Beyer')
})

test('files are re-read when they change on disk', () => {
  const web = fixtureWeb()
  const data = new AtlasData(join(web, 'data'))
  assert.equal(data.get().run.read, 174)
  const path = join(web, 'data', 'runs.js')
  writeFileSync(path, readFileSync(path, 'utf8').replace('"read":174', '"read":175'))
  const later = new Date(Date.now() + 5000)
  utimesSync(path, later, later)
  assert.equal(data.get().run.read, 175)
})

test('observation card v2: atlas_read reads as the new card first, in plain words with no ladder codes; a card for another title is ignored', () => {
  const web = fixtureWeb()
  const card = {
    num: '13', src_title: '异步 RL 的 score centering', title: '学习率减半比加正则高 4.59 个百分点', judgment: '我预计到 2027-03-31 会有人复测。',
    confidence: { level: '低', why: '只有一次实测' }, new_actions: [{ date: '2026-12-18', who: '某团队', where: '论文', what: '公开代码', url: 'https://example.org/a' }],
    replication: { level: 'R1', note: '材料公开' }, outside: { level: 'E3', note: '媒体引用了数字' }, counter: ['反例一', '反例二'],
    why: '影响训练成本', resolve_by: { date: '2027-03-31', right_if: '复测成立', wrong_if: '复测不成立' }, alert: { level: '进周报', why: '能力方向已到 R4，外面才到 E2' },
    evidence: [{ date: '2026-12-18', who: '甲', role: '研究者', quote: 'q', claim: 'c', stance: 'support' }, { date: '2026-12-19', who: '乙', role: '外部', claim: 'd', stance: 'oppose' }],
    author: 'GPT-6', reviewer: '待复核', files: { report: 'obs-v2/13/report.md' },
  }
  writeFileSync(join(web, 'data', 'obs-v2.js'), `window.ATLAS_OBS_V2 = ${JSON.stringify({ 13: card, 1: { ...card, num: '1', src_title: '别的标题' } })};\n`)
  const m = new AtlasData(join(web, 'data')).get()
  const s13 = m.signals.find(s => s.num === '13')
  assert.equal(s13.title, '学习率减半比加正则高 4.59 个百分点')
  assert.equal(m.signals.find(s => s.num === '1').v2, null)  // src_title differs: not this observation's card
  const out = signal(m, '13')
  assert.match(out, /^观察 13：学习率减半比加正则高 4\.59 个百分点（新写法的观察卡/)
  assert.match(out, /能不能独立复测：材料已公开，还没人复测。材料公开/)
  assert.match(out, /外面知道多少：外面引用了关键数字。媒体引用了数字/)
  assert.match(out, /把握：低/); assert.match(out, /优先级：中/)
  assert.match(out, /到哪天见分晓：2027-03-31；算对：复测成立；算错：复测不成立/)
  assert.match(out, /依据 2 条（支持 1 \/ 质疑 1）/)
  assert.match(out, /obs-v2\/13\/report\.md/)
  assert.match(out, /完整报告：#v=signals&n=13&doc=report/)
  assert.match(out, /优先级：中。能力方向已到「另一个团队用不同方法得出同一结论」/)
  assert.doesNotMatch(out, /\b[RE][0-5]\b/)
  assert.ok(out.indexOf('判断：') < out.indexOf('旧版要点'), 'the 12-14 card comes last')
  assert.doesNotMatch(out, /undefined|NaN/)
  assert.match(listSignals(m), /13\. 学习率减半.* · 优先级 中/)
  assert.doesNotMatch(signal(m, '1'), /新写法的观察卡|旧版要点/)
})

test('an empty obs-v2.js changes nothing', () => {
  const web = fixtureWeb()
  writeFileSync(join(web, 'data', 'obs-v2.js'), 'window.ATLAS_OBS_V2 = {};\n')
  const m = new AtlasData(join(web, 'data')).get()
  assert.equal(m.signals.find(s => s.num === '13').title, '得分中心化能否修正异步 RL')
  const before = signal(new AtlasData(join(fixtureWeb(), 'data')).get(), '13')
  assert.equal(signal(m, '13'), before)  // no v2 card: exactly the 12-14 read
  assert.doesNotMatch(before, /新写法的观察卡|旧版要点/)
})

test('signal read names the stage group the page shows, never the raw group id', () => {
  const m = new AtlasData(join(fixtureWeb(), 'data')).get()
  const out = signal(m, '13')
  assert.doesNotMatch(out, /分组：(common|window|early|media|fading|unplaced)\b/)
  assert.match(out, /阶段分组：(前瞻窗口|最早期|媒体开始跟进|已是共识|热度在退|未判断阶段)/)
})
