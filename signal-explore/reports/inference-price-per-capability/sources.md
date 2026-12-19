# 来源台账

分三段：本轮打开过、未重开、打不开。

## 本轮打开过

| 日期 | 链接 | 用来证明什么 | 原文关键一句（逐字） |
|---|---|---|---|
| 2026-09-22 | https://epoch.ai/publications/the-plunging-price-of-thought | 13 倍这个数的出处、方法与它自己的限定 | "has fallen about 47% per quarter since 2023"；"we are comparing apples and oranges"；"real users do not switch models so often"；替代算法区间每季度 42.9%–58.0%，"should not be read as exact"；五个基准：AIME（OTIS Mock）、GPQA Diamond、FrontierMath 1–3 档、Chess Puzzles、Mystery Game Puzzles；开源权重无 API 者用租用硬件成本，"within 30% of API prices for five models that had both"；另自列 benchmaxxing、三年窗口短、未报标准误 |
| 2025-03-12 | https://epoch.ai/data-insights/llm-inference-price-trends | 倍数取决于成绩线：同一份材料内部差 100 倍 | "the price to achieve GPT-4's performance on a set of PhD-level science questions fell by 40x per year"；"The rate of decline varies dramatically depending on the performance milestone, ranging from 9x to 900x per year."；"The fastest price drops in that range have occurred in the past year, so it's less clear that those will persist." |
| 2025-11-28（2026-03-23 修订） | https://arxiv.org/abs/2511.23455 | 第二方自有分析、数值不同、并测到前沿运行开销上升 → 信号日 | 《The Price of Progress: Price Performance and the Future of AI》，Gundlach、Lynch、Mertens、Thompson；固定基准成绩下价格年降约 5–10 倍；算法效率年约 3 倍；**跑前沿模型的成本年升 3–18 倍**；价格与基准数据取自 Artificial Analysis 与 Epoch AI |
| 2026-03-30 | https://arxiv.org/html/2603.28576v1 | 自建价格集；名义口径；旗舰价拟合不出指数 | 《Tiered Super-Moore's Law》，Mingdeng Du（武汉大学）；名义 token 价自 GPT-3 每百万 60 美元（2020-06）降至某轻量模型 0.10 美元（2025-02），约 600 倍；价格数据为 2026-03-28 自 OpenRouter 取 318 个模型 + 七家厂商 62 条里程碑，Epoch 的 3,237 模型库只用于训练成本与元数据；旗舰价指数衰减拟合 **R² = 0.031**；推理溢价平均 31.5 倍，入场后约两个季度内由 83 倍降至约 0.5 倍 |
| 2026-10-01 | https://www.techspot.com/news/114055-cost-ai-performance-falling-fast-could-reshape-entire.html | 转述方带上了三条限定 → 共识腿不成立 | 标题「AI is getting cheaper faster than almost any technology in history」；写明主要指标是 GPQA Diamond 上 ≥81.25% 的模型；"there are reasons to be careful with those comparisons"；"price is not the only reason companies choose an AI provider"；并点名 benchmaxxing；另给出比 DNA 测序快约 4 倍、比锂电池快约 18 倍 |

## 未重开

- arXiv 2511.23455 的正文（本轮只读摘要页）：3–18 倍区间的上下端对应哪些模型未核。
- arXiv 2603.28576 的后二万字符（WebFetch 只读到前十万）。
- 各厂商官网的历史报价页：「已发布模型的官方报价通常不降」是从三份材料归纳的，未直接核到报价页。
- Artificial Analysis 自己的指标页。
- 把同一件事写成「一年 50 倍」的聚合站点正文（只看到标题，未核其分母）。

## 打不开

- Tom's Hardware 那篇（URL 过长，WebFetch 代理以 "url exceeds the maximum fetchable length" 拒绝），改用同期另一家主流科技媒体的转述判共识腿。
- 斯坦福 AI Index 2026 技术章节 PDF 可读但被截断，本轮读到的部分没有这个指标。
