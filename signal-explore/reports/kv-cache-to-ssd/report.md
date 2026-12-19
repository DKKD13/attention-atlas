---
slug: kv-cache-to-ssd
title: 推理时的 KV 缓存开始从高价显存搬到固态硬盘
asof: 2026-12-18
author: Claude（从 12-19 样例移植并拆细）
reviewer: 待复核
one_line: 每生成一个 token 要用的高价显存（HBM），正在三条独立的技术路线上同时变少。市场在 11 月把存储股一起卖，没有区分哪一层受益、哪一层受损。证据还缺 MiniMax 以外的复现，所以只算线索。
levels:
  - {layer: 世界层（每 token 的 HBM 用量下降）, level: 线索}
  - {layer: 投资层（SSD 受益、HBM 单位用量受损）, level: 线索}
  - {layer: 价格层, level: 另记}
window: 3 到 9 个月
signal_day: 未定（缺第二家复现）
timeline:
  - {date: 2026-09-11, label: DeepSeek V4.1 Flash 缩小 KV, kind: start, url: "https://stocktwits.com/news-articles/markets/equity/sk-hynix-samsung-shares-dip-in-korea-after-deep-seek-debuts-ai-tech-that-uses-less-memory-micron-san-disk-hold-up/cZtXBNqRBGe"}
  - {date: 2026-09-29, label: TrendForce：2027 优先评估 8 层 HBM, kind: ev, url: "https://eetimes.itmedia.co.jp/ee/articles/2609/30/news066.html"}
  - {date: 2026-11-18, label: TrendForce 首尔路演, kind: ev, url: "https://www.techtimes.com/articles/331031/20261118/trendforce-hbm4-contract-prices-2027.htm"}
  - {date: 2026-12-08, label: Bernstein 下调 SK 海力士目标价, kind: ev, url: "https://www.finanztrends.de/news/sk-hynix-aktie-bernstein-drueckt-kursziel-kraeftig-runter/"}
  - {date: 2026-12-09, label: MiniMax 开源 MFlashKV, kind: ev, url: "https://www.marktechpost.com/2026/12/09/minimax-mflashkv-ssd-kv-cache-engine/"}
key_numbers:
  - {big: 3 条, text: 独立的技术和产业路线同时在压低每个 token 要用的 HBM（缩小 KV、少叠层、KV 下放 SSD）}
  - {big: 约 2%, text: 稀疏注意力每生成一步只读的历史 KV 比例（MiniMax-M4 每层 128 块 × 16 token）}
  - {big: 99.3% / 99.4%, text: 媒体拼在一起的两个数：前者是吞吐比，后者是每 GB 成本降幅}
---

## 判断路线

### 起点 | 先注意到显存这个话题，是因为两条观察和上一个题
研究 agent 的观察 #12 说循环模型能把权重显存从 21.34GB 降到 0.31GB（量子位转述、报告已撤回）；观察 #21 是 SemiAnalysis 拆 Trainium3 时讲 HBM 怎么分配；再加上「推理离开文字」那一题里「循环架构权重显存不变」。我想知道：推理时最占显存的部分有没有在变。这一步只有方向，没有证据。

来源：Atlas 图谱 11-29 版观察 #12、#21（项目内部）；[SemiAnalysis, Trainium3](https://newsletter.semianalysis.com/p/trainium3-inferencex)

### 升级 | 搜 KV 缓存的新闻，看到 MiniMax 开源 MFlashKV，同期存储股下跌
媒体标题是「速度达到 HBM 的 99.3%，成本便宜 176 倍」。12-09 SanDisk 跌 4.5%，报道把两件事连在一起。一个开源项目能被拿来解释股价，说明市场在意这个方向。这一步升级的理由是「有能跑的代码」，不是股价。

