---
slug: kv-cache-to-ssd
title: KV 缓存下放到硬盘已经是产品，近乎无损还只是一家之言
asof: 2026-12-19
author: Claude
reviewer: Codex（已复核，Claude 按意见大改）
one_line: 把冷的 KV 缓存从显存放到 CPU 内存或 SSD，不是 12 月才出现的新方向：2025 年 9 月推理框架就有了，英伟达在 CES 2026 发布了专门的上下文存储平台。真正只有一家做出来的是 MFlashKV 那种「速度几乎不掉」的结果。共识那条腿不成立——报告自己引用的那篇媒体正文就已经按层拆开讲了。
levels:
  - {layer: 广义的 KV 分层下放（冷 KV 放 CPU 内存或 SSD）, level: 确认}
  - {layer: "MFlashKV 式的近乎无损（约 99.3% 吞吐）", level: 线索}
  - {layer: 世界层（每 token 的 HBM 用量下降）, level: 线索}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资层, level: 线索}
  - {layer: 价格层, level: 另记}
window: 3 到 9 个月
signal_day: 2026-01-06
timeline:
  - {date: 2025-09-18, label: "NVIDIA Dynamo 讲 KV 下放到 CPU 内存和 SSD（复核指出，本轮未核到一手）", kind: start}
  - {date: 2026-01-06, label: "媒体报道英伟达在 CES 2026 发布上下文存储平台（4 块 BlueField-4 DPU、约 600 TB）", kind: sig, url: "https://www.chiplog.io/p/analysis-of-nvidias-bluefield-4-dpu"}
  - {date: 2026-09-10, label: "DeepSeek V4.1 Flash 官方：HBM 需求减少到 1/4、SSD 减少到 1/8", kind: ev, url: "https://news.qq.com/rain/a/20260911A02YOI00"}
  - {date: 2026-09-11, label: 媒体报道三星与 SK 海力士当日下跌, kind: ev, url: "https://stocktwits.com/news-articles/markets/equity/sk-hynix-samsung-shares-dip-in-korea-after-deep-seek-debuts-ai-tech-that-uses-less-memory-micron-san-disk-hold-up/cZtXBNqRBGe"}
  - {date: 2026-09-29, label: "TrendForce：2027 优先评估 8 层 HBM", kind: ev, url: "https://eetimes.itmedia.co.jp/ee/articles/2609/30/news066.html"}
  - {date: 2026-11-25, label: "TrendForce：中国云厂商缩减 2027 年企业级 SSD 采购计划（复核提供，本轮未核到一手）", kind: ev}
  - {date: 2026-12-06, label: "MFlashKV 论文 arXiv v1 提交", kind: ev, url: "https://arxiv.org/pdf/2612.09588"}
  - {date: 2026-12-07, label: MiniMax 博客发布, kind: ev, url: "https://minimax.io/blog/mflashkv-open"}
  - {date: 2026-12-08, label: Bernstein 下调 SK 海力士目标价, kind: ev, url: "https://www.finanztrends.de/news/sk-hynix-aktie-bernstein-drueckt-kursziel-kraeftig-runter/"}
  - {date: 2026-12-09, label: 媒体开始报道 MFlashKV, kind: ev, url: "https://www.marktechpost.com/2026/12/09/minimax-mflashkv-ssd-kv-cache-engine/"}
key_numbers:
  - {big: 1/4 与 1/8, text: "DeepSeek 官方自报：V4.1 Flash 推理侧对 HBM 的需求减少到 1/4、对 SSD 减少到 1/8，尚无独立复测"}
  - {big: 约 600 TB, text: "英伟达 CES 2026 上下文存储平台一台的容量（4 块 BlueField-4 DPU，每块约 150 TB），媒体数字"}
  - {big: 99.3%, text: "MFlashKV 的吞吐比（约 3.85 万对 3.88 万 token/s），MiniMax 自测，只有这一家"}
  - {big: 3 条, text: 方向一致但分母各不相同的三条路线：缩小 KV、少叠层、KV 下放 SSD
  }
---


## 判断路线

### 起点 | 先注意到显存这个话题，是因为两条观察和上一个题
研究 agent 的观察 #12 说，循环模型能把权重显存从 21.34GB 降到 0.31GB（量子位转述、报告已撤回）。观察 #21 是 SemiAnalysis 拆 Trainium3 时讲 HBM 怎么分配。再加上「推理离开文字」那一题里「循环架构权重显存不变」。我想知道：推理时最占显存的部分有没有在变。这一步只有方向，没有证据。

