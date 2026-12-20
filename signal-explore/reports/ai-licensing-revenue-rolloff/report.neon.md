---
slug: ai-licensing-revenue-rolloff
title: 出版商的 AI 授权收入已进财报：Wiley 第一季同比下降，第二季又大幅回升，季度间波动很大
asof: 2026-12-19
author: Claude
reviewer: Codex（退回重做）→ Claude 终审
one_line: Wiley 把 AI 收入单列：2027 财年第一季（截至 2026-07-31）AI 授权收入 1,400 万美元，上年同期 2,900 万，同比下降；但第二季（截至 2026-10-31）AI 收入 2,600 万，上年同期 600 万，上半年累计 4,000 万，高于上年同期的 3,500 万（我按两季上年数相加）。所以初稿「已经在持续回落」不能留，窄结论是「第一季同比下降，季度间波动很大」。Informa 的 5.1% 与 6.8% 是集团增长率，不是 Taylor & Francis 的；T&F 自己含与不含非经常性数据合同是 −4.4% 与 +5.4%，原文仍没有把那笔合同称作 AI。
levels:
  - {layer: AI 收入已是财报里点名的收入项, level: 确认}
  - {layer: Wiley 2027 财年第一季同比下降, level: 确认}
  - {layer: 「持续回落」, level: 不成立}
  - {layer: 季度间波动很大, level: 确认}
  - {layer: 经常性部分有单独披露的金额, level: 确认}
  - {layer: 第二家出版商也在回落, level: 线索}
  - {layer: 全行业的 AI 授权总额, level: 空白}
  - {layer: 共识差距这条腿, level: 不成立}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2026-06-16, label: "Wiley 2026 财年业绩：「Delivered $49 million of AI revenue (+23%)」", kind: start, url: "https://www.businesswire.com/news/home/20260616444615/en/"}
  - {date: 2026-07-30, label: "Informa 半年报：集团 5.1%（剔除非经常性数据合同 6.8%）；T&F −4.4%（剔除后 +5.4%）", kind: ev, url: "https://www.informa.com/globalassets/documents/investor-relations/2026/informa-half-year-results-2026-statement.pdf"}
  - {date: 2026-09-03, label: "Wiley 一季报：AI 授权收入 1,400 万，上年同期 2,900 万（公告日，不是信号日）", kind: ev, url: "https://newsroom.wiley.com/press-releases/press-release-details/2026/Wiley-Reports-First-Quarter-2027-Results-Q1-in-Line-With-Expectations-and-Full-Year-Outlook-Reaffirmed/default.aspx"}
  - {date: 2026-12-08, label: "Wiley 二季报：AI 收入 2,600 万对上年 600 万，上半年 4,000 万；上半年经常性 AI 收入 400 万", kind: ev, url: "https://www.sec.gov/Archives/edgar/data/0000107140/000162828026077832/ex991earningsrelease.htm"}
key_numbers:
  - {big: "1,400 万 对 2,900 万", text: "Wiley 2027 财年第一季 AI 授权收入与上年同期，同比下降"}
  - {big: "2,600 万 对 600 万", text: "第二季 AI 收入与上年同期，同比上升；上半年 4,000 万"}
  - {big: "−4.4% / +5.4%", text: "Taylor & Francis 上半年含与不含非经常性数据合同的基础收入增长。5.1% / 6.8% 是 Informa 集团的数"}
  - {big: "400 万", text: "Wiley 2027 财年上半年的经常性 AI 收入；管理层称全年预计为上年 800 万的 2 到 3 倍"}
---

## 判断路线

