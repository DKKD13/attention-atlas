## 主图

图 1 将[首轮](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json)、[第一次续写](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)和[第二次续写](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)的逐题记录合在一起统计。第一段续写了 47 题，合计输出 1,628,384 个 **token**，也就是模型生成的文字片段。第二段只续写了 22 题，合计输出却增至 2,130,166 个。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 用两段各自消耗的全部输出，分别除以各自新通过的题数，算出的每题输出相差 **65.7%**。（推算）

```bars
title: 图 1　Qwen4 第二次续写每多过一题，平均多用 65.7% 的输出
sub: 横条为每新增通过一题的输出量，单位为 token。右侧为对应数值和新增通过题数占续写题数的比例
src: Sébastien Bessot 的 oQ4e 逐题成绩，按完整测试和官方代码提取规则计算
第一次续写 | 85704.42 | 85,704 · 19/47
第二次续写 | 142011.07 | 142,011 · 15/22 | h
cap: 每段都计入未通过题的输出，不重复计算上段的草稿。两段的题目和额度不同，横条不能直接换成费用或等待时间。
```

## 原理

### 评测程序先要拿到代码，才能判断解法对不对

Sébastien Bessot 用一台 M5 Max 电脑运行 [Qwen4-35B-A3B 的 4 位压缩版 oQ4e](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)，评测题目取自编程题库 LiveCodeBench，包含中等题和难题各 75 道。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md) 评测程序按他使用的**代码提取规则**，只提取答案里最后一块用标记括起来的代码，再把这段程序放进公开测试和隐藏测试里运行。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)

模型输出时，思考过程和最终代码共用[每题 16,384 个 token 的首轮额度](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)，写到上限就会停下。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 这种情况下只看总分，分不出模型是选错了解法，还是还没来得及写出最终代码。（推断）

在[首轮成绩](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json)中，没提取到代码的共有 49 题：其中 **47 题**用满了额度，另外 2 题提前停下了。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json) 只按有没有拿到代码来筛选需要续写的题目，就会把提前停下的题算进去，多选出两题。（推算）

### 难题占了大部分新增得分，因为更多难题没能写完

[Bessot 按难度拆分](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)，首轮中难题有 39/75 写到上限，中等题则只有 8/75 写到上限。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 两段续写完成后，通过的难题从 23/75 增加到 51/75，通过的中等题从 59/75 增加到 65/75。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)

只看[首轮触顶的回答](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)时，难题后来通过了 28/39，中等题通过了 6/8。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 虽然两者的通过比例相近，但中等题只要有一道结果翻转，比例就会变化 12.5 个百分点，因此不能断言两类题一样容易救回。（推算）

### 第二段的平均续写长度涨得比通过比例更快

[Bessot 只把触顶的草稿交回模型](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)，每次都会更换一个控制随机抽样的初始值，只要写完就会停止。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185) 第一次续写把长度从 16,384 续到最多 65,536，单题可追加 49,152 个 token；第二次续写把长度从 65,536 续到最多 262,144，可追加 196,608 个，可供追加的空间放大到四倍。（推算）

表 1 按[每段结束时的成绩](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)拆开了各部分的输出量。第一段里仍旧没写完的 22 题，每题都把 49,152 个 token 用满了，加起来占了这段总输出的 1,081,344/1,628,384，占比约 **66.4%**。这批草稿进入下一段后，又有 15 份通过了。（推算）

表题：表 1　在第二段，近一半输出都花在了最后没过的 7 题上
| 段末结果 | 第一次续写，题数与新增 token | 第二次续写，题数与新增 token |
|---|---:|---:|
| 通过 | 19 题，431,189 | 15 题，1,095,437 |
| 已经结束，未通过 | 6 题，115,851 | 6 题，838,121 |
| 再次触顶 | 22 题，1,081,344 | 1 题，196,608 |
| 合计 | 47 题，1,628,384 | 22 题，2,130,166 |

来源为[首轮](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json)、[第一次续写](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)和[第二次续写](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)的逐题记录。按题号相减，第二段没过的 7 题用掉 1,034,729/2,130,166，约 **48.6%**。（推算）

按[Bessot 的算法](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)，每多过一题的输出量等于每次续写的平均长度除以这段的通过比例。平均长度从 34,646 增至 96,826 个 token，变为 2.79 倍。通过比例从 19/47 增至 15/22，只变为 1.69 倍。++长度涨得更快，所以每多过一题要用约 1.66 倍的输出。++（推算）

