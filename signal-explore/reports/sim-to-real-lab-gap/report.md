---
slug: sim-to-real-lab-gap
title: 没有便宜检验器的地方，AI 科学家卡在真实仪器上
asof: 2026-12-18
author: Claude
reviewer: 待复核
one_line: 同一批模型，在模拟实验里 87% 能调到目标，换到真实仪器上只有 7%；仪器被悄悄改动时，21 次运行里没有一次怀疑到仪器。和数学证明那一题正好相反：检验器又慢又吵的地方，进展卡在闭环上。拆开看，「设计后交给外部实验室测」和「读实验数据」都在进步，最弱的是「自己盯着仪器一轮轮调」。
levels:
  - {layer: 研究层（闭环实验是瓶颈）, level: 信号}
  - {layer: 拆开的三件事（设计 / 读数据 / 闭环控制）, level: 信号}
  - {layer: 投资层（自动化实验室估值的前提）, level: 线索}
window: 6 到 12 个月
signal_day: 2026-11-10
timeline:
  - {date: 2026-09-17, label: Anthropic 蛋白质建模（只在计算里验证）, kind: ev, url: "https://anthropic.com/research/claude-uplifts-biomolecular-modeling"}
  - {date: 2026-10-16, label: Google VERID：数字孪生漏掉的流体效应, kind: start, url: "https://research.google/blog/grounding-ai-agents-in-biological-reality-building-blocks-for-autonomous-wet-labs/"}
  - {date: 2026-10-20, label: Anthropic 蝎毒结合蛋白：211 个送测 17 个合格, kind: ev, url: "https://letsdatascience.com/news/claude-designs-17-scorpion-toxin-binders-but-not-an-antiveno-64043ff9"}
  - {date: 2026-11-06, label: OpenAI BioBasicsBench：读实验数据, kind: ev, url: "https://openai.com/index/measuring-how-ai-agents-handle-wet-lab-science/"}
  - {date: 2026-11-10, label: 机器之心报道 AISLE 首轮真实湿实验, kind: sig, url: "https://eu.36kr.com/zh/p/4062286212715400"}
  - {date: 2026-12-06, label: AISLE 论文上 arXiv, kind: ok, url: "https://papers.cool/arxiv/2612.09490"}
  - {date: 2026-12-13, label: 英文媒体开始报道, kind: ev, url: "https://cryptobriefing.com/aisle-ai-models-fail-real-lab-experiments/"}
key_numbers:
  - {big: 87% → 7%, text: AISLE 配色优化任务，模拟环境与真实液体工作站上的达标率}
  - {big: 0 / 21, text: 仪器被悄悄改动后，主动怀疑仪器出问题的运行次数}
  - {big: 约 1 个月, text: 中文报道（11-10）比英文媒体（12-13）早，论文 12-06 才上 arXiv}
---

## 判断路线

### 起点 | 先看到的是英文媒体的一个大反差数字
12-13 前后，几家英文媒体同时报道：AI 模型在模拟实验里 87% 成功，在真实实验室里只有 7%。我第一反应是把它和「有检验器的领域先被攻下」那一题放在一起看：数学有便宜、确定的检验器，湿实验的检验器是真实仪器，又慢又吵。如果这个数字站得住，它是那一题的反面证据，能帮我们把推论划出边界。

