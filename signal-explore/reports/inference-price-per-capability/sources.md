# 来源台账

分三段：本轮打开过、未重开、打不开。日期分两列：**发布日**是来源自己写的日期，**打开日**是我取到它的日期，两者不混用。逐字栏只放原文逐字；转述一律标「转述」。

## 本轮打开过

| 发布日 | 打开日 | 链接 | 用来证明什么 | 原文关键一句（逐字；转述另标） |
|---|---|---|---|---|
| 2026-09-22 | 2026-12-19 | https://epoch.ai/publications/the-plunging-price-of-thought | 13 倍的出处、方法与它自己的限定 | "The cost of achieving a given level of AI performance has fallen about 47% per quarter since 2023, or 13× per year."；"we are comparing apples and oranges"；"real users do not switch models so often"；开源权重无 API 者用租用硬件成本：**"In each of these cases, the discrepancy between our direct costs and API pricing was less than 30%."**；局限一节第 5 条，GPQA 图 7："The other options yield 42.9–58.0%."（转述：局限共列 6 条，含 benchmaxxing、窗口短、未报标准误） |
| 2025-03-12 | 2026-12-19 | https://epoch.ai/data-insights/llm-inference-price-trends | 倍数取决于成绩线 | "the price to achieve GPT-4's performance on a set of PhD-level science questions fell by 40x per year"；"The rate of decline varies dramatically depending on the performance milestone, ranging from 9x to 900x per year."；"The fastest price drops in that range have occurred in the past year, so it's less clear that those will persist." |
| 2025-03-12 | 2026-12-19（Mac） | Mac 本机文件 reviews/evidence/inference-price-per-capability-20261220/epoch-2025.html（https://epoch.ai/data-insights/llm-inference-price-trends，2026-12-19T17:44:23Z 取得，HTTP 200，789,289 字节，sha256 d2b24e2f…677852） | 改价纳入规则、计价加权、聚合方法、自补价格 | Data 第 1 段 "If the price of an LLM changed after its initial release, then we recorded that as a unique observation with the same model name, but a new price and "release" date."；"These prices made up 9 of the 36 unique observations shown in this data insight."；Data 第 2 段 "All prices were a 3:1 weighted average of input and output token prices."（原句无「每百万 token」单位） |
| 2024-11-12 | 2026-12-19 | https://a16z.com/llmflation-llm-inference-cost/ | 比 Epoch 更早的第一家固定门槛测量 | "For an LLM of equivalent performance, the cost is decreasing by 10x every year."（转述：作者 Guido Appenzeller；MMLU 42 与 83 两条线；历史价格取自互联网档案；输入输出价取平均） |
| 2025-09-17 | 2026-12-19 | https://www.lesswrong.com/posts/ifSBamvobbyB9KWjK/inference-costs-for-hard-coding-tasks-halve-roughly-every | 每任务费用已有人测 | 图注 "the average cost to solve a single task (in 5 iterations/model calls)"；正文 "often by >100x over two years"（作者 Ihle，WeirdML） |
| 2025-11-28（v1） | 2026-12-19 | https://arxiv.org/abs/2511.23455v1 | 第二组、前沿运行开销上升的唯一估计 | 转述（摘要）：固定基准成绩下价格每年约降 5–10 倍；算法效率每年约 3 倍；跑前沿模型的成本每年升 3–18 倍。作者 Gundlach、Lynch、Mertens、Thompson |
| 2026-03-23（v2） | 2026-12-19 | https://arxiv.org/html/2511.23455v2 | 价格来源与区间 | §2.1 "Internet Archive data from Artificial Analysis"；附录 C 表 1 GPQA 年降因子 5.315，90% 区间 [2.449, 11.534]，n = 53 |
| 2026-03-30 | 2026-12-19 | https://arxiv.org/html/2603.28576v1 | 名义口径端点；旗舰输入价拟合不出指数下降 | 转述：§4.1 端点 GPT-3 输入价每百万 $60（2020-06）到 Gemini 2.0 Flash $0.10（2025-02）；§4.2 式 (6) P = 15.79·e^(−0.193t)，R² = 0.031，12 个观测；§4.4 推理溢价 83.3 / 18.8 / 0.51 / 23.4，31.5 为简单平均。作者 Mingdeng Du |
| 2026-10-01 | 2026-12-19 | https://www.techspot.com/news/114055-cost-ai-performance-falling-fast-could-reshape-entire.html | 转述方带了限定 → 共识腿不成立 | "there are reasons to be careful with those comparisons"；"price is not the only reason companies choose an AI provider"（转述：第 3–4 段解释了指标是 GPQA Diamond ≥81.25% 的最便宜模型，并点名 benchmaxxing） |

## 终审撤回

- 初稿逐字栏里的 "within 30% of API prices for five models that had both" **不是原文**，是我合成的；原文见上表第一行粗体句，原文没有写「五个模型」。
- 初稿日期栏把发布日与访问日混在一列，已拆开。

## 未重开

- 各厂商官网的历史报价页。
- Artificial Analysis 自己的指标页。
- 写成「一年 50 倍」的聚合站点正文（只见标题）。

## 打不开

- Tom's Hardware 那篇（URL 过长被 WebFetch 拒绝），改用 TechSpot 判共识腿。
