/**
 * Agent tools. Names are English (the model calls them), descriptions are
 * Chinese and say when to pick each one. All are registered globally: any DSH
 * conversation can talk to the Atlas panel.
 */

import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { FILES, describeAddress, explore, library, listSignals, overview, signal, topic } from './data.js'
import { STATUSES, THINK_FIELDS, noteLine, thinkText } from './notes.js'
import { LAYOUTS } from './hub.js'
import { libraryTools } from './library.js'
import { personProfile, readIntros, sourceProfile } from './profiles.js'
import { DEFAULT_MODEL, LAYER_NAMES, MAIN_LINE, MODELS, SCALE, beijing, minutesSince, missingLayers, snapshotDay } from './runner.js'

const STRING_OUT = {
  schema: { type: 'string' },
  render: (_args, value) => [{ type: 'text', text: value }],
}

const ADDRESS_HELP = [
  '地址写法：overview（概览）、signals（观察与信号）、signal-13（编号 13 的观察）、topics、topic-jepa（某个技术方向）、person-lucas-beyer（研究员介绍）、source-semianalysis（一个信息源的分析页）、library（资料库）、map（图谱）、runs（运行记录）、explore（独立挖掘）、explore-reasoning-leaves-cot（独立挖掘的一份报告，名字用 atlas_read op=explore 查）、help。',
  '带筛选的地址写成 v=页面&键=值，多个值用英文逗号连，键用全名：',
  '图谱可用 v=map&o=方向英文ID&win=7&at=2026-12-14，win 可选 7、14、30、90，o 不带 topic- 前缀。atlas_view 返回当前方向、截止日、两期条数，条数不等于团队数。',
  '查来源用 v=map&coverage=mixed&win=14&at=2026-12-14。coverage 可选 all（有文字）、mixed（三个渠道都有）、outside（含外部渠道）、inside（有研究者但未见外部渠道）。加 received=1 限定期末前回放收到正文的链接。atlas_view 的 topics 给出匹配方向编号，sourceCoverage 给出去重口径。多个方向共用的网址只算一份来源。未见外部渠道不能推出市场不知情。',
  '选中方向 o 后用 trace=library 对读按现库标注日期筛选的原文，或 trace=received 查看期末前有正文的收件。library_read 取现库文字，回放版本可能不同。对比两个方向的关联路径可用 o=起点编号&to=终点编号，连接来自方向页，不能推出因果。',
  '路径内加 pair=1 可从起点和终点各选一篇，leftDoc 和 rightDoc 为两篇的 uid，须属于相应方向本期可读材料。先用 atlas_view 核对所选编号和截止日。长文可用 library_passage 逐段读。9 月 1 日至 12 月 14 日可选每天，更早仅有指定期末，遇到 dateError 请调整日期。',
  '资料库 v=library&layer=outside&role=投资分析,传话层&rank=S，键有 layer（researchers 研究者 / field 研究圈 / outside 外部）、role（一手研究 / 深度拆解 / 投资分析 / 传话层）、rank（S/A/B/C/按人定）、kind（tweet reply quote retweet paper repo blog release paper-title article）、source（来源名）、run（boot-2026-11-24、2026-11-25 … 2026-12-07）、length（s/m/l/xl）、cited（y/n）、q（搜索词）、sort（new/old/long）、view（sources 按来源看 / cited 引用过的链接；不写是逐条看）；',
  '观察与信号 v=signals&priority=high（high/mid/other）；概览 v=overview&priority=high&cell=刚出现|未见（cell 是 圈内阶段|外部阶段，圈内：刚出现/扩散中/已成默认/退潮，外部：未见/刚开始/已广泛；另有 cell=none、cell=moved；也可以直接写分组 cell=window / early / follow / common / cooling，旧的「圈内|外部」写法会打开它所在的分组）。',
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

export function createTools({ defineTool, data, hub, runner, webDir, overlayFile, panelCssFile, fetchImpl, notes }) {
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
      'signals=列观察，可按 priority（high 高优先 / mid 中优先 / other 其他 / formal 正式发出）或 stage 筛：分组 window=前瞻窗口（研究圈已传开、媒体还没跟上）/ early=最早期 / follow=媒体开始跟进 / common=已是共识 / cooling=热度在退 / none=未判断阶段，也可以写 agent 的原词（刚出现、扩散中、已成默认、退潮、未见、刚开始、已广泛）。回答用户时用分组名和面板上的说法（研究圈刚冒头、外面还没人报道……），不要说「样本未见」；「外部」只指收录的分析师、投资机构和科技媒体。',
      'topic=看一个技术方向（id，如 jepa，也可以写关键词）；library=查资料库里逐条读入的材料（2,595 条），和面板一样按 layer、role、rank、kind、source、run、length、q 筛，回答条数和最近的条目；多个值用逗号连。',
      'explore=独立挖掘（Claude 自己选题核对的信息探索报告）：不带 id 列出全部报告的标题、定级、结论和地址，带 id（报告名，如 reasoning-leaves-cot）看一份。',
      'source=一个信息源的分析（id 写 source-semianalysis 或 semianalysis）：类型、分级、属于研究者一手 / 研究圈 / 外部、库里条数和时间、讲得最多的方向、agent 在哪些观察和方向上引用了它、几条代表性条目；要接了本机资料库。',
      'person=一位研究员的介绍（id 写 person-lucas-beyer 或 lucas-beyer）：中文简介、机构、agent 在跟的方向、最近的一手工作、哪些观察引用了他们的材料。',
      '只读，不改任何文件。数据是哪一版、资料库服务连没连上用 atlas_status。',
      '回答用户时，复测走到哪一步、外面知道多少都用面板上的大白话（如「另一个团队用同样方法复测过」「收录的外部来源都没提」），不写 R0–R5、E0–E5 这类代号；提醒级别各有几条以 atlas_status 为准，不要自己数，也不要去读面板的数据文件来数。',
    ].join(''),
    parameters: {
      op: { type: 'string', enum: ['overview', 'signal', 'signals', 'topic', 'library', 'explore', 'source', 'person'], required: true, description: '查什么。' },
      num: { type: 'string', description: 'op=signal 时的观察编号，例如 13。' },
      priority: { type: 'string', enum: ['high', 'mid', 'other', 'formal'], description: 'op=signals 时按级别筛。' },
      stage: { type: 'string', description: 'op=signals 时按阶段筛。' },
      id: { type: 'string', description: 'op=topic 时的技术方向 id 或关键词；op=explore 时的报告名（可不填）；op=source 时的信息源编号（source-xxx）；op=person 时的研究者编号（person-xxx）。' },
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
        case 'explore': return explore(m, args.id)
        case 'source': return sourceProfile({ base: hub.libraryHub, id: args.id, fetchImpl: fetchImpl ?? fetch })
        case 'person': return personProfile({ m, base: hub.libraryHub, id: args.id, intros: readIntros(join(webDir ?? '', 'data', 'person-intros.js'), readFileSync), fetchImpl: fetchImpl ?? fetch })
        default: return `不认识的 op：${args.op}`
      }
    },
  })

  add({
    name: 'atlas_open',
    description: `让用户打开着的 Atlas 面板跳到一个地址或设好筛选（打开某条信号、某个技术方向、资料库按层和角色筛……）。用户说"打开/切到/给我看/只看/筛出 Atlas 里的……"时用。${ADDRESS_HELP}每次都写 note：一句话告诉用户你把页面换成了什么，面板会显示它，旁边有「回到之前」。没有面板开着时，会在当前对话旁边打开一个。`,
    parameters: {
      address: { type: 'string', description: '要打开的地址，例如 signal-13、topic-jepa、person-lucas-beyer、source-semianalysis、library、v=library&layer=outside&role=投资分析。和 view+filters 二选一。' },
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
    description: '看用户此刻在 Atlas 面板上看的是什么（哪个页面、哪一条信号或技术方向、设了哪些筛选）。用户说"我现在在看什么""这条""这个方向"之类指代面板内容时，先用它弄清指的是哪一条，再用 atlas_read 查细节。只读。数据版本和资料库状态不在这里，用 atlas_status。',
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
      'layout=切换布局：side（把 Atlas 放在当前对话旁边，边聊边看；对话收起时也会展开回来）、wide（收起对话：右边的 Atlas 盖住对话占满主区域，左边留一条「展开对话」，用户也能在面板顶部自己点）、full（打开 Atlas 页面本身）。用户说「收起对话/把 Atlas 放大」用 wide，「展开对话/回到对话」用 side。',
      '写 CSS 只用两种选择器：区块 [data-block="区块名"]（例如 overview.lead、signals.list、library.results），和 :root 上的变量（例如 --paper 纸色、--ink 文字色、--mark 唯一的强调色、--mark-ink 强调色写成文字时的颜色；改强调色要两个一起改）。浅色值在 :root，深色值在 [data-theme="dark"]。不要用页面的 class 名，面板改版时 class 会变。',
      '想直接改面板或插件的文件时，结果里有 web 目录和覆盖样式文件的路径，可以用文件工具改，面板会自动重新载入。这个工具只写覆盖样式文件和布局，不改 Atlas 的数据文件（web/data）。',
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
          if (!LAYOUTS.includes(args.layout)) return `布局只能是 ${LAYOUTS.join(' / ')}。`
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

  if (notes) {
    const BOUND = '只写在插件自己的批注文件里，不改 Atlas 的数据文件（web/data），也不改观察本身。'
    add({
      name: 'atlas_note',
      description: [
        '给一条观察（signal-13）、一个技术方向（topic-jepa）或资料库一条（lib:<uid>）留一句判断，显示在面板这条观察页右栏的「批注」里，带作者和时间。',
        `op：list=看批注（target 可不填，列全部）；add=加一条（target、status、reason 必填；status 只能是 ${STATUSES.join(' / ')}；reason 一句话，写清依据，最好带出处 uid）；remove=按 id 删一条。`,
        '核完一条观察、或用户口头给出判断时用；用户说「标成误报/像真的」时 author=user。只凭标题或印象不要写「像真信号」，证据不够就写「待核」并说还差什么。',
        BOUND,
      ].join(''),
      parameters: {
        op: { type: 'string', enum: ['list', 'add', 'remove'], required: true, description: '做什么。' },
        target: { type: 'string', description: '对象：signal-13 / 观察 13 / topic-jepa / lib:<uid>。' },
        status: { type: 'string', enum: STATUSES, description: 'op=add：判断。' },
        reason: { type: 'string', description: 'op=add：一句话理由。' },
        author: { type: 'string', enum: ['agent', 'user'], description: 'op=add：谁的判断，默认 agent；转述用户的判断时写 user。' },
        id: { type: 'string', description: 'op=remove：批注 id（list 里方括号中的）。' },
      },
      async execute(args) {
        switch (args.op) {
          case 'list': {
            const { notes: ns } = notes.list(args.target)
            return ns.length ? `批注 ${ns.length} 条：\n${ns.map(noteLine).join('\n')}` : `${args.target ? `${args.target} ` : ''}还没有批注。`
          }
          case 'add': {
            const n = notes.addNote({ target: args.target, status: args.status, reason: args.reason, author: args.author || 'agent' })
            return `已加批注：\n${noteLine(n)}\n面板上这一页的「批注」会自动更新。${BOUND}`
          }
          case 'remove': {
            const gone = notes.removeNote(args.id)
            return gone ? `已删掉批注 ${gone.id}（${gone.target} · ${gone.status}）。` : `没有 id 为 ${args.id ?? '（空）'} 的批注。`
          }
          default: return `不认识的 op：${args.op}`
        }
      },
    })

    add({
      name: 'atlas_think',
      description: [
        '给一条观察写或更新「思考卡」：假设、什么能证实、什么能证伪、下一步查什么，各一两句。显示在面板这条观察页右栏的「思考卡」里，带作者和时间。',
        'op：list=看思考卡（target 可不填，列全部）；set=写或更新（target 必填，只能是观察 signal-N；新卡必须有 hypothesis，更新时只传要改的字段，其余保留）。',
        '证实和证伪要写成能查到的具体东西（某篇论文的某个数字、某个仓库的复现、某家机构的公开表态），不要写「更多证据」。',
        BOUND,
      ].join(''),
      parameters: {
        op: { type: 'string', enum: ['list', 'set'], required: true, description: '做什么。' },
        target: { type: 'string', description: '观察：signal-13 或 观察 13。' },
        ...Object.fromEntries(THINK_FIELDS.map(([k, n]) => [k, { type: 'string', description: `op=set：${n}，一两句。` }])),
        author: { type: 'string', enum: ['agent', 'user'], description: '默认 agent；用户口述的写 user。' },
      },
      async execute(args) {
        if (args.op === 'list') {
          const { thinks } = notes.list(args.target)
          return thinks.length ? thinks.map(thinkText).join('\n\n') : `${args.target ? `${args.target} ` : ''}还没有思考卡。`
        }
        if (args.op !== 'set') return `不认识的 op：${args.op}`
        const fields = Object.fromEntries(THINK_FIELDS.map(([k]) => [k, args[k]]))
        const { card, updated } = notes.setThink({ target: args.target, author: args.author || 'agent', ...fields })
        return `${updated ? '已更新' : '已写下'}思考卡：\n${thinkText(card)}\n面板上这一页的「思考卡」会自动更新。${BOUND}`
      },
    })
  }

  add({
    name: 'atlas_status',
    description: [
      '查 Atlas 面板此刻用的是哪一版数据：运行日期、面板源码目录（webDir）、各数据文件的修改时间、资料库服务（libraryHub）连不连得上以及它的条数和精读数、面板当前所在页面。',
      '也给出观察卡的提醒级别计数（立即提醒、进周报、存档、放下各几条，所有观察都算，包括概览上不显示的）：用户问「有几条立即提醒」「各级别各几条」时，就用这里的数。用户问「数据是不是最新的」「资料库有多少条」「面板为什么没更新」或你怀疑数据和面板对不上时用。和 atlas_view 的区别：atlas_view 只回答用户正在看哪一页哪一条；atlas_status 回答数据本身是哪一版、从哪来、齐不齐。只读，不改任何文件。',
    ].join(''),
    parameters: {},
    isConcurrencySafe: () => true,
    async execute() {
      const lines = []
      let label = null
      try { label = model().label } catch (error) { lines.push(`数据读不出来：${error?.message ?? error}`) }
      lines.push(`运行日期：${label ?? '未知'}`, `面板源码目录（webDir）：${webDir}`)
      const dir = data?.dir ?? join(webDir, 'data')
      lines.push('数据文件（修改时间，北京时间）：', ...Object.values(FILES).map(f => {
        try { const st = statSync(join(dir, f)); return `- ${f}：${bj(st.mtimeMs)}，${st.size} 字节` } catch { return `- ${f}：没有这个文件` }
      }))
      if (!hub.libraryHub) lines.push('资料库服务（libraryHub）：这台机器没有配置，面板只能看 Atlas 自带的条目。')
      else {
        const meta = await hubMeta(hub.libraryHub, fetchImpl)
        if (!meta.ok) lines.push(`资料库服务（libraryHub）：连不上（${meta.detail}）。面板上的资料库会退回 Atlas 自带的条目。`)
        else {
          const m = meta.value
          const reading = Array.isArray(m.reading) ? m.reading.length : null
          lines.push(`资料库服务（libraryHub）：连得上。共 ${m.n_items ?? '?'} 条，${m.n_sources ?? '?'} 个信息源，${m.n_people ?? '?'} 位研究者，已标注 ${m.n_labeled ?? '?'} 条，精读 ${reading ?? '（这一版服务没有提供精读清单）'}${reading === null ? '' : ' 篇'}。` +
            `${m.last_import ? `最近一次导入 ${m.last_import}` : ''}${m.importing ? '（正在导入）' : ''}。${m.import_error ? `导入报错：${m.import_error}` : ''}`)
        }
      }
      const v = hub.view
      lines.push(v ? `面板当前页面：${v.state.view ?? '未知'}${v.state.item ? ` · ${v.state.item}` : ''}（${ago(Date.now() - v.at)}汇报），面板读的数据是 ${v.state.run ?? '?'}${label && v.state.run && v.state.run !== label ? `，和磁盘上的 ${label} 不一致，面板可能还没重新载入` : ''}。` : '面板当前页面：还没有面板汇报过（用户可能没打开 Atlas）。')
      try { const sg = model().signals, nv = sg.filter(x => x.v2).length, rest = [[sg.filter(x => !x.v2 && x.rewrite !== 'skipped').length, '还在重写'], [sg.filter(x => !x.v2 && x.rewrite === 'skipped').length, '这轮没有重写']].filter(([k]) => k); if (sg.length) lines.push(`观察卡：新卡 ${nv} / ${sg.length}（已有 ${nv} 条换成新写法${rest.map(([k, l]) => `，${k} 条${l}`).join('')}${rest.length ? '，这些暂时显示 12-14 的版本' : ''}）。`); const lvl = ['立即提醒', '进周报', '存档', '放下'], withLv = sg.filter(x => x.v2?.alert?.level), other = withLv.filter(x => !lvl.includes(x.v2.alert.level)).length, hidden = withLv.filter(x => x.v2.overview_hide).map(x => x.num), none = sg.length - withLv.length; if (withLv.length) lines.push(`提醒级别（${withLv.length} 条新卡都算${hidden.length ? `，含概览上不显示的 ${hidden.join('、')}` : ''}）：${lvl.map(l => `${l} ${withLv.filter(x => x.v2.alert.level === l).length}`).join(' · ')}${other ? ` · 其他 ${other}` : ''}${none ? `；另有 ${none} 条还是 12-14 版，没有提醒级别` : ''}。回答提醒级别的条数时以这一行为准。`) } catch {}
      if (notes) { const { notes: ns, thinks } = notes.list(); lines.push(`批注 ${ns.length} 条，思考卡 ${thinks.length} 张。`) }
      return lines.join('\n')
    },
  })

  // the whole researcher hub, only when this machine has one (libraryHub)
  if (hub.libraryHub) for (const def of libraryTools({ hub, fetchImpl })) add(def)

  return tools
}

const bj = ms => new Date(ms + 8 * 3600_000).toISOString().slice(0, 19).replace('T', ' ')

/** The researcher hub's /api/meta, or why it could not be read (5 s). */
export async function hubMeta(base, fetchImpl = fetch) {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 5000)
  try {
    const r = await fetchImpl(`${base}/api/meta`, { signal: ctl.signal, headers: { accept: 'application/json' } })
    if (!r.ok) return { ok: false, detail: `HTTP ${r.status}` }
    return { ok: true, value: await r.json() }
  } catch (error) {
    return { ok: false, detail: ctl.signal.aborted ? '5 秒没有回应' : String(error?.message ?? error) }
  } finally { clearTimeout(timer) }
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
