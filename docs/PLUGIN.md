# Atlas 的插件形态（v0.9）

2026-12-19。方向是用户定的：Atlas 嵌在某个 harness（agent 的宿主程序，例如 DSH）里，做成插件，agent 能随时和界面交互；
界面的配色和形式自己定，不照搬 DSH。这一页写清楚 Atlas 由哪几部分组成、每样东西的地址、宿主和 agent 怎么和它说话、现在做到了哪一步。
界面自己的规则（颜色、字号、间距、用词）在 [.interface-design/system.md](../.interface-design/system.md)。

## 五个部分

| 部分 | 是什么 | 在哪 |
|---|---|---|
| 数据 | 研究 agent 每次运行写下的图谱和运行记录。Atlas 只读，不回写 | `web/data/*.js`，由 `scripts/atlas_data.py` 从 agent 的展示页或启动器的导出生成 |
| 界面 | 一个静态面板，无构建步骤，无第三方依赖。窗口 1120px 以上左边是文字导航，以下或带 `?embed=1` 时收成顶上一条 | `web/index.html`、`app.js`、`style.css` |
| 改写 | 把 agent 的观察项改写成好读的卡片，只用原文里的事实；可以再过一遍润色 | `notes/reader/` 的提示词和各模型的卡片，`scripts/build_reader.py` |
| 地址和接口 | 每个页面、每条信号、每个技术方向、每种筛选的固定地址；宿主和 agent 能调的几个接口 | `web/app.js` 里的 routing 和 `window.Atlas` |
| DSH 插件 | 把面板放进 DeepSeek Harness，给 agent 五个工具 | `plugin/`，见 [plugin/README.md](../plugin/README.md) |

研究 agent 自己的 skill（读收件箱、写图谱、发信号）不在这个仓库里，Atlas 不改它们。

## 地址

每个值得发给别人或交给 agent 的东西都有一个地址。简单的写成 `#名字`：

| 地址 | 打开什么 |
|---|---|
| `#overview` | 概览：这次运行的结论、信号消化到哪一步、按这一步分组的信号 |
| `#signals`、`#signal-13` | 全部信号；agent 编号为 13 的那一条（编号每次运行不变） |
| `#topics`、`#topic-jepa` | 全部技术方向；某一个方向的页面 |
| `#library` | 资料库，逐条看 |
| `#library-researchers`、`#library-field`、`#library-outside` | 资料库里只看研究者、研究圈、外部这一层 |
| `#library-sources`、`#library-cited` | 资料库按来源看；agent 引用过的链接 |
| `#person-lucas-beyer` | 某位研究者 |
| `#map` | 语义图谱和下面的进展 |
| `#runs`、`#help` | 运行记录；词语说明 |

带筛选的写成 `#v=页面&筛选=值`，一个筛选要几个值时用逗号隔开。页面自己改地址时也写成这个样子，所以地址栏里看到的就能直接交给 agent：

| 页面 | 筛选 | 例子 |
|---|---|---|
| `overview` | `priority`（`high` `mid` `other`）、`cell`（`研究圈的词\|外部的词`，agent 的原词：刚出现、扩散中、已成默认、退潮；未见、刚开始、已广泛。还有 `none` 没判断阶段的、`moved` 位置变了的） | `#v=overview&priority=high&cell=刚出现\|未见` |
| `signals` | `priority` | `#v=signals&priority=high` |
| `topics` | `f`（研究圈走到哪一步） | `#v=topics&f=刚出现` |
| `library` | `layer`（`researchers` `field` `outside`）、`role`（来源角色）、`tier`（来源分级 S A B C）、`kind`（类型）、`source`（来源或研究者的名字）、`run`（哪次运行读入）、`length`（篇幅 `s` `m` `l` `xl`）、`cited`（`y` `n`）、`q`（搜索词）、`sort`、`view`（`sources` `cited`） | `#v=library&layer=outside&role=投资分析,传话层` |
| `runs` | `id`（哪一天的日志，或 `records`） | `#v=runs&id=2026-12-07` |

