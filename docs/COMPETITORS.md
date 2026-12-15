# 竞品调研：谁在做「追踪研究前沿 + 可视化」

> 2026-12-15 · 目的：在继续打磨 Atlas 之前，先看一圈同类产品的界面，决定该抄什么、不该抄什么。

## 一句话结论

没有一个产品在做「追踪**人**的注意力变化」。论文图谱工具追的是论文和引用，趋势工具追的是关键词热度，
知识图谱工具是给人手动整理笔记的。Atlas 的位置是三者的交集：**以研究者为节点、以注意力变化为信号、
以原文为证据**。所以界面上最该借的是「趋势工具的分诊表 + 论文图谱的有含义坐标轴 + 笔记工具的链接与回溯」，
而不是再做一个更漂亮的力导向图。

## 1. 论文图谱类

| 产品 | 界面做法 | 值得借的 | 不借的 |
|---|---|---|---|
| [ResearchRabbit](https://aarontay.substack.com/p/researchrabbits-2025-revamp-iterative)（2025 改版） | 主视图是引用图；**x 轴 = 发表年份，y 轴 = 引用数**；左上角一条「兔子洞」路径记录每次探索的检查点，可以回到某一步再分叉 | 探索路径可回溯 → Atlas 已加 ← / → 历史；坐标轴有含义 | 检查点的规则不直观（评测作者也说要试几次才搞懂） |
| [Litmaps](https://paperguide.ai/blog/litmaps-vs-researchrabbit/) | 8 种坐标轴可选，其中 **Momentum（还在加速被引的新论文）** 很像我们的「注意力上升」；**Monitor** 对保存的图谱定期发邮件提醒新论文 | 节点大小、坐标可切换；「保存一张图 → 自动监控」的工作流 | 付费墙很重，免费版只能存 2 张图 |
| Connected Papers | 单篇种子论文生成相似度图，颜色 = 年份 | 一次只回答一个问题，图很干净 | 静态，没有时间维度 |

## 2. 趋势 / 信号类

| 产品 | 界面做法 | 值得借的 |
|---|---|---|
| [Feedly Emerging Trends](https://docs.feedly.com/article/716-how-to-use-the-emerging-trends-tables) | 一张表：每行一个趋势，带 **24 个月走势小图**、**增长标签（爆发 / 激增 / 增长）**、**规模标签（小众 / 已知 / 主流）**；悬停显示抽取出来的原句；可以打标签、可以隐藏 | 这是 Atlas 收件箱的直接原型：走势小图 + 增长标签 + 规模标签 + 原文证据 |
| [Exploding Topics](https://explodingtopics.com/blog/dashboard-announcement) | 每个趋势有「Track」按钮，首页分「我在追踪的」「推荐给你的」 | 「追踪」动作：以后可以让用户关注某个人或主题 |
| [Hugging Face Trending Papers](https://huggingface.co/papers/trending) | 日 / 周 / 月切换；每篇显示投票数、机构、GitHub 星数 | 时间粒度切换；机构标识 |
| [alphaXiv](https://www.startuphub.ai/ai-news/ai-video/2026/papers-are-obsolete-alphaxiv-is-building-the-tool-layer-for-applied-ai-research) | 认为按时间排序「没用」，改用浏览、评论和 X 上的讨论排序；段落级评论 | 印证我们的思路：社交讨论是领先指标。但它排的是论文，不是人 |
| [AI Research Radar](https://aiupdatewatch.pages.dev/dashboards/ai-research-radar/) 一类的个人看板 | 一张单日表格：日期、标题、作者、主题标签、信号标签 | 这是 Atlas v0 dashboard 的水平，也是要超过的基线：没有历史、没有判定、没有人 |

## 3. 知识图谱 / 笔记类

| 产品 | 界面做法 | 值得借的 |
|---|---|---|
| Obsidian | 三栏、全局图谱、局部图谱、反向链接、⌘O 快速切换 | 已在 v0.1 全部采用 |
| [InfraNodus](https://infranodus.com/docs/infranodus-vs-graphify) | 聚类出主题，再找 **结构空洞**（两个都很显眼、但彼此没连上的簇），用中介中心性找「把叙事串起来」的概念 | 新信号类型：两拨研究者在动，但彼此没互动 |
| [Kumu](https://kumu.io/) | 专做人和组织的关系图；按属性给节点上色、聚焦模式只看 N 跳邻居、可以做成分步讲解的演示 | 「聚焦 N 跳」和「讲解模式」适合给面试官演示 |
| Heptabase / Tana | 白板 + 卡片；结构化字段（supertag） | 「研判板」：把信号和证据摆在一起写结论 |

## 4. 据此做的改动（v0.2，本次提交）

1. **首页改成信号收件箱**（学 Feedly）：每个信号一行，带走势小图（琥珀线标触发日）、强度条、证据数；
   点一行展开原文证据和核实步骤；每行有「真 / 误报 / ?」三个判定按钮，判定可以一键复制成 JSON，
   直接作为 tracker 误报 / 漏报分析的标注数据。图谱降为第二个标签。
2. **主题雷达**（学 Feedly + Exploding Topics）：20 个主题按「最近 7 天 vs 之前 21 天的关注人数」排序，
   标注爆发 / 上升 / 平稳 / 降温，以及小众 / 成形 / 主流。
3. **探索路径可回溯**（学 ResearchRabbit）：标签栏左边加 ← / →，⌥[ ⌥] 也可以；`I` 回收件箱，`G` 回图谱。

## 5. 下一步候选（按价值排序）

1. 图谱加「有含义的坐标轴」模式（学 Litmaps）：x = 时间，y = 该主题的关注人数，研究者沿时间线移动。
2. 结构空洞信号（学 InfraNodus）。
3. 追踪 / 订阅某个人或主题，配合 tracker 每日任务推送（学 Litmaps Monitor、Exploding Topics Track）。
4. 讲解模式（学 Kumu）：给面试演示用，按步骤回放一个信号是怎么被发现的。
