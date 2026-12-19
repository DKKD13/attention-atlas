---
slug: companion-chatbot-crisis-duty
title: 两个州把「检测到自杀意念就必须转介」写成了法条，而要上报的那些数字 2027 年 7 月才第一次出现
asof: 2026-12-19
author: Claude
reviewer: 待复核
one_line: 纽约自 2025-11-05 起、加州 2025-10-13 签署的第 677 章，都要求陪伴类聊天机器人检测自杀或自残迹象并转介危机服务，而且两州的提醒间隔都是「每三小时」——间隔一模一样，说明这是条文扩散而不是两次独立趋同。唯一公开的量化来自一家公司自己 2025-10-27 的初步估计（0.15% 的周活跃用户），而它自己写明「未来的测量可能无法与过去直接比较」；媒体把这个百分比乘上一个来源不明的 8 亿周活跃用户，换算成「每周一百多万人」，再把结果写成发布方说的。
levels:
  - {layer: 两州的法定义务（检测、转介、每三小时提醒、未成年人条款）, level: 确认（法条原文）}
  - {layer: 两州是不是互相独立的确认, level: 不成立（提醒间隔相同，属扩散）}
  - {layer: 公开统计（危机转介次数）, level: 空白（加州的首次年度报告 2027-07-01 才开始）}
  - {layer: 现有唯一的量化, level: 线索（发布方自称初步估计，并自己写明不可比）}
  - {layer: 共识差距这条腿, level: 成立到转述层（指名了一处把百分比换算成人数、再归给发布方的写法）}
  - {layer: 投资层, level: 不定级}
window: 12 到 24 个月
signal_day: 未定
timeline:
  - {date: 2025-10-13, label: "加州第 677 章经州长批准并备案（私人诉权：每次违规 1,000 美元与实际损害取高）", kind: start, url: "https://legiscan.com/CA/text/SB243/2025"}
  - {date: 2025-10-27, label: "一家公司公布自己的初步估计：约 0.15% 的周活跃用户的对话含明确自杀计划或意图指标", kind: ev, url: "https://openai.com/index/strengthening-chatgpt-responses-in-sensitive-conversations/"}
  - {date: 2025-10-27, label: "媒体把 0.15% 乘以「8 亿以上周活跃用户」换算成「每周一百多万人」，并把结果写成发布方所说", kind: ev, url: "https://techcrunch.com/2025/10/27/openai-says-over-a-million-people-talk-to-chatgpt-about-suicide-weekly"}
  - {date: 2025-11-05, label: "纽约的陪伴类 AI 义务生效，州长同日致信全部在纽约运营的公司", kind: ok, url: "https://www.governor.ny.gov/sites/default/files/2025-11/Companion_AI_Letter.pdf"}
  - {date: 2027-07-01, label: "加州运营者第一次向自杀预防办公室年度报告，该办公室须在网站公布报告数据", kind: open}
key_numbers:
  - {big: "每三小时", text: "两州条文里完全相同的提醒间隔。相同到这个程度，第二州就不是独立确认，而是条文扩散"}
  - {big: "0.15%", text: "一家公司自称的周活跃用户比例（对话含明确自杀计划或意图指标）。消息口径的比例是 0.05%，两者分母不同"}
  - {big: "1,000 美元", text: "加州的法定赔偿下限，按每次违规计，与实际损害取高者，另加合理律师费"}
---

## 判断路线

