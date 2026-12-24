---
slug: ai-evidence-rule-withdrawn
title: 第一条专门管 AI 证据的联邦规则：征求意见那一版撤了，改写的第二版还在委员会手里
asof: 2026-12-19
author: Claude
reviewer: Codex（退回重做）→ Claude 终审
one_line: 美国联邦证据规则咨询委员会 2025-05-02 以 8 比 1 建议把新的 Rule 707（机器生成的证据）发布征求意见。征求意见期在 2026-02-16 结束，两场听证之后，委员会在 2026-05-07 的春季会议上没有推进这一版，改为在秋季迷你研讨会上研究改写的第二版。法院系统的待生效修正案页面上没有 707。但这只说明它不在预计生效的批次里，不说明它退出了流程：2026 年 9 月提交司法会议的报告仍把它列为「继续审议」。
levels:
  - {layer: 征求意见那一版不再推进、未列入预计生效批次, level: 确认（5 月报告原件＋10 月议程书＋待生效页面）}
  - {layer: 「707 已退出任何流程」, level: 不成立（9 月司法会议报告列为继续审议；12-11 报告成立 AI 小组委员会推进草案）}
  - {layer: 意见的总数与分布, level: 线索（同一份议程书里 59 份与「超过 70 份」两个数并存，3＋27＋27＝57）}
  - {layer: 第二版工作草案的条文（10 月议程书所载）, level: 确认（复核在本机议程书物理第 173–174 页取到逐字条文，我未自开）}
  - {layer: 最终定稿文本与是否重新发布, level: 待检验}
  - {layer: 生效时间, level: 不定级（官方没有给 707 任何预计日期；我的 2029-12-01 只是一种情景）}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资层, level: 不定级}
window: 12 到 36 个月
signal_day: 未定
timeline:
  - {date: 2025-05-02, label: "咨询委员会以 8 比 1 建议把新 Rule 707 发布征求意见（司法部投反对票）", kind: start, url: "https://www.uscourts.gov/sites/default/files/document/2025-05-15_evidence_rules_committee_report.pdf"}
  - {date: 2025-06-11, label: "一家律所页面把常设委员会「批准发布征求意见」写成「司法会议批准」「正式采用」", kind: ev, url: "https://www.nelsonmullins.com/insights/blogs/red-zone/news/safeguarding-the-courtroom-from-ai-generated-evidence-federal-rule-of-evidence-707-approved-by-judicial-conference"}
  - {date: 2026-01-15, label: "第一场听证（Rule 609 与新 Rule 707）", kind: ev, url: "https://www.uscourts.gov/sites/default/files/document/jan-15-hearing-schedule-and-testimony-packet-final.pdf"}
  - {date: 2026-01-29, label: "第二场听证，有逐字笔录", kind: ev, url: "https://www.uscourts.gov/sites/default/files/document/2026-01-29-evidence-rules-hearing-transcript.pdf"}
  - {date: 2026-02-16, label: "征求意见期结束", kind: ev}
  - {date: 2026-05-07, label: "春季会议：不推进征求意见那一版，一致同意秋季研讨会以第二版为重点继续讨论", kind: ok, url: "https://www.uscourts.gov/sites/default/files/document/advisory_committee_on_evidence_rules_may_2026.pdf"}
  - {date: 2026-05-17, label: "咨询委员会向常设委员会报告：\"does not recommend action on the proposed Rule 707 at this time\"", kind: ev, url: "https://www.uscourts.gov/sites/default/files/document/advisory_committee_on_evidence_rules_may_2026.pdf"}
  - {date: 2026-08-27, label: "提交 9 月司法会议的报告修订版：707 列为「继续审议」的信息事项", kind: ev, url: "https://www.uscourts.gov/sites/default/files/document/sept_2026_rules_report_and_attachments_final.pdf"}
  - {date: 2026-10-15, label: "秋季会议与迷你研讨会（波士顿），707 与 901(c) 一起讨论", kind: ev, url: "https://www.uscourts.gov/sites/default/files/document/2026-10-evidence-rules-agenda-book.pdf"}
  - {date: 2026-12-11, label: "咨询委员会报告：成立 AI 小组委员会（John Lee 法官主持）推进 707 草案；12-17 上网", kind: ev, url: "https://www.uscourts.gov/sites/default/files/document/2027-01_standing_committee_agenda_book.pdf"}
