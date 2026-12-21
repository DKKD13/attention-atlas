# 设计稿与同类产品记录（v0.3 留档）

> **改界面前先读 [.interface-design/system.md](../.interface-design/system.md)**，那是当前（v0.9）的设计规则。这份是 2026-12-15 v0.3 那一版的设计稿和同类产品调研，留档不再更新。页面结构看 [README](../README.md) 的「页面」一节，字段看 [FIELDS.md](FIELDS.md)，插件看 [PLUGIN.md](PLUGIN.md)。
>
> v0.9 和下面几条已经不一样了：强调色只剩橙色一个，只标 agent 自己的旗标，选中、焦点和链接都是墨色；概览现在是当天的结论加一张「消化到哪一步」计数表，不做分诊收件箱；判定标签还在，放在信号页右侧。下面的 40 个产品和从中拿到的 6 件事仍然成立。

设计稿在 Claude Design 画布里：[Atlas · 观 设计稿](https://claude.ai/artifact/JLvXPiqNcY1qDu4NgmbHc1)（两页：「设计稿」6 个画板，「同类产品」40 个产品）。

## v0.3 当时定的设计原则（已被 system.md 取代）

按 kimi-design 里 ui-design 档案的「精密生产力工作台」方向：

1. **首页是分诊台，不是图谱。** 左边列表、右边详情，一次处理一条信号，判定完就离开收件箱。
2. **每个数字都能点回原文。** 信号详情里的证据、研究者页的近期内容，都链到原帖或论文。
3. **只有一个强调色。** 蓝色给选中、链接和主按钮；橙色只标「上升」和触发日。
4. **判定标签不用红绿。** 真信号实心、误报描边、待核实虚线，色弱也能分清。
5. **窄窗口自动变单栏。** 窗口窄于 900px 时列表和详情分两屏，Claude 侧栏和手机里都能正常看。

## 从 40 个同类产品里拿到的 6 件事

1. **分诊**：Linear Inbox、Sentry Issues → 首页是信号收件箱，J/K 上下，1/2/3 判定。
2. **持仓**：Dataroma、WhaleWisdom 的 13F 视角 → 研究者页是「注意力持仓」，标新进、加仓、减仓、退出。
3. **趋势**：Feedly Trends、Exploding Topics → 主题雷达用增长标签加小折线，百分比旁边给绝对人数。
4. **溯源**：Holdings Channel 链回原始申报、Quiver 每笔交易一页 → 每条证据都能点回原文。
5. **图谱只做辅助**：ResearchRabbit、Litmaps 的坐标有含义 → 图谱里研究者的位置是其注意力的重心，不用力导向。
6. **少即是多**：Techmeme、Sill 只放很多人同时在说的东西 → 首页只放信号，不放几千条原始内容。

## 一个数据口径问题

同一条 LeCun 信号，tracker 的信号文案写的是占比 26%、12 条（平滑后），注意力表里同一天是 28%、17 条。两套口径放在一个界面里会让人怀疑数字。v0.3 的界面统一用注意力表的数字重新生成信号说明，tracker 的原始文案折叠在「tracker 原始说明」里。长期应该在 tracker 里只留一套口径。

## 40 个同类产品

### 追踪聪明人的持仓

结论：研究者页做成「注意力持仓」：占比、基线、加仓减仓。

| 产品 | 它怎么做 | Atlas 借什么 |
|---|---|---|
| [Dataroma](https://www.dataroma.com) | 跟踪几十位超级投资人的 13F 持仓，首页是最近更新和上季度大买。 | 研究者页按持仓看：每个主题占多少，比上期加了还是减了。 |
| [WhaleWisdom](https://whalewisdom.com) | 13F 数据库：基金持仓对比、重合度、WhaleScore、集中度和换手率。 | 加一个「集中度」：前三个主题占多少注意力。 |
| [TIKR](https://www.tikr.com) | 投资人持仓页同时给仓位占比和历次增减股数。 | 持仓表里「现在」和「基线」两列并排。 |
| [Fintel](https://fintel.io) | 每只股票列出主要持有人和最近的增减。 | 主题页列出谁在持有、谁在加仓。 |
| [Quiver Quantitative](https://www.quiverquant.com) | 议员交易等另类数据，每笔交易都有单独页面。 | 每条信号一个页面，能分享、能复盘。 |
| [Holdings Channel](https://www.holdingschannel.com) | 每条持仓变动都链接到 SEC 原始申报。 | 每个数字都能点回原文。 |

### 论文与研究

结论：论文是高成本动作，单独成一类信号；图只做探索。

| 产品 | 它怎么做 | Atlas 借什么 |
|---|---|---|
| [alphaXiv](https://www.alphaxiv.org) | arXiv 论文按社区讨论热度排序，能在段落上评论。 | 用「谁在讨论」给论文加权，而不只看引用。 |
| [Hugging Face Papers](https://huggingface.co/papers) | 每日、每周、每月热门论文，带点赞、机构和代码星数。 | 时间窗可以按天、周、月切换。 |
| [Scholar Inbox](https://www.scholar-inbox.com) | 按你的打分训练推荐，每天推送论文。 | 「真信号 / 误报」判定反过来调阈值。 |
| [Semantic Scholar](https://www.semanticscholar.org) | 作者主页、研究订阅、引用上下文。 | 研究者页把论文和社交内容放在一起。 |
| [Google Scholar 提醒](https://scholar.google.com) | 关注作者或关键词，有新论文就发邮件。 | 最朴素的规则：有变化才通知。 |
| [arXiv Sanity Lite](https://arxiv-sanity-lite.com) | 给论文打标签，按相似度推荐新论文。 | 只做一件事，又快又简单。 |
| [Papers with Code](https://paperswithcode.com) | 论文、代码和榜单；2025 年 7 月关停，转到 Hugging Face。 | 提醒：只靠一个数据源有风险，要有备用源。 |
| [ResearchRabbit](https://www.researchrabbit.ai) | 从一篇论文顺藤摸瓜，图的横轴是年份。 | 图上的位置要有含义，不能随便摆。 |
| [Litmaps](https://www.litmaps.com) | 引用图可以换坐标轴（年份、引用、动量），Monitor 发邮件提醒。 | 按「动量」排序，而不是按总量。 |
| [Connected Papers](https://www.connectedpapers.com) | 按相似度画论文图，找前作和后作。 | 相似度布局适合探索，不适合做判定。 |
| [Inciteful](https://inciteful.xyz) | 用引用网络找最重要的论文和作者。 | 网络指标只做辅助排序。 |
| [Elicit](https://elicit.com) | 把多篇论文的结论整理成一张证据表。 | 信号详情里的证据排成整齐的一列，一眼看完。 |

### 社交注意力

结论：「很多人同时在说」本身就是信号；首页不放信息流。

| 产品 | 它怎么做 | Atlas 借什么 |
|---|---|---|
| [X Pro](https://pro.x.com) | 多栏实时信息流（原 TweetDeck）。 | 反面例子：流越多越难判断，首页不放流。 |
| [Sill](https://sill.social) | 汇总你关注的人在 Bluesky、Mastodon 上分享最多的链接。 | 多人同时提到同一件事，就值得看。 |
| [SparkToro](https://sparktoro.com) | 查一类人关注谁、读什么、听什么。 | 研究者按学界、工业界分组对比。 |
| [Feedly 趋势](https://feedly.com) | 趋势标「爆发、上升」和「小众、主流」，带小折线。 | 主题雷达的增长标签和小折线。 |
| [Techmeme](https://www.techmeme.com) | 把同一事件的报道聚成一条，标出最早的来源。 | 同一事件的多条内容合并成一条信号。 |
| [Hacker News](https://news.ycombinator.com) | 纯文字列表，按时间衰减排序。 | 极简列表也能让人每天打开。 |

### 趋势榜

结论：百分比旁边给绝对数，用持续性过滤一次性热点。

| 产品 | 它怎么做 | Atlas 借什么 |
|---|---|---|
| [Exploding Topics](https://explodingtopics.com) | 在搜索量起飞前找趋势，每个趋势可以「Track」。 | 可以「关注」一个主题，有变化再提醒。 |
| [Glimpse](https://meetglimpse.com) | 在 Google Trends 上补充绝对搜索量和增长预测。 | 百分比旁边要给绝对数（几个人）。 |
| [Google Trends](https://trends.google.com) | 搜索热度的相对值、地区和相关查询。 | 两条曲线叠在一起对比。 |
| [Trendshift](https://trendshift.io) | GitHub 仓库按持续热度排行，不只看一天。 | 用持续性过滤掉一天的热点。 |
| [Star History](https://star-history.com) | 仓库星数随时间的曲线，可以叠加对比。 | 走势图支持叠加对比。 |

### 告警分诊

结论：首页是收件箱：一次处理一条，判定完就离开。

| 产品 | 它怎么做 | Atlas 借什么 |
|---|---|---|
| [Linear 收件箱](https://linear.app) | 新问题先进分诊区，接受、拒绝或延后，全键盘操作。 | 信号收件箱：J/K 上下，数字键判定。 |
| [GitHub 通知](https://github.com/notifications) | 按原因分组（被提及、被指派），处理完即归档。 | 每条都写清「为什么报给你」。 |
| [Sentry Issues](https://sentry.io) | 每个问题有首次和最近出现时间、频率小图，可以解决或忽略。 | 列表行里放小折线和状态。 |
| [Datadog Watchdog](https://www.datadoghq.com) | 自动找出偏离基线的异常，并给出可能原因。 | 核心度量是「相对自己基线的偏离」。 |
| [Superhuman](https://superhuman.com) | 收件箱清零，每个动作都有快捷键。 | 处理完给一个明确的空状态。 |

### 图谱与笔记

结论：图谱降为辅助视图；反链保留在每个页面里。

| 产品 | 它怎么做 | Atlas 借什么 |
|---|---|---|
| [Obsidian](https://obsidian.md) | 本地 Markdown 笔记，双链、反链和关系图。 | 反链：每个研究者、主题页都列出谁提到它。 |
| [InfraNodus](https://infranodus.com) | 文本网络分析，找没连起来的「结构空洞」。 | 以后可做：两个主题之间没人在看的空白。 |
| [Kumu](https://kumu.io) | 关系图能聚焦到 N 度邻居，还能做演示。 | 图谱里选中一个人，只高亮其连线。 |
| [Heptabase](https://heptabase.com) | 在白板上摆卡片做研究。 | 反面：自由摆放对每天的判定帮助不大。 |
| [Tana](https://tana.inc) | 超级标签把笔记变成结构化数据。 | 信号类型就是标签，带固定字段。 |
| [Logseq](https://logseq.com) | 大纲式日记，按天组织。 | 按天回放，每天一页。 |

早一版（v0.2）的竞品调研见 [COMPETITORS.md](COMPETITORS.md)。
