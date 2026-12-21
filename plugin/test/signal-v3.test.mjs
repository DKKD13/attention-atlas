import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AtlasData, parseDataJs, signal, listSignals, V3_BODY_CAP } from '../lib/data.js'
import { fixtureWeb, tmp } from './helpers.mjs'

const BUILD = join(dirname(fileURLToPath(import.meta.url)), '..', 'dev', 'build-signal-v3.py')

const summary = (num) => ({
  obs: Number(num), title: '训练算力从两万 GPU 小时降到个位数', lede: '全身跟踪器是最底层的控制策略。算力不再是门槛。',
  tiers: [{ label: '算力门槛在下降', status: '信号' }, { label: '发布层', status: '确认' }, { label: '权重可商用', status: '不成立' }],
  as_of: '2026-12-21', signal_date: '2026-11-19', window: '3 到 9 个月', author: 'Claude', reviewer: '待复核',
  timeline: [{ date: '2026-10-21', label: '起点', url: 'https://arxiv.org/abs/1', kind: 'start' }, { date: '2026-11-19', label: '信号', url: 'https://github.com/x/y/commit/1', kind: 'sig' }],
  alert: null, key_numbers: [{ big: '6,000 → 36', text: 'GPU 小时' }], charts: { compute_vs_error: { rows: [] } },
})
const SOURCES = `# 来源台账

## 打开过的

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2026-12-01 | [论文](https://arxiv.org/abs/1) | 起点 | 无 |
| 2026-12-01 | 同上 | 主表 | 无 |
| 2026-11-19 | [提交](https://github.com/x/y/commit/1) | 信号日 | 无 |

## 早先打开过、这次没有重开

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2024-06-15 | [HumanPlus](https://arxiv.org/abs/2) | 先例 | 无 |

## 打不开或未打开

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2026-12-21 | [issue 列表](https://github.com/x/y/issues) | 复跑 | 无 |
`
const report = (steps) => `# 标题

截至 2026-12-21 · 信号日 2026-11-19 · 复核 待复核

## 时间线

- 不渲染

## ${steps === 'new' ? '推导过程' : '判断路线'}

${steps === 'new' ? '### 1. 线头：便宜的做法赢了贵的。' : '### 【起点】线头：便宜的做法赢了贵的。'}

第一步正文，见 [论文](https://arxiv.org/abs/1)。

来源：[论文](https://arxiv.org/abs/1)

${steps === 'new' ? '### 2. 往回追：谁先提出的。' : '### 【核对】【升级】往回追：谁先提出的。'}

第二步正文 R3。

## 原理

原理正文。

## 为什么大家可能没注意到

没注意到的原因。

## 可学的规律

规律。

## 影响

影响正文。

## 数据口径

| 这个数 | 覆盖什么 |
|---|---|
| 851.1 | 语料 |

### 用到的信息源

- 论文一手

### 修订记录

- 初稿
`

function build(web, num, steps, { body } = {}) {
  const src = tmp('atlas-v3src-'), obs = join(src, `obs-${num}`)
  mkdirSync(obs)
  writeFileSync(join(obs, 'summary.json'), JSON.stringify(summary(num)))
  writeFileSync(join(obs, 'sources.md'), SOURCES)
  writeFileSync(join(obs, 'report.md'), body ?? report(steps))
  execFileSync('python3', [BUILD, '--src', src, '--web', web], { encoding: 'utf8' })
  return readFileSync(join(web, 'data', 'signal-v3.js'), 'utf8')
}

test('the built data file is one assignment the plugin parses; both step formats give the same steps', () => {
  const web = fixtureWeb()
  const a = build(web, '13', 'new'), b = build(web, '13', 'old')
  assert.match(a, /^window\.ATLAS_SIGNAL_V3 = \{/)
  assert.equal(a.indexOf('='), a.indexOf(' = ') + 1)  // the first 「=」 is the assignment
  const ra = parseDataJs(a)['13'], rb = parseDataJs(b)['13']
  assert.deepEqual(ra.report.steps, rb.report.steps)
  assert.deepEqual(ra.report.steps.map(s => s.title), ['1. 线头：便宜的做法赢了贵的。', '2. 往回追：谁先提出的。'])
  assert.equal(ra.report.steps[0].source, '[论文](https://arxiv.org/abs/1)')
  assert.ok(!ra.report.steps[0].md.includes('来源'))
  assert.deepEqual(ra.report.sections.map(s => s.h), ['推导过程', '原理', '影响'])
  assert.deepEqual(ra.report.folds.map(f => [f.key, f.parts.length]), [['missed', 2], ['caliber', 1], ['sources', 0], ['used', 2]])
  assert.equal(ra.lede, summary('13').lede)  // verbatim
  // ledger: linked rows numbered by first appearance, 同上 gets none; opened = 打开过 tables, not opened = 打不开
  assert.deepEqual(ra.sources.tables.flatMap(t => t.rows.map(r => r.n)), [1, 0, 2, 3, 4])
  assert.equal(ra.sources.by_url['https://github.com/x/y/commit/1'].n, 2)
  assert.deepEqual([ra.sources.opened, ra.sources.unopened], [4, 1])
  assert.equal(ra.main_tier, '信号')
})

test('atlas_read signal returns the report for an observation that has one; the list shows its title and main tier', () => {
  const web = fixtureWeb()
  build(web, '13', 'new')
  const m = new AtlasData(join(web, 'data')).get()
  const out = signal(m, '13')
  assert.match(out, /^观察 13：训练算力从两万 GPU 小时降到个位数/)
  assert.match(out, /导语：全身跟踪器是最底层的控制策略。算力不再是门槛。/)
  assert.match(out, /- 信号：算力门槛在下降/)
  assert.match(out, /信号日 2026-11-19/)
  assert.match(out, /来源 4 条打开过，1 条没打开/)
  assert.match(out, /6,000 → 36：GPU 小时/)
  assert.match(out, /### 1\. 线头：便宜的做法赢了贵的。/)
  assert.match(out, /第二步正文「另一个团队用同样方法复测过」/)  // noCodes
  assert.doesNotMatch(out, /\]\(https?:/)  // links read as their words
  assert.match(out, /完整报告（含图表和来源台账）在面板上/)
  assert.match(listSignals(m), /13\. 训练算力从两万 GPU 小时降到个位数 · .* · 信号/)
  assert.doesNotMatch(signal(m, '1'), /导语/)  // others unchanged
})

test('a long report body is capped', () => {
  const web = fixtureWeb()
  build(web, '13', 'new', { body: `## 推导过程\n\n### 1. 长\n\n${'很长的一段。'.repeat(4000)}\n` })
  const out = signal(new AtlasData(join(web, 'data')).get(), '13')
  assert.ok(out.length < V3_BODY_CAP + 3000)
  assert.match(out, /正文较长，这里截到 12000 字/)
})

test('a report whose src_title names another observation is not used', () => {
  const web = fixtureWeb()
  const t = build(web, '13', 'new')
  const d = parseDataJs(t); d['13'].src_title = '别的标题'
  writeFileSync(join(web, 'data', 'signal-v3.js'), `window.ATLAS_SIGNAL_V3 = ${JSON.stringify(d)};\n`)
  assert.doesNotMatch(signal(new AtlasData(join(web, 'data')).get(), '13'), /导语/)
})