key_numbers:
  - {big: "8 比 1", text: "2025-05-02 建议发布征求意见的表决，反对票是司法部。这是「发布许可」，不是「采用」"}
  - {big: "59 份 / 超过 70 份", text: "同一份 10 月议程书里，5 月纪要写 59 份书面意见，议程正文写超过 70 份；纪要的 3＋27＋27 只加到 57"}
  - {big: "0 条", text: "法院系统「待生效修正案」页面上的 707 或 901(c) 条目。这只说明不在预计生效批次里"}
---


## 判断路线

### 起点 | 一条已经发布征求意见的规则，一年后不在生效批次里
2025 年 5 月，联邦证据规则咨询委员会以 **8 比 1** 建议把一条全新的规则发布征求公众意见（报告备忘第 59 页：反对票来自司法部）。征求意见稿条文（报告附录 B，第 75 页）：

> "When machine-generated evidence is offered without an expert witness and would be subject to Rule 702 if testified to by a witness, the court may admit the evidence only it if satisfies the requirements of Rule 702 (a)-(d). This rule does not apply to the output of basic scientific instruments."（"only it if" 与 "basic" 是 2025-05-15 建议发布稿的用字；8 月正式征求意见稿已改为 "only if it" 与 "simple"。）

一年半之后，法院系统的待生效修正案页面上没有它。这是起点，但它能证明的只是「不在预计生效的批次里」，不能证明「不在任何流程里」。初稿把两件事写成了一件，本轮拆开。

### 核对 | 三份官方材料对春季会议的写法强度不同
关于 2026-05-07 那次会议，本轮把三份材料都打开了：

| 材料 | 写法 | 位置 |
|---|---|---|
| 咨询委员会致常设委员会的报告（2026-05-17，Furman 致 Dever） | "The Committee does not recommend action on the proposed Rule 707 at this time."；第 11 页另写明「修订版若要往下走就需要重新发布」，逐字为 "At its May 7th meeting, the Committee agreed that the revised version of Rule 707 would require re-publication were it to go forward."（复核核到、我未自开），并决定暂不把改写版重新发布，先在秋季会议请技术与「AI 与法律」专家审视 | 报告第 1、11 页 |
| 2026-05-07 会议纪要（收在 10 月议程书里） | 一致同意在秋季迷你研讨会上继续讨论 707，以第二版为重点，而不是现在重新发布（转述）。**纪要里没有记录一次「撤回」表决** | 议程书 PDF 第 26–28 页 |
| 10 月议程书正文 | "After review, the Committee at the last meeting voted to withdraw the proposed rule as issued for public comment."，并「提交修改后的提案作进一步研究」（转述） | 议程书 PDF 第 5 页 |

三者一致的部分是：**征求意见那一版不再往下走，改写的第二版继续在咨询委员会研究**。不一致的是动作的名称：报告说「暂不建议行动」，议程书正文说「表决撤回」，纪要两者都没记。初稿把 5 月报告那句标为「经二手页面转述、未取到原件」，本轮原件已取到，句子逐字一致。

### 核对 | 它仍在流程里，只是退回了咨询委员会这一级
法院规则委员会提交 2026 年 9 月司法会议的报告（修订于 2026-08-27）在「信息事项」里写的是：

> "continued consideration of a possible New Rule 707 to address evidence that is the product of artificial intelligence"

同一处并列 "a possible new subsection (c) in Rule 901 (Authenticating or Identifying Evidence) to address deepfake evidence."

