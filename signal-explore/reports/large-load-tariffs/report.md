---
slug: large-load-tariffs
title: 四个州把大负载单列成一个费率类别，而「居民电费里有多少归它」只有一个州算过
asof: 2026-12-19
author: Claude
reviewer: Codex
one_line: 俄亥俄、弗吉尼亚、明尼苏达、科罗拉多四家委员会，在各自独立、有对抗性听证的案子里给大负载定了同一类结构：单列费率类别、12 到 15 年合同、按合同容量计的最低账单、提前退出付清、信用担保。门槛不是同一个数（弗吉尼亚 25 兆瓦，明尼苏达 100 兆瓦自动适用、20 到不足 100 兆瓦有条件适用）。账单归因不是全空白：俄勒冈委员会的法定报告给了一家公用事业按类别重新分配后的结果（居民平均降 1.3%、数据中心升约 29%），但跨公用事业的完整归因仍然没有。
levels:
  - {layer: 制度层（大负载单列费率类别并承担退出风险）, level: 确认（四个州的原件）}
  - {layer: 账单层 · 单一公用事业的按类别影响, level: 确认（俄勒冈委员会的法定报告，仅 PGE 一家；Pacific Power 的 11 月决定是否也公布了居民百分比待核）}
  - {layer: 账单层 · 前瞻性的居民量化, level: 线索（佐治亚 PSC 说明页的 ≥$15/月承诺；路易斯安那 Entergy 预测的约 $100/年）}
  - {layer: 账单层 · 已实现的历史账单归因, level: 空白（本轮未取到任何一份）}
  - {layer: 系统通道的量级, level: 线索（只有一家独立市场监督方的反事实分析）}
  - {layer: 投资层（固定成本门槛是否改变选址）, level: 线索}
  - {layer: 共识差距这条腿, level: 不成立}
window: 6 到 12 个月
signal_day: 2025-11-25
timeline:
  - {date: 2025-07-09, label: "俄亥俄 PUCO 终局裁决：AEP Ohio 大负载费率（最低需量 85%，初始期＝爬坡期＋八年）", kind: start, url: "https://www.aepohio.com/company/about/rates/data-center-tariff/"}
  - {date: 2025-11-25, label: "弗吉尼亚 SCC 终局命令 PUR-2025-00058：新设 GS-5 类别，25 兆瓦且负荷率 75%、十四年合同", kind: sig, url: "https://npr.brightspotcdn.com/b6/ac/706130b64d2b8eee6a9832b97e48/20251125-virginiascc-dominionenergyruling.pdf"}
  - {date: 2026-05-18, label: "明尼苏达 PUC 公告：Xcel 大负载费率，15 年默认期、24 个月退出通知、80% 合同容量基数", kind: ev, url: "https://content.govdelivery.com/accounts/MNPUBUC/bulletins/417d139"}
  - {date: 2026-07-10, label: "俄勒冈 PUC 第 26-239 号命令，法定报告给出按类别重新分配后的费率影响（仅 PGE）", kind: ok, url: "https://www.oregon.gov/puc/forms/Forms%20and%20Reports/2026%20POWER%20Act%20Legislative%20Report.pdf"}
  - {date: 2026-07-27, label: "PJM 独立市场监督方：四次拍卖 294 亿美元＝容量市场总收费的 46.2%（反事实口径）", kind: ev, url: "https://www.pjm.com/-/media/DotCom/committees-groups/committees/mc/2026/20260727-web/item-02---marketing-monitoring-report---presentation.pdf"}
  - {date: 2026-12-11, label: "科罗拉多 PUC 第 26AL-0137E 号案审议结束：发电需量费提高到 20.78 美元/千瓦·月，书面裁决未出", kind: ev, url: "https://www.kiowacountypress.net/content/colorado-regulators-finish-deliberations-xcel-energys-large-load-tariff-data-centers"}
key_numbers:
  - {big: "25 兆瓦 + 75%", text: "弗吉尼亚 GS-5 的门槛：同一场地测量或合同需量 25 兆瓦，且负荷率至少 75%。门槛各州并不相同"}
  - {big: "46.2%", text: "PJM 独立市场监督方给的口径：四次拍卖里归因于数据中心负荷的 294 亿美元，占这四次容量市场总收费的 46.2%。这是反事实，不是电表读数"}
  - {big: "−1.3% / +29%", text: "俄勒冈委员会法定报告里 PGE 按类别重新分配后的平均费率变化：居民下降 1.3%，数据中心上升 29%。只覆盖一家公用事业"}
---

## 判断路线

