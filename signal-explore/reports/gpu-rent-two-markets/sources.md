# 来源台账（gpu-rent-two-markets）

分三段：本轮（终审轮）打开过、未重开、打不开。每行给日期、链接、用来证明什么、原文关键一句。

## 本轮打开过

| 日期 | 链接 | 用来证明什么 | 原文关键一句（逐字） |
|---|---|---|---|
| 2026-12-18 读取 | https://www.silicondata.com/products/silicon-index/h100 | 同页三处数字对不上 | 页首 "As of Dec 18, 2026" · "3.19" · "USD / GPU-hour" · "2.6% (7D)"；常见问题第一问 "The current H100 rental price is $2.53 per GPU-hour, based on the Silicon Data H100 Rental Price Index"；历史表 "Dec 11, 2026" 一行为 "3.18"、"Dec 18, 2026" 一行为 "3.19"（**两端点 +0.31% 是我算的，分母 3.18**） |
| 本轮读取 | https://www.silicondata.com/products/silicon-index/methodology | 它不是纯现货指数；样本规模 | 标准化表 "Rental type" 一行为 "On-Demand, Reserved, Spot (Interruptible)."；"Each day the index processes over 10,000 GPU rental records collected across 40+ independent, market-relevant cloud providers."；标准化一节引言 "Simply aggregating observed prices would cause index fluctuations driven by the daily mix of configurations." |
| 公告页标 2026-12-01，鉴证截至 2026-09-30 | https://www.silicondata.com/blog/iosco-compliance-compute-benchmarks | 第三方检视的范围与时点 | 检视对象为 H100 与 B200 两个指数的 "control design"，对照 IOSCO "Principles for Financial Benchmarks"，"as of September 30, 2026"，依 "AICPA attestation standards (AT-C 205)"，执行方只写 "a top-5 US accounting firm"；页面未给意见原文，链接标题写 "Complete Third-Party IOSCO Examination with Clean Opinion"。**复核转述的 "suitability of the design" 不在该页上。** |
| 2026-12-18 读取 | https://data.ornn.com/markets/h100-sxm | 撤回「只有一个公开日频指数」 | 页名 "H100 Price · Rental Price Index (OCPI-H100)"，引用块全名 "OCPI-H100 — NVIDIA H100 SXM Price Index"；逐日结算值 12-18 为 2.52、12-17 为 2.52、12-16 为 2.64、12-15 为 2.73、12-14 为 2.71（共三十天）；Questions 第二问称近三个月逐日值 "served free as JSON by the Ornn Data API with no key required"，完整历史需付费计划 |
| 方法页取到的是 2026-10-26 存档版本 | https://data.ornn.com/methodology | OCPI 只测按需，所以单一序列检验不了全市场 | "OCPI measures on-demand rentals only."；取值为执行成交价在滚动一小时窗口内的 "volume-weighted winsorized mean"；"Provider identities are not disclosed publicly."；页面未给供应商数量 |
| 2026-12-04（帖子时间 11:05 AM ET） | https://www.advanceintelligence.ai/story/2026-12-04-08 | 10% 是发布方自己的公开原话，11 月是观察月份 | 署名 SemiAnalysis（@SemiAnalysis_）在 X；逐字 "GPU rental contract prices for B300s and GB300s eased 10% MoM in November."；该页另转述其称需求 "remains strong" |
| 2026-12-05（帖子时间 10:34 AM ET） | https://www.advanceintelligence.ai/story/2026-12-05-03 | 大买家的原话只有规模与网络质量两条 | "SpaceX is seeing GPU rental prices increase significantly for large blocks of GPUs with high-quality networking."；"Prices are decreasing for small blocks of GPUs below ~5000 and where network speed is not very important."；**原帖没有提租期或合约期限**，五年合约那一节是该页自己的背景 |
| 2026-12-05 | https://explainx.ai/blog/gpu-rental-prices-large-clusters-musk-the-information-claimed-vs-verified-december-2026 | 共识腿不成立：它逐条标了「引用／已核」 | "Rental rates for Nvidia chips dropped 20% or more in recent weeks in some segments."，来源标为付费媒体经 X 转述、作者未开全文，表中列为 "Attributed"；10% 那条同样列为 "Attributed"；该页对大买家的话是**转述不是逐字**（"under about 5,000 GPUs where network speed is not very important" 是它自己的措辞） |

## 未重开

- 首版用过的两个链接（explainx 与 Silicon Data 的 H100 页）本轮都重开了，结果见上表。首版写「只看到转述」的两条，本轮一条（10%）找到了发布方自己的公开原话，另一条（20%）仍只到转述。

## 打不开

- x.com 的两位当事人原帖，以及 publish.x.com 的 oembed 接口（本会话网络策略拒绝：connect_rejected 403 / robots_disallowed）。两句逐字因此取自两处互不相干的转述，且两处给出完全一致的句子与同一个帖子编号。
- 那家付费媒体的 20% 原文（付费墙）。
- 二手卡挂牌平台页面（本轮未找到可打开的挂牌页）。