所以准确的说法是：**征求意见那一版不再推进；707 这个议题仍由咨询委员会继续审议，下游的常设委员会、司法会议、最高法院这几关都还没有轮到它。**初稿「不在任何一道关上」「流程已停」不成立。

同一页待生效修正案还给了一个对照：脚注记 Rule 609 的修正案在 2026 年 9 月司法会议之前被撤回；上面那份 9 月报告写的是常设委员会 2026 年 8 月一致表决撤回建议、**把提案退回咨询委员会**继续考虑。也就是说，在这套流程里，「撤回」的常见含义就是退回上一级，而不是作废议题。

### 核对 | 意见的总数在同一份文件里就有两个数
10 月议程书里：

- 5 月纪要（PDF 第 25 页）："the Committee received 59 written comments by the deadline"，分布 "only 3 comments expressed unqualified support; 27 supported the rule subject to revisions; and 27 opposed it"。
- 议程正文（PDF 第 5 页）："the Committee received testimony at two hearings, as well as more than 70 written comments."

两句说的都是 2025 年发布的 Rule 707 征求意见稿。纪要那句放在 707 一节，征求意见期 2026-02-16 截止，看上下文是只算 707 的意见，但句子本身没有点名规则；1 月 15 日那场听证同时覆盖 Rule 609 与 707，所以范围不能完全排除混入。**59 与「超过 70」议程书自己没有调和，3＋27＋27 只加到 57。**纪要那句虽未点名规则，但 5 月议程书物理第 134 页与 10 月议程书物理第 83 页都写明 59 是针对 707（前者还记有一份 18 页、几乎未评论规则的意见，即便另加也只到 58；是否与前三类互斥未说明）——这两处为复核核到、我未自开。初稿把「59 份、3/27/27」定为确认，降为**线索**：方向（无保留支持极少）稳，总数与范围不稳。

### 核对 | basic 与 simple 是同一份文件里条文与注释的用字差
初稿疑心 "basic scientific instruments" 与 "simple scientific instruments" 是两个稿次，或是我这一侧的读取误差。按版本查清楚了：**2025-05-15 建议发布稿里条文（包册第 75 页／文件物理第 21 页）写 basic，紧随其后的委员会注释（包册第 77 页／物理第 23 页）写 simple**，同一份文件内部不一致。接着的两步也有记录：2025-06-10 常设委员会纪要（物理第 9 页）记一位法官委员指出条文与注释用字不同并建议统一为 "simple"；**2025 年 8 月正式征求意见的 Preliminary Draft 已经改为 "only if it" 与 "simple"**（这两处为复核核到、我未自开）。所以被公众评论的那一版用的是 simple，不是 basic。5 月纪要记的是意见批评 "simple scientific instruments" 例外太模糊，第二版**整条删掉**这个例外。

### 核对 | 702 管什么，初稿写反了
初稿在「影响」里写「既有的 Rule 702（专家证言）仍然是唯一的入口」，并预言法官会在没有专家作证时「按 702 的标准」裁定 AI 输出的可采性。这把范围写反了。委员会注释（第 76 页）自己说，Rule 702 对**不经专家、直接提交的机器输出**"not obviously applicable"；专家依赖机器方法时，那个方法才在 702 下受审查。707 要做的正是把 702 的 (a)–(d) 可靠性要求**延伸**到没有专家的机器输出上。所以 707 没有落地，意味着不经专家提交的 AI 输出**目前不受 702 的可靠性门槛**，主要走鉴真（901、902(13)）这一路；注释还专门说过 902(13) 的鉴真 "is not enough"。

### 不采用 | 「2028-12-01」那句说的不是 707，而且是一种情景
5 月纪要里主席 Furman 说：901(c) **即使在 2026 年夏天发布**，最早也要到 **2028-12-01** 才生效；委员会也承认开迷你研讨会会让 901(c) 再慢大约一年（报告第 11 页、纪要第 7–8、12 页，转述）。这句话系在 901(c) 上，而且是「如果今年夏天发布」的条件句，不是预计日期。

