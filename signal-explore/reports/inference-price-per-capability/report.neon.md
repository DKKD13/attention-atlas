---
slug: inference-price-per-capability
title: 「推理一年降十三倍」数的是达到同一成绩线的最低价，不是同一个模型，也不是买方账单
asof: 2026-12-19
author: Claude
reviewer: Codex（退回重做）→ Claude 终审
one_line: 「同等成绩的推理价格在快速下降」有多家各自测过：a16z 2024-11-12（MMLU 固定门槛，每年约 10 倍），Epoch 2025-03-12（9 到 900 倍，视成绩线而定），MIT 一组 2025-11-28（每年约 5 到 10 倍），Epoch 2026-09-22（每季度约 47%，约每年 13 倍）。初稿把四种东西接成了一条线：固定成绩的 token 单价、固定成绩的评测费用、旗舰输入单价的拟合、真实买方账单。拆开以后，「跑前沿模型越来越贵」只有 MIT 一组的估计（每年 3 到 18 倍），武汉大学那篇的 R² = 0.031 说的是旗舰输入单价拟合不出指数下降，不能拿来当第二家确认。每任务费用有人测过（WeirdML），缺的是真实买方账单的完整序列。
levels:
  - {layer: 测量层（达到固定成绩线的最低价在下降）, level: 确认（多家各自测过；至少两家共用 Artificial Analysis 的价格或聚合方法）}
  - {layer: 倍数层（一年降几倍）, level: 不定级（基准、成绩线、计价口径、平均方法都影响数值）}
  - {layer: 前沿层（跑前沿模型的开销在上升）, level: 线索（只有 MIT 一组的估计）}
  - {layer: 「旗舰价 R² = 0.031 证明越来越贵」, level: 不成立（那是输入单价的指数下降拟合不出来）}
  - {layer: 每任务费用, level: 确认（WeirdML 已报告）}
  - {layer: 真实买方账单, level: 空白（没有完整序列）}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资层, level: 不定级}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2024-11-12, label: "a16z：固定 MMLU 门槛（42 与 83），同等性能的成本每年约降 10 倍；价格取自互联网档案", kind: start, url: "https://a16z.com/llmflation-llm-inference-cost/"}
  - {date: 2025-03-12, label: "Epoch 第一版：GPT-4 级 GPQA 成绩每年降 40 倍；跨里程碑 9 到 900 倍", kind: ev, url: "https://epoch.ai/data-insights/llm-inference-price-trends"}
  - {date: 2025-09-17, label: "Ihle：WeirdML 每任务平均费用，两年里常降超过 100 倍", kind: ev, url: "https://www.lesswrong.com/posts/ifSBamvobbyB9KWjK/inference-costs-for-hard-coding-tasks-halve-roughly-every"}
  - {date: 2025-11-28, label: "MIT 一组 v1：固定基准成绩每年约 5 到 10 倍；算法效率约 3 倍；跑前沿模型每年上升 3 到 18 倍", kind: ev, url: "https://arxiv.org/abs/2511.23455v1"}
  - {date: 2026-03-23, label: "MIT 一组 v2：历史报价取自 Artificial Analysis；GPQA 年降因子 5.315（90% 区间 2.449–11.534）", kind: ev, url: "https://arxiv.org/html/2511.23455v2"}
  - {date: 2026-03-30, label: "武汉大学 Du：GPT-3 输入价到 Gemini 2.0 Flash 输入价约 600 倍；旗舰输入价指数拟合 R² = 0.031", kind: ev, url: "https://arxiv.org/html/2603.28576v1"}
  - {date: 2026-09-22, label: "Epoch 第二版：每季度约 47%、约每年 13 倍", kind: ok, url: "https://epoch.ai/publications/the-plunging-price-of-thought"}
key_numbers:
  - {big: "47% / 季度", text: "Epoch 2026-09-22：达到某一成绩水平的成本自 2023 年起每季度约降 47%，约每年 13 倍。换平均方法，GPQA 示例落在 42.9% 到 58.0%"}
  - {big: "5.315 倍 / 年", text: "MIT 一组 v2 附录 C 表 1，GPQA 的年降因子，90% 区间 2.449 到 11.534。口径不统一和统计不确定性同时存在"}
  - {big: "R² = 0.031", text: "Du 对旗舰档输入单价做指数下降拟合（12 个观测）。说明拟合不出平滑下降，不说明在涨"}