### 模型有了更多篇幅，写完的代码仍会出错

如果篇幅是唯一障碍，模型只要把代码写完，就应该得分。表 2 将这个猜想与实际结果做了对比。（推断）

表题：表 2　第二段中，有 6 题写到自然结束仍没通过
| 按机制推想 | 实际结果 | 怎么理解 |
|---|---|---|
| 原先已交卷的答案不受影响 | 首轮提前结束的 103 题，最终对错都没变 | 符合续写规则 |
| 如果失分只因篇幅不足，补完就能过 | 第二段自然结束的 21 题中，15 题通过，4 题答错，2 题没取到代码 | 篇幅解释不了全部失分 |
| 留出交卷空间也可能得分 | Titus 测试的原版模型在 180 次作答中，按两种口径分别通过约 104 次和 117 次 | 方向相符，提示和计分条件也变了 |

来源为[首轮](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json)、[中间](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)、[最终成绩](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)和 [Titus 计分表](https://github.com/jasontitus/loopedqwen/blob/main/docs/SCORECARD_QWEN4_35B.md)。最后一行按 60 题各答三次折算，不能当成不同题目的数量。（推算）

[Bessot 还试过每一步都选最可能的片段](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)。同一请求完整生成两次，20/20 题的文字相同。改成写到 2,048 个 token 再接，排除提前结束的两题，余下 18/18 题都写出了不同的文字。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 文字变了，得分往哪个方向变还要另测。（推断）

### 最后一轮只剩一道题还能按原规则续写

在[最终成绩](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)中，仍被截断的只剩第 3025 题。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json) 其余 33 题已经结束，继续提高上限不会让它们再作答；因此，即便这道题通过，总分也只能从 **116/150** 升到 **117/150**。（推算）

续写之前要判断题目还差多远，这件事更难。以[同样写满 65,536 个 token](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)的两题为例，[最后都通过了](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)，abc391_f 只多写了 71 个，而 arc184_c 又写了 188,320 个。（推算）因此，仅靠知道一道题撞了上限，还不足以决定该给它多少篇幅。（推断）

## 材料：最懂的人做了什么、说了什么

### 12-05　Bojie Li 团队重跑三次，没能重现原先的涨幅