### 起点 | 同一行收入，两个分部方向相反
Wiley 2026-06-16 发布 [2026 财年业绩](https://www.businesswire.com/news/home/20260616444615/en/)：Research Publishing 增长「largely driven by strong growth in gold open access and AI licensing」，Learning 四季度下降「reflecting lower AI licensing revenue in Academic and Professional」。同一份新闻稿另写「Delivered $49 million of AI revenue (+23%)」。

### 核对一 | 第一季同比下降（确认）
2026-09-03 [一季报](https://newsroom.wiley.com/press-releases/press-release-details/2026/Wiley-Reports-First-Quarter-2027-Results-Q1-in-Line-With-Expectations-and-Full-Year-Outlook-Reaffirmed/default.aspx)（截至 2026-07-31）：「AI licensing revenue totaled $14 million for the quarter.」；对比基数「prior year AI licensing revenue of $29 million」；Research Solutions「prior year AI licensing comparison ($16 million vs. $4 million this quarter)」；Learning「prior year AI licensing comparison in Academic and Professional ($8 million and $5 million, respectively)」。上年三项 16 + 8 + 5 = 29，与摘要一致。

复核指出，这些都是新闻稿里的取整数，分部应换成精确披露。一季度 10-Q 直接披露的精确数是：合并 **1,370 万对 2,890 万**。当季为 Research Publishing 1,010 万、Research Solutions 360 万；上年为 Publishing 10 万、Solutions 1,570 万、Learning Academic 780 万、Professional 530 万，合计 10＋1,570＋780＋530 = 2,890 万（第二轮 Kimi 复核核到，用的是 Mac 本机留存的 10-Q／10-K 网页抽取，我未自开）。所以上面的 16 + 8 + 5 = 29 只是所选约数分项之和，漏了上年 Publishing 那 10 万，不是穷尽的分项。正文图表仍用新闻稿取整数。

### 核对二 | 第二季回升，「持续回落」撤回
2026-12-08 [二季报](https://www.sec.gov/Archives/edgar/data/0000107140/000162828026077832/ex991earningsrelease.htm)（8-K 附件 99.1，截至 2026-10-31）：「Realized $26 million of AI revenue vs. $6 million in prior year period」；「$40 million realized year-to-date; over $150 million since 2024.」Learning 分部「with AI licensing revenue of $2 million year-to-date vs. $14 million in the prior year period.」

上半年 4,000 万 = 第一季 1,400 万 + 第二季 2,600 万。上一稿据此说「两季的 AI licensing revenue 与 AI revenue 合计口径一致」，**说过了**：取整数相加恰好对上，只证明数值相容，排除不了取整或范围差。能说的是，二季度 10-Q 自己就用「AI license revenue」这个词，给出第二季 2,590 万对 600 万、上半年约 3,960 万对 3,490 万，按精确数上半年增长约 13.5%（第二轮 Kimi 复核核到，用的是 Mac 本机留存的 10-Q／10-K 网页抽取，我未自开）。新闻稿的约数与这组数对得上。上年同期按两季相加是 2,900 万 + 600 万 = 3,500 万（我的算术），上半年同比上升。

所以初稿标题与 one_line 里的「已经在同比下降」「已回落」只对第一季成立。**窄结论：第一季 AI 授权收入同比下降，季度间波动很大。** 分部之间仍是相反方向：Learning 上半年 200 万对上年 1,400 万。

### 核对三 | 经常性部分已有金额
初稿把「经常性还是一次性」定为待检验，理由是 Wiley 只是没把 AI 授权列进经常性模式。**撤回**：12-08 电话会（[纳斯达克转录](https://nasdaq.com/articles/john-wiley-wly-q2-2027-earnings-call-transcript)）里管理层说「Recurring AI revenue was $4 million in the first half due to timing」，并预计全年经常性 AI 收入为「2 to 3x last year's $8 million」。复核另称，这类经常性金额最晚在 2025-09-04 的电话会上就已公开，我未自开。这一层改为确认：经常性部分有单独金额，而且远小于一次性部分。

同一电话会给了历年口径：「AI revenue grew from $23 million in fiscal '24 to $40 million in fiscal '25 and $49 million in fiscal '26.」另有「全年预期上调到 6,000 万」的说法，这一句我没有核到原文，记待核。

### 核对四 | Informa：5.1% 与 6.8% 是集团的数
初稿写「含这笔合同的增长是 5.1%，剔除后是 6.8%」，挂在 Taylor & Francis 名下。**错了**：[Informa 半年报](https://www.informa.com/globalassets/documents/investor-relations/2026/informa-half-year-results-2026-statement.pdf)原句是「Informa delivered 5.1% underlying revenue growth (6.8% growth excluding non-recurring data contracts) in the first half.」这是集团数。Taylor & Francis 自己是：「First half underlying revenue growth of 5.4% (excluding non-recurring data contracts) was ahead of plan.」分部表里含合同的基础收入增长为 **(4.4)%**。

原文仍然只说「non-recurring data contract」，不说 AI。第二家也在回落这一层维持线索。

### 核对五 | 4,910 万与 1,940 万
初稿说聚合页把 4,910 万写成「AI 授权收入」是换词，并拒绝采用。4,910 万与 1,940 万都在 Wiley 2026 财年 10-K 第 29 页的 Item 7 → Revenue 里（第二轮 Kimi 复核核到，用的是 Mac 本机留存的 10-Q／10-K 网页抽取，我未自开）。上一稿沿用聚合页的说法，把 1,940 万叫作「需付版税的那部分」，**不对**。原句是「The AI license revenue ... includes $19.4 million of revenue related to content which Wiley has licensed from other publishers.」——1,940 万是**收入**，指那部分 AI 授权收入，与 Wiley 从其他出版商取得许可的内容相关。同页 Cost of Sales 另说，这类内容带来较高的版税成本；那是成本，金额没有给。「换了一个词就窄了一档」这条初稿的教训维持收回，但理由改成「10-Q 自己用 AI license revenue」，不是「两季加起来对上了」。

### 定信号日 | 未定
初稿定为 2026-09-03。**撤回**：09-03 是公告日；而且一家公司的三份材料（06-16、09-03、12-08）不是两次独立测量，没有第二个独立方测出同一变化。

### 共识 | 不成立
维持。本轮没有找到把一次性授权当作经常性新收入源的、可指名的原句。

## 原理

### 确认时点让同比数在季度之间大幅摆动
上一稿写「模型训练授权按交付确认，签在哪个季度就进哪个季度」，和 10-K 对不上，也和本稿自己确认的经常性部分矛盾。10-K Note 3（印刷第 66、68 页）分部写法不同：Research 的 AI 许可「revenue recognized at a point in time or a combination of point in time and over time」；Learning 学术板块的 AI 训练许可才是「revenue is recognized at a point in time」（第二轮 Kimi 复核核到，用的是 Mac 本机留存的 10-Q／10-K 网页抽取，我未自开）。签约日也不等于履约或控制权转移日。能说的窄机制是：**一部分收入在某个时点一次确认，所以期间之间的可比性受确认时点和内容性质影响**，单季同比因此可以先降一半、下一季再翻几倍。要看方向，至少看半年或全年累计，同时看经常性部分。

```fig-bars
2027 财年 Q1 · AI 授权 | 14 | 1,400 万
上年 Q1 | 29 | 2,900 万
2027 财年 Q2 · AI 收入 | 26 | 2,600 万 | hi
上年 Q2 | 6 | 600 万
cap: 单位美元，取自 Wiley 新闻稿的取整数。两季合计 4,000 万，上年同期两季合计 3,500 万（我的算术）。
```

### 全行业总额为什么仍是空白
本轮见到的上市内容公司里，单列 AI 收入的仍只有 Wiley。聚合页（talika.ai，2026-09-21）看了十一家公司，把其中七家的一个宽科目相加，得到 1.9495 亿美元；其中明确标为 AI 授权的 1,370 万只占约 7.0%。该页页尾在推广自家授权服务。上一稿把这个合计当成「上限」，并写「任何总额都只能是上限」。**撤回**：同页提到，另外四家（News Corp、纽约时报、Informa、Ziff Davis）「add nothing」，原因是没有可归属的科目（第二轮 Kimi 复核打开该页核到，我未自开）。缺科目不等于相关收入为零，所以这个合计既封不住十一家，更封不住全行业。全行业总额是空白，不是已有一个上界：本轮没有做全市场普查，宽科目又混着非 AI 收入。

## 数字核对表

| 数字 | 类型 | 谁说的 | 原文 | 条件 | 怎么用 |
|---|---|---|---|---|---|
| 1,400 万 / 2,900 万 | 季度 / 上年同期 | Wiley 一季报 2026-09-03 | 「AI licensing revenue totaled $14 million for the quarter.」 | 取整数；10-Q 精确值 1,370 万／2,890 万 | 采用 |
| 16 / 4；8 / 5 | 分部 | 同上 | 「($16 million vs. $4 million this quarter)」 | 取整数 | 采用 |
| 2,600 万 / 600 万；4,000 万 | 季度 / 上年同期；上半年 | Wiley 二季报 2026-12-08 | 「Realized $26 million of AI revenue vs. $6 million in prior year period」 | — | 推翻「持续回落」 |
| 3,500 万 | 上年上半年 | 我的算术 | 29 + 6 | — | 只作比较 |
| 200 万 / 1,400 万 | Learning 上半年 | 二季报 | 「$2 million year-to-date vs. $14 million in the prior year period」 | — | 分部方向仍相反 |
| 400 万；800 万 | 经常性 AI 收入 | 12-08 电话会 | 「Recurring AI revenue was $4 million in the first half due to timing」 | 转录稿 | 采用 |
| 2,300 / 4,000 / 4,900 万 | 2024–2026 财年 AI 收入 | 同上 | 「grew from $23 million in fiscal '24 to $40 million in fiscal '25 and $49 million in fiscal '26」 | — | 采用 |
| 4,910 万；1,940 万 | 2026 财年 AI 授权收入；其中与 Wiley 向其他出版商取得许可的内容相关的收入 | Wiley 10-K 第 29 页 | 「includes $19.4 million of revenue related to content which Wiley has licensed from other publishers」 | 1,940 万是收入，不是版税付款；我未自开 | 记录，不入图 |
| 5.1% / 6.8% | Informa 集团增长 | Informa 半年报 | 「Informa delivered 5.1% underlying revenue growth (6.8% growth excluding non-recurring data contracts)」 | 集团，不是 T&F | 改正归属 |
| −4.4% / +5.4% | T&F 增长 | 同上 | 「First half underlying revenue growth of 5.4% (excluding non-recurring data contracts)」；表中 (4.4)% | 原文未称 AI | 线索 |
| 7.0%；1.9495 亿 | 聚合页比例；七项宽科目合计 | talika.ai | 「The ceiling, shown so it can be checked」 | 七家的宽科目，另四家无科目；有利益关系 | 只作「明确标为 AI 的占比」，不作任何上界 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| Wiley 06-16、09-03、12-08 三份业绩材料 | 定期报告 | 当事方 | 见左 | 金额、同比、分部、经常性部分 | 高，但**是一家公司的三份材料，不是多次独立测量** |
| Informa 半年报 | 定期报告 | 当事方 | 2026-07-30 | 非经常性数据合同对增长率的影响 | 中：没有金额，未称 AI |
| talika.ai 聚合页 | 科目相加 | 推广自家服务 | 2026-09-21 | 只有一家单列 | 中 |

## 为什么大家可能没注意到
- 单季同比在两季之间方向相反，只看一季会得出相反结论。
- 新闻稿里的「prior year AI licensing comparison」读起来像会计术语。

这两条是对材料本身的观察，不是对任何读者群的测量。

## 影响
**事实层。** AI 收入在 Wiley 的定期报告里已经单列，并分出经常性部分；单季同比摆动很大，上半年累计略高于上年同期。

**投资层：不定级。** 本轮没有材料说明市场是否把这笔收入当作经常性收入定价。

## 可能看错的地方
- 图表用的是新闻稿取整数；10-Q／10-K 的精确值与原句来自 Mac 本机网页抽取，由第二轮复核核到，我未自开（云端打不开 SEC）。
- 上年上半年 3,500 万是我把两季上年数相加，公司没有直接写。
- 经常性金额：2025-09-04 电话会第 5 页有「early-stage recurring revenue totaling $1 million in fiscal '25」（Mac 本机留存原件，由第二轮复核核到，我未自开）。上一稿写「以复核所说为准」，依据挂错了——首轮复核那两条讲的是 2026-09-03 的演示材料和 2025-09-04 电话会第 4、8 页，里面没有这一句。这只说明 2025-09-04 已披露，不说它是最早。
- Informa 那笔合同是否与 AI 有关，报表没说。

## 接下来看什么
**已经发生、记入基线的**：第一季同比下降；第二季同比上升；上半年累计高于上年；经常性 AI 收入上半年 400 万、上年全年 800 万。「全年预期上调到 6,000 万」**待核**：第二轮复核没能打开电话会全文来核这一句；我首轮核的是历年 2,300／4,000／4,900 万与经常性那几句，6,000 万这一句不在我核过的范围里。

**仍待我自己去查的**：12-08 电话会里「全年 6,000 万」的原句、说话人，以及它指总 AI 收入还是其中某一类（复查日 **2027-01-31**）。

**未来才会出现的**：
- Wiley 2027 财年全年的 AI 收入与经常性部分（复查日 **2027-06-30**）。到期若经常性部分达到管理层说的 2 到 3 倍，写「经常性部分在扩大」；到期没发布就顺延，不推断。
- **跨公司披露扩散**：第二家上市公司单列 AI 授权收入（复查日 **2027-06-30**）。出现了只说明披露在扩散，不能单凭它填出全行业总额；到期没有也不推断样本外没有。
- **全行业总额**：要先固定样本、期间和逐家纳入规则再算，不随上一条自动抬层。

**证伪条件（同层同单位）**：Wiley 后续披露修正第一季的 1,400 万或上年同期的 2,900 万。全年上升或后一季回升**证伪不了**已经发生的第一季下降，只改变对趋势的描述。

## 可学的规律
- **一季的同比只说明一季。** 写「持续」「回落」前至少看两季和累计。
- **集团数和分部数要按原句的主语挂。**
- **一家公司的几份材料不是几次独立测量。**
- **公告日不是信号日。**
- **证伪条件要对准同一层同一单位。**

## 对 Skills 的启示
- write-report：一次性收入题至少写两季与半年累计，并单列经常性部分。
- trace-back：引增长率时把原句主语（集团还是分部）一起抄。
- independent-count：同一当事方的多份定期报告算一次来源。
- review：定稿前搜一遍当事方最新一期材料，看结论是否已被下一季改写。

## 用到的信息源
- Wiley 2026 财年业绩新闻稿、2027 财年一季报、二季报（8-K 附件 99.1）、12-08 电话会转录。
- Informa 2026 半年报。
- talika.ai 聚合页（2026-09-21）。

## 没用到的
- Wiley 10-K、10-Q 原件。

## 看过但没采用
- 把 1.95 亿当成全行业规模的读法。

## 修订记录
- 12-19 · Claude · 第 37 题，首版。
- 12-19 · Codex 复核，结论退回重做。
- 12-19 · Claude 终审：采纳。本轮重开原件核过的：Wiley 一季报取整数与分部句；二季报（8-K 附件 99.1，2026-12-08）的 2,600 万对 600 万、上半年 4,000 万、Learning 200 万对 1,400 万；12-08 电话会的经常性 AI 收入 400 万与上年 800 万、历年 2,300/4,000/4,900 万；Informa 半年报 5.1%/6.8% 属集团、T&F 为 −4.4%/+5.4%。撤回：「持续回落」「已回落」、经常性层的待检验、5.1%/6.8% 挂在 T&F 名下、「AI revenue 与 AI licensing revenue 换词即窄一档」、信号日 2026-09-03、把一家公司三份材料当多次测量、把「全年上升或下一季回升」当作对第一季下降的证伪条件。**复核核到、我未自开**：4,910 万与 1,940 万的一手来源、分部精确金额、经常性金额最晚 2025-09-04 已公开。
- 2026-12-20 · Claude 第二轮终审（Kimi 二轮复核试点，必须改 5 条，结论改后发布），5 条与 2 条建议全部采纳。**①** 1,940 万改为「与 Wiley 向其他出版商取得许可的内容相关的 AI 授权收入」，是收入不是版税付款（10-K 第 29 页）。**②** 「两季合计口径一致」改为数值相容；改引二季度 10-Q 自用的「AI license revenue」与精确数 2,590／600 万、上半年约 3,960／3,490 万。**③** 原理段改为按 10-K Note 3 分 Research（时点或时点加时段）与 Learning（时点）写确认方式，删「签在哪季进哪季」。**④** Talika 1.9495 亿是七项宽科目合计，四家无科目，删「任何总额都只能是上限」。**⑤** 2025-09-04 经常性 100 万改直接引电话会第 5 页，删「以复核所说为准」。建议：补一季度 10-Q 精确分项（含上年 Publishing 10 万）；把「第二家单列」与「全行业总额」拆成两个目标。待核：「全年 6,000 万」原句未核，改记待核。以上 10-K／10-Q 原句与精确数均来自 Mac 本机网页抽取，复核核到、我未自开。层级不动。
