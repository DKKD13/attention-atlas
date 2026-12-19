/**
 * Agent tools. Names are English (the model calls them), descriptions are
 * Chinese and say when to pick each one. All are registered globally: any DSH
 * conversation can talk to the Atlas panel.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { describeAddress, library, listSignals, overview, signal, topic } from './data.js'
import { LAYOUTS } from './hub.js'
import { libraryTools } from './library.js'
import { DEFAULT_MODEL, LAYER_NAMES, MAIN_LINE, MODELS, SCALE, beijing, minutesSince, missingLayers, snapshotDay } from './runner.js'

const STRING_OUT = {
  schema: { type: 'string' },
  render: (_args, value) => [{ type: 'text', text: value }],
}

const ADDRESS_HELP = [
  '地址写法：overview（概览）、signals（观察与信号）、signal-13（编号 13 的观察）、topics、topic-jepa（某个技术方向）、person-lucas-beyer、library（资料库）、map（图谱）、runs（运行记录）、help。',
  '带筛选的地址写成 v=页面&键=值，多个值用英文逗号连，键用全名：',
  '资料库 v=library&layer=outside&role=投资分析,传话层&rank=S，键有 layer（researchers 研究者 / field 研究圈 / outside 外部）、role（一手研究 / 深度拆解 / 投资分析 / 传话层）、rank（S/A/B/C/按人定）、kind（tweet reply quote retweet paper repo blog release paper-title article）、source（来源名）、run（boot-2026-11-24、2026-11-25 … 2026-12-07）、length（s/m/l/xl）、cited（y/n）、q（搜索词）、sort（new/old/long）、view（sources 按来源看 / cited 引用过的链接；不写是逐条看）；',
  '观察与信号 v=signals&priority=high（high/mid/other）；概览 v=overview&priority=high&cell=刚出现|未见（cell 是 圈内阶段|外部阶段，圈内：刚出现/扩散中/已成默认/退潮，外部：未见/刚开始/已广泛；另有 cell=none、cell=moved）。',
].join('')

const MAX_CSS = 100_000
const ago = ms => (ms < 60_000 ? `${Math.round(ms / 1000)} 秒前` : `${Math.round(ms / 60_000)} 分钟前`)

/**
 * `data-block` names in the page's source (index.html and app.js), for when no panel has reported its live
 * `Atlas.blocks()`. A name built in a template string (`library.sources.${layer}`) is listed as `library.sources.*`.
 */
