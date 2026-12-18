import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export const tmp = (p = 'atlas-') => mkdtempSync(join(tmpdir(), p))
const js = (name, value) => `window.${name} = ${JSON.stringify(value)};\n`

/** A tiny Atlas web folder with the same data shapes as web/data. */
export function fixtureWeb() {
  const web = tmp('atlas-web-')
  mkdirSync(join(web, 'data'))
  const graph = {
    label: '2026-12-07',
    objects: [
      { id: 'jepa', title: 'JEPA：联合嵌入预测', state: '扩散中', outside: '刚开始', state_text: '多家在做', outside_text: '媒体刚讲', index: { short: 'JEPA', line: '**扩散中**' }, timeline: [{ date: '2026-12-01', text: '新论文' }] },
      { id: 'rl', title: '异步 RL', state: '刚出现', outside: '未见', timeline: [] },
    ],
    people: [{ id: 'lucas-beyer', name: 'Lucas Beyer' }],
    signals: [],
    watchlist: [
      { num: '1', title: '跨实验室 perplexity 协议', group: '高优先：已有一手工作', fields: { 加入: '2026-11-24。', 下一触发: '公共协议' }, objects: ['jepa'] },
      { num: '13', title: '异步 RL 的 score centering', group: '中优先：方向明确', fields: { 加入: '2026-11-24。' }, objects: ['rl'] },
      { num: '20', title: '人员变动（低优先）', group: '其他', fields: {}, objects: [] },
      { num: '3', title: '基线条目', group: '正式基线', fields: {}, objects: [] },
      { num: 'A', title: '阅读队列', group: '阅读', fields: {}, objects: [] },
    ],
  }
  const reader = {
    label: '2026-12-07', writers: [{ id: 'w1' }],
    cards: { 13: { src_title: '异步 RL 的 score centering', objects: [], w1: { title: '得分中心化能否修正异步 RL', summary: '还在观察' } } },
    day: { w1: { title: '本次没有正式发出信号', summary: '读完 174 条', next: '看 Dex-DAgger' } },
    stage: { items: { 13: { inside: '扩散中', outside: '未见' } } },
  }
  const runs = { runs: [
    { label: 'boot-2026-11-24', done: true, boot: true, read: 300, layers: {} },
    { label: '2026-12-05', done: true, read: 90, layers: { researchers: 30, field: 30, outside: 30 } },
    { label: '2026-12-06', done: true, read: 100, layers: { field: 60, outside: 40 } },
    { label: '2026-12-07', done: true, read: 174, layers: { researchers: 55, field: 54, outside: 65 }, signals: 0, minutes: 40, search: 9, read_doc: 4, quote: 3, quote_bad: 0 },
  ] }
  const library = {
    graph_label: '2026-12-07', runs: ['2026-12-07'], totals: { researchers: 1, field: 1, outside: 2 },
    sources: [
      { layer: 'researchers', name: 'Lucas Beyer', role: '一手研究', rank: '按人定', n: 5, cur: 1, last: '2026-12-07', recent: [] },
      { layer: 'outside', name: 'Stratechery', role: '投资分析', rank: 'A', n: 13, cur: 1, last: '2026-12-07', recent: [{ t: 'AI capex' }] },
      { layer: 'outside', name: '量子位', role: '传话层', rank: 'B', n: 30, cur: 2, last: '2026-12-07', recent: [] },
    ],
  }
  const libraryItems = {
    graph_label: '2026-12-07', runs: ['2026-12-06', '2026-12-07'],
    rows: [
      [1, '2026-12-07T10:00', 2, 'Stratechery', 'Ben Thompson', '投资分析', 'A', 'article', 'AI capex is rising', 'a:1', 4200],
      [1, '2026-12-07T11:00', 2, '量子位', '量子位', '传话层', 'B', 'article', 'NVIDIA 新卡', 'a:2', 900],
      [0, '2026-12-06T09:00', 2, 'Stratechery', 'Ben Thompson', '投资分析', 'S', 'article', 'Nvidia and the moat', 'a:3', 30000],
      [1, '2026-12-07T08:00', 0, 'x', 'Lucas Beyer', '一手研究', '按人定', 'tweet', 'JEPA thoughts', 'x:1', 120],
    ],
  }
  writeFileSync(join(web, 'data', 'graph.js'), js('ATLAS_GRAPH', graph))
  writeFileSync(join(web, 'data', 'reader.js'), js('ATLAS_READER', reader))
  writeFileSync(join(web, 'data', 'runs.js'), js('ATLAS_RUNS', runs))
  writeFileSync(join(web, 'data', 'library.js'), js('ATLAS_LIBRARY', library))
  writeFileSync(join(web, 'data', 'library-items.js'), js('ATLAS_LIBRARY_ITEMS', libraryItems))
  writeFileSync(join(web, 'index.html'), '<!doctype html><html><head><link rel="stylesheet" href="style.css"></head><body></body></html>')
  writeFileSync(join(web, 'style.css'), ':root {\n  --mark: #ff4f00; --mark-ink: #d94300; --ink: #0e0f11;\n}\n[data-theme="dark"] { --mark: #ff6a26; }\n')
  writeFileSync(join(web, 'app.js'), '/* app */ const a = `<div data-block="overview.lead">`; const b = `<section data-block="library.sources.${k}">`;')
  return web
}

/** Stand-in for dsh-tools defineTool: returns the options so tests can call execute. */
export const defineTool = d => d
