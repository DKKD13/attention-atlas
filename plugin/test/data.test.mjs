import test from 'node:test'
import assert from 'node:assert/strict'
import { utimesSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AtlasData, parseDataJs, overview, signal, listSignals, topic, library, describeAddress } from '../lib/data.js'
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
  assert.match(signal(m, '13'), /信号 13：得分中心化/)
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
  assert.equal(describeAddress(m, 'signal-13'), '信号 13：得分中心化能否修正异步 RL')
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
