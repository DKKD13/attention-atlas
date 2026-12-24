---
slug: verifier-domains-first
title: 有自动检验器的领域，AI 开始拿下前沿成果
asof: 2026-12-19
author: Claude
reviewer: Codex（已复核，Claude 按意见修订）
one_line: 一个月内，两家实验室各自拿出经机器检验的数论大猜想证明，两份都通过了第三方在断网环境里的重放。但「有检验器的领域会先被攻下」只是一个待检验的假说，两项成果都在数论、都用同一套 Lean 生态，排不出跨领域的快慢。共识那条腿不成立：这个机制早在 2026 年 4 月就被公开讲过。
levels:
  - {layer: 事件（RH 的 Lean 证明通过内核与命题对照）, level: 确认}
  - {layer: 假说（检验器领域先被攻下）, level: 线索}
  - {layer: 「来自 RLVR」这个归因, level: 未证实}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资层, level: 线索（链条弱）}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2026-04-30, label: "Karpathy 在红杉 AI 活动上公开讲「能验证的，模型就能轻松自动化」（报道 5-03）", kind: ev, url: "https://www.mindstudio.ai/blog/andrej-karpathy-verifiability-thesis-ai-superhuman-code-fails-car-wash"}
  - {date: 2025-05-14, label: "DeepMind AlphaEvolve 改写 TPU 电路并验证功能等价（数学之外的同向成果，早于本题）", kind: ev, url: "https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/"}
  - {date: 2026-11-20, label: "Alpöge 与 Claude 公开 RH/GRH 的 Lean 证明（内核接受）", kind: start, url: "https://cryptobriefing.com/anthropic-researcher-ai-riemann-hypothesis-proof/"}
  - {date: 2026-11-21, label: "Lean FRO 与 Mathlib 联合声明（社区层面的命题对照，与前一天的内核接受分开记）", kind: ok, url: "https://thenextweb.com/news/lean-mathlib-certify-riemann-hypothesis-proof-alpoge-claude"}
  - {date: 2026-11-26, label: 我们的 agent 记下并降级, kind: us, url: "https://www.qbitai.com/2026/11/512819.html"}
  - {date: 2026-12-12, label: "OpenAI 发布 12 份手稿，含 ERH 与 abc（发布日，不是测量跨领域快慢的日子）", kind: ev, url: "https://www.quantumrun.com/mathematicians-question-openais-ai-generated-extended-riemann-hypothesis-proof/"}
  - {date: 2026-12-14, label: "Sutherland 的核验页更新：全部检查通过（lean4lean 的导出检查无法运行，另有逐模块重放顶替）", kind: ok, url: "https://math.mit.edu/~drew/erh/"}
key_numbers:
  - {big: 2 家, text: 实验室在一个月内各自拿出经机器检验的数论大猜想证明}
  - {big: "137 倍", text: "压缩前后的代码行之比（非空非注释：15,531,759 → 76,149）。总行数之比是 17,374,215 → 112,827，约 154 倍。两种口径不能混用"}
  - {big: 0 错误, text: "Sutherland 在断网沙箱里重建 OpenAI 的 ERH 证明，1,081 个模块、199,784 行、210 秒构建完"}
  - {big: 7 次, text: "Molnár 的日志记下的检查调用次数（不是七个不同的检查器：nanoda 跑了两次，另有两个相关的 Lean 内核）"}
---

## 判断路线

### 起点 | 先看到的是观察 #16 和 OpenAI 的新闻
研究 agent 11-26 从量子位记下 grh-lean：黎曼猜想的 Lean 证明被压缩到约 7.6 万行，没有 sorry。agent 把它定为「只作形式化数学工程」，中优先，理由是拿不到原件、没有数学家通读。12-12 OpenAI 发布 12 份手稿，包括扩展黎曼猜想（ERH）和 abc 猜想。

