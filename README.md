# Atlas · 观

AI 研究者注意力的研究面板。Atlas 读的是**研究 agent 自己维护的图谱和运行记录**，把它整理成能直接读的页面：
这次运行读了多少、有哪些信号、每条信号在研究圈内外各走到哪一步、每个技术方向怎么推进、agent 在读哪些信息源。
Atlas 自己不判断：阶段、深度、立场和优先级都是 agent 写下的词，改写卡片只用 agent 原文里的事实。
从 v0.8 起按插件的样子做：每个页面、每一条、每种筛选都有固定地址，宿主和 agent 可以打开它们、问它们，见 [docs/PLUGIN.md](docs/PLUGIN.md)；放进 DeepSeek Harness 的插件在 [plugin/](plugin/README.md)。界面的规则在 [.interface-design/system.md](.interface-design/system.md)。
字段对照见 [docs/FIELDS.md](docs/FIELDS.md)，图谱排法见 [docs/GRAPH.md](docs/GRAPH.md)。

![概览](docs/screenshot-overview.png)

| 信号：左边按优先级排，右边是选中那条的阅读卡片 | 资料库：逐条看，左边筛选 |
|---|---|
| ![](docs/screenshot-signals.png) | ![](docs/screenshot-library.png) |
| **图谱：上面看概念远近，下面看各方向的进展** | **窄窗口 / 手机** |
| ![](docs/screenshot-map.png) | ![](docs/screenshot-narrow.png) |

## 页面

- **概览**：最上面是这次运行的结论和接下来看什么，由 Atlas 根据 agent 这次的日志改写，旁边能点开日志原文。右边「消化到哪一步」是一张计数表：行是研究圈里走到哪一步（刚出现、在扩散、已成默认、在退潮），列是外部讲到哪一步（没人讲、刚开始讲、已讲开）；粗线框是前瞻窗口（研究圈已经在动，外部还很少讲），橙点后面是其中高优先的条数；点一格，下面只留这一格的信号。表下面是这次运行的几个数和最近几次运行。信号列表按消化到哪一步分组，越靠前越早。
- **信号**：左边是全部信号，按 agent 写的优先级分组（高优先、中优先、其他），agent 正式发出的排在最前。右边是选中那条的阅读卡片：一句话、一张事实表（优先级、研究圈、外部、挂在哪个技术方向，小字是 agent 的原句）、关键名词、背景、为什么值得关注、依据、可能看错的地方、接下来看什么，最下面能展开 agent 原文。有两版改写时可以切换或并排。
- **技术方向**：agent 的方向页列成一张表（研究圈、外部、时间线条数、最近一条、名单内研究者），可以按研究圈走到哪一步筛。每个方向的页面有立场分布、工程上是什么、值得盯的参数、涉及机构、时间线、挂在这个方向上的信号。
- **资料库**：研究 agent 读过的全部材料（12-07 这一版 2,595 条）。「逐条看」左边一列筛选：谁在说话、来源角色、来源分级、类型、来源或研究者、哪次运行读入、篇幅、agent 引用过没有，可以搜标题、作者、来源，可以按新旧和长短排。「按来源看」列出研究者和每一层的来源各读入多少。「agent 引用过的链接」是 agent 写进图谱的 763 个链接，各用在哪个方向。研究者的页面写这个人现在在关注什么、在评价和争论什么、历史。在自己电脑上由研究员资料库托管时，资料库改读它的全部内容，见下面「资料库看本机的全部内容」。
- **图谱**：上面是语义图，每个圆盘一个技术方向，圈里的点是时间线上的一条，虚线圈是信号；下面是进展，每行一个方向、横轴是时间，点越大投入越深。两张图互相联动，▶ 回放时还没发生的点会变淡。
- **运行**：运行记录表（读的哪天、读入、三层各占多少、检索、读原文、核对引文、正式信号、用时、模型），以及 agent 自己写的日志、观察清单、总览页和研究者候选，原样显示。
- **说明**：页面上每个词的意思，哪些是 agent 写的，怎么和 agent 说话。
- 每条信号和每个技术方向上有「问 agent」。`/` 或 `⌘K` 搜索；明暗主题跟随系统，可手动切换。你加的「自选」和对信号的判定只存在这个浏览器里。
- 橙色在整个界面里只有一个意思：agent 自己的标记（正式发出，或它写了高优先）。选中、链接、按钮都是墨色。