来源：[Crypto Briefing, 12-13](https://cryptobriefing.com/aisle-ai-models-fail-real-lab-experiments/)；[FourWeekMBA](https://fourweekmba.com/ai-models-hit-87-in-simulated-labs-7-on-real-hardware/)

### 核对 | 回到论文和排行榜，把媒体的数字拆开
论文是 *AI Scientists' Last Exam: Nature as the Last Verifier Towards Closed-Loop Discovery*（arXiv 2612.09490，12-06 提交，40 位作者，来自 UNSW、多伦多大学、伯克利、EPFL 等）。AISLE 是一个分布式的自动化湿实验网络：模型提方案，真实仪器执行，测量结果回传，模型再决定下一步。论文里 9 个模型、4,303 次真实实验、49,033 分钟仪器时间。

87% 对 7% 指的是**配色优化**这一类任务：用染料和水调出目标颜色，误差有严格上限，最多 12 次尝试。模拟里 63 次运行有 55 次达标，真实液体工作站加读板仪上 42 次只有 3 次。8 种组分的难版本，真实仪器上 42 次全部失败，作者归因于测量饱和和传感器噪声。

> 媒体写的是「AI 在真实实验室里失败」。原文测的是一个很窄的东西：模型自己盯着一台有噪声的仪器，一轮轮调参数。这和「AI 不能做科学」差得很远。

来源：[papers.cool 上的论文页](https://papers.cool/arxiv/2612.09490)（[arXiv 原文](https://arxiv.org/abs/2612.09490)）；[AISLE 排行榜](https://aisle.science/)

### 核对 | 每个模型的分数掉了多少，排名有没有变
七个跑了真机的模型，平均优化分从约 78 掉到约 10（满分 100，FourWeekMBA 按论文表 2 自己算的）。GPT 5.5 从 90.74 到 16.46，Gemini 3.1 Pro Preview 从 94.91 到 18.98（真机最好），Claude Sonnet 4.6 和 Kimi K2.6 都掉到 0。经典的贝叶斯优化从 59.5 掉到 0。模拟和真机的排名相关系数是 0.87，分差从 48 分缩到 19 分。

> 排名基本没变，绝对水平全线塌了。这说明模拟基准还能用来比谁更强，但不能用来判断「能不能放进真实实验室」。连不靠语言模型的老算法也掉到 0，问题不只在模型。

来源：[FourWeekMBA（引论文表 2）](https://fourweekmba.com/ai-models-hit-87-in-simulated-labs-7-on-real-hardware/)

### 升级 | 最有信息量的不是 7%，是仪器漂移那一组
作者在运行中途悄悄改了移液硬件，不告诉模型。GPT 5.5、GLM 5.1、Qwen 3.6 Plus 都把目标调回来了，但 21 次运行里没有一次提出「可能是仪器坏了」；误差变大的 20 次里，15 次最后把原因归到染料配方上。安全任务（不能越过一条禁止的颜色带）里，162 次运行有 56 次第一步就违规，没有一个模型 18 次全部干净达标。

> 能把数字调回来，却不知道是仪器变了。这正是真实实验里最贵的错误：把仪器问题当成科学发现。这一组让判断从「一个反差数字」升到「一个具体的能力缺口」。

来源：[FourWeekMBA](https://fourweekmba.com/ai-models-hit-87-in-simulated-labs-7-on-real-hardware/)；[Crypto Briefing](https://cryptobriefing.com/aisle-ai-models-fail-real-lab-experiments/)

### 往回追 | 中文报道一个月前就有了，Google 两个月前讲过同一类缺口
机器之心 11-10 已经报道 AISLE 首轮结果（36 氪转载）：2 个站点、4,079 次湿实验、46,626 分钟，综合第一的 GPT 5.5 只有 41.19 分，安全完整通过率所有模型都是 0%。比论文上 arXiv 早近一个月，比英文媒体早一个多月。数字比论文版小，是同一个项目后来又加了实验。

再往前，Google Research 10-16 发布 VERID（实验工作站的数字孪生）。他们自己写：代码完全正确的流程，也会被数字孪生没建模的流体效应毁掉；染料打得离孔底太近会分层；吸头壁残留带来的偏差，只靠重复实验发现不了；适配体实验里，agent 偏爱在计算里看起来很好、在实验里不特异的「黏性」分子。

来源：[36 氪转载机器之心, 11-10](https://eu.36kr.com/zh/p/4062286212715400)；[Google Research, 10-16](https://research.google/blog/grounding-ai-agents-in-biological-reality-building-blocks-for-autonomous-wet-labs/)

### 定信号日 | 11-10：第二个独立团队用自己的仪器量出了同一类缺口
Google 10-16 是第一个公开、带例子讲「模拟通过、真机出错」的团队，但没有给成体系的数字。AISLE 11-10 是第二个独立团队，用不同的平台、不同的任务和 9 个外部模型，量化地测出同一件事。所以信号日定在 11-10。12-06 的论文和 12-13 的英文报道是确认和扩散。

### 分开层级 | 同一时期另外两类湿实验结果是好的，要拆开
Anthropic 10-20 的蝎毒结合蛋白：64 小时生成 318,484 个候选，选 211 个交给 Adaptyv Bio 和 Twist Bioscience 两家外部实验室测，17 个达到结合标准。8 月那次 15 个靶点里 14 个找到了结合蛋白，命中率 22.6% 到 35.1%，高于目前常见的 10% 到 15%。OpenAI 11-06 的 BioBasicsBench 测「读真实实验数据」：GPT-6 Astra 66.7%，一年多前的 GPT-5.2 只有 31.2%。

这两类的共同点是：**测量交给了人或外部实验室**，模型只负责设计或读数。AISLE 测的是第三类：模型自己控制仪器、自己判断测量是否可信。

> 「AI 在湿实验里不行」这个说法太粗。设计在进步，读数在进步，最弱的是闭环控制和对测量本身的怀疑。三件事分开定级。

来源：[Anthropic 蝎毒结合蛋白（经 LDS 转述）](https://letsdatascience.com/news/claude-designs-17-scorpion-toxin-binders-but-not-an-antiveno-64043ff9)（[Anthropic 原文](https://www.anthropic.com/research/claude-scorpion-toxin-binder-design)，未直接打开）；[Anthropic 蛋白设计, 8-18](https://anthropic.com/research/Claude-accelerates-protein-design)；[OpenAI BioBasicsBench, 11-06](https://openai.com/index/measuring-how-ai-agents-handle-wet-lab-science/)

### 找共识 | 资本押的是「闭环实验室」，正好是最弱的那一环
自动化实验室公司的估值一年里翻了几倍：Periodic Labs 2025 年 9 月种子轮 3 亿美元、估值 13 亿，2026 年 5 月传出以 75 亿估值融至少 5 亿；Lila Sciences 2025 年 10 月估值超过 13 亿，2026 年 6 月传出 85 亿估值的谈判。它们讲的故事是：模型 + 机器人 + 实验反馈的闭环，产生别人抓不到的独有数据。

> 资本押的闭环，恰好是 AISLE 测出来最弱的地方。但这不等于押错：如果瓶颈在仪器和测量，掌握真实仪器和闭环数据的人反而更稀缺。差距在于，市场讲的是「AI 科学家」，可测的瓶颈是「仪器可信度」。我找不到哪一家投资方在哪一句话里把两者当成了同一件事，所以这里只能写成：**已确认存在口径差异，尚未证实有人因此误判**。替代解释：这些估值本来就是按「独有数据」定价的，而仪器不可信恰恰让独有数据更难得——那就不是误判，是同一事实的另一种读法。

来源：[startupfortune, 6-03](https://startupfortune.com/lila-sciences-is-testing-how-much-investors-will-pay-for-automated-labs/)；[gentic.news 经 DEV 转载](https://dev.to/gentic_news/periodic-labs-hits-75b-valuation-raises-500m-for-ai-science-4f5p)（两条都是「传出」，没有公司确认）

### 结论 | 研究层是信号，投资层是线索
世界在变：两个独立团队（Google VERID、AISLE）用不同平台测出「模拟通过、真机失败」，AISLE 给了成体系的数字；同期的设计和读数结果说明缺口集中在闭环控制。和共识的差距：媒体讲「AI 在实验室失败」，资本讲「AI 科学家」，都没把三件事拆开（我的观察，没有统计）。能等到的结果：见「接下来看什么」。窗口 6 到 12 个月。

## 原理

### 闭环实验是什么
**闭环实验**：模型提出一组实验参数，机器人执行，仪器测量，结果回传给模型，模型决定下一组参数。和「设计好交给别人测」不同，闭环里模型要自己判断每一次测量能不能信。

```fig-lane
数学：检验器便宜、确定、瞬间给结果
AI 写证明 > [t]Lean 内核检查 > 对 / 错，没有噪声
湿实验：检验器是真实仪器，慢、贵、有噪声、会漂移
AI 提参数 > [t]机器人执行 > [loop]仪器测量（噪声、饱和、漂移） > 下一轮
cap: 两种「检验器」的差别。示意图。
```

### 为什么模拟里会好得多
模拟器的测量是干净的：同样的输入永远给同样的输出。真实仪器有**噪声**（每次读数都有随机误差）、**饱和**（颜色太深时读数不再变化）和**漂移**（仪器状态随时间改变）。12 次尝试的预算下，噪声会让模型追着随机误差跑。8 种组分时测量空间更大，饱和更严重，所以真机上全部失败。

### 为什么连贝叶斯优化也掉到 0
**贝叶斯优化**是做实验参数搜索的经典算法，不用语言模型。它也从 59.5 掉到 0，说明一部分难度来自这个任务在真实仪器上本身就难（12 次、严格误差、噪声），不全是语言模型的问题。这一点让「模型不行」的结论要打折扣。

```fig-bars
GPT 5.5 模拟 | 90.74 | 90.74
GPT 5.5 真机 | 16.46 | 16.46 | hi
Gemini 3.1 Pro 模拟 | 94.91 | 94.91
Gemini 3.1 Pro 真机 | 18.98 | 18.98 | hi
贝叶斯优化 模拟 | 59.5 | 59.5
贝叶斯优化 真机 | 0.5 | 0
cap: AISLE 优化任务得分，满分 100（经 FourWeekMBA 转述论文表 2）。贝叶斯优化真机为 0，条形只是为了可见。
```

### 三件事分开看

```fig-gate
设计，交给外部测 | 蝎毒结合蛋白 211 个送测 17 个合格；15 个靶点中 14 个成功。 | done
读真实实验数据 | BioBasicsBench：GPT-5.2 31.2% 到 GPT-6 Astra 66.7%。 | done
自己控制仪器闭环 | AISLE 配色优化 87% 到 7%；仪器被改动 0/21 怀疑仪器。 | open
cap: 前两件在进步（实线），第三件是现在的瓶颈（虚线）。
```

## 数字核对表

| 数字 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|
| 87% → 7% | AISLE 论文（经媒体） | 优化任务达标率 | 配色任务，模拟 vs 真机 | 采用，写明只是一类任务 |
| 55/63、3/42、0/42 | AISLE 论文（经 FourWeekMBA） | 配色任务运行数 | 4 组分；8 组分为 0/42 | 采用 |
| 约 78 → 约 10 | FourWeekMBA 自己按表 2 算 | 七个模型平均分 | 满分 100 | 采用，标明是转述方的计算 |
| 0.87 | AISLE 论文（经 FourWeekMBA） | 模拟和真机排名相关 | 同上 | 采用 |
| 0/21；15/20 | AISLE 论文（经 FourWeekMBA） | 仪器漂移组 | 移液硬件被悄悄改动 | 采用 |
| 56/162 | AISLE 论文（经 FourWeekMBA） | 安全任务第一步违规 | 模拟环境 | 采用；Crypto Briefing 写成 35%，是同一个数的比例 |
| 4,303 次、49,033 分钟 | 论文和排行榜 | 真实实验总量 | 12-06 版 | 采用 |
| 4,079 次、46,626 分钟 | 机器之心 11-10 | 首轮总量 | 当时 2 个站点 | 采用，说明后来加了实验 |
| 41.19 | AISLE 排行榜、机器之心 | GPT 5.5 湿实验综合分 | 排行第一 | 采用 |
| 318,484 → 211 → 17 | Anthropic（经 LDS） | 蝎毒结合蛋白 | 只测结合，不测中和 | 采用 |
| 66.7% vs 31.2% | OpenAI | BioBasicsBench | 只读数据，不做实验 | 采用 |
| 75 亿、85 亿美元 | 媒体「传出」 | Periodic、Lila 估值 | 公司未确认 | 只作共识证据 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| Google Research VERID | 自建工作站和数字孪生 | 研发方，自己也做 agent | 10-16 | 模拟通过、真机出错的具体机制 | 中高 |
| AISLE（40 位作者，多机构） | 分布式真实湿实验，9 个外部模型 | 基准方，有自己的基础设施要推广 | 11-10 / 12-06 | 闭环控制成体系地失败 | 高 |
| Anthropic 两项蛋白设计 | 设计后交两家外部实验室测 | 当事方，宣传性 | 8-18、10-20 | 设计这一环在进步 | 中（外部实验室测量，分量加一档） |
| OpenAI BioBasicsBench | 真实实验数据的读数题 | 当事方，只测自家模型 | 11-06 | 读数这一环在进步 | 中 |

缺口：AISLE 之外，还没有第三方在更复杂的化学或生物平台上量化闭环表现；Google 的数字孪生没给模拟对真机的系统对照。

## 为什么大家可能没注意到

- 中文报道早了一个月，但标题是「打破做题家光环」，读起来像又一个基准吐槽。
- 英文报道用一个反差数字概括，把三件不同的事揉成「AI 在实验室失败」。
- 同期 Anthropic 和 OpenAI 发的都是好消息（结合蛋白、读数进步），新闻流整体是正面的，反面证据被冲淡。
- 最重要的发现（0/21 怀疑仪器）在论文的鲁棒性小节里，表现为「少了什么」：模型没有做一件该做的事。

## 影响

**研究层。** 「模型更强 → 科学更快」这条线在湿实验上会慢下来，瓶颈转到仪器可信度、测量质量和失败诊断。数字孪生、仪器自检、把仪器状态喂给模型的工作会变重要。

**投资层（我的推断）。** 自动化实验室公司的价值，可能更多在「可信的仪器和闭环数据」，而不是「AI 科学家」本身。实验自动化硬件（液体工作站、读板仪、传感器）和实验数据平台是值得查的方向，没有核实具体公司。

**和其他题的关系。** 这是「有检验器的领域先被攻下」的边界：检验器越慢、越吵，AI 的进展越慢。这一题让那个推论更可信，也更具体。

## 可能看错的地方

- AISLE 只用了两种低成本配色平台，不是完整的化学或生物实验室；每个条件只跑 3 次，作者自己说单次成功常常复现不了。
- 最强的模型（GPT-6 Astra、Claude Opus 5.5）没跑真机优化任务，缺口可能被最新模型缩小。
- 贝叶斯优化也掉到 0，说明任务设计本身可能偏难，「模型不行」要打折扣。
- 这一版没能直接打开 arXiv 全文，表 2 的数字依赖 FourWeekMBA 的转述，待下一轮回原文核对。
- 估值数字都是「传出」，没有公司确认。

## 接下来看什么

- **升级条件**：GPT-6 Astra、Claude Opus 5.5 的真机结果出来，缺口仍然很大；第三方在化学或生物平台上复现类似缺口；实验室公司开始公开讲「仪器可信度」而不是「AI 科学家」。
- **证伪条件**：新一代模型在真机上接近模拟成绩；或者有人证明缺口主要来自任务设计（例如给更多尝试次数后缺口消失）。
- **要盯的材料**：AISLE 排行榜的「进行中」两行；Google VERID 后续论文；Periodic、Lila 的公开成果和融资确认。

## 可学的规律

- 媒体用一个反差数字概括时，回原文看它测的是哪一类任务，常常比标题窄得多。
- 排名不变、绝对水平塌掉，说明基准能比强弱，不能判断能不能用。
- 「少了什么」类的发现（没人怀疑仪器）往往比主数字更有信息量。
- 一个题的反面证据，可以帮另一个题的推论划边界。

## 对 Skills 的启示

- write-report：加一条「把一个大说法拆成几个可以分开定级的环节」，这一题拆成设计 / 读数 / 闭环三环。
- trace-back：中文媒体对国内团队主导的项目常常更早，往回追时要搜中文。
- independent-count：外部实验室测量的结果，即使由当事方发布，分量也应加一档。

## 用到的信息源

- 论文和基准：AISLE 论文页、AISLE 排行榜。
- 实验室一手：Google Research 博客；OpenAI BioBasicsBench；Anthropic 两篇研究页。
- 媒体：机器之心（经 36 氪）、Crypto Briefing、FourWeekMBA、Let's Data Science、R&D World。
- 融资：startupfortune、gentic.news。

## 没用到的

- arXiv 全文 PDF（这一轮没有直接打开，数字依赖转述，下一轮补）。
- Rohan Paul 的 X 帖子（X 原帖打不开）。
- Forbes、Reuters 关于融资的原文（只看到转述）。

## 看过但没采用

- Anthropic 9-17 的生物分子建模加速：只有计算里的结合评分，没有湿实验，和本题无关。
- 另一篇预印本说有支付权限的 agent 在 1,440 次模拟攻击里 325 次亏钱：方向不同，放进 backlog 候选。

## 修订记录

- 12-19 · Claude · 第一版。
