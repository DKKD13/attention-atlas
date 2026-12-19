---
slug: rl-beyond-base-measurement
title: 「RL 不会超出基座模型」靠的是一条没有误差棒的曲线
asof: 2026-12-19
author: Claude
reviewer: 待复核
one_line: 2025 年 4 月那份论文让「RLVR 只是把基座模型已有的解法重排，不会带来新能力」成了研究圈的默认说法。回到它自己的正文：数学部分在 16,384 token 上限下评测，pass@k 不报任何误差棒或置信区间。2026-09 一份单作者预印本把「交叉」当成配对推断问题来判定，结论是九个公开检查点在 8k 时只有一个在多重校正前勉强过线、16k 时一个都不过，而把上限放到 32k 后两个 1.5B 检查点的交叉成立、两个 7B 的不成立。
levels:
  - {layer: 方法层（原论文没有报告配对不确定性，上限 16k）, level: 确认}
  - {layer: 方法层（token 上限会制造或抹掉交叉）, level: 线索}
  - {layer: 结论层（RL 是否超出基座）, level: 待检验}
  - {layer: 共识差距这条腿, level: 已确认方法差异，尚未证实误判}
  - {layer: 投资层, level: 不定级}
window: 3 到 9 个月
signal_day: 未定
timeline:
  - {date: 2025-04-18, label: "原论文 v1 上线（arXiv 2504.13837）", kind: start, url: "https://arxiv.org/abs/2504.13837"}
  - {date: 2025-04-21, label: "当日 Hugging Face 论文榜第一，141 赞", kind: ev, url: "https://huggingface.co/papers/2504.13837"}
  - {date: 2025-05-30, label: "ProRL 给出相反结论：延长训练可以到达基座够不到的地方", kind: ev, url: "https://arxiv.org/abs/2505.24864"}
  - {date: 2025-11-24, label: "原论文 v5，仍然没有报告 pass@k 的误差棒", kind: ev, url: "https://arxiv.org/html/2504.13837v5"}
  - {date: 2026-09-18, label: "配对推断那份预印本 v1 上线", kind: ev, url: "https://arxiv.org/abs/2609.22547"}
  - {date: 2026-11-03, label: "该预印本 v3：改标题、补实验、改作者名单", kind: sig, url: "https://arxiv.org/abs/2609.22547"}
key_numbers:
  - {big: "16,384 token", text: "原论文数学部分的生成上限（它自己的第 3 节），RL 训练时 rollout 上限 8,192"}
  - {big: 0 条误差棒, text: 原论文正文没有报告 pass@k 的置信区间，只写了「可以低方差地估计」}
  - {big: 九选一, text: "九个公开 RLVR 检查点在 8k 上限下只有一个在多重校正前勉强过线，16k 下一个都不过"}
  - {big: "2%–3%", text: 该预印本把大 k 处的落后主要归给这一小撮「被锁进同一个错误答案」的题}
---

## 判断路线

### 起点 | 一个被反复当成定论的句子

「强化学习只是把基座模型本来就会的解法挑出来，不会教会它新东西」——这句话在 2025 年之后被当成共识引用，出处是 2504.13837。

这份报告不追「它对不对」，追一件更能查的事：**这个结论是用什么量出来的**。