export function dataBlocks(text) {
  const names = [...String(text).matchAll(/data-block=\\?["']([A-Za-z0-9_.-]*)(\$\{[^}]*\})?[A-Za-z0-9_.-]*\\?["']/g)]
    .map(m => (m[2] ? `${m[1]}*` : m[1])).filter(n => n && n !== '*')
  return [...new Set(names)].sort()
}

/** `:root` custom properties of style.css, so a model knows what it can recolour. */
export function cssVariables(css) {
  const out = []
  const block = (css.match(/:root\s*\{([^}]*)\}/) || [])[1] || ''
  for (const m of block.matchAll(/(--[A-Za-z0-9-]+)\s*:\s*([^;]+);/g)) out.push(`${m[1]}: ${m[2].trim()}`)
  return out
}

export function createTools({ defineTool, data, hub, runner, webDir, overlayFile, panelCssFile, fetchImpl }) {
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
      '查 Atlas 研究面板里的数据（研究 agent 最近一次运行读了什么、在观察哪些变化、正式发出了哪些信号、跟踪哪些技术方向、在读哪些信息源）。',
      '用户问这次运行、观察、信号、技术方向、资料库里的来源时用它，回答前先查，不要凭记忆。分清三件事：技术方向是被跟踪的对象；观察是 agent 觉得可能在变、证据还不够的事（挂在方向上，有编号）；信号是证据够了、正式下结论的观察。',
      'op：overview=运行概览（日期、各层读入条数、各级观察条数、正式信号条数、这一天的结论）；signal=按编号看一条观察或正式信号（num）；',
      'signals=列观察，可按 priority（high 高优先 / mid 中优先 / other 其他 / formal 正式发出）或 stage（刚出现、扩散中、已成默认、退潮、未见、刚开始、已广泛、window=前瞻窗口）筛；',
      'topic=看一个技术方向（id，如 jepa，也可以写关键词）；library=查资料库里逐条读入的材料（2,595 条），和面板一样按 layer、role、rank、kind、source、run、length、q 筛，回答条数和最近的条目；多个值用逗号连。',
    ].join(''),
    parameters: {
      op: { type: 'string', enum: ['overview', 'signal', 'signals', 'topic', 'library'], required: true, description: '查什么。' },
      num: { type: 'string', description: 'op=signal 时的观察编号，例如 13。' },
      priority: { type: 'string', enum: ['high', 'mid', 'other', 'formal'], description: 'op=signals 时按级别筛。' },
      stage: { type: 'string', description: 'op=signals 时按阶段筛。' },
      id: { type: 'string', description: 'op=topic 时的技术方向 id 或关键词。' },
      layer: { type: 'string', description: 'op=library：researchers / field / outside，可逗号连多个。' },
      role: { type: 'string', description: 'op=library：一手研究 / 深度拆解 / 投资分析 / 传话层，可逗号连多个。' },
      rank: { type: 'string', description: 'op=library：S / A / B / C / 按人定。' },
      kind: { type: 'string', description: 'op=library：tweet reply quote retweet paper repo blog release paper-title article。' },
      source: { type: 'string', description: 'op=library：来源名（研究者层是人名）。' },
      run: { type: 'string', description: 'op=library：哪次运行读入的，例如 2026-12-07。' },
      length: { type: 'string', description: 'op=library：篇幅 s / m / l / xl。' },
      q: { type: 'string', description: 'op=library：标题、作者、来源里的搜索词。' },
      sort: { type: 'string', enum: ['new', 'old', 'long'], description: 'op=library：排序。' },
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
    description: `让用户打开着的 Atlas 面板跳到一个地址或设好筛选（打开某条信号、某个技术方向、资料库按层和角色筛……）。用户说"打开/切到/给我看/只看/筛出 Atlas 里的……"时用。${ADDRESS_HELP}每次都写 note：一句话告诉用户你把页面换成了什么，面板会显示它，旁边有「回到之前」。没有面板开着时，会在当前对话旁边打开一个。`,
    parameters: {
      address: { type: 'string', description: '要打开的地址，例如 signal-13、topic-jepa、library、v=library&layer=outside&role=投资分析。和 view+filters 二选一。' },
      view: { type: 'string', enum: ['overview', 'signals', 'topics', 'library', 'map', 'runs'], description: '只改筛选时：哪个页面。' },
      filters: { type: 'string', description: '只改筛选时：JSON，例如 {"layer":"outside","role":["投资分析"]}。会替换这个页面原来的筛选。' },
      note: { type: 'string', required: true, description: '给用户看的一句话，说你把页面换成了什么，例如「按你说的只看外部来源里的投资分析」。' },
    },
    async execute(args) {
      let cmd
      if (args.address) cmd = hub.open(args.address, args.note)
      else if (args.view) {
        let f
        try { f = args.filters ? JSON.parse(args.filters) : {} } catch { return 'filters 不是合法的 JSON。' }
        cmd = hub.filter(args.view, f, args.note)
      } else return '要给 address，或者给 view 和 filters。'
      const what = cmd.kind === 'open' ? `#${cmd.address}` : `${cmd.view} 页的筛选 ${JSON.stringify(cmd.filters)}`
      const panels = await hub.waitAck(cmd.id, 6000)
      if (panels > 0) return `已在 ${panels} 个 Atlas 面板里打开 ${what}，并给用户留了提示。用 atlas_view 可以看页面实际的筛选和地址。`
      return hub.online()
        ? `已发出打开 ${what} 的命令，但 6 秒内没有面板确认（面板可能还在载入）。可以过一会儿用 atlas_view 看用户实际在看什么。`
        : `现在没有浏览器连着 Atlas，命令已排队：用户下次打开 DSH 时 Atlas 会跳到 ${what}。`
    },
  })

  add({
    name: 'atlas_view',
    description: '看用户此刻在 Atlas 面板上看的是什么（哪个页面、哪一条信号或技术方向、设了哪些筛选）。用户说"我现在在看什么""这条""这个方向"之类指代面板内容时，先用它弄清指的是哪一条，再用 atlas_read 查细节。',
    parameters: {},
    isConcurrencySafe: () => true,
    async execute() {
      const v = hub.view
      if (!v) return '还没有 Atlas 面板汇报过它在看什么（用户可能没打开 Atlas）。'
      const what = describeAddress(model(), v.state.item)
      return [
        `用户${ago(Date.now() - v.at)}在 Atlas 的「${v.state.view ?? '未知'}」页${v.panel ? `（${v.panel === 'side' ? '对话旁边的面板' : '主面板'}）` : ''}。`,
        v.state.item ? `正在看：${what ?? v.state.item}（地址 ${v.state.item}）` : '没有选中具体的一条。',
        Object.keys(v.state.filters ?? {}).length ? `页面上的筛选：${Object.entries(v.state.filters).map(([k, x]) => `${k}=${Array.isArray(x) ? x.join(',') : x}`).join('；')}` : '页面上没有筛选。',
        v.state.hash ? `完整地址：${v.state.hash}` : null,
        v.state.run ? `数据是 ${v.state.run} 这次运行的。` : null,
        hub.merge ? `最近一次把运行并进 Atlas：${mergeText(hub.merge)}` : null,
      ].filter(Boolean).join('\n')
    },
  })

  add({
    name: 'atlas_ui',
    description: [
      '试着改 Atlas 面板的样子，安全、可撤销。op：get_css=看当前的覆盖样式、页面上的区块名和可改的颜色变量（改之前先看）；',
      'set_css=写一份覆盖样式（整份替换，叠在面板原样式之上，面板会自动重新载入）；reset=清空覆盖样式，恢复原样；',
      'layout=切换布局：side（把 Atlas 放在当前对话旁边，边聊边看）、full（Atlas 占满主区域）。',
      '写 CSS 只用两种选择器：区块 [data-block="区块名"]（例如 overview.lead、signals.list、library.results），和 :root 上的变量（例如 --paper 纸色、--ink 文字色、--mark 唯一的强调色、--mark-ink 强调色写成文字时的颜色；改强调色要两个一起改）。浅色值在 :root，深色值在 [data-theme="dark"]。不要用页面的 class 名，面板改版时 class 会变。',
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
          const live = hub.view?.state.blocks
          const blocks = live?.length ? live : dataBlocks(read('index.html') + read('app.js'))
          return [
            `当前覆盖样式：${overlay.trim() ? `\n${overlay.trim()}` : '（空，面板是原样）'}`,
            blocks.length ? `页面上的区块（用 [data-block="名字"] 选${live?.length ? '，这是面板此刻页面上的' : '，从源码里读的，带 * 的是一组'}）：${blocks.join('、')}` : '这一版页面还没有标 data-block 区块，只能改 :root 变量。',
            vars.length ? `:root 上的变量（浅色主题；深色主题在 [data-theme="dark"] 里另有一份，两处一起改）：\n${vars.join('\n')}` : null,
            '例子：:root, [data-theme="dark"] { --mark: #1f3a93; --mark-ink: #1f3a93; }，或 [data-block="signals.list"] { font-size: 15px; }',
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
      '回测运行（研究 agent 按某一天的材料跑一轮）。op：list=可跑的日期（标出缺哪层材料的日子）、运行线、允许的模型和各用谁的额度；status=运行到哪；',
      'plan=出启动计划（启动器的 dry run，不启动），计划会出现在面板顶部，旁边有「确认启动」按钮；stop=停止一次运行；export=导出一次跑完的运行；audit=检查运行线（只读）；',
      'merge=把一次跑完的运行（label）并进 Atlas 的数据（先导出，再交给 Atlas 的并入脚本），面板随后重新载入。运行跑完时会自动并入一次，结果在 status 里；主人要求重新并入时才用 merge。并入被拒绝时把原因原样告诉主人。',
      '你不能启动运行：只有主人在面板上点「确认启动」才会启动。规则：只有主人在对话里明确要求时才出计划；出计划后把日期、模型、用谁的额度、规模（一天约 20–60 分钟、约 1700 万–6400 万 prompt tokens）和计划里的每条 warnings 原样告诉主人，请主人在面板顶部点「确认启动」。',
      '模型只能用主人说的；主人没说就用默认 kimi-k3.1-pro-highspeed，不要自己换模型。from 默认「主线」。一次只能有一个运行。',
      '启动器拒绝时把 detail 原样告诉主人；label_exists 时告诉主人可以重跑成 rerun_label，主人同意才带 rerun=true 再出计划；遇到 429 或限流，停下来告诉主人，不要重试。stop 只在主人要求时用。',
    ].join(''),
    parameters: {
      op: { type: 'string', enum: ['list', 'status', 'plan', 'stop', 'export', 'audit', 'merge'], required: true, description: '做什么。' },
      date: { type: 'string', description: 'op=plan：要跑的日期，例如 2026-12-08。' },
      model: { type: 'string', enum: MODELS, description: 'op=plan：模型，只能是主人指定的；不填用默认 kimi-k3.1-pro-highspeed。' },
      from: { type: 'string', description: `op=plan：从哪条运行线的日终快照接着跑，默认「${MAIN_LINE}」。` },
      rerun: { type: 'boolean', description: 'op=plan：同一天同一模型已经跑过、主人同意重跑时才传 true。' },
      label: { type: 'string', description: 'op=status / stop / export / merge：哪一次运行。' },
      line: { type: 'string', description: 'op=audit：哪条运行线，不填查全部。' },
    },
    async execute(args) {
      switch (args.op) {
        case 'list': return describeList(await runner.list())
        case 'status': {
          const st = await runner.status(args.label)
          // the launcher only knows the runs it started; lines started some other way show up in list as running
          const others = st?.ok && !(st.runs ?? []).length && !args.label ? ((await runner.list())?.lines ?? []).filter(l => l.running).map(l => l.label) : null
          return [describeStatus(st, others), runner.lastMerge ? `最近一次并入：${mergeText(runner.lastMerge)}` : null].filter(Boolean).join('\n\n')
        }
        case 'merge': return mergeText(await runner.merge(args.label))
        case 'plan': return describePlan(await runner.makePlan({ date: args.date, model: args.model, from: args.from, rerun: args.rerun === true }), runner.quota)
        case 'stop': return describeStop(await runner.stop(args.label))
        case 'export': return describeExport(await runner.export(args.label), await runner.status(args.label))
        case 'audit': return describeAudit(await runner.audit(args.line))
        default: return `不认识的 op：${args.op}`
      }
    },
  })

  // the whole researcher hub, only when this machine has one (libraryHub)
  if (hub.libraryHub) for (const def of libraryTools({ hub, fetchImpl })) add(def)

  return tools
}

const PHASE = { running: '进行中', done: '已完成', failed: '失败', stopped: '已停止' }

function refusal(r) {
  const limited = /429|rate.?limit|限流/i.test(`${r?.error ?? ''} ${r?.detail ?? ''}`)
  const extra = [
    r?.latest_day ? `最近有材料的一天：${r.latest_day}` : null,
    r?.rerun_label ? `可以重跑成 ${r.rerun_label}（要主人同意，再带 rerun=true 出计划）` : null,
    r?.error === 'already_running' && r?.label ? `在跑的是 ${r.label}` : null,
  ].filter(Boolean)
  return `启动器拒绝（${r?.error ?? '未知'}）：${r?.detail ?? ''}${extra.length ? `\n${extra.join('；')}` : ''}${limited ? '\n限流：停下来告诉主人，不要重试。' : ''}`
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
    `运行线：${(r.lines ?? []).map(l => `${l.label}${l.running ? '（在跑）' : l.stopped ? '（被停过，没在跑）' : '（没在跑）'}${Array.isArray(l.days_done) ? `，跑完 ${l.days_done.length} 天` : ''}${l.last_day ? `，最新日终快照 ${l.last_day}` : ''}`).join('；') || '无'}`,
    (r.launch_runs ?? []).length ? `启动过的运行：${r.launch_runs.map(x => `${x.label}${x.running ? '（在跑）' : ''}`).join('；')}` : null,
  ].filter(Boolean).join('\n')
}

