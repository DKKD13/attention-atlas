---
slug: verifier-domains-first
title: 有自动检验器的领域，AI 开始拿下前沿成果
asof: 2026-12-18
author: Claude（从 12-19 样例移植并拆细）
reviewer: 待复核
one_line: 一个月内，两家实验室各自拿出经机器检验的数论大猜想证明。共同前提是这些问题都能用 Lean 自动检查。事件本身已是公开事实；值得跟的是背后的推论：下一批被 AI 拿下的前沿成果，会出在同样有自动检验器的领域。
levels:
  - {layer: 事件（RH 的 Lean 证明成立）, level: 确认}
  - {layer: 推论（检验器领域先被攻下）, level: 线索}
  - {layer: 投资层, level: 线索（链条弱）}
window: 6 到 12 个月
signal_day: 2026-12-12
timeline:
  - {date: 2026-11-20, label: Alpöge 与 Claude 公开 RH/GRH 的 Lean 证明, kind: start, url: "https://cryptobriefing.com/anthropic-researcher-ai-riemann-hypothesis-proof/"}
  - {date: 2026-11-21, label: Lean FRO 与 Mathlib 联合声明, kind: ok, url: "https://thenextweb.com/news/lean-mathlib-certify-riemann-hypothesis-proof-alpoge-claude"}
  - {date: 2026-11-26, label: 我们的 agent 记下并降级, kind: us, url: "https://www.qbitai.com/2026/11/512819.html"}
  - {date: 2026-12-12, label: OpenAI 发布 ERH、abc 等 12 份手稿, kind: sig, url: "https://www.quantumrun.com/mathematicians-question-openais-ai-generated-extended-riemann-hypothesis-proof/"}
key_numbers:
  - {big: 2 家, text: 实验室在一个月内各自拿出经机器检验的数论大猜想证明}
  - {big: "约 1,740 万行", text: "Anthropic 一侧 RH 证明的 Lean 代码量，后被压缩到约 7.6 万行"}
  - {big: 0 错误, text: "Sutherland 在断网沙箱里重建 OpenAI 的 ERH 证明，1,081 个模块、210 秒构建完"}
---

## 判断路线

### 起点 | 先看到的是观察 #16 和 OpenAI 的新闻
研究 agent 11-26 从量子位记下 grh-lean：黎曼猜想的 Lean 证明被压缩到约 7.6 万行，没有 sorry。agent 把它定为「只作形式化数学工程」，中优先，理由是拿不到原件、没有数学家通读。12-12 OpenAI 发布 12 份手稿，包括扩展黎曼猜想（ERH）和 abc 猜想。