## 运行

```bash
# 1. 取研究 agent 展示页的 data/index.json 和各次运行的 data/run-<label>.json，放进同一个文件夹
#    （试跑期间只从展示页读，不碰 Mac 上的工作区）
# 2. 存下构建要读的那部分（图谱、主线的运行记录、每次运行的收件箱清单），再构建
python3 -I scripts/atlas_data.py take <文件夹>
python3 -I scripts/atlas_data.py build --strict
# 3. 直接打开 web/index.html，或起一个静态服务
python3 -I -m http.server 8766 --bind 127.0.0.1 --directory web
```

`build` 按顺序跑下面「结构」里的各个脚本：图谱、运行记录、资料库、卡片输入、沿用卡片、阶段、图上的位置、卡片打包。
它在一份副本里做，每一步都通过才把结果换进 `web/data`、`notes/reader` 和 `data/source`，中途失败时这三处不动。
最后一行输出是 JSON：`no_card` 是还没有改写卡片的信号，`unread` 是阶段还没读过的信号。

- 卡片：条目原文和它引用的方向页都没变的，从上一版沿用；其余的让模型重写、核对事实，再 `build` 一次（步骤见 `notes/reader/` 里的提示词和 `run_*.py`）。
- 阶段：`--strict` 遇到没读过的信号会停下并列出要读的句子，读法写进 `notes/reader/stage-readings.json`；不加 `--strict` 时这些信号先显示成「还没判断」。

无第三方依赖，Python 3.9 以上。检查：`python3 -I scripts/test_atlas_data.py`（在仓库数据的临时副本上跑，不动仓库）。

### 并入一次从 DSH 发起的运行

启动器导出一次跑完的运行（`bench/goal_agent/launch.py export --label <标签>`）之后：

```bash
python3 -I scripts/atlas_data.py append <导出目录>
```

Atlas 只显示一条连续的运行线，所以能并入的只有接着页面现在显示的那一天跑的下一天：从主线的最后一天起跑，或者从上一次并入的那次运行起跑。
同一次运行再并一遍只是重新构建。输出一行 JSON，`ok` 在最前；拒绝时是 `{ok:false, error, detail}`：

| error | 意思 |
|---|---|
| `export_unreadable` / `export_incomplete` | 导出目录读不了，或缺运行记录、收件箱清单、图谱、启动信息 |
| `invalid_start` | 这次运行不是从预定的起点图谱开始的，或起点没有核对过 |
| `not_next` | 这次运行接不上页面现在显示的那一天（`atlas` 和 `run` 两项写明各自在哪） |
| `no_source` | 仓库里没有 `data/source/`，先 `take` |
| `build_failed` | 某一步出错，页面数据保持原样，`detail` 里是那一步最后几行输出 |

并入的运行在「运行」页标「主线之外单独发起」。要回到主线，再按顺序并入想看的那条线：

```bash
git checkout -- web/data data/source notes/reader && git clean -fd data/source notes/reader   # 会删掉这几处没提交的文件
```

### 资料库看本机的全部内容

发布出去的页面里，资料库只有研究 agent 读过的那些条目的标题。研究员资料库（另一个仓库 `researcher-hub`，只在自己电脑上）存着每位研究者的每一条帖子、文章和关于他们的报道。
让它来托管这个页面，资料库就改读它的全部内容：

```bash
HUB_ATLAS_WEB=<这个仓库>/web python3 server/hub.py     # 在 researcher-hub 目录里；然后打开 http://127.0.0.1:8765/#library
```

