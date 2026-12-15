# 调研：Obsidian 类 UI 能给研究者追踪带来什么

> 2026-12-15 · 输入：Augur（DKKD13/Augur）原型、ai-researcher-tracker 的数据与信号、Obsidian 及其图谱生态

## 1. 我们要解决的问题

ai-researcher-tracker 已经能算出「谁在什么时候把注意力转向了哪里」，但现在的出口是一张表格式 dashboard：
信号、覆盖率、主题分布各占一块，彼此不连通。用户真正想做的是 **顺着一条信号往下钻**：
这个人以前关注什么 → 这次转向的证据原文 → 同一主题下还有谁在动 → 这件事在时间上是怎么长出来的。
这正是 Obsidian 这类「笔记 + 链接 + 图谱」界面擅长的交互。

## 2. Obsidian 的界面语法（可以直接借用的部分）

| Obsidian 元素 | 作用 | 在 Atlas 里对应 |
|---|---|---|
| 三栏布局：文件树 / 编辑区 / 右侧上下文 | 左边找东西，中间读，右边看关系 | 左：信号 · 主题 · 研究者（按机构分组）；中：图谱 + 笔记标签页；右：局部图谱 · 属性 · 反向链接 |
| 全局图谱（Graph view） | 整个库的形状，悬停高亮邻居、其余变暗 | 研究者 ↔ 主题 ↔ 信号 三类节点；悬停只亮一跳邻居 |
| 局部图谱（Local graph） | 只看当前笔记的一跳邻居 | 右栏小图，点击可跳转 |
| 反向链接（Backlinks / Linked mentions） | 谁提到了我，附上下文 | 研究者：触发过的信号、@ 互动的人；主题：当天在关注它的人；信号：同主题 / 同人的其他信号 |
| 属性（Properties / frontmatter） | 结构化元数据放在正文前 | 机构、X、arXiv 署名、采集量、当天主关注 |
| `[[wikilink]]` 和 `#tag` | 正文里随手可点的链接 | 所有研究者 / 主题名都渲染成 `[[...]]`，内容条目带 `#主题` |
| 快速切换器（⌘O）/ 命令面板 | 键盘优先，任何地方 2 秒到达 | ⌘K 模糊搜索研究者、主题、信号 |
| 图谱设置面板（Filters / Groups / Forces） | 按类型过滤、按组上色、调力参数 | 类型开关、孤立节点开关、连线阈值滑块、"只看上升"模式 |
| Callout | 正文里突出一段判断 | 「为什么值得注意」「下一步核实」 |
| 标签页 | 多篇笔记并排切换 | 图谱固定第一个标签，笔记最多开 8 个 |

## 3. 生态里值得借鉴、但 Obsidian 本身没有的

- **InfraNodus graph view**（Obsidian 插件）：在图上直接标出「结构空洞」——两个主题簇之间没人连接的地方。
  对我们来说就是「有两拨人都在动，但互相没注意到」，可以作为新的信号类型。
- **Juggl / Graph views / ExcaliBrain**：按关系类型给边上不同样式（父子、引用、同级）。
  Atlas 已区分三种边：注意力（实线，粗细 = 占比）、@ 互动（点线）、信号（琥珀虚线）。
- **Canvas / Heptabase 白板**：用户手动摆放卡片形成论证。适合作为下一步的「研判板」：把几条信号和证据拖到一起写结论。
- **时间维度**：Obsidian 的图谱是静态的，这是它最大的缺口。Augur 的回放（run diary → graph delta）正好补上。
  Atlas 用底部时间轴驱动整张图：拖动日期，连线粗细、主题大小、信号出现都跟着变，▶ 可以自动回放，
  信号在时间轴上用 ◆ 标出，点一下直接跳到那天并打开信号笔记。

渲染库选择：节点数在千级以内，用 d3-force + Canvas 足够（Augur 用的 vis-network 也可以，但定制样式更难）。
如果以后要把 2,500 条原始内容也当节点画出来（万级），再换 sigma.js（WebGL 渲染）或 Cosmograph（GPU 力导向）。

## 4. 从 Augur 继承的原则

1. **渲染器只是投影，不是真相来源。** `scripts/export_atlas.py` 是唯一的状态契约：tracker 的 SQLite → `atlas.js` 快照 → 稳定的前端。
   Augur 里的 `data.js` 是同一个思路。以后换成实时 API 只需替换这一层。
2. **每个节点保留出处。** 信号笔记必须能一路点到原文（X / arXiv 链接），和 tracker 的「信号必须可核实」原则一致。
3. **位置要有含义。** 目前用力导向（研究者被它关注的主题拉过去）；Augur 的语义布局（embedding + SMACOF）可以作为下一步，让主题之间的距离反映内容相似度，而不是随机。
4. **去 AI 味、去装饰。** Augur Round D/F 的教训：删内部代号、删多余符号、数字不加修饰。

## 5. 路线图（建议按顺序打磨）

1. **v0.1（本仓库当前）**：三栏 + 全局图谱 + 时间回放 + 笔记 + 局部图谱 + 反向链接 + ⌘K。
2. **语义布局**：主题节点位置来自主题描述 / 内容的 embedding，复用 Augur 的 `compute_semantic_embeddings.py`。
3. **研判板（Canvas）**：把信号、证据、研究者拖到白板上，写一句判断并标记真/假阳性；结果回写 tracker 作为评估标签。
4. **结构空洞信号**：借 InfraNodus 的思路，检测两个活跃簇之间缺失的连接。
5. **实时数据**：tracker 每日任务跑完后自动导出快照并部署（GitHub Pages 或 Artifact）。
6. **导出到真正的 Obsidian vault**：每个研究者 / 主题 / 信号生成一篇 markdown（frontmatter + wikilink），用户可以直接在 Obsidian 里打开和批注。

## 参考

- Obsidian 社区插件：[vicinity graph](https://community.obsidian.md/plugins/vicinity-graph) · [graph views](https://community.obsidian.md/plugins/graph-views) · [infranodus graph view](https://community.obsidian.md/plugins/infranodus-graph-view) · [canvas knowledge graph](https://community.obsidian.md/plugins/canvas-knowledge-graph) · [Juggl](https://github.com/ooker777/juggl)
- 论坛讨论：[Graph + Canvas Unified](https://forum.obsidian.md/t/graph-canvas-unified/118701)
- 渲染库：[sigma.js](https://sigmajs.org) · [Cosmograph 库对比](https://cosmograph.app/docs-lib/comparison/)
- 同类工具对比：[Obsidian alternatives with graph features](https://scrintal.com/comparisons/obsidian-alternatives-with-robust-graph-features)