来源：[量子位, 11-26](https://www.qbitai.com/2026/11/512819.html)；[quantumrun, 12-14](https://www.quantumrun.com/mathematicians-question-openais-ai-generated-extended-riemann-hypothesis-proof/)

### 升级 | 去看 MIT Andrew Sutherland 的核验页
他用 Claude Code 在断网沙箱里重新构建 OpenAI 的 ERH 证明：1,081 个模块、199,784 行（含仓库引入），210 秒构建完，0 错误；只用 Lean 的三条标准公理。**2,008 个模块是 ERH 的 1,081 个加 abc 的 927 个合在一起重放的范围**，不是 ERH 单独一个证明的模块数。重放用 leanchecker 和 lean4lean 逐模块跑；ERH 的导出检查另外用了 con-leche、con-ron、nanoda、Lean 默认内核和 Lean paranoid 内核，其中 lean4lean 的导出检查**无法运行**，页面写明由逐模块重放顶替。截至 12-14 更新，页面写的是全部检查通过。

他也写明：这些命题是不是论文声称的那个东西，「是另一个问题，这些检查回答不了」。还要分清两种东西：challenge 是待证的题面，solution 是交上来的证明，检查的对象不一样。

来源：[Sutherland ERH 核验页](https://math.mit.edu/~drew/erh/)

### 修正 | 逐条找原文时发现，起初把两件事当成了一件
量子位报道的 grh-lean 属于 Anthropic 一侧：数论学者 Levent Alpöge 与 Claude 合作，11-20 公开 RH 和狄利克雷 GRH 的 Lean 证明，约 1,740 万行、175,187 个文件；之后 Anthropic 的 Luke Sernau 把它压缩到约 7.6 万行。OpenAI 的 ERH 是另一组证明。上一版文档里写「agent 比 OpenAI 早 2.5 周」，这句不成立。

> **这不是转述的问题。** 量子位原文写了「本次精简由他+同事+Claude 共同完成」，主体是清楚的；是我自己把它和三周后的 OpenAI 新闻接成了一条线。时间线上每个点都要核对「是谁做的」，而且不能把自己的错推给来源。

来源：[cryptobriefing, 11-24](https://cryptobriefing.com/anthropic-researcher-ai-riemann-hypothesis-proof/)；[量子位](https://www.qbitai.com/2026/11/512819.html)

### 升级 | 一个月里出现两条独立的线，从「个案」升到「趋势」
11-20 内核接受在先，11-21 Lean FRO 和 Mathlib Initiative 的联合声明在后，这两件事分开记：前者是机器检查，后者是社区层面的命题对照。布达佩斯技术经济大学的 Zoltán Gábor Molnár 在一台 DGX Spark（AArch64，20 核，两次运行都钉在 0 到 7 号逻辑 CPU，不用 GPU）上独立重跑压缩版：构建 48 分 44 秒，Comparator 3 小时 47 分 15 秒。他的日志记下的是**七次检查调用**，不是七个不同的检查器——论文第 3 节原话写了「nanoda 跑了两次，而那两个 Lean 内核是相关的实现」。这一点很重要：七个独立检查器和七次调用，分量差一截。

加上 OpenAI 12-12 的 ERH 和 abc：不同公司、不同模型、不同问题，都通过了第三方机器检查。

来源：[TNW, 11-23](https://thenextweb.com/news/lean-mathlib-certify-riemann-hypothesis-proof-alpoge-claude)；[arXiv 2611.39024](https://arxiv.org/pdf/2611.39024)

### 修正 | 信号日改成未定
初稿把 12-12 当成信号日。复核指出这是错的，我同意：12-12 只是第二家实验室的**发布日**（OpenAI 的 history.md 原话是「我们一共新增了十二份手稿」），没有任何人在那天测量过「哪些领域先被攻下」。一个跨领域推论的信号日，要等到有人用可比的方法在**数学之外**测出同一件事。

所以：**事件层**（RH 的 Lean 证明通过内核检查和命题对照）在 11-20 到 11-21 已是确认；**假说层**的信号日写**未定**。ERH 核验日志里的时间要注明时区，页面给的是 UTC。

### 找共识 | 这条腿不成立，而且全篇都要撤干净
初稿有两处写「事件被注意到了，被忽略的是它背后的机制」。复核指出这个说法没有外部原句支撑，而且有反向材料：**Karpathy 2026 年 4 月底在红杉的 AI 活动上就公开讲过「能验证的，模型就能轻松自动化」**（我核到的报道原句是 "LLMs can easily automate what you can verify."，报道日 5-03）。机制早就被公开讲过，所以「没人讲机制」站不住。

> 全篇统一改成：**尚未证实任何具体群体忽略或误判了这个机制。** 按 consensus-gap 的规矩，拿不出被误读的原句，这条腿就不成立，不能用「某个圈子很少讲」顶替。

### 分开层级 | 事件是确认，推论只是假说
主流媒体都报了「AI 证明了黎曼猜想」。真正想跟的是往前看的推论：下一批被 AI 拿下的前沿成果，会出在同样有自动检验器的领域。**这个推论现在只是一个待检验的假说**，但理由要换一个说法。截至 12-20，**数论之外已经有「AI 主导 + 机器检验 + 公开承认的难题」三条都成立的成果**（都由后续深挖查到，执行方打开原件，我未自开）：

- **密码协议、而且是编译后的机器码**：DeepMind 的 AlphaProof Code 在 Lean 里证了 libsignal 编译出的 AArch64 二进制的 23 条主定理（9 条计算模型、14 条符号模型），约 400 万行 Lean、1.5 万行人工审过的 Signal 专用规范，零 `sorry`，只用三条标准公理；论文自称 "These are the first security proofs for the unmodified compiled code of a widely deployed cryptographic implementation"（11-10 公布、12-16 论文）。初版主定理是 5 名研究员指挥 agent 团队四周做出来的。
- **量子算法与科学模拟**：DeepMind 与 Google Quantum AI 让 Gemini 4 的 agent 在 Lean 里合成量子程序并证其正确性与成本，报告 "improve on prior baselines for parallel search (up to 2.57x), quantum arithmetic (290x), and simulations relevant to fusion, photochemistry and drug-metabolism by 12x, 8x and 2.5x respectively."（11-06 论文、11-23 博客）。

**缺的那一格是第三方完整重放**：没有任何外部操作者公开过「从头重建整份证明、全部通过」的日志（像 Sutherland 的 timeline 或 Molnár 的论文那样）；AlphaProof Code 的 400 万行按它自己的 README 要跑数小时、峰值 15–34 GiB 内存。**而且这些成果仍然全都长在 Lean 生态里**，所以它们不但没有削弱、反而加强了本报告自己列的替代解释 2（Mathlib 与 Lean 的现成脚手架）——「检验器本身起作用」和「Lean 这一套现成的脚手架起作用」，到现在还分不开。

另外，RH、GRH、ERH 的覆盖范围本身就有重叠，它们不是三个互不相干的问题。投资层更弱：想不出一条直接受益的上市公司链条。

### 结论 | 事件确认，假说线索，共识腿不成立
**世界真的在变。** RH 的 Lean 证明通过了内核检查和社区的命题对照，ERH 和 abc 通过了第三方在断网环境里的重放——这一层**确认**。

**和共识有差距：这条腿不成立。** 机制早在 2026 年 4 月就被公开讲过，拿不出被误读的原句。

**有能等到的结果。** 见「接下来看什么」：复查点定在 2027-06-18 和 2027-12-18，领域集合和验收标准事先写死。

## 原理

### 机器能检查到哪一步
**Lean** 是一种写数学证明的程序语言。证明写成代码，由 Lean 的内核逐步检查。**但「编译通过」本身不等于「每一步推理都对」**，要四件事一起成立才算：被审的那份解答不依赖 `sorryAx`（也就是没有跳过的步骤）；`#print axioms` 显示只用了允许的公理；被证的命题和事先给定的题面一致；整份证明被内核重放过。Lean 官方手册里的 Printing Axioms 和 Gold Standard 两节讲的就是这套。**Mathlib** 是 Lean 的社区数学库，猜想的「官方表述」用它的定义来写。

还要分清 **challenge**（待证的题面）和 **solution**（交上来的证明）：检查命题一致性查的是前者，查公理和 sorry 查的是后者。

**sorry** 是 Lean 里「这步先跳过」的占位符，有 sorry 就不算完整证明。**Comparator** 确认证明的结论和事先给定的命题完全一致，并且只用了 propext、Classical.choice、Quot.sound 三条标准公理，没有偷偷加假设。

> **用 Comparator 时的一条工具纪律**：必须确认题面（challenge）与解答（solution)**分开导出**（例如 `--challenge-from-export`）。DeepMind 量子仓库的默认配置把同一个模块同时当作题面和解答，于是命令变成「文件跟自己比」，**任何对命题的改动都会放行**——这是一位外部研究者在 issue #6 里报出来的，同仓库 issue #19 另有 Comparator 匹配不上含 `omega` 证明的规范定义的问题。Signal 机器码那个仓库的 `comparator/run.sh` 则是先在只读沙箱里导出题面、再分别比对，避开了这个坑。

```fig-gate
AI 写证明 | 写成 Lean 代码。RH 版 1,737 万总行，ERH 版 199,784 行（含仓库引入）。 | done
内核重放 | 编译通过，解答不依赖 sorryAx。两组都通过，多个内核重放（其中一项导出检查无法运行，由逐模块重放顶替）。 | done
核命题和公理 | 确认结论和给定题面一致，#print axioms 只显示三条标准公理。 | done
人核对含义 | RH：Lean 社区 11-21 确认是标准表述。ERH、abc：本轮没有核到全文同行评审的记录。 | open
cap: 实线是机器已完成的检查，虚线是还要靠人的一步。四项都成立才叫「证明被检查过」。
```

机器只能保证「这个 Lean 命题被证明了」。它是否等于数学家心里的那个猜想，要人来核对，这是最后一道门。

### 这几个猜想
黎曼猜想（RH）讲黎曼 ζ 函数的零点位置；广义黎曼猜想（GRH）把同样的问题推到狄利克雷 L 函数；扩展黎曼猜想（ERH）再推到数域的戴德金 ζ 函数。abc 猜想讲 a+b=c 时三个数的质因子之间的关系。

### 为什么「有检验器的地方更容易自动化」是一个机制，不是一个已测结果
强化学习需要一个能自动打分的奖励。证明能被机器逐行检查，模型就能大量尝试、自动得到对错反馈。这就是 RLVR（可验证奖励的强化学习）讲的那套机制，Karpathy 2026 年 4 月底已经公开讲过。

**但这两项数论成果证明不了「因为 RLVR 所以成了」。** 两家都没有公布训练上的因果实验，OpenAI 的 README 里也没有。至少有三个替代解释同样说得通：

1. **研究者在引导。** Alpöge 的说明第 1 页自己写的是 "I guided us to the right situation."——方向是人给的。
2. **已有的数学库。** Mathlib 已经把大量前置定理形式化好了，相当于一副现成的脚手架；这是数论这一块特有的条件，别的领域没有。
3. **只看得见成功的那些。** 失败的尝试不会被发布，所以从两个公开案例推不出通过率。

把这三条摆出来之后，诚实的写法是：**有检验器更容易自动化是一个机制假说；这两项成果是与它相容的例子，不是它的证据。**

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 17,374,215 总行 / 15,531,759 代码行 | 行数（两种口径） | Alpöge 一侧，经转述 | RH + 狄利克雷 GRH 的原始版本 | 总行含空行和注释 | 采用，**两种口径分别记** |
| 112,827 总行 / 76,149 代码行 | 行数（两种口径） | Molnár 论文第 1 节 | 压缩版 | 同上 | **改正**：初稿写「1,740 万行压缩到 7.6 万行」，把总行和代码行混用了。正确的比法是 17,374,215 → 112,827（约 154 倍）或 15,531,759 → 76,149（约 137 倍） |
| 1,081 模块、199,784 行、210 秒、0 错误 | 计数与耗时 | Sutherland 核验页 | ERH 重建，含仓库引入的行 | 断网沙箱 | 采用 |
| 2,008 个模块 | 计数（重放范围） | Sutherland 核验页 | ERH 的 1,081 加 abc 的 927 | 合在一起逐模块重放 | **改正**：不是 ERH 单个证明的模块数 |
| 7 次检查调用 | 计数（调用次数） | Molnár 论文第 3 节 | 「nanoda 跑了两次，而那两个 Lean 内核是相关的实现」 | 一台 DGX Spark，20 核，钉 0 到 7 号 CPU | **改正**：初稿写成「七个检查器」。七次调用 ≠ 七个独立实现 |
| 48 分 44 秒；3 小时 47 分 15 秒 | 耗时 | Molnár 论文 | 源码构建；paranoid Comparator | 同上 | 采用 |
| 794 个模块 | 计数 | Molnár 论文表 3 | 压缩版构建的模块数 | 同上 | 新增，和 Sutherland 那边的模块数不是一回事 |
| 450 多页 | 页数 | 报道 | AI 写的手稿 | OpenAI 一侧，未核一手 | 采用，只作「人读不完」的例子 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| Lean FRO 与 Mathlib Initiative | 命题对照 + 证明检查 | 中立社区机构 | 11-21 | RH 证明和命题都对 | 高 |
| Molnár | 独立重跑 | 大学研究者 | 11 月 | 压缩版在七次检查调用里全部被接受 | 中偏高（**DGX Spark 上的计时只有他这一份记录，这是来源数量的上限，不是对结果质量的评价**） |
| Sutherland | 独立重建 | MIT 数学家 | 12 月 | ERH 证明在 Lean 里成立 | 高 |
| Anthropic / Alpöge | AI 生成证明 | 当事方 | 11-20 | 第一例 | 中 |
| OpenAI | AI 生成证明 | 当事方 | 12-12 | 第二例 | 中 |

缺口：ERH、abc 命题是否忠实的人工确认（本轮没有核到全文同行评审的记录；复核提到滑铁卢的 Rubinstein 有一份核验页写了人工阅读形式化命题的记录，**本轮我没有取到这个页面**，所以只写到这里）；数学之外、规模可比的同类成果**的第三方完整重放**。

**数学之外已经出现的，是「局部第三方动作」，都不计为完整重放**（以下由深挖执行方打开原件，我未自开）：

| 成果 | 第三方做了什么 | 为什么不算完整重放 |
|---|---|---|
| Signal 机器码证明（AlphaProof Code） | Datadog 的 Alperen Keleş 用自研差分测试库对可信基座里的 Linux 进程模型做测试，报出 `sched_getaffinity` 等分歧；Trail of Bits 的 Kevin Valerio 报出 `exit`/`exit_group` 只暴露低 8 位等语义问题；另一位外部提交者报出 `ElfConstantTime` 对调用非固定匿名 `mmap` 的二进制**不可满足**，作者认了并从 v0.93.0 起退役该谓词 | 审的是可信基座与规范，不是把 23 条主定理重跑一遍；Keleş 自己写明 "I haven't reproduced the results on the Graviton machine" |
| Lean 验证量子算法 | issue #6 的提交者（帖末署名 Marlon Moenius，斯坦福电子工程；深挖件的台账另一处把该 issue 的 GitHub 账号记作 `doubleMcyber`，但没说明两者是不是同一人，所以这里不把账号和姓名对应起来）在 bubblewrap 沙箱里用 `lake comparator` 跑通并做了两组负对照，还报出上面那个「自己跟自己比」的配置坑 | 他检验的是**自己写的新解**（把 FeMoco 的 `THCFactorization` 规范七个洞填完），不是重放 DeepMind 的 290×／12×／8× 主成果；他也诚实写明这不是资源改进 |
| CompCert4Lean（MIT，把已验证的 CompCert 从 Rocq 搬到 Lean，六周、4,908 条证明义务、无项目自定义公理） | Lean 生态核心开发者 Kim Morrison 在自己机器上完整构建并扩展（12-11 至 12-19 至少 9 个 PR 合入，含移植 5 个上游编译器 bug 修复、删掉 8.4 万行 Flocq 翻译改用 `lean-hardware-float` 并证 51 条位相等定理） | 他在该仓库已被标为 Collaborator，按本报告标准不算「无利益关系的第三方」；而且这份工作本身是**已验证成果的迁移**，不是该领域公开承认的新难题 |

**独立性另记一条**：Signal Shot（Beneficial AI Foundation / Signal / Lean FRO 2026 年 4 月发起）的合作者名单里有 Samuel Schlesinger（Google），他也是 AlphaProof Code 的作者之一，所以这两者**不能当作彼此独立的两家**。

本轮按原报告第 164 行写死的四条验收标准逐领域查过，软件形式化验证（seL4、Dafny/Verus、Anthropic 10-22 的 123 个库、12-18 的 Rattle）、芯片等价性验证（Voltai Bitlevel、华为 OptiLean）、化学模拟三个方向都**本轮未找到**第三方完整重放的前沿成果——写「本轮未找到」，不写「没有人做过」。化学那一侧还有个口径问题：该领域说的「重放」通常指湿实验复现，和形式检验器不是同一套验收。

## 为什么大家可能没注意到

- 报道集中在「AI 证明了黎曼猜想」和争议上：人类数学协会反对，说没有人能声称理解这份文件。**但「机制被忽略」这个说法不成立**：Karpathy 2026 年 4 月底就在公开场合讲过同一个机制。尚未证实任何具体群体忽略或误判了它。
- 一千多万行、大部分没有注释，Alpöge 自己也说代码很乱，第一眼像一次炫技。
- 我们自己的 agent 当天把它降为「形式化数学工程」。**这不能归到「中文转述没写清主体」上**：量子位原文明确写了「本次精简由他+同事+Claude 共同完成」，主体是写清楚的，接错的是我。agent 当天降级这件事我没有附上原始记录，**算作者回忆，待补**。

## 影响

**科研方式。** 瓶颈从「能不能证出来」变成「人能不能看懂」：1,740 万行代码和 450 多页 AI 写的手稿，没有人能逐行读完。

**往前推（我的判断）。** 软件的形式化验证、芯片设计的等价性验证、密码协议证明、编译器正确性，这些都有自动检验器，可能是下一批。没有检验器的领域会慢得多。

**投资层。** 直接受益的链条很弱。形式化验证和 EDA 工具是可能的方向，没有核实，不建议现在算作可交易信号。

## 可能看错的地方

- 命题是否忠实这件事，本轮只核到 Sutherland 自己的那句「这些检查回答不了」。
- **初稿写「abc 四个版本里有一个比较没通过」。截至 12-14 更新的核验页写的是全部检查通过**，页面上唯一的保留是 lean4lean 的导出检查「无法运行」、由逐模块重放顶替。所以这句改成历史状态，而且我分不清初稿那句到底是在讲早先的页面版本还是我把「无法运行」读成了「没通过」——两种都有可能，就按后者记。
- 人类前期工作占多少不清楚，Alpöge 本人就是数论学者，他自己写的是「我把我们引到了对的局面上」。
- 「检验器领域先被攻下」只是从两个同领域、同生态的例子往外推，而且 RH、GRH、ERH 本身覆盖范围重叠。

## 接下来看什么

先把两件事定死，否则这条腿等不出结果。

**领域集合（事先固定，不许事后挑）**：软件的形式化验证（seL4、CompCert 一类）、芯片的等价性验证、密码协议证明、编译器正确性。

**「规模相当」的验收标准**：由 AI 主导完成、提交到该领域公认的检验工具并通过、结果被一个与作者无利益关系的第三方在自己的环境里重放过，而且成果本身是该领域公开承认的难题，不是教学例题。

> 这里要先记一笔已经存在的同向成果：**DeepMind 的 AlphaEvolve 在 2025-05-14 就用于改写 TPU 电路，并验证了功能等价**。它早于本题的两项数学成果，所以「数学之外还没有」这个说法本来就不准确。按这个标准，AlphaEvolve 算部分满足（有验证、但第三方重放这一项没有）。

- **复查点一：2027-06-18。** 领域集合里出现至少一项满足上述标准的成果 → 假说层升到信号。**到期没有** → 维持线索，并在修订记录里写明「半年无新领域」，不改层级也不删条目。
- **复查点二：2027-12-18。到期**仍然只有数学 → 把假说层降级，并在报告里写明「机制假说在一年里没有跨出数学，更可能的解释是 Mathlib 这副现成脚手架，而不是检验器本身」。
- **证伪条件**：ERH 或 abc 的命题被发现与论文声称的不一致；或者某个没有自动检验器的领域先出现同等规模的 AI 成果。
- **要盯的材料**：Lean Zulip 和 formal-conjectures 仓库；seL4、CompCert 的 AI 贡献记录；EDA 厂商的形式化验证产品更新；AlphaEvolve 之后的后续工程成果。

## 可学的规律

- **同领域、同生态的两个例子，排不出跨领域的快慢。** 两项成果都在数论、都靠 Mathlib，这只是「同一个条件下的两次成功」。
- **一个机制讲得通，不等于这个机制已经被测出来。** 要么有训练上的因果实验，要么就写成假说，并把替代解释列出来。
- **「七个检查器」和「七次检查调用」差一截。** 计数单位先定下来，再比分量。
- 遇到世界级的说法，先去找中立机构的一手声明，不能因为来源是二手就自动降级。
- **不要把自己的错推给来源。** 这一份初稿把主体接错归到「中文转述没写清」，而原文其实写清楚了。

## 对 Skills 的启示

- trace-back：时间线上每个点核对主体（已并入）；**错了要认在自己头上，不能写成「转述没说清」**。
- independent-count：一份成果里的多次检查调用不等于多个独立检验器。
- write-report：行数这类数字要先问「总行还是代码行」；升级条件要事先固定领域集合和验收标准。
- review：复核给的引文也要核——这一轮有两条我没有核到（见修订记录）。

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
- 12-19 · Codex 复核（11 条必须改）+ Claude 终审。采纳 11 条：共识腿判为不成立并全篇撤干净（Karpathy 的反向材料）；跨领域排名和 RLVR 归因降为待检验假说并补三条替代解释；行数按总行/代码行分开；「七个检查器」改为「七次检查调用」；2,008 改为 ERH 加 abc 的联合重放范围；ERH 人工确认的说法放宽；abc 那次比较失败按当前页面改成「全部通过」；信号日改为未定、11-20 与 11-21 分开、日志注明 UTC；主体接错不再推给中文转述、agent 降级标为作者回忆待补；Lean 检查边界按四项条件重写并区分 challenge 与 solution；等待路径固定领域集合、验收标准和 2027-06-18 / 2027-12-18 两个复查点，并补上 AlphaEvolve 这个已有的同向成果。
- **复核意见里我没有核到的两条**（按 skills/review「复核意见本身也要核」）：一是滑铁卢 Rubinstein 的核验页，本轮检索没有取到，所以只写「复核提到有这份记录，我没取到」，没有据此改写结论；二是 Karpathy 的原句，复核给的是 "LLMs and reinforcement learning automate what you can verify."，我核到的报道原句是 "LLMs can easily automate what you can verify."，意思一致、措辞不同，正文按我核到的那句写。另外 abc 那次「比较失败已修复」我也没有核到失败时的页面版本，只核到当前版本全部通过，已在「可能看错的地方」如实写明。
- 12-24 · Claude · 终审（Kimi 深挖第 2 轮，本轮只查「数论之外有没有经第三方重放的前沿成果」）。判定：**部分满足**——假说层维持线索、信号日仍写未定，但理由换掉了。正文改写：原来写「两项成果都在数论」，现改为数论之外已经有三条验收标准都成立的成果（AlphaProof Code 在 Lean 里证 libsignal 编译后 AArch64 二进制的 23 条主定理，约 400 万行、1.5 万行人工审过的规范、零 sorry、三条标准公理，自称首次为广泛部署的密码实现的未修改编译码给出安全证明；DeepMind 与 Google Quantum AI 的 Lean 量子程序把并行搜索、量子算术与三类模拟分别改进 2.57×／290×／12×／8×／2.5×），**缺的是第三方完整重放**，而且这些成果仍然全在 Lean 生态里，反而加强了替代解释 2（Lean 脚手架），「检验器本身」与「Lean 现成脚手架」到现在分不开。独立来源的缺口下新增一张「局部第三方动作」表：Signal 仓库里 Datadog 与 Trail of Bits 的工程师审可信基座并报出真缺陷（`ElfConstantTime` 对调用非固定匿名 mmap 的二进制不可满足，作者从 v0.93.0 起退役该谓词），量子仓库有外部研究者在 bubblewrap 沙箱跑通 Comparator 并做负对照，CompCert4Lean 有 Lean 核心开发者完整构建并扩展——三者都不计为完整重放（第一类审的是基座不是主定理，第二类验的是自己写的新解，第三类已是仓库 Collaborator 且该工作本身是迁移而非新难题）。原理一节新增一条工具纪律：用 Comparator 必须把题面与解答分开导出，否则会出现「文件跟自己比」、任何命题改动都放行（量子仓库 issue #6、#19；Signal 仓库的 run.sh 已避开）。独立性另记：Signal Shot 与 AlphaProof Code 有人员重合（Samuel Schlesinger），不算两家。软件形式化验证、芯片等价性验证、化学模拟三个方向均写「本轮未找到」，不写「没有人做过」；化学那边的「重放」通常指湿实验复现，不是同一套验收。本轮深挖的原件均由执行方打开，我未自开。