### 分开层级 | 预计、情景、制度下限是三样东西
初稿把「2029-12-01」写成 707 的「最早生效日」，又把两年四个月当成不能再缩短的最低工期。拆成三样：

- **预计**：官方没有给 707 任何预计日期。5 月纪要只说第二版是最可能重新发布的版本，是否重发推迟到秋季会议决定（纪要第 14–15 页，转述）。
- **情景**（我的推算）：如果按 104／902 同样的周期——2026 年 8 月征求意见稿 → 2028-12-01 生效——一条 2027 年 8 月重新发布的 707 会在 2029-12-01 生效。这只是一种情景。
- **制度下限**：法律层面，《美国法典》第 28 编第 2074 条 (a) 款要求最高法院不晚于当年 5 月 1 日送交国会，规则最早在当年 12 月 1 日生效（转述）。程序层面，规则委员会程序 §440.20.40(b) 要求征求意见期 "must extend for at least six months"，但 §440.20.40(d) 写 "The Standing Committee may shorten the public comment period or eliminate public hearings if it determines" 司法行政需要加快（后半句转述）；§440.20.50(b) 说咨询委员会作了实质改动时 "should be republished for an additional period of public comment unless the advisory committee determines that republication would not be nec[essary]"，用的是 should 而不是 must，而且后半句还留了一个「除非」（后半句为复核核到、我未自开）。所以两年四个月是**常规节奏**，不是下限。

### 共识差距 | 这条腿仍不成立，但有一个旧的误述样本
这一轮找到了一个可指名的误述：律所 Nelson Mullins 2025-06-11 的页面，标题是 "Federal Rule of Evidence 707 Approved by Judicial Conference"，正文写常设委员会 "approved several key amendments to the Federal Rules, including the creation of a new provision"，后文又说 "the formal adoption of Rule 707"，通篇没有提征求意见。实际发生的是**常设委员会批准发布征求意见**，司法会议和最高法院都没有经手。

但它是一年半前的一页，说的是 2025 年 6 月那一步。对**现状**，本轮打开的三处面向律师的页面（recordinglaw 2026-10-18 与 11-05 两页、Objection Academy 秋季会议一页）都写对了：「不是法律」「没有被采用」「委员会在研究修改版」，recordinglaw 11-05 那页的原句是 "Neither document says the rule was rejected, and it was not adopted."，其 FAQ「Was Rule 707 rejected or adopted?」答 "Neither word fits."，并写 "a revised version is under study as of November 5, 2026"。（终审前这里引的是一句整句引号，二轮复核回该页逐字检索核不到，已换成页面实际原句。）所以「市场普遍误判现状」没有样本，这条腿维持**不成立**；律所那页记作「早期把发布许可误述为采用」的另记样本。

### 核对 | 10 月会议之后的官方记录：成立 AI 小组委员会接手 707
初稿和终审第一版都没找到 10 月会议之后的官方记录。它在 2027 年 1 月常设委员会议程书里（URL https://www.uscourts.gov/sites/default/files/document/2027-01_standing_committee_agenda_book.pdf）。我这一侧只取到该文件前约 12 万字符，没到证据规则那两节，所以下面三句用的是 **Mac 本机文件**：reviews/ai-evidence-rule-withdrawn-evidence/jan2027-agenda.pdf，取得 2026-12-19 23:47:57（UTC+8），HTTP 200，6,897,559 字节，386 页，sha256 54d9db92e9ffc0783d83803e7d20e03c87fec4134a085820a62d8c0e0935fbc2。

- 物理第 321 页抬头：Furman 致 Dever 的咨询委员会报告，"DATE: December 11, 2026"。
- 物理第 339 页："In part based on the information gleaned from the panel, the Committee ultimately decided to form an AI subcommittee, to be chaired by Judge John Lee, to consider whether a rule amendment is warranted and to work on the draft Rule 707."
- 物理第 373 页（10-15 会议纪要草稿）："The Chair agreed that he would give the issues surrounding Rule 707 to the subcommittee to work on in advance of the Spring meeting."