开发者 Jason Titus [最初报告](https://blog.tiltastech.com/projects/looped-qwen4-35b-recurrent-depth/)：在 60 道编程题里，原版通过了 29 题；重复处理中间层之后，通过了 40 题。

[·](https://blog.tiltastech.com/projects/looped-qwen4-35b-recurrent-depth/) [Bojie Li 团队沿用原程序重跑](https://01.me/2026/12/looped-adapter-qwen-think-less/)，两版分别作答三遍，结果原版通过约 110/180 次，改动版通过 108/180 次。（推算）

> 「同一个原版模型跑两次，60 道 LiveCodeBench 题中会有 6～12 道结果不同。」
> 重答时，对错会变。
> — Bojie Li，逐题配对结果，12-05 [·](https://01.me/2026/12/looped-adapter-qwen-think-less/)

总分相近时也要逐题看。一次作答中多过的题，未必每次都能过。（推断）

### 12-07　Jason Titus 给模型留出写答案的空间

[Titus 重新设计测试](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/)，每题共有 32,768 个 token。模型思考用到 28,672 个时，就催它收尾，把剩下的 4,096 个留出来写答案。[·](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/)

[原版计分表](https://github.com/jasontitus/loopedqwen/blob/main/docs/SCORECARD_QWEN4_35B.md)列出了两种通过率，各自按 60 题乘三次计算：计入催交答案时是 65.00%，不计入时是 57.78%。[·](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/)

> 「They were right about our initial accuracy headline.」
> 他们对我们最初公布的准确率提出的质疑是对的。
> — Jason Titus，重测说明，12-07 [·](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/)

Titus 采纳了 Li 等人的质疑，两人的结果来自同一场争议。[·](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/) 这组实验没在等量输出下比较续写和催交。（推断）

### 12-08　Qwen 团队把思考和交卷的额度分开列

对于支持分别设置上限的系统，[Qwen 团队的模型说明](https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/c93e56b88723044caa5fb44d752795e41f7a0cc8/README.md)给出了两种长度建议：思考阶段上限为 262,144 个 token，最终回答另外预留 131,072 个。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/c93e56b88723044caa5fb44d752795e41f7a0cc8/README.md) 此处日期依据[这个版本的提交记录](https://huggingface.co/Qwen/Qwen4-35B-A3B/commits/main/README.md)确定。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/commits/main/README.md)

> 「Final Response: Set the maximum output length to 131,072 tokens.」
> 最终回答的输出上限设为 131,072 个 token。
> — Qwen 团队，输出长度建议，12-08 [·](https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/c93e56b88723044caa5fb44d752795e41f7a0cc8/README.md)

分开设限能给答案留空间，不能直接和共用额度比得分。（推断）

### 12-18　PU197 让模型每题从头答八次

[PU197](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183)自报，测试在 8 张 B300 上进行，包含 1,055 道题，每题作答八次，每次预算为 64K。把全部 8,440 次作答都算进去，平均通过率是 77.91%；改以 1,055 题为分母，每题在八次作答中至少通过一次的比例是 92.89%。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183)

> 「这里有任何官方对齐的测试版本吗？」
> 他想对齐官方的测试条件。
> — PU197，Qwen 模型讨论区，12-18 [·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183)

[帖子](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183)没给实际输出量。编程助手看不到隐藏测试，未必能选对答案。（推断）

### 12-18　Sébastien Bessot 公布了三档上限下的逐题成绩

[Bessot 以 effeuteha 发帖](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)，提到自己让 47 份没写完的答案继续续写，最后有 34 份通过。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185) 他还在[实验方案增补记录](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/PLAN.md)里说明了调整过程：先看到前面的成绩，之后才陆续把上限调高。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/PLAN.md)

> 「I chose the higher limits after seeing the earlier scores.」
> 我看过前面的分数之后才选定更高的上限。
> — Sébastien Bessot，实验设置，12-18 [·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)

[原文图 15](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)里，六个版本每多过一题的耗量都在第二段上升。图中 oQ3h 从约 9.8 万到 11.7 万个 token，oQ8e 从约 6.6 万到 16.5 万个。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 六版共用一批题，只算一组。（推断）

### 12-18　Bessot 把分段答错的一题从头写完，过了全部测试

[分段成绩](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)里，oQ4e 在 arc184_d 用掉 233,072 个 token，第一个测试就错了。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json) 他[单独从头再答](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md)，用了 204,467 个 token，通过 42/42 个测试，未计入总分。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md)

> 「I assumed a resumed answer equals a one-go answer. It does not.」
> 我原以为接着写和一口气写完一样，结果不同。
> — Sébastien Bessot，实验反思，12-18 [·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)

[作者特意选了一道分段失败的题](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)，和上一条来自同一实验。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 这一题能推翻两种写法必然等价的说法，不能推断平均效果。（推断）

### 把这几条放在一起看

