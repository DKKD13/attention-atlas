---
slug: hbm-stacks-per-package
title: HBM 官方规格扩容，24 堆栈未确认
asof: 2026-12-19
author: Kimi
reviewer: Codex（已复核，Claude 按意见修订）
one_line: AMD 与 NVIDIA 的公开产品资料确认，官方规格中的单颗 AI 加速器 HBM 容量或带宽仍在提高。TSMC 的 2029 年 24 堆栈是媒体核录的最大支持配置，不是平均出货配置；原始路线图未拿到，所以 24 堆栈和需求外推都只算线索。共识那条腿经复核判定不成立：只确认存在口径差异，没有找到有人因此误判的原文。
levels:
  - {layer: 技术与产品层（官方容量和带宽规格）, level: 确认}
  - {layer: 24 堆栈路线图, level: 线索}
  - {layer: 共识差距这条腿, level: 线索}
  - {layer: 投资层, level: 线索}
window: 12 到 36 个月
signal_day: 未定
timeline:
  - {date: 2024-08-08, label: TrendForce 已把单芯片扩容写成产业判断, kind: ev, url: "https://www.trendforce.com/presscenter/news/20240808-12248.html"}
  - {date: 2025-06-12, label: AMD 公布 MI400 的 432GB HBM4 方向, kind: start, url: "https://www.amd.com/en/blogs/2025/amd-instinct-mi350-series-and-beyond-accelerating-the-future-of-ai-and-hpc.html"}
  - {date: 2026-04-27, label: "Tom's Hardware 报道 TSMC 的 24 堆栈路线图（媒体报道日）", kind: ev, url: "https://www.tomshardware.com/tech-industry/semiconductors/tsmcs-details-next-gen-cowos-roadmap-over-14-reticle-packages-and-48x-leap-in-compute-power-expected-by-2029-massive-size-enables-24-hbm5e-stacks-and-additional-memory-bandwidth-jump"}
  - {date: 2026-07-21, label: NVIDIA 发布 Rubin 架构文, kind: ev, url: "https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/"}
  - {date: 2026-07-23, label: "AMD MI455X 产品发布（规格页列 12 个堆栈）", kind: ok, url: "https://www.amd.com/en/products/accelerators/instinct/mi400/mi455x.html"}
  - {date: 2026-08-04, label: TrendForce 称 NVIDIA 在评估降低 Rubin Ultra 的 HBM 配置, kind: ev, url: "https://www.trendforce.com/presscenter/news/20260804-13166.html"}
  - {date: 2026-09-18, label: TrendForce 调查指向更大封装和 CoWoS-L, kind: ev, url: "https://www.trendforce.com/presscenter/news/20260918-13241.html"}
  - {date: 2026-09-29, label: TrendForce 称 8 层 HBM 成为降配优先选项, kind: ev, url: "https://www.trendforce.com/presscenter/news/20260929-13255.html"}
  - {date: 2026-12-02, label: MT 把封装路线图与 TSV 产能预测连在一起, kind: ev, url: "https://www.mt.co.kr/industry/2026/12/02/2026120113161977649"}
key_numbers:
  - {big: 12 → 24, text: TSMC 路线图的每封装最大 HBM 堆栈数，2026 到 2029，媒体核录}
  - {big: 12 堆栈, text: AMD MI455X 现行官方规格页列出的 HBM 数量}
  - {big: 288 → 432GB, text: AMD 从 MI350 到 MI400 的单 GPU 容量，2025 年发布口径}
  - {big: 38 → 54 万片/月, text: 三星与 SK 海力士合计 TSV 产能预测，只有 MT 转述，不作核心证据}
---

## 判断路线

### 起点 | 先看到 MT 的「24 个 HBM」和 TSV 产能增幅
我第一眼看到的是 backlog 里的 MT 12-02 报道。标题和导语把两件事放在一起：AI 封装最多可搭载的 HBM 数量增加，三星与 SK 海力士的 HBM 用 TSV 产能增加。我最初想知道，这是否能反驳「每个 token 所需 HBM 减少，所以 HBM 总需求下降」的简单讲法。