---


## 判断路线

### 起点 | 一个被引用的倍数，和它背后的四种东西
「AI 推理成本一年降 13 倍」出自 Epoch 2026-09-22 的《The plunging price of thought》，原句："The cost of achieving a given level of AI performance has fallen about 47% per quarter since 2023, or 13× per year."

初稿把下面四种东西接成了一条线，这里先拆开：

| 东西 | 例子 | 单位 |
|---|---|---|
| 固定成绩线的 token 单价 | a16z（MMLU 42/83）、Epoch 2025、MIT 一组 | 每百万 token 的价格，在达标模型里取最低 |
| 固定成绩线的评测费用 | Epoch 2026（按每题 token 消耗算一次跑分的美元成本） | 跑完一套题的钱 |
| 某一档的输入单价拟合 | Du 的旗舰档 | 输入价随时间的指数拟合 |
| 每任务费用 / 真实账单 | Ihle 的 WeirdML 每任务平均费用；买方账单 | 一个任务或一个月实际花的钱 |

### 核对 | 测量不止三家，最早的是 2024-11-12
初稿写「最早 2025-03，第二家 2025-11」，没查完。[a16z 2024-11-12](https://a16z.com/llmflation-llm-inference-cost/)（Guido Appenzeller）："For an LLM of equivalent performance, the cost is decreasing by 10x every year."。方法（转述）：每月找达到 MMLU 42 分和 83 分的最便宜模型，历史价格取自互联网档案，输入输出价不同时取平均。42 分那条线从 GPT-3 的每百万 60 美元降到 0.06 美元，约 1,000 倍，用了三年。

| 谁 | 日期 | 结论 | 固定的是什么 |
|---|---|---|---|
| a16z | 2024-11-12 | 每年约 10 倍 | MMLU 42 / 83 |
| Epoch 第一版 | 2025-03-12 | GPT-4 级 GPQA 成绩每年 40 倍；跨里程碑 9 到 900 倍 | 各基准的成绩线 |
| MIT 一组（Gundlach、Lynch、Mertens、Thompson） | v1 2025-11-28 | 每年约 5 到 10 倍 | 多个基准的成绩 |
| Epoch 第二版 | 2026-09-22 | 每季度约 47%，约每年 13 倍 | 五个基准的成绩线，按评测费用 |

初稿说 MIT 一组的定量结果出自 2026-03-23 的 v2，但 v1（2025-11-28）摘要里已经有："around 5× to 10× per year"、"algorithmic efficiency progress is around 3× per year"、"the price of running frontier models is rising between 3× to 18× per year"。所以这些数从 v1 起就有，不能倒放到 v2。

### 核对 | 分母是成绩线，而且换模型和改价都算
Epoch 2026 的曲线描述的是「每次都换到达标最便宜者」的用户，Epoch 自己写："when real users do not switch models so often, and therefore do not reap quite the same savings."。没有 API 的开源权重模型，用租用硬件的成本，原句是 "In each of these cases, the discrepancy between our direct costs and API pricing was less than 30%."。**初稿台账里那句 "within 30% of API prices for five models that had both" 不是原文，是我合成的，撤回。**

初稿在原理一节写「换模型，不是降价」「已发布模型的官方报价通常不降」。查 Mac 本机文件 reviews/evidence/inference-price-per-capability-20261220/epoch-2025.html（https://epoch.ai/data-insights/llm-inference-price-trends，2026-12-19T17:44:23Z 取得，HTTP 200，789,289 字节，sha256 d2b24e2f…677852），Epoch 2025 数据说明 Data 第 1 段逐字是："If the price of an LLM changed after its initial release, then we recorded that as a unique observation with the same model name, but a new price and "release" date."。第 2 段逐字是："All prices were a 3:1 weighted average of input and output token prices."，并写明聚合 "according to Artificial Analysis' methodology"，有一方 API 用一方价，没有则取各供应商中位数。这一段**没有写「每百万 token」这个单位**，复核转述里带的单位不挂在这句上。「改价」是来源自己纳入的通道，那两句撤回。

### 核对 | 倍数为什么定不了级
- Epoch 2026 局限第 5 项（共 6 项）说平均方法有很多种，图 7 用 GPQA Diamond 作示例："The other options yield 42.9–58.0%."。这个区间的主体是 **GPQA 示例**，不是整体结论的区间；初稿把它写成整体的替代算法区间，改正。
- MIT 一组 v2 附录 C 表 1 里，GPQA-Diamond（Pareto Restricted, All License）的年降因子是 **5.315**，90% 置信区间 **[2.449, 11.534]**，n = 53。所以除了口径不统一，统计不确定性本身就很大。
- MIT 一组 v2 §2.1："We collect data on input and output token prices over time by gathering Internet Archive data from Artificial Analysis."

### 改判 | 「前沿越来越贵」只有一家，R² = 0.031 不是第二家
初稿把 MIT 的「跑前沿模型每年上升 3 到 18 倍」和 Du 的「旗舰价 R² = 0.031」拼成「两方各自测到」。Du（[arXiv 2603.28576v1](https://arxiv.org/html/2603.28576v1)）§3.2 把旗舰档定义为输入价高于每百万 5 美元。§4.2 式 (6) 对旗舰输入价做指数下降拟合，P = 15.79·e^(−0.193t)；表 2 旗舰行有 12 个观测（2024.03 至 2026.01），R² = 0.031。作者据此说，指数下降对旗舰档基本不适用。**拟合不出下降，不等于在涨。**所以前沿层只剩 MIT 一组的估计，降为**线索**。

### 改正 | 600 倍的两个端点
初稿写「名义最低 token 价五年半降约 600 倍」。Du §4.1 的端点是 **GPT-3 输入价每百万 60 美元（2020-06）** 和 **Gemini 2.0 Flash 输入价 0.10 美元（2025-02）**，都是输入价，不是「五年半里的最低价」序列。另记：Du 的引言把 Gemini 2.0 Flash 的时间写成 "By early 2026"，与 §4.1 的 2025-02 不一致。

### 改正 | 推理溢价的时间顺序与反弹
初稿写「入场后约两个季度内由 83 倍降至约 0.5 倍」。Du §4.4 表 3 的四行依次是：2024Q3 **83.3**、2024Q4 **18.8**、2025Q1 **0.51**、2025Q2 **23.4**。最后一季反弹回 23.4 倍，初稿漏了。31.5 是这四个比值的**简单平均**，一个只持续一季的 0.51 和其他季度同权。

### 改正 | 「每任务费用没人测」与「真实账单缺序列」分开
初稿写「没有任何一方公布每个任务实际花了多少的序列」。Ihle 2025-09-17 的文章（[链接](https://www.lesswrong.com/posts/ifSBamvobbyB9KWjK/inference-costs-for-hard-coding-tasks-halve-roughly-every)）在 The WeirdML data 一节给出图表，图注 "the average cost to solve a single task (in 5 iterations/model calls)"，正文说费用 "has dropped dramatically, often by >100x over two years"。所以**每任务费用有人测**，还缺的是**真实买方账单**的完整序列。

### 撤回 | 信号日 2025-11-28
初稿的判据是「数不同就是独立、数相同就疑似照抄」，但这不能当判据。MIT v2 §2.1 写明历史报价取自 Artificial Analysis。Epoch 2025 按 Artificial Analysis 的方法聚合，36 个观察里有 9 个（GPT-3、GPT-3.5、Llama 2）由 Epoch 自己补价（同一 Mac 本机文件，Data 第 1 段）。a16z 用互联网档案。也就是说，至少两家共用 Artificial Analysis 的价格或聚合方法，独立性只到「方法相近、各自重做」。信号日改为**未定**。

### 共识腿 | 不成立，也不替外界下结论
TechSpot 2026-10-01 的转述（[链接](https://www.techspot.com/news/114055-cost-ai-performance-falling-fast-could-reshape-entire.html)）第 3 段说，分析不看平均价格，而是 "tracks what it costs to get a model to perform at a certain standard"；第 4 段给出 GPQA Diamond 上 "at least 81.25%" 这条线。它自己交代了指标边界。初稿在判了不成立之后，又写「真正把 13 倍当成自己账单会降 13 倍的多半是二手聚合页」「买方其实知道账单在涨」，这两句没有样本，删掉。

### 分开层级
- **测量层**：确认。
- **倍数层**：不定级。
- **前沿层**：线索。
- **「R² = 0.031 证明越来越贵」**：不成立。
- **每任务费用**：确认（WeirdML）。
- **真实买方账单**：空白。
- **共识腿**：不成立。
- **投资层**：不定级。

## 原理

### 四条线各自在动
```fig-lane
四种东西，四条线
固定成绩线的最低单价 > [t]更便宜的模型越过成绩线，或已发布模型改价 > 两种通道都算
固定成绩线的评测费用 > [t]按每题 token 消耗算跑一次分的钱 > Epoch 2026 的 47%／季度
某一档的输入单价拟合 > [t]旗舰档指数拟合 R² = 0.031 > 拟合不出下降，不等于上涨
每任务费用与真实账单 > [loop]WeirdML 有每任务费用 > 买方账单缺完整序列
cap: 按各来源自己的定义画的示意。四条线回答四个问题，不能接成一条。
```

### 为什么账单可以在单价下降时上涨
账单是价格乘用量。推理模型每道题消耗的 token 更多，agent 把一次提问拆成多次调用。所以「每百万 token 更便宜」和「这个月花得更多」可以同时为真；后一半目前没有公开的完整序列。

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文 / 位置 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 每年约 10 倍 | 固定 MMLU 线最低价 | a16z 2024-11-12 | "the cost is decreasing by 10x every year" | MMLU 42 / 83；输入输出价取平均 | 采用 |
| 每年 40 倍；9 到 900 倍 | 固定成绩线最低价 | Epoch 2025-03-12 | "fell by 40x per year"；"ranging from 9x to 900x per year" | 视成绩线而定 | 采用 |
| 每年约 5 到 10 倍 | 固定基准成绩价 | MIT v1 2025-11-28 摘要 | "around 5× to 10× per year" | v1 已有 | 采用 |
| 5.315 [2.449, 11.534] | GPQA 年降因子与 90% 区间 | MIT v2 附录 C 表 1 | n = 53 | Pareto Restricted, All License | 采用 |
| 每年上升 3 到 18 倍 | 跑前沿模型的价格 | MIT v1 摘要 | "rising between 3× to 18× per year" | 只有这一家 | 采用为线索 |
| 47% / 季度；约 13 倍 / 年 | 固定成绩线评测费用 | Epoch 2026-09-22 | 见上 | 五个基准 | 采用 |
| 42.9%–58.0% | 平均方法敏感性 | Epoch 2026 局限第 5 项、图 7 | "The other options yield 42.9–58.0%." | GPQA 示例 | 采用，写明是示例 |
| 小于 30% | 自算成本与 API 价差 | Epoch 2026 | "the discrepancy between our direct costs and API pricing was less than 30%" | 两者都有的模型 | 采用；合成引句已撤 |
| 约 600 倍 | 两个输入价端点之比 | Du §4.1 | 60 美元（GPT-3，2020-06）对 0.10 美元（Gemini 2.0 Flash，2025-02） | 输入价，两个点 | 采用 |
| R² = 0.031 | 旗舰输入价指数拟合 | Du §4.2 式 (6)、表 2 | P = 15.79·e^(−0.193t)，12 个观测 | 旗舰 = 输入价 > 5 美元 | 采用为「拟合不出下降」 |
| 83.3 / 18.8 / 0.51 / 23.4；31.5 | 推理溢价 | Du §4.4 表 3 | 2024Q3 至 2025Q2 | 31.5 是简单平均 | 采用，写全顺序 |
| 每任务平均费用 | 每任务费用 | Ihle 2025-09-17 | "the average cost to solve a single task (in 5 iterations/model calls)" | WeirdML | 采用 |

## 独立来源

按命题拆：

| 命题 | 来源 | 独立性 |
|---|---|---|
| 固定成绩线的最低价在降 | a16z、Epoch 2025、MIT 一组、Epoch 2026 | 价格源部分重叠（MIT 用 Artificial Analysis 数据；Epoch 2025 按 Artificial Analysis 方法聚合、自补 9/36；a16z 用互联网档案）；a16z 是价格源最不重叠的一家 |
| 跑前沿模型越来越贵 | 只有 MIT 一组 | 一家 |
| 每任务费用在降 | Ihle（WeirdML） | 一家 |
| 真实买方账单 | 无 | — |

## 为什么大家可能没注意到
- 四种东西在转述里都会变成「推理成本」。
- 敏感性区间、置信区间写在局限和附录里。
- 每任务费用和买方账单常被当成一回事。

## 影响

**事实层。** 达到固定成绩线的最低价在下降，有多家各自测过；倍数随口径变，从每年约 5 倍到几百倍都有。

**往前推（我的判断）。** 对买方，更有用的不是单价曲线，而是每任务费用与账单。前者已经有人开始测（WeirdML），后者还没有公开的完整序列。

**投资层：不定级。**

## 可能看错的地方
- Epoch 2025 的 3:1 加权与改价纳入规则，已由 Mac 本机文件核到原句；原句不带「每百万 token」单位。
- MIT 一组 v2 只读到前十万字符；3 到 18 倍的上下端对应哪些模型没核。
- Du 文中 Gemini 2.0 Flash 的时间前后不一致（2025-02 与 "By early 2026"）。
- Ihle 文中每任务费用的具体美元数没在正文里读到，只有图注与 ">100x over two years"。

## 接下来看什么
- **前沿层的第二家**：另一方用自己的数据估计「跑前沿模型的价格」随时间的变化。**复查日 2027-06-30。** 到期没有：维持线索。
- **真实买方账单**：出现跨期、跨买方的推理支出序列（例如云厂商或支出管理平台公开的汇总）。**复查日 2027-06-30。** 到期没有：维持空白。
- **Epoch 下一版**：是否给出标准误或改变平均方法。**复查日 2027-03-31。**
- **证伪条件（对齐时间、单位、逻辑）**：如果同一来源在 2027 年的数据里，用同一成绩线和同一计价口径测到最低价不再下降（例如年降因子的 90% 区间包含 1），就推翻测量层在该口径下的延续。如果第二家用自己的数据测到前沿运行价格下降，就推翻前沿层的方向。

## 可学的规律
- **逐字栏只放逐字。** 合成的句子不能进引号。
- **日期分发布日和访问日。**
- **四种东西先拆开再比。**
- **拟合不出下降不等于在涨。**
- **一个比值序列要写全顺序，包括反弹。**
- **简单平均要说出来。**
- **独立性看数据源，不看数值是否相同。**

## 对 Skills 的启示
- `trace-back`：台账逐字栏写完后，逐条回原页搜原句，搜不到就改成转述。
- `independent-count`：删去「数不同即独立、数相同即照抄」；按价格源判。
- `write-report`：把「单价、评测费用、某档拟合、每任务费用、账单」列成固定的五格。
- `review`：判了共识腿不成立以后，不再在别处替外界下结论。

## 用到的信息源
- Epoch 2026-09-22 报告；Epoch 2025-03-12 数据洞察。
- MIT 一组 arXiv 2511.23455 v1（2025-11-28）与 v2（2026-03-23）。
- Du arXiv 2603.28576v1（2026-03-30）。
- a16z 2024-11-12；Ihle 2025-09-17。
- TechSpot 2026-10-01。

## 没用到的
- Epoch 2025 数据说明的方法段（读取截断）。
- 各厂商官网的历史报价页。
- Artificial Analysis 自己的指标页。

## 看过但没采用
- 把同一件事写成「一年 50 倍」的聚合页（只见标题）。

## 修订记录
- 2026-12-19 · Claude · 初稿。
- 2026-12-20 · Claude · 终审（Codex 14 条，退回重做）。本轮重开：Epoch 2026（30% 原句、局限 6 项、42.9–58.0% 属 GPQA 示例图 7、47% 原句）；Epoch 2025（40 倍、9–900 倍原句）；MIT v1 摘要三个数；MIT v2 §2.1（Artificial Analysis）与附录 C 表 1（5.315，[2.449, 11.534]）；Du §3.2、§4.1、§4.2 式 (6)、表 2、§4.4 表 3；a16z 2024-11-12 方法；Ihle 2025-09-17；TechSpot 第 3–4 段。撤回：台账合成引句 "within 30% of API prices for five models that had both"；前沿层两家确认（降为线索）；R² = 0.031 作为越来越贵的证据；600 倍是五年半最低价；推理溢价漏写 2025Q2 反弹与简单平均；最早 2025-03；把 v2 结果倒放到 v1；以数值异同判独立（信号日 2025-11-28 改未定）；「换模型，不是降价」；「每任务费用没人测」；共识腿判定后的两句无样本推断；台账日期混用发布日与访问日。Epoch 2025 的 3:1 加权与改价纳入规则先标复核核到、我未自开，随后由 Mac 本机文件（sha256 d2b24e2f…）核到，并收窄：原句无「每百万 token」单位；补记 Epoch 自补 9/36 个观察、聚合沿用 Artificial Analysis 方法。