function oneRun(x) {
  const running = x.phase === 'running'
  return [
    `运行 ${x.label}：${PHASE[x.phase] ?? x.phase}；日期 ${x.date}，模型 ${x.model}`,
    `开始 ${beijing(x.started) ?? '?'}（北京时间）${x.ended ? `，结束 ${beijing(x.ended)}` : ''}；` +
      (running ? `已跑 ${minutesSince(x.started) ?? '?'} 分钟，看到 ${x.agents_seen ?? 0} 个 agent` : `${x.agents_done ?? '?'}/${x.agents_seen ?? '?'} 个 agent 完成，用时 ${x.minutes ?? '?'} 分钟`) +
      `，${x.calls ?? 0} 次调用、${x.prompt_tokens ?? 0} prompt tokens`,
    x.last_event ? `最近：${x.last_event}` : null,
    x.start_graph_ok === false ? '起始图谱不对：这次运行作废。' : x.start_graph_ok === null && running ? '起始图谱还没确认。' : null,
    x.phase === 'done' ? `正式信号 ${x.signals ?? '?'} 条` : null,
    x.error || x.reason ? `原因：${[x.error, x.reason].filter(Boolean).join('，')}` : null,
  ].filter(Boolean).join('\n')
}

/** `others`: labels of lines running that the launcher did not start (from list), shown when it has no runs. */
export function describeStatus(r, others = null) {
  if (!r?.ok) return refusal(r)
  const runs = r.runs ?? []
  if (!runs.length) {
    const head = '启动器发起的运行：现在没有（没有在跑的，也没有跑完的记录）。'
    if (others === null) return head
    return head + (others.length ? `另外有 ${others.length} 条运行线在跑，不是从这里发起的，这里看不到它们的进度：${others.join('、')}。` : '其他运行线也都没有在跑。')
  }
  const sorted = [...runs].sort((a, b) => String(b.started).localeCompare(String(a.started)))
  return sorted.slice(0, 5).map(oneRun).join('\n\n') + (sorted.length > 5 ? `\n……还有 ${sorted.length - 5} 次更早的运行` : '')
}