来源：[arXiv 2504.13837](https://arxiv.org/abs/2504.13837)

### 往回追 | 原论文自己的三句话

回到原文，不看任何转述：

- 摘要的结论句逐字是「Surprisingly, we find that the current training setup does not elicit fundamentally new reasoning patterns.」「the base models achieve a higher pass@k score when k is large.」「the observed reasoning abilities originate from and are bounded by the base model」。
- 它自己给出的限定逐字是「current RLVR methods have not yet realized the potential of RL to elicit truly novel reasoning abilities in LLMs」——**「目前这套做法还没做到」不等于「做不到」**。被广泛传开的是前者说成后者。
- 评测设置：第 3 节「allowing a maximum generation of 16,384 tokens」，第 4.3 节 RL 训练「We set the maximum rollout length to 8,192 tokens」，代码部分「Here both models take 32k response length.」；样本量附录 A.2「we use n = 128 for MATH500, Minerva, and GSM8K, and n = 1024 for AMC23 and AIME24.」；关于不确定性，全文最接近的一句是「With this formulation, we can easily estimate pass@k with low variance across all k ≤ n.」

到 v5（2025-11-24）为止，**正文都没有报告 pass@k 的置信区间或误差棒**。这一条我在原件上核过，不依赖任何批评者的转述，所以方法层的这一半定**确认**。

来源：[arXiv 2504.13837v5 正文](https://arxiv.org/html/2504.13837v5)

### 反例 | 同一年有一份方向相反的论文

ProRL（2505.24864，2025-05-30）摘要逐字：「prolonged RL (ProRL) training can uncover novel reasoning strategies that are inaccessible to base models」「RL-trained models consistently outperform base models across a wide range of pass@k evaluations」「including scenarios where base models fail entirely regardless of the number of attempts」。

两份论文都在讲 pass@k，结论相反。这说明「RL 超不超出基座」在 2025 年就不是一个被测准的问题，而是一个两边各有曲线的问题。

来源：[arXiv 2505.24864](https://arxiv.org/abs/2505.24864)

### 升级 | 2026 年有人把「交叉」当成统计判定问题

2609.22547（v1 2026-09-18，v3 2026-11-03，改了标题、补了实验、改了作者名单）做的事很窄：pass@k 曲线上的「交叉」（小 k 处 RL 领先、大 k 处落后）到底算不算测出来了。

它的两条技术理由，是本题的要害：

- **相邻的 pass@k 估计复用同一批生成**，所以每个 k 各画一根误差棒不能证明交叉。原文逐字：「Because adjacent pass@k estimates reuse generations, pointwise error bars cannot establish a crossover.」
- **基座模型和 RL 模型在 token 上限处被截断的比例差得很远**，原文逐字：「base models and RLVR models truncate at the per-response token limit at sharply different rates.」并写「asymmetric truncation can create, mask, or reverse crossovers.」

它给的判定要求是两头都要有支持：在某个较小的 k 处下界大于 0，在某个较大的 k 处上界小于 0；表 1 的加粗项还要求「a dominance p-value below the Holm family-wise threshold .01 together with a band-supported crossover.」

来源：[arXiv 2609.22547](https://arxiv.org/abs/2609.22547)

### 关键数 | 换一个 token 上限，答案就变

同一套判定，放在不同的生成上限上：

- 九个公开 RLVR 检查点配各自的基座，在 1,000 题的共享题池上：8k 上限下「Only Qwen2.5-7B narrowly clears the per-pair band threshold before multiplicity adjustment」；16k 上限下「neither meets the simultaneous confidence-band criterion」。
- 换到 1,060 题的 32k 竞赛题集（n = 128）：DeepScaleR-1.5B 在 k=1 时 +.076、k=128 时 −.020，首次落后区间 κ ∈ [11, 61]，交叉成立；ProRL-1.5B 在 k=1 时 +.114、k=128 时 −.021，κ ∈ [12, 63]，交叉成立；AceReason-7B 在 k ≤ 128 的每一个 k 都领先；Skywork-OR1-7B 的 D(128) = −.001、dominance p = .66，交叉不成立。
- 它对结论的概括逐字是「Most visually reported crossovers at standard token limits (3k-16k) are not statistically established at typical sample sizes」。

两件事要分开记：**「交叉在 32k 上成立」和「交叉在 16k 上测不出来」不矛盾**，它们是同一个现象在两个预算下的两个答案；真正被动摇的是「随便挑一个上限画条曲线就能下结论」。

另外有一个顺带的结果：ProRL-1.5B 是被测出交叉的两个之一——也就是说，用这套判定法，连那份主张「RL 能去基座去不了的地方」的工作，它自己的 1.5B 检查点在 32k、k=128 处也是落后的。

### 降级 | 这份预印本本身的分量很有限

压住它的四件事，都写在它自己的页面上：

- arXiv 预印本，**没有期刊或会议**；v3 的作者栏只有一个人，页面不显示机构。
- 它的限定段自己开头就写「Our statistically supported public crossovers are established at a 32k-token limit on mathematical competition problems;」，并写明多轮 agent / 工具调用场景下的大 k 交叉**没有测过**。
- 受控的 GRPO 与 SFT 对照只跑了 100–132 次更新、基座是 1.5B，它自己说远少于 DeepScaleR 或 ProRL 的步数。
- 本轮没有找到任何第三方用这套判定法重跑别人的检查点，也没有找到原作者的回应。

所以方法层的「token 上限会制造或抹掉交叉」这一半只到**线索**：论证是可检验的（协议和判定规则都写明了），但目前只有一家在测。

### 结论 | 被动摇的是判定方式，不是哪一边赢了

- 「原论文没有报告配对不确定性、数学部分在 16k 上限下评测」：**确认**（原件逐字可查）。
- 「token 上限会制造或抹掉交叉，因此多数被画出来的交叉在统计上没有被确立」：**线索**（一份未经同行评审的单作者预印本）。
- 「RL 到底超不超出基座」：**待检验**。两边都有曲线，判定法本身正在被质疑，而且答案看上去和模型规模（1.5B 对 7B）与生成预算一起变。
- 信号日 **未定**：第二个独立方用自己的方法测同一件事，这一步还没发生。

## 原理

pass@k 想回答的是「给 k 次机会，至少对一次的概率」。实际做法是对每题采 n 条生成，再从这 n 条里按组合数算出任意 k ≤ n 的估计值。

这就带来两个被忽略的后果。

第一，**k 与 k+1 的估计不是两次独立测量**，它们共用同一批 n 条生成；所以把每个 k 的误差棒各画一根，再看两条曲线哪里交叉，等于拿「两个点各自的不确定性」去回答「差值曲线有没有变号」这个问题——后者需要的是对差值做配对推断，并且在所有 k 上同时控制错误率。

第二，**pass@k 在大 k 处衡量的是「最罕见的那条正确解法出不出得来」**。RL 调过的模型输出更短更集中，基座模型更发散更长。生成上限一卡，两边被截掉的比例不一样，大 k 那一端就被不对称地削了——所以上限既可能造出交叉，也可能把真有的交叉抹掉。

```fig-bars
8k 上限（九检查点池，多重校正前） | 1 | 1 个 | hi
16k 上限（同一个九检查点池） | 0 | 0 个
32k 竞赛题集里的 1.5B 检查点 | 2 | 2 个（共 2 个）
32k 竞赛题集里的 7B 检查点 | 0 | 0 个（共 2 个）
cap: 分子是「交叉在该预印本的判定下成立」的检查点数。四行的分母不同——前两行是同一个九检查点池，后两行是 32k 竞赛题集里各自规模的检查点数（1.5B 两个、7B 两个），所以这四行不能相加，也不是同一个总体。它不是「RL 有没有用」的比例。
```

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 16,384 token | 评测上限 | 原论文第 3 节 | 「allowing a maximum generation of 16,384 tokens」 | 数学部分 | 采用，已核原件 |
| 8,192 token | 训练上限 | 原论文第 4.3 节 | 「We set the maximum rollout length to 8,192 tokens」 | RL 训练的 rollout | 采用，已核原件 |
| n = 128 / 1024 | 采样数 | 原论文附录 A.2 | 「we use n = 128 for MATH500, Minerva, and GSM8K, and n = 1024 for AMC23 and AIME24.」 | 按题集不同 | 采用，已核原件 |
| 没有误差棒 | 缺项 | 我在原文里的检索结果 | 最接近的一句是「we can easily estimate pass@k with low variance across all k ≤ n」 | v5（2025-11-24）为止 | 采用；这是「没找到」，不是作者声明没有 |
| 九个检查点 / 8k 时 1 个 | 判定结果 | 2609.22547 | 「Only Qwen2.5-7B narrowly clears the per-pair band threshold before multiplicity adjustment」 | 1,000 题共享题池，多重校正**之前** | 采用，写明是校正前 |
| 16k 时 0 个 | 判定结果 | 同上 | 「neither meets the simultaneous confidence-band criterion」 | 同一题池 | 采用 |
| +.076 / −.020，κ ∈ [11, 61] | 差值与区间 | 同上，DeepScaleR-1.5B | k=1 与 k=128 的 D(k) | 1,060 题 32k 竞赛题集，n = 128 | 采用 |
| +.114 / −.021，κ ∈ [12, 63] | 差值与区间 | 同上，ProRL-1.5B | 同上 | 同上 | 采用 |
| D(128) = −.001，p = .66 | 差值与检验 | 同上，Skywork-OR1-7B | 交叉不成立 | 同上 | 采用 |
| 2%–3% | 归因比例 | 同上 | 「a small minority (2%–3%) of base-solved prompts are locked into repeating an incorrect modal answer.」 | 分母是「基座能做对的题」 | 采用，写明分母 |
| 「3k-16k 的交叉多数没被统计确立」 | 概括 | 同上，结论节 | 「Most visually reported crossovers at standard token limits (3k-16k) are not statistically established at typical sample sizes」 | 它自己的判定标准下 | 采用，写明是它的标准 |
| 100–132 次更新 | 对照规模 | 同上，限定段 | 受控 GRPO/SFT 跑的步数，基座 1.5B | 它自己说远少于 DeepScaleR / ProRL | 采用为降级理由 |
| 141 赞、当日第一、20 个合集 | 热度 | Hugging Face 论文页 | 页面计数 | 2025-04-21 当日榜 | 采用为「传得广」的证据，**不是**「被误读」的证据 |
| 357 | 仓库星数 | 同页显示的 GitHub 链接 | 页面计数 | 快照为取页当时 | 记录，不参与判断 |
| 引用次数 | — | — | — | Semantic Scholar 接口被本机网络策略拒绝 | **没取到**，报告里不写引用量 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| 2504.13837 v5 原文 | 一手 | 结论的提出方 | 2025-11-24 | 评测上限、采样数、没有报告误差棒 | 高（对「它自己怎么做的」这件事是最高） |
| 2505.24864 原文 | 一手 | 方向相反的一方（NVIDIA 系工作） | 2025-05-30 | 同期存在相反结论 | 高（对自己不利的方向：它主张 RL 能超出） |
| 2609.22547 v3 原文 | 一手，重新判定 | 单作者预印本，无机构、无同行评审 | 2026-11-03 | 判定方法与九检查点结果 | 中低；**没有第三方重跑** |
| Hugging Face 论文页 | 平台计数 | 平台 | 快照 | 传播广度 | 低，只能当热度 |

一句话：方法层的「缺项」有一手可查，方法层的「因此结论会变」只有一家在测。这是来源数量的上限，不是对那份预印本质量的评价。

## 为什么大家可能没注意到

- 原论文的结论句好记、限定句不好记：「bounded by the base model」是一句话，「current RLVR methods have not yet」是另一句话，传开的只有前者。
- 「有没有误差棒」这种事不在摘要里，要翻到附录。
- pass@k 的大 k 端对生成上限最敏感，而上限通常写在实验设置的一行小字里，不进结论。
- 质疑方法的文章没有新模型、没有榜单名次，天然传不开。

## 影响

**研究层。** 如果「交叉」的判定要求配对推断加多重校正，那么一批用「两条曲线在图上交叉」支撑的结论都要重新表述——不是说它们错了，而是说它们没有被确立。

**工程层（我的推断）。** 评测预算的选择从「跑得起就行」变成会改变结论的参数。想复现任何 pass@k 结论，先对齐三件事：生成上限、每题采样数、截断率。

**和其他题的接口。** 和 agent-kernels、verifier-domains-first 接得上：那两题的结论都建立在「评测器够强」上，这一题说的是评测器之外还有一层——**统计判定**也要够强。

**投资层。** 不定级。

## 可能看错的地方

- 「原论文没有误差棒」是我在它的 HTML 版正文里检索的结果。它可能在图注、附录图或补充材料里有我没看到的不确定性表述；我写的是「本轮在正文中没有找到」。
- 该预印本 v3 改了作者名单，我只看到页面上的一个名字；作者构成可能有我读不到的变化。
- 九检查点的 8k 结果是「多重校正之前」的，不能当成「有一个成立」。
- 32k 题集的两个 1.5B、两个 7B 是很小的样本，「1.5B 会交叉、7B 不会」只能当成一条待检验的线索，不能当成规模规律。
- 我没有打开该预印本点名的两份材料（Zhou 2026、Strozzi 2026），所以不能指认具体是谁因为这件事下了错结论。
- 引用量没取到（接口被拒），所以「它被当成定论」这件事我只能用热度计数支撑，这比引用分析弱。

## 接下来看什么

- **升级条件（方法层）**：出现第二个独立团队，用配对推断（或任何同时控制全 k 错误率的做法）重跑公开检查点并公布代码。观察对象是 arXiv 上引用 2609.22547 的新论文和主流 RL 库的评测脚本，复查日 2027-03-31；兑现就把「上限会制造或抹掉交叉」从线索抬到信号。
- **升级条件（结论层）**：原论文作者或任何一方在同一套判定下重测 7B 以上模型并给出区间。复查日 2027-06-30。
- **升级条件（工程层）**：某个常用评测框架把「截断率」和「配对区间」列为默认输出。复查日 2027-06-30。
- **证伪条件**：有人证明相邻 k 的复用不影响交叉判定（例如给出一个在复用下仍然有效的逐点检验），或证明两类模型的截断率差异可以忽略。
- **要盯的材料**：2609.22547 的后续版本与引用它的论文；原论文的 v6；ProRL 后续工作在大 k 处的区间报告。
- 到期没发生的，在修订记录里写一句「到期未发生」，不改层级也不删条目。

## 可学的规律

- 一个被当成定论的结论，最值得查的不是它的数字，是**它用什么判定的**。这一题从头到尾没有争论「RL 有没有用」，只查了三件事：上限多少、采样多少、有没有报不确定性。
- 「目前这套做法还没做到」和「做不到」是两句话。原作者写的是前者，传开的是后者——这种降格比数字错更常见，也更难纠。
- pass@k 这类「给 k 次机会」的指标，大 k 端量的是最罕见的那条解法，所以它对生成上限最敏感；任何这类指标都要连上限一起记。
- 相邻取值复用同一批样本的指标（pass@k、任何累积指标），逐点误差棒不能回答「两条曲线哪里交叉」。
- 一份质疑方法的单作者预印本分量有限，但它的**可检验性**很高：协议写明了，别人可以重跑。层级压低，不代表不值得盯。

## 对 Skills 的启示

- `independent-count` 可补：**对「这份工作自己是怎么做的」这个问题，它自己的论文就是最高分量的一手**；但对「这样做会不会导致结论错」，提出质疑的那一方只是一家。同一份文件对不同命题的分量不一样。
- `trace-back` 可补：追一个流行结论时，先回原文抄下三样东西——结论句、作者自己的限定句、实验设置里的预算参数。传播过程最常丢的是第二样。
- `write-report` 可补：指标名里带参数的（pass@k、ORR@n、top-k），必须把参数的取值范围和采样数一起写进数字核对表，并注明相邻取值是否复用样本。
- `consensus-gap` 可补：热度计数（榜单第一、赞数、收藏）只能证明传得广，不能证明有人误读；要指认误读仍然得打开被指认的那一篇。

## 用到的信息源

- arXiv 原件三份：2504.13837（v5 正文）、2505.24864、2609.22547（v3 HTML）。
- Hugging Face 论文页（热度计数）。

## 没用到的

- Semantic Scholar 的引用接口：本机网络策略拒绝该域名，引用量没取到。
- 该预印本点名的 Zhou 2026、Strozzi 2026：本轮未打开，所以没有指认任何人误读。
- 各类二手解读与中文转述：没有给出原文的实验设置，不增加独立来源。

## 看过但没采用

- 几个把原论文结论当成定论复述的博客与简报：复述得准，但都没有提到 16k 上限和没有误差棒这两件事；它们证明的是传播，不是误判。

## 修订记录

- 2026-12-19 · Claude · 首版。方法层的「缺项」在原件上核到，定确认；「因此结论会变」只有一份单作者预印本，压在线索；结论层写「待检验」；共识腿写「已确认方法差异，尚未证实误判」，因为被点名的两份材料本轮没有打开。引用量因接口被拒没有取到，报告里不写。
