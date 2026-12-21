## 主图

图 1 沿用 [Woliński 的规则](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)：工单在三问中只要有一问低于 90%，就转给大模型处理。把 [BF16 原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)换成 [NVFP4 压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)后，原本由本地处理的工单有 **51 单**转给了大模型，原本由大模型处理的工单有 **35 单**转回了本地。

这两边相抵，转交大模型的工单量从每千单 160 单升到 176 单；但把这两边加起来看，换了处理方的工单有 86 单，其中 77 单的三个答案都没变。（推算）[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)

```bars
title: 图 1　换版后有 86 单改道，转交总量只多了 16 单
sub: 横条和右侧数字均为工单数，分母为同一批 1,000 张合成工单
src: Michał Woliński，DGX Spark 实验，两版默认读法、逐单运行的原始输出，按工单号配对计算
答案相同，改为转出 | 42 | 42 单 | h
答案相同，改为留下 | 35 | 35 单 | h
答案改变，改为转出 | 9 | 9 单
cap: 橙色两行合计 77 单。答案改变又转回本地的有 0 单。按 90% 门槛模拟转给大模型，未记录人工接单。其余 914 单去向不变。
```

## 原理

### 模型替每一问选答案，客服程序决定整单交给谁

一位顾客用德语写信，说包裹显示已送达，自己却没收到。[模拟来信](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl)转入[分类程序](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_run.py)后，英伟达的 Nemotron 3.5 Decision 8B 要针对类别、优先级和语言回答三问。[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)的答案完全相同，都选了配送、普通、德语。

[英伟达的模型说明](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/23d5cfcfa6df559b92b1d4be81c7d980055f829e/README.md)把选答案和执行动作分开处理。面对每一问的几个备选答案，模型会把总共一分分配给各个选项，得分最多的选项成为首选。[·](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/23d5cfcfa6df559b92b1d4be81c7d980055f829e/README.md) 从[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)的逐单记录来看，每问的**信心分**就是这一问里最高的选项概率。接着，[统计程序](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_report.py)会从三个最高分里挑出最低分，只有这个最低分达到门槛，才把整单交给本地模型处理。

这道门槛由程序定在九成，但仅靠这个分数，算不出问题解决率。（推断）

### 首选要过九成线，得分至少是其余选项合计的九倍

用 p 表示第一名分到的份额，其余选项合计就是 1 − p。要想跨过 90% 的线，p 除以 1 − p 至少要等于 9。这样算下来，普通优先级哪怕只分到七成，也足以压过紧急和不急而胜出，只是距离免转交还差两成。（推算）

为了分别展示工单转出和转回的情况，表 1 挑选了[一封查包裹的德语来信和一封问门店的波兰语来信](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl)。这两单的类别和语言在[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)都已过线，因此它们的去向只取决于优先级。

表题：表 1　两个版本都选了普通优先级，结果包裹单被转出，门店单留了下来
| 工单 | 原版普通得分 | 压缩版普通得分 | 按九成线处理 |
|---|---:|---:|---|
| 包裹没收到 | 93.12% | 72.97% | 本地转大模型 |
| 克拉科夫有门店吗 | 81.65% | 93.11% | 大模型转本地 |

表中为普通选项占本问总分的比例，按[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)的未取整数值判定。包裹单上，普通与其余两项合计的比值从 13.54 比 1 降到 2.70 比 1。只看第一名，两次都看不到这段变化。（推算）

### 压缩版改变了数值精度，同一版也会随运行条件改变分数

模型靠大量数值保存学到的关系，这些数值就是**权重**。在[实验固定的两版模型](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/README.md)中，原版用 16 位记录权重，压缩版则混合使用两种精度：按[官方配置](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4/raw/ef1a265d1bb1cf78685ef48cf249a9e3e0b28535/config.json)逐项统计，在 238 个矩阵里，139 个用 4 位，99 个用 8 位。[·](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4/raw/ef1a265d1bb1cf78685ef48cf249a9e3e0b28535/config.json)

表示权重的位数变少后，模型能区分的数值跟着减少。因为不同选项调用的数值组合不同，经过舍入，排在第一名的优势会扩大，也会缩小。（推断）

哪怕权重保持不动，程序将哪些请求合在一起计算，也值得单独测试。对比[同一压缩版逐单处理](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)和[同时处理 32 单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.jsonl)时，一封[要求改邮箱的英文来信](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl)两次都被划入技术问题，得分却从 53.07% 提高到 95.19%，结果第二次留在本地。[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.jsonl) 出题人给它定的类别是其他，原作者也认同两种归类都有道理。[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl)[作者讨论](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)

