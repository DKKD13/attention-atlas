# 来源分级（所有 skill 共用的参考）

不让 agent 从零判断来源，而是沿用你已有的几套分级。读每条内容时，代码会把这条内容的"来源层级"一起递过来；agent 可以在理由充分时改判，但要写明为什么。

## 一、两种分级，各管一件事
- **来源层级**：这个来源一般是什么角色。决定它在"全圈"判断里的分量。
- **信息层级**：这一条具体是一手、深度分析还是转述。同一个来源的不同条目层级可以不同。例如 Interconnects 平时是深度分析，转一条新闻时就是转述。

## 二、信息层级：沿用 RSS-Notion 的 A–E 层
出处：RSS-Notion README 中「事件聚类 + 信息层级分类」一节。由日报的 LLM Call 1 使用，代码在 `interest_scorer.py`。

| 层 | 定义（原文） | 在研究者追踪里怎么用 |
|---|---|---|
| A | 一手信息（创始人原推 / 官方公告 / 原始论文） | 研究者本人的论文、仓库、原创帖、演讲。最重 |
| B | 深度分析（有原创观点的战略判断） | 技术拆解、研究者长博客、懂行的分析。重 |
| C | 二手报道（媒体转述，信息没有增量） | 只用来判断"外面是否已经在说" |
| D | 社区讨论 | 有独到见解才算；常是早期苗头的地方 |
| E | 教程 / 消费内容 | 不算关注 |

更正：我在 source_leaderboard_v1.md 里写过"RSS-Notion 没有 A–E 分级"，这是错的。A–E 分级在 README 里，按条目分，不按来源分。

## 三、来源层级：我们的四个角色
把你 RSS-Notion 的类别（官方一手、独立研究、投资机构、投资研究、中文媒体、英文媒体、市场快讯、Folo X KOL）和名单内研究者的来源合并成四个角色：

| 角色 | 包括 | 在判断里的作用 |
|---|---|---|
| 一手研究 | 名单内研究者的 X、Bluesky、arXiv、GitHub、个人博客、演讲和播客文字稿；实验室技术博客的署名文章；HF 模型配置 | 判断"谁在做、做什么"。主材料 |
| 深度拆解 | 技术博主和深度通讯：SemiAnalysis、Interconnects、Simon Willison、Ahead of AI、Epoch、Lil'Log、answerai、cameronwolfe 等 | 判断"圈内扩散到哪一步"、补充工程细节 |
| 投资分析 | MBI Deep Dives、Stratechery、Citrini、Fabricated Knowledge、The Diff、投资机构博客 | 判断"懂行的外部人是否已经看到" |
| 传话层 | 科技媒体、市场快讯、官方新闻稿、中文媒体 | **只用来判断外面是否已经在说**，不用来判断研究者在关注什么 |

## 四、可信度：沿用 wiki-think 的 high / medium / low
出处：investment-research-skills `.claude/skills/wiki-think/reference/source-standard.md`。

- high：一手经验，没有明显利益冲突。
- medium：二手分析，或者有潜在偏向的一手内容。在研究者追踪里，**研究者推广自己的产品**属于这一档。
- low：传闻、匿名、未署名。

## 五、实测的领先数据（只作参考）
出处：bench/results/source_leaderboard_v1.md。34 个案例里，各来源最早说出变化的天数：

- 投资分析组：中位提前 122 天。
- 半导体拆解组：101 天。
- 模型研究组：131 天，命中少但早。
- 传话层和官方：0 个案例命中在前。

样本小，而且很多来源只抓到 2026 年年中以后的内容。这组数字只用来提醒 agent 哪类来源历史上更早，不用来给单条内容打分。

## 六、来源地位：基准文档「信息源总表」的 S/A/B/C
标准是三条：一手程度、是否领先市场、细节密度。带 * 的有案例库数据支撑，其余是判断。

| 类别 | S | A | B | C |
|---|---|---|---|---|
| 原始数据 | 财报电话会、HF 模型配置、arXiv | GitHub、OpenReview、HF 每日论文、实验室博客、用量和评测数据 | Semantic Scholar、会议奖项、LMArena | |
| 做的人 | 46 位研究者的 X、Bluesky、个人博客，按人定 A 到 S；创始人和高管单列为"官方表态" | | | |
| 半导体 | SemiAnalysis* | TrendForce、Fabricated Knowledge、Irrational Analysis、Chipstrat、郭明錤 | Nikkei/DigiTimes、Asianometry、Chip Letter | |
| 产业公司 | MBI Deep Dives*、The Information | Stratechery*、The Diff、Clouded Judgement、Citrini | 晚点、Exponential View、Benedict Evans | |
| 模型研究 | Simon Willison* | Interconnects*、Ahead of AI、Epoch、Import AI、Latent Space、Lilian Weng | ChinAI、Zvi、Chip Huyen | 聚合号 |
| 投研分析师和机构 | | 买方公开材料、Menlo | 卖方研报（作共识标记）、a16z、Sequoia、海豚投研 | ARK、Seeking Alpha |
| 播客视频、社区媒体（HN、Reddit、GitHub Trending、主流科技媒体） | | | 主要当"共识温度计" | 同左 |

## 七、四把尺子怎么合用，冲突时听谁
每条内容会带着四样东西：

1. **信息层级 A–E**：这一条本身是一手、深度分析还是转述。由 agent 读原文时判，按条目来。
2. **来源地位 S/A/B/C**：这个来源平时的分量。来自上表，代码递给 agent。
3. **可信度 high/medium/low**：有没有利益冲突、是不是一手经验。来自 wiki-think。
4. **实测领先天数**：来自领先榜，只有部分来源有。

**冲突时，以 agent 对这一条的 A–E 判断为准，其余三把尺子是参考。** 理由：同一个来源的不同条目差别很大。比如 S 级的 SemiAnalysis 转一条新闻，这一条只是 C 层；而一位平时不起眼的研究者发了一篇论文，这一条是 A 层。agent 改判时要写一句理由，例如"S 级来源，但这条是转述"。

两个固定用法：
- **传话层**（主流媒体、社区、卖方研报）不论地位高低，只用来判断"外面是否已经在说"。
- **研究者推广自己的产品**，可信度降为 medium，并且不算新关注。

## 八、还缺的
- 名单外的中国实验室、硬件和系统方向的人：还没有一手来源。
- 表里不少来源还没抓（The Information、TrendForce、OpenReview、财报电话会、HF 模型配置），所以"全圈"判断会偏向已抓的来源。