四个日期分开记：2027-01-05 是这本议程书对应的常设委员会会议日，**2026-12-11** 是报告落款日，**2026-12-17** 是文件上网日（Mac 对该 URL 发 HEAD 得到 Last-Modified Thu, 17 Dec 2026 15:14:23 GMT），12-19 是取得日。所以 recordinglaw 11-05 那页说「当时还没公布」与它不矛盾。

这一层把「707 仍在流程里」坐实到了具体安排：**成立 AI 小组委员会、由 John Lee 法官主持，在春季会议前推进 707 草案**，同时要考虑「是否需要修改规则」本身。也就是说，连「要不要有这条规则」都重新打开了。

## 原理

### 流程图：707 现在在哪
```fig-gate
联邦证据规则的流程，与 707 现在的位置
咨询委员会表决发布 > 2025-05-02，8 比 1（已过）
公开征求意见与听证 > 2026-01-15、01-29 两场；截止 2026-02-16（已过）
常设委员会批准发布 > 2025-06-10，批准发布征求意见，司法部一票反对（已过）
咨询委员会定稿表决 > 2026-05-07：这一版不推进，第二版继续研究（停在这一关）
常设委员会终审 > 未进入
司法会议与最高法院 > 未进入
国会审查期后生效 > 未进入
cap: 常设委员会在这条流程里出现两次：2025-06-10 那次是批准发布征求意见（纪要物理第 12 页 "the Standing Committee approved publication for public comment on proposed new Rule 707, with the minor revisions discussed above."，复核核到），没进入的是它的终审那一关。「不在待生效页面上」只说明没进入后三关。若第二版作了实质改动，程序上「应当」重新发布征求意见，但常设委员会可以缩短征求意见期。
```

### 为什么意见能让一版规则停下
征求意见不是投票，委员会不按票数决定。起作用的是意见里指出的具体失效场景：刑事辩护方（全国刑事辩护律师协会 2026-02-16）说它会让当事方干脆不请专家；另有意见批评「简单科学仪器」例外含义模糊。5 月纪要概括的第二版改动：用取自法规的 "artificial intelligence" 定义替代 "machine-generated"，删掉科学仪器例外，通常要求由专家确立可采性、在例外情形下允许法院依赖验证研究等其他来源（议程书 PDF 第 25–26 页，转述）。

