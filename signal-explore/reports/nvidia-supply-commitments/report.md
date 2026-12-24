---
slug: nvidia-supply-commitments
title: 英伟达3,900亿锁供，不等于已下单
asof: 2026-12-19
author: Kimi
reviewer: Codex（二次复核，7 条）→ Claude 二次终审
one_line: 英伟达供应与产能承诺从2026年4月的1,190亿美元升至10月的3,900亿美元；Amkor 自 2026-07-23 起用自己的公告与报表给出 15 亿美元协议、英伟达预付款和建设支出。但买卖两方的材料不构成互相检验，真正独立的只有 Amkor 自己掏钱那部分。这个数字不是已付现金，也不等于全部成为存储厂订单；二次复核后产业层与投资层一并降为线索。
levels:
  - {layer: 世界层（多年锁供与供应商扩产）, level: 确认}
  - {layer: 产业层（供应商收入转化）, level: 线索（二次复核后降级）}
  - {layer: 存储厂收入归属, level: 线索}
  - {layer: 投资层, level: 线索（二次复核后降级）}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 价格层, level: 另记}
window: 12 到 24 个月
signal_day: 2026-07-23
timeline:
  - {date: 2026-05-20, label: "Q1 10-Q 披露1,190亿美元制造、供应和产能承诺", kind: ev, url: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000052/R17.htm}
  - {date: 2026-08-26, label: "Q2 10-Q 披露承诺升至2,790亿美元", kind: start, url: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/R17.htm}
  - {date: 2026-06-07, label: "SK hynix 自己的公告：多年协议支持供应（页眉 6 月 7 日、电头 6 月 8 日），无数量无金额", kind: ok, url: "https://news.skhynix.com/en/multi-year-tech-partnership-with-nvidia/"}
  - {date: 2026-07-23, label: "Amkor 自己的公告：15 亿美元多年协议，英伟达将提供预付款，支持亚利桑那扩产", kind: sig, url: "https://ir.amkor.com/news-releases/news-release-details/amkor-technology-announces-strategic-partnership-nvidia-expand"}
  - {date: 2026-10-21, label: 英伟达公布六家供应商扩产计划, kind: ev, url: https://nvidianews.nvidia.com/news/nvidia-and-supply-chain-partners-expand-capacity-to-accelerate-ai-infrastructure-buildout}
  - {date: 2026-10-27, label: Amkor 10-Q 显示建设合同承诺和在建工程增加, kind: ev, url: https://www.sec.gov/Archives/edgar/data/1047127/000104712726000052/R23.htm}
  - {date: 2026-10-29, label: "Amkor 光州动工页首发（现行页已于 11-16 改过，累计逾 30 亿美元只能按现行版本算）", kind: ev, url: "https://amkor.com/blog/amkor-breaks-ground-on-expansion-in-gwangju/"}
  - {date: 2026-11-17, label: "英伟达在8-K附件披露3,900亿美元", kind: ok, url: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm}
  - {date: 2026-11-16, label: "SK hynix 三季报 6-K 把「没有长期合同下的订单簿」改写成「已签订长期供应协议」，细节以商业秘密为由略去", kind: ok, url: "https://www.sec.gov/Archives/edgar/data/2120882/000119312526461909/d166755d6k.htm"}
  - {date: 2026-12-04, label: 延迟报送通知披露财务报告内控重大缺陷, kind: ev, url: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm}
  - {date: 2026-12-09, label: "正式10-Q保留3,900亿美元并补充可调整条款", kind: ok, url: https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/R17.htm}
key_numbers:
  - {big: "1,190 → 3,900亿美元", text: 2026-04-26到2026-10-25的供应与产能承诺余额}
  - {big: "+1,110亿美元", text: 最近一个季度的净增幅，约为39.8%}
  - {big: "2,030亿美元", text: "排在2028财年的供应与产能承诺，占3,900亿美元约52%"}
  - {big: 80亿美元, text: 2026-10-25对若干供应商的预付资产余额，不是当季付款额}
  - {big: 15亿美元, text: "Amkor 2026-07-23 自己公告的多年先进封装与开发协议金额，同页写明英伟达将提供预付款。这是本窄命题的信号日依据，比 10-29 早三个月"}
---

## 判断路线

### 起点 | 先看到「3,900 亿锁存储、基板签五年」的转述

我第一眼看到的是 backlog 里的两条线索：BigGo 12-02 的标题把约3,900亿美元与存储供应、五年基板合同放在一起；另一条是Kress在12-01 UBS会议上的发言。BigGo正文本轮无法打开，Google News RSS只提供标题和重定向，所以我没有把标题当作证据。

我随后先查SEC，而不是先找更多转述。真正可读的第一条材料是英伟达11-17随8-K提供的CFO Commentary。它在正式10-Q延迟期间已经披露了3,900亿美元，因此12-09的10-Q不是这个数字第一次公开的时间。

来源：[NVIDIA Q3 FY2027 CFO Commentary，2026-11-17](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)；[CFO Dive 对 UBS 会议的报道，2026-12-01](https://www.cfodive.com/news/nvidia-cfo-says-10q-delayed-diligence-sec-legal-regulation/876058/)

### 核对 | 2,790 亿和3,900 亿都对，但名称是「供应与产能承诺」

12-09正式10-Q的承诺表写明，截至2026-10-25，Supply and capacity为3,900亿美元。上一季10-Q截至2026-07-26为2,790亿美元。净增1,110亿美元，约39.8%，这两个换算是我的计算。

10-Q还说，这些承诺用于数据中心基础设施系统，主要涉及存储和制造设施，以支持当前及未来架构的长期需求。CFO Commentary对增量给了更窄的解释：从2,790亿到3,900亿的增加，主要与多年存储采购有关。

> 「3,900 亿主要是存储」与「本季增量主要来自存储」不是完全相同的句子。公开文件没有给出存储、晶圆、基板、封装和其他项目的金额拆分，不能把3,900亿全部归给存储厂。

来源：[NVIDIA Q3 FY2027 10-Q，承诺与或有事项](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/R17.htm)；[NVIDIA Q2 FY2027 10-Q，承诺与或有事项](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/R17.htm)；[NVIDIA Q3 FY2027 CFO Commentary](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)

### 修正 | 这不是已花掉的3,900 亿，也不是全部不可撤销订单

同一段10-Q明确写道，部分协议在正式下单前可以取消、重新排期或按业务需要调整，变更还可能带来额外成本。因此，承诺余额、正式订单、供应商收入、已付现金是四个不同口径。

截至2026-10-25，英伟达另有80亿美元与若干供应商有关的预付资产。这是资产负债表时点的余额，不能写成当季新付80亿美元，更不能从3,900亿中简单扣减。

年度分布也不支持「所有承诺一起增加」的直觉。2027财年剩余部分从920亿降至690亿美元，减少230亿美元；2028财年从870亿升至2,030亿美元，增加1,160亿美元。其余年份合计净增180亿美元，三项相加才是总净增1,110亿美元。这些增减是我的计算。

来源：[NVIDIA Q3 FY2027 10-Q，承诺表及供应条款](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/R17.htm)；[NVIDIA Q2 FY2027 10-Q，承诺表](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/R17.htm)

### 往回追 | 4 月已有1,190 亿，8 月的2,790 亿才是第一次跳升

Q1 10-Q在2026-05-20公开，截至2026-04-26的制造、供应和产能承诺为1,190亿美元，其中950亿美元预计在2027财年剩余时间支付。Q2到2,790亿，Q3再到3,900亿。六个月累计增加2,710亿美元，余额约为4月的3.28倍，是我的计算。

因此，12月新闻不是起点。8-26的Q2 10-Q已经能看到「数据中心规模生产和更长的未来下单周期」变成大额合同承诺。Q1与Q2的名称略有变化，但Q2自己把1,190亿称为上一季供应承诺，所以我保留这条序列，同时不假定每份协议的条款完全相同。

10-21，英伟达又公布与Amkor、IBIDEN、KYEC、Samsung Electro-Mechanics、SPIL和Unimicron的扩产安排，目标包括三年合计把基板产能提高到2.5倍。这里开始有供应商、工厂和量产时间，而不只是总数。

来源：[NVIDIA Q1 FY2027 10-Q，2026-05-20](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000052/R17.htm)；[NVIDIA Q2 FY2027 10-Q，2026-08-26](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/R17.htm)；[NVIDIA 供应商扩产公告，2026-10-21](https://nvidianews.nvidia.com/news/nvidia-and-supply-chain-partners-expand-capacity-to-accelerate-ai-infrastructure-buildout)

### 升级 | Amkor 自己的文件证明，承诺旁边已经出现建设投入

**先把时间摆正。** Amkor 自己的公告不是从 10-29 开始的：**2026-07-23** 的 IR 公告副标题就写明这是一笔 15 亿美元的多年先进封装与开发协议，正文写 "NVIDIA will provide a prepayment"，并说明这份产能协议支持的是 "Amkor's expansion of U.S. capacity in Arizona"。本报告初稿把供应商自证的起点定在 10-29，晚了三个月。

Amkor不是转述英伟达数字的媒体，而是封装供应商。它10-27提交给SEC的10-Q显示，截至9月30日，厂房建设和发展合同的剩余承诺为19.51亿美元；6月30日为9.91亿美元。其亚利桑那工厂累计已发生成本从6月30日的3.336亿美元升至9月30日的5.533亿美元。

这些建设和成本不能全部归给英伟达。**它那条承诺附注的口径只有一句话：**"We enter into various contracts related to the construction and development of our manufacturing facilities."，截至 2026-09-30 剩余 "approximately $1,951 million"，**附注里没有点名英伟达或任何客户**。所以这张表只能证明 Amkor 自己在花钱建厂。

Amkor 的官网进一步写明光州扩产已经动工，并写「Across its operations in Arizona and South Korea, Amkor has now announced multi-year agreements totaling over $3 billion.」。**但这一句要按现行页算**：该页的 published_time 是 2026-10-29，modified_time 是 2026-11-16，而页面可见处只显示 10 月 29 日。累计逾 30 亿美元这个数不能倒挂到首发日。

NVIDIA 11-17把与Amkor的两批多年协议写成近30亿美元，Amkor 10-29写超过30亿美元。两份原文的取整或披露口径不完全相同，我不把差额解释成新增协议，也不把两个金额相加。

> 英伟达给出买方承诺，Amkor用自己的官网和SEC文件给出卖方协议、动工和建设承诺。这足以把「多年锁供并推动部分供应商扩产」从单一公司说法升级为两边都有自己材料的变化。
>
> **但二次复核提醒得对：这不是中立检验。** 英伟达和 Amkor 是同一笔交易的买卖两方，网站不同不等于利益关系不同——双方都有理由把这件事说大。能算「对自己不利」的只有 Amkor 自己掏钱的那部分（建设合同剩余承诺、已发生工厂成本），那是它自己报表里的支出，这一项才是真正的硬代价。其余都是双方共同的宣传面。

**本轮深挖还补了负债端一行（复核核到、我未自开）。** 初稿只看了 Amkor 的建设承诺和固定资产，没有看它的收入附注。合同负债从 2025-12-31 的 3.908 亿、6-30 的 3.930 亿美元跳到 **2026-09-30 的 5.476 亿美元**；其中 4.063 亿美元「预计在未来 1–5 年内确认为收入」，1,390 万美元在 5–10 年内；**前九个月从期初余额转成收入的只有 4,630 万美元**，还低于去年同期的 4,870 万。为客户预付款开立的未到期备用信用证从 1 亿增至 2 亿美元，二季度 10-Q 并写明 "In July 2026, we received $ 100.0 million of customer advance payments and issued the related standby letters of credit."——时间就在 7-23 公告（"NVIDIA will provide a prepayment"）前后。

> "Of the remaining contract liability balance as of September 30, 2026, $ 406.3 million is expected to be recognized in revenue over the next 1 - 5 years, and $ 13.9 million over the next 5 - 10 years. Revenue recognized during the nine months ended September 30, 2026 and 2025 that was included in the contract liabilities balance at the beginning of the period was $ 46.3 million and $ 48.7 million, respectively."

**速度就在这两个数的对比里**：现金定金进表远快于转成收入——单季合同负债净增 1.546 亿美元，而九个月只转出 4,630 万美元，期末余额的四分之三排在 1–5 年慢慢确认。**这份 10-Q 全文 `NVIDIA` 为 0 次**，所以 7 月和三季度的客户预付款不能直接记到英伟达名下，哪怕时间对得上。

来源：[Amkor Q3 2026 10-Q，建设合同承诺](https://www.sec.gov/Archives/edgar/data/1047127/000104712726000052/R23.htm)；[Amkor Q3 2026 10-Q，固定资产](https://www.sec.gov/Archives/edgar/data/1047127/000104712726000052/R17.htm)；[Amkor Q2 2026 10-Q，建设合同承诺](https://www.sec.gov/Archives/edgar/data/1047127/000104712726000046/R23.htm)；[Amkor 光州动工公告，2026-10-29](https://amkor.com/blog/amkor-breaks-ground-on-expansion-in-gwangju/)；[NVIDIA 扩大供应商承诺公告，2026-11-17](https://nvidianews.nvidia.com/news/nvidia-expands-commitments-with-supply-chain-partners-to-support-ai-infrastructure-buildout)

### 修正 | 「英伟达基板一律签五年」没有核到，二手报道中的五年合同主体是 Tesla

英伟达10-21和11-17的一手公告使用的是multiyear，不同供应商的时间表也不同。Kinsus新增产能目标是2028年第三季度，SPIL的新增合同产能目标是2029年年中。公告没有说所有基板协议都是五年。

TrendForce 10-22的公开报道把五年期限写得很具体：Tesla与Samsung Electro-Mechanics的FC-BGA协议覆盖2029到2033年。该报道在同篇另讲英伟达的三年2.5倍基板扩产计划，但没有把英伟达合同写成五年。

因此，我把「英伟达五年基板合同」从结论中移除。BigGo原文打不开，无法判断它是否把Tesla的五年期限误配给英伟达；能确定的是，本轮一手材料不支持这个概括。

来源：[NVIDIA 供应商扩产公告，2026-10-21](https://nvidianews.nvidia.com/news/nvidia-and-supply-chain-partners-expand-capacity-to-accelerate-ai-infrastructure-buildout)；[NVIDIA 扩大供应商承诺公告，2026-11-17](https://nvidianews.nvidia.com/news/nvidia-expands-commitments-with-supply-chain-partners-to-support-ai-infrastructure-buildout)；[TrendForce，2026-10-22](https://www.trendforce.com/news/2026/10/22/news-tesla-reportedly-to-invest-krw-1-1t-to-secure-samsung-electro-mechanics-substrate-capacity-nvidia-also-commits/)

### 定信号日 | 改到 07-23：供应商自己公告协议金额与预付款的那天

初稿把信号日定在 10-29，理由是「供应商用自己的材料确认扩产」。二次复核指出 Amkor 的 IR 在 **2026-07-23** 就公告了 15 亿美元多年协议与英伟达的预付款安排，我回原件核过，确实如此（同期 7-28 报送的 Q2 10-Q 里也能看到）。**所以 07-23 才是第二方用自己的材料测出同一变化的第一天。**

8-26的Q2 10-Q是买方承诺快速上升序列的公开起点；10-21英伟达公布供应商扩产安排；10-27 Amkor的SEC文件显示建设承诺增加；10-29 是光州动工页的首发日。这些都排在 07-23 之后，是同一条线的延续，不是起点。

信号日对应的是窄命题「多年锁供与部分供应商扩产」。它不是3,900亿美元的信号日，因为该总数到11-17才公开；也不是所有存储采购的确认日。

来源：[Amkor 光州动工公告，2026-10-29](https://amkor.com/blog/amkor-breaks-ground-on-expansion-in-gwangju/)；[NVIDIA Q2 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/R17.htm)

### 找共识 | 投资媒体在选「存储赢家」，同时承认不会直接形成 backlog

TIKR 11-18的标题直接把SK hynix称为「真正的赢家」，正文主线是英伟达多年存储采购如何改善存储厂盈利。它同时写了一个重要反证，而且那一节的标题就叫 "Prices still reset every quarter"：3,900亿美元不会进入SK hynix的订单簿，价格按月或按季重置，英伟达占 SK hynix 销售额的比重还从 2025 年的 23.9% 下来了。

> **二次终审更正两处。** 一是那一节本身是**风险论证**，不是「它顺带承认了一句」——它是在论证这笔钱为什么不等于利润。二是那句 backlog 它写的是**转述 SK hynix 自己的说法**（"says it has no order backlog under its long-term contracts"），而**这句话已经过时了**：SK hynix 的半年报 6-K（期间至 2026-06-30，8-18 报送）在 II.5 B. Order Status 写的是 "there is no order backlog based on long term supply contracts"，而 **11-16 报送、期间至 2026-09-30 的三季报 6-K 在同一位置改写成了** "The Company and its overseas subsidiaries has entered into long-term supply agreements for memory semiconductors"，并加上 "Specific details of the long-term supply agreements have been omitted as they constitute trade secrets."、"Terms of such agreements, including the total contract amount and duration, may vary depending on market conditions"。全文检索该公司的 6-K，"no order backlog" 只命中半年报那一份。
>
> 所以「长期合同下没有订单簿」在本报告的截至日**不是现状，是上一版口径**。本报告原来把它当成现状引用，这里改正：存储厂已经在法定文件里确认存在长期供应协议，但金额与期限以商业秘密为由不披露——**确认的是安排存在，不是收入归属**，所以那一层仍然压在线索。

我的观察，没有统计：本轮打开的投资媒体把重点放在受益股和利润总额，英伟达10-Q里的可取消、可改期、可调整条款通常不在标题里。至于「承诺余额被读成确定订单的速度快于条款允许的程度」——这是一个关于认知的断言，本轮没有任何测量，初稿不该写，这里删去。

CFO Dive 12-01则把主线放在10-Q延迟和治理风险。两个圈子各讲一头：一个讲供应和赢家，一个讲披露与调查。需要把它们放在同一张表里，但不能用治理新闻反推供应数字必然错误。

> 终审补充（Claude）：按「找共识」那条规则，这里拿不出一群人在一句话里真的把承诺余额当成了确定订单——最像的候选是 TIKR 的标题，可它自己正文就写了 backlog 和价格重置这两条反证，也就是说它并没有误读。所以这条腿只能写成：**已确认存在口径差异，尚未证实有人因此误判**，层级压在线索。替代解释有两个：一是真正把余额当订单的多半是没有署名的社交媒体转述，本轮没有去统计，所以不该算进共识；二是卖方和投资媒体可能很清楚条款可调，只是认为在当前供需下调整的概率低，于是略去不写——那是取舍，不是误判。

来源：[TIKR，2026-11-18](https://www.tikr.com/blog/nvidias-supply-commitments-hit-390-billion-mostly-memory-sk-hynix-is-the-real-winner)；[CFO Dive，2026-12-01](https://www.cfodive.com/news/nvidia-cfo-says-10q-delayed-diligence-sec-legal-regulation/876058/)

### 核对 | 季报延迟需要另记，但不能和3,900 亿强行连成因果

Kress在12-01 UBS会议上说需要更多尽职核查。12-04的NT 10-Q随后给出正式原因：董事会独立调查、财务报告内部控制存在重大缺陷、部分受控产品交付和披露需要重新评估。通知称这些重大缺陷没有造成此前历史合并财务报表的错报，但此前的内控结论不应再被依赖。

3,900亿美元在11-17的8-K附件已经公开，12-09正式10-Q保留同一数字并补充条款。因此，延迟没有阻止这个数字提前传播，也不是证明它有误的证据。我把治理和披露质量作为单独风险保留。

来源：[NVIDIA NT 10-Q，2026-12-04](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm)；[NVIDIA Q3 FY2027 CFO Commentary，2026-11-17](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm)；[NVIDIA Q3 FY2027 10-Q，2026-12-09](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/R17.htm)

### 压住层级 | 部分供应商扩产可确认，存储厂收入归属仍是线索

Amkor证明了超过30亿美元的多年协议和实际动工，但它不能证明3,900亿美元全部会执行，也不能证明其中多少落到SK hynix、Samsung或Micron。英伟达没有公开供应商金额分配，TIKR也没有提供可核的英伟达到存储厂订单桥接表。

所以我把「多年锁供与部分供应商扩产」定为确认，把「某家存储厂获得确定收入」压在线索。

**本轮深挖补进的时间表（复核核到、我未自开）。** 美光在 **2026-12-18** 报送了截至 2026-12-03 的 2027 财年第一季度 10-Q，在本报告截至日之内，初稿与二次复核都没有用到它。它把「承诺 → 现金 → 收入」这条链的每一段都写了出来：

| 项目 | 2025-08-28 | 2026-09-03（FY26 10-K） | 2026-12-03（Q1 FY27 10-Q） |
|---|---|---|---|
| 剩余履约义务（按承诺量与最低价计） | "not material" | 约 1,340 亿美元 | **1,720 亿美元** |
| 预计未来 12 个月确认比例 | — | 约四分之一 | 约四分之一（其余 **7 年内**；9 月口径为 5 年内） |
| 客户合同负债 | — | 129.1 亿美元（非流动 128.95 亿） | **266.9 亿美元**（非流动 265.51 亿） |
| 当期收到的客户定金（计融资现金流） | — | FY26 全年 127.5 亿美元 | 单季 137.8 亿美元（现金流量表列 136.55 亿） |
| 定金预计退还期 | — | 2029–2031 年 | **2028–2033 年** |

> "As of December 3, 2026, the transaction price allocated to our remaining performance obligations was $ 172 billion. Approximately one-fourth of the remaining performance obligations are expected to be recognized as revenue over the next twelve months , with the remainder expected to be fully recognized within seven years."
>
> "If the customer meets the minimum purchase commitments, we will return the deposit to the customer. If not, we may retain all or a portion of the deposit, which will be recognized as revenue. Nearly all of the deposits are scheduled to be repaid between 2028 and 2033."

三件事要分开读。**第一，现金确实进来了，而且规模很大**：一年前「剩余履约义务不重大」，现在是 1,720 亿美元，最近一个季度单季收到 137.8 亿美元客户定金。**第二，这些现金不是收入**：客户履约就退（2028–2033 年），只有客户违约才可能转为收入；真正的收入跟着交付走，公司自己说未来 12 个月确认约四分之一（按 1,720 亿粗算约 430 亿美元量级，这是本报告的换算，不是公司指引），其余七年内确认完。**第三，口径还有一处没核**：正文写收到 137.8 亿美元定金，现金流量表列 136.55 亿，差额 1.25 亿美元的原因本轮没有核对。美光自己也提醒，这个数按**最低价**计算、"not expected to be indicative of future revenue under these contracts"。

还要修正一处旧口径：美光写明多数战略客户协议是**带价格上下限区间的 take-or-pay**（"with the majority of the strategic customer agreements having pricing that is subject to minimum and maximum bands"），所以 TIKR 那句「价格按月或按季重置」至少要区分「区间内的周期议价」与「无约束重置」。**美光这份 10-Q 全文检索 `NVIDIA` 为 0 次**，它的剩余履约义务与定金覆盖所有签战略客户协议的客户，不能逐笔归给英伟达。

SK hynix 是个对照：它 11-16 报送的三季报 6-K 确认已签长期协议，但合并报表流动合同负债只从 4,741.85 亿韩元增到 5,207.65 亿韩元（九个月增约 9.8%），预收款反而从 592.98 亿降到 297.32 亿韩元，非流动负债里**没有**单列长期合同负债。同样是存储大厂，美光把多年锁供做成了「客户先交巨额可退定金、计融资现金流」的结构，SK hynix 的报表上几乎看不到对应负债——**锁供条款的结构因供应商、因客户而异，不能用一家的结构代表全部**。

来源（复核核到、我未自开）：[美光 Q1 FY2027 10-Q，2026-12-18](https://www.sec.gov/Archives/edgar/data/723125/000072312526000044/mu-20261203.htm)；[美光 FY2026 10-K，2026-10-09](https://www.sec.gov/Archives/edgar/data/723125/000072312526000023/mu-20260903.htm)；[SK hynix 三季报 6-K，2026-11-16](https://www.sec.gov/Archives/edgar/data/2120882/000119312526461909/d166755d6k.htm)

**「供应商收入逐步转化」原定信号，二次复核后降为线索。** 理由是 GOAL 要求三条腿都有证据，而这一层只有买方的承诺表和供应商的建设支出，没有任何一方给出过「承诺→订单→收入」的桥接；共识那条腿又已判不成立。既然这一层拿不出第二方的独立测量，就不能标信号。**投资层同样降为线索**，口径相同。价格没有参与任何一层的定级。

来源：[Amkor 光州动工公告](https://amkor.com/blog/amkor-breaks-ground-on-expansion-in-gwangju/)；[NVIDIA Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/R17.htm)；[TIKR，2026-11-18](https://www.tikr.com/blog/nvidias-supply-commitments-hit-390-billion-mostly-memory-sk-hynix-is-the-real-winner)

### 结论 | 锁供与扩产确认，订单和收入要分开等

**世界真的在变。** 英伟达连续三季披露供应与产能承诺从1,190亿到2,790亿再到3,900亿美元。Amkor用多年协议、光州动工和自己的SEC建设数据提供了第二独立来源。

**和共识有差距。** 这条腿不成立：口径差异确实存在（承诺余额不是确定订单），但没有证实有人因此误判，最像的候选自己就写下了反证。所以本报告不靠共识差距支撑结论。

**有能等到结果的路径。** 未来12到24个月可以看正式订单转换、预付资产变化、供应商建设进度和2027到2028财年的承诺执行。世界层的多年锁供与部分扩产为确认；**产业层与投资层在二次复核后一并降为线索**（没有桥接材料，共识腿也不成立）；存储厂收入归属为线索。价格层未取行情，另记。

来源：[NVIDIA Q3 FY2027 10-Q](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/R17.htm)；[Amkor 光州动工公告](https://amkor.com/blog/amkor-breaks-ground-on-expansion-in-gwangju/)

## 原理

### 从产能协议到收入，中间还有几道门

**供应与产能承诺**是买方为了未来供货和制造能力作出的合同安排。它可以覆盖存储、晶圆、基板、封装、测试和相关设施。**正式订单**是后续具体采购指令。两者相关，但不等价。

**产能预留预付款**是买方先给供应商一部分资金，帮助其建设或锁定未来产能。它在支付时形成资产，后续按合同和交付情况处理。英伟达披露的80亿美元是预付资产余额，不是3,900亿美元的现金已付比例。

```fig-lane
第一道门：供应与产能协议
供应与产能协议 > [t]供应商按约定标准备料、建厂或预留产能 > 部分协议仍可取消、改期或调整
第二道门：正式采购订单
正式采购订单 > [t]数量、价格和交付时间更具体 > 供应商安排生产
第三道门：交付与验收
交付与验收 > [t]供应商确认收入 > 英伟达确认存货或相关成本
cap: 根据英伟达10-Q的合同描述画的示意。不是每一份协议都经过完全相同的路径。
```

3,900亿美元的年度表说明时间也很重要。2028财年占约52%，但2027财年剩余余额较上一季减少。可能是交付、改期、重分类或新签与旧协议执行共同造成，公开文件没有给出桥接原因。我不会把减少的230亿美元直接解释成取消。

### 为什么基板和封装厂会先投入

**ABF封装基板**是连接芯片与电路板的高密度载体。AI加速器需要更大的封装和更多高速互连，基板面积、层数和制造难度会成为供给约束。**先进封装**则把计算裸片、存储和其他组件集成成可工作的系统。

扩产需要先建厂房、安装设备并通过客户验证。买方的多年协议和预付款可以降低供应商对扩产后没有需求的担忧。英伟达10-21公布三年合计2.5倍的基板产能目标；Amkor 自 07-23 起公告 15 亿美元协议与英伟达预付款、并在光州动工（累计逾 30 亿美元按现行页算），这正是这个机制的实例。

但供应商收入仍取决于设备到位、良率、验证、实际订单和交付。建设承诺增加证明「花钱和备产开始」，不证明未来收入已经没有风险。

来源：[NVIDIA 供应商扩产公告，2026-10-21](https://nvidianews.nvidia.com/news/nvidia-and-supply-chain-partners-expand-capacity-to-accelerate-ai-infrastructure-buildout)；[Amkor 光州动工公告，2026-10-29](https://amkor.com/blog/amkor-breaks-ground-on-expansion-in-gwangju/)

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 1,190亿美元；950亿美元 | 承诺余额；年度支付安排 | NVIDIA Q1 10-Q | 「these commitments were $119 billion」；「$95 billion will be paid in the remainder of fiscal year 2027」 | 截至2026-04-26；制造、供应和产能承诺 | 采用为序列起点，不把支付安排当成已付款 |
| 2,790亿美元 | 承诺余额 | NVIDIA Q2 10-Q | 「increasing supply commitments from $119 billion last quarter to $279 billion as of July 26, 2026」 | 截至2026-07-26 | 采用为第一次大跳升 |
| 3,900亿美元 | 承诺余额 | NVIDIA Q3 10-Q | 「increasing supply commitments to $390 billion」 | 截至2026-10-25 | 采用，不写成已付现金支出 |
| 920亿→690亿美元；870亿→2,030亿美元 | 财年安排变化 | NVIDIA Q2、Q3 10-Q | Q2：「Remainder of 2027 $92 … 2028 $87」；Q3：「Remainder of 2027 $69 … 2028 $203」 | 两个不同季末时点 | 采用；减少230亿和增加1,160亿是我的计算，不自行归因 |
| 净增1,110亿美元；39.8% | 我的计算 | 根据NVIDIA两期10-Q | 390 − 279 = 111；111 ÷ 279 ≈ 39.8% | 单位均为十亿美元 | 采用为季度净变化，不称为新签总额 |
| 六个月增加2,710亿美元；约3.28倍 | 我的计算 | 根据NVIDIA Q1、Q3 10-Q | 390 − 119 = 271；390 ÷ 119 ≈ 3.28 | 2026-04-26到2026-10-25 | 采用，说明是期末余额变化 |
| 80亿美元 | 预付资产余额 | NVIDIA Q3 10-Q | 「had $8 billion of prepaid assets with certain suppliers as of October 25, 2026」 | 资产负债表时点，若干供应商 | 采用为带代价证据，不当成当季现金付款 |
| 三年合计2.5倍 | 产能目标 | NVIDIA 10-21公告 | 「in aggregate, drive a 2.5x increase in capacity over the next three years」 | IBIDEN、Samsung Electro-Mechanics、Unimicron合计 | 采用为扩产方向，不当成实际产量 |
| 19.51亿美元；9.91亿美元 | 建设合同剩余承诺 | Amkor 10-Q | 「September 30, 2026 … approximately $1,951 million」；「June 30, 2026 … approximately $991 million」 | Amkor全部厂房建设与发展合同 | 采用为独立建设证据，不全部归给英伟达 |
| 3.336亿→5.533亿美元 | 已发生工厂成本 | Amkor 10-Q | 「costs of $333.6 million」；「costs of $553.3 million … related to construction of the Arizona Facility」 | 两个时点累计成本，含资本化利息 | 采用为建设投入，不等于英伟达付款 |
| 近30亿美元；超过30亿美元 | 两公司各自披露的多年协议总额 | NVIDIA 11-17公告；Amkor 10-29官网 | NVIDIA：「multiyear agreements … totaling nearly $3 billion」；Amkor：「multi-year agreements totaling over $3 billion」 | 两者都涉及亚利桑那和韩国，取整或披露口径不完全相同 | 分别保留，不相加、不把差额解释为新增协议；只作部分供应体系证据 |
| 2029到2033年，五年 | 合同期限 | TrendForce转述Maeil | 「a five-year agreement running from 2029 through 2033」 | 主体是Tesla与Samsung Electro-Mechanics | 用来纠正主体，不证明英伟达合同期限 |
| 2026-11-17；2026-12-09 | 公开日；正式报送日 | SEC 8-K与10-Q索引 | 8-K附件11-17已含3,900亿；10-Q于12-09提交 | 两种公开材料日期 | 分列，不写成10-Q首次披露 |
| 15亿美元 | 单笔协议金额（卖方自己公告） | Amkor IR，2026-07-23 | 副标题即 "$1.5 billion multi-year advanced packaging and development agreement"；正文 "NVIDIA will provide a prepayment"；"NVIDIA's capacity agreement supports Amkor's expansion of U.S. capacity in Arizona." | 只覆盖亚利桑那 | 采用为信号日依据；初稿把起点定在 10-29，晚了三个月 |
| 「长期合同下没有订单簿」 | 法定披露中的状态描述 | SK hynix 6-K | 半年报（至 2026-06-30）"there is no order backlog based on long term supply contracts"；三季报（至 2026-09-30，11-16 报送）同一位置改为 "has entered into long-term supply agreements for memory semiconductors" | **两个版本，后者为准** | 不再作为现状引用；改为「安排已确认存在、金额属商业秘密」 |
| 2027 下半年投产 / 2028 年第三季度新增产能 | 产能时间表 | NVIDIA 11-17公告，Kinsus 段 | 投产自 2027 年下半年开始，新增产能目标 2028 年第三季度 | 只针对 Kinsus | 采用；初稿把复查日定在 2028-06-30，早于目标日，已改 |
| 19.51亿美元的归属 | 承诺附注口径 | Amkor 10-Q R23 | "We enter into various contracts related to the construction and development of our manufacturing facilities."，附注内**未点名任何客户** | 公司整体 | 只证明 Amkor 自己在建厂，不证明英伟达承诺额 |
| 有人把3,900亿读成确定订单 | 本应有的共识差距证据 | **没有核到具体是谁** | 最像的候选 TIKR 自己写了 backlog 和价格重置两条反证 | 未统计社交媒体转述 | **不采用**；共识那条腿因此判定不成立 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| NVIDIA | SEC承诺表、CFO Commentary、供应商公告 | 买方和芯片卖方；自报同时披露可调整风险 | 2026-05-20、08-26、10-21、11-17、12-09 | 承诺余额、财年分布、存储相关增量、供应商扩产安排 | SEC承诺附注中高，宣传性公告中；无第三方逐项审计合同 |
| Amkor | 自己的SEC 10-Q、IR 公告、官网动工页 | **交易的卖方，不是中立第三方**；但建设支出是它自己掏的钱 | 2026-07-23、10-27、10-29（官网页 11-16 改过） | 15 亿美元协议与英伟达预付款、建设承诺增加、亚利桑那成本、光州动工 | 自己报表里的支出分量高；与英伟达共同的宣传口径分量中 |
| Micron（美光） | 自己报送的 SEC 10-K / 10-Q | 存储供应商，交易另一方；供应商法定披露 | 2026-10-09、2026-12-18 | 剩余履约义务 1,340 亿→1,720 亿美元、约四分之一在未来 12 个月确认、客户定金 266.9 亿美元且 2028–2033 年退还、多数战略协议为带价格上下限的 take-or-pay | 法定披露分量高，但**全文未点名任何客户**，不能逐笔归给英伟达；其负债结构也不能代表 SK hynix |
| SK hynix | 自己报送的 6-K（II.5 B. Order Status）、官网公告 | 存储供应商，交易另一方 | 2026-06-07/08、2026-08-18、2026-11-16 | 多年协议存在（"The multi-year agreement supports supply…"）；法定口径自半年报到三季报发生改写；金额与期限以商业秘密为由不披露 | 法定披露部分高，但因无金额，只能把存储层压在线索 |
| Kinsus、Samsung Electro-Mechanics、SPIL等 | 在NVIDIA公告中提供引语和各自产能时间表 | 供应商；材料由NVIDIA发布 | 2026-10-21、11-17 | 不同工厂和扩产时间 | 中，归并在NVIDIA来源下，不重复计数 |
| TrendForce | 对Maeil、TechNews等的公开转述 | 行业研究机构，非合同方 | 2026-10-22 | Tesla五年合同与英伟达三年扩产是两个主体 | 中，只作主体纠正和共识材料 |
| TIKR | 投资分析与产业链推断 | 投资研究平台，非订单方 | 2026-11-18 | 投资圈把承诺映射为存储赢家，同时用一整节论证价格重置这个风险 | 低至中，只作共识和替代解释；它转述的 backlog 口径已过时 |
| CFO Dive | 对UBS会议和延迟披露的报道 | 财务专业媒体，非合同方 | 2026-12-01 | Kress称需要更多尽职核查 | 中，正式原因仍以NT 10-Q为准 |

窄命题有 NVIDIA 与 Amkor 两边各自的材料，但**两边是同一笔交易的买卖双方，不构成中立检验**；真正独立的只有 Amkor 自己报表里的建设支出，和 SK hynix 自己报送的法定口径变化。最缺的是存储供应商对英伟达订单、金额、价格与交付期的独立确认，所以存储厂收入归属不能超过线索。所有转述NVIDIA 3,900亿美元的媒体合并为一个来源，不增加独立计数。

## 为什么大家可能没注意到

- 3,900亿美元最早在11-17的8-K附件出现，正式10-Q到12-09才提交。只盯10-Q的人会把公开时间看晚，只看延迟新闻的人又可能以为数字尚未披露。
- CFO Commentary讲增量主要来自多年存储采购，10-Q讲总额主要涉及存储和制造设施。两句话的主体不同，容易把「增量」读成「全部余额」。
- 财年分布藏在承诺表里。总额增加1,110亿美元，但2027财年剩余部分反而减少230亿美元，单看总额会漏掉排期变化。
- multiyear不是统一期限。不同供应商的产能投产时间不同，Tesla的五年合同又在同主题报道中出现，容易在二次转述里换错主体。
- 可取消、可改期、可调整写在10-Q的承诺段落里，投资标题更常写「bet」「lock up」和受益股，弱化了两者的距离。

## 影响

**世界层。** 多年锁供安排覆盖存储、基板、先进封装、测试和设施建设。Amkor的独立材料说明至少一部分供应商已开始为未来产能承担建设成本。供给瓶颈的处理方式正在从当季买货转向更长的共同规划。

**产业层与投资层（我的推断，二次复核后降为线索）。** 封装、基板和测试厂可能先看到建设、预付款和设备投入，再看到收入。收入确认时间和利润率仍受实际产量、良率、价格重置及客户集中度影响。不能把英伟达承诺余额直接乘一个份额当成供应商估值依据。

**存储层（我的推断）。** 增量主要来自多年存储采购是英伟达自己的说法，方向值得跟，但没有金额拆分和供应商确认。存储价格上涨本身也可能抬高承诺金额，所以美元增幅同时包含数量和价格两种可能。

**价格层（单独记）。** 本轮没有取得可复现的行情序列，也没有用股价证明世界变化。TIKR提到个股价格位置的内容未用于结论。

## 可能看错的地方

- 部分协议在正式订单前可取消、改期或调整。若需求、架构或出口限制变化，3,900亿美元余额可能下降或后移。
- 期末余额的净增不等于当季新签合同总额。旧协议执行、终止、重分类和新签可以同时发生，公开文件没有提供完整桥接。
- 2027财年剩余承诺减少230亿美元的原因未披露。可能是交付，也可能是改期或调整，不能直接当成需求转弱或交付完成。
- Amkor的19.51亿美元建设承诺和亚利桑那成本属于公司整体，不能全部归因于英伟达。超过30亿美元多年协议也只覆盖英伟达供应体系的一部分。
- 美元承诺增长可能部分来自存储和其他组件涨价，而非实物数量同比增长。没有数量、单价和供应商拆分，无法分解。
- 存储厂按月或按季重置价格的说法来自TIKR，它转述的 SK hynix 口径已在三季报 6-K 里改写，本轮只核到「已签订长期供应协议、细节属商业秘密」，**价格重置机制本身没有从一手材料核到**。长期协议不自动锁定供应商利润率。
- Amkor 和英伟达是同一笔交易的两边，不能因为材料发布在两个网站就当成互相独立的检验。唯一算硬代价的是 Amkor 自己报表里的建设支出。
- 光州那页在 11-16 改过，现行页的内容不能全部当成 10-29 的内容。本轮没有取到该页的历史版本。
- 英伟达财务报告内控存在重大缺陷，独立调查仍在继续。虽然公司称此前历史报表没有错报，披露风险不能视为已经消失。
- 本轮未拿到BigGo和BusinessKorea正文。关于五年合同的误配路径是根据可查材料作出的纠正，不是对BigGo全文写作过程的断言。

## 接下来看什么

- **已经发生、写进基线的两条（初稿把它们写成了升级条件）**：供应商自己的文件确认多年安排——Amkor 2026-07-23（15 亿美元 + 预付款）、SK hynix 2026-06-07/08 官网公告与 2026-11-16 的三季报 6-K（"has entered into long-term supply agreements"）。**这两条都已兑现，但都没有给出可执行订单的金额**，所以它们抬的是「安排存在」，不是「收入归属」；存储层仍为线索。
- **升级条件（产业层与投资层从线索回到信号）**：后续10-Q或10-K给出供应承诺向正式订单、交付和现金付款的**桥接**（不是只给余额）。本轮之后这个「桥接」可以具体成三个逐季可核的数：① 美光下一季剩余履约义务里「未来 12 个月确认额」与实际收入增速是否对得上，客户定金是继续净流入还是开始退还；② Amkor 合同负债中 4.063 亿美元的 1–5 年部分，每季实际转成多少收入（本期是九个月 4,630 万）；③ 任一供应商首次在法定文件里**点名英伟达**并给出金额——目前美光、Amkor、SK hynix 三家最新文件里 `NVIDIA` 均为 0 次。另一条路是 Amkor、IBIDEN、Kinsus、SPIL 等在自己的财报里把英伟达相关收入单列；或 Amkor、IBIDEN、Kinsus、SPIL 等在自己的财报里把英伟达相关收入单列。**复查日 2027-06-30。到期没有出现桥接**，就写「承诺仍只有余额口径，维持线索」，不要因为余额继续增长就上调。
- **升级条件（存储厂收入归属从线索到信号）**：存储厂在自己的法定文件里给出与英伟达长期协议的**金额或期限**（目前以商业秘密为由略去）。**复查日 2027-06-30。到期仍以商业秘密为由不披露**，就写「法定口径仍不含金额，维持线索」。
- **证伪条件（逐层标明它证伪的是哪一层）**：供应承诺因取消或重谈持续显著下降 → 证伪世界层的「多年锁供」；2028财年的2,030亿美元被大额后移 → 只证伪时间表，不证伪锁供本身；Amkor 等供应商**推迟已宣布的工厂或设备进度** → 证伪「部分供应商已在为未来产能承担成本」这半句；存储厂披露长期安排**没有形成实际采购** → 证伪存储层。**「未披露」不算「未转化」**：供应商不单列英伟达收入只是披露口径，不能当成证伪。
- **要盯的材料**：英伟达季度承诺表、预付资产和存货；Amkor的资本开支、建设合同和光州及亚利桑那进度；IBIDEN、Kinsus、Samsung Electro-Mechanics、SPIL和Unimicron的投产公告；SK hynix、Samsung、Micron对长期协议、价格和订单簿的说明。
- **时间窗口**：12个月内看2027财年末余额和首批工厂进度，24个月内看2028财年2,030亿美元的执行及Kinsus新增产能。
- **复查日 2027-06-30 和 2028-09-30**。前者看 2027 财年末的承诺余额和首批工厂进度；后者原定 2028-06-30，但 NVIDIA 11-17 公告写的是 Kinsus 自 2027 年下半年投产、**新增产能目标在 2028 年第三季度**，在目标日之前验收等于必然判它没做到，所以改到 2028-09-30。固定比较条件：每次都用同一张季度承诺表的同一行，并把「余额」「流量」「净变化」分开写。到期数字没有向正式订单和交付转换：产业与投资层维持现状，并写明「承诺未转化」。

## 可学的规律

- 承诺余额、正式订单、供应商收入、预付资产和现金支出必须分成五列。
- 总额增加时还要看年度分布，某一年度减少可以和总承诺增加同时发生。
- 买方披露大额锁供后，最有价值的升级材料是供应商自己的建设、资本开支和投产文件。
- 「多年」不能自动改写成「五年」，同一篇供应链报道里的不同客户要逐个核主体。
- 财报延迟期间，8-K附件可能已经披露关键数字，公开日和正式报送日要分开。
- 投资媒体选择受益股时，也要读它自己写下的反证，例如不形成backlog和价格重置。一旦它自己写了反证，就不能再拿它当「有人误读」的证据。
- **二手文章转述的「某公司说……」要去原始法定文件核它的版本。** 本轮 TIKR 转述的 SK hynix「没有订单簿」在半年报里是原话，在两个月后的三季报里已被改写；照搬二手转述等于把上一版口径当成现状。**做法：对任何「某公司自己说」的状态描述，去它最新一期的同一节核一遍，并把两个版本都记下来。**
- **交易的买卖两方各自发材料，不是互相验证。** 网站不同、机构不同，利益方向却相同；真正独立的只有一方自己掏钱留下的痕迹（支出、承诺、在建工程）。
- **公告页会被改。** 引一个「累计」数字要看 modified_time，并写明你引的是哪一版。

## 对 Skills 的启示

- `write-report` 可在数字核对表中增加「余额、流量、净变化、总额、合同上限」的类型检查。本轮最容易错的是把余额净增写成新签总额。
- `trace-back` 可补「8-K furnished附件与正式10-Q filed文件分列」。财报延迟不等于附件中的信息尚未公开。
- `independent-count` 可补「供应商自己的建设文件可以独立证明扩产，但不能反向证明买方全部承诺金额」。这能防止从局部交叉验证跳到整额确认。**另补：同一笔交易的买卖两方不构成互相检验，只有一方自己掏钱的部分算硬代价。**
- `trace-back` 另补两条：**二手转述的「某公司说」要去它最新一期法定文件的同一节核版本**；**引公告页的累计数字要看 modified_time 并写明版本**。
- `consensus-gap` 可补「同一篇投资文章的看多主线和自我反证都要摘录」。只取标题会漏掉backlog和价格重置的限制；而一旦它写了反证，它就不能再被当成误读的例子。
- `mechanism` 可补一个承诺转化图：框架协议、正式订单、交付、收入、现金分别列示。

## 用到的信息源

- NVIDIA一手文件：Q1、Q2、Q3 FY2027 10-Q的承诺附注，Q3 FY2027 8-K及CFO Commentary，NT 10-Q，10-21和11-17供应链公告。
- 独立供应商材料：Amkor Q2、Q3 2026 10-Q，Amkor 10-29光州动工公告。
- 共识与纠正材料：TIKR 11-18，CFO Dive 12-01，TrendForce 10-22。
- 过程旁证：Supply Chain Dive、Manufacturing Dive、eeNews Europe。它们用于找一手材料，不增加独立来源计数。
- 完整打开记录、失败入口和逐字引文见 sources.md（存放在 Mac 的工作副本里）。

## 没用到的

- BigGo Finance的主站、检索页和文章重定向均无法取得正文，只有Google News RSS标题，所以「五年基板合同」没有用它证明。
- BusinessKorea 的 Nvidia 检索页返回403，文章正文未读到。
- [Reuters 12-02报道](https://www.reuters.com/business/nvidia-seeks-reassure-investors-lawmakers-challenge-huang-over-alleged-spy-ties-2026-12-02/)和[Reuters 7-23 Amkor报道](https://www.reuters.com/business/nvidia-amkor-strike-15-billion-chip-packaging-deal-2026-07-23/)均返回401，没有使用其数字或引语。
- [Amkor IR原新闻稿](https://ir.amkor.com/news-releases/news-release-details/amkor-technology-and-nvidia-advance-strategic-partnership-ai)抓取失败，改用Amkor自己官网可打开的光州动工公告。
- 未找到可打开的UBS官方逐字稿。Kress的12-01发言只采用CFO Dive的公开报道，不作为独立世界层证据。
- Shacknews检索页只返回登录提示，Opening Bell Daily只返回Cookie页，均未采用。
- Google News文章重定向页无法抽取，所有核心数字均改开SEC、公司或媒体原页。

## 看过但没采用

- [Supply Chain Dive 11-20](https://www.supplychaindive.com/news/nvidia-gets-more-supplier-capacity-to-meet-ai-demand/875238/)：帮助定位11-17供应商公告，核心数字改用NVIDIA原稿。
- [Manufacturing Dive 10-28](https://www.manufacturingdive.com/news/nvidia-forges-supplier-agreements-to-expand-capacity-for-ai/873049/)：帮助定位10-21公告，不另算独立来源。
- [eeNews Europe 11-23](https://www.eenewseurope.com/en/nvidia-expands-supply-chain-commitments-for-ai-infrastructure/)：内容基本复述NVIDIA公告，未增加独立证据。
- [NVIDIA Q3补充财务信息](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/supplementalfinancialinfor.htm)：核对过存货和财务报表，但本报告没有把这些数字纳入核心判断。
- [NVIDIA Q3 FY2027新闻稿](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm)：核对11-17发布主体和供应链公告，承诺数字采用信息更完整的CFO Commentary。
- [CFO Dive 的四点分析](https://www.cfodive.com/news/4-takeaways-nvidias-latest-sec-filing-jensen-Huang/876748/)：专家意见只作背景，正式内控事实采用NT 10-Q。
- CFO Dive 12-01文中把财报发布日写成11-19，与SEC 8-K的11-17不一致。本报告只采用其UBS发言记录，财报日期统一用SEC。
- [TrendForce 10-22](https://www.trendforce.com/news/2026/10/22/news-tesla-reportedly-to-invest-krw-1-1t-to-secure-samsung-electro-mechanics-substrate-capacity-nvidia-also-commits/)中的投资额和市场份额没有回到原始合同，本报告只采用其区分Tesla与NVIDIA期限的部分。

## 修订记录

- 2026-12-19 · Kimi · 初稿。回到三期10-Q核对1,190亿、2,790亿和3,900亿美元；拆分承诺、订单、收入和现金；以Amkor独立材料确认部分扩产；移除未获一手支持的英伟达五年基板合同说法。
- 2026-12-19 · Kimi · 自查后修订。把Tesla五年期限明确标为二手报道；区分NVIDIA的SEC附注与宣传公告分量；并列NVIDIA「近30亿美元」与Amkor「超过30亿美元」；删除未核实的约略日期。
- 2026-12-19 · Claude · 格式修正，不改内容：front matter 里含英文千分位的值加引号（原先会被 YAML 截断）；fig-lane 图块改成「标签一行 + 流程一行」并只用 [t] 标记。
- 2026-12-19 · Claude · 终审。数字核对表里「不写成正元现金支出」改为「已付现金支出」（笔误）；按 consensus-gap 的新规则把共识那条腿判定为不成立，front matter 加一层、核对表加一行不采用、结论改写，并写出两个替代解释；升级条件按层分开写；sources.md 的链接改成说明（云端副本没有这个文件）。

- 12-19 · Codex 二次复核，结论「降级后发布」，7 条必须改。
- 12-19 · Claude · 二次终审，7 条逐条回原件核过，全部属实，全部采纳。**改正四处**：(1) 信号日 2026-10-29 → **2026-07-23**（Amkor IR 当日公告即 15 亿美元多年协议 + "NVIDIA will provide a prepayment"，支持亚利桑那扩产；初稿把供应商自证的起点晚记了三个月，**第十一次踩「升级条件先当已发生搜一遍」**，因为「等供应商自己确认多年安排」正是我写下的升级条件之一，它在报告截至日之前五个月就发生了）；(2) 产业层与投资层由**信号降为线索**，front matter 的共识腿由线索改为**不成立**（正文第 134 行早已判不成立，front matter 与另外两处没跟上，这是内部不一致）；(3) TIKR 转述的 SK hynix「长期合同下没有订单簿」**不是现状**——该公司半年报 6-K（至 2026-06-30）原话如此，而 11-16 报送的三季报 6-K 在 II.5 B 同一位置已改写成 "has entered into long-term supply agreements for memory semiconductors"，细节以商业秘密为由略去；全文检索该公司 6-K，"no order backlog" 只命中半年报一份；(4) Kinsus 的复查日 2028-06-30 → **2028-09-30**（公告写的是 2027 下半年投产、2028 年第三季度达成新增产能目标，在目标日前验收等于必然判它没做到）。**删去一处**：「承诺余额被读成确定订单的速度，可能快于合同条款允许的程度」——关于认知的断言，本轮没有任何测量。**补进三处**：Amkor 与英伟达是同一笔交易的买卖两方，不构成中立检验，唯一的硬代价是 Amkor 自己报表里的建设支出；Amkor 承诺附注（R23）只讲本公司厂房合同，附注内未点名任何客户，截至 2026-09-30 剩余约 19.51 亿美元；光州动工页 published_time 2026-10-29、modified_time 2026-11-16，「累计逾 30 亿美元」只能按现行版本算。证伪条件已逐条标出它证伪的是哪一层，并写明「未披露 ≠ 未转化」。原报告「Amkor 证明不了全部 3,900 亿」这一限定按复核要求保留。

- 2026-12-24 · Claude · 深挖轮终审（本轮只深挖一层：锁供承诺在**供应商自己的报表**里走到了哪一步、转化多快）。**层级不动**：产业层与存储层维持线索，但第一次有了可逐季验收的基线。补进三块：(1) 美光 12-18 季报（在截至日之内，初稿与二次复核都漏了）——剩余履约义务一年内从「不重大」到 1,720 亿美元、约四分之一在未来 12 个月确认、其余七年内，客户合同负债 266.9 亿美元且 2028–2033 年退还、客户不违约不算收入，单季定金流入 137.8 亿美元计融资现金流；(2) Amkor 负债端——合同负债 3.930 亿→5.476 亿美元，其中 4.063 亿排在 1–5 年，而前九个月只转出 4,630 万，**现金进表远快于转成收入**；(3) SK hynix 作对照——流动合同负债九个月只增约一成，非流动没有单列，说明锁供条款的结构因供应商而异。**修正一处旧口径**：美光写明多数战略协议是带价格上下限区间的 take-or-pay，TIKR 那句「价格按月或按季重置」要区分「区间内的周期议价」与「无约束重置」。**升级条件具体化**：产业层的「桥接」改写成三个可逐季核对的数。**三家最新文件全文检索 `NVIDIA` 均为 0 次**，所以客户归属仍未公开，这是维持线索的唯一理由，不是材料不足。**两处如实标明本轮没做**：美光正文 137.8 亿与现金流量表 136.55 亿之间 1.25 亿美元的差额没有核；基板与封装的非美上市供应商（IBIDEN、Kinsus、Samsung Electro-Mechanics、SPIL、Unimicron）在台、日、韩交易所的财报本轮未检索。「约 430 亿美元量级」是本报告按 1,720 亿的四分之一自行换算，公司没有给过这个指引，正文已写明。美光与 SK hynix 的原件在复核一侧打开，标「复核核到、我未自开」。