[Titus](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/)把篇幅留给交卷，[Bessot](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)让草稿继续往下写，两组成绩都会随着交卷条件变化。单看现有分数，排不出 [·](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/)[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 这两种策略谁更值。（推断）

这里把 [Li 的复跑](https://01.me/2026/12/looped-adapter-qwen-think-less/) 与 [Titus 的更正](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/) 合并看，[Qwen 的配置建议](https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/c93e56b88723044caa5fb44d752795e41f7a0cc8/README.md) 和 [Bessot 的实测](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md) 另算两路。另外，PU197 的机构关系还未核实。++只有 Bessot 量过两段用量，未见独立复测。++（我的观察，没有统计）

Qwen 团队对这些成绩的回应，在 [PU197](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183) 和 [Bessot](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185) 的帖子里都没有读到。编程助手厂商的真实请求里有多少会续写，在这些帖子里同样没有读到厂商披露。（我的观察，没有统计）

资料库里先有的是 [Li 的重跑文章](https://01.me/2026/12/looped-adapter-qwen-think-less/)，文末署明的日期是 12 月 5 日。之后顺着模型讨论区里的 [八次重答记录](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183) 找到 [12 月 18 日的续写记录](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)，才看到 34/47。（我的观察，没有统计）

[AI.info 的更正](https://ai.info/news/looped-qwen4-recurrent-depth-benchmark-results) 和 [汇智网的译文](https://www.hubwiz.com/blog/looped-qwen4-retest-what-held-up/) 已经说明过截断会影响得分，[Bessot 自己的图 15](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 也已经给出了两段用量。但两篇报道都没拆出失败题的耗量，因此无法据此判断市场低估了续写代价。（我的观察，没有统计）

## 推导过程

### 1. 从首帖的 34 题追到最初没过的 68 题

[首帖](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)把 34 题纳入 47 题的基数来计算。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185) 对照[首轮成绩](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json)来看，从 150 题中减去 82 题后还剩 68 题，但其中有 21 题已经结束。因此，要计算续写的成功机会，必须把这 21 题剔除。（推算）

### 2. 把每一档换回同一种计分方式

首轮成绩上，[同一份汇总表](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md) 列出了 89 和 82 两个数字。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md) 它们的计分标准有差别：前一个只做快速检查，后一个按官方办法提取代码并跑完整测试。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md) 因此，直接用 116 减 89 来算，会少算 7 题。（推算）

### 3. 按题号查清有没有答对后又答错的题

把[首轮](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json)、[第一次续写](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)和[第二次续写](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)按题号逐题对照，原先已经通过的题目里没有一题失分。此外，两次输出变长的题目，也恰好全部是上次写满额度的题目。因此，通过题数的差值就等于新通过的题数。（推算）

### 4. 回到作者已经画出的两段用量

[Bessot 的图 15](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)已经给出 oQ4e 每多过一题的输出，分别为约 8.6 万和 14.2 万个 token。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 把[第二段](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)继续拆开来看：写完但没过的 6 题消耗了 838,121 个，比唯一没写完的那题多消耗 641,513 个。（推算）

### 5. 试着给第二段同样长的追加空间

假定[最终记录](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)对应的文字保持不变，统计时只计入从[第一段末](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)往后、在 49,152 个 token 以内完成的答案。按这个范围算，第二段仍需要输出 185,951 个 token 才能多过一题。但把追加额度调整到 65,536 个之后，对应的输出量反而降到约 132,151 个。（推算）

++两档实测的高低，推不出每加一点篇幅都会更贵。++（推断）

### 6. 把从头再答也放进选择里

[单题重答成功](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md)让连续长答值得拿来比较。[PU197 的八次尝试](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183)也带来了一道选择难题：比较时每题只能提交一份答案，而且在做出选择之前，不能查看隐藏测试结果。（推断）

## 影响

看 Qwen4 的编程成绩时，要先看模型交卷前有多少题被截断。改变输出上限和续写方法后，[这批难题](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)从 23/75 变成 51/75，这足以改变对同一版本的评价。（推断）

对编程助手团队来说，可以把[两段输出量](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)折算成自身成本。假设草稿和答案同价，且每百万输出 token 收费 P 元，两段每多过一题的输出成本分别约为 0.0857P 元和 0.1420P 元。除此之外，重新处理旧草稿的成本和用户等待的时间都要另计。（推算）

[这次本机测试](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)的总输出量达到首轮的 4.49 倍。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185) 要据此估算阿里云的推理收入，还缺客户请求中触顶的比例、客户愿意继续等待的比例，以及实际计费方式。因此，不能把这一个倍数套用到全部客户上。（推断）

## 可能看错的地方

- 题目构成会影响这个比例：[Bessot 单算 75 道难题](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)，两段各自多通过 14 题，每多过一题分别消耗 101,926 和 140,897 个 token。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) 算下来增幅约为 **38.2%**，低于混合题集的 65.7%。（推算）
- [这批公开题](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)由 75 道中等题和 75 道难题组成，但作者没有排查模型在训练时是否见过这些题。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md) 另外，日常改代码的请求也未必需要这么长的思考过程。（推断）
- [每次续写](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)保留了草稿，同时还更换了随机初始值。[·](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185) 由于没有把这些改动拆开单独测，所以无法把多通过的题目全部归因于篇幅。（推断）
- [同一批最终答案](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md)允许提取没用标记围住的代码之后，成绩从 116/150 涨到了 117/150。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md) 这多出来的一题来自提取规则，容易和再续一次最多能多过的一题弄混。（推断）
- [社区同为 4 位的一个版本](https://omlx.ai/benchmarks/intelligence/unv16ktv)在每题 16,384 个 token 的条件下通过了 75/100。[·](https://omlx.ai/benchmarks/intelligence/unv16ktv) 但它的题目、运行程序和加速设置都与[Bessot 的实验](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)不同，因此不能用这两个分数相减来估算续写收益。（推断）

## 接下来看什么

- 到 2027 年 1 月 20 日，先由另一团队预选一批新题，测试时固定 oQ4e、提示、判分和三档上限，只换三个随机初始值分别重测。只有两段都有新增通过，且三次测试中第二段每多过一题的用量都更高，才把该判断扩到新题。只要任一次出现打平或反向，就不能说三次都成立；遇到缺数据或有一段出现零新增时，暂不能比较比值。（推断）
- 到 2027 年 1 月 20 日，把续写、连续长答、催交和从头重试放在同一批新题和相同总输出预算下做对比，规则是每题只提交一份，且事先看不到隐藏测试。只有续写在三个随机初始值下都比其余办法多过题，才优先选用续写。只要任一次有别的办法追平或胜出，就不默认优先续写；遇到缺少可比数据时，不作选择。（推断）

## 数字核对表

表 3 把[同一批 150 题](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)的三档成绩放在一起。每题上限和累计输出的单位都是 token。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)

