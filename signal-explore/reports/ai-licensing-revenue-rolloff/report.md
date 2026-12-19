---
slug: ai-licensing-revenue-rolloff
title: 出版商的 AI 授权收入已经进了财报，而且已经在同比下降
asof: 2026-12-19
author: Claude
reviewer: 待复核
one_line: Wiley 是本轮唯一把「AI 授权收入」单列成一行的上市公司：截至 2026-07-31 的季度是 1,400 万美元，而上年同期是 2,900 万美元，同比腰斩，公司自己把它写成两个分部收入下滑的原因。Informa 旗下 Taylor & Francis 这半年「没有新的非经常性数据合同」，但它从头到尾没有把那笔合同称作 AI。所以「已入账」和「已回落」能站住，「全行业规模」仍然是空白。
levels:
  - {layer: AI 授权收入已是财报里点名的收入项, level: 确认（公司自己给了季度金额与分部拆分）}
  - {layer: 这笔收入正在同比下降, level: 确认（但只有一家给了可比金额）}
  - {layer: 第二家出版商也在回落, level: 线索（Informa 没有把那笔合同称作 AI）}
  - {layer: 经常性还是一次性, level: 待检验（一家明说非经常性，另一家只是没把它列进经常性模式）}
  - {layer: 全行业的 AI 授权总额, level: 空白（只有一个自带利益关系的聚合页给了「上限」）}
  - {layer: 共识差距这条腿, level: 不成立}
window: 6 到 12 个月
signal_day: 2026-09-03
timeline:
  - {date: 2026-06-16, label: "Wiley 2026 财年业绩：AI 授权同时是 Research 增长的原因和 Learning 下滑的原因", kind: start, url: "https://www.businesswire.com/news/home/20260616444615/en/"}
  - {date: 2026-07-30, label: "Informa 半年报：Taylor & Francis 本期没有新的非经常性数据合同，增长 5.1%（剔除后 6.8%）", kind: ev, url: "https://www.informa.com/globalassets/documents/investor-relations/2026/informa-half-year-results-2026-statement.pdf"}
  - {date: 2026-09-03, label: "Wiley 2027 财年一季报：AI 授权收入 1,400 万美元，上年同期 2,900 万美元", kind: sig, url: "https://newsroom.wiley.com/press-releases/press-release-details/2026/Wiley-Reports-First-Quarter-2027-Results-Q1-in-Line-With-Expectations-and-Full-Year-Outlook-Reaffirmed/default.aspx"}
  - {date: 2026-09-21, label: "一个聚合页把十一家公司的相关科目相加，明说这是「上限」不是估计，其中明确标为 AI 授权的只占 7.0%", kind: ev, url: "https://talika.ai/signal/ai-data-licensing-revenue-public-companies-q2-2026"}
key_numbers:
  - {big: "1,400 万 → 对 2,900 万", text: "Wiley 截至 2026-07-31 的季度 AI 授权收入，与上年同期。公司自己写在摘要里"}
  - {big: "7.0%", text: "聚合页算出的 1.95 亿美元「上限」里，明确标为 AI 授权的只有 1,370 万美元。其余是订阅、GIF、新闻聚合分成等非 AI 收入"}
  - {big: "5.1% 对 6.8%", text: "Informa 学术市场分部含与不含那笔非经常性数据合同的增长率。公司只给了增长率，没给金额"}
---

## 判断路线

