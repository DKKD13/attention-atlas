/**
 * Agent tools. Names are English (the model calls them), descriptions are
 * Chinese and say when to pick each one. All are registered globally: any DSH
 * conversation can talk to the Atlas panel.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { describeAddress, library, listSignals, overview, signal, topic } from './data.js'
import { LAYOUTS } from './hub.js'
import { DEFAULT_MODEL, LAYER_NAMES, MAIN_LINE, MODELS, SCALE, missingLayers, progressOf } from './runner.js'

const STRING_OUT = {
  schema: { type: 'string' },
  render: (_args, value) => [{ type: 'text', text: value }],
}

const ADDRESS_HELP = [
  '地址写法：overview（概览）、signals（全部信号）、signal-13（编号 13 的信号）、topics、topic-jepa（某个技术方向）、',
  'library（资料库·研究者）、library-field（研究圈来源）、library-outside（外部来源）、library-cited（引用过的材料）、person-lucas-beyer、map（图谱）、runs（运行记录）、help。',
  '页面内筛选用查询写法，例如 v=signals&pr=high（信号只看高优先）、v=library&f=outside（资料库外部来源）。资料库页现在只能按栏切换，不能按角色筛；要按角色（如投资分析）筛，用 atlas_read 的 library 查询把结果告诉用户。',
].join('')

const MAX_CSS = 100_000
const ago = ms => (ms < 60_000 ? `${Math.round(ms / 1000)} 秒前` : `${Math.round(ms / 60_000)} 分钟前`)

/** `data-block` names the page marks its regions with (index.html and app.js), so selectors never depend on class names. */
export function dataBlocks(text) {
  return [...new Set([...String(text).matchAll(/data-block=\\?["']([A-Za-z0-9_.-]+)\\?["']/g)].map(m => m[1]))].sort()
}

/** `:root` custom properties of style.css, so a model knows what it can recolour. */
export function cssVariables(css) {
  const out = []
  const block = (css.match(/:root\s*\{([^}]*)\}/) || [])[1] || ''
  for (const m of block.matchAll(/(--[A-Za-z0-9-]+)\s*:\s*([^;]+);/g)) out.push(`${m[1]}: ${m[2].trim()}`)
  return out
}

export function createTools({ defineTool, data, hub, runner, webDir, overlayFile, panelCssFile }) {
  const model = () => data.get()
  const tools = []
  // every call is noted in the hub, so the panel's state route can show what the agent did (QA reads it as evidence)
  const add = def => {
    const execute = def.execute
    const wrapped = async (args, exec) => {
      const at = Date.now()
      try {
        const out = await execute(args, exec)
        hub.noteCall?.({ tool: def.name, args, at, ms: Date.now() - at, ok: true, out: String(out).slice(0, 300) })
        return out
      } catch (error) {
        hub.noteCall?.({ tool: def.name, args, at, ms: Date.now() - at, ok: false, out: String(error?.message ?? error).slice(0, 300) })
        throw error
      }
    }
    tools.push(defineTool({ output: STRING_OUT, ...def, execute: wrapped }))
  }

  add({
    name: 'atlas_read',
    description: [
      '查 Atlas 研究面板里的数据（研究 agent 最近一次运行读了什么、发现了哪些信号、跟踪哪些技术方向、在读哪些信息源）。',
      '用户问这次运行、信号、技术方向、资料库里的来源时用它，回答前先查，不要凭记忆。',
      'op：overview=运行概览（日期、各层读入条数、各级信号条数、这一天的结论）；signal=按编号看一条信号（num）；',
      'signals=列信号，可按 priority（high 高优先 / mid 中优先 / other 其他 / formal 正式发出）或 stage（刚出现、扩散中、已成默认、退潮、未见、刚开始、已广泛、window=前瞻窗口）筛；',
      'topic=看一个技术方向（id，如 jepa，也可以写关键词）；library=查资料库的信息源，可按 layer（researchers 研究者 / field 研究圈 / outside 外部）、role（一手研究、深度拆解、投资分析、传话层）、rank（S/A/B/C）、text 关键词筛。',
    ].join(''),
    parameters: {
      op: { type: 'string', enum: ['overview', 'signal', 'signals', 'topic', 'library'], required: true, description: '查什么。' },
      num: { type: 'string', description: 'op=signal 时的信号编号，例如 13。' },
      priority: { type: 'string', enum: ['high', 'mid', 'other', 'formal'], description: 'op=signals 时按级别筛。' },
      stage: { type: 'string', description: 'op=signals 时按阶段筛。' },
      id: { type: 'string', description: 'op=topic 时的技术方向 id 或关键词。' },
      layer: { type: 'string', description: 'op=library：researchers / field / outside。' },
      role: { type: 'string', description: 'op=library：一手研究 / 深度拆解 / 投资分析 / 传话层。' },
      rank: { type: 'string', description: 'op=library：S / A / B / C。' },
      text: { type: 'string', description: 'op=library：名字或内容里的关键词。' },
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const m = model()
      switch (args.op) {
        case 'overview': return overview(m)
        case 'signal': return signal(m, args.num)
        case 'signals': return listSignals(m, { priority: args.priority, stage: args.stage })
        case 'topic': return topic(m, args.id)
        case 'library': return library(m, args)
        default: return `不认识的 op：${args.op}`
      }
    },
  })

  add({
    name: 'atlas_open',
    description: `让用户打开着的 Atlas 面板跳到一个地址（打开某条信号、某个技术方向、资料库的某一栏、带筛选的页面）。用户说"打开/切到/给我看/跳到 Atlas 里的……"时用。${ADDRESS_HELP}没有面板开着时，会在当前对话旁边打开一个。`,
    parameters: {
      address: { type: 'string', required: true, description: '要打开的地址，例如 signal-13、topic-jepa、library-outside、v=watch&pr=high。' },
    },
    async execute(args) {
      const cmd = hub.open(args.address)
      const panels = await hub.waitAck(cmd.id, 6000)
      if (panels > 0) return `已在 ${panels} 个 Atlas 面板里打开 #${cmd.address}。`
      return hub.online()
        ? `已发出打开 #${cmd.address} 的命令，但 6 秒内没有面板确认（面板可能还在载入）。可以过一会儿用 atlas_view 看用户实际在看什么。`
        : `现在没有浏览器连着 Atlas，命令已排队：用户下次打开 DSH 时 Atlas 会跳到 #${cmd.address}。`
    },
  })

  add({
    name: 'atlas_view',
    description: '看用户此刻在 Atlas 面板上看的是什么（哪个页面、哪一条信号或技术方向）。用户说"我现在在看什么""这条""这个方向"之类指代面板内容时，先用它弄清指的是哪一条，再用 atlas_read 查细节。',
    parameters: {},
    isConcurrencySafe: () => true,
    async execute() {
      const v = hub.view
      if (!v) return '还没有 Atlas 面板汇报过它在看什么（用户可能没打开 Atlas）。'
      const what = describeAddress(model(), v.state.item)
      return [
        `用户${ago(Date.now() - v.at)}在 Atlas 的「${v.state.view ?? '未知'}」页${v.panel ? `（${v.panel === 'side' ? '对话旁边的面板' : '主面板'}）` : ''}。`,
        v.state.item ? `正在看：${what ?? v.state.item}（地址 ${v.state.item}）` : '没有选中具体的一条。',
        v.state.hash ? `完整地址：${v.state.hash}` : null,
        v.state.run ? `数据是 ${v.state.run} 这次运行的。` : null,
      ].filter(Boolean).join('\n')
    },
  })

  add({
    name: 'atlas_ui',
    description: [
      '试着改 Atlas 面板的样子，安全、可撤销。op：get_css=看当前的覆盖样式、页面上的区块名和可改的颜色变量（改之前先看）；',
      'set_css=写一份覆盖样式（整份替换，叠在面板原样式之上，面板会自动重新载入）；reset=清空覆盖样式，恢复原样；',
      'layout=切换布局：side（把 Atlas 放在当前对话旁边，边聊边看）、full（Atlas 占满主区域）。',
      '写 CSS 只用两种选择器：区块 [data-block="区块名"]（例如 overview.lead、signals.list、library.results），和 :root 上的变量（例如 --paper 纸色、--ink 文字色、--mark 强调色）。不要用页面的 class 名，面板改版时 class 会变。',
      '想直接改面板或插件的文件时，结果里有 web 目录和覆盖样式文件的路径，可以用文件工具改，面板会自动重新载入。',
    ].join(''),
    parameters: {
      op: { type: 'string', enum: ['get_css', 'set_css', 'reset', 'layout'], required: true, description: '做什么。' },
      css: { type: 'string', description: 'op=set_css 时的整份 CSS。' },
      layout: { type: 'string', enum: LAYOUTS, description: 'op=layout 时的布局。' },
    },
    async execute(args) {
      const paths = `面板源码目录（webDir）：${webDir}\n覆盖样式文件：${overlayFile}\n插件面板外框样式：${panelCssFile}`
      switch (args.op) {
        case 'get_css': {
          const overlay = existsSync(overlayFile) ? readFileSync(overlayFile, 'utf8') : ''
          const read = f => { try { return readFileSync(`${webDir}/${f}`, 'utf8') } catch { return '' } }
          const vars = cssVariables(read('style.css'))
          const blocks = dataBlocks(read('index.html') + read('app.js'))
          return [
            `当前覆盖样式：${overlay.trim() ? `\n${overlay.trim()}` : '（空，面板是原样）'}`,
            blocks.length ? `页面上的区块（用 [data-block="名字"] 选）：${blocks.join('、')}` : '这一版页面还没有标 data-block 区块，只能改 :root 变量。',
            vars.length ? `:root 上的变量（浅色主题；深色主题在 [data-theme="dark"] 里另有一份，两处一起改）：\n${vars.join('\n')}` : null,
            '例子：:root, [data-theme="dark"] { --mark: #1f3a93; }，或 [data-block="signals.list"] { font-size: 15px; }',
            paths,
          ].filter(Boolean).join('\n\n')
        }
        case 'set_css': {
          const css = String(args.css ?? '')
          if (!css.trim()) return '没有给 css。要恢复原样请用 op=reset。'
          if (css.length > MAX_CSS) return `CSS 太长（${css.length} 字符，上限 ${MAX_CSS}）。`
          if (/<\/?(script|style)/i.test(css)) return 'CSS 里不能有 <script> 或 <style> 标签，只写 CSS 规则。'
          writeFileSync(overlayFile, css.endsWith('\n') ? css : css + '\n')
          hub.bumpVersion('overlay')
          return `已写入覆盖样式（${css.length} 字符），打开着的面板会自动重新载入。恢复原样用 op=reset。\n${paths}`
        }
        case 'reset': {
          writeFileSync(overlayFile, '')
          hub.bumpVersion('overlay')
          return '已清空覆盖样式，面板恢复原样并自动重新载入。'
        }
        case 'layout': {
          const cmd = hub.setLayout(args.layout)
          const panels = await hub.waitAck(cmd.id, 6000)
          return panels > 0 ? `已切换到 ${args.layout} 布局。` : `已发出切换到 ${args.layout} 的命令，没有面板确认（用户可能没有打开 DSH）。`
        }
        default: return `不认识的 op：${args.op}`
      }
    },
  })

  add({
    name: 'atlas_run',
    description: [
      '查看 Atlas 的回测运行（研究 agent 按某一天的材料跑一轮）。op：list=可跑的日期（会标出缺了哪一层材料的日子）、已有的运行线、允许的模型和各自用哪份额度；',
      'status=当前或某次运行跑到哪；plan=出一份启动计划（不启动，等于启动器的 --dry-run）；start=真正启动；stop=停止。',
      '规则，必须遵守：只有主人在对话里明确要求启动时才出计划或启动；先用 plan 得到计划，把日期、模型和它用的额度、规模（一天约 20–60 分钟、约 1700 万–6400 万 prompt tokens）告诉主人，主人明确同意后才用 start 加 confirmed=true。',
      '模型只能用主人说的；主人没说就用默认 kimi-k3.1-pro-highspeed，不要自己换模型。from 是从哪条运行线的日终快照接着跑，默认「主线」。一次只能有一个运行。',
      '启动器拒绝时，把它给的原因原样告诉主人；遇到 429 或限流，停下来告诉主人，不要重试。真正的 start / stop 目前可能还没开放，会直接告诉你。',
    ].join(''),
    parameters: {
      op: { type: 'string', enum: ['list', 'status', 'plan', 'start', 'stop'], required: true, description: '做什么。' },
      date: { type: 'string', description: 'op=plan / start：要跑的日期，例如 2026-12-08，从 op=list 的日期里选。' },
      model: { type: 'string', enum: MODELS, description: 'op=plan / start：模型，只能是主人指定的；不填用默认 kimi-k3.1-pro-highspeed。' },
      from: { type: 'string', description: `op=plan / start：从哪条运行线接着跑，默认「${MAIN_LINE}」。` },
      confirmed: { type: 'boolean', description: 'op=start：主人已在对话里明确同意了日期、模型和规模。没有主人同意不要传 true。' },
      label: { type: 'string', description: 'op=status / stop：哪一次运行。' },
    },
    async execute(args) {
      const o = { date: args.date, model: args.model, from: args.from }
      switch (args.op) {
        case 'list': return describeList(await runner.list())
        case 'status': return describeStatus(await runner.status(args.label))
        case 'plan': return describePlan(await runner.dryRun(o), runner.quota)
        case 'start': return describeStart(await runner.start({ ...o, confirmed: args.confirmed === true }), runner.quota)
        case 'stop': return args.label ? describeStatus((r => (r.ok ? r.status : r))(await runner.stop(args.label))) : 'stop 要给 label。'
        default: return `不认识的 op：${args.op}`
      }
    },
  })

  return tools
}

const PHASE = { running: '进行中', done: '已完成', failed: '失败', stopped: '已停止' }

function refusal(r) {
  const limited = /429|rate.?limit|限流/i.test(`${r?.error ?? ''} ${r?.detail ?? ''}`)
  return `启动器拒绝（${r?.error ?? '未知'}）：${r?.detail ?? ''}${r?.latest_day ? `（最近有材料的一天：${r.latest_day}）` : ''}${limited ? '\n限流：停下来告诉主人，不要重试。' : ''}`
}

export function describeList(r) {
  if (!r?.ok) return refusal(r)
  const days = (r.days ?? []).map(d => {
    const miss = missingLayers(d)
    return `${d.date}（${d.total ?? '?'} 条${miss.length ? `，缺${miss.map(k => LAYER_NAMES[k]).join('、')}层` : ''}）`
  })
  return [
    `可跑的日期 ${days.length} 天：${days.join('、') || '无'}`,
    `允许的模型：${(r.models ?? []).map(m => `${m.model}（${m.quota}${m.default ? '，默认' : ''}）`).join('；')}；规模：${SCALE}`,
    `运行线：${(r.lines ?? []).map(l => `${l.label}${l.running ? '（在跑）' : ''}${l.last_day ? `，最新快照 ${l.last_day}` : ''}`).join('；') || '无'}`,
    (r.launch_runs ?? []).length ? `启动过的运行：${r.launch_runs.map(x => `${x.label}${x.running ? '（在跑）' : ''}`).join('；')}` : null,
  ].filter(Boolean).join('\n')
}

export function describeStatus(r) {
  if (!r?.ok) return refusal(r)
  if (!r.label) return '现在没有运行记录。'
  const pct = progressOf(r)
  return [
    `运行 ${r.label}：${PHASE[r.phase] ?? r.phase}${pct !== null ? `，${r.agents_done}/${r.agents_seen} 个 agent 完成（${pct}%）` : ''}`,
    `日期 ${r.date}，模型 ${r.model}；已用 ${r.minutes ?? 0} 分钟、${r.calls ?? 0} 次调用、${r.prompt_tokens ?? 0} prompt tokens`,
    r.last_event ? `最近：${r.last_event}` : null,
    r.phase === 'done' ? `正式信号 ${r.signals ?? 0} 条` : null,
    r.error ? `出错：${r.error}` : null,
  ].filter(Boolean).join('\n')
}

export function describePlan(r, quota = {}) {
  if (!r?.ok) return refusal(r)
  return `计划（没有启动）：日期 ${r.date}，模型 ${r.model}（额度：${r.quota ?? quota[r.model] ?? '未知'}），从「${r.from?.line}」${r.from?.snapshot ?? ''} 的日终快照接着跑，运行线 ${r.label}。规模：${SCALE}。\n请把这些告诉主人，主人明确同意后才能启动。`
}

export function describeStart(r, quota = {}) {
  if (!r?.ok) return r?.error === 'not_enabled' || r?.error === 'needs_confirmation' ? r.detail : refusal(r)
  return `已启动运行 ${r.label}（日期 ${r.date}，模型 ${r.model}，额度：${r.quota ?? quota[r.model] ?? '未知'}）。面板顶部会显示进度；之后用 op=status 查看。`
}