压缩版从[逐单处理](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)换成[同时处理 32 单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.jsonl)后，有**75/1,000 单**答案相同却改道，其中 40 单与[换版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)的 77 单重合。因为这两个比较共用一次运行，所以不能用 77 减去 75 来估算压缩的单独作用。（推断）

### 另一问始终低于门槛时，单问跨线也不改变去向

在[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)答案相同的 962 单中，有 87 单至少有一问的得分跨过了门槛线。以一封[英语来信](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl)为例，它的类别得分从 94.92% 降到 88.67%，但优先级得分从 73.01% 降到 67.81%，两次结果都需要转交。[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl) 这类在两边都过不了整单门槛的共有 10 单，减去之后，剩下的 87 − 10 = 77 单才换了处理方。（推算）

逐单查看[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)中需要转出的那一侧，这 77 单里有 58 单的最低分都落在优先级上，而且全都选了“普通”。[原题把普通写成其余情况](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_run.py)，改写后的要求是顾客没提截止日期，也没说不着急。如果“普通”的边界模糊会放大分数波动，那么把边界写清楚之后，因为优先级而改道的工单就应该先减少。表 2 用另一种改写方式作为对照。（推断）

表题：表 2　两次改写之后，被改过的那一问都不再是答案相同却改道时的最低分
| 按原理应该看到什么 | 实际数据，单位为单 | 对上了吗 |
|---|---|---|
| 保持版本与运行条件，改道应少 | 逐单重跑，[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)对[第二遍](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1-repeat.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)对[第二遍](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1-repeat.jsonl)各 0/1,000 改道 | 对，压缩版仍有 2 单改答案 |
| 只改普通的说明，优先级影响应缩小 | [原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c32.jsonl)与[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.jsonl)同答改道 72 单，48 单卡在优先级。改写后[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-wording-neutral-priority-c32.jsonl)与[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-wording-neutral-priority-c32.jsonl)同答改道 31 单，其中优先级 0 单 | 对，类别仍占 28 单 |
| 只改其他类别的说明，优先级仍会影响去向 | [原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-wording-neutral-category-c32.jsonl)与[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-wording-neutral-category-c32.jsonl)同答改道 58 单，56 单卡在优先级，类别 0 单 | 对，另 2 单卡在语言 |

按[默认脚本](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/run_ckpt.sh)和[改写脚本](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/run_wording.sh)复算。每次都用同一千单和九成线，后两行固定同时处理 32 单，按转出一侧的最低分归类。改写也会改变每问的输入，不能把差额全归给词义。（推断）

### 人工能省多少时间，取决于转出和转回的工单各要花多久

逐单对比[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)与[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)的顺序运行记录，结果是新增转出 51 单，同时少转 35 单。假设转出的工单全部改由人接手，且每单都花 5 分钟，人工总共会多用 80 分钟。若新增转出的每单只花 3 分钟，少转省下的每单原本要花 5 分钟，按 51 × 3 − 35 × 5 算下来，人工反而能省 22 分钟。（推算）

++工单净增，人工用时仍可能减少。++ [原实验](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)只做了将工单转给大模型的模拟，连转出的工单是否还需要人工处理都没有测。想要算清每张结案工单的成本，还得知道接手、返工和最终结案各花了多少时间。（推断）

## 材料

表 3 按照公开日期的先后，列出了六组测试。读这张表时，需要把单题、整单以及针对同一请求的多次运行分开来看。（推断）

表 3　在首选不变的情况下，分数同样能跨过转交门槛

### 12-15　MrKingLollipop 的基本测试只差万分之二

