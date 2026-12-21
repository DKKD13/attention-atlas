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
  assert.match(out, /来源 4 条打开过，1 条没打开/)  // an observation keeps this wording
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

// ---------- 2026-12-21: signals named by id, new ledger groups, new body markup, the v4 page ----------
import vm from 'node:vm'
const JS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'signal-v3.js')

const SOURCES_NEW = `# 来源台账

## 打开过的

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2026-11-22 | [原文](https://openai.com/index/p) | 曲线 | 无 |
| 2026-12-04 | [回应](https://www.anthropic.com/research/m/) | 中段 | 无 |

## 资料库条目（没有外链）

| 日期 | 条目 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2026-11-30 | Zvi《Perplexity》，a:1 | 逐点解读 | 无 |
| 2026-12-14 | 资料库图谱对象「协议」 | 逐日记录 | 无 |

## 检索到但没有打开

| 日期 | 链接 | 用来证明什么 | 备注 |
|---|---|---|---|
| 2026-08 | [TNW](https://thenextweb.com/x) | 组织调整 | 只核到标题 |
`
function buildFolder(web, name, summaryObj, files) {
  const src = tmp('atlas-v3src-'), dir = join(src, name)
  mkdirSync(dir)
  writeFileSync(join(dir, 'summary.json'), JSON.stringify(summaryObj))
  for (const [f, t] of Object.entries(files)) writeFileSync(join(dir, f), t)
  execFileSync('python3', [BUILD, '--src', src, '--web', web], { encoding: 'utf8' })
  return parseDataJs(readFileSync(join(web, 'data', 'signal-v3.js'), 'utf8'))
}
const idSummary = (extra = {}) => {
  const s = summary(1); delete s.obs; delete s.charts
  return { ...s, id: 'sx-01', eyebrow: '拾象纪要第 1 条 · 核验并加深',
    tiers: [{ label: '甲', status: '线索' }, { label: '乙', status: '信号' }, { label: '丙', status: '未见出处' }, { label: '丁', status: '有出入' }, { label: '戊', status: '与数据相反' }], ...extra }
}
const BODY_NEW = `# 标题

## 推导过程

### 1. 线头：一句话。

见 [OpenAI 原文](https://openai.com/index/p)，又见[·](https://www.anthropic.com/research/m)。**粗体**，++落点句++。<script>alert(1)</script> [坏链接](javascript:alert(1))

## 自造的一节

正文。

## 空的一节

## 影响

影响正文。
`
function page(data, key, w = { num: key }) {
  const ctx = { window: { ATLAS_SIGNAL_V3: data }, document: { addEventListener() {} }, URL }
  vm.createContext(ctx)
  vm.runInContext(readFileSync(JS, 'utf8'), ctx)
  const api = ctx.window.AtlasSignalV3
  const html = api.render({ ...w, v3: data[key] }, { itemBar: (a, b) => `<div class="item-bar">${a}${b}</div>`, citeBtn: () => '', hW: () => '#' })
  return { html, api }
}

test('a signal named by id: keyed by id, eyebrow kept, tiers in file order, ledger groups and library entries numbered', () => {
  const web = fixtureWeb()
  const d = buildFolder(web, 'pretraining-loss', idSummary(), { 'report.md': BODY_NEW, 'sources.md': SOURCES_NEW })
  const r = d['sx-01']
  assert.ok(r && !d['1'])
  assert.equal(r.id, 'sx-01'); assert.equal(r.eyebrow, '拾象纪要第 1 条 · 核验并加深')
  assert.deepEqual(r.tiers.map(t => t.label), ['甲', '乙', '丙', '丁', '戊'])  // not re-sorted
  assert.deepEqual(r.sources.groups, [{ kind: '打开过', count: 2 }, { kind: '资料库', count: 2 }, { kind: '没打开', count: 1 }])
  // the fixture library has a:1; the entry naming it gets a number, the one naming nothing gets none
  assert.deepEqual(r.sources.tables.map(t => t.rows.map(x => [x.n, x.lib ?? ''])), [[[1, ''], [2, '']], [[3, 'a:1'], [0, '']], [[4, '']]])
  assert.deepEqual(r.report.sections.map(s => s.h), ['推导过程', '自造的一节', '空的一节', '影响'])
  assert.deepEqual(r.charts, [])
})