### 起点 | 同一家公司，同一行收入，两个方向
2026-06-16，Wiley 发布 [2026 财年（截至 2026-04-30）业绩](https://www.businesswire.com/news/home/20260616444615/en/)。同一份新闻稿里，AI 授权出现了两次，方向相反：

> Research Publishing 增长 "largely driven by strong growth in gold open access and AI licensing."
> Learning 分部四季度收入下降，"reflecting lower AI licensing revenue in Academic and Professional, macro headwinds, and retail channel softness."

一行收入同时是一个分部增长的原因和另一个分部下滑的原因。这意味着它既不是一笔整体的顺风，也不是整体的逆风，而是**按分部各自签约、各自到期**的东西。

### 核对 | 三个月后，金额出来了，是腰斩
2026-09-03 的[一季报（截至 2026-07-31）](https://newsroom.wiley.com/press-releases/press-release-details/2026/Wiley-Reports-First-Quarter-2027-Results-Q1-in-Line-With-Expectations-and-Full-Year-Outlook-Reaffirmed/default.aspx)摘要里，Wiley 第一次把金额写清楚：

> "AI licensing revenue totaled $14 million for the quarter."
> "offset by prior year AI licensing revenue of $29 million"
> Research Solutions 下滑 "largely due to prior year AI licensing comparison ($16 million vs. $4 million this quarter)."
> Learning 分部 "reflecting prior year AI licensing comparison in Academic and Professional ($8 million and $5 million, respectively)"

> **内部对得上**：上年同期分部数 16 + 8 + 5 = 29，正好等于摘要里的 2,900 万。本季 1,400 万里 Research Solutions 占 400 万，其余来自 Research Publishing（这一块公司只说增长，没给金额）。
>
> 这是一个**对自己不利**的数字，而且是公司主动写在摘要第一屏的。按 independent-count 的规矩，这类披露分量最高。

公司同时写了它想往哪走：

> "The pipeline continues to expand across model training, commercial licensing, and subscription knowledge feeds."

一次性的模型训练授权之外，开始提「订阅式知识流」——也就是把一次性收入改造成经常性收入的尝试。

### 核对 | 第二家只能给到线索
Informa 的 [2026 半年报](https://www.informa.com/globalassets/documents/investor-relations/2026/informa-half-year-results-2026-statement.pdf)（截至 2026-06-30，2026-07-30 发布）里，Taylor & Francis 这一块写的是：

> "The value of our data and content is continuing to attract licensing interest"、"we are exploring a range of opportunities both with AI companies and other corporates"
> "In H1 2025, Taylor & Francis secured a significant non-recurring data contract"
> "the absence of any new, non-recurring data contracts in the period"

含这笔合同的增长是 5.1%，剔除后是 6.8%——**只有增长率，没有金额**。

> 更要紧的一点：**这份半年报从头到尾没有把那笔合同称作 AI 合同**。它用的词是 "non-recurring data contract"。所以把它当成「第二家 AI 授权收入回落」的证据，是我替它加的标签。这一层只能给线索，并写明为什么。

### 核对 | 唯一的全行业数字自带三重限定
2026-09-21 有[一个聚合页](https://talika.ai/signal/ai-data-licensing-revenue-public-companies-q2-2026)把十一家上市内容公司的相关科目放在一起。它的做法比我预想的规矩：

- 它给的是**上限**不是估计：把每家公司里**可能**含 AI 或数据授权款项的最小科目相加，约 1.95 亿美元，并写明其中大部分是订阅、会员、新闻聚合分成等非 AI 收入。
- 明确标为 AI 授权的只有 Wiley 那 1,370 万美元，占这个上限的 **7.0%**。
- 它自己在页尾推广自家的授权服务，**有方向性利益**。

> 所以「全行业的 AI 授权总额」这一层写**空白**，而不是引用 1.95 亿。理由不是这个页面不可靠——它恰恰把自己的口径写得很清楚——而是**结构性的**：除 Wiley 外没有一家公司单列这一行，其余公司的科目把 AI 授权和订阅、会员、音乐授权、数字资产管理混在一起，所以任何总额都只能是上限。要让这一层出现，需要的是更多公司单列这一行，不是更多的估算。

### 不采用 | 「全年 4,900 万美元」这个数不能和季度数并排
[聚合页](https://talika.ai/signal/ai-data-licensing-revenue-public-companies-q2-2026)把 Wiley 2026 财年的 AI 授权收入写成 4,910 万美元。而 Wiley 自己 [06-16 的新闻稿](https://www.businesswire.com/news/home/20260616444615/en/)里，那句话是：

> "Delivered $49 million of AI revenue (+23%)"

**原文写的是 "AI revenue"，不是 "AI licensing revenue"。** 这两个词在同一家公司的同一批材料里都出现过，而且 06-16 那一句出现在与 AI 和数据分析业务并列的语境里。本轮我没有打开 Wiley 的财报原件去确认这 4,900 万到底含哪些口径，所以：这个数只记为「公司自称的全年 AI 收入」，**不用来和季度的 1,400 万做任何比较或推算**。

> 这正是 trace-back 里那条规矩的又一个例子：二手页面把一个词换掉（AI revenue → AI 授权收入），数字一个没错，含义却窄了一档。

### 找共识 | 这条腿不成立
公开叙事里最常见的一句是「出版商终于从 AI 公司那里拿到钱了」。要判这条腿，得找到一个把一次性授权当成经常性新收入源的、可指名的群体和原句。本轮找不到：

- 唯一给了金额的公司自己把下滑写在摘要第一屏，还把分部拆开。
- 唯一的全行业聚合页自己写明那是上限、自己算出 7.0% 的占比、自己声明利益关系。
- 另一家公司从一开始就用 "non-recurring" 这个词。

**三方都把限定写在了明面上**，所以拿不出被误读的原句。替代解释很直接：这件事的披露质量本来就高——它发生在定期报告里，而定期报告有既定的科目和比较期。

### 分开层级
- **已入账**：有季度金额、有分部拆分——**确认**。
- **已回落**：同比 2,900 万 → 1,400 万——**确认**，但只有一家给了可比金额。
- **第二家也在回落**：Informa 没有把那笔合同称作 AI——**线索**。
- **经常性还是一次性**：Informa 明说 non-recurring；Wiley 把 AI 授权排除在它列举的 "recurring revenue models"（订阅与转换协议）之外，但那是**没有列入**，不是明说——**待检验**。
- **全行业总额**：**空白**（结构性：除一家外无人单列）。
- **共识差距**：**不成立**。

## 原理

### 一次性授权和经常性收入的区别写在确认方式里
模型训练授权是一次交付、一次确认：合同签了、数据交了，收入就进了那一个季度。它不会在下一年自动重来，所以第二年同期就变成了一个**对比基数**。这正是 Wiley 一季报里反复出现的那个词——"prior year AI licensing comparison"。

订阅式的知识流不一样：它按期间摊，所以下一年同期还在。公司把 "subscription knowledge feeds" 和 "model training" 并列写进管道，说明它知道这两种钱的性质不同。

```fig-bars
上年 Research Solutions | 16 | 1,600 万美元
上年 Learning · Academic | 8 | 800 万美元
上年 Learning · Professional | 5 | 500 万美元
本季 Research Solutions | 4 | 400 万美元 | hi
cap: 单位都是美元，口径是 Wiley 自己在一季报摘要与分部讨论里给的金额。上年三项相加 2,900 万，等于摘要里的上年同期数；本季合计 1,400 万，其余来自 Research Publishing（公司只说增长，未给金额）。
```

### 为什么「全行业总额」是空白而不是算不出来
十一家公司里只有一家单列了这一行。其余各家把它混在 "Other revenue"、"Licensing and other"、"Digital other"、"Data, Distribution, and Services" 这类科目里，而这些科目同时装着会员费、GIF 库、新闻聚合分成、音乐授权、数字资产管理。把这些科目整个相加，得到的是一个**上限**；把上限当成规模，就是把别的生意算进了 AI。

```fig-gate
一行单列的 AI 授权收入 | 十一家里有一家（Wiley）。 | done
可比的同比金额 | 同一家给了上年同期数，分部也拆了。 | done
第二家给出金额 | 本轮没有。另一家只给增长率差，而且没说那是 AI。 | open
全行业总额 | 只能算上限；明确标为 AI 授权的占这个上限的 7.0%。 | open
cap: 实线是本轮能核到的，虚线是现行披露下还不存在的。
```

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 1,400 万美元 | 流量（季度收入） | [Wiley 一季报摘要](https://newsroom.wiley.com/press-releases/press-release-details/2026/Wiley-Reports-First-Quarter-2027-Results-Q1-in-Line-With-Expectations-and-Full-Year-Outlook-Reaffirmed/default.aspx) | "AI licensing revenue totaled $14 million for the quarter." | 截至 2026-07-31 的季度 | 采用 |
| 2,900 万美元 | 流量（上年同期） | 同上 | "offset by prior year AI licensing revenue of $29 million" | 上年同期 | 采用 |
| 1,600 万 / 400 万 | 流量（分部） | 同上 | "($16 million vs. $4 million this quarter)" | Research Solutions | 采用 |
| 800 万 / 500 万 | 流量（分部，上年） | 同上 | "in Academic and Professional ($8 million and $5 million, respectively)" | Learning | 采用 |
| 16+8+5=29 | 我的核对 | — | — | 与摘要数一致 | 采用，作为内部一致性检验 |
| 1,370 万 / −52.6% | 流量与同比 | [聚合页](https://talika.ai/signal/ai-data-licensing-revenue-public-companies-q2-2026) | 精确到小数的版本（公司新闻稿写的是约数 14 与 29） | 2026-09-21 | 采用，但以公司原文的约数为准 |
| 4,910 万美元 | 流量（全年） | 聚合页称其为「AI 授权收入」 | **Wiley 自己写的是 "Delivered $49 million of AI revenue (+23%)"** | 2026 财年；口径本轮未从财报原件确认 | **不采用为 AI 授权口径**，只记为「公司自称的全年 AI 收入」 |
| 1.95 亿美元 | 上限（十一家公司科目相加） | 聚合页 | 页面自己写明这是上限，大部分是非 AI 收入 | 2026 年年中季度为主 | 不作为规模采用，只用来说明 7.0% 这个比例 |
| 7.0% | 比例 | 同上 | 明确标为 AI 授权的部分占该上限的比重 | 同上 | 采用 |
| 约 39.5%（1,940 万） | **聚合页的估算** | 同上 | 称 Wiley 的这笔收入里有这一部分来自向其他出版商授权的内容、需付版税 | 该页自己标为估算 | 采用，并标明是估算与该页的利益关系 |
| 5.1% / 6.8% | 增长率 | [Informa 半年报](https://www.informa.com/globalassets/documents/investor-relations/2026/informa-half-year-results-2026-statement.pdf) | 含与不含那笔非经常性数据合同 | H1 2026 | 采用，只作增长率，**不反推金额** |
| 「非经常性数据合同」 | 定性 | 同上 | "a significant non-recurring data contract"；"the absence of any new, non-recurring data contracts in the period" | **原文没有称之为 AI 合同** | 采用原词，不加 AI 标签 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [Wiley 一季报新闻稿](https://newsroom.wiley.com/press-releases/press-release-details/2026/Wiley-Reports-First-Quarter-2027-Results-Q1-in-Line-With-Expectations-and-Full-Year-Outlook-Reaffirmed/default.aspx)（**原件**） | 定期报告口径，含上年同期比较 | **对自己不利**（写在摘要第一屏） | 2026-09-03 | 金额、同比、分部拆分 | 高 |
| [Wiley 2026 财年业绩新闻稿](https://www.businesswire.com/news/home/20260616444615/en/)（**原件**） | 同上 | 当事方 | 2026-06-16 | 同一行收入在两个分部方向相反 | 高 |
| [Informa 半年报](https://www.informa.com/globalassets/documents/investor-relations/2026/informa-half-year-results-2026-statement.pdf)（**原件**） | 定期报告 | 当事方 | 2026-07-30 | 一笔非经常性数据合同的有无会改变增长率 | 中（没有金额，且未称其为 AI） |
| [一个行业聚合页](https://talika.ai/signal/ai-data-licensing-revenue-public-companies-q2-2026) | 把十一家公司的最小相关科目相加，自称上限 | **页尾推广自家授权服务** | 2026-09-21 | 除一家外无人单列；7.0% 这个比例 | 中（口径写得清楚，但有方向性利益，且其中九家的科目本轮我没有逐家核） |

缺口：Wiley 财报原件里 4,900 万的口径定义；Informa 那笔合同的金额与是否与 AI 有关；第二家单列 AI 授权收入的公司；作者与版权方实际分到多少（本轮只有聚合页的估算）。

## 为什么大家可能没注意到
- 这一行收入只有一家单列，而它在新闻稿里出现的形式是「上年同期比较」——读起来像会计术语，不像行业转折。
- 同一家公司里它同时推高一个分部、拖低另一个分部，任何只看一个分部的摘要都会得出相反结论。
- 「出版商开始收钱了」这个说法在 2024 到 2025 年是对的，而对比基数的问题要到第二年同期才显形。

## 影响

**事实层。** AI 授权收入在上市公司的定期报告里已经是一个会被点名的科目，而且在唯一给了可比金额的那家公司，它同比下降了约一半。全行业的规模仍然算不出来，因为除它之外没有人单列。

**往前推（我的判断）。** 先出现的证据会是**第二家公司单列这一行**——通常发生在金额大到不单列就说不清同比变化的时候。其次是口径分化：一次性的模型训练授权和订阅式的知识流会被分开披露，因为它们的确认方式不同。

**投资层：不定级。** 一次性收入回落对出版商估值的影响取决于它原本是否被当作经常性收入计入，这一点本轮没有材料。

## 可能看错的地方
- 4,900 万那个数我没有打开 Wiley 的财报原件，只有新闻稿里 "AI revenue" 这一句，和聚合页把它写成「AI 授权收入」的版本。两者不能互换。
- Informa 那笔合同到底是不是 AI 合同，报表没说。我按原词处理，但如果后续披露确认它是 AI 合同，第二家那一层要从线索升级。
- 聚合页列的另外九家公司，我只核了它对 Wiley 和 Informa 的写法，其余没有逐家回原件。
- 本季 1,400 万里有多少来自 Research Publishing，公司没给，我也没有推算。

## 接下来看什么
- **第二家单列**：另一家上市内容公司在定期报告里单列 AI 授权收入并给出上年同期比较。**复查日 2027-06-30。** 到期没有：维持「只有一家单列」，并写明全行业规模仍是上限而非估计。
- **口径分化**：出现把一次性模型训练授权与订阅式知识流分开披露的报表。**复查日 2027-06-30。** 到期没有：经常性那一层维持待检验。
- **Wiley 下一季**：AI 授权收入是继续下降还是被订阅式知识流补回。**复查日 2027-03-31。** 到期若继续下降：把「已回落」从一个季度的事实扩成趋势，并把窗口延长。
- **分成**：出现任何一家公司披露向作者或版权方实际支付的 AI 授权分成。**复查日 2027-06-30。** 到期没有：这一层写成空白，并写明是披露义务缺位而不是没有支付。
- **证伪条件**：Wiley 后续季度的 AI 授权收入回到 2,900 万量级以上；或财报原件显示 4,900 万确实是 AI 授权口径，使全年同比并未下降。

## 可学的规律
- **一行收入同时解释了增长和下滑，说明它是按单笔签约的。** 这比任何「一次性还是经常性」的定性讨论都直接。
- **「上年同期比较」这个短语是一次性收入的指纹。** 看到它连续出现在两个分部，就该去找金额。
- **一个自己写明「这是上限」的聚合页，比一个给出精确估计的聚合页更可信。** 但上限仍然不能当规模用。
- **二手页面换掉一个词，数字一个没错，含义就窄了一档。** "AI revenue" 不等于 "AI licensing revenue"。

## 对 Skills 的启示
- `trace-back`：引二手页面的公司数字时，要把公司原文的**那个名词**也抄下来对照；数字相同而名词不同，是最容易漏的一类改写。
- `independent-count`：第二家公司用了不同的词（non-recurring data contract 而不是 AI），就不能算作同一件事的第二次测量——标签是我们加的，不是它给的。
- `write-report`：同一家公司的季度数与年度数在口径未确认前不得并排；只给增长率差的材料不得反推金额。
- `scout`：找「一次性收入」的指纹，去搜 "prior year comparison" 这类会计短语，比搜行业名词更快。

## 用到的信息源
- Wiley 的两份业绩新闻稿（原件）：[2026 财年](https://www.businesswire.com/news/home/20260616444615/en/)、[2027 财年一季度](https://newsroom.wiley.com/press-releases/press-release-details/2026/Wiley-Reports-First-Quarter-2027-Results-Q1-in-Line-With-Expectations-and-Full-Year-Outlook-Reaffirmed/default.aspx)。
- [Informa 的 2026 半年报](https://www.informa.com/globalassets/documents/investor-relations/2026/informa-half-year-results-2026-statement.pdf)（原件）。
- [一个行业聚合页](https://talika.ai/signal/ai-data-licensing-revenue-public-companies-q2-2026)（2026-09-21）。

## 没用到的
- Wiley 的 10-K／10-Q 原件。
- Informa 年报里关于那笔合同的任何金额。

## 看过但没采用
- 把 4,900 万当成全年 AI 授权收入的读法。
- 把 1.95 亿当成全行业 AI 授权规模的读法。

## 修订记录
- 12-19 · Claude · 第 37 题，首版。金额与分部拆分全部取自公司自己的业绩新闻稿；第二家因为原文没有把那笔合同称作 AI 而只给线索；全行业总额写成空白，理由是除一家外无人单列、任何合计都只能是上限；共识腿不成立，因为本轮打开的三方都把限定写在了明面上。