MrKingLollipop 针对苹果电脑[发布两种转换版和读取程序](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/1)，[4 位版说明](https://huggingface.co/MrKingLollipop/NVIDIA-Nemotron-3.5-Decision-8B-MLX-4bit/raw/main/README.md)给出了一组对照。

> 「0.9977 vs 0.9975 BF16 on sanity check」
> 基本检查中，4 位版为 0.9977，16 位版为 0.9975。
> — MrKingLollipop，模型卡的概率偏差说明，12-15 [·](https://huggingface.co/MrKingLollipop/NVIDIA-Nemotron-3.5-Decision-8B-MLX-4bit/raw/main/README.md)

这两个数离九成线都很远。仅凭这道题，没法估计原本就贴着门槛的请求会怎样。（推断）

### 12-16　pratikgx 的四组程序都选了大模型，分数却跨过九成

pratikgx 在 Mac 上[自行转换模型](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/raw/main/README.md)，当地 15 日完成测试，按世界时则在 16 日[上传](https://huggingface.co/api/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/commits/main)。这次测试中，[数学题](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/suite/fixtures_v1.json)要求证明根号二是无理数，并将其推广到任意素数。

结果显示，大模型选项在[16 位版](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_bf16_quality.json)的分数为 77.48%，在[4 位版](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_4bit_quality.json)的分数为 96.30%。

> 「No community quants.」
> 没有使用社区提供的压缩版。
> — pratikgx，测试说明的版本来源，12-16 [·](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/raw/main/README.md)

[四组输出](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/raw/main/README.md)在 36 题上的首选逐题一致。若另加一条低于九成转人工的规则，这道题才会从人工改交大模型。实验没有实际转人。（推断）

### 12-16　JP Caparas 发现九成线会放过错答，也会拦住正确答案

来自 Sulat 的 JP Caparas [把 88 道题各换三种选项顺序](https://news.sulat.com/2026/12/16/nemotron-3-5-decision/)，原版共作答 264 次，其中 221 次答对。

> 「On mine, 22 of its 43 wrong reads came back at 90% or higher, and 23 of the right ones came back under it.」
> 我的测试里，43 次错答有 22 次达到九成，答对的也有 23 次不到九成。
> — JP Caparas，Sulat 的信心分测试，12-16 [·](https://news.sulat.com/2026/12/16/nemotron-3-5-decision/)

他[只测了 Nemotron 原版](https://news.sulat.com/2026/12/16/nemotron-3-5-decision/)。换一批题，九成线就未必能拦住所有错答。（推断）

### 12-17　Michał Woliński 公布两版的逐单答案，也交代了选线顺序

独立开发者 Michał Woliński 在一台 DGX Spark 上对两个官方版本做了测试，并公开了[题目、答案和重跑记录](https://github.com/michalwolinski/nemotron-decision-model-dgx-spark/commit/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d)。按九成线筛选，原版留下 840/1,000 单，压缩版留下 824/1,000 单。这两组留下的工单，都符合他给出的标签。[实测文章](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)

> 「I picked 0.9 after looking at the whole set」
> 我看完整套题才选了 0.9。
> — Michał Woliński，低分转交实验，12-17 [·](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)

他[看过错例](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)后又写了[另外 60 单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/holdout.jsonl)。统一用九成线，[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-holdout-default.jsonl)转出 13 单，[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-holdout-default.jsonl)转出 12 单。换版后少转的那一单是退款请求，方向与千单样本相反。（推算）[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/holdout.jsonl)[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-holdout-default.jsonl)[·](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-holdout-default.jsonl)

### 12-17　vinnj 的四问请求中，紧急一问过线也没用

作为 OROCHI 的移植开发者，vinnj [用另一套显卡程序比对 11 个判断](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/4)。在[逐问记录](https://raw.githubusercontent.com/1picassoai/orochi/main/docs/benchmarks/nemotron_decision_8b_verify.json)中，7 份输入各提问一次，另外 1 份输入则连续提问四次。具体来看，紧急一问从 94.97% 上升到 97.20%，但是否需要人工值班却从 70.58% 下降到 68.86%。[·](https://raw.githubusercontent.com/1picassoai/orochi/main/docs/benchmarks/nemotron_decision_8b_verify.json)

> 「Decision Agreement: 11/11 (100.0%) exact match vs. PyTorch BF16」
> 和 PyTorch 运行的原版相比，11 个判断的首选全部相同。
> — vinnj，OROCHI 移植验证，12-17 [·](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/4)

假设每问都要达到 95%，四问那份请求两次都得转交。按这条规则，8 份输入中没有一份改道。（推算）[·](https://raw.githubusercontent.com/1picassoai/orochi/main/docs/benchmarks/nemotron_decision_8b_verify.json)

### 12-17　森茂洋没换模型，混入其他请求也让一题改了去向

16 日测了压缩版后，Classmethod 工程师森茂洋次日[公布重复发送的结果](https://dev.classmethod.jp/articles/nemotron-3-5-decision-8b-dgx-spark/)。这里的规则是：只有小模型得分达到九成，才把题交给它，否则交给大模型。同一题混入其他请求后，虽然 30 次里首选全是小模型，但按规则分给它的只有 5 次。[·](https://dev.classmethod.jp/articles/nemotron-3-5-decision-8b-dgx-spark/)

> 「単発では 0.8872 で strong だった 1 件が、混在では 30 回中 5 回 0.9149 になり、weak に流れています。」
> 单独发送时，这一题得 0.8872，交给大模型。混合发送时，30 次里有 5 次得 0.9149，交给了小模型。
> — 森茂洋，DevelopersIO 混合负载实验，12-17 [·](https://dev.classmethod.jp/articles/nemotron-3-5-decision-8b-dgx-spark/)

他又[启用让计算结果不随请求组合改变的设置](https://dev.classmethod.jp/articles/nemotron-3-5-decision-8b-dgx-spark/)，重复测量时分数不再波动。不过计算方法也变了，所选 16 次试验中有 2 次按九成线得出的去向与默认设置不同。[·](https://dev.classmethod.jp/articles/nemotron-3-5-decision-8b-dgx-spark/)

### 把这几条放在一起看

就 Mac 数学题而言，[16 位版](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_bf16_quality.json)和[4 位版](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_4bit_quality.json)都选大模型，[森茂洋的例子](https://dev.classmethod.jp/articles/nemotron-3-5-decision-8b-dgx-spark/)则始终把小模型放在首选。两者都出现了首选不变、分数跨线的情况。工单是否转交，最终要看程序如何使用这个分数。（推断）

[Woliński 的原始工单](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)与[pratikgx 的自制题](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/raw/main/README.md)属于两套独立的换版实验，当中只有第一套能重新算出 77 单。此外，[Sulat](https://news.sulat.com/2026/12/16/nemotron-3-5-decision/)单独测了分数与对错，而[Tech Times](https://www.techtimes.com/articles/332658/20261216/nvidia-nemotron-35-decision-ships-model-card-warns-confidence-not-probability-correctness.htm)只是转述这同一次测试，汇总时不能多算一家。

现在还缺客服团队自己的转交和结案记录。[英伟达](https://developer.nvidia.com/blog/?p=126405)里虽然写明接手方有大模型和人工两种，但不能凭此把每单都算上人工费。（推断）

从资料库往回追，最早能追到[12 月 1 日的产品预告](https://blogs.nvidia.com/blog/gtc-washington-dc-kari-briski-open-models/)，随后出现了[Mac 移植帖](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/1)和[显卡移植讨论](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/4)。至于[可逐单比较的客服实验](https://github.com/michalwolinski/nemotron-decision-model-dgx-spark/commit/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d)，是顺着数学题的分数往外查才找到的。而在预告当天，这批结果还看不到。[·](https://blogs.nvidia.com/blog/gtc-washington-dc-kari-briski-open-models/)

在 16 日，[Developers Codex](https://developerscodex.com/nemotron-3-5-decision/)就提醒过，即使首选不变也会转人，还建议把两个方向分别计数。那篇文章用的是假设算例，[次日实测](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)则列出了两版总数。这两篇都没有给出同答组[42 单转出](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)、[35 单转回](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)的拆分，但公开讨论已经涉及这项风险。（我的观察，没有统计）

## 推导过程

### 1. 数学题里最大的一段分差落在另一个选项上

[原题](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/suite/fixtures_v1.json)列出了小模型、大模型和人工这三个选项。把 [16 位](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_bf16_quality.json)和 [4 位](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_4bit_quality.json)的输出逐项对比，大模型上升了 18.81 个百分点，小模型下降了 18.90 个百分点，小模型的变动幅度大于大模型。因此，拿最大差值来衡量，会高估首选的变化。（推算）

### 2. 把每一问还原到顾客的一次请求

[Vulkan 的 11 个判断](https://raw.githubusercontent.com/1picassoai/orochi/main/docs/benchmarks/nemotron_decision_8b_verify.json)里，四个共用同一份输入。逐问数会找到一个跨过 95% 的例子，按请求数却是 0/8 改道。（推算）[·](https://raw.githubusercontent.com/1picassoai/orochi/main/docs/benchmarks/nemotron_decision_8b_verify.json)

### 3. 找到用过这条分流规则的人

[英伟达](https://developer.nvidia.com/blog/?p=126405)说明了低分转交用来做什么。[Woliński](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)则进一步公开了三问取最低分的[计算程序](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_report.py)，通过它就能把同一条规则套用到两份输出上。

### 4. 把改答案的 38 单单独拿出来

[作者汇总](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/summary.json)列出了答案发生变化的 38 单。把[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)的输出对齐后可以看到，其中 29 单的去向没有变化，只有 9 单改为转出。++只追改答案的单子，会漏掉另外 77 单。++（推算）

### 5. 把原版门槛直接用在压缩版上

[原程序](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_report.py)先用前 500 单定出最低门槛，要求留存工单全部符合标签：原版为 84%，压缩版为 90%。把 84% 门槛直接用到后 500 单上，[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)留下的 453 单全部符合[标签](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl)；[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)留下的 439 单中，有 4 单与标签不符。改用九成线后，结果为 0/417。这四单都改了类别，与那 77 单分属两组。（推算）

### 6. 查公开报道有没有提前指出这个问题

从公开报道看，[12 月 16 日的报道](https://developerscodex.com/nemotron-3-5-decision/)已经指出，分数变化能触发人工复核；[另一家媒体](https://aiprimetech.io/blog/nvidia-nemotron-3-5-decision-launch/)也提醒过，企业缺少通用的门槛。至于因为这个原因算错人力的市场预测，我没有找到。（这是我的观察，没有做过统计）

## 影响

对开发者来说，验收时要同时保留每问得分和工单的最终去向。[压缩版重跑](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1-repeat.jsonl)中有两单的答案与[首次](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)不同，但两次转交出去的仍是同一批工单；这就说明答案稳定与去向稳定要分别检验。（推断）

对客服主管而言，把普通的说明改写之后，转单结果随之变动：原版每千单从[转交 160 单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c32.jsonl)降到[32 单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-wording-neutral-priority-c32.jsonl)，压缩版则从[187 单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.jsonl)降到[70 单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-wording-neutral-priority-c32.jsonl)。两版虽然各自都少转了工单，但版本之间的差额却从 27 单扩大到 38 单。因此，做预算时必须用准备上线的那套措辞重新计算。（推断）

对投资研究而言，[实测的首轮耗时中位数](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)从每单 218.5 毫秒降到了 83.5 毫秒。但具体影响还要看外包商的收费方式：如果按件收费，要看实际交给人工的单量；如果按工时收费，还要看工单的处理难度。由于没有账单和结案记录，算不出这次提速给客服业务带来的毛利变化。（推断）

## 可能看错的地方

- 这批合成工单有模板重复：[题本](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl)的 1,000 单里，正文不同的只有 915 段。将重复正文去重、只保留首次出现的工单后，从[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)换到[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)，答案相同却改道的工单是 69/915，包括 37 单转出和 32 单转回。（推算）
- 工单前后两半之间也存在重复，[题本](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl)的后 500 单里有 34 单的正文已在前半出现过。把这 34 单剔除并继续沿用 84% 门槛后，[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)各自留下的工单里，分别有 0/424 和 3/412 与标签不符，这些工单全部是修改邮箱的请求。（推算）
- 门槛只要上下调整一点，统计出的数量就会不同。用同一批千单按 89%、90%、91% 重新计算，从[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)换到[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)后，答案相同却改道的工单数分别是 60、77、90 单，因此不能直接把中间这个数套用到别人的规则上。（推算）
- [另写的题](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/holdout.jsonl)总共只有 60 单。把普通的说明文字改写之后，[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-holdout-neutral-priority.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-holdout-neutral-priority.jsonl)各自答对了 60/60，转交出去的工单量却变成了 1 单和 2 单，相差只有一单，连增减方向都会跟着措辞而变。（推算）

## 接下来看什么

到 2027-01-20，要看两家互不关联的客服团队，能否分别拿同一批真实工单来做回放。回放时，各自都要沿用换版前的门槛，把措辞、读法和并发量固定下来，再交替重复跑两版。（推断）

衡量分流变化时，以每批全部工单为分母，拿跨版同答改道率减去两版中较高的同版重跑率，得出差值。只有两家差值的 95% 置信区间都在零以上，才判断真实分流受换版影响；若两家的区间上限都不高于零，就撤回这一外推。（推断）

同日还要看人工队列的用时变化：统计每千单新增和省下的实付分钟数，并把返工计入在内。只有两家净变化的 95% 置信区间都在零以上，才判断复核用时增加；若两家的区间上限都不高于零，就撤回增时判断。如果出现缺记录、结果相反或区间跨零的情况，就暂不下结论。（推断）

## 数字核对表

表题：页面上每个数字的出处和算法
| 统计对象 | 结果 | 计算与出处 |
|---|---|---|
| 全部千单 | 51 出、35 回，净增 16 单 | [原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)与[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)按编号配对，51 + 35 = 86 |
| 三项全同的 962 单 | 77/962 改道，占整批 77/1,000 | [原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)与[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)对照， 42 出、35 回，77 单均符合[预设答案](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl) |
| 顺序重跑 | 同答改道仍为相同的 77 单 | [原版第二遍](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1-repeat.jsonl)和[压缩版第二遍](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1-repeat.jsonl)与首轮的[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl)比编号 |
| 同时处理 32 单 | 同答组净增 22 → 27 单 | 原措辞下[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c32.jsonl)对[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.jsonl)为 47 − 25，改普通后[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-wording-neutral-priority-c32.jsonl)对[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-wording-neutral-priority-c32.jsonl)为 29 − 2，不含改答案的单 |
| 各自选门槛 | 后半批符合标签的留存量为 453/453 和 417/417 | [程序](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_report.py)从 50% 到 99% 逐百分点试，分别选 84% 和 90%。[作者结果](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/summary.json) |
| 另写的 60 单 | 各用自己的线留下 50、48 单，统一九成线留下 47、48 单 | [分半结果](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html)与[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-holdout-default.jsonl)、[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-holdout-default.jsonl)按不同规则重算 |

## 独立来源

表题：哪些来源彼此独立，各自能说明什么
| 实验 | 方法和关系 | 能说明的范围 |
|---|---|---|
| [Woliński](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html) | 自己写题、定答案并跑两版，另写题与重跑均同源 | 仅这一家量过这批千单 |
| [pratikgx](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/raw/main/README.md)、[MrKingLollipop](https://huggingface.co/MrKingLollipop/NVIDIA-Nemotron-3.5-Decision-8B-MLX-4bit/raw/main/README.md) | 共用苹果电脑上的 MLX 软件，各自发布转换版，分开看题目 | 前一组能逐题比，后一组只取基本检查 |
| [JP Caparas](https://news.sulat.com/2026/12/16/nemotron-3-5-decision/) | 改选项顺序，只跑原版，[媒体报道](https://www.techtimes.com/articles/332658/20261216/nvidia-nemotron-35-decision-ships-model-card-warns-confidence-not-probability-correctness.htm)沿用他的数据 | 只检验分数与对错 |
| [vinnj](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/4)、[森茂洋](https://dev.classmethod.jp/articles/nemotron-3-5-decision-8b-dgx-spark/) | 一人移植显卡程序，一人固定压缩版反复发请求 | 单问与整单的区别，以及混合负载下的波动 |
| [英伟达](https://developer.nvidia.com/blog/?p=126405)、[Developers Codex](https://developerscodex.com/nemotron-3-5-decision/) | 厂商发布与媒体假设算例 | 用途和公开讨论，不增加实验数 |

## 数据口径

[每单三个选择题](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_run.py)只比较类别、优先级和语言，不考订单号。按[原算法](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_report.py)，分数不先取整，最低分等于门槛也留下。说某一问卡住工单，指转出一侧最低分落在这一问，其他问题也可能低于门槛。（推算）

主实验的[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.meta.json)和[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.meta.json)一次只处理一单。并发组里，改写前的[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c32.meta.json)、[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.meta.json)和改写后的[原版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-wording-neutral-priority-c32.meta.json)、[压缩版](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-wording-neutral-priority-c32.meta.json)都允许同时处理 32 单。另写的 60 单按[脚本](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/run_wording.sh)同时处理 4 单。不同组之间不能只按模型位数解释差异。（推断）

Mac 上的 [PyTorch 基准版](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/torch_mps_bf16_quality.json)与 [16 位](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_bf16_quality.json)、[8 位](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_8bit_quality.json)和[4 位](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_4bit_quality.json)的转换版，按同一题号比首选。四组各有 35/36 题符合作者答案，36 道的首选都与基准版本一致。[测试说明](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/raw/main/README.md)

两项比较都按同一工单配对，重复运行不能充当多张工单。置信区间用来表示抽样带来的不确定性，区间跨过零，说明数据还分不清增减。（推断）

### 没用到的

TechCrunch 报道未取到正文。资料库在截止日前的最后一天覆盖不全，不能据此断言当天没有新结果。（我的观察，没有统计）