### 起点 | 一个方向相反的裁决
2026-12-11，科罗拉多公用事业委员会结束了第 26AL-0137E 号案为期三天的审议，把 Xcel 大负载费率里的**发电需量费**提高到每千瓦·月 20.78 美元（Xcel 原本提的发电加输电需量费合计约 12.74 美元，委员会认为过低）。报道同时写明：「A formal written decision will be issued in the coming weeks.」——**书面裁决还没出**，工作小组还要在 90 天内提交修订方案。

这和过去一年里最常听到的那句「AI 数据中心把电费转嫁给了居民」方向相反。如果监管机构正在把成本按合同锁回大负载身上，那这句话至少在这些州需要重新表述。

### 往回追 | 起点在 2025 年 7 月的俄亥俄，而条款要从费率表本身读
俄亥俄 PUCO 在 2025-07-09 作出终局裁决。AEP Ohio 自己的费率页面写得比任何转述都准：

> "85% of the customer's highest previously established monthly billing demand during the past 11 months"（最低需量费一节）
> "the minimum demand cannot exceed 85% of the total contract capacity."
> "The load ramp period will not exceed four years and the contract capacity will be no less than:" 爬坡四年的最低合同容量分别是 50%、65%、80%、90%
> "The initial term of the contract will equal the load ramp period (no greater than four years) plus eight years."
> "the contract term will begin on the actual date of energization."

> 这里修掉我上一版的两处错：第一，85% 不是「按订购容量至少 85% 付费」，而是**按过去 11 个月最高月计费需量的 85%**，再以合同容量的 85% 封顶，而且是需量（千瓦）不是电量（千瓦时）；第二，年限我重复加了——初始期＝爬坡期＋八年，四年爬坡对应的是**十二年总期**，不是十二年再加四年。

还有一条我上一版没有的：合同期从**实际送电日**起算，ESA 里写的送电日只是善意估计。这意味着这些年限义务要到通电那天才真正开始跑。