export function describePlan(r, quota = {}) {
  if (!r?.ok) return refusal(r)
  const w = r.warnings ?? []
  return [
    `计划（没有启动）：日期 ${r.date}，模型 ${r.model}（额度：${r.quota ?? quota[r.model] ?? '未知'}），从「${r.from?.line}」${snapshotDay(r.from) ?? ''} 的日终快照接着跑，运行线 ${r.label}${r.rerun ? '（重跑）' : ''}。`,
    `规模：${SCALE}。`,
    w.length ? `启动器的提醒：${w.join('；')}` : '启动器没有提醒。',
    r.enabled === false
      ? '计划已经放在面板顶部，但这台机器上真正启动还没有开放（allowStart 没打开），面板上的「确认启动」是按不动的。请把以上内容告诉主人，并说明现在只能出计划、不能启动。'
      : '计划已经放在面板顶部。请把以上内容告诉主人，并请主人在面板顶部点「确认启动」；你自己不能启动。',
  ].join('\n')
}

export function describeStop(r) {
  if (!r?.ok) return r?.error === 'not_enabled' ? r.detail : refusal(r)
  if (r.already) return `这次运行已经是「${PHASE[r.already] ?? r.already}」，不用停。`
  return `已停止 ${r.label}${r.killed ? '（进程已结束）' : ''}。`
}