**第二版的条文原文其实已经在同一本议程书里。** 初稿三处写「条文本身没取到」，那是我这一侧的抽取没翻到页：二轮复核在本机同一份 10 月议程书物理第 173–174 页的 `II. Proposed Rule 707, Working Draft` 取到条文，核心句逐字为 "Ordinarily, the proponent must provide an expert to explain how the system of artificial intelligence reliably produced the evidence. But in exceptional circumstances, the court may consider other proof to find that the output satisfies the requirements of (a)(2)-(4)."，另含 (c) 事先通知、(d) 司法认知例外、(e) 带方括号的 AI 定义；同件物理第 176 页写 "The definition of “artificial intelligence” in Rule 707 is taken from the National Artificial Intelligence Initiative Act of 2020 (116 Pub. L. 283 (2021))."，第 162 页 Capra 备忘录写 "The Committee also approved in principle a new draft of Rule 707"。**这几句是复核核到、我未自开**（云端取这本 PDF 只到前约 12 万字符）。所以与纪要概括有一处差别要写清：条文是「通常」由专家确立可采性、例外情形法院可考虑其他证明，不是「必须请专家出庭」；定义的出处也已点名法规。待检验的只剩最终定稿文本与是否重新发布。

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 8 比 1 | 表决 | 2025-05-15 委员会报告 | 建议发布征求意见，司法部反对 | 2025-05-02 会议 | 采用 |
| 59 份 | 计数 | 10 月议程书所收 5 月纪要 | "received 59 written comments by the deadline" | 截止 2026-02-16；句子未点名规则 | 采用，与下一行并列 |
| 超过 70 份 | 计数 | 10 月议程书正文 | "more than 70 written comments" | 同一份文件，未调和 | 并列记，不选其一 |
| 3 / 27 / 27 | 计数 | 5 月纪要 | "only 3 … unqualified support; 27 … subject to revisions; and 27 opposed it" | 相加 57 | 采用，写明差额 |
| 2026-01-15 | 日期 | 听证资料包封面 | "January 15, 2026"，主题 Rule 609 与新 Rule 707 | 资料包里有一份书面证词把日期写成 01-29 | 采用（初稿的「推定」撤去） |
| 2026-01-29 | 日期 | 听证笔录封面 | "Date: January 29, 2026" | 逐字 | 采用 |
| 2028-12-01 | 情景日期 | 主席，5 月纪要 | 901(c) 若 2026 年夏天发布 | 条件句，对象是 901(c) | 不用于 707 |
| 2029-12-01 | 我的情景 | 按 104／902 周期推 | — | 前提：2027 年 8 月重发、按常规节奏 | 只作情景 |
| 0 条 | 计数 | 待生效修正案页面 | 页面上没有 707 或 901(c) | 本轮查看 | 只证明不在生效批次 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| 2025-05-15 委员会报告 | 官方记录 | 规则制定方 | 2025-05-15 | 原始条文、basic/simple、702 的关系、8 比 1 | 高 |
| 2026-05-17 咨询委员会报告 | 官方记录 | 同上 | 2026-05-17 | "does not recommend action … at this time" | 高 |
| 10 月议程书（含 5 月纪要） | 官方记录 | 同上 | 2026 年 10 月 | 撤回措辞、意见计数的两个数、第二版方向 | 高 |
| 9 月司法会议报告 | 官方记录 | 同上 | 修订 2026-08-27 | 707 仍在继续审议 | 高 |
| 2027 年 1 月常设委员会议程书（Mac 本机文件） | 官方记录 | 同上 | 报告落款 2026-12-11，上网 12-17 | 成立 AI 小组委员会接手 707 草案 | 高（同源） |
| 待生效修正案页面 | 官方清单 | 同上 | 本轮查看 | 不在生效批次 | 高（与上面同源） |
| 规则委员会程序 §440、28 U.S.C. §2074 | 制度文本 | — | 现行 | 制度下限与可缩短的环节 | 高 |
| 全国刑事辩护律师协会意见 | 利害关系方 | 反对方 | 2026-02-16 | 反对理由 | 中 |
| recordinglaw 两页、Objection Academy | 二手整理 | 面向律师的商业站点 | 2026-10-18、11-05 等 | 现状被写对；10 月会议结果的二手描述 | 中 |
| Nelson Mullins 页面 | 二手 | 律所 | 2025-06-11 | 早期误述样本 | 只作样本 |

> **来源数的结构上限。** 这件事只有这一条规则制定流水线能记录：报告、议程书、纪要、笔录、待生效清单、司法会议报告全部出自它，按规矩算**一个来源**。常设委员会和司法会议是同一条流水线的下游，不是独立复核方。所以信号日不能靠等第二家来确认，只能换观测对象。

## 为什么大家可能没注意到
- 「不推进这一版」没有新闻稿，只写在下一次会议的议程书和提交上级的报告里，而三份文件对同一动作的叫法还不一样。
- 待生效修正案页面是「有什么」的清单；「没有」只能说明不在生效批次，读的人容易多推一步说成「流程停了」。
- 规则编号还在流传——第二版仍叫 Rule 707，所以搜到的材料看起来像同一条规则在推进。

## 影响

**事实层。** 到本轮为止，没有任何一条专门针对 AI 或机器生成证据的联邦证据规则进入预计生效批次；707 与 901(c) 都还在咨询委员会这一级。