来源：[MT，2026-12-02](https://www.mt.co.kr/industry/2026/12/02/2026120113161977649)

### 修正 | 「叠数」有两个方向，24 不是单个堆栈的 DRAM 层数
读完原文后，我改正了 backlog 里容易误读的「叠数」。MT 写的是每个 AI 半导体**封装**搭载的 HBM **堆栈个数**，2026 年最多 12 个，2028 年最多 20 个，2029 年最多 24 个。它不是单个 HBM 堆栈里的 DRAM 层数。

同篇报道末尾还说，GPU 与 ASIC 厂商正在评估把单个堆栈从 12 层减到 8 层。增加每封装的堆栈个数，和减少每堆栈的 DRAM 层数，是两条不同的轴，可以同时发生。

TSV 数字也需要降级。38 万片/月到 54 万片/月、增幅 42%，是 TrendForce 对 2026 年底到 2027 年底的产能预测，经 MT 转述。它不是公司已经花出去的 42%，也不是实际产量。

来源：[MT，2026-12-02](https://www.mt.co.kr/industry/2026/12/02/2026120113161977649)

### 往回追 | 12 月不是起点，TSMC 路线图至少在 4 月已有公开核录
我先找到 Tom's Hardware 12-14 对 TSMC 欧洲 OIP 研讨会的报道，再在同站找到 4-27 对北美技术研讨会的报道。后者已经写到，2029 年超过 14 个光罩倍数的 CoWoS 封装，最多搭载 24 个 HBM5E 堆栈。这里的光罩倍数表示中介层相当于多少倍单次光刻曝光面积，不是 HBM 层数。

4-27 报道还写了两个更接近现实的点。TSMC 称 5.5 倍光罩的 CoWoS 已量产，最多支持 12 个 HBM3E 或 HBM4 堆栈，良率超过 98%。2027 年路线图仍写 12 个堆栈，2028 年才到 20 个。

> 24 是 2029 年的最大支持配置。它证明封装平台在为更多 HBM 做准备，不证明客户会买满 24 个，也不证明平均出货配置会翻倍。

我没有把这条媒体核录当作已核的一手原件。两篇 Tom's Hardware 页面标示「MEMBER EXCLUSIVE」：抽取工具返回了部分正文，但读者不登录未必能完整复走，所以 98%、34 倍等数字只作非核心旁证。原始幻灯片没有拿到。

复核轮找到了 TSMC 2026 技术研讨会的官方新闻稿 PDF。据复核人记录，第 2 页写着：5.5 倍光罩 CoWoS 正在生产，14 倍光罩、20 个 HBM 的版本计划 2028 年生产，2029 年再扩到超过 14 倍光罩。同页还说，2028 年可整合约 10 颗大计算裸片。这份稿件能确认「2028 年 20 个」是公司自己的说法，但不能确认 24 个、98% 良率或 34 倍带宽。写作方本机打开这个 PDF 时遇到了 Cloudflare 验证页，没有绕过，所以这段转引自复核人的阅读，未经写作方重核。24 堆栈继续只算线索。

来源：[TSMC 2026 技术研讨会新闻稿 PDF](https://pr.tsmc.com/system/files/newspdf/attachment/49337b40ff139d51d533076cf7a945b30e107e07/2026%20Tech%20Symposium%20%28E%29_Final_wmn.pdf)；[Tom's Hardware，2026-12-14](https://www.tomshardware.com/tech-industry/artificial-intelligence/tsmc-targets-830x-ai-memory-bandwidth-leap-by-2029-with-3d-stacked-sram-cowos-roadmap-scales-to-24-hbm5e-stacks-on-massive-interposers-over-12-000-mm2)；[Tom's Hardware，2026-04-27](https://www.tomshardware.com/tech-industry/semiconductors/tsmcs-details-next-gen-cowos-roadmap-over-14-reticle-packages-and-48x-leap-in-compute-power-expected-by-2029-massive-size-enables-24-hbm5e-stacks-and-additional-memory-bandwidth-jump)

### 再往回追 | AMD 在 2025 年已经给出 432GB 的产品方向
AMD 2025-06-12 的一手博客在同一篇文章里写到：MI350 为 288GB HBM3E、最高 8TB/s，MI400 为最高 432GB HBM4、19.6TB/s。容量从 288GB 到 432GB 是 50% 增幅，这是我的换算。它说明，单封装扩容的产品方向比 TSMC 的 24 堆栈报道更早。

MI455X 规格页写的产品发布日是 2026-07-23。截至本报告访问日，这个现行规格页列出 12 个 HBM 堆栈、432GB 容量和 23.3TB/s 峰值带宽。19.6TB/s 是 2025 年预告口径，23.3TB/s 是现行产品页口径，没有把两个日期不同的数字混成同一版规格。

> AMD 的现行产品页是「12 堆栈已进入正式产品规格」的一手证据。它仍不能证明 24 堆栈会量产，更不能证明出货加权平均数。

来源：[AMD，2025-06-12 博客](https://www.amd.com/en/blogs/2025/amd-instinct-mi350-series-and-beyond-accelerating-the-future-of-ai-and-hpc.html)；[AMD MI355X 规格页](https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html)；[AMD MI455X 规格页](https://www.amd.com/en/products/accelerators/instinct/mi400/mi455x.html)

### 核对 | 同一家公司的两份资料给出两个带宽数
NVIDIA 自己的两份资料给出了两个带宽数。2026-07-21 发布的 Rubin 架构文写着：每颗 GPU 最高 288GB HBM4、12-Hi 堆栈，峰值带宽最高 22TB/s，是 Blackwell 与 Blackwell Ultra 的 2.8 倍。而 Vera Rubin NVL72 现行产品表里，单 GPU 一栏写 288GB HBM4、19.2TB/s，双 GPU 的 Superchip 一栏写 38.5TB/s。

这和 AMD 的 19.6 对 23.3 是同一种情况：数字出自同一家公司，出处和口径不同。产品表是现行产品规格，架构文是发布时的架构介绍，所以正文用 19.2TB/s。这里不推断 NVIDIA 何时、为何出现两个数，也不把它读成一次性能下降。架构文元数据显示 12-01 修改过，但没有 7 月版本的存档，不能断定 7 月那天页面上就是这些数字。

> 用哪一个都不影响本节命题：两个数都远高于 AMD 博客里的前代 8TB/s 基准；按 19.2 算约 2.4 倍，这是我的换算。

来源：[NVIDIA Rubin 架构文，2026-07-21 发布](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/)；[NVIDIA Vera Rubin NVL72 产品表](https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/)

### 升级 | 官方产品规格的扩容成为公开事实
AMD 给出了容量从 288GB 到 432GB 的路线和 12 堆栈正式规格，NVIDIA 给出了 Rubin 相对前代的带宽提升。对「官方产品规格中的单封装 HBM 容量或带宽仍在提高」这个较窄命题，AMD MI455X 的产品发布日 2026-07-23 记为公开确认点，7-21 只记作架构文发布。这里确认的是公开产品规格，不是第三方性能实测，也不是行业平均配置。

4-27、7-21 和 7-23 都不记为信号日。4-27 是媒体报道日，TSMC 原始幻灯片没有拿到。7-21 和 7-23 虽然能直接核到官方产品资料，但 AMD 与 NVIDIA 都属于加速器卖方，都是官方自报，方法与利益关系相近。按项目的独立性规则，它们只算一类产品证据，不能凑成两个独立来源。

来源：[AMD MI455X 规格页](https://www.amd.com/en/products/accelerators/instinct/mi400/mi455x.html)；[NVIDIA Vera Rubin 产品页](https://www.nvidia.com/en-us/data-center/technologies/rubin/)

### 降级 | 「最大值被当成平均值」只是口径差异，没有证据说有人误判
继续往前查后，我发现「单芯片 HBM 容量上升」本身不是新共识差。TrendForce 2024-08-08 已明确写到这一点，并列出：H100 为 80GB，H200 为 144GB（这是 TrendForce 当时的表述；NVIDIA H200 官方产品表写 141GB，差异来源没有核定），Blackwell Ultra 预计采用 8 个 12 层 HBM3E 堆栈。这些是当时的产业调查与预测，不是本轮回测的实际出货。

到 2026-09-18，TrendForce 又写到，更大的封装尺寸是 2.5D 封装的重点，CoWoS-S 可集成 8 个 HBM 模块，需要更多 HBM 的设计要转向 CoWoS-L。行业机构其实一直在讲扩容。

本轮原本想写的差距是：传播时容易把最大支持值读成平均出货值。但复核时发现，**没有找到截至当日有人真的把 24 当平均出货配置的原文**。MT 的标题本身带「까지」（至多），副标题和正文都限定了最大值和 2029 年；Tom's Hardware 的正文也完整保留了 up to 和参考配置。

> 所以这里只能确认存在口径差异，不能说市场因此误判。差距这条腿不成立。这是复核轮改掉的最重要一处：逻辑上的区别不等于已经发现了共识差距。

还有一个替代解释：市场可能早已知道约束。TrendForce 2026-08-04 写到，NVIDIA 自 2026 年三季度起就在评估 Rubin Ultra 的低配 HBM 方案，几家 CSP 也在评估给自研 ASIC 降低 HBM 容量。09-29 又写到，GPU 与 ASIC 厂商在考虑降低单颗 HBM 容量，8 层是优先选项。这些是机构调查和预测，不是最终产品配置，但说明「单颗 HBM 可能下调」在公开讨论里已经存在。

来源：[TrendForce，2026-08-04](https://www.trendforce.com/presscenter/news/20260804-13166.html)；[TrendForce，2026-09-29](https://www.trendforce.com/presscenter/news/20260929-13255.html)；[NVIDIA H200 产品页](https://www.nvidia.com/en-us/data-center/h200/)；[TrendForce，2024-08-08](https://www.trendforce.com/presscenter/news/20240808-12248.html)；[TrendForce，2026-09-18](https://www.trendforce.com/presscenter/news/20260918-13241.html)

### 核对 | 8 层方案、KV 缓存外移和更多堆栈并不矛盾
TrendForce 2026-09-29 的原稿写到，受 HBM 供给和系统成本约束，GPU 与 ASIC 厂商在考虑降低单颗 HBM 容量，优先评估 8 层方案。但 8 层 HBM 每 Gb 预计比 12 层贵约 10% 到 20%。原因是每个堆栈都有一颗**基础裸片**（堆栈最底部、负责和处理器交换数据的逻辑芯片）。它的成本不随层数同比下降，8 层能分摊它的容量更少。8 月 4 日的原稿更早写到，NVIDIA 在评估 Rubin Ultra 的低配 HBM 方案，最终规格未定。这些是机构调查与预测，不是最终产品配置，也不是已成交价格。TechTimes 11-18 的路演报道说法一致，降为旁证。

SK 海力士现行 HBM4 产品页写最高 16 层，但它 2026-01-05 的 CES 新闻稿把 16 层 HBM4 写成首次展示的下一代产品。所以 16 层是技术选项，不等于客户已量产采用。8、12、16 层是不同产品和客户配置的选择，也不能与每封装 12、20、24 个堆栈混写。

更关键的是 NVIDIA 的一手说明。它把更大的 HBM 容量用于更大模型、更长上下文和更大 KV 缓存，并明确写到「without KV cache offload」。因此，冷数据外移到 SSD 与在封装里保留更多 HBM 可以同时成立。前者优化存储层级，后者保留热数据容量和带宽。

来源：[TrendForce，2026-09-29](https://www.trendforce.com/presscenter/news/20260929-13255.html)；[TechTimes，2026-11-18](https://www.techtimes.com/articles/331031/20261118/trendforce-hbm4-contract-prices-2027.htm)；[SK hynix CES 2026 新闻稿](https://news.skhynix.com/en/sk-hynix-showcases-next-generation-ai-memory-innovations-at-ces-2026/)；[SK hynix HBM4 产品页](https://product.skhynix.com/products/dram/hbm/hbm4.go)；[NVIDIA Rubin 架构文](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/)

### 降级 | TSV 产能和累计出货预测撑不起投资层升级
没有找到 TrendForce 关于「38 万片/月到 54 万片/月」的公开原始报告，所以这个数字只保留为 MT 转述的产业预测。它不能充当公司花钱扩产的一手证据。

Counterpoint 的公开检索页返回 403，MT 提到的「未来五年累计出货超过 1.3 亿颗 GPU 与 AI ASIC」也没有回到原始报告。这个数字放到「没用到的」，不进入结论。

> 官方产品规格的扩容可以确认，但投资层仍缺三件东西：出货加权平均堆栈数、8/12/16 层的实际产品组合、可核到原始口径的产能与良率。因此投资层保持线索。

来源：[MT，2026-12-02](https://www.mt.co.kr/industry/2026/12/02/2026120113161977649)；[TrendForce TSV 检索页](https://www.trendforce.com/searchNews?query=TSV)；[Counterpoint 检索入口，403](https://www.counterpointresearch.com/?s=HBM)

### 结论 | 官方规格扩容确认，共识那条腿不成立
**世界真的在变。** AMD 与 NVIDIA 的官方产品资料让「官方规格中的单封装 HBM 容量或带宽继续提高」成为公开事实，AMD 现行规格页还直接列出 12 个堆栈。这个确认不等于第三方性能实测。24 堆栈本身只有媒体核录的 TSMC 路线图，官方新闻稿只覆盖到 2028 年 20 个，所以单独降为线索。

**和共识的差距未证实。** 扩容方向至少在 2024 年已被行业机构公开讨论，差距不在「会不会增长」。本轮确认的是口径差异：最大支持配置不等于平均出货配置，堆栈个数不等于 DRAM 层数，带宽增长也不等于 HBM 位元需求同比增长。但没有找到有人因此误判的原文，TrendForce 8 月和 9 月的降配讨论也说明市场可能早已知道约束。这条腿目前不成立，所以这道题不是信号，是一个有用的否定结果。

**有能等到结果的路径。** 未来 12 到 36 个月，可以看 TSMC 原始路线图里的 24 个、2028 年 20 堆栈平台、第二家厂商 12 堆栈以上的正式产品，以及出货加权配置。技术产品层为确认，24 堆栈为线索，投资层为线索。价格层未取行情，单独记，不参与定级。

## 原理

### 一颗加速器需要多少 HBM，要分三条轴
**HBM** 是把多颗 DRAM 裸片垂直堆叠，再通过硅通孔连接的高带宽存储。**堆栈个数**是一颗 AI 加速器周围放几组 HBM。**堆栈层数**是每组 HBM 里叠几颗 DRAM 裸片。两者都影响容量，但工程约束和成本不同。

**CoWoS** 是 TSMC 的一类先进封装平台。计算裸片和 HBM 放在中介层上，中介层负责高密度互连。堆栈个数增加通常需要更大的中介层、更长的封装边缘、更复杂的供电与散热。平台支持更多堆栈，只代表设计空间变大。

```fig-lane
单颗加速器的 HBM 位元：三项相乘
堆栈个数 > [t]每堆栈 DRAM 层数 > [t]每裸片位元 > 单颗 HBM 位元
TSMC 路线图：每封装堆栈个数上限
2026 年 12 个 > [t]2028 年 20 个 > [t]2029 年 24 个
成本与供给约束：每堆栈层数
12 层 > [t]部分厂商评估改为 8 层
总需求还要再乘
单颗 HBM 位元 > [t]GPU 与 ASIC 实际出货量 > [t]各配置出货占比 > HBM 总需求
cap: 堆栈上限来自 MT 与 Tom's Hardware 对 TSMC 的核录（2028 年 20 个另有 TSMC 官方稿）；8 层方案来自 TrendForce 调查。它们分别是最大支持配置和评估中的方案，不是实际平均出货。
```

TSMC 12-14 的媒体核录还给出 2024 到 2029 年单封装 HBM 总带宽提高 34 倍的目标。2024 年参考封装是 8 个 HBM3 堆栈，2029 年是最多 24 个 HBM5E 堆栈。堆栈个数增加只是其中一项，接口宽度、每引脚速率和基础裸片工艺也在提高带宽。所以 34 倍不能当成 HBM 采购量增幅。

还有一个单位边界。TSMC 路线图的单位是整个封装，里面既有 HBM 也有计算裸片。据复核人读到的 TSMC 官方稿，2028 年的封装同时可整合约 10 颗大计算裸片。更多 HBM，可能部分是因为同一封装里装进了更多计算单元，不能直接读成每单位计算或每 token 的 HBM 用量增加。

### 产能也不能直接换算成堆栈数量
**TSV** 是穿过硅裸片的垂直互连。HBM 的多层 DRAM 要靠这类结构连接。MT 的 38 万与 54 万是以晶圆片计的月产能预测，不是每月可交付的 HBM 堆栈数。实际出货还受裸片尺寸、良率、层数、验证和客户产品组合影响。

TrendForce 2024-03-18 的公开材料已经解释过这类差异：同工艺、同容量下，HBM 裸片通常比 DDR5 大，TSV 封装也影响良率和生产周期。这个旧材料不能证明 2027 年的数字，但能说明为什么不能把晶圆产能直接当成 HBM 个数。

来源：[Tom's Hardware，2026-12-14](https://www.tomshardware.com/tech-industry/artificial-intelligence/tsmc-targets-830x-ai-memory-bandwidth-leap-by-2029-with-3d-stacked-sram-cowos-roadmap-scales-to-24-hbm5e-stacks-on-massive-interposers-over-12-000-mm2)；[TrendForce，2024-03-18](https://www.trendforce.com/presscenter/news/20240318-12081.html)

## 数字核对表

| 数字 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|
| 12、20、24 个堆栈 | TSMC，经 MT 与 Tom's Hardware 核录 | 「올해 12개에서 2028년 20개, 2029년 24개」；「up to 24 HBM5E stacks by 2029」 | 每封装最大支持配置；Tom's Hardware 页面标示会员专享 | 采用，明确不是平均值，24 堆栈只定线索 |
| 2028 年 20 个 HBM | TSMC 官方新闻稿 PDF 第 2 页，经复核人阅读 | 14 倍光罩、20 个 HBM 的版本计划 2028 年生产；2029 年超过 14 倍光罩，未写 24 | 公司官方计划口径；写作方遇 Cloudflare 验证页，未重核 | 只确认 2028 年 20 个是公司说法，不连带确认 24 |
| 5.5 倍光罩、12 堆栈、良率超过 98% | TSMC，经 Tom's Hardware 4-27 核录 | 「supporting up to 12 HBM3E/HBM4 stacks and has achieved yields over 98%」 | 当前量产的特定 CoWoS SiP；未拿到原始幻灯片 | 保留为媒体核录，不写成已核一手良率 |
| 288GB、8TB/s | AMD 2025-06-12 博客 | 「288GB HBM3E」；「up to 8TB/s」 | MI350 系列，最高带宽 | 采用为前代产品基准 |
| 432GB、19.6TB/s | AMD 2025-06-12 博客 | 「Up to 432GB of HBM4」；「19.6TB/s memory bandwidth」 | MI400 当时预告，属于前瞻规格 | 采用为起点，不冒充现行规格 |
| 12 堆栈、432GB、23.3TB/s | AMD MI455X 现行规格页 | 「Stacks of Memory 12」；「432 GB」；「23.3 TB/s」 | 截至 2026-12-19 访问到的产品页 | 采用为当前正式规格，与 2025 预告分开 |
| 288GB、12-Hi、22TB/s | NVIDIA Rubin 架构文，2026-07-21 发布（元数据另记 12-01 修改，无 7 月版本存档） | 「up to 288 GB of HBM4 memory … 12-Hi stacks … up to 22 TB/s」 | 架构介绍里的每 GPU 最高值，发布时口径 | 保留 288GB 与 12-Hi；22TB/s 只列出，不用于推论 |
| 288GB、19.2TB/s；Superchip 38.5TB/s | NVIDIA Vera Rubin NVL72 现行产品表，页面元数据 2026-10-21 | 「288 GB HBM4，19.2 TB/s」；「576 GB HBM4，38.5 TB/s」 | 现行产品规格，单 GPU 与双 GPU Superchip | 正文采用 19.2；与 22 同属 NVIDIA 自报，出处和口径不同，不推断差异原因 |
| 2.8 倍；约 2.4 倍 | 2.8 倍是 NVIDIA 架构文；2.4 倍是按 19.2 ÷ 8 换算 | 「a 2.8x increase over Blackwell and Blackwell Ultra」 | 8TB/s 前代基准取自 AMD 博客的同代数字，基准不完全同口径 | 两者都只说明带宽明显提高，不作精确倍数推论 |
| 34 倍 | TSMC，经 Tom's Hardware 12-14 核录 | 「aggregate HBM bandwidth per SiP to increase by 34 times between 2024 and 2029」 | 2024 年 8 个 HBM3 参考封装到 2029 年最多 24 个 HBM5E | 采用为带宽目标，明确不能当作采购量增幅 |
| 38 万到 54 万片/月、42% | TrendForce，经 MT 转述 | 「올해 말 월 38만장에서 낸년 말 54만장으로 42%」 | 两家合计 HBM 用 TSV 产能，2026 年底到 2027 年底预测 | 保留为未回原始报告的产业预测，不作花钱证据 |
| 8 层每 Gb 贵约 10% 到 20% | TrendForce 2026-09-29 原稿 | 「8-Hi products to carry a roughly 10–20% price premium per Gb over 12-Hi products in 2027」 | 2027 年预测，不是合同成交价 | 只用于解释基础裸片分摊，不作核心数字 |
| 80GB、144GB、8 个 12-Hi 堆栈 | TrendForce 2024-08-08 | 「H100 … 80 GB」；「H200 … 144 GB」 | 144GB 是 TrendForce 的表述，NVIDIA H200 官方产品表写 141GB | 只证明扩容早已进入公开讨论，不回测实际出货 |
| 「有人把 24 当平均出货配置」 | **没有人这么说** | — | 复核轮逐一核对 MT 与 Tom's Hardware 的标题和正文，都保留了「至多」和年份 | **不采用**：这正是共识那条腿不成立的原因 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| AMD | 官方产品路线、现行规格页 | 加速器卖方，官方自报；正式规格可直接核 | 2025-06-12；2026-12-19 访问 | MI400 容量方向，MI455X 的 12 堆栈与 432GB | 中，限官方配置，非第三方实测 |
| NVIDIA | 官方架构文和 NVL72 产品表 | 加速器卖方，官方自报；两份资料带宽口径不同 | 架构文 2026-07-21；产品表元数据 2026-10-21 | Rubin 的 288GB、12-Hi；带宽产品表 19.2TB/s、架构文 22TB/s | 中，限官方配置，非第三方实测 |
| TSMC，经 Tom's Hardware | 路线图与量产陈述，由媒体核录 | 封装平台卖方；原始幻灯片未拿到；页面标示会员专享 | 2026-04-27、2026-12-14（媒体报道日） | 12、20、24 堆栈的封装上限路线 | 中，不能独立确认原始口径 |
| TSMC 官方新闻稿 PDF | 公司技术研讨会新闻稿 | 封装平台卖方，官方自报 | 2026 技术研讨会 | 只能确认 2028 年 20 个 HBM 的计划，不能确认 24 个 | 中，经复核人阅读，写作方未重核 |
| TrendForce | 供应链调查与预测 | 行业研究机构，报告销售利益 | 2024-08-08、2026-08-04、2026-09-18、2026-09-29 | 扩容已是产业判断；同时也在讲单颗 HBM 降配和 8 层成本机制 | 中，既作共识也作反向证据 |
| MT | 对 TSMC、TrendForce、Counterpoint 的综合报道 | 媒体，不是独立测量方 | 2026-12-02 | 把封装堆栈与 TSV 产能预测放到同一需求叙事里 | 低至中，按原始主体分别归并 |
| TechTimes | 对 TrendForce 路演的报道与自行换算 | 媒体，不是价格成交方 | 2026-11-18 | 8 层成本机制的二手解释，已有原稿替代 | 低，只作旁证 |

AMD 和 NVIDIA 是两家不同厂商，但按机构、方法、利益方三项检查，它们都属于加速器卖方的官方自报，只算一类产品证据。TSMC 的封装路线是另一类证据：官方新闻稿只覆盖到 2028 年 20 个，24 堆栈只有媒体核录。技术层的确认仅来自公开规格已成事实；信号日未定。

## 为什么大家可能没注意到

- 「堆栈」和「层」在中文里都容易被写成「叠」。12-Hi 是单个堆栈的 DRAM 层数，12 个堆栈是封装级数量，两个 12 不是一回事。
- 24 出现在面向封装工程师的路线图里，进入新闻标题后更像需求故事。up to、2029 和参考配置可能在二次转述里消失（我的观察，没有找到具体误读的原文）。
- AMD 2025 年预告的 19.6TB/s 和现行页的 23.3TB/s 属于不同版本。只搜数字，很容易把旧预告当成新规格。
- 产业圈至少从 2024 年就在讨论单芯片扩容。新东西不是方向，而是更大的封装上限和正式产品配置。

## 影响

**世界层。** 单封装 HBM 容量和带宽继续提高，产品层面已经有两家厂商的一手证据。更大封装会把约束推向中介层、基板、供电、散热和良率。CoWoS 不是唯一路径，TrendForce 2025-11-25 已讨论部分 ASIC 客户评估 Intel EMIB。

**投资层（我的推断）。** 不能只凭「24」上调存储需求，要拆成加速器出货量、每封装堆栈数、每堆栈层数、每裸片位元、价格和良率。更大的封装可能提高先进封装和基础裸片的价值量，但 8 层方案、裸片密度提高和替代封装都可能改变受益分配。

**价格层（单独记）。** 本轮没有获取股票价格序列。TrendForce 的价格预测只作行业共识，不能当成已成交价格。

来源：[TrendForce，2025-11-25](https://www.trendforce.com/presscenter/news/20251125-12796.html)

## 可能看错的地方

- TSMC 原始幻灯片没有拿到。如果媒体误读了表格，12、20、24 的年份或最大配置口径会变。
- 24 是 2029 年上限。散热、基板尺寸、成本和良率可能让实际产品长期停留在 8 或 12 个堆栈。
- AMD 的 12 堆栈是正式规格，不是出货量。即使 MI455X 采用 12 个，也不代表整个市场的平均数上升。
- HBM 容量上升可以来自更高裸片密度，而不是更多堆栈。只用容量推导堆栈需求，会高估数量。
- KV 缓存外移可能减少部分热 HBM 需求，但更长的上下文和更高并发又可能把它补回来。
- TrendForce 的 TSV 产能预测可能受验证进度和客户订单影响。产能不等于产量，也不等于销量。
- Intel EMIB 等替代路线可能承接一部分超大封装需求。TSMC 的平台上限不一定转化为 TSMC 的订单份额。
- 共识那条腿判为不成立，依据是「我没找到」。没找到不等于不存在，只是按规则不能当成成立。

## 接下来看什么

- **升级条件（按层分开）**：
  - 24 堆栈路线图层：拿到 TSMC 原始幻灯片或官方文字，写明 2029 年 24 个。这只能确认「公司公开了该计划」。
  - 技术与产品层：第二家厂商的正式规格页写明每封装 12 个以上堆栈，并有客户部署的公开证据。这验证产品采用。
  - 投资层：两家独立机构给出出货加权的平均每封装堆栈数和层数组合，方向一致；同时找到可指认的共识误读原文。缺任一项，投资层就不升级。
- **证伪条件**：TSMC 后续路线图下调或推迟 20、24 堆栈；截至 2028-12-31，NVIDIA Rubin Ultra 和 AMD 下一代的正式规格仍不超过 12 个堆栈；平均堆栈数下降（比较基期固定为开始跟踪时的 2026 年，覆盖 GPU 和 AI ASIC，按出货量加权；拿不到这类数据就记「无法检验」，不算通过）。
- **要盯的材料**：TSMC 技术研讨会和 OIP 幻灯片；AMD 和 NVIDIA 的规格页及实际出货；三星、SK 海力士、美光的产品组合与验证进度；TrendForce 的 HBM 原始报告；CoWoS-L 和 EMIB 的量产采用。
- **时间窗口**：2027 年底复查正式产品和原始产能口径，2028 年底复查 20 堆栈平台是否量产，2029 年底检验 24 堆栈路线图是否仍成立。
- **复查日三个，各自只抬一层**：2027-12-31 复查正式产品规格和原始产能口径；2028-12-31 复查 20 堆栈平台是否量产；2029-12-31 检验 24 堆栈路线图是否仍成立。任一到期没发生，就在修订记录里写「到期未发生」，不改层级也不删条目；拿不到出货加权的数据就记「无法检验」，不算通过。

## 可学的规律

- 封装里的「多少堆栈」和堆栈里的「多少层」必须分成两列记录。
- 最大值、典型值和出货加权平均值不能混用。只有最大值时，需求外推最多算线索。
- 产品预告、现行规格和实际出货要各留一个日期和版本，不能只留数字。
- 晶圆产能变成可售 HBM，中间还隔着层数、良率、验证和产品组合。
- **逻辑上的区别不等于共识差距。** 你能说清 A 不等于 B，不代表有人真的把 A 当成了 B。拿不出那句话，这条腿就不成立。
- 同一家公司的不同页面可能给出不同数字。两个都列，正文用现行产品表，不推断差异原因。

## 对 Skills 的启示

- `trace-back`：搜索结果索引日期不是发布日。要打开页面元数据，分别记录发布、修改和访问日期；一个时间线点只挂一个日期类型。
- `independent-count`：公司一手产品、媒体核录的公司路线图、行业机构预测不能放在同一分量栏里直接相加；页面标示会员专享时要写明。
- `consensus-gap`：先查这个方向是否早已是旧共识，再去找真的有人误读的原文；找不到就写「口径差异已确认，误判未证实」，并主动找替代解释。
- `mechanism`：存储封装模板——堆栈个数、DRAM 层数、裸片密度、加速器出货量分列，避免用单一数量解释总需求。

## 用到的信息源

- 一手产品与路线：AMD 2025 年博客、AMD MI355X 与 MI455X 规格页、NVIDIA Rubin 架构文、Vera Rubin NVL72 产品表与产品页、NVIDIA H200 产品页、SK hynix HBM4 产品页与 CES 2026 新闻稿、TSMC 2026 技术研讨会新闻稿 PDF（经复核人阅读，只确认 2028 年 20 个）。
- 行业机构公开材料：TrendForce 2024-03-18、2024-08-08、2025-11-25、2026-08-04、2026-09-18、2026-09-29。
- 媒体核录：MT 2026-12-02，Tom's Hardware 2026-04-27 与 2026-12-14（页面标示会员专享），TechTimes 2026-11-18（旁证）。
- 完整打开记录与逐字引文见同目录的 sources.md。

## 没用到的

- TSMC 的 3dfabric CoWoS 页面与主站 CoWoS 页面在写作轮返回 403（复核轮能打开，但通用页也核不到 24），所以 24 堆栈仍标为媒体核录。
- Counterpoint 的公开检索页返回 403，无法核到 MT 所说的五年累计 1.3 亿颗 GPU 与 AI ASIC。
- backlog 提到的「VLSI Korea 12-03」没有找到可打开的原文。
- TrendForce 关于 38 万到 54 万片/月的原始公开报告未找到，只保留 MT 转述。
- Micron 的 HBM4 页面在写作轮只返回登录与注册提示。
- NVIDIA 2026-01-05 Rubin 平台博客：元数据显示 8-21 修改过，未做版本核对前不把确认点挪到 1 月。

## 看过但没采用

- VideoCardz 2025-06-12：提供 AMD 起点的线索，核心数字已改用 AMD 一手博客。
- AMD 2025-04-09 活动预告：只有活动时间，没有 MI400 容量规格。
- AMD 2025-06-12 新闻稿与另一篇 Helios 博客：与主用博客重复，不另算独立来源。
- Samsung HBM4 产品页：没有每封装堆栈数，未用于核心判断。
- AMD MI325X 规格页：检查了前代容量，最终采用同篇博客可直接对照的 MI350 与 MI400。
- EE Times Japan 2026-09-30：抽取文本编码异常，未逐字引用；8 层成本机制改用 TrendForce 2026-09-29 原稿。

## 修订记录

- 2026-12-19 · Kimi · 初稿。把「堆栈个数」与「DRAM 层数」拆开；把 TSMC 24 堆栈、产品扩容和投资层分别定级；把 TSV 产能增幅降为未回原始报告的预测。
- 2026-12-19 · Kimi · 自查后修订。AMD 与 NVIDIA 同属卖方官方自报，不再计作两个独立来源；信号日改为未定。
- 2026-12-19 · Claude · 按 Codex 复核修订。NVIDIA 带宽并列架构文 22TB/s 与现行产品表 19.2TB/s，正文用 19.2；共识一腿改为「口径差异已确认，误判未证实」，补 TrendForce 8-04 与 9-29 的降配替代解释；补 TSMC 官方新闻稿（只确认 2028 年 20 个）；时间线只用事件发生日，确认点改为 AMD MI455X 产品发布日 7-23；升级条件按层拆开并固定基期；标出 Tom's Hardware 会员边界；修正 fig-lane 写法。
- 2026-12-19 · Claude · 发布前整理。把「找共识」那一步改标为「降级」，因为它的结论是这条腿不成立；数字核对表加一行记下「没有人这么说」；front matter 加一层写明共识腿的状态。