export function describeExport(r, st) {
  if (r?.error === 'not_enabled') return r.detail  // the plugin's own gate, not the launcher
  if (!r?.ok) return refusal(r)
  const run = (st?.runs ?? []).find(x => x.label === r.label)
  return [
    `已导出 ${r.label}（${r.date}${run ? `，模型 ${run.model}，${beijing(run.started)}–${beijing(run.ended)} 北京时间` : ''}）：`,
    ...(r.files ?? []).map(f => `- ${f.path}（${f.bytes} 字节）`),
    r.page_untouched ? '面板的数据没有被改动。' : null,
  ].filter(Boolean).join('\n')
}

/** One line about a merge of a run into the Atlas data; a refusal's detail is passed on verbatim. */
export function mergeText(m) {
  if (!m) return '还没有并入过运行。'
  if (m.ok) {
    return `已把 ${m.day} 并进 Atlas（运行 ${m.label}${m.again ? '，这次是重新构建' : ''}），面板已重新载入。${(m.noCard ?? []).length} 条信号还没有改写卡片，${(m.unread ?? []).length} 条还没判断阶段。`
  }
  return `${m.label ?? '这次运行'} 没有并进 Atlas（${m.error}${m.step ? `，在${m.step === 'export' ? '导出' : '并入'}这一步` : ''}）：${m.detail}`
}

/** Each line: how many days, up to which day, and every day that did not start from the previous day's end graph. */
export function describeAudit(r) {
  if (!r?.ok) return refusal(r)
  const lines = r.lines ?? []
  if (!lines.length) return '审计：没有运行线。'
  return [`审计（只读）：${lines.length} 条运行线。`, ...lines.map(l => {
    const days = l.days ?? []
    const broken = days.filter(d => d.starts_from_previous_end === false)
    const unknown = days.slice(1).filter(d => d.starts_from_previous_end === null || d.starts_from_previous_end === undefined)
    // these are days a run started from a graph, not finished days: the last one may still be running or never have finished
    return `- ${l.label}：有 ${days.length} 天的起跑图谱${days.length ? `（${days[0].date} 到 ${days.at(-1).date}，最后一天不一定跑完；跑完到哪天看运行线列表里的最新日终快照）` : ''}；` +
      (broken.length ? `有 ${broken.length} 天不是从前一天的日终图谱开始的：${broken.map(d => `${d.date}（起始 ${d.start_files ?? '?'} 个文件，前一天结束 ${d.prev_end_files ?? '?'} 个）`).join('、')}` : '每一天都从前一天的日终图谱开始') +
      (unknown.length ? `；${unknown.length} 天没法核对` : '')
  })].join('\n')
}