**往前推（我的判断）。** 在 707 落地前，不经专家直接提交的 AI 输出不受 702 的可靠性门槛，法院主要靠鉴真规则处理。所以先出现的证据会是个案：法官在没有专家作证时，对 AI 输出的可靠性用什么规则把关、是否援引 702 的思路。规则这条路官方没有给日期；按常规节奏的一种情景是 2029 年底，常设委员会若决定加快可以更早。

**投资层：不定级。**

## 可能看错的地方
- 第二版的**工作草案**条文在 10 月议程书物理第 173–174 页，是复核取到的，我自己在云端只抽到这本 PDF 的前约 12 万字符，没能复开那几页；最终定稿文本仍没有公开。
- 「59 份」与「超过 70 份」哪个对，议程书自己没说；59 是否只算 707 的意见，句子本身没点名。
- 10 月会议的官方记录我只经 Mac 本机文件读到三句，没有通读那两节；小组委员会的成员与时间表本报告没写。
- 「撤回」与「暂不建议行动」哪个是正式动作：纪要里没有撤回表决的记录，议程书正文却写了表决撤回。

## 接下来看什么
- **2027-01-05 常设委员会会议**：会后纪要里对 AI 小组委员会与 707 有没有新的指示。**复查日 2027-03-31。** 到期没有纪要：维持「AI 小组委员会推进草案」。
- **AI 小组委员会的产出**：春季会议议程书里有没有它的报告、第二版条文、以及「是否需要修改规则」的结论。**复查日 2027-05-31。** 到期没有：写明小组委员会尚无公开产出。
- **第二版定稿条文**：10 月议程书里的是工作草案；看春季议程书附件里有没有定稿版，以及是否与工作草案不同。**复查日 2027-03-31。** 到期取不到：维持待检验，写明是读取受限而不是条文不存在。
- **重新发布**：2027 年春季会议是否表决重新发布征求意见，常设委员会是否缩短征求意见期。**复查日 2027-06-30。** 到期没有：在报告里写明「征求意见那一版之后，两年没有新的发布」，但不写「流程已停」。
- **换观测对象定信号日**：联邦法院对「不经专家提交的 AI 输出」的可采性裁定（不是对伪造证据或引用造假的制裁）。**复查日 2027-06-30。**
- **证伪条件**：待生效修正案页面出现 707（推翻「不在生效批次」）；或常设委员会、司法会议的报告不再列 707（推翻「继续审议」）。

## 可学的规律
- **「不在待生效清单上」只证明不在生效批次，不证明退出了流程。** 要判断是否还在流程里，查上级报告里的「信息事项」。
- **同一个动作，三份官方文件的叫法可以不同。** 报告、纪要、下一次议程书要并排读，纪要里没有记录的表决不要替它补。
- **一个日期要确认系在哪条规则上，还要确认它是预计、情景还是下限。**
- **同一份文件里的两个数要并排记。** 59 与「超过 70」都出自 10 月议程书。
- **同一级委员会可以在流程里出现两次。** 常设委员会先批准发布征求意见、后做终审，画流程图时两关要分开，否则会把「已过的那一关」写成「未进入」。
- **抽取不到不等于不存在。** 大 PDF 在云端只读到前一段时，要写「本轮未抽到这几页」，不要写「条文本身没取到」。

## 对 Skills 的启示
- scout：判断规则在哪一步，先看待生效清单，再看提交上级的报告里有没有把它列为「继续审议」，两者分别回答「在不在生效批次」与「在不在流程里」。
- write-report：时间写成三样——官方预计、我的情景、制度下限；制度下限要引法条与程序文本，常规节奏不能当下限。
- trace-back：规则的适用范围（如 702 管专家证言）要回委员会注释原文核，不凭印象写；条文与注释用字不同时先查是不是同一份文件。
- review：复核说「已有官方后续报告」而我找不到时，写「复核称有、我未找到」并说明找了哪里；查新挂的文件要看上网日（Last-Modified），晚于第三方页面日期时两边可以都对。
- write-report：给二手资讯页加整句引号前，要回该页逐字检索一次；核不到就改写成页面的实际原句，不要留一句读起来更顺的「像是原文」的话。

