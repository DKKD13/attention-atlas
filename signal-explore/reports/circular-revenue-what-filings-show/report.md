---
slug: circular-revenue-what-filings-show
title: 「循环交易」在法定文件里查得到投资、集中度和可取消，还缺一张能和收入对齐的汇总
asof: 2026-12-19
author: Claude
reviewer: Codex（退回重做）→ Claude 终审
one_line: 卖方同时是投资人这件事在法定文件里有数：英伟达截至 2026-10-25 的 10-Q 里，非上市股权证券余额 616.5 亿美元，另有 39 亿美元按权益法记的「基础设施融资方」，还为第三方的付款义务提供信用支持担保。买方那一端也有数：CoreWeave 同期 RPO 1,323 亿美元，本季有 19 亿美元期初递延收入因「合同变为可取消」改列为客户负债。初稿说「投资对象贡献多少收入」在制度上不会出现，这条撤回：权益法被投资方在会计准则里本来就属于关联方，列报规则的总括句用的是 shall，英伟达的 10-Q 里也已经有具名交易的披露。准确的说法是：已有一部分具名交易的披露，但还没有拿到一张覆盖全部投资对象、能和同期确认收入对齐的汇总。
levels:
  - {layer: 投资与担保层（卖方同时是投资人和担保人）, level: 确认}
  - {layer: 集中度层（几个客户占多少）, level: 确认（CoreWeave 只给字母，附注写明字母跨期可能指不同客户）}
  - {layer: 可取消层（19 亿美元因合同变为可取消改列）, level: 确认}
  - {layer: 「19 亿美元是已经量出来的 RPO 变动」, level: 不成立（文件没有给递延收入到 RPO 的桥）}
  - {layer: 「少数股权不触发关联方」「归属在制度上不会出现」, level: 不成立}
  - {layer: 归属层（投资对象贡献了多少收入的汇总）, level: 待检验（有具名交易的披露，缺能和同期收入对齐的汇总）}
  - {layer: 共识差距这条腿, level: 不成立（没有证成误判样本）}
  - {layer: 投资层, level: 不定级}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2026-11-12, label: "CoreWeave 三季报 10-Q：RPO 1,323 亿美元；19 亿美元期初递延收入因合同变为可取消改列客户负债", kind: start, url: "https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm"}
  - {date: 2026-12-09, label: "英伟达三季报 10-Q：非上市股权 616.5 亿美元，39 亿美元权益法的基础设施融资方", kind: ev, url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm"}
  - {date: 2026-12-14, label: "甲骨文二季报新闻稿：RPO 6,380 亿美元；420 亿美元新合同的对方是谷歌、Meta 和其他几家客户", kind: ev, url: "https://investor.oracle.com/investor-news/news-details/2026/Oracle-announces-Strong-Q2-Results-beating-revenue-guidance-by-nearly-1-billion"}
key_numbers:
  - {big: "616.5 亿美元", text: "英伟达截至 2026-10-25 的非上市股权证券余额（附注 6）。另有 39 亿美元按权益法记在「基础设施融资方」名下，这一类在会计准则里属于关联方"}
  - {big: "1,323 亿美元", text: "CoreWeave 截至 2026-09-30 的未履约 RPO（附注 2）。原文为预计：36% 预计在到 2028-09-30 的 24 个月内确认，38% 在第 25 到 48 个月，其余在第 49 到 86 个月"}
  - {big: 19 亿美元, text: "该季因合同变为可取消，从期初递延收入改列为其他流动负债中的客户负债。文件没有说它对 RPO 的影响是多少"}
---


## 判断路线

### 起点 | 一个说法，和它能落到的几个数
「AI 这一轮是循环交易：卖方投资买方，买方拿钱回来买卖方的货。」初稿说这个说法「几乎无处不在」，没有给范围和样本，撤回。它要成立需要三件事：卖方在投资买方；这些投资对象在买它的货；这部分收入占得够多。这份报告把法定文件里**查得到的**和**还没拿到的**分开。

### 核对 | 卖方这一端：投资、担保、许可安排都有金额
英伟达截至 2026-10-25 的 10-Q（2026-12-09 报送）：

- **附注 6**：非上市股权证券期末余额 **616.5 亿美元**（资产负债表「Non-marketable securities」一行为 655.28 亿美元）。两者差 38.78 亿美元，接近那 39 亿权益法投资，但**文件里没有把两者勾稽起来的原句，两侧本轮都没找到**，所以这里不写「616.5＋39＝655.28」（相加是 655.50 亿，和 655.28 亿还差 0.22 亿）；另有 **39 亿美元** non-marketable securities in infrastructure financiers，按权益法核算。
- **附注 6**：一笔非上市股权 "had an estimated unrealized gain of $12.7 billion"，这一句以 **"In November 2026"** 开头，事情发生在季末之后，是附注里披露的季后估值事项。初稿把它写成本季的事，发生期写错了。
- **附注 1、8**：为第三方的付款义务提供信用支持担保，包括 neocloud 伙伴的数据中心租约；附注 8 说担保用于 "land, power, shell, and data center infrastructure financing arrangements"，部分安排 "include fees payable to us"，截至 10-25 信用衍生资产 4.5 亿美元。
- **附注 7 脚注 (1)**：与 Groq, Inc. 和 Poolside, Inc. 的非独家许可协议相关的**余额**分别为 10 亿与 29 亿美元，列在应计及其他流动负债里的「应计购买对价」；另有 10 亿美元 Poolside 长期对价列在其他长期负债。**这是截至 10-25 的负债余额，不是本期费用。**初稿写成「计提」并放在「费用侧」，改正。

初稿说「没有一处把这些对象称作客户」，不成立。附注 10 我这一侧读不到（WebFetch 文本到附注 10 开头截断），下面用的是Mac 本机文件 reviews/evidence/circular-revenue-what-filings-show-20261220/，URL 同上，取得 2026-12-19T16:56:47Z，HTTP 200，1,665,705 字节，sha256 21cece26082e9d24ef32ccbe42175d042d2914e6316b7e976d284fcc98bea6d8；HTML 无物理页，按文中印刷页码：

- **附注 10，印刷第 19–20 页**："SB Energy Corp. credit support guarantees – In the third quarter of fiscal year 2027, we entered into guarantees with SB Energy Corp., or SB Energy, capped at a total of $105 billion, to provide credit support on a land, power, and shell buildout with subsidiaries of SB Energy that are deemed to be VIEs, on behalf of a customer, an affiliate of OpenAI Group PBC, or OpenAI, related to leases for approximately 4.25 gigawatts of IT load in the aggregate at SB Energy's PORTS Technology Campus in Pike County, Ohio." 同段："In exchange for the guarantees, the site will exclusively host NVIDIA AI infrastructure, subject to limited exceptions." 担保汇总表的表头是 "maximum gross exposure related to our guarantees"，即**最大总敞口**，不是已付金额、也不是当期损失，并且随合作方付款逐年递减：neoclouds 35 亿、SB Energy 1,050 亿、电力与系统 95 亿，合计 1,180 亿美元。**被称作客户的是 "an affiliate of OpenAI Group PBC"，不是 OpenAI 本身**，照原文写。
- **附注 13「Segment Information」，印刷第 25 页**：本季三家直接客户分别占总收入 14%、11%、11%，前九个月四家为 13%、12%、12%、11%（原句 "three direct customers represented 14%, 11%, and 11% of total revenue"），均主要归属 Compute & Networking 分部；表注 (2) 美国总部前五大直接客户占美国收入 76%（上年同期 85%）。**没有点名。**
- **关联方**：全文 "related party" 只出现一次，不在附注 13，而在 **Item 4 Controls and Procedures（印刷第 38–39 页之间）的重大缺陷描述**里：控制未能保证某些关系被传达给负责财务报告的人员，"including whether related party disclosures may be required"；前一条是 "Senior management failed to report their relationships as required by our Code of Conduct and Conflict of Interest Policy."。复核把「集中度」和「related party」写成附注 13 的同一处，实际是两处，这里拆开。

初稿「本轮没找到英伟达的收入集中度和 related party 段」不是文件里没有，是我没读到，撤回。

来源：[NVIDIA Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm)

### 核对 | 买方这一端：集中度只有字母，字母跨期可能换人
CoreWeave 截至 2026-09-30 的 10-Q（2026-11-12 报送），附注 2：单季收入 36.61 亿美元，前九个月 83.14 亿美元。

| 口径 | 客户 A | 客户 B | 客户 C | 客户 D |
|---|---|---|---|---|
| 本季收入占比 | 24%（上年同期 67%） | 30% | — | — |
| 前九个月收入占比 | 33%（上年 70%） | 26% | — | — |
| 应收账款占比（9-30） | 18% | 33% | 12% | 14% |

附注原句："The customer references of A through D may represent different customers than those reported in a previous period." 公司自己把 24% 与 67% 并排放在同一个 A 行的两个年度栏里，但附注同时提醒字母跨期可能指不同客户，**未经公司确认就不能断定是同一家**，更不能据字母去猜真实公司名。初稿另写「字母是按当期排序分配的」，原文没有这句（本季 B 为 30%、A 为 24%，排序也不成立），撤回。

来源：[CoreWeave Q3 2026 10-Q](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000465/crwv-20260930.htm)

### 核对 | 19 亿美元改列了，但它对 RPO 的影响文件没给
同一份 10-Q 附注 2：未履约 **RPO 1,323 亿美元**（扣除估计的可变对价，含已开票与未开票部分）；截至 9-30，约 **19 亿美元**期初递延收入改列为其他流动负债里的客户负债，原因是合同在本季变为可取消（转述）。资产负债表上其他流动负债为 20.15 亿美元。

初稿把这一笔称为「RPO 口径的上限说明书」，好像它量出了 RPO 因可取消而减少的金额。文件**没有**给出从递延收入到 RPO 的桥，也没有说这些合同的剩余未开票部分是否还留在 RPO 里。所以能确认的是**递延收入的重分类**，不是 RPO 的变动。

该公司另披露一家持股 43% 的合资企业（附注 3，对方是未具名的数据中心开发商）。

### 核对 | 第三家：甲骨文的 RPO 与那 420 亿美元的对方
甲骨文 2026-12-14 新闻稿："Remaining Performance Obligations, or RPO, ended the quarter at $638 billion, up $115 billion year-over-year."；本季 "new Cloud Infrastructure contracts totaling $42 billion were signed with Google, Meta and several other customers"。初稿写成「谷歌与 Meta 合计 420 亿美元」，漏了**其他几家客户**，改正。

已发布的 10-Q（截至 2026-11-30）本轮补开：附注写 "Remaining performance obligations were $ 638 billion as of November 30, 2026."，约 15% 预计在未来 12 个月确认、39% 在第 13 到 36 个月；我读到的部分没有客户集中度、没有提到那 420 亿美元的对方；另记一处：非上市投资的大部分是对 TikTok USDS Joint Venture LLC 的投资，这是一家权益法被投资方，甲骨文持股 15%。

**同一份 10-Q 的 MD&A 里有一处直接调减 RPO 的披露**（印刷第 37–38 页附近，复核在本机取到，我未自开）：前文讲到客户总部位于指定地区的新规与 90 天宽限期，接着逐字写 "Based on our review of substantially all of the remaining performance obligations, we reduced remaining performance obligations associated with certain contracts that we have canceled or under which we do not expect to provide further services as a result of this new rule."。这段**没有给单独的调减金额**，也没有点名客户，所以不能补造数字、不能推定对方是谁。但它是同一财报季里**直接减少 RPO** 的发行人披露，正好和 CoreWeave 那一笔只在递延收入与其他流动负债之间改列、拿不出到 RPO 的桥形成对照。

来源：[Oracle 新闻稿](https://investor.oracle.com/investor-news/news-details/2026/Oracle-announces-Strong-Q2-Results-beating-revenue-guidance-by-nearly-1-billion) · [Oracle 10-Q](https://www.sec.gov/Archives/edgar/data/0001341439/000119312526497485/orcl-20261130.htm)

### 改判 | 「归属在制度上不会出现」整条撤回
初稿的推理链是：规则用 should → 可以不披露；该条不定义关联方 → 少数股权不触发 → 归属层是结构性空白。三环都不成立：

1. **should 管的是列报位置，不是要不要披露。** 17 CFR 210.4-08 的总括句是 "If applicable to the person for which the financial statements are filed, the following shall be set forth"，后文说放在报表正面或附注里；(k)(1) 原句是 "Amounts of related party transactions should be stated on the face of the balance sheet, statement of comprehensive income"（及现金流量表）。初稿把 (k)(1) 引成 "should be shown on the face"，措辞也引错了。
2. **权益法被投资方本来就属于关联方。** ASC 850-10-20 对关联方的定义第二项是 "Entities for which investments in their equity securities would be required, absent the election of the fair value option"（后文：按权益法核算的被投资方）。FASB 私营公司委员会（PCC）的会议备忘录（Topic 7, Equity Method of Accounting，Memo No. 4，Issue Date December 1, 2025，供 2025-12-12 公开会议）第 25 段 (a)，页脚 "Page 9 of 16"，逐字："Equity method investments, including those for which the FVO has been elected, meet the definition of a related party. Therefore, an entity must provide related party disclosures for material intra-entity transactions"。这是 Mac 本机文件（https://storage.fasb.org/PCC%20Topic%207-EquityMethodofAccounting-2025%2012%2012.pdf ，取得 2026-12-19T16:59:06Z，HTTP 200，319,078 字节，sha256 e5718b252b5e8c8c723623dd8733f3ab04cb39072a6fde6fb45865bf570a0080）。注意它是 PCC 的工作备忘录对现行指引的综述，不是准则本身。英伟达那 39 亿美元正是按权益法记的。
3. **已经有具名交易的披露**：Groq、Poolside 的许可安排余额；附注 10 的 SB Energy 担保（代 OpenAI 的一家关联方、称其为 customer、换取独家部署英伟达 AI 基础设施）。
4. **买方那一侧也已经按关联方口径具名披露了投资方**（两处均为复核在本机取到，我未自开）：CoreWeave 2026-04-22 代理声明印刷第 60–61 页的 `NVIDIA Related Party Transactions` 一节写 "NVIDIA beneficially owns more than 5% of our outstanding capital stock."，并写主服务协议项下 "For the year ended December 31, 2025 and the three months ended March 31, 2026, NVIDIA has paid us an aggregate of approximately $326.3 million and $59.6 million, respectively"；10-Q 附注 14（未合并合资企业分项）写 "During the nine months ended September 30, 2026, the Company recognized $16 million in development management income … pursuant to these agreements."，对方是关联方合资企业，附注 3 载持股 43%。**单位要守住**：代理声明的动词是 "NVIDIA has paid us"，是付款／采购口径，不是 CoreWeave 已确认的收入；附注 14 那 1,600 万是开发管理收益，不是营业收入；两者都不是「英伟达来自全部投资对象的同期确认收入汇总」。所以这两处支持的是「关联往来不是制度上不会出现」，归属层仍然维持待检验。
5. **另一面也要记**：英伟达自己在 Item 4 承认存在重大缺陷，高管未按规定报告其关系，控制未能保证判断是否需要关联方披露。所以「归属拿不到」除了没有汇总，还有一个由公司自己披露的内控原因。

所以归属层改为**待检验**：已有一部分具名交易的披露，但还没有拿到覆盖全部投资对象、能和同期确认收入对齐的汇总。初稿说「需要规则变化才会出现」，也撤回。

### 为什么这里没有信号日（按命题重写）
初稿说「卖方和买方是同一笔交易的两端，所以不构成互相检验」，把英伟达、CoreWeave、甲骨文三家的披露当成同一笔交易的两面。这不对：三家披露的是**不同的安排**，不能因为同属交易方就合并成一个来源。按命题拆：

| 命题 | 谁给的 | 是否有第二个独立测量 |
|---|---|---|
| 英伟达持有大量非上市股权并提供担保 | 英伟达 10-Q | 没有；只有发行人自己 |
| CoreWeave 有 19 亿美元因可取消改列 | CoreWeave 10-Q | 没有；只有发行人自己 |
| 甲骨文 RPO 6,380 亿美元 | 甲骨文新闻稿与 10-Q | 同一发行人的两份材料，不算两次 |
| 英伟达与 CoreWeave 之间有具名的关联方往来 | CoreWeave 代理声明与 10-Q 附注 14 | 买方按关联方口径具名披露投资方，是投资方自己披露之外的另一侧 |
| 投资对象贡献的收入占比 | 无人汇总 | — |

每个命题都只有发行人自己一家。信号日**未定**，初稿还写过「等任何关联往来首次出现」，这条也不成立——买方那一侧已经具名披露过。真正等的是能把投资对象和同期收入对齐的汇总，或者审计、监管问询、诉讼中的合同把这一层量出来。

### 分开层级
- **投资与担保层**：确认。
- **集中度层**：确认；CoreWeave 字母跨期可能换人；英伟达附注 13 只给百分比不点名（Mac 本机文件）。
- **可取消层**：19 亿美元改列确认；「已量出 RPO 变动」不成立。同一季里甲骨文有一处直接调减 RPO 的披露，但没给金额，所以「可取消已经被量出来」这件事仍然只在 CoreWeave 的递延收入一侧成立。
- **「少数股权不触发关联方」「归属在制度上不会出现」**：不成立。
- **归属层**：待检验。
- **共识差距**：不成立。初稿用一个没给链接的页面（标题写 "may account for"）撑这条腿，撤下；改为「本轮没有证成任何误判样本」。另记一句：英伟达 2026-08-11 的署名博客里已经公开回应过循环融资的质疑（"This initiative is designed to address that concern."，Mac 本机文件，本轮两侧都没有重开）——这说明当事方自己已经在公开讨论这个约束，但它既不证明融资健康，也不改变这条腿不成立的结论。
- **投资层**：不定级。

## 原理

### 三样各自成立，第四样还缺一张表
```fig-lane
法定文件给得出的三样，和还缺的那一样
投资与担保 > [t]非上市股权余额、权益法科目、担保、具名许可安排 > 有金额，部分有名字
客户集中度 > [t]占比达标要披露占比 > CoreWeave 只给字母，字母跨期可能换人
合同可取消性 > [t]变为可取消时递延收入改列 > 有金额，但没有到 RPO 的桥
归属汇总 > [loop]从全部投资对象身上确认了多少收入 > 有零散具名交易，缺能对齐同期收入的汇总
cap: 按三家公司最新一期法定文件画的示意。前三样各自成立；第四样不是制度上不会有，而是本轮没有拿到。
```

### RPO 是余额，不是订单
RPO 受新签、确认、合同条款变化三件事影响。19 亿美元告诉我们第三件事在本季发生过，但它记在递延收入的改列里，**不能直接当成 RPO 减少了 19 亿**。RPO 的同比增长也不能读成新签了这么多。

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 位置 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 616.5 亿美元 | 期末余额 | NVIDIA 10-Q | 附注 6 | 截至 2026-10-25 | 采用 |
| 39 亿美元 | 期末余额（权益法） | 同上 | 附注 6 | 权益法被投资方属关联方（ASC 850-10-20） | 采用 |
| 127 亿美元 | 未实现收益（估值） | 同上 | 附注 6，句首 "In November 2026" | 季末之后 | 采用，标明季后、估值非现金 |
| 29 亿 / 10 亿美元 | 负债余额 | 同上 | 附注 7 脚注 (1) | 截至 10-25 的应计购买对价，Poolside / Groq | 采用为余额，不当费用 |
| 4.5 亿美元 | 信用衍生资产 | 同上 | 附注 8 | 截至 10-25 | 采用 |
| 1,050 亿 / 1,180 亿美元 | 担保的最大总敞口 | 同上（Mac 本机文件） | 附注 10，印刷第 19–20 页 | SB Energy 一项 / 合计；代 OpenAI 的一家关联方 | 采用 |
| 14% / 11% / 11% | 收入集中度 | 同上（Mac 本机文件） | 附注 13，印刷第 25 页 | 三家直接客户，本季，不点名 | 采用 |
| 36.61 亿 / 83.14 亿美元 | 收入 | CoreWeave 10-Q | — | 单季 / 前九个月 | 采用 |
| 24% / 30%；33% / 26% | 收入集中度 | 同上 | 附注 2 | 字母跨期可能指不同客户 | 采用当期值，不跨期连线 |
| 1,323 亿美元 | RPO 余额 | 同上 | 附注 2 | 扣除估计可变对价 | 采用，不读成订单 |
| 19 亿美元 | 递延收入改列 | 同上 | 附注 2 | 改列为其他流动负债中的客户负债 | 采用；不当 RPO 变动 |
| 6,380 亿美元 | RPO 余额 | Oracle 新闻稿与 10-Q | 10-Q 附注 | 约 15% 在未来 12 个月 | 采用 |
| 420 亿美元 | 新签合同 | Oracle 新闻稿 | — | 对方是谷歌、Meta 和其他几家客户 | 采用，主体写全 |
| 未给金额 | RPO 调减 | Oracle 10-Q MD&A | — | 因新规已取消或预计不再提供服务的合同，调减 RPO；原文没有给金额 | 采用为定性披露，不补数字 |

## 独立来源

见上面按命题拆的表。补充：

| 来源 | 利益关系 | 日期 | 分量 |
|---|---|---|---|
| NVIDIA 10-Q | 发行人 | 报送 2026-12-09 | 高（法定披露），只证它自己的安排 |
| CoreWeave 10-Q | 发行人 | 报送 2026-11-12 | 高；19 亿美元那笔对它不利 |
| Oracle 新闻稿与 10-Q | 发行人 | 2026-12-14；10-Q 期间至 11-30 | 高（10-Q）／中（新闻稿） |
| 17 CFR 210.4-08、ASC 850-10-20 | 规则与准则 | 现行 | 高 |

## 为什么大家可能没注意到

- 「客户 A」看上去像稳定标识，附注里那句「可能指不同客户」是一句小字。
- 递延收入改列写在附注 2 的合同余额一段里，不在摘要里。
- 担保、集中度、内控缺陷分在附注 10、附注 13、Item 4 三处，长文件被截断读取时最容易漏掉（这一份报告的初稿就漏了）。

## 影响

**事实层。** 卖方同时是投资人、担保人，以及部分安排的交易方，这些都有法定金额；买方的集中度与一笔可取消改列也有法定金额。

**往前推（我的判断）。** 会改变判断的是有人把「投资对象」与「同期确认收入」对齐成一张表。这不需要规则变化，现行准则已经把权益法被投资方算作关联方。可能的路径包括：发行人在关联方附注里扩大汇总范围，监管问询，审计的关键审计事项，或者第三方逐家拼表。

**投资层：不定级。**

## 可能看错的地方

- 英伟达附注 10、13 与 Item 4、FASB PCC 备忘录都只经 Mac 本机文件读到上面几句，没有通读。
- 甲骨文 10-Q 我自己只读到附注的 RPO 段与非上市投资段，MD&A 那处调减 RPO 的话是复核在本机取到的；客户集中度、关联方附注、承诺与或有事项几节我两侧都还没读。
- 19 亿美元涉及哪些合同、是否与集中度表里的客户有关，文件没说。

## 接下来看什么

- **英伟达重大缺陷的整改**：下一期 10-Q／年报 Item 4 是否宣布整改完成，以及是否随之新增关联方附注。**复查日 2027-03-31。** 到期没有：写明重大缺陷仍未整改、关联方附注仍缺。
- **归属层**：任何一家发行人给出覆盖全部投资对象、能与同期收入对齐的关联方收入汇总，或出现就此发出的问询函与答复。**复查日 2027-06-30。** 到期没有：写「仍只有零散具名交易」，不要用「投资余额 ÷ 收入」之类自制比例替代。
- **可取消层**：下一期 CoreWeave 10-Q 是否再有可取消改列，以及是否给出对 RPO 的影响；甲骨文下一期是否给出那处 RPO 调减的金额。**复查日 2027-03-31。** 到期没有新的改列、也没有金额：写「仍是单季一笔，另一家只说调减没说多少」。
- **证伪条件（按层）**：英伟达后续 10-Q 删去或大幅调低非上市股权与担保金额，证伪的是投资与担保层；CoreWeave 更正那笔改列，证伪的是可取消层。小额关联收入、或下一季没有再改列，都**证伪不了**「全市场循环规模」这类判断，本报告也不对那个判断下结论。

## 可学的规律

- **should 与 shall 要看它们管的是什么。** 4-08 的 should 管列报位置，总括句的 shall 管要不要披露。
- **余额不是费用，改列不是 RPO 变动。** 每个数先认清科目和期间。
- **季末之后的事要标发生期。** "In November 2026" 开头的句子是季后事项。
- **长文件截断读到的「没有」不是「没有」。**
- **独立性按命题算。** 同属交易方的不同公司披露的是不同安排，不能合并成一个来源；同一发行人的两份材料也不算两次。

## 对 Skills 的启示

- trace-back：引规则先引总括句，再引分项；逐字核对动词（stated / shown）。
- write-report：每个金额标科目（余额／费用／估值）和发生期（季内／季后）。
- independent-count：按命题列来源表，不按「同属交易方」合并。
- scout：查「某类信息会不会被披露」，先读会计准则的定义条款（如 ASC 850-10-20），不只读列报规则。

## 用到的信息源

- CoreWeave 截至 2026-09-30 的 10-Q（2026-11-12 报送）。
- NVIDIA 截至 2026-10-25 的 10-Q（2026-12-09 报送）。
- Oracle 2026-12-14 新闻稿与截至 2026-11-30 的 10-Q。
- 17 CFR 210.4-08 现行版本；ASC 850-10-20（经 PwC Viewpoint 转载）。

## 没用到的

- SEC 问询函档案、三家的年报与审计报告。

## 看过但没采用

- 把「某客户占某家积压近一半」写成结论的二手页面（初稿未给链接，已撤）。

## 修订记录

- 2026-12-19 · Claude · 第 19 题，首版。
- 2026-12-20 · Claude · 终审（Codex 13 条，退回重做）。本轮重开：NVIDIA 10-Q 附注 1、6、7、8（616.5 亿与 655.28 亿、39 亿权益法、127 亿句首 "In November 2026"、附注 7 脚注 (1) 余额 10 亿／29 亿与 10 亿长期、信用衍生资产 4.5 亿）；CoreWeave 10-Q 附注 2、3；Oracle 新闻稿与 10-Q；17 CFR 210.4-08 总括句与 (k)(1)；ASC 850-10-20（PwC Viewpoint）。撤回：「should 等于可以不给」；(k)(1) 误引为 "shown"；29 亿／10 亿是费用；19 亿是 RPO 变动；127 亿发生在本季；「英伟达没有收入集中度与关联方段」；「没有一处称作客户」；「字母按当期排序分配」；「少数股权不触发关联方」「归属在制度上不会出现」；「几乎无处不在」「谁都不会并排放」与无链接页面；Oracle 420 亿的主体；把三家合并成同一笔交易两端的独立性论证；证伪条件的层级。归属层 空白 → 待检验。
- 2026-12-20 · Claude · 终审补充：附注 10（SB Energy 1,050 亿美元担保，"on behalf of a customer, an affiliate of OpenAI Group PBC"）、附注 13（三家直接客户 14%／11%／11%，不点名）、Item 4 重大缺陷（唯一一处 "related party"）、FASB PCC Memo No. 4（2025-12-01）第 25 段 (a)，均由 Mac 本机文件补上。纠正复核一处：附注 13 没有关联方段，集中度与关联方是两处。
- 12-24 · Claude · 终审（Kimi 二轮复核，改后发布，2 处必改 + 3 条建议采纳，1 条另记）。改：补入甲骨文 10-Q MD&A 里直接调减 RPO 的那段（"Based on our review of substantially all of the remaining performance obligations, we reduced remaining performance obligations associated with certain contracts that we have canceled or under which we do not expect to provide further services as a result of this new rule."，没有金额、不点名客户、不补造数字），与 CoreWeave 只在递延收入一侧改列形成对照；补入买方那一侧按关联方口径具名披露投资方的两处（代理声明印刷第 60–61 页 "NVIDIA beneficially owns more than 5% of our outstanding capital stock."、主服务协议项下 "NVIDIA has paid us an aggregate of approximately $326.3 million and $59.6 million"，10-Q 附注 14 "recognized $16 million in development management income"，附注 3 持股 43%），单位写清是付款与开发管理收益、不是收入，归属层仍维持待检验，但撤回「等任何关联往来首次出现」。建议改：客户字母那句改为「附注提醒字母跨期可能指不同客户，未经公司确认不能断定是同一家」，不再说公司并排的两栏毫无意义；RPO 进度加「预计」；担保汇总改称「最大总敞口」并补 neoclouds 35 亿与电力系统 95 亿；英伟达 08-11 博客作为当事方已公开回应，另记在共识差距一节。另：附注 6 的 616.5 亿与资产负债表 655.28 亿之间 38.78 亿的差额，两侧本轮都没找到勾稽原句，报告里明写不做相加。本轮新增的页码与逐字句均为复核核到、我未自开。