- 页面单独打开时（不在别的页面的框里，地址里也没有 `?embed=1`），向它自己的服务器问一次 `/api/meta`，回答里有 `atlas: true` 才切换。所以资料库放在开发机上、用机器名打开也一样；普通的静态服务器没有这个接口，页面照旧显示 agent 读过的条目。
- 发布出去的页面和嵌在 DSH 里的面板都在框里，不发这个请求。宿主想让框里的页面也读资料库：页面和资料库同一个地址时加 `?hub=1`；不同地址时加 `?hub=<资料库地址>`，只认本机地址（127.0.0.1、localhost）。资料库对本机来源的读取请求放行，所以嵌在 DSH 面板里的页面可以这样读。
- 资料库服务刚启动时在导入，回答可能要等几秒。页面等 6 秒后先显示 agent 读过的条目，回答到了再切过去，并在页面上说一句。
- 切换之后：逐条看正文、搜全文、按研究者、来源、类型、发在哪里、发布时间、agent 读过或引用过筛选，按新旧、最近抓到、agent 引用多少排序；每位研究者有「agent 的记录 / 画像 / 本人发的 / 报道与访谈」几个页签；「按来源看」列出名单上所有人和所有来源。
- **人物画像**：资料库里给某个人写了画像时，这个人多一个「画像」页签：简历、方向变化、代表作、最近在关注、观点、合作和交流圈、渠道习惯，每一条后面跟着出处小标签，点一下就把那一条原文置顶在这个人的列表上。画像是资料库写的，Atlas 原样显示、不加判断；资料库导入时检查出的问题列在画像上方，那几处先别当准。
- **研究助理**：资料库自己托管这个页面时，右上角多一个「问助理」。助理只读这个资料库，知道页面此刻按什么筛，回答里的方块是出处、点开就在页面上打开那一条，也可以把页面切到它想给你看的一批内容并留「回到之前」。每条内容后面有「问助理」，可以把那一条附进去提问（最多 5 条）。窗口宽的时候它停在右边一栏，窄的时候浮在页面上；换页不会打断正在进行的问答。助理要资料库配好模型（`/api/meta` 里的 `assistant_ready`），而且页面和资料库是同一个地址（回答是 POST 请求，跨地址不放行）。
- **知识归类**：资料库一边跑一边给每条内容归类，页面照着显示。筛选栏多出「内容类型」（一手工作、拆解分析、观点判断、转述、发布宣传……）、「信息量」（有没有可以核对的一手细节）和折叠起来的「这条讲的方向」「话题」；每条内容下面多一行，写着它是什么、有没有一手细节、涉及哪几个话题，点一下就按那一项筛。还没归类的条目没有这一行。两处留白是有意的：信息量的中间档「有具体信息」是常态，不写在条目上；已经在筛的那一项上面的标签已经说过，条目上不再重复一遍。展开全文时才显示归类时记下的那句话。
- 地址多出这些筛选：`person` `about`（写的是谁）`channel` `agent`（`read` `unread` `cited`）`group` `region` `status` `since` `until` `q` `cited_by`（被哪条信号或技术方向引用）`no_reposts` `content` `substance` `direction` `topic` `labeled`（`1` 只看归过类的，`0` 只看还没归类的）`sort`（`old` `fetched` `cited` `agent`），例如 `#v=library&person=<id>&agent=read`、`#v=library&content=first_hand&substance=2`。人可以写资料库的 id、这里人物页的 id 或名字，来源可以写名字。`#v=library&person=<id>&view=portrait` 是这个人的画像，`&pin=<条目 uid>` 把某一条置顶在列表最上面。
- 资料库的内容按需读取，不进这个仓库，也不进发布出去的页面。
- 检查：`node scripts/hub_smoke.mjs --base http://127.0.0.1:8765`（要有 Playwright，没装它自带的浏览器时用本机的 Chrome；只发读取请求，页面上的每个数都和资料库自己的回答对一遍）。

## 结构