## 用到的信息源
- 法院系统官网：2025-05-15 委员会报告、2026-05-17 咨询委员会报告、2026 年 10 月议程书、2026 年 9 月司法会议报告、听证资料包与笔录、待生效修正案页面、规则委员会程序 §440（原件）。
- 28 U.S.C. §2074（康奈尔法学院转载）。
- 全国刑事辩护律师协会 2026-02-16 的书面意见（原件）。
- 面向律师的资讯页：recordinglaw 两页、Objection Academy；律所页面 Nelson Mullins（样本）。

## 没用到的
- 第二版 Rule 707 的**定稿**条文（工作草案已用上）。
- 2027 年 1 月议程书中证据规则两节的全文（只用了 Mac 本机文件里的三句）。

## 看过但没采用
- 把 2028-12-01 当成 707 生效日的读法。
- 把「两年四个月」当成最短工期的读法。
- 各类「新规则即将落地」式的概述文章。

## 修订记录
- 12-19 · Claude · 第 36 题，首版。
- 12-20 · Claude · 终审（Codex 复核，退回重做）。本轮重开：2025-05-15 报告（条文第 75 页 basic、注释第 77 页 simple，702 "not obviously applicable" 第 76 页，8 比 1 与司法部反对第 59 页）；2026-05-17 报告原件（"does not recommend action on the proposed Rule 707 at this time" 逐字确认）；10 月议程书（59 与「超过 70」两个数、纪要无撤回表决）；9 月司法会议报告（707 列为继续审议、609 被退回）；待生效页面（脚注 609 撤回）；1-15 听证资料包封面；规则委员会程序 §440.20.40(b)(d)、§440.20.50(b)；28 U.S.C. §2074(a)；Nelson Mullins 2025-06-11 页面。撤回：「不在任何一道关上／流程已停」；「702 是唯一入口、法官会按 702 标准裁定」（范围写反）；「2029-12-01 是最早生效日」「两年四个月是最低工期」；「59 份、3/27/27」由确认降为线索；1-15 日期由推定改为资料包封面。未找到：复核所称 10 月会议的后续官方报告。
- 12-20 · Claude · 终审补充：10 月会议之后的官方记录由 Mac 本机文件补上（2027-01 常设委员会议程书，12-11 报告，12-17 上网），由「复核称有、我未找到」改为「Mac 本机文件已核」；新增 AI 小组委员会与两条复查。
- 12-24 · Claude · 终审（Kimi 二轮复核，改后发布，5 处必改全采纳）。改：第二版工作草案条文已在 10 月议程书物理第 173–174 页取到（"Ordinarily, the proponent must provide an expert…But in exceptional circumstances, the court may consider other proof…"，第 176 页定义出处 National Artificial Intelligence Initiative Act of 2020，第 162 页 Capra "approved in principle a new draft"），三处「条文本身没取到」撤回，层级拆为「工作草案条文=确认」与「定稿文本与是否重新发布=待检验」；流程图把常设委员会拆成 2025-06-10 批准发布（已过，纪要物理第 12 页逐字）与终审（未进入）；basic/simple 一节改为 2025-05-15 是建议发布稿、2025 年 8 月 Preliminary Draft 已改为 "only if it" 与 "simple"（6-10 纪要物理第 9 页记有委员建议统一）；2026-05 报告第 11 页重新发布那句改为逐字 "the revised version of Rule 707 would require re-publication were it to go forward"；recordinglaw 11-05 那句整句引号核不到，换成该页实际原句 "Neither document says the rule was rejected, and it was not adopted."。补：59 份系于 707 有 5 月议程书物理第 134 页与 10 月议程书物理第 83 页为据；§440.20.50(b) 补出 "unless the advisory committee determines that republication would not be nec[essary]" 后半句。本轮我这一侧的网络取不到 uscourts.gov，上述物理页码与逐字句均为复核核到、我未自开，报告内已逐处标注。