来源：Atlas 图谱 11-29 版观察 #12、#21（项目内部）；[SemiAnalysis, Trainium3](https://newsletter.semianalysis.com/p/trainium3-inferencex)

### 升级 | 搜 KV 缓存的新闻，看到 MiniMax 开源 MFlashKV，同期存储股下跌
媒体把「速度达到 HBM 的 99.3%」和「成本便宜 176 倍」两句话一起写在报道里（我核不到带「176 倍」这个数的标题原文，所以这里不加引号，只记为媒体换算）。同一批报道里有一条「SanDisk 跌 4.5%」：这是媒体报的，而且**交易日对不上**——coinotag 的摘要写周二，能读到的正文写周三。我没有核到当日行情原始数据，所以这个跌幅只记在价格层，不作任何推断。一个开源项目能被拿来解释股价，说明市场在意这个方向。这一步升级的理由是「有能跑的代码」，不是股价。

来源：[MarkTechPost, 12-09](https://www.marktechpost.com/2026/12/09/minimax-mflashkv-ssd-kv-cache-engine/)；[coinotag（只看到摘要）](https://en.coinotag.com/sandisk-falls-4-5-percent-minimax-mflashkv-ssd-memory)

### 核对 | 回到 MiniMax 原论文和博客，发现媒体把两个数字拼在了一起
99.3% 是吞吐：KV 放得进 HBM 的条件下，SSD 方案每秒约 3.85 万 token，全 HBM 方案约 3.88 万。99.4% 是成本：按 2026 年 11 月均价，国产 SSD 每 GB 比 HBM 便宜约 99.4%，媒体换算成「176 倍」。论文写明了前提：依赖稀疏注意力，而且要继续训练。直接套用时，检索准确率从 81.8% 掉到约 70% 到 75%。测试只在 MiniMax 自己的环境、一个模型上做。

> 「便宜 176 倍、速度不变」听起来像替代 HBM。原文的意思是：在一类特定模型上，冷的 KV 可以放到便宜得多的地方，速度损失很小。适用面比标题窄得多。

来源：[arXiv 2612.09588](https://arxiv.org/pdf/2612.09588)；[MiniMax 博客](https://minimax.io/blog/mflashkv-open)；[GitHub 仓库](https://github.com/MiniMax-AI/MFlashKV)（MIT 许可，约 3,000 星，页面上没有 vLLM 或 SGLang 集成）

### 修正 | 起点定错了，而且 DeepSeek 的数字判错了归属
初稿把起点定在 12 月，并写「HBM 降 75%、SSD 降 87.5% 来自散户帖子，不是 DeepSeek 原话」。复核指出这两件事都错，我回去核了：

**第一，DeepSeek 官方自己就这么说。** V4.1 Flash 在 2026-09-10 发布，官方信息写的是「推理侧对 HBM 的需求减少到 1/4，对 SSD 的需求减少到 1/8」——正是 75% 和 87.5%。所以这两个数不是散户编的，正确的写法是「官方自报，尚无独立复测」。媒体报道三星和 SK 海力士当天下跌是在 09-11，发布日和报道日要分开。

**第二，把 KV 下放到慢存储这件事，2025 年 9 月就有了。** 复核给出两条我本轮未核到一手的线索：NVIDIA Dynamo 2025-09-18 的博客讲 KV 下放到 CPU 内存和 SSD；SGLang HiCache 2025-09-10 已有本地文件后端。复核还给出一条我核到了二手的硬证据：**英伟达在 CES 2026 发布了上下文存储平台**。一台 4 块 BlueField-4 DPU、每块约 150 TB、合计约 600 TB，专门用来把 KV 缓存放到网络挂载的 NVMe 上，并且和 Dynamo、NIXL 配套。WEKA、VAST、Supermicro 都在这条链上。

> 这一条直接改变了本报告的结论。初稿把「英伟达或云厂商发布 KV 存储层产品」写成**升级条件**，而它在今年 1 月就已经发生了。所以「广义的 KV 分层下放」不是线索，是**确认**。真正还只有一家的，是 MFlashKV 那种「速度几乎不掉」的结果。

9-29 TrendForce 说，许多 GPU/ASIC 厂 2027 年会优先评估 8 层 HBM（少叠几层），原因是 HBM 短缺和系统成本，终端需求没有下降。

来源：[Stocktwits, 9-11](https://stocktwits.com/news-articles/markets/equity/sk-hynix-samsung-shares-dip-in-korea-after-deep-seek-debuts-ai-tech-that-uses-less-memory-micron-san-disk-hold-up/cZtXBNqRBGe)；[EE Times Japan, 9-30](https://eetimes.itmedia.co.jp/ee/articles/2609/30/news066.html)

### 定信号日 | 2026-01-06
「冷 KV 下放到 SSD」这件事，第一次公开可见是在推理框架那一侧（2025 年 9 月）。第二个独立方用自己的方式（做成硬件产品并带上合作伙伴）确认了它，那就是英伟达在 CES 2026 的上下文存储平台。我用媒体报道日 2026-01-06 作为信号日，并写明：这是报道日，CES 的具体公告日我没有核到一手。

**MFlashKV 那条窄命题的信号日仍然是未定**：只有 MiniMax 自测，没有第二家。

来源：[Chip Log 对 CES 2026 的分析，2026-01-11](https://www.chiplog.io/p/analysis-of-nvidias-bluefield-4-dpu)（部分付费，容量和 DPU 数量取自可读部分）

### 找共识 | 这条腿不成立

TrendForce 11-18 首尔路演：HBM4 现价 $2.05/Gb，2027 年 $3 到 5.50；HBM 占 DRAM 晶圆从 23% 升到 30%；美光 FY27 产量 75% 已锁定；2027 年 DRAM 没有一个季度预测下跌；新产能 2028 年才有量。Bernstein 12-08 把 SK 海力士目标价从 270 万韩元下调到 160 万，理由是 NAND 6 个月内、DRAM 12 个月内价格见顶。11 月 SanDisk 跌近 38%，美光跌约 22%，SK 海力士美股跌 15%。

> **这条腿判定不成立，而且要全篇撤干净。** 初稿多处写「市场没有区分」「没人按层拆」，复核指出：本报告自己引用的那篇媒体正文就写了「这篇论文针对的是服务器 DRAM，热数据仍然留在 HBM」——已经有人按层讲了。拿不出任何一句被误读的原文，这条腿就不成立。
>
> 股价同跌这件事单独记在价格层，不能当成误判的证据。替代解释有三个，都比「市场看错了」更省事：一是 SSD 厂当天下跌，更可能是 NAND 价格见顶的周期判断（Bernstein 12-08）压过了一篇论文。二是市场可能早就知道 KV 会下沉——毕竟英伟达今年 1 月就卖这个产品了。三是复核提供的一条（本轮未核到一手）：TrendForce 11-25 说中国云厂商在缩减 2027 年企业级 SSD 采购计划，如果属实，SSD 厂下跌和这篇论文无关。

来源：[TechTimes, 11-18](https://www.techtimes.com/articles/331031/20261118/trendforce-hbm4-contract-prices-2027.htm)；[finanztrends, 12-08](https://www.finanztrends.de/news/sk-hynix-aktie-bernstein-drueckt-kursziel-kraeftig-runter/)；[MT 新闻, 12-08](https://www.mt.co.kr/en/industry/2026/12/08/2026120816083047836)；[Stocktwits, 12-01](https://stocktwits.com/news-articles/markets/equity/mu-sndk-skhy-analyst-favors-sk-hynix-memory-prices-climb-2028-peak/cNP6Rv4R986)

### 分开层级 | 哪一条确认、哪一条还是线索
- **广义的 KV 分层下放**：英伟达有产品、框架有实现、合作伙伴成链——**确认**。
- **MFlashKV 式的近乎无损**：只有 MiniMax 一家的论文和自测，而且公开的只是 remote NVMe SSD 的读写引擎，不是论文里那整套系统——**线索**。这两件事初稿混在一起了。
- **每 token 的 HBM 用量下降**：三条路线方向一致，但分母各不相同（见下一节）——**线索**。

SanDisk 的下跌也可能是担心国产 SSD 抢份额（MiniMax 用的就是国产 SSD），和技术方向无关。

### 核对 | 三条路线不是同一个指标的三份证据
复核挑出的一条：我把三条路线当成了「每 token 的 HBM 用量下降」的三份独立证据，但它们的分母根本不同。

- **模型侧**（DeepSeek）：分母是同一个模型的上一代，讲的是推理侧对 HBM 和 SSD 的需求比例。
- **芯片侧**（TrendForce 9-29）：讲的是单设备容量和单堆栈成本——原话是「相同 HBM 位元产出下支援更多 GPU 出货」，这是**供给侧的分配**，不是每 token 的用量。
- **系统侧**（MFlashKV）：分母是一次会话里放在 HBM 的 KV 比例。

三条都指向「HBM 没那么紧」，但不能相加，也不能说成互相印证。

每 token 的 HBM 用量下降，也不等于 HBM 总需求下降。上下文变便宜后，会话会更长、并发会更多。同期还有相反方向的材料：每颗封装能放的 HBM 叠数在上升（见 hbm-stacks-per-package 那一份）。所以这里只判断「单位用量」，不判断总需求。

### 结论 | 广义方向确认，近乎无损是线索，共识腿不成立
**世界真的在变。** 广义的 KV 分层下放已经是产品：英伟达 CES 2026 的上下文存储平台、Dynamo/NIXL、框架侧的实现和一串合作伙伴。这一层**确认**。

**和共识有差距：这条腿不成立。** 本报告自己引用的媒体正文就已经按层讲了（服务器 DRAM vs 热数据留在 HBM），拿不出被误读的原句。存储股同跌单独记在价格层。

**有能等到的结果。** 窗口 3 到 9 个月，升级条件按层分开写在「接下来看什么」。注意，初稿写的几条升级条件其实已经发生（英伟达的 KV 存储层产品），这里改掉了。

## 原理

### KV 缓存是什么
模型每读过一个 token，每一层都存一份 Key 和 Value 向量，后面的 token 要回头查，这就是 **KV 缓存**。它的大小随上下文长度和层数线性增长。agent 会话很长，MiniMax 测试用的 DeepSWE 会话平均提示 11.4 万 token。

### 为什么以前只能放在 HBM
普通的 **稠密注意力** 每生成一个 token 都要把整份 KV 读一遍，所以要放在带宽最高的 **HBM**（叠在 GPU 旁边的高带宽显存）里才跑得快。这不是物理上只能放在 HBM，而是放到慢的地方速度就垮了。**稀疏注意力** 每步只挑一小部分历史块来看。MiniMax-M4 每层取 128 块、每块 16 个 token，也就是一次取回约 2,048 个 token 的 KV。用不到的大部分，就有机会放到便宜得多的 SSD 上。

这里要说清楚口径：**约 2% 是「单个查询在单层上选中多少块」的示意，不是 HBM 里实际驻留的 KV 比例，更不是整机显存的降幅。** 不同查询选中的块不一样，预取窗口、热数据缓存和多并发会话都会把实际驻留量抬上去。论文也没有给出「HBM 驻留比例」这个数。

```fig-grid
2 / 100
cap: 单个查询在单层上选中的块，约占一段 11.4 万 token 会话的 2%（红格）。纯示意，比例由 MiniMax-M4 的配置算出，不是 HBM 驻留比例，也不是显存降幅。
```

```fig-bars
HBM | 100 | 100 | hi
DRAM | 13 | 约 13
NVMe SSD | 0.6 | 约 0.6
cap: 每 GB 相对价格，HBM 记 100。HBM 对 SSD 来自 MiniMax 博客的 99.4%，DRAM 对 SSD 来自 MiniMax 论文的约 22 倍。两个数都是 MiniMax 给的。
```

### SSD 慢，怎么补
MFlashKV 的做法是 **提前两层预取**：先用第 ℓ-2 层的状态算出第 ℓ 层要哪些块，趁这两层在计算，从 4 台机器上的 32 块 NVMe 把数据取回来。GPU 通过 RDMA 直接读硬盘，不经过 CPU。它同时支持英伟达 Hopper 及以上和华为昇腾 950。

### 另外两条路线
**缩小 KV**：模型结构上让每个 token 存的 KV 变少（DeepSeek V4.1 Flash 的说法）。**HBM 叠层**：一颗 HBM 由 8 层或 12 层 DRAM 芯片叠成，少叠几层，单颗容量和成本都下降。

```fig-lane
模型侧：每个 token 存的 KV 变少
DeepSeek V4.1 Flash > [t]KV 变小 > 每 token 的 HBM 变少
芯片侧：每颗 HBM 少叠几层
TrendForce 9-29 > [t]2027 优先评估 8 层 > 单颗成本变低
系统侧：冷 KV 放到 SSD
MiniMax MFlashKV > [loop]稀疏注意力 + 提前两层预取 > HBM 只放热数据
cap: 三条路线方向一致，都在压低「每个 token 用的 HBM」。只有系统侧有可运行的公开代码。
```

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 99.3% | 吞吐比 | MiniMax 论文 | SSD 方案约 3.85 万 tok/s，全 HBM 约 3.88 万 | KV 放得进 HBM 的对照条件；MiniMax 自测，单模型单环境 | 采用，写明是吞吐比和自测 |
| 99.4% / 176 倍 | 成本比 | MiniMax 博客；媒体换算 | 国产 SSD 每 GB 比 HBM 便宜约 99.4% | 2026 年 11 月均价 | 采用 99.4%；「176 倍」**初稿放在引号里当成媒体标题，但我核不到带这个数的标题原文**，所以去掉引号，只记为媒体换算 |
| 81.8% → 约 70% 到 75% | 准确率 | MiniMax 论文 | 退化的对照组 | **条件写错了**：论文图 5 和表 4 比的是 lookahead 与索引压缩，不是「稠密到稀疏直接切换」；组合方案的退化比单项更大 | 采用，但条件按复核改正 |
| HBM 降至 1/4、SSD 降至 1/8 | 官方自报 | DeepSeek V4.1 Flash 官方信息（经腾讯新闻等转述） | 「推理侧对 HBM 的需求减少到 1/4，对 SSD 的需求减少到 1/8」 | 相对上一代；尚无独立复测 | **改正**：初稿写成「散户帖子、不是 DeepSeek 原话」，错了。现在采用，并标明是官方自报 |
| 约 600 TB；4 块 BlueField-4 | 容量 | 媒体对 CES 2026 的分析 | 每块 DPU 约 150 TB，合计约 600 TB | 文章部分付费，数字取自可读部分 | 采用为产品已存在的证据，不作性能依据 |
| HBM4 $2.05/Gb；2027 年 $3 到 5.50 | 合约价 | TrendForce 路演（TechTimes 转述） | 现价 $2.05/Gb，2027 年 $3 到 5.50 | 路演口径，未见一手纪要 | 作为共识证据 |
| 270 万 → 160 万韩元 | 目标价 | Bernstein（finanztrends 转述） | SK 海力士目标价下调 | 理由是 NAND 6 个月、DRAM 12 个月内见顶 | 作为共识证据 |
| SanDisk 11 月约 -38% | 月度跌幅 | 市场数据（经 Stocktwits 等转述） | 11 月累计跌幅 | 价格层，未核一手行情 | 只记在价格层 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| MiniMax（论文、博客、代码） | 系统实现 + 自测 | 自家模型和方案，宣传性 | 12-09 | 冷 KV 可放 SSD，速度损失小 | 中（只有自测；而且**开源的只是 remote NVMe SSD 的读写引擎**，论文里那整套系统并未完整公开，所以第三方拿这份代码也复现不了论文的端到端数字） |
| DeepSeek V4.1 Flash | 模型结构 | 自家模型 | 9-11 | KV 变小 | 中（只看到转述） |
| TrendForce | 产业调研 | 中立机构 | 9-29 | 厂商评估 8 层 HBM | 中 |
| TrendForce、Bernstein、美光 | 卖方和供给侧 | 各有立场 | 11-18 到 12-08 | 共识讲价格周期 | 共识证据，不算世界层 |

缺口：MiniMax 以外的复现或生产采用；推理框架（vLLM、SGLang）合入。注意「云厂商或英伟达的 KV 存储层产品」已经不是缺口——英伟达 CES 2026 就发布了。

## 为什么大家可能没注意到

- 它看起来是一篇系统工程论文，前提条件（稀疏注意力、继续训练）又让它像是小众方案。
- 市场的主线是价格周期：短缺、合约价、何时见顶。按层拆的说法是有的（本报告引的媒体正文就按层讲了），只是不在这条主线上。
- 推动者在中国。HBM 受出口管制，国内拿得少，省 HBM 的办法对中国实验室最有价值。MFlashKV 原生支持昇腾 950，MiniMax-M4 论文的标题是 *Scaling Model Intelligence Under Compute Constraints*。海外卖方对这类工程细节跟得少（我的判断）。

## 影响

**世界层（我的推断）。** 长上下文 agent 的 KV 缓存从「显存问题」变成「存储分层问题」：热数据留在 HBM，冷数据放 SSD。每 token 的 HBM 用量下降，每 token 的企业级 SSD 和网络存储用量上升。

**投资层（我的推断）。** 如果升级，受益方是企业级 NVMe、存储网络和 RDMA；受损的是「每 token 的 HBM 用量」这个乘数，而不是 HBM 的总量。

**价格层（单独记）。** 11 月存储股大跌，供给侧合约价仍在涨。技术方向指向「HBM 单位用量降、SSD 单位用量升」，价格反应是「全部一起跌」。

## 可能看错的地方

- MFlashKV 依赖稀疏注意力和继续训练，对稠密注意力模型用不上。
- 上下文变便宜后，会话会变得更长，总存储需求可能照样涨。
- 2027 年的短缺可能压过一切，价格照涨。
- SanDisk 的下跌可能和国产 SSD 竞争有关，不是在交易这个技术方向。

## 接下来看什么

- **升级条件**（只针对还是线索的两层，「英伟达或云厂商发布 KV 存储层产品」这一条已在 2026-01-06 发生，已删除）：
  - 「近乎无损」这一层 → MiniMax 以外的第三方在自己的环境里复测出吞吐损失 5% 以内，或 vLLM/SGLang 任一主干合入 SSD 分层。**复查日 2027-03-31。** 到期没有：这一层维持线索，并在报告里写明「开源 10 个月无人复现」。
  - 「每 token 的 HBM 用量下降」这一层 → 一家公开披露 HBM 用量口径的厂商（美光财报指引或某家云厂商的容量披露）给出同口径下的下降。**复查日 2027-06-30。** 到期没有：维持线索，并记下这件事只有供给侧口径、没有用量口径。
- **证伪条件**：下一代主流开源模型回到稠密注意力；第三方基准显示长会话下速度损失远大于论文；6 个月内没有任何框架采用。
- **要盯的材料**：MFlashKV 的 issue 和第三方基准；DeepSeek、Kimi 下一版是否做 SSD 分层；TrendForce 一月合约价；美光下次财报对 HBM 的指引。

## 可学的规律

- 工程论文改变了「消耗单位」（每 token 用多少显存）时，价格反应要按受益方和受损方分开看。但「一起跌」本身不是误判的证据：这一份就是查下去发现早有人按层讲，于是把共识那条腿判成不成立。
- 稀缺资源被限制的地方，替代方案会最先从那里出来。
- 媒体的大数字要回原文核对，常常是两个不同指标被拼在一起。
- 单位用量和总量要分开判断。

## 对 Skills 的启示

- consensus-gap：价格反应按受益方和受损方拆开，并写替代解释（已并入）。
- write-report：「单位用量 vs 总量」值得写成一条固定的分层检查。

## 用到的信息源

- 项目内部：Atlas 图谱观察 #12、#21。
- 一手：MiniMax 论文、博客、GitHub。
- 产业：TrendForce（经 TechTimes、EE Times Japan 转述）、SemiAnalysis 公开部分。
- 市场：Stocktwits、finanztrends、MT 新闻、coinotag。

## 没用到的

- TrendForce 和 SemiAnalysis 的付费全文。
- DeepSeek V4.1 Flash 的原始技术报告（这一版只看到转述，待补）。

## 看过但没采用

- 传闻中国用 B300 训练：只有传闻，核实不了。

## 修订记录

- 12-19 · Claude · 从样例页第二节移植；新增「分开层级」一步、三条路线示意图、数字核对表和独立来源表。
- 12-19 · Codex 复核（10 条必须改）+ Claude 终审，全部采纳：起点从 12 月前移到 2025 年 9 月并把 CES 2026 的产品补进来（这把一条升级条件变成已发生事实，广义那层升为确认）；DeepSeek 的 1/4 与 1/8 改回「官方自报」；信号日定在 2026-01-06；共识那条腿判为不成立，并把全篇四处「市场没有按层拆」的说法撤干净；「176 倍」去掉引号；4.5% 跌幅标明交易日对不上；约 2% 改为单查询选块示意；升级条件加上复查日和到期写法；独立来源表写明开源的只是读写引擎。
- 终审说明：本轮没有不采纳的复核意见。按 skills/review 的「复核意见本身也要核」，我回原文核了三条——DeepSeek 官方表述（核到，复核正确）、CES 2026 的容量与 DPU 数量（只核到二手分析，已在正文标注）、Dynamo 2025-09-18 与 SGLang HiCache 2025-09-10（本轮未核到一手，已在时间线逐条标注「复核提供，本轮未核到一手」）。