资料库读本机全部内容时（见下面「资料库的两种数据」）多出这些筛选：`person`（研究者，资料库的 id、这里人物页的 id 或名字都行）、`about`（写的是谁）、
`channel`（发在哪里）、`agent`（`read` `unread` `cited`）、`group`、`region`、`status`、`since`、`until`、`cited_by`（被哪条信号或技术方向引用）、`no_reposts`、`n`（已经显示了多少条）；`sort` 的值换成 `old`、`fetched`（最近抓到的在前）、`cited`（agent 引用多的在前）、`agent`。例如 `#v=library&person=lucas-beyer&agent=read`。
`view=portrait` 是某一个人的画像（资料库写了才有），`pin=<条目 uid>` 把某一条置顶在列表最上面，例如 `#v=library&person=<id>&view=portrait`、`#v=library&person=<id>&pin=x:1867…`。
资料库归过类的内容还认 `content`（内容类型，如 `first_hand` `teardown` `opinion`）、`substance`（`2` `1` `0`）、`direction`（这条讲的方向）、`topic`（话题）、`labeled`（`1` 只看归过类的，`0` 只看还没归类的），例如 `#v=library&content=first_hand&substance=2&topic=GRPO`。
资料库自己托管页面、并且配好了模型时，页面右边还有一个研究助理（`library.assistant`）：它只读资料库，宿主不用管它；`Atlas.state()` 里的 `library` 仍然只说这一页读的是全部内容还是 agent 读过的那些。

旧版的短写法（`ly` `ro` `pr` 等）和页面内部的名字（`watch` `objects` `people`）仍然认。

## 宿主和 agent 能做的事

页面在 `window.Atlas` 上给出下面这些，嵌在 iframe 里时用 `postMessage` 也能做到同样的事。

| 做什么 | 直接调用 | 消息 |
|---|---|---|
| 打开一个地址 | `Atlas.open("signal-13")`、`Atlas.open("v=library&layer=outside")` | 发给页面 `{type: "atlas.open", v: "signal-13", note?}` |
| 设好筛选 | `Atlas.filter("library", {layer: "outside", role: ["投资分析", "传话层"]})`，页面名字不认识时返回 `false` | `{type: "atlas.filter", v: "library", filters: {…}, note?}` |
| 读者现在在看什么 | `Atlas.state()` 返回 `{view, item, run, filters, library}`：`item` 像 `signal-13`；`library` 是 `read`（agent 读过的条目）或 `full`（本机资料库的全部） | 页面打开时和每次换地址都向宿主发 `{type: "atlas.view", state}` |
| 列出全部信号 | `Atlas.signals()`，每条有地址、标题、级别（`formal` `high` `mid` `other`）、研究圈和外部的阶段、是否在前瞻窗口 | 无 |
| 这一页有哪些可以改样式的块 | `Atlas.blocks()` | 无 |
| 在页面上留一句话 | `Atlas.toast("已切到外部来源", "#overview")`，第二个参数是「回到之前」要回的地址 | `{type: "atlas.toast", text}`；`atlas.open` 和 `atlas.filter` 带 `note` 时也会显示，并带「回到之前」 |
| 这份数据是哪次运行 | `Atlas.run` | 含在 `state` 里 |

agent 替读者翻页或者改筛选时带上 `note`，读者能看到是谁动的、为什么，并且一步退回去。

## 改样式用的名字

页面上每个有意义的块都带 `data-block="名字"`。宿主或 agent 想改样式时只用这些名字和 `:root` 上的变量写，不依赖页面内部的 class，页面改版时不会失效：

```
shell.nav
overview  overview.lead  overview.pivot  overview.list  overview.facts  overview.runs  overview.mine
signals   signals.list   signals.detail  signals.facts
topics    topics.table   topic   person
library   library.facets library.results library.cited  library.sources.<researchers|field|outside>
          library.person library.source library.pinned library.portrait library.assistant（只在读本机全部内容时出现）
map       map.progress
runs      runs.records   help
```