test('the page: id eyebrow, new tier colours, text links and [·] cites, bold, underline, escaping, TOC only for real sections', () => {
  const web = fixtureWeb()
  const d = buildFolder(web, 'pretraining-loss', idSummary(), { 'report.md': BODY_NEW, 'sources.md': SOURCES_NEW })
  const { html, api } = page(d, 'sx-01')
  assert.match(html, /<span class="v3-eyebrow">拾象纪要第 1 条 · 核验并加深<\/span>/)
  // spec v1.0: an old tier is bold text plus a fixed sentence, never a chip
  assert.doesNotMatch(html, /v3-tag|未见出处|有出入|与数据相反/)
  assert.match(html, /<li><strong>甲。<\/strong>还没有核实。<\/li>/)
  assert.ok(html.indexOf('>甲。<') < html.indexOf('>乙。<'))
  // text link: blue link + the ledger number; [·]: the number alone; a trailing slash still matches
  assert.match(html, /<a class="v3-a" href="https:\/\/openai.com\/index\/p"[^>]*>OpenAI 原文<\/a><sup class="v3-fn"><button type="button" data-v3-src="1"/)
  assert.match(html, /又见<sup class="v3-fn"><button type="button" data-v3-src="2"/)
  assert.doesNotMatch(html, />·</)
  assert.match(html, /<strong>粗体<\/strong>/); assert.match(html, /<u class="v3-u">落点句<\/u>/)
  assert.doesNotMatch(html, /<script>/); assert.match(html, /&lt;script&gt;/)
  assert.doesNotMatch(html, /href="javascript/); assert.match(html, /坏链接/)
  // the library entry links into the library and carries its number
  assert.match(html, /<tr id="s3"><td><span class="v3-rn num">3<\/span>[^]*?<a class="v3-a" href="#v=library&amp;pin=a%3A1"/)
  assert.match(html, /<p class="v3-foot">来源：打开过 2 · 资料库 2 · 没打开 1[^<]*<\/p>/)
  assert.doesNotMatch(html, /v3-fig/)  // no charts, no figure
  const toc = [...html.matchAll(/data-v3-go="([^"]+)">([^<]+)</g)].map(m => m[2])
  assert.deepEqual(toc, ['要点', '关键数字', '时间线', '推导过程', '影响', '自造的一节', '来源台账'])  // spec order, unknown sections after  // 空的一节 is not there
  assert.equal(api.byId('sx-01').v3, d['sx-01']); assert.equal(api.byId('27'), null); assert.equal(api.byId('nope'), null)
})

test('summary.json caption replaces the default; an observation keeps its 来源 wording', () => {
  const web = fixtureWeb()
  const s = { ...summary(27), charts: { compute_vs_error: { rows: [], caption: '新图注，红色两行' } } }
  const d = buildFolder(web, 'obs-27', s, { 'report.md': report('new'), 'sources.md': SOURCES })
  const c = Object.fromEntries(d['27'].charts.map(x => [x.id, x.caption]))
  assert.equal(c.compute, '新图注，橙色两行')
  assert.match(c.stack, /^示意图/)  // default kept
  assert.match(page(d, '27').html, /<p class="v3-foot">来源：4 条打开过，1 条没打开[^<]*<\/p>/)
})

const V4_SUMMARY = () => ({ ...idSummary(), id: 'mock-v4', eyebrow: '信号 · 样稿', principle: { one_line: 'x' }, voices: [{}], trail: {}, watch: [], neon: false, files: {}, priority: { level: '高' },
  tiers: [{ label: '训练算力在快速下降', status: '两方独立', basis: '榜单重训了一遍。' }, { label: '权重不能商用', status: '已核实', basis: '许可写明。' }] })
const BODY_V4 = `## 主图

把各家排在一起（图 1）。[·](https://openai.com/index/p)

\`\`\`bars
# log
title: 图 1　算力差了四个数量级
sub: 横条：GPU 小时（对数刻度）
src: 榜单的算力出处文件
甲 | 21000 | 21,000
乙 | 36 | 36 | h
cap: 两行用的是自己的评测设置。
\`\`\`

## 原理

### 全身跟踪器是最底层的控制程序

**它上面所有东西都要经过它。**

解释<small>小字</small>。

## 材料：最懂的人做了什么、说了什么

开场一句。

### 11-19　RoboParty 把四个方法重训了一遍

这是最要紧的一条，见[提交](https://openai.com/index/p)。

> 「99 min x 1 GPU」
>
> 99 分钟。
>
> — 榜单的算力出处文件 [·](https://openai.com/index/p)

榜单的算力记录里是这样写的：

> 「Add baselines」
>
> — 提交说明

这是第一次有外人量出来。

### 12 月初　地平线测了同一个模型

地平线测了。

这一条和算力无关。

### 把这几条放在一起看

**三处结果一致。** 正文。

## 推导过程

### 1. 线头：一句话。

正文。

## 影响

影响。

## 数字核对表

| 数 | 出处 |
|---|---|
| 1 | 2 |
`

test('spec v0.6 (tiers with basis): 要点 without tags, 变了多少 with the chart, plain ### headings, the 材料 table, three basics', () => {
  const web = fixtureWeb()
  const d = buildFolder(web, 'mock', V4_SUMMARY(), { 'body.md': BODY_V4, 'sources.md': SOURCES_NEW })
  const r = d['mock-v4']
  assert.equal(r.format, 'v4'); assert.equal(r.priority, '高')
  assert.deepEqual(r.report.sections.map(s => s.h), ['原理', '材料：最懂的人做了什么、说了什么', '推导过程', '影响'])
  assert.deepEqual(r.report.folds.map(f => f.h), ['数字核对表', '来源台账'])
  const mat = r.report.sections[1].mat
  assert.equal(mat.intro, '开场一句。')
  assert.deepEqual(mat.rows.map(x => [x.date, x.title, x.did.length, x.quotes.length, x.means.length]), [['11-19', 'RoboParty 把四个方法重训了一遍', 1, 2, 1], ['12 月初', '地平线测了同一个模型', 1, 0, 1]])
  assert.deepEqual(mat.rows[0].quotes[0], { orig: '「99 min x 1 GPU」', zh: '99 分钟。', by: '榜单的算力出处文件 [·](https://openai.com/index/p)' })
  assert.match(mat.after, /^### 把这几条放在一起看/)
  const { html, api } = page(d, 'mock-v4')
  assert.match(html, /<h2 class="v3-h2">要点<\/h2><ul class="v3-keys"><li><strong>训练算力在快速下降。<\/strong>榜单重训了一遍。<\/li>/)
  assert.doesNotMatch(html, /v3-tag|两方独立|已核实/)  // status words never printed
  assert.equal(api.rowTag(r), '')
  assert.match(html, /<h2 class="v3-h2">变了多少<\/h2><div class="v3-md"><p>把各家排在一起（图 1）。<sup class="v3-fn">/)
  assert.match(html, /<p class="v3-ft">图 1　算力差了四个数量级<\/p><p class="v3-fs">横条：GPU 小时（对数刻度）<\/p><ol class="v3-bars">/)
  assert.match(html, /<span class="v3-fcap">两行用的是自己的评测设置。<\/span><span class="v3-fsrc">来源：榜单的算力出处文件<\/span>/)
  assert.ok(html.indexOf('变了多少') < html.indexOf('时间线'))
  assert.match(html, /<h3 class="v3-h3">全身跟踪器是最底层的控制程序<\/h3><p><strong>它上面所有东西都要经过它。<\/strong><\/p>/)  // no Q/A pairing
  assert.match(html, /<table class="v3-t v3-mat"><thead><tr><th>日期<\/th><th>谁做了什么<\/th><th>原文怎么写<\/th><th>这说明什么<\/th>/)
  assert.match(html, /<td class="v3-md-d num">11-19<\/td>\s*<td><p class="v3-mt"><strong>RoboParty 把四个方法重训了一遍<\/strong><\/p><p>这是最要紧的一条/)
  assert.match(html, /<p class="v3-orig">「99 min x 1 GPU」<\/p><p>99 分钟。<\/p><p class="v3-by">榜单的算力出处文件 <sup class="v3-fn">/)
  assert.doesNotMatch(html, /榜单的算力记录里是这样写的/)  // a line ending in 「：」 stays out
  assert.match(html, /<td class="v3-mqc"><p>原文没有读到<\/p><\/td>\s*<td><p>这一条和算力无关。<\/p><\/td>/)
  assert.match(html, /<div class="v3-matx"><div class="v3-tw v3-matw"><table class="v3-t v3-mat">/)  // the breakout wrapper, no title line here
  assert.match(html, /<\/table><\/div><\/div><h3 class="v3-h3">把这几条放在一起看<\/h3>/)
  assert.match(html, /解释&lt;small&gt;小字&lt;\/small&gt;/); assert.doesNotMatch(html, /<small>小字/)
  assert.deepEqual([...html.matchAll(/<dt>([^<]+)<\/dt>/g)].map(m => m[1]), ['信号日', '最早可见', '截至'])
  assert.doesNotMatch(html, /关键数字/)
  assert.match(html, /<p class="v3-foot">来源：打开过 2 · 资料库 2 · 没打开 1 · 复核：待复核<\/p>/)
  assert.deepEqual([...html.matchAll(/data-v3-go="[^"]+">([^<]+)</g)].map(m => m[1]), ['要点', '变了多少', '时间线', '原理', '材料', '推导过程', '影响', '数字核对表', '来源台账'])
})

test('the 材料 table written out (mat_table.py output) reads back to the same rows; its markup is never passed through', () => {
  const web = fixtureWeb()
  const table = `## 材料：最懂的人做了什么、说了什么

| 日期 | 谁做了什么 | 原文怎么写 | 这说明什么 |
|---|---|---|---|
| 11-19 | **RoboParty 把四个方法重训了一遍**<br>这是最要紧的一条。 | <span class="orig">「99 min x 1 GPU」</span><br>99 分钟。<br><span class="by">出处文件 [·](https://openai.com/index/p)</span><br><br><span class="orig">「Add」</span><br><span class="by">提交</span> | 第一次<b>外人</b>量出来。 |
| 12 月初 | **地平线测了**<br>地平线测了。 | 原文没有读到 | 和算力无关。 |

### 把这几条放在一起看

正文。

## 影响

影响。
`
  const d = buildFolder(web, 'mock', V4_SUMMARY(), { 'body.md': table, 'sources.md': SOURCES_NEW })
  const mat = d['mock-v4'].report.sections[0].mat
  assert.deepEqual(mat.rows.map(x => [x.date, x.title, x.did, x.quotes.length, x.means]), [['11-19', 'RoboParty 把四个方法重训了一遍', ['这是最要紧的一条。'], 2, ['第一次<b>外人</b>量出来。']], ['12 月初', '地平线测了', ['地平线测了。'], 0, ['和算力无关。']]])
  assert.deepEqual(mat.rows[0].quotes[1], { orig: '「Add」', zh: '', by: '提交' })
  const { html } = page(d, 'mock-v4')
  assert.match(html, /第一次&lt;b&gt;外人&lt;\/b&gt;量出来/); assert.doesNotMatch(html, /<span class="orig">/)
})

test('atlas_read reads a signal named by id; atlas_list lists it first, by its own grade', () => {
  const web = fixtureWeb()
  buildFolder(web, 'pretraining-loss', idSummary(), { 'report.md': BODY_NEW, 'sources.md': SOURCES_NEW })
  const m = new AtlasData(join(web, 'data')).get()
  const out = signal(m, 'signal-sx-01')
  assert.match(out, /^信号 sx-01（拾象纪要第 1 条 · 核验并加深）：/)
  assert.match(out, /来源 打开过 2 · 资料库 2 · 没打开 1/)
  assert.match(listSignals(m), /^全部观察：共 4 条\n- sx-01\. 训练算力从两万 GPU 小时降到个位数 · 优先级 高 · 地址 signal-sx-01\n- 1\. /)  // no priority written; a 信号 tier and no alert → 高 (phase-1 gradeOf)
  assert.match(listSignals(m, { priority: 'high' }), /sx-01/)
  assert.doesNotMatch(listSignals(m, { priority: 'other' }), /sx-01/)
  assert.doesNotMatch(listSignals(m, { stage: '扩散中' }), /sx-01/)
  assert.match(signal(m, 'nope'), /sx-01/)  // named among the numbers that exist
})

test('表题 lines become table titles; the 材料 table takes the intro line above it; a priority string grades', () => {
  const web = fixtureWeb()
  const body = BODY_V4.replace('## 数字核对表\n\n', '## 数字核对表\n\n表题：表 4　每个数的出处\n')
    .replace('开场一句。\n', '开场一句。\n\n表 3\u3000六件事，按时间排\n')
  const d = buildFolder(web, 'mock', { ...V4_SUMMARY(), priority: '低' }, { 'body.md': body, 'sources.md': SOURCES_NEW })
  const r = d['mock-v4']
  assert.equal(r.priority, '低')
  const { html } = page(d, 'mock-v4')
  assert.match(html, /<p>开场一句。<\/p><div class="v3-matx"><p class="v3-tt">表 3　六件事，按时间排<\/p><div class="v3-tw v3-matw">/)
  assert.match(html, /<p class="v3-tt">表 4　每个数的出处<\/p><div class="v3-tw"><table class="v3-t">/)
  assert.doesNotMatch(html, /表题/)
  // 「表 N」 followed by an ordinary space is body text, not a title
  const d2 = buildFolder(fixtureWeb(), 'mock', V4_SUMMARY(), { 'body.md': BODY_V4.replace('开场一句。\n', '开场一句。\n\n表 3 按日期列出\n'), 'sources.md': SOURCES_NEW })
  assert.match(page(d2, 'mock-v4').html, /<p>表 3 按日期列出<\/p><div class="v3-matx"><div class="v3-tw v3-matw">/)
  const m = new AtlasData(join(web, 'data')).get()
  assert.equal(m.byId[0].grade.level, '低'); assert.equal(m.byId[0].grade.from, 'priority')
  assert.match(listSignals(m, { priority: 'other' }), /mock-v4\. .* · 优先级 低 · 地址 signal-mock-v4/)
})