来源：[MarkTechPost, 12-09](https://www.marktechpost.com/2026/12/09/minimax-mflashkv-ssd-kv-cache-engine/)；[coinotag（只看到摘要）](https://en.coinotag.com/sandisk-falls-4-5-percent-minimax-mflashkv-ssd-memory)

### 核对 | 回到 MiniMax 原论文和博客，发现媒体把两个数字拼在了一起
99.3% 是吞吐：KV 放得进 HBM 的条件下，SSD 方案每秒约 3.85 万 token，全 HBM 方案约 3.88 万。99.4% 是成本：按 2026 年 11 月均价，国产 SSD 每 GB 比 HBM 便宜约 99.4%，媒体换算成「176 倍」。论文写明了前提：依赖稀疏注意力，而且要继续训练；直接套用时检索准确率从 81.8% 掉到约 70% 到 75%。测试只在 MiniMax 自己的环境、一个模型上做。

> 「便宜 176 倍、速度不变」听起来像替代 HBM。原文的意思是：在一类特定模型上，冷的 KV 可以放到便宜得多的地方，速度损失很小。适用面比标题窄得多。

来源：[arXiv 2612.09588](https://arxiv.org/pdf/2612.09588)；[MiniMax 博客](https://minimax.io/blog/mflashkv-open)；[GitHub 仓库](https://github.com/MiniMax-AI/MFlashKV)（MIT 许可，约 3,000 星，页面上没有 vLLM 或 SGLang 集成）

### 往回追 | 同样的方向 9 月就出现过两次
9-11 DeepSeek 发布 V4.1 Flash，说 KV 缓存变小、所需 HBM 和 SSD 都减少，三星和 SK 海力士当天跌超 3%。流传的「HBM 降 75%、SSD 降 87.5%」来自散户帖子，不是 DeepSeek 原话。9-29 TrendForce 说许多 GPU/ASIC 厂 2027 年会优先评估 8 层 HBM（少叠几层），原因是 HBM 短缺和系统成本，终端需求没有下降。到这里，三条独立路线凑齐了：模型侧缩小 KV、芯片侧少叠层、系统侧把 KV 下放到 SSD。

来源：[Stocktwits, 9-11](https://stocktwits.com/news-articles/markets/equity/sk-hynix-samsung-shares-dip-in-korea-after-deep-seek-debuts-ai-tech-that-uses-less-memory-micron-san-disk-hold-up/cZtXBNqRBGe)；[EE Times Japan, 9-30](https://eetimes.itmedia.co.jp/ee/articles/2609/30/news066.html)

### 找共识 | 看卖方和供给侧怎么讲
TrendForce 11-18 首尔路演：HBM4 现价 $2.05/Gb，2027 年 $3 到 5.50；HBM 占 DRAM 晶圆从 23% 升到 30%；美光 FY27 产量 75% 已锁定；2027 年 DRAM 没有一个季度预测下跌；新产能 2028 年才有量。Bernstein 12-08 把 SK 海力士目标价从 270 万韩元下调到 160 万，理由是 NAND 6 个月内、DRAM 12 个月内价格见顶。11 月 SanDisk 跌近 38%，美光跌约 22%，SK 海力士美股跌 15%。

> 卖方讲的是价格周期，没有人把账拆到「每个 token 用多少 HBM、多少 SSD」。而 MFlashKV 那天，按道理该受益的 SSD 厂反而跌了。这是我看到的口径差异（我的观察，没有系统统计卖方报告）。按「找共识」那条规则，我拿不出任何一群人、任何一句话真的因此误判，所以只能写成：**已确认存在口径差异，尚未证实有人因此误判**。替代解释有两个，都比「市场看错了」更省事：一是 SSD 厂当天下跌更可能是 NAND 价格见顶的周期判断（Bernstein 12-08）压过了一篇论文；二是市场可能已经知道 KV cache 会下沉，只是认为它影响出货结构要很久。

来源：[TechTimes, 11-18](https://www.techtimes.com/articles/331031/20261118/trendforce-hbm4-contract-prices-2027.htm)；[finanztrends, 12-08](https://www.finanztrends.de/news/sk-hynix-aktie-bernstein-drueckt-kursziel-kraeftig-runter/)；[MT 新闻, 12-08](https://www.mt.co.kr/en/industry/2026/12/08/2026120816083047836)；[Stocktwits, 12-01](https://stocktwits.com/news-articles/markets/equity/mu-sndk-skhy-analyst-favors-sk-hynix-memory-prices-climb-2028-peak/cNP6Rv4R986)

### 压住层级 | 只算线索，不算信号
需求结构变化的证据只有一家公司的代码和论文，加上厂商「在评估」。没有 MiniMax 以外的人复现或采用。SanDisk 的下跌也可能是担心国产 SSD 抢份额（MiniMax 用的就是国产 SSD），和技术方向无关。三条路线方向一致，但每条单独都不够硬。

### 分开层级 | 单位用量和总量是两件事
每 token 的 HBM 用量下降，不等于 HBM 总需求下降。上下文变便宜后会话会更长、并发会更多。同期还有相反方向的材料：每颗封装能放的 HBM 叠数在上升（见 backlog 题 hbm-stacks-per-package）。所以这里只判断「单位用量」，不判断总需求。

### 结论 | 线索。升级条件和证伪条件写清楚
世界在变：三条路线方向一致，但只有 MiniMax 一家有可运行的系统级证据。和共识的差距：卖方讲价格周期，没人按层拆每 token 的消耗；存储股被一起卖。能等到的结果：见「接下来看什么」。窗口 3 到 9 个月。

## 原理

### KV 缓存是什么
模型每读过一个 token，每一层都存一份 Key 和 Value 向量，后面的 token 要回头查，这就是 **KV 缓存**。它的大小随上下文长度和层数线性增长。agent 会话很长，MiniMax 测试用的 DeepSWE 会话平均提示 11.4 万 token。

### 为什么以前只能放在 HBM
普通的 **稠密注意力** 每生成一个 token 都要把整份 KV 读一遍，只能放在带宽最高的 **HBM**（叠在 GPU 旁边的高带宽显存）里。**稀疏注意力** 每步只挑一小部分历史块来看。MiniMax-M4 每层取 128 块、每块 16 个 token，也就是约 2,048 个 token 的 KV。用不到的大部分就可以放到便宜得多的 SSD 上。

```fig-grid
2 / 100
cap: 一段 11.4 万 token 的会话，稀疏注意力每步只读其中约 2% 的 KV（红格）。示意，比例来自 MiniMax-M4 的配置。
```

```fig-bars
HBM | 100 | 100 | hi
DRAM | 13 | 约 13
NVMe SSD | 0.6 | 约 0.6
cap: 每 GB 相对价格，HBM 记 100。HBM 对 SSD 来自 MiniMax 博客的 99.4%，DRAM 对 SSD 来自 MiniMax 论文的约 22 倍。两个数都是 MiniMax 给的。
```

### SSD 慢，怎么补
MFlashKV 用 **提前两层预取**：用第 ℓ-2 层的状态先算出第 ℓ 层要哪些块，趁这两层在计算，从 4 台机器上的 32 块 NVMe 把数据取回来。GPU 通过 RDMA 直接读硬盘，不经过 CPU。它同时支持英伟达 Hopper 及以上和华为昇腾 950。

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

| 数字 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|
| 99.3% | MiniMax 论文 | SSD 方案约 3.85 万 tok/s，全 HBM 约 3.88 万 | KV 放得进 HBM 的对照条件 | 采用，写明是吞吐比 |
| 99.4% / 「176 倍」 | MiniMax 博客；媒体换算 | 国产 SSD 每 GB 比 HBM 便宜约 99.4% | 2026 年 11 月均价 | 采用 99.4%，「176 倍」只作媒体说法 |
| 81.8% → 约 70% 到 75% | MiniMax 论文 | 不继续训练直接套用时的检索准确率 | 稠密到稀疏的直接切换 | 采用，作为前提条件 |
| HBM 降 75%、SSD 降 87.5% | 散户帖子 | 不是 DeepSeek 原话 | 无 | 不用 |
| HBM4 $2.05/Gb；2027 年 $3 到 5.50 | TrendForce 路演（TechTimes 转述） | 合约价 | 路演口径 | 作为共识证据 |
| 270 万 → 160 万韩元 | Bernstein（finanztrends 转述） | SK 海力士目标价 | 价格见顶判断 | 作为共识证据 |
| SanDisk 11 月约 -38% | 市场数据（Stocktwits 等） | 月度跌幅 | 价格层 | 只记在价格层 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| MiniMax（论文、博客、代码） | 系统实现 + 自测 | 自家模型和方案，宣传性 | 12-09 | 冷 KV 可放 SSD，速度损失小 | 中（可运行，但只有自测） |
| DeepSeek V4.1 Flash | 模型结构 | 自家模型 | 9-11 | KV 变小 | 中（只看到转述） |
| TrendForce | 产业调研 | 中立机构 | 9-29 | 厂商评估 8 层 HBM | 中 |
| TrendForce、Bernstein、美光 | 卖方和供给侧 | 各有立场 | 11-18 到 12-08 | 共识讲价格周期 | 共识证据，不算世界层 |

缺口：MiniMax 以外的复现或生产采用；推理框架（vLLM、SGLang）合入；云厂商或英伟达的 KV 存储层产品。

## 为什么大家可能没注意到

- 它看起来是一篇系统工程论文，前提条件（稀疏注意力、继续训练）又让它像是小众方案。
- 市场的主线是价格周期：短缺、合约价、何时见顶。存储被当成一个整体交易，没有按层拆。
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

- **升级条件**：MiniMax 以外有人在生产中跑 MFlashKV 或同类方案；vLLM、SGLang 合入 SSD 分层；英伟达或云厂商发布 KV 存储层产品；2027 年 HBM 合约里 8 层占比上升。
- **证伪条件**：下一代主流开源模型回到稠密注意力；第三方基准显示长会话下速度损失远大于论文；6 个月内没有任何框架采用。
- **要盯的材料**：MFlashKV 的 issue 和第三方基准；DeepSeek、Kimi 下一版是否做 SSD 分层；TrendForce 一月合约价；美光下次财报对 HBM 的指引。

## 可学的规律

- 工程论文改变了「消耗单位」（每 token 用多少显存）时，去看市场是不是把受益方和受损方一起卖了。方向对不上的地方就是差距。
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