变量的名字和意思见 `.interface-design/system.md`，例如 `--paper`（底色）、`--ink`（正文）、`--mark`（唯一的强调色，只表示 agent 自己的标记）。

## 「问 agent」

每条信号和每个技术方向的右上角有一个「问 agent」。

- 在 Claude 里：页面声明了批注能力（`comments`，只开批注框那一档）。点按钮会打开 Claude 自己的批注框，锚在这一条的编号上，
  用户写一句就发给 Claude，Claude 在原处回复。页面自己不发任何内容，所以不需要用户授权。
- 在别的宿主里：页面向宿主发 `{type: "atlas.cite", ref: {kind, id, title, run, hash}, text}`，同时把 `text` 复制到剪贴板。
  `text` 是一行带编号的引用，例如 `[Atlas 2026-12-07 · 信号 13] 异步 RL 的 Regularized Score Centering / TIM`。
  宿主收到后把它写进输入框，让用户改完再发，不替用户直接发。DSH 插件就是这么做的。

## 在 DSH 里

`plugin/` 是一个 DSH 插件（`dsh-atlas`）。它把 `web/` 原样放进一个 iframe（带 `?embed=1`），自己不改页面，另外给 agent 五个工具：

| 工具 | 对应上面的哪一样 |
|---|---|
| `atlas_read` | 直接读 `web/data`：概览、信号、技术方向、资料库的逐条材料，筛选的名字和地址里的一样 |
| `atlas_open` | 「打开一个地址」和「设好筛选」，每次带一句 `note` |
| `atlas_view` | 「读者现在在看什么」 |
| `atlas_ui` | 用上一节的名字写覆盖样式，或者切换面板的布局 |
| `atlas_run` | 查看回测运行、出运行计划、导出、并入。agent 只能出计划，运行要用户在面板上点「确认启动」才开始 |

运行跑完后，插件可以把它并进这个仓库的数据（`scripts/atlas_data.py append`），面板重新载入就能看到新的一天。安装、配置和测试见 [plugin/README.md](../plugin/README.md)。

面板自己守的几条：装页面的那个框带 `sandbox`，面板和页面互发消息都校验来源，只认同一个来源的（真正挡住别人的是这道校验，沙箱里允许同源）；暗色跟着 DSH 自己的设定走，不自己判断；顶上的提示条按 Atlas 的界面规则画，运行失败的那条会一直留着等你点「知道了」，成功的十几秒后自己收起；运行面板是一个真正的对话框，焦点进得去、按 Esc 回得来，背后的页面不抢 Tab；能点的东西都不小于 40px。

## 资料库的两种数据

- 发布出去的页面和嵌在宿主里的面板：只有研究 agent 读过的条目（标题、来源、长度、哪次运行读入），来自 `web/data/library-items.js`。
- 在自己电脑上由研究员资料库（`researcher-hub` 的 `hub.py`）托管这个页面时：资料库改读它的全部内容，每位研究者的每一条帖子、文章和关于他们的报道都能逐条看、搜全文。
  页面只在单独打开时向自己的服务器问一次，在别的页面的框里不问；宿主要让框里的页面也读，在地址里加 `?hub=1`（页面和资料库同一个地址）或 `?hub=http://127.0.0.1:8765`（资料库在本机的另一个端口）。细节见 README 的「资料库看本机的全部内容」。
- DSH 面板要看全部内容：插件配置里填 `libraryHub`，只收本机地址（`http://127.0.0.1:<端口>` 或 `localhost`），别的写进日志忽略；面板会把它带进框里页面的地址。
- 资料库的内容不进这个仓库，也不进发布出去的页面。

## 还没做的

- 用户在面板上做的标记（自选、对信号的判定）只存在浏览器里，agent 读不到。要让 agent 读到，需要一个共享的存储。
- 没有技术方向页的信号放不进「消化到哪一步」的格子（12-07 这一版是 41 条里的 8 条），列在表格下面。
- 研究员资料库的对话助手还没有放进这个页面的资料库里。