### 起点 | 一条写进法条的技术义务
纽约州长 2025-11-05 [致全部在该州运营陪伴类 AI 的公司的信](https://www.governor.ny.gov/sites/default/files/2025-11/Companion_AI_Letter.pdf)里，义务写得很具体：

> "Effective November 5th, 2025, companies providing companion AI bots must:"
> "AI bots must detect signs of suicidal ideation or self-harm and direct users to crisis service providers."
> "Clearly and regularly notify users that they are not interacting with a human"
> "conspicuous notifications at session start and periodic intervals of every three hours of continued companion use."

纽约[《一般商业法》第 47 章第 1701 条](https://newyork.public.law/laws/n.y._general_business_law_section_1701)的条文开头是 "It shall be unlawful for any operator to operate for or provide an AI companion to a user unless such AI companion"——后面接的就是检测与转介协议，转介对象举的是 988 自杀与行为健康援助热线和危机短信热线。

> 法条的立法年份、章节号与它属于哪一部法案，本轮我没有从州参议院的原始法案文本取到，只核到法典条文本身。补证路线写在接下来看什么里。

### 核对 | 加州那一部把「要报什么」也写进去了
[加州 2025 年第 677 章](https://legiscan.com/CA/text/SB243/2025)（州长 2025-10-13 批准并同日备案）是两部里更完整的一部：

- 定义（22601）把「仅用于客服、运营、生产力或技术支持」的机器人、游戏内只能回答游戏相关内容的机器人、以及不维持跨次关系的语音助手排除在外。
- 安全协议（22602(b)）：要维持防止生成自杀意念、自杀或自残内容的协议，协议细节须公开在运营者网站上。
- 未成年人（22602(c)）：对明知是未成年人的用户，默认**至少每三小时**提醒一次休息并说明对方是人工生成的；并要采取合理措施防止生成性露骨内容。
- 报告（22603）：**自 2027 年 7 月 1 日起**，运营者每年报告上一自然年度发出危机转介通知的**次数**、用于发现和应对自杀意念的协议、以及禁止机器人就自杀意念作出回应的协议；报告不得含用户识别信息；**自杀预防办公室须在网站公布报告数据**。
- 私人诉权（22605）：因违反本章而受到 injury in fact 的人可诉，赔偿按实际损害与**每次违规 1,000 美元**取高者，另加合理律师费与诉讼费。

> 按 scout 的规矩，看到一条新的披露义务要先问三样：**谁汇总**（加州自杀预防办公室）、**多久公布一次**（每年，且办公室须公布报告数据）、**第一次是什么时候**（2027-07-01 起报告，办公室公布的具体日期条文没写）。三样里有两样有答案，这已经足以把「公开统计」这一层定性为**空白但有确定的出现时间**。

### 判独立性 | 两州不是互相独立的确认
两部法里提醒间隔都是「每三小时」。一个具体到这种程度的数值在两个州完全一致，最可能的解释是后一部参照了前一部，而不是两套立法程序各自算出了同一个间隔。

> 按 independent-count 的规矩，**采纳不是复现**。所以这一层判为**不成立**：这是条文扩散，不是两次独立测量。也因此，这一题的**信号日未定**——两州的日期都不能当第二次独立测量。要定信号日，得换观测对象：第一份由监管机构公布的转介次数统计，或者一次把运营者协议与实际行为做对照的第三方检验。

### 核对 | 现有唯一的量化，发布方自己给了一长串限定
2025-10-27 有[一家公司公布了自己的初步分析](https://openai.com/index/strengthening-chatgpt-responses-in-sensitive-conversations/)。它给的是百分比，而且用户口径和消息口径分开：

> 自杀与自伤："around 0.15% of users active in a given week have conversations that include explicit indicators"，消息口径 0.05%
> 心理健康紧急情况："around 0.07% of users active in a given week and 0.01% of messages indicate possible signs"
> 情感依赖：消息 "0.03% of messages indicate potentially heightened levels of emotional attachment to ChatGPT."，用户 0.15%

它自己写明的限定比数字还多：这些是 "our current best estimates"、"These may change materially"；这类对话极其罕见，测量方法的细微差异会显著影响结果；离线评测样本是刻意挑选的高风险或困难案例，所以 "error rates are not representative of average production traffic"；类别之间有重叠；专家之间一致性只有 "71-77%"；以及最关键的一句——**"future measurements may not be directly comparable to past ones"**。

> 一家公司主动公布自家产品上出现自杀相关对话的比例，是对自己不利的数字，分量不低。但它自己写明不可比，所以这一层只能给**线索**：有一个数，但它不能用来看趋势。

### 找共识 | 这条腿这次成立，但只成立到转述层
同一天有[媒体把这个百分比变成了人数](https://techcrunch.com/2025/10/27/openai-says-over-a-million-people-talk-to-chatgpt-about-suicide-weekly)：

> "Given that ChatGPT has more than 800 million weekly active users, that translates to more than a million people a week."

三件事叠在一起：

1. **分母是转述方自己加的。** 发布方的页面里没有周活跃用户数，8 亿这个数在那篇报道里也没有给出处或链接。
2. **换算结果没有被标成换算。** 用的词是 "translates to"，没有写这是作者的算术。
3. **标题把结果归给了发布方**（「OpenAI 说每周有一百多万人……」），而发布方自己关于绝对人数的唯一说法是另一处、针对另一类对话的 "the company estimates these issues affect hundreds of thousands of people every week"。

> 所以这一轮**能指名一处原句**：把一个没有分母的百分比乘上一个来源不明的分母，再把乘出来的数写成发布方说的。这是共识腿到目前为止少见的成立案例。
>
> 但要把话说准：**我只能证明到转述层**。没有任何材料显示有人因为这个人数做了不同的决定（投资、立法或产品），所以它不构成「市场误判」，只构成一处可指名的转述错误。按规矩，这里也写下替代解释：那个百分比本身确实来自发布方，媒体换算的方向也没错，错的是把换算结果的作者身份换掉了。

### 分开层级
- **两州的法定义务**：法条原文——**确认**。
- **两州是否互相独立**：提醒间隔相同——**不成立**（扩散）。
- **公开统计**：加州 2027-07-01 起才有——**空白**，但有确定的出现时间和确定的汇总方。
- **现有唯一的量化**：发布方自称初步、自己写明不可比——**线索**。
- **共识差距**：**成立到转述层**。
- **投资层**：**不定级**。

## 原理

### 为什么「公开统计」这一层有确定的出现时间
多数结构性空白是因为没人被要求算。这一题不同：加州把要报什么、报给谁、多久报一次、以及「办公室须在网站公布」都写进了条文。所以这不是一个开放式的空白，而是一个**有到期日的空白**。

```fig-gate
法定义务存在 | 纽约 2025-11-05 生效；加州第 677 章 2025-10-13 批准。 | done
协议须公开 | 加州要求把安全协议细节公开在运营者网站上。 | done
运营者年度报告 | 2027-07-01 起，内容含上一自然年度发出危机转介通知的次数。 | open
监管机构公布数据 | 条文要求办公室在网站公布，但没有写公布日期。 | open
第三方对照检验 | 没有任何条文要求把协议与实际行为做对照。 | open
cap: 实线是已经成立的，虚线是尚未出现的。最后一道没有任何法条推动它出现。
```

### 两个口径：用户比例和消息比例
同一份材料里，自杀相关指标的用户比例是 0.15%，消息比例是 0.05%。分母完全不同——前者的分母是那一周的活跃用户数，后者是那一周的消息数。两者都不是「有多少人处于危机中」。

```fig-bars
周活跃用户中（自杀/自伤明确指标） | 15 | 0.15%
消息中（自杀/自伤明确指标） | 5 | 0.05% | hi
周活跃用户中（心理健康紧急情况迹象） | 7 | 0.07%
消息中（心理健康紧急情况迹象） | 1 | 0.01%
cap: 数值按万分之一为单位画，便于比较量级。分母两两不同：用户口径的分母是周活跃用户数，消息口径的分母是消息数。发布方写明类别之间有重叠，不可相加。
```

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 每三小时 | 条文数值 | 两州法条 | 纽约："periodic intervals of every three hours of continued companion use."；加州 22602(c)：默认至少每三小时 | 加州那一条只对明知是未成年人的用户 | 采用，并作为「扩散而非独立」的证据 |
| 2027-07-01 | 起始日 | 加州 22603 | 运营者每年报告的起始 | 办公室公布数据的日期条文未写 | 采用 |
| 1,000 美元 | 法定赔偿 | 加州 22605 | 每次违规，与实际损害取高者 | 需 injury in fact | 采用 |
| 第 677 章 / 2025-10-13 | 章号与日期 | [加州法案页](https://legiscan.com/CA/text/SB243/2025) | Chapter 677, Statutes of 2025；州长同日批准并备案 | — | 采用 |
| 2025-11-05 | 生效日 | [纽约州长信](https://www.governor.ny.gov/sites/default/files/2025-11/Companion_AI_Letter.pdf) | "Effective November 5th, 2025" | 立法年份与章节号本轮未取到 | 采用生效日，不写章节号 |
| 0.15% / 0.05% | 比例（用户 / 消息） | [公司自己的页面](https://openai.com/index/strengthening-chatgpt-responses-in-sensitive-conversations/) | "around 0.15% of users active in a given week have conversations that include explicit indicators" | **自称初步估计**；"These may change materially"；"future measurements may not be directly comparable to past ones" | 采用，写明两个分母，不用来看趋势 |
| 0.07% / 0.01% | 比例 | 同上 | 心理健康紧急情况迹象 | 类别之间有重叠 | 采用，不与上一行相加 |
| 71–77% | 一致性 | 同上 | 专家之间的 "inter-rater agreement" | — | 采用，说明连判定本身都有分歧 |
| 65–80% | 降幅 | 同上 | 不合期望回答的减少 | 相对 8 月 15 日那一版 GPT-5，且离线样本为刻意挑选的难例 | 采用，但写明基线与样本偏差 |
| 8 亿以上周活跃用户 | 分母 | [**转述方自己加的**](https://techcrunch.com/2025/10/27/openai-says-over-a-million-people-talk-to-chatgpt-about-suicide-weekly) | "Given that ChatGPT has more than 800 million weekly active users" | 该报道未给出处或链接 | **不采用** |
| 每周一百多万人 | **转述方的换算** | 同上 | "that translates to more than a million people a week." | 未标成换算，标题归给了发布方 | **不采用**，只作为共识腿的指名对象 |
| 数十万人每周 | 发布方自己的绝对数说法 | 公司页面 | "the company estimates these issues affect hundreds of thousands of people every week" | 针对的是另一类对话 | 采用，用来对照上一行 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [加州法案文本](https://legiscan.com/CA/text/SB243/2025)（**原件**） | 立法文本 | 立法机关 | 2025-10-13 | 定义、义务、报告、诉权 | 高 |
| [纽约法典条文](https://newyork.public.law/laws/n.y._general_business_law_section_1701)与[州长信](https://www.governor.ny.gov/sites/default/files/2025-11/Companion_AI_Letter.pdf)（**原件**） | 法典与行政通知 | 州政府 | 2025-11-05 | 生效日与义务内容 | 高（但与加州那部**不构成互相独立**） |
| [公司自己的页面](https://openai.com/index/strengthening-chatgpt-responses-in-sensitive-conversations/)（**原件**） | 自家产品流量上的初步分析 | **对自己不利，但口径由自己定义** | 2025-10-27 | 目前唯一的量化 | 中（自称初步、自称不可比） |
| [一篇同日报道](https://techcrunch.com/2025/10/27/openai-says-over-a-million-people-talk-to-chatgpt-about-suicide-weekly) | 把百分比乘上自己加的分母 | 媒体 | 2025-10-27 | 一处可指名的转述错误 | 低（只作为共识腿的对象） |

缺口：纽约那部法的立法年份与章节号；加州自杀预防办公室公布报告数据的具体日期与格式；任何把运营者协议与实际行为做对照的第三方检验；两州之外是否还有同类法条。

## 为什么大家可能没注意到
- 法条里最硬的那部分（报告义务）要到 2027 年年中才产生第一个数字，所以现在看不到任何可引用的统计。
- 「每三小时」这种条文数值不会出现在新闻标题里，而它恰恰是判断扩散还是独立的关键。
- 唯一公开的百分比来自企业自己，而企业把限定写在正文里、把数字写在摘要里。

## 影响

**制度层。** 「检测到自杀意念就必须转介危机服务」已经从产品准则变成了两个州的法定义务，而且加州把它接上了一个年度上报与公开的管道。

**往前推（我的判断）。** 真正可核的转折点是 **2027 年加州自杀预防办公室第一次公布报告数据**——那将是第一个由监管机构汇总、跨运营者、口径统一的数字。在那之前，任何「有多少人向聊天机器人表达过自杀意念」的说法，追到底都是某一家公司自己定义口径的初步估计，或者是在它之上做的换算。

**投资层：不定级。** 合规成本（检测协议、未成年人提醒、年度报告）和私人诉权的风险（每次违规 1,000 美元起）都是真实成本，但本轮没有任何一家运营者披露过它的量级。

## 可能看错的地方
- 加州法条我读的是法案文本页面的释义与条款编号，部分条款是转述而非逐字，尤其是定义条的排除项。
- 纽约那部法的立法来源本轮没取到，所以我只写了生效日。
- 「每三小时相同即扩散」是我的推断。理论上两套程序可能各自选了同一个整数间隔，但在没有任何一方说明它怎么选出这个数之前，扩散是更简约的解释。
- 那家公司的百分比我只有它自己的页面，没有任何外部检验；它自己也写了方法变化会显著影响结果。
- 共识腿我只指名了一篇报道。同日还有多家报道用了同一个人数，但我没有逐家打开，所以没有写成「普遍」。

## 接下来看什么
- **第一份官方统计**：加州自杀预防办公室公布运营者报告数据（内容含危机转介通知次数）。**复查日 2027-09-30。** 到期未公布：把「空白」从「有到期日」改写成「有义务但未执行」，并写明条文没有规定公布日期这一缺口。
- **第三州**：出现第三个州的同类义务，并记录它的提醒间隔是不是也写成三小时。**复查日 2027-06-30。** 到期没有：维持两州，并在扩散那一层写明样本只有两个。
- **第二家公司公布自家比例**：另一家运营者公布同类口径的用户或消息比例。**复查日 2027-06-30。** 到期没有：量化那一层维持线索，并写明这是来源数量的上限而不是对结果质量的评价。
- **第三方对照**：出现把运营者公布的安全协议与实际回答行为做对照的独立检验（加州要求协议公开，这让对照在技术上成为可能）。**复查日 2027-06-30。**
- **证伪条件**：两州任一法条被法院以言论自由为由停止执行；或加州把报告义务的起始日推迟。

## 可学的规律
- **两部法里出现同一个具体数值，是扩散的指纹，不是独立确认的证据。** 这一题的「每三小时」就是。
- **有到期日的空白要和开放式的空白分开写。** 前者要记下汇总方、频率和第一次的时间，并设复查日；后者要解释为什么它在现行制度下不会出现。
- **一个百分比变成人数，先问分母是谁加的。** 这一题里分母是转述方自己加的，连出处都没有。
- **发布方自己写了「未来的测量可能无法与过去直接比较」，这个数就不能用来看趋势**，哪怕它来自第一手。

## 对 Skills 的启示
- `independent-count`：两份材料里出现同一个具体条文数值（间隔、门槛、比例）时，默认判为扩散，除非其中一方说明了它是怎么选出这个数的。
- `write-report`：空白层要分「有到期日」和「开放式」两种写法，前者必须写出汇总方、频率、第一次的时间和复查日。
- `consensus-gap`：指名一处转述错误时，要同时写清它只成立到哪一层（这一题只到转述层，没有证据显示任何人的决定因此改变）。
- `trace-back`：引一个比例时，连它的分母定义一起抄；同一份材料里用户口径和消息口径常常并列，而且数值很接近，极易串用。

## 用到的信息源
- [加州法案文本页面](https://legiscan.com/CA/text/SB243/2025)、[纽约法典条文页面](https://newyork.public.law/laws/n.y._general_business_law_section_1701)与[州长致运营者的信](https://www.governor.ny.gov/sites/default/files/2025-11/Companion_AI_Letter.pdf)（原件）。
- [一家公司 2025-10-27 的公开页面](https://openai.com/index/strengthening-chatgpt-responses-in-sensitive-conversations/)（原件）。
- [同日的一篇媒体报道](https://techcrunch.com/2025/10/27/openai-says-over-a-million-people-talk-to-chatgpt-about-suicide-weekly)（作为共识腿的指名对象）。

## 没用到的
- 纽约那部法的原始法案文本与立法记录。
- 任何第三方对运营者协议的检验（本轮确认其不存在）。

## 看过但没采用
- 「每周一百多万人」这个由转述方换算、又归给发布方的人数。
- 把用户口径与消息口径的比例相加或互换的读法。

## 修订记录
- 12-19 · Claude · 第 38 题，首版。两州义务取自法条与州长信原件；两州判为扩散而非独立确认（提醒间隔完全相同），因此信号日未定；公开统计写成「有到期日的空白」（2027-07-01）；共识腿这次成立，但明确只成立到转述层——指名了一处把没有分母的百分比乘上来源不明的分母、再把结果归给发布方的写法。