来源：[AEP Ohio 的数据中心费率页面](https://www.aepohio.com/company/about/rates/data-center-tariff/)

### 定信号日 | 第二个独立委员会是弗吉尼亚，2025-11-25，不是明尼苏达
我上一版把信号日定在明尼苏达 2026-05-15。**错了，而且晚了近半年。** 弗吉尼亚州公司委员会 2025-11-25 的终局命令（"AT RICHMOND, NOVEMBER 25, 2025"、"CASE NO. PUR-2025-00058"、"FINAL ORDER"）已经新设了 GS-5 类别：

> "The GS-5 rate class shall include customers with: (1) a measured or contracted demand of 25 megawatts" "or greater on a contiguous site; and (2) a measured or expected load factor of at least 75%."
> "The contract term shall be 14 years."
> "a load ramp period not to exceed four years (with a minimum annual ramp of 20%)"
> "minimum distribution charge of 85% contracted demand"、"minimum transmission charge of 85% contracted demand"、"minimum generation charge of 60% contracted demand."
> 担保："$1.5 million/MW"，"a reduction up to 70% based on the customer's established credit"
> 退出："an exit fee covering any outstanding minimum charges over the remaining contract duration"
> 适用："taking initial service and signing an ESA on or after January 1, 2027."

> **信号日改为 2025-11-25。** 这是第二个独立委员会在自己的案卷里、用自己的程序，得出同一类结构。注意最低收费不是一个 85%，而是分三档（配电 85%、输电 85%、发电 60%）——我上一版写的「最低账单 80% 到 85%」把三档压成了一个数。
>
> 这也是**第七次**踩同一个坑：我自己写的扩散条件是「第四个州采纳同类结构」，而它在我写下条件之前一年就发生了。按 scout 的规矩，升级条件要先当成已经发生搜一遍。

### 核对 | 明尼苏达的门槛不是 25 兆瓦
委员会自己的公告（"For Immediate Release: May 18, 2026"）写的是：

> "new loads sized 100 megawatts (MW) or greater"
> "any new customer with at least 20 MW but less than 100 MW of load if the customer is 'system intensive'"
> "The Commission approved Xcel's proposed 15-year default contract term and 24 month exit notice period."
> "increased the minimum bill and exit fee proposed by Xcel to 80% of the customer's contracted capacity"

所以「四个州同为 25 兆瓦」不成立：弗吉尼亚是 25 兆瓦加 75% 负荷率，明尼苏达是 100 兆瓦自动适用、20 到不足 100 兆瓦且「system intensive」才有条件适用，科罗拉多 25 到 49 兆瓦也附条件——Latitude 的原文是 "loads between 25 and 49 MW are only subject to the tariff if they require 'significant system modifications and carry significant risk of shifting costs to existing consumers.'"

另外两处分开：最低账单的基数（合同容量的 80%）、退出通知期（24 个月）、退出费（同样按 80% 合同容量算）是三件事，不能写成「退出付 80% 的需量费」。

### 撤回 | 「没有统一的追踪表」不成立
我上一版写「这件事分散在三个州的案卷里……没有统一的追踪表」。有。SEPA 与北卡州清洁能源技术中心的 DELTa 自称是 "the first public, user-friendly database of contemporary utility tariffs and service rules for large loads"，收录 "over 100 large-load utility tariffs and service rules"，并且 "NCCETC and SEPA regularly track state regulatory and policy activity and update DELTa quarterly."（上线日期本轮未从该页确认。）这条断言撤回。

### 拆开 | 账单层不是一整片空白
这是本轮改动最大的一处。俄勒冈公用事业委员会依 2026 年 POWER Act 向立法机关提交的报告里，有按客户类别重新分配后的结果：

> "PGE customers have experienced an average decrease in electricity rates of 1.3 percent for residential customers"
> "Data centers within PGE's territory have seen an average rate increase of 29 percent."

这来自委员会 2026-07-10 的第 26-239 号命令，**只覆盖 Portland General Electric 一家**；Idaho Power 没有符合条件的数据中心客户。Pacific Power 那一边，报告写的是「预计 2026 年底作出决定」，而 11 月中旬有多家俄勒冈媒体报道委员会已经批准了它的数据中心能源计划——但那几个站点对深挖执行方都返回 403，**它有没有同样公布居民费率百分比，本轮两侧都没核到**。而且同一份报告里时态不一致：摘要写 "have experienced"，正文同一结论写 "will see an average increase of 29 percent"——所以这更可能是依已批准方案做的估算，报告自己没有说清。

**后续深挖把这一层分成了三档，中间那一档不是空的。**（以下原件由深挖执行方打开，我未自开。）

**前瞻性的居民量化已经有两家。** 一是佐治亚：公用服务委员会官网的数据中心说明页（2026 年 9 月版）按时间排了四步——2024 年 4 月命令要求 Georgia Power「确保数据中心带来的收入压低而不是推高居民账单」、按季报送新数据中心、提交成本分摊研究；2025-12-19 委员会批准工作人员与公司的协议，核准 **9,985 兆瓦**新电源、其中约八成预计供数据中心，公司同意为这些新增发电的成本**兜底至 2031 年**；2026-08-26 工作人员审阅 3,200 兆瓦数据中心合同时，由工作人员与公司律师联署的函件写明 "Georgia Power will increase the downward pressure on rates from the $8.50 per month agreed to previously to least [sic] $15.00 per month to the typical residential customer for the years 2029, 2030, and 2031."（原文如此，少一个 at；是说明页本身的笔误还是抄录脱字，两侧都没回 PDF 核），同时承诺 **每半年公开一次数据中心客户的财务表现与运营情况**。二是路易斯安那：委员会 12-16 以 4 比 1 批准了为 Meta 的 Richland Parish 数据中心配套的燃气机组（另批约 5,300 兆瓦的七台机组与三座电池），Entergy 随后称该数据中心满产后「其他客户」二十年可得逾 40 亿美元收益、居民平均每年约 **100 美元**。

**但这两家和俄勒冈不是一回事，要分清三件事：**

| 档 | 是什么 | 现在有谁 |
|---|---|---|
| 已实现的历史账单归因 | 对已发生的居民账单，给出其中多少美元或百分比由数据中心引起 | **本轮仍然一家都没有**——俄勒冈那份也只是依已批准方案的费率重分配，不是每户历史账单的因果份额 |
| 前瞻性的居民量化 | 委员会命令、工作人员协议或公用事业在案卷里给出的未来居民影响 | 佐治亚（工作人员与公司联署函件里的承诺，2029–2031 年）、路易斯安那（**公用事业自己的预测**，而且那 100 美元是「受益」，含账单节省与可靠性改善，不是纯账单减免；委员会 12-16 批的是配套电源与收购，命令原文有没有采纳这个数本轮未核） |
| 系统级反事实 | 容量市场归因于数据中心的总金额，未折算到居民账单 | PJM 独立市场监督方（其 10-30 的详细报告全文检索 `residential`、`per month`、`1,000 kWh` **均为 0 次**，所以这一档顶替不了前两档） |

**还有一个典型的反面例子要记住**：北卡 2026-11-17 的新闻稿里，委员会既批准了 50 兆瓦以上数据中心的费率表，也给出了典型居民（月用 1,000 度）的涨价额（Duke Energy Carolinas 2027-01-01 涨 6.53 美元、2028-01-01 涨 4.66 美元；Duke Energy Progress 分别是 9.62 与 5.89 美元）——但全文**没有说这些涨幅里有多少归因于数据中心**。有居民账单数字、有数据中心费率，两者之间没有归因关系，这正是第一档至今空白的样子。

另记一句：学界与智库其实算过全国或区域的账（MIT CEEPR 工作论文称 2010–2024 年数据中心进入使零售电价平均上涨 2.7%、投资者所有公用事业客户 5.6%；EPRI 一份 6 月未发表研究称 2015–2024 年数据中心使增长地区零售电价下降约 6%；宾大 Kleinman 中心估计 2025 年中到 2026 年中，西马里兰家庭月均多付约 18 美元、俄亥俄约 16 美元，其中约 63% 归因于数据中心——这些只经一篇 2026-10-29 的事实核查综述读到，原论文未逐篇打开）。所以「算不出来」不是技术问题。监管口径之所以稀少，还是**有没有法定或案卷要求**，这和本报告「是法律先要求，数字才出现」的判断一致。

> 所以账单层现在是三层：**单一公用事业的按类别影响＝确认**（俄勒冈 PGE 一家）；**前瞻性的居民量化＝线索**（佐治亚、路易斯安那）；**已实现的历史账单归因＝空白**。我上一版那句「账单层注定是空白」撤回——它已经在一个州出现了。

### 核对 | 294 亿美元的口径，和「切不开」的说法
PJM 独立市场监督方 2026-07-27 的演示稿，原话是：

> "equal $29.4B, or 46.2 percent of total capacity market charges over those four auctions."
> 2028/2029 年那一次："$6.3B was a result of data center load."
> 反事实的写法："would have been $103.40 if not for the data center load and its impact on capacity market revenues"

同一份演示稿里还有监督方自己的提议：

> "data center load should be removed from the capacity market and procured through a dedicated auction."

> 这一条推翻了我上一版的一句话。我写过系统通道的出清价格「合同切不开」「无法按客户归因」——**独立市场监督方自己提议把数据中心负荷移出统一容量采购、单独拍卖**。所以这不是物理上的必然，是现行采购机制的结果，机制可以改。当然那只是提议，不是已经生效的规则。
>
> 口径上还有一处我不能替它补：演示稿的表头分 "Above Embedded Data Center Load (MW)" 和 "All Data Center Load (MW)" 两列，但没有说明 294 亿对应的是剔除全部数据中心负荷还是只剔除超出既有嵌入部分的增量。**原件没写，这里就并排记下这个不确定。**

### 核对 | 2 美元/兆瓦时不是退出费
Latitude 的原文：这是 "system optimization charge"，向**选择不加入资源优化路径**的大负载按电量收，"Revenue from the charge will fund grid investments benefiting the wider system"，页面把它称为 "stick rather than a carrot"。我上一版把它写成了「退出选择费」，改。

### 撤回 | 16 吉瓦、200 兆瓦、109 兆瓦不是一条漏斗
原文里 200 兆瓦确实在 16 吉瓦之内（"just 200 MW of that is signed"），但 109 兆瓦是 "around 109 MW of data center load already operating in its territory"，**页面没有说它在那 16 吉瓦之内**，而且 16 吉瓦与 109 兆瓦都出自同一家第三方情报机构的统计。所以这三个数只能并排列，不能画成三级漏斗。上一版那张漏斗图改成并排的三条。

### 找共识 | 这条腿仍然不成立
两条成本通道必须分开：专项基础设施（为某一家新建的接入、变电、输电升级与预留容量，大负载费率处理的就是这一条），和系统性价格（容量市场的出清价格由全系统预测负荷与供给决定）。两条同时存在，所以「成本已经锁回数据中心」和「电费在涨」可以同时为真。

要指认有人误判，还是拿不出被误读的原句。最接近的仍然是当事方自己的标题比正文宽一档（新闻稿标题写「保护俄亥俄消费者」，正文限定为 "designed to protect other customers from shouldering the costs of grid improvements"）。那是宣传材料，不是市场判断。而本轮新查到的 DELTa 数据库和俄勒冈报告，都说明这件事有人在系统地追踪和量化——**更不支持「市场没看见」的说法**。

## 原理

### 两条成本通道，以及第二条并非不可改

```fig-lane
专项通道：能指名道姓算给一家，办法是最低收费 + 退出付清
新建接入与升级 > [t]分摊给这一个客户 > [t]分档最低收费（配电/输电/发电各不同） > [t]提前退出付清剩余 > 不转嫁
系统通道：出清价格对所有买方生效，但采购机制本身可以改
全系统预测负荷 > [loop]容量拍卖撮合 > [t]出清价格 > 所有买方同价 > 监督方提议：移出统一采购、单独拍卖
cap: 示意图，不是某个州的实际费率结构。第二条末端那一项是独立市场监督方 2026-07-27 的提议，不是已生效规则。
```

### 四个州的门槛并不是同一个数

```fig-bars
弗吉尼亚 GS-5（且负荷率≥75%） | 25 | 25 MW
科罗拉多（25–49 MW 附条件） | 25 | 25 MW（附条件）
明尼苏达 条件适用下限 | 20 | 20 MW（且 system intensive）
明尼苏达 自动适用 | 100 | 100 MW | hi
cap: 单位都是兆瓦，但触发条件不同：弗吉尼亚叠加负荷率要求，科罗拉多与明尼苏达的低档都附加了「需要重大系统改造」一类的条件。俄亥俄的门槛本轮未从费率表原文取到，故未入图。
```

### 科罗拉多一家的三个数，并排而不是漏斗

```fig-bars
报告中的储备管道 | 16000 | 约 16,000 MW
其中已签约 | 200 | 200 MW | hi
已在运行（未确认是否在管道内） | 109 | 109 MW
cap: 前两个有包含关系（原文 "just 200 MW of that is signed"），第三个没有：原文只说「已在该地区运行」。16,000 与 109 出自同一家第三方情报机构。
```

### 为什么跨公用事业的归因仍然是空白
居民账单按电量、需量、输配、公共政策附加这些**收费科目**列示，不按「这笔钱是谁引起的」列示。成本归因发生在费率案的成本分摊环节，产出是费率表而不是账单上的一行字。俄勒冈能给出 −1.3% / +29%，是因为州法律（POWER Act）要求委员会专门做一次并向立法机关报告——**是法律先要求，数字才出现**。没有这道要求的州，这个数就不会出现。

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| ≥$15/月 | 前瞻承诺 | 佐治亚 PSC 说明页（工作人员与 Georgia Power 律师联署函件） | "increase the downward pressure on rates from the $8.50 per month agreed to previously to least [sic] $15.00 per month to the typical residential customer" | 2029、2030、2031 三年；典型居民；是承诺不是已实现结算 | 采用为前瞻性量化，不与俄勒冈的已批准方案重分配混用 |
| 约 $100/年 | 公司预测 | Entergy Louisiana（经 KNOE 转述） | "residential customers could see an average of about $100 in annual benefits once Meta's Richland Parish data center is complete and operating at full power" | 满产之后；是「受益」，含账单节省与可靠性改善；LPSC 命令是否采纳该数未核 | 采用为前瞻性量化，注明是公司预测与二手转述 |
| 85% 最低需量 | 合同条款 | AEP Ohio 费率页面 | "85% of the customer's highest previously established monthly billing demand during the past 11 months"；上限 "cannot exceed 85% of the total contract capacity" | 需量（千瓦），不是电量 | 采用，改正上一版 |
| 爬坡期 + 八年 | 年限 | 同上 | "The initial term of the contract will equal the load ramp period (no greater than four years) plus eight years." | 四年爬坡 → 十二年总期 | 采用，撤回上一版的重复相加 |
| 50/65/80/90% | 爬坡下限 | 同上 | 四年各年的最低合同容量 | 同上 | 采用 |
| 实际送电日 | 起算点 | 同上 | "the contract term will begin on the actual date of energization." | ESA 里的日期只是善意估计 | 采用 |
| 25 兆瓦 + 75% 负荷率 | 门槛 | 弗吉尼亚 SCC 终局命令 | "a measured or contracted demand of 25 megawatts" "or greater on a contiguous site; and (2) a measured or expected load factor of at least 75%." | PUR-2025-00058，2025-11-25 | 采用 |
| 十四年 | 年限 | 同上 | "The contract term shall be 14 years." | 同上 | 采用 |
| 85% / 85% / 60% | 最低收费 | 同上 | 配电、输电各 85% contracted demand，发电 60% contracted demand | 同上 | 采用，三档分开写 |
| 150 万美元/兆瓦 | 担保 | 同上 | "$1.5 million/MW"，"a reduction up to 70% based on the customer's established credit" | 逐年释放的比例因原件字符问题未能确定 | 采用额度，不采用释放比例 |
| 2027-01-01 | 适用起始 | 同上 | "taking initial service and signing an ESA on or after January 1, 2027." | 同上 | 采用 |
| 100 兆瓦 / 20 兆瓦 | 门槛 | 明尼苏达 PUC 公告 | "new loads sized 100 megawatts (MW) or greater"；"at least 20 MW but less than 100 MW … if the customer is 'system intensive'" | 2026-05-18 公告 | 采用，撤回「同为 25 兆瓦」 |
| 15 年 / 24 个月 / 80% | 年限 / 通知期 / 基数 | 同上 | "15-year default contract term and 24 month exit notice period"；"minimum bill and exit fee … to 80% of the customer's contracted capacity" | 同上 | 采用，三件事分开 |
| 20.78 美元/千瓦·月 | 价格 | 科罗拉多（经 Kiowa County Press 转载） | "It raised the generation demand charge to $20.78 per kilowatt-month." | **只是发电需量部分**；书面裁决未出 | 采用，写明是哪一部分 |
| 2 美元/兆瓦时 | 价格 | Latitude Media 12-18 | "system optimization charge"，向不加入资源优化路径的负载按电量收 | 不是退出费 | 采用，改正上一版 |
| 25–49 兆瓦附条件 | 门槛条件 | 同上 | "only subject to the tariff if they require 'significant system modifications and carry significant risk of shifting costs to existing consumers.'" | 科罗拉多 | 采用 |
| 294 亿美元 / 46.2% | 反事实估算 | PJM 独立市场监督方演示稿 | "equal $29.4B, or 46.2 percent of total capacity market charges over those four auctions." | 两列表头区分 Above Embedded 与 All，**原件未说明 294 亿对应哪一列** | 采用，并写明这个不确定 |
| 103.40 美元 | 反事实价格 | 同上 | "would have been $103.40 if not for the data center load and its impact on capacity market revenues" | 反事实 | 采用 |
| 单独拍卖的提议 | 提议 | 同上 | "data center load should be removed from the capacity market and procured through a dedicated auction." | 监督方立场，不是生效规则 | 采用，用来撤回「切不开」 |
| −1.3% / +29% | 按类别重新分配后的费率影响 | 俄勒冈 PUC 法定报告 | "an average decrease in electricity rates of 1.3 percent for residential customers"；"an average rate increase of 29 percent" | **仅 PGE 一家**；第 26-239 号命令（2026-07-10）；报告自身时态不一致 | 采用，并写明只覆盖一家 |
| 16,000 / 200 / 109 兆瓦 | 意向 / 合同 / 在运 | Latitude Media（引 Latitude Intelligence） | "just over 16 GW"；"just 200 MW of that is signed"；"around 109 MW … already operating in its territory" | **109 兆瓦未确认是否在 16 吉瓦内** | 并排采用，不画漏斗 |
| 跨公用事业的居民归因份额 | — | 无 | — | — | **空白**：本轮未取到任何一份 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| 弗吉尼亚 SCC 终局命令（**原件**，经 NPR 托管副本） | 对抗性案卷 | 委员会是裁决方 | 2025-11-25 | GS-5 的全部条款 | 高 |
| AEP Ohio 费率页面（**原件**） | 发布方自己的费率表与办理流程 | 当事方，但这是受监管的费率文本 | 2025-07-09 裁决后 | 俄亥俄条款的准确措辞 | 高 |
| 明尼苏达 PUC 公告（**原件**） | 官方公告 | 委员会 | 2026-05-18 | 门槛、年限、基数 | 高 |
| 俄勒冈 PUC 法定报告（**原件**） | 依州法做的按类别重新分配 | 委员会 | 2026 年（命令 07-10） | 一家公用事业的居民/数据中心费率影响 | 高（但只一家，且时态不一致） |
| PJM 独立市场监督方演示稿（**原件**） | 反事实分析 | 对市场规则有批评立场 | 2026-07-27 | 系统通道的量级与自己的改法提议 | 中高（模型非测量；**这类分析本轮只找到这一家，这是来源数量的上限，不是对结果质量的评价**） |
| 科罗拉多（经转载） | 审议记录转述 | 媒体 | 2026-12-11 | 发电需量费的数值与「书面裁决未出」 | 中（二手，原件尚未发布） |
| Latitude Media | 行业报道 + 自家情报产品 | 商业数据方 | 2026-12-18 | 系统优化费、25–49 兆瓦条件、三个容量数 | 中 |
| SEPA / NCCETC 的 DELTa | 跨州数据库 | 行业联盟 + 大学中心 | 季度更新 | 有公开的跨州追踪 | 中（用来撤回我的断言） |

缺口：科罗拉多的书面裁决；俄亥俄费率表里的适用门槛原文；294 亿对应哪一列负荷；Pacific Power 的俄勒冈决定；第二家做同类反事实分析的机构。

## 为什么大家可能没注意到
- 它是「防止某事发生」的措施。搁浅成本没有发生，就不会有新闻。
- 条款的真正内容在费率表的分表里（最低收费、爬坡、起算日），转述几乎必然压缩成一个百分比和一个年限。
- 「AI 推高电费」每个季度都有现成的价格数字；费率裁决只在那一天出现一次。

## 影响

**制度层。** 大负载正在被各州当成单独的客户类别处理，带着长期合同、分档最低收费和退出付清。四个州的条款可以逐条对照，但**门槛和基数各不相同**，不能当成一套统一模板引用。

**投资层（我的推断，线索）。** 在这些州，一座大负载从「按用量付费」变成了十二到十五年的固定付费义务，而且合同从实际送电日起算。能核到的是监管条款，**不是开发商已经签了合同，更不是已经记进资产负债表的负债**。可观察的中间变量仍然是：管道里有多少真的转成了签约并通电。

**账单层。** 一个州（俄勒冈，一家公用事业）已经有了委员会自己公布的按类别影响；其余各州没有。要让它出现，靠的是像 POWER Act 那样的法定报告义务。

**价格层（单独记）。** 容量市场出清价格另记一层，并且注意采购机制本身正在被监督方提议修改。

## 可能看错的地方
- 弗吉尼亚终局命令我读的是一家媒体托管的 PDF 副本（委员会自己的站点对抓取是 robots 禁止的）；案号、日期、条款与命令正文一致，但托管副本是否与原件完全一致，我没有第二条路核。
- 弗吉尼亚担保逐年释放的比例，原件该处字符无法可靠辨认，未采用。
- 俄亥俄的适用门槛（25 兆瓦）这一轮没有从费率表原文取到，只从报道转述里见过，因此没有写进图。
- 俄勒冈那两个百分比，报告自己一处用完成时、一处用将来时，到底是已结算还是依方案估算，报告没有说清。
- 294 亿美元对应的是全部数据中心负荷还是超出嵌入部分的增量，演示稿没写。
- 「四个州结构一致」只在「单列类别＋长期合同＋最低收费＋退出付清＋担保」这五项上成立；门槛、基数、档位都不同。

## 接下来看什么
- **科罗拉多的书面裁决**：确认 20.78 美元、25–49 兆瓦条件、系统优化费是否按审议结论落地。**复查日 2027-03-31。** 到期未发布：把这一州从「已确认条款」降为「审议结论」。
- **账单层扩散**：第二个州出现委员会公布的按客户类别归因（不论是否依法定报告义务）。四个具体入口：**佐治亚每半年一次的数据中心财务表现公开报告**（2026-08-26 函件承诺的，也是 2024 年 4 月命令要求的成本分摊研究的落点）；**俄勒冈 Pacific Power 的 11 月命令原文**（看它有没有同样给出居民百分比）；**得州 PUCT 的输电成本分摊表决与 Oncor 那份测算**（据标题，Oncor 称若把成本转给大负载，十年可为居民省 12 亿美元，原文本轮未取到）；**印第安纳 IURC 2026-12-09 的降费命令**（据标题称批准 I&M 加快降费、与数据中心协议有关，四个站点本轮均 403 或 404）。**复查日 2027-06-19。** 到期没有：维持「只有俄勒冈一家」，并写明这取决于州法有没有报告义务，而不是技术上做不到。
- **第二家反事实分析**：出现另一家独立机构对容量市场做同类归因。**复查日 2027-06-19。** 到期没有：在结论里继续写明这一层只有一家来源。
- **最低收费是否真的被执行**：出现一份公布实际收到退出付款或最低收费的文件。**复查日 2027-06-19。** 到期没有：投资层维持线索，并写明「条款存在不等于已被执行」。
- **证伪条件**：某一州的大负载费率被法院撤销或被委员会大幅放宽；或出现数据中心提前退出而最低收费未被执行的案例。

## 可学的规律
- **费率条款要从费率表读，不从裁决报道读。** 「85%」是需量的基数还是容量的比例、年限是不是要相加、从哪天起算，这三件事转述里基本都会丢。
- **「某某是第一家/第二家」在定信号日之前必须搜一遍。** 这一次弗吉尼亚比我定的信号日早了近半年，第七次了。
- **一个结构性的「空白」只要有一个州立法要求过，就不再是空白。** 数字不出现是因为没人被要求算，不是因为算不出来。
- **说某件事「机制上不可能」之前，先看机制的管理者自己有没有在提议改。** 独立市场监督方自己就在提议把数据中心移出统一容量采购。

## 对 Skills 的启示
- `trace-back`：条款类事实的优先顺序是**费率表／命令原文 > 委员会公告 > 本地报道**；报道几乎必然把分档压成一个数、把年限相加。
- `scout`：第七次——自己写下的扩散条件和升级条件，定稿前逐条当成已发生搜一遍。
- `write-report`：写「某一层注定是空白」之前，先找有没有哪个州／国家立了法要求算这个数；有一个就不能写注定。
- `consensus-gap`：方向相反的两个结论先问是不是同一条成本通道；但也要问那条通道的规则本身是不是正在被当事机构提议修改。

## 用到的信息源
- 四份监管原件：弗吉尼亚 SCC 终局命令（媒体托管副本）、AEP Ohio 费率页面、明尼苏达 PUC 公告、俄勒冈 PUC 法定报告。
- PJM 独立市场监督方 2026-07-27 的演示稿原件。
- 两篇行业报道（科罗拉多审议、Latitude 12-18）与 SEPA/NCCETC 的 DELTa 数据库页面。

## 没用到的
- 科罗拉多的书面裁决（尚未发布）。
- 俄亥俄 PUCO 裁决原件（只用了 AEP 的费率页面）。
- 弗吉尼亚 SCC 自己站点上的 PDF（robots 禁止抓取）。

## 看过但没采用
- 把 20.78 美元当成全部需量费的读法。
- 把 2 美元/兆瓦时当成退出费的读法。
- 16 吉瓦 → 200 兆瓦 → 109 兆瓦的三级漏斗画法。

## 修订记录
- 12-19 · Claude · 第 21 题，首版。
- 12-19 · Codex 复核 14 条，Claude 终审，逐条回原件核。采纳：信号日 2026-05-15 → **2025-11-25**（弗吉尼亚终局命令在前）；俄亥俄的 85% 与年限按费率表原文改正，并补入「合同自实际送电日起算」；明尼苏达门槛改为 100 兆瓦自动／20 兆瓦附条件，三项条款拆开；20.78 美元标明是发电需量部分且书面裁决未出；2 美元/兆瓦时改为系统优化费；撤回「没有统一追踪表」（DELTa）；撤回「账单层注定空白」（俄勒冈 PGE 的 −1.3%／+29%），该层拆成两层；撤回「系统通道切不开」（监督方自己提议单独拍卖）；16 吉瓦／200 兆瓦／109 兆瓦改为并排。
- 12-19 · 未照搬：Codex 说 294 亿「口径是剔除全部现有及预测数据中心负载的反事实」——演示稿只有两列表头的区分，没有说明 294 亿对应哪一列，故记为不确定而非照抄；它给的俄亥俄费率分表页码本轮未取到原文，门槛一项因此未写进图。
- 12-24 · Claude · 终审（Kimi 深挖第 4 轮，本轮只查「除俄勒冈外有没有人算过居民账单里多少归大负载」）。账单层由两层改为**三层**：单一公用事业的按类别影响＝确认（仍只有俄勒冈 PGE 一家，并加注 Pacific Power 的 11 月决定是否也公布了居民百分比待核——多家俄勒冈媒体报道已获批，但站点对执行方均 403）；**新增「前瞻性的居民量化」＝线索**（佐治亚 PSC 说明页：2025-12-19 核准 9,985 兆瓦新电源、约八成供数据中心、公司兜底至 2031 年，2026-08-26 工作人员与公司律师联署函件把典型居民每月下行压力从 8.50 美元提到「至少 15 美元」、2029–2031 年，并承诺每半年公开数据中心客户财务表现；路易斯安那：LPSC 12-16 以 4 比 1 批准配套燃气机组，Entergy 称满产后居民年均受益约 100 美元、二十年逾 40 亿美元——是公司预测、含可靠性收益，命令原文是否采纳该数未核）；原「跨公用事业的完整归因」改名为**「已实现的历史账单归因」**，维持空白。正文补入北卡这个反面例子（同一份新闻稿既给数据中心费率表也给典型居民涨价额 6.53／4.66／9.62／5.89 美元，却不说其中多少归因于数据中心），以及 PJM 监督方 10-30 详细报告全文检索 `residential`／`per month`／`1,000 kWh` 均 0 次（所以系统级反事实顶替不了账单层）。另记学界与智库已算过部分归因（MIT CEEPR 2.7%／5.6%、EPRI 约 −6%、宾大 Kleinman 月均 18／16 美元中约 63% 归因），均只经一篇 2026-10-29 事实核查综述读到、原论文未打开——说明「算不出来」不是技术问题，稀少的原因仍是有没有法定或案卷要求。「接下来看什么 · 账单层扩散」补四个具体入口（佐治亚半年报与成本分摊研究、俄勒冈 Pacific Power 命令原文、得州 PUCT 输电成本分摊表决与 Oncor 的 12 亿美元测算、印第安纳 IURC 12-09 降费命令）。数字核对表加两行。佐治亚那句英文原文少一个 at，已加 [sic] 并注明两侧都没回 PDF 核。本轮原件均由执行方打开，我未自开。
