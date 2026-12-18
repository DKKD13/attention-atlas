# Atlas 的插件形态（v0.8）

2026-12-19。方向是用户定的：Atlas 以后嵌在某个 harness 里（类似 DSH Projects），做成插件，agent 能随时和界面交互；
界面的配色和形式自己定，不照搬 DSH。这一页写清楚 Atlas 由哪几部分组成、宿主怎么和它说话、现在做到了哪一步。

## 四个部分

| 部分 | 是什么 | 在哪 |
|---|---|---|
| 数据 | 研究 agent 每次运行写下的图谱和运行记录。Atlas 只读，不回写 | `web/data/*.js`，由 `scripts/` 从 agent 的展示页生成 |
| 界面 | 一个静态面板，无构建步骤，无第三方依赖。窄栏优先，900px 以下单栏 | `web/index.html`、`app.js`、`style.css` |
| 改写 | 把 agent 的观察项改写成好读的卡片，只用原文里的事实；可以再过一遍润色 | `notes/reader/` 的提示词和各模型的卡片，`scripts/build_reader.py` |
| 地址和协议 | 每个页面、每条信号、每个技术方向的固定地址；宿主和 agent 能调的几个接口 | `web/app.js` 里的 routing 和 `window.Atlas` |

研究 agent 自己的 skill（读收件箱、写图谱、发信号）不在这个仓库里，Atlas 不改它们。

## 固定地址

宿主的地址栏里只能带一个简单的 `#名字`，所以每个值得发给别人或交给 agent 的东西都有一个：

| 地址 | 打开什么 |
|---|---|
| `#overview` | 概览：这次运行读了多少、信号消化到哪一步、高优先信号 |
| `#signals`、`#signal-13` | 全部信号；agent 编号为 13 的那一条 |
| `#topics`、`#topic-jepa` | 全部技术方向；某一个方向的页面 |
| `#library`、`#library-field`、`#library-outside`、`#library-cited` | 资料库的四栏：研究者、研究圈来源、外部来源、引用过的材料 |
| `#person-lucas-beyer` | 某位研究者 |
| `#map` | 语义图谱和下面的进展 |
| `#runs`、`#help` | 运行记录；词语说明 |

页面内部的筛选（比如只看高优先）仍然用 `#v=watch&pr=high` 这种写法，只在页面里有效。

## 宿主和 agent 能做的事

页面在 `window.Atlas` 上给出四样东西，嵌在 iframe 里时用 `postMessage` 也能做到同样的事。

| 做什么 | 直接调用 | 消息 |
|---|---|---|
| 打开一个地址 | `Atlas.open("signal-13")` | 发给页面 `{type: "atlas.open", v: "signal-13"}` |
| 读者现在在看什么 | `Atlas.state()` 返回 `{view, item, run}` | 页面每次换地址都向宿主发 `{type: "atlas.view", state}` |
| 列出全部信号 | `Atlas.signals()`，每条有地址、标题、级别、圈内和外部的阶段、是否在前瞻窗口 | 无 |
| 这份数据是哪次运行 | `Atlas.run` | 含在 `state` 里 |

## 「问 agent」

每条信号和每个技术方向的右上角有一个「问 agent」。

- 在 Claude 里：页面声明了批注能力（`comments`，只开批注框那一档）。点按钮会打开 Claude 自己的批注框，锚在这一条的编号上，
  用户写一句就发给 Claude，Claude 在原处回复。页面自己不发任何内容，所以不需要用户授权。
- 在别的宿主里：页面向宿主发 `{type: "atlas.cite", ref: {kind, id, title, run, hash}, text}`，同时把 `text` 复制到剪贴板。
  `text` 是一行带编号的引用，例如 `[Atlas 2026-12-02 · 信号 13] 异步 RL 的 Regularized Score Centering / TIM`。
  宿主收到后应该把它写进输入框，让用户改完再发（DS-buddy 的做法），不要替用户直接发。

## 接到 DSH 上还差什么

Atlas 现在是一个 Claude artifact。做成 DSH 插件时，界面和数据不用改，要补的是宿主这一侧：

1. 插件把 `web/` 作为一个面板提供出来（iframe 或内嵌页），带 `?embed=1` 时页头会收紧。
2. 插件的前端监听 `atlas.cite`，把引用写进当前会话的输入框；监听 `atlas.view`，让 agent 知道用户在看哪一条。
3. 给 agent 三个工具：打开地址、读当前状态、列出信号，分别对应上表的三行。
4. 数据刷新：研究 agent 跑完一次，按 README 的步骤重新生成 `web/data/`，面板轮询一个版本号后重新加载（DSH Finance 的做法）。

## 还没做的

- 用户在面板上做的标记（自选、对信号的判定）现在只存在浏览器里，agent 读不到。要让 agent 读到，需要一个共享的存储。
- 信号在两次运行之间往哪边移动：11-29 和 12-02 两版之间没有方向换档，等出现换档再画。
- 12 条信号还放不进「消化到哪一步」的格子：8 条没有对应的技术方向页，4 条的方向页里 agent 还没写阶段。