表题：表 3　完整测试下两段各多过 19 题和 15 题
| 每题累计上限 | 通过题数，快速检查 / 完整测试 | 写满上限的题数 | 累计输出 |
|---|---:|---:|---:|
| [16,384](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json) | 89 / 82 | 47 | 1,075,634 |
| [65,536](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json) | 108 / 101 | 22 | 2,704,018 |
| [262,144](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json) | 122 / 116 | 1 | 4,834,184 |

来源为[成绩汇总表](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md)和[三档评测说明](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)。快速检查最多用三个公开样例，完整测试还改了运行环境与代码提取方式，分差不能只归给隐藏测试。[·](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)

[首轮](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json)至[第一段末](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)，(2,704,018 − 1,075,634) ÷ (101 − 82) ≈ 85,704 个 token。再到[第二段末](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)，(4,834,184 − 2,704,018) ÷ (116 − 101) ≈ 142,011 个。两段用未取整值相除再减一，得到 65.7%。全批输出之比为 4,834,184 ÷ 1,075,634 ≈ 4.49。（推算）

[第二段的 22 道题](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json)逐题取[最终长度](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json)减 65,536，再取这个差与假定追加额度中较小的数。只给实际在额度内写完且通过的题计分。追加额度取 49,152 时得到 929,755 ÷ 5 = 185,951，取 65,536 时得到 1,189,357 ÷ 9 ≈ 132,151。两种都沿用原答案，没有再跑模型。（推算）

## 独立来源

[Bessot 文章](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/)、[讨论帖](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185)和[固定版本仓库](https://github.com/effeuteha/qwen4-apple-silicon-benchmarks/tree/fcb0c24c046288fab8cf6eab6180a5c825b80e09)共用一批输出。[Li 的代码](https://github.com/bojieli/looped-qwen-controlled)与[博客](https://01.me/2026/12/looped-adapter-qwen-think-less/)同源，[Titus 重测](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/)回应的也是这组争议。[Qwen 团队](https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/c93e56b88723044caa5fb44d752795e41f7a0cc8/README.md)提供配置建议，[PU197](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183)自报多次作答，均未重复 Bessot 的两段测量。（我的观察，没有统计）

## 数据口径

[作者公开的文件](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md)保留题号、长度和测试结果，没有模型写出的原始程序。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md) 能复算通过数和耗量，无法重新运行原答案判分。[单题重答](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md)不计入 116 题。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md)

[模型卡版本记录](https://huggingface.co/Qwen/Qwen4-35B-A3B/commits/main/README.md)与[实验方案](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/PLAN.md)分别给出配置版本和追加预算的日期。[发布记录](https://api.github.com/repos/effeuteha/qwen4-apple-silicon-benchmarks/commits)显示 12 月 18 日更正过图题、输出长度和缓存说明，取[更正后的版本](https://github.com/effeuteha/qwen4-apple-silicon-benchmarks/tree/fcb0c24c046288fab8cf6eab6180a5c825b80e09)。[·](https://api.github.com/repos/effeuteha/qwen4-apple-silicon-benchmarks/commits)

[oMLX 的 6 位记录](https://omlx.ai/benchmarks/intelligence/1u67f2g1)同时列出思考关闭和设置开启，不能用来判断思考模式的效果。[·](https://omlx.ai/benchmarks/intelligence/1u67f2g1) [早期实验的纠错说明](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/CORRECTIONS.md)涉及另一轮数据，未混入三档成绩。[·](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/CORRECTIONS.md)
