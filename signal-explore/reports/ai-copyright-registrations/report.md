---
slug: ai-copyright-registrations
title: 登记了 7,000 件含 AI 材料的申请，而 AI 那部分恰恰是被声明排除的
asof: 2026-12-19
author: Claude
reviewer: 待复核
one_line: 版权局局长 2026-05-12 的国会书面证词里写的是「7,000 件包含 AI 生成材料的申请」，条件是那些材料已按登记指引被声明排除。流传的版本写成「6,000 件人机协作作品」——数字、单位和方向三样都改了。真正待检验的是科罗拉多那件没做声明的案子。
levels:
  - {layer: 规则层（人类作者要求、提示词不构成作者）, level: 确认}
  - {layer: 计数层（含 AI 材料的登记量）, level: 确认}
  - {layer: 「AI 生成的部分拿到了保护」, level: 空白}
  - {layer: 不做声明会怎样, level: 待检验}
  - {layer: 共识差距这条腿, level: 线索}
  - {layer: 投资层, level: 不定级}
window: 6 到 18 个月
signal_day: 未定
timeline:
  - {date: 2023-03, label: "版权局发布登记指引：含 AI 生成材料的申请须声明排除（月份口径）", kind: start}
  - {date: 2025-01, label: "版权局报告第二部分：提示词本身不足以使人成为作者；当时的说法是「已登记数百件」", kind: ev, url: "https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf"}
  - {date: 2025-09-30, label: "FY2025 结束：全年登记 415,780 件，收到申请 510,003 件", kind: ev, url: "https://copyright.gov/reports/annual/2025/ar2025.pdf"}
  - {date: 2026-04-21, label: "二手报道把它写成「6,000 件人机协作作品」", kind: ev}
  - {date: 2026-05-12, label: "局长在参议院知识产权小组委员会书面证词：已登记逾 7,000 件含 AI 生成材料的申请", kind: sig, url: "https://www.judiciary.senate.gov/download/2026-05-12_testimony_perlmutterpdf?download=1"}
key_numbers:
  - {big: "7,000+", text: "「claims that include AI-generated materials」，局长 2026-05-12 的原话。单位是申请（claims）不是作品，而且前提是 AI 部分已被声明排除"}
  - {big: "415,780", text: "FY2025 一年的登记总数；同年收到申请 510,003 件。7,000 是 2023 年 3 月以来的累计数，所以占比远低于百分之一（我的计算）"}
  - {big: "1 件", text: "科罗拉多联邦地区法院待审的那件——含 AI 生成材料但没有做声明排除。规则层真正没测过的就是这一点"}
---


## 判断路线

