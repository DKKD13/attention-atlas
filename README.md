# Atlas · 观

AI 研究者注意力的研究终端。从 v0.5 起，Atlas 读的是**研究 agent 自己维护的图谱**（人物页、对象页、观察清单、信号、日志），
按金融研究插件（DSH Finance、AlphaSense、Perplexity Finance）的样子组织：对象像个股，研究者像持仓机构，
观察清单像待结算的预测，每条结论都能点回原文。Atlas 自己不判断：圈内状态、深度、立场都是 agent 写下的词。
字段对照见 [docs/FIELDS.md](docs/FIELDS.md)，图谱排法见 [docs/GRAPH.md](docs/GRAPH.md)。

![概览](docs/screenshot-overview.png)

| 对象页：工程定义、立场分布、时间线 | 观察与信号 |
|---|---|
| ![](docs/screenshot-object.png) | ![](docs/screenshot-watch.png) |
| **图谱：对象按语义排开，时间线条目逐步出现** | **窄窗口 / 手机** |
| ![](docs/screenshot-map.png) | ![](docs/screenshot-narrow.png) |

## 页面

- **概览**：这次运行的结论（agent 写的）、圈内状态 × 外部世界矩阵（「圈内已在动、外面还少讲」的格子高亮）、高优先的观察项、agent 写给下一次运行的待办、数据边界、研究者候选。
- **对象**：全部对象页，按圈内状态筛选。对象页有两个判断、立场分布条、工程上是什么、值得盯的参数、涉及机构、时间线（日期 · 谁 · 做了什么 · 深度 · 立场 · 链接），以及 agent 写的反证和证据边界。
- **观察与信号**：信号按六件事排版（是什么、为什么值得看、证据、全局位置、把握和怎么会错、接下来盯什么），旁边是你的判定；观察清单按 agent 的优先级分组，「什么会改变判断」单独标出。
- **研究者**：人物页。「现在在关注」用五级深度和立场代替 v0.4 的注意力份额；「在评价 / 争论」和「淡出」单列。
- **图谱**：每个对象一个圆盘，时间线的每一条是一个点（大小是深度，空心是只有题名），观察项和信号挂在对象外沿。颜色可在「分组」和「立场」之间切换。▶ 回放：远处按年、近两年按月、最近 45 天按天。
- **日志**：agent 的运行日志、图谱总览页、研究者候选，原样显示。
- 你在这个浏览器里点的「我的自选」和对信号的判定存在本地，不回写 agent 的图谱。`/` 或 `⌘K` 搜索，图谱里空格播放；明暗主题跟随系统，可手动切换。

## 运行

```bash
# 1. 取研究 agent 展示页的 data/index.json（试跑期间只从展示页读，不碰 Mac 上的工作区）
# 2. 解析图谱（写出 web/data/graph.js）
python3 scripts/read_graph.py path/to/index.json --out web/data/graph.js
# 3. 算图谱位置（写出 web/data/gmap.js；颜色分组在 notes/object_groups.json）
python3 scripts/build_graph_map.py
# 4. 直接打开 web/index.html，或起一个静态服务
cd web && python3 -m http.server 8780
```

无构建步骤，无第三方依赖。每跑完一天，重复 1 到 3。

## 结构

```
scripts/read_graph.py        agent 的 markdown 页 -> graph.js：宽松解析人物、对象、时间线、观察清单、信号、日志
scripts/build_graph_map.py   对象之间的相似度 -> SMACOF 定位置；时间线条目围绕对象；观察项和信号挂在外沿 -> gmap.js
notes/object_groups.json     图上的颜色分组（Atlas 暂定，不是 agent 的判断）
web/index.html               外壳：页头、导航、状态栏、搜索
web/app.js                   六个页面、安全的 markdown 渲染、Canvas 图谱和回放
web/style.css                明暗两套主题；900px 以下单栏
docs/FIELDS.md               和研究 agent 图谱的字段对照（v1，暂定）
docs/GRAPH.md                Obsidian、Augur 和 Atlas 的图谱排法
docs/DESIGN.md               v0.3 的设计原则 + 40 个同类产品
scripts/export_atlas.py, scripts/build_map.py, notes/atlas_notes.json
                             v0.4 读旧追踪器的流程，保留作对照；build_map.py 的排布函数 v0.5 还在用
```

`web/data/` 是生成物，内容来自研究 agent 读过的公开材料。

## 版本

- **v0.5**：改读研究 agent 的图谱。主题换成 agent 的对象页，注意力份额换成深度和立场，五道门拿掉，规则信号撤下；新增圈内 × 外部矩阵、观察清单、日志。图谱的节点换成对象，回放按年、月、日三级推进。v0.4 在 git 标签 `v0.4`。
- **v0.4**：按金融研究插件重做界面：概览、主题（一个主题多个信号）、信号（五道门、形成过程、高亮证据）、研究者、图谱。图谱改成 Augur 式语义布局。
- **v0.3**：按设计稿重写。去掉 d3 和力导向布局，首屏数据从 1.9 MB 降到 176 KB；修复窄窗口里整屏变紫的问题。
- **v0.2**：信号收件箱、主题雷达、前进后退。
- **v0.1**：Obsidian 式图谱 + 笔记 + 时间回放。