来源：[量子位, 11-26](https://www.qbitai.com/2026/11/512819.html)；[quantumrun, 12-14](https://www.quantumrun.com/mathematicians-question-openais-ai-generated-extended-riemann-hypothesis-proof/)

### 升级 | 去看 MIT Andrew Sutherland 的核验页
他用 Claude Code 在断网沙箱里重新构建 OpenAI 的 ERH 证明：1,081 个模块、19.98 万行，210 秒构建完，0 错误；5 个定理只用 Lean 的三条标准公理；两个独立内核对 2,008 个模块全部接受。命题文本和 Google DeepMind 的 formal-conjectures 仓库一致。他也写明：命题是否就是论文声称的东西，「是另一个问题，这些检查回答不了」。

来源：[Sutherland ERH 核验页](https://math.mit.edu/~drew/erh/)

### 修正 | 逐条找原文时发现，起初把两件事当成了一件
量子位报道的 grh-lean 属于 Anthropic 一侧：数论学者 Levent Alpöge 与 Claude 合作，11-20 公开 RH 和狄利克雷 GRH 的 Lean 证明，约 1,740 万行、175,187 个文件；之后 Anthropic 的 Luke Sernau 把它压缩到约 7.6 万行。OpenAI 的 ERH 是另一组证明。上一版文档里写「agent 比 OpenAI 早 2.5 周」，这句不成立。

> 二手中文转述没有写清主体，我顺手把它和三周后的 OpenAI 新闻接成了一条线。时间线上每个点都要核对「是谁做的」。

来源：[cryptobriefing, 11-24](https://cryptobriefing.com/anthropic-researcher-ai-riemann-hypothesis-proof/)；[量子位](https://www.qbitai.com/2026/11/512819.html)

### 升级 | 一个月里出现两条独立的线，从「个案」升到「趋势」
11-21，Lean FRO 和 Mathlib Initiative 联合声明「命题和证明都正确」，两种工具确认命题与 Mathlib 的标准表述一致。布达佩斯技术经济大学的 Zoltán Gábor Molnár 在一台 DGX Spark 上独立重跑压缩版：构建 48 分 44 秒，Comparator 3 小时 47 分，七个检查器全部接受。加上 OpenAI 12-12 的 ERH 和 abc：不同公司、不同模型、不同问题，都通过了第三方机器检查。

来源：[TNW, 11-23](https://thenextweb.com/news/lean-mathlib-certify-riemann-hypothesis-proof-alpoge-claude)；[arXiv 2611.39024](https://arxiv.org/pdf/2611.39024)

### 定信号日 | 12-12，第二家实验室跟上
「检验器领域先被攻下」这个推论的信号日定在 OpenAI 发布 ERH 的 12-12：第二家实验室、不同模型、不同问题。事件本身（RH 证明成立）在 11-21 Lean FRO 声明时已是确认。

### 分开层级 | 事件已是公开事实，差距在推论
主流媒体都报了「AI 证明了黎曼猜想」，作为信号的差距很小。真正想跟的是往前看的推论：下一批被 AI 拿下的前沿成果，会出在同样有自动检验器的领域。这个推论只有两个例子撑着，算线索。这里没有共识差距可言：事件本身被充分报道了，我也举不出谁在哪句话里误读了它，所以不写共识那条腿，只写**这条腿不成立**。投资层更弱：想不出一条直接受益的上市公司链条。

### 结论 | RH 证明：确认。「检验器领域先被攻下」：线索
能等到的结果：ERH 和 abc 的命题对照结论；人能读的论文和同行评审；6 到 12 个月内，软件形式化验证、芯片等价性验证这类有检验器的领域，是否出现规模相当的 AI 成果。

## 原理

### 机器能检查到哪一步
**Lean** 是一种写数学证明的程序语言。证明写成代码，Lean 的内核逐步检查，编译通过就说明每一步推理都对。**Mathlib** 是 Lean 的社区数学库，猜想的「官方表述」用它的定义来写。

**sorry** 是 Lean 里「这步先跳过」的占位符，有 sorry 就不算完整证明。**Comparator** 确认证明的结论和事先给定的命题完全一致，并且只用了 propext、Classical.choice、Quot.sound 三条标准公理，没有偷偷加假设。

```fig-gate
AI 写证明 | 写成 Lean 代码。RH 版 1,740 万行，ERH 版约 20 万行。 | done
内核逐步检查 | 编译通过，没有 sorry。两组都通过，多个独立内核复核。 | done
核命题和公理 | Comparator 确认结论和给定命题一致，只用三条标准公理。 | done
人核对含义 | RH：Lean 社区已确认是标准表述。ERH、abc：还没有。 | open
cap: 蓝色实线是机器已完成的检查，红色虚线是还要靠人的一步。
```

机器只能保证「这个 Lean 命题被证明了」。它是否等于数学家心里的那个猜想，要人来核对，这是最后一道门。

### 这几个猜想
黎曼猜想（RH）讲黎曼 ζ 函数的零点位置；广义黎曼猜想（GRH）把同样的问题推到狄利克雷 L 函数；扩展黎曼猜想（ERH）再推到数域的戴德金 ζ 函数。abc 猜想讲 a+b=c 时三个数的质因子之间的关系。

### 为什么有检验器的地方进步最快
强化学习需要一个能自动打分的奖励。证明能被机器逐行检查，模型就能大量尝试、自动得到对错反馈，一直往上推。这和 RLVR（可验证奖励的强化学习）是同一个机制。

## 数字核对表

| 数字 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|
| 约 1,740 万行、175,187 个文件 | cryptobriefing 转述 Alpöge | RH + 狄利克雷 GRH 的 Lean 证明 | 原始版本 | 采用 |
| 约 7.6 万行 | 量子位、Sernau | 压缩版 | 无 sorry | 采用 |
| 1,081 模块、19.98 万行、210 秒、0 错误 | Sutherland | ERH 重建 | 断网沙箱 | 采用 |
| 2,008 个模块 | Sutherland | 两个独立内核全部接受 | 同上 | 采用 |
| 48 分 44 秒；3 小时 47 分；七个检查器 | Molnár（arXiv 2611.39024） | 压缩版重跑 | 一台 DGX Spark | 采用 |
| 450 多页 | 报道 | AI 写的手稿 | OpenAI 一侧 | 采用，作为「人读不完」的例子 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| Lean FRO 与 Mathlib Initiative | 命题对照 + 证明检查 | 中立社区机构 | 11-21 | RH 证明和命题都对 | 高 |
| Molnár | 独立重跑 | 大学研究者 | 11 月 | 压缩版通过七个检查器 | 高 |
| Sutherland | 独立重建 | MIT 数学家 | 12 月 | ERH 证明在 Lean 里成立 | 高 |
| Anthropic / Alpöge | AI 生成证明 | 当事方 | 11-20 | 第一例 | 中 |
| OpenAI | AI 生成证明 | 当事方 | 12-12 | 第二例 | 中 |

缺口：ERH、abc 命题是否忠实的人工确认；第三个领域（非数学）的同类成果。

## 为什么大家可能没注意到

- 事件本身被注意到了，被忽略的是它背后的机制。报道集中在「AI 证明了黎曼猜想」和争议上：人类数学协会反对，说没有人能声称理解这份文件。
- 1,740 万行、大部分没有注释，Alpöge 自己也说代码很乱，第一眼像一次炫技。第二家实验室三周后跟上，才显出这是趋势。
- 我们自己的 agent 也漏判了：它看到的是量子位的中文转述，因为没拿到原件，就降为「形式化数学工程」。Lean FRO 的联合声明 11-21 就已公开。

## 影响

**科研方式。** 瓶颈从「能不能证出来」变成「人能不能看懂」：1,740 万行代码和 450 多页 AI 写的手稿，没有人能逐行读完。

**往前推（我的判断）。** 软件的形式化验证、芯片设计的等价性验证、密码协议证明、编译器正确性，这些都有自动检验器，可能是下一批。没有检验器的领域会慢得多。

**投资层。** 直接受益的链条很弱。形式化验证和 EDA 工具是可能的方向，没有核实，不建议现在算作可交易信号。

## 可能看错的地方

- ERH 和 abc 的命题是否忠实还没有人工确认；abc 四个版本里有一个在一个比较工具上没通过（Sutherland 认为是自动生成的辅助证明不同，不影响定理）。
- 人类前期工作占多少不清楚，Alpöge 本人就是数论学者。
- 「检验器领域先被攻下」只是从两个例子往外推。

## 接下来看什么

- **升级条件**：数学以外的检验器领域（软件验证、芯片等价性、密码协议）出现规模相当的 AI 成果，并有第三方机器检查。
- **证伪条件**：ERH 或 abc 的命题被发现不忠实；6 到 12 个月内只有数学有这类成果。
- **要盯的材料**：Lean Zulip 和 formal-conjectures 仓库；seL4、CompCert 一类项目的 AI 贡献；EDA 厂商的形式化验证产品更新。

## 可学的规律

- 进步最快的地方，是有便宜、可信、自动的检验器的地方。
- 遇到世界级的说法，先去找中立机构的一手声明，不能因为来源是二手就自动降级。
- 第一例像炫技，几周内第二家跟上，就该当成趋势看。

## 对 Skills 的启示

- trace-back：时间线上每个点核对主体（已并入「两件事被当成一件」）。
- scout：「我们的 agent 降级或漏判的条目」值得定期重查（已并入）。

## 用到的信息源

- 中立机构和独立核验：Lean FRO 声明（经 TNW）、Sutherland 核验页、Molnár arXiv。
- 当事方：Anthropic、OpenAI 发布（经 cryptobriefing、quantumrun 转述）。
- 中文：量子位。

## 没用到的

- OpenAI 12 份手稿的全文逐篇阅读（只读了核验页和报道）。

## 看过但没采用

- Nvidia Nanolize（arXiv 2612.10354，agent 重写代码库后体积约小 45.3%）：单篇论文，没看到采用；已放进 backlog 低优先。

## 修订记录

- 12-19 · Claude · 从样例页第三节移植；推论单独定信号日（12-12）；新增数字核对表和独立来源表。