```
scripts/atlas_data.py          data/source/ 的存取、按顺序构建、并入一次启动器导出的运行（上一节）
scripts/test_atlas_data.py     atlas_data.py 的检查
data/source/                   构建读的源数据：图谱、这条运行线的运行记录、每次运行的收件箱清单
scripts/read_graph.py          agent 的 markdown 页 -> graph.js：宽松解析人物、对象、时间线、观察清单、信号、日志
scripts/build_graph_map.py     对象之间的相似度 -> SMACOF 定位置 -> gmap.js
scripts/build_runs.py          每次运行读了多少、查了多少 -> runs.js
scripts/build_library.py       每次运行的收件箱清单 -> library.js：每个信息源读入了多少条
scripts/build_reader_input.py  给改写模型的输入：agent 的观察项原文和它引用的对象页
scripts/build_stage.py         每条信号在圈内和外部走到哪一步 -> notes/reader/stage-<label>.json（agent 的原句 + notes/reader/stage-readings.json 里的读法）
scripts/carry_cards.py         标题、条目原文和引用的方向页都没变的卡片，从上一版沿用到新一版
scripts/build_reader.py        各模型写的卡片 + 每条信号的阶段 -> reader.js
scripts/build_polish_input.py, scripts/check_polish.py
                               润色：只把初稿交给润色模型，再按规则核对有没有加减事实
notes/reader/                  提示词、输入、各模型的卡片、stage-<label>.json（每条信号的阶段和 agent 的原句）
notes/object_groups.json       图上的颜色分组（Atlas 暂定，不是 agent 的判断）
web/index.html, app.js, style.css
                               面板：七个页面、安全的 markdown 渲染、Canvas 图谱和回放；内容区 860px 以下单栏
.interface-design/system.md    界面规则：方向、变量、尺寸、版式、部件、用词；改界面之前先读
scripts/hub_smoke.mjs          资料库读本机全部内容时的对账检查（见「资料库看本机的全部内容」）
docs/PLUGIN.md                 插件形态：地址、宿主和 agent 能调的接口、改样式用的名字、「问 agent」、在 DSH 里
plugin/                        DSH 插件 dsh-atlas：把面板放进 DeepSeek Harness，agent 能读它、打开某一页、改样式、出运行计划（见 plugin/README.md）
docs/FIELDS.md                 和研究 agent 图谱的字段对照（v1，暂定）
docs/GRAPH.md                  Obsidian、Augur 和 Atlas 的图谱排法
docs/DESIGN.md                 v0.3 的设计原则 + 40 个同类产品
scripts/export_atlas.py, scripts/build_map.py, notes/atlas_notes.json
                               v0.4 读旧追踪器的流程，保留作对照；build_map.py 的排布函数还在用
```

`web/data/` 是生成物，内容来自研究 agent 读过的公开材料。

## 版本

- **v0.9**：界面按一套规则重做（纸和墨，细线代替盒子，橙色只给 agent 的标记，见 `.interface-design/system.md`）。概览第一屏是这次运行的结论和「消化到哪一步」的计数表；信号页是列表加阅读卡片；资料库改成逐条看加一列筛选。地址写全名（`#v=library&layer=outside`），宿主接口多了筛选、区块名字和提示条。加了 DSH 插件（`plugin/`）和把一次从 DSH 发起的运行并进数据的脚本（`scripts/atlas_data.py`）。在自己电脑上由研究员资料库托管时，资料库读它的全部内容：每条帖子和报道的正文、全文搜索、每位研究者的三个页签、排序。
- **v0.8**：按插件面板重做。信号合成一个概念并分级；概览改成运行摘要和「消化到哪一步」；对象改名技术方向；资料库按 agent 实际读的信息源重排；图谱下面加进展并和图联动；每个页面和每一条有固定地址，可以直接「问 agent」；改写卡片可以再过一遍润色并和初稿并排比较。
- **v0.6**：改写卡片（关键名词、背景、为什么值得关注、依据、可能看错的地方），图谱上点节点直接读内容。
- **v0.5**：改读研究 agent 的图谱。主题换成 agent 的对象页，注意力份额换成深度和立场，五道门拿掉，规则信号撤下；新增圈内 × 外部矩阵、观察清单、日志。图谱的节点换成对象，回放按年、月、日三级推进。v0.4 是提交 `60b2ef9`。
- **v0.4**：按金融研究插件重做界面：概览、主题（一个主题多个信号）、信号（五道门、形成过程、高亮证据）、研究者、图谱。图谱改成 Augur 式语义布局。
- **v0.3**：按设计稿重写。去掉 d3 和力导向布局，首屏数据从 1.9 MB 降到 176 KB；修复窄窗口里整屏变紫的问题。
- **v0.2**：信号收件箱、主题雷达、前进后退。
- **v0.1**：Obsidian 式图谱 + 笔记 + 时间回放。