### 起点 | 一个数字在转述里被改了三样
流传的说法是「版权局已经登记了 **6,000 件人机协作作品**」。回到一手：局长 2026-05-12 在参议院司法委员会知识产权小组委员会的[书面证词](https://www.judiciary.senate.gov/download/2026-05-12_testimony_perlmutterpdf?download=1)里写的是

> 「the Office has to date registered more than 7,000 claims that include AI-generated materials」

并说明这些材料是按版权局的登记指引**做过声明排除**（disclaimed）的。

对照一下，转述改了三样：

| | 一手证词（2026-05-12） | 流传的版本（2026-04 起） |
|---|---|---|
| 数字 | 逾 7,000 | 6,000 |
| 单位 | claims，申请 | works，作品 |
| 方向 | AI 部分**被声明排除** | 「人机协作作品」 |

第三样最要紧：**这 7,000 件恰恰是把 AI 生成的部分从主张里拿掉之后才获准登记的。** 把它说成「人机协作作品获得了版权」，等于把一个否定性的程序事实读成了肯定性的实体结论。

### 核对 | 分母让这个数变小
7,000 听上去不少，但要和登记总量比。版权局 [FY2025 年报](https://copyright.gov/reports/annual/2025/ar2025.pdf)（财年 10 月 1 日至 9 月 30 日）：

> 「Grand total all registrations 415,780」
> 「The Office received 510,003 claims to copyright in FY 2025」

7,000 是 **2023 年 3 月指引发布以来的累计数**，跨了三个财年以上；单是 FY2025 一年就登记了 41.5 万件。**所以累计占比远低于百分之一**（这是我的计算，用的是我本轮唯一打开过的那一年的数字；另外两年的登记量我没有取）。

> 这一步的结论：这个数回答的是「有多少申请人主动披露了 AI 材料并把它排除」，**不是**「有多少 AI 内容获得了保护」，更不是「AI 创作已经成为登记主流」。

### 核对 | 规则本身是确定的，而且已经过了司法这一关
2025 年 1 月[版权局报告第二部分](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf)的结论写得很硬：

> 「prompts alone do not provide sufficient human control to make users of an AI system the authors of the output」

保护覆盖人类作者的表达，「does not extend to purely AI-generated material」；把 AI 当辅助工具本身不会使作品失去保护；人对 AI 输出的选择、编排或创造性修改可以受保护，但逐案判断。报告还明说现行法足以处理这些问题，不需要立法。

司法侧也有了结果：[FY2025 年报](https://copyright.gov/reports/annual/2025/ar2025.pdf)记的是，哥伦比亚特区巡回上诉法院在 Thaler 一案里「affirmed the human authorship requirement in the case of an image created wholly by generative AI」，最高法院已拒绝调卷。

### 分层 | 登记记录为什么答不了「AI 那部分受不受保护」
这里要特别小心，因为我在上一份报告里刚犯过反向的错误（从「没人填」推出「表格记不下」）。所以这次先去看表格本身：

- 版权局 2023 年 3 月的登记指引**要求**申请人把超过最小限度的 AI 生成材料声明排除，并描述人类作者的贡献；
- 报告第二部分原话是申请人「should disclose that information」；
- 所以登记记录里**确实记下了哪一部分是 AI 生成的**——但记的方式是「不在主张范围内」。

**结论因此是结构性的，不是数据缺失**：只要一件作品获准登记，它的 AI 部分就按定义不在保护范围内。登记数据能告诉你有多少人披露并排除，永远不能告诉你 AI 生成的内容本身是否受保护。这一层写**空白**，并且写明它为什么在现行登记制度下不会出现。

### 待检验 | 真正没测过的是「不做声明」
[FY2025 年报](https://copyright.gov/reports/annual/2025/ar2025.pdf)还记了另一件事：Allen v. Perlmutter，科罗拉多联邦地区法院待审，涉及的作品

> 「incorporates AI-generated material, without a disclaimer of the AI-generated portions」

**这才是规则层唯一没被测过的地方。** Thaler 测的是「全部由 AI 生成」，答案是不行；7,000 件测的是「做了声明排除」，答案是可以。中间那一档——有 AI 材料、但申请人不肯把它排除——至今没有判决。

```fig-gate
全部由 AI 生成 | Thaler：人类作者要求成立，上诉法院维持，最高法院拒绝调卷。 | done
做了声明排除 | 逾 7,000 件已获准登记。 | done
提示词算不算创作 | 报告第二部分：提示词本身不足以使人成为作者。 | done
有 AI 材料但不做声明 | 科罗拉多那件待审，没有判决。 | open
AI 部分本身受保护 | 结构上不会出现：获准登记的前提就是它被排除在主张之外。 | open
cap: 前三道都已经有确定答案，第四道是唯一真正待检验的，第五道在现行登记制度下不会有答案。
```

### 共识 | 能指名三处改动，但没有样本说明影响范围
按 consensus-gap 的规矩，我核了最可能写错的那条转述链：[一家法律事务所的页面](https://ludwigiplaw.com/copyright-office-touts-registration-of-6000-humanai-works-what-it-means-for-ip-owners/)（2026-05-21 发布、2026-12-15 修改）写「By April 2026, news outlets reported that the Office had already registered more than 6,000 human-AI collaborative works」，它唯一链接的来源是一个新闻聚合页（2026-04-21）。**这条链上没有任何一环引到版权局自己的话。**

三处改动（数字、单位、方向）都是可指名的。但：

- 这些页面本身都带了免责声明；
- 我拿不出任何样本说明有多少人因此做错了判断；
- **更可能的解释是时间差**：4 月的报道早于 5 月 12 日的证词，当时它们引的可能是另一个场合的口头说法（本轮没有找到那个场合的记录，相关报道在付费墙后）。

> 所以这条腿只到**线索**。数字从 6,000 到 7,000 可能只是先后两个快照；但「claims→works」和「排除→协作」这两处改动，用时间差解释不了。

## 原理

### 声明排除（disclaimer）是什么
版权登记申请里有一栏，用来把不属于本次主张的内容排除出去——传统上用于引用的既有素材、他人作品、公有领域内容。2023 年 3 月起，超过最小限度的 AI 生成材料也要填进这一栏。

**所以「登记成功」和「AI 内容受保护」是互斥的**：正是因为把 AI 那部分排除了，剩下的人类表达才可登记。

```fig-lane
同一件事，三种记录，三个答案
登记记录 > [t]AI 部分被声明排除 > 7,000+ 件（累计，占比不足 1%）
法院判决 > [ok]全部由 AI 生成不可登记 > Thaler，已终审
不做声明的那一档 > [loop]科罗拉多待审 > 没有答案
cap: 登记记录和法院判决回答的是两个不同的问题，而中间那一档两边都没覆盖。
```

### 为什么这类数只可能有一家
版权登记只有一个登记机关，所以「有多少申请披露了 AI 材料」这个数在结构上**不可能有第二个独立来源**。本报告因此不给信号日：要定信号日，需要换一个观测对象（例如被驳回的申请数、复审委员会的裁定数、或法院判决数），而不是等第二家来数同一批登记。

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 快照日 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|---|
| 逾 7,000 | 计数（**申请**） | [版权局局长，参议院书面证词（本轮开过原文）](https://www.judiciary.senate.gov/download/2026-05-12_testimony_perlmutterpdf?download=1) | 「the Office has to date registered more than 7,000 claims that include AI-generated materials」 | 2026-05-12 | 累计自 2023-03 指引；**AI 材料已被声明排除**；证词未给起止期间，只写 to date | 采用，并写明单位是申请、方向是排除 |
| 数百件 | 计数 | [版权局报告第二部分（本轮开过原文）](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf) | 「registered hundreds of works that incorporate AI-generated material」 | 2025 年 1 月 | 自 2023-03 指引起 | 采用，作为同一序列的更早快照 |
| 6,000 | 计数（被写成「作品」） | [二手页面](https://ludwigiplaw.com/copyright-office-touts-registration-of-6000-humanai-works-what-it-means-for-ip-owners/)引新闻聚合页 | 「more than 6,000 human-AI collaborative works」 | 报道 2026-04-21；页面 2026-05-21 发布、12-15 修改 | **链上没有一环引到版权局自己的话** | 不采用，作为转述改动的例子 |
| 415,780 / 510,003 | 计数（登记 / 收到申请） | [版权局 FY2025 年报（本轮开过原文）](https://copyright.gov/reports/annual/2025/ar2025.pdf) | 「Grand total all registrations 415,780」「The Office received 510,003 claims to copyright in FY 2025」 | 财年截至 2025-09-30 | 一年的量 | 采用作分母 |
| 占比不足 1% | 比例 | **我的计算** | 7,000 累计 ÷ 三个财年以上的登记量 | — | 我只打开了 FY2025 一年的数字，另两年未取 | 采用，标明是我的计算且分母不完整 |
| 1 件待审 | 计数（案件） | FY2025 年报 | 「incorporates AI-generated material, without a disclaimer of the AI-generated portions」，科罗拉多联邦地区法院待审 | 同上 | 年报编制时的状态，本轮没有查该案后续 | 采用，作为唯一的待检验点 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [局长书面证词（本轮开过原文）](https://www.judiciary.senate.gov/download/2026-05-12_testimony_perlmutterpdf?download=1) | 一手，向国会提交 | 当事机关 | 2026-05-12 | 7,000 这个数及其口径 | 高 |
| [版权局报告第二部分（本轮开过 PDF）](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf) | 一手政策文件 | 同上（**与上一行同源**） | 2025 年 1 月 | 规则层的结论与早期快照 | 高，但与上一行同源 |
| [FY2025 年报（本轮开过 PDF）](https://copyright.gov/reports/annual/2025/ar2025.pdf) | 一手统计 | 同上（**三份同源**） | 财年截至 2025-09-30 | 分母、Thaler 的结果、待审案件 | 高，但同源 |
| [二手法律页面](https://ludwigiplaw.com/copyright-office-touts-registration-of-6000-humanai-works-what-it-means-for-ip-owners/) | 转述新闻聚合页 | 律所获客内容 | 2026-05-21 发布 | 转述链上的三处改动 | 低（只用来指认改动） |

**同源提示**：前三行全是版权局自己的材料，按规矩算**一个来源**。这一题的来源数就是 1，而且这不是找得不够——登记统计只有登记机关能产生。

缺口：FY2023 和 FY2024 的登记总数（分母不完整）；4 月那条报道引的原始场合；科罗拉多那件案子的最新进展；复审委员会近两年的裁定。

## 为什么大家可能没注意到

- 「声明排除」是登记实务里的术语，转述时最容易丢掉，而丢掉它就把结论反过来了。
- 7,000 这个数单看很大，要和 41 万的年登记量放在一起才看得出量级。
- 真正没测过的那一档（有 AI 材料但不做声明）没有数字，只有一个案号。

## 影响

**事实层。** 「AI 作品能不能登记」这个问题目前有三个确定答案和一个空白：全部 AI 生成不行；做了声明排除可以；提示词本身不构成作者；**而不做声明会怎样，至今没有判决**。任何引用 7,000 来论证「AI 内容已获版权承认」的说法，方向是反的。

**往前推（我的判断）。** 要看的是科罗拉多那件案子，以及证词里提到的「later this year」那份关于声明实务的补充指引——后者会直接改变 7,000 这个数未来的口径。

**投资层（不定级）。** 推不出方向。

## 可能看错的地方

- 分母只用了 FY2025 一年，另外两个财年的登记量我没有取，所以「不足 1%」是一个量级判断而不是精确比例。
- 证词原文我取到的是关键那一句，整份证词的上下文（尤其 7,000 是否含已撤回或已更正的申请）没有逐段读完。
- 4 月那条报道的原始出处在付费墙后，所以「时间差」这个替代解释我只能提出，不能证实。
- 科罗拉多那件案子的状态取自 FY2025 年报，本轮没有查后续，可能已有进展。
- 2023 年 3 月指引本身本轮没有打开原件，关于「要求声明排除」的措辞是从报告第二部分和证词转述的。

## 接下来看什么

- **升级条件（「不做声明」从待检验到有答案）**：科罗拉多那件案子出判决，或者复审委员会就同类申请作出裁定。**复查日 2027-06-30。** 到期没有：维持待检验，并写明「一年里中间那一档仍然没有任何裁判」。
- **升级条件（口径变化）**：证词里提到的声明实务补充指引发布，看它是否改变「超过最小限度」的门槛。**复查日 2027-03-31。**
- **证伪条件**：版权局公布一个口径，说明 7,000 里包含未做声明即获准登记的申请——那本报告「登记成功与 AI 内容受保护互斥」这一句就错了。
- **要盯的材料**：版权局 FY2026 年报（分母和 AI 相关统计）；复审委员会裁定页；科罗拉多那件案子的案卷。

## 可学的规律

- **一个数字在转述里可能同时被改三样：数字、单位、方向。** 其中方向最隐蔽，也最致命——「被排除」被写成「被承认」，结论就翻了面。
- **判断「某类记录答不了某个问题」，先去看它的字段。** 这一题的答案是结构性的（获准登记的前提就是 AI 部分被排除），但这个结论必须由指引和报告的原文支撑，不能靠推。
- **来源数要按机构数，不按文件数。** 三份版权局的材料算一个来源；写清「这不是找得不够，而是这类统计只能有一家」。
- **「中间那一档」通常是真正的空白。** 两端（全 AI、全人工）都有明确答案时，先去找中间那一档有没有判例。

## 对 Skills 的启示

- trace-back：核一个被转述的计数，除了数值，还要核单位和方向三样；方向指的是这个数证明的是肯定还是否定（获准 vs 被排除）。
- write-report：写「空白」层时，如果它是结构性的，必须引出制度文本里造成这个结构的那一句，而不是从「没有数据」推。
- independent-count：来源数按机构数算；当某类统计在结构上只可能有一家时，在结论里写明这是来源数的上限，不是质量判断。

## 用到的信息源

- 一手：[版权局局长 2026-05-12 参议院书面证词](https://www.judiciary.senate.gov/download/2026-05-12_testimony_perlmutterpdf?download=1)；[版权局报告第二部分（2025 年 1 月）](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf)；[版权局 FY2025 年报](https://copyright.gov/reports/annual/2025/ar2025.pdf)。
- 转述：[一家律所页面](https://ludwigiplaw.com/copyright-office-touts-registration-of-6000-humanai-works-what-it-means-for-ip-owners/)与它链接的新闻聚合页（只用来指认改动）。

## 没用到的

- 2023 年 3 月登记指引原件（本轮未开）。
- 4 月那条报道的原始场合记录（付费墙）。
- 复审委员会近两年的裁定。

## 看过但没采用

- 「6,000 件人机协作作品」这一系列页面：数字、单位、方向三处与一手证词不符。

## 修订记录

- 12-19 · Claude · 第 32 题，首版。先回一手证词，所以「6,000 件人机协作作品」整条不采用；「AI 部分受保护」一层写空白并引出造成这个结构的制度原文（吸取上一份报告从「没人填」反推「记不下」的教训）；来源数按机构数算成 1，并写明原因；共识腿因无样本只到线索。
