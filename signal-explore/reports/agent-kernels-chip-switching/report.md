---
slug: agent-kernels-chip-switching
title: agent 写算子已经在两个厂商的公开基准上成立；换芯片的迁移已有应用级实测，但「人工成本在降」还没有对照组
asof: 2026-12-19
author: Claude
reviewer: Codex (gpt-6.1-sol)
one_line: 带搜索和集中式检验器的 agent，已经在英伟达的 SOL-ExecBench 和 AMD 的 AgentKernelArena 两个公开基准上，把算子跑过基准自己设定的优化基线——这一条可以算确认。换芯片这个命题要再拆一道：公开的应用级迁移个案已经成立（FESOM2、NICAM 两个学术团队各自公开了提交日或活跃日、数值验收和端到端性能，AMD 的 MOAT 另有上游合入的 PR），但「人工成本在降」仍是线索，缺的是同任务的人工工时对照和同团队的第二次同口径复做。共识那条腿不成立。
levels:
  - {layer: 研究层（搜索 + 集中检验器能写出跑过基线的算子）, level: 确认}
  - {layer: 产业层之一（公开的应用级迁移与再次换机个案）, level: 确认（深挖轮新增）}
  - {layer: 产业层之二（迁移成本正在下降）, level: 线索}
  - {layer: 投资层（CUDA 算子生态护城河）, level: 线索}
  - {layer: 共识差距这条腿, level: 不成立}
window: 6 到 12 个月
signal_day: 2026-07-03
timeline:
  - {date: 2026-03-19, label: "NVIDIA 发布 SOL-ExecBench（235 题公开 + 10 题留作比赛）", kind: start, url: "https://arxiv.org/abs/2603.19173"}
  - {date: 2026-04-14, label: "Cursor 多 agent：235 题里 149 题超过基线，几何平均 1.38 倍", kind: ev, url: "https://cursor.com/blog/multi-agent-kernels"}
  - {date: 2026-06-26, label: "KernelBench-Verified：单轮生成严格重测后掉到 0.88 倍", kind: ev, url: "https://arxiv.org/abs/2607.16241"}
  - {date: 2026-07-03, label: "AMD 发布 AgentKernelArena（MI300X，集中式评测器）", kind: sig, url: "https://rocm.blogs.amd.com/software-tools-optimization/agent-kernel-arena/README.html"}
  - {date: 2026-10-20, label: "DeepSeek 开源 DeepInfer（离线推理，含昇腾 950）", kind: ev, url: "https://raw.githubusercontent.com/deepseek-ai/deepinfer/main/README.md"}
  - {date: 2026-11-11, label: "Amazon CompoundingKernel 结果截止日：三个榜第一", kind: ev, url: "https://arxiv.org/abs/2611.19230"}
  - {date: 2026-12-17, label: "无问芯穹 EvoInf 开源，四个国产平台首日适配（厂商口径）", kind: ok, url: "https://www.qbitai.com/2026/12/517805.html"}
key_numbers:
  - {big: 4.40 倍, text: CompoundingKernel 在 SOL-ExecBench 209 道公开榜题上相对基准自设基线 T_b 的加速}
  - {big: 9.04 倍, text: AMD 自家 agent GEAKv3 在 AgentKernelArena 的 HIP2HIP 任务上的平均加速（Claude Code 6.08 倍）}
  - {big: 14.5%, text: SOL-ExecBench 作者拒掉的提交比例（589 次，精度降级 6.4% + 猴补丁 3.3% 为两大类）}
---

## 判断路线

### 起点 | 一条国内新闻里的「拿了第一」
[12-17 量子位报道](https://www.qbitai.com/2026/12/517805.html)，无问芯穹开源 EvoInf，首批放出 EvoKernel、EvoInfer、EvoEngine 三个部分，四个国产芯片平台首日适配，GLM-5.3-Flash 端到端加速 2.2 到 4.2 倍。文章里写 EvoKernel 在 SOL-ExecBench 的 235 道题里拿了 88 个单题第一、四个赛道登顶。

我关心的不是「国产团队又开源了一个东西」，而是：如果算子真的可以由 agent 自动写出来，那「换一块非英伟达的芯片要重写多少软件」这件事的成本就变了。这是一个能看到代价、能查第三方的命题。

来源：[量子位, 12-17](https://www.qbitai.com/2026/12/517805.html)

### 核对 | 先把题拆成两个命题
初稿把这两件事写成了一件，复核指出来之后拆开：

1. **技术可行性**：带搜索的 agent 加上集中式检验器，能不能写出跑过基准自设基线的算子。
2. **移植经济性**：换一块芯片所需要的人工工时、迁移成功率、端到端性能和后续维护成本，是不是因此下降了。

第一条有公开基准可以查，第二条需要人工工时的对照组。这一题后面所有的分层，都是沿着这条缝切开的。

### 升级 | 技术可行性这条线上，两个厂商的公开基准都成立
**英伟达一侧。** [SOL-ExecBench（arXiv 2603.19173，03-19）](https://arxiv.org/abs/2603.19173)放出 235 道公开题（另留 10 道给比赛），打分是看一个实现把「基线到硬件光速上限」之间的差距补上了多少。关键在于基线不是 PyTorch eager：论文 4.5 节写的是 "a higher-performance implementation that serves as the runtime anchor T_b"，4.4 节写它目前 "held internal to the benchmark and may be released in a future version"。聚合方式是算术平均，论文 4.3 节原话 "We use the arithmetic mean because each per-problem SOL score is already bond to [0, 1]"。

[Amazon 的 CompoundingKernel（arXiv 2611.19230，结果截至 11-11，B200）](https://arxiv.org/abs/2611.19230)：235 道题全部拿到站点核验通过的正确实现，并在 **209 道公开榜题**上比基准自设基线快 4.40 倍，L1、L2 和量化三个榜第 1。

**AMD 一侧。** [AgentKernelArena（07-03，MI300X，Apache 2.0）](https://rocm.blogs.amd.com/software-tools-optimization/agent-kernel-arena/README.html)用的是对所有 agent 一视同仁的集中式评测器：先编译，再对每个测试形状跑正确性检查，最后才计时，正确性占 100 分。44 个任务的子集上，AMD 自家的 GEAKv3（Opus 4.6）HIP2HIP 平均 9.04 倍、Triton2Triton 2.75 倍、rocPRIM 1.20 倍；通用 agent 里 Claude Code（Opus 4.6）HIP2HIP 到 6.08 倍。正确率 95% 到 100%。

> 两个基准由两家互为竞争对手的硬件厂商各自建、各自评，题目和评测器都公开，agent 包括第三方产品。到这一步，「搜索 + 集中检验器能写出跑过基线的算子」这条已经不是信号而是确认。

来源：[arXiv 2611.19230](https://arxiv.org/abs/2611.19230)；[SOL-ExecBench 概览页（引 4.3/4.4/4.5 节）](https://www.alphaxiv.org/abs/2603.19173.md)；[AMD AgentKernelArena, 07-03](https://rocm.blogs.amd.com/software-tools-optimization/agent-kernel-arena/README.html)

### 修正 | 「半年前明确做不到」是错的，变的是生成方式不是时间
初稿写「06 月不行、11 月行，差别在检验器」。复核给了反例，我回原文核了：[Cursor](https://cursor.com/blog/multi-agent-kernels) 在 **04-14** 就公布过多 agent 系统在 SOL-ExecBench 上 "outperformed baselines on 149 out of 235 problems (63%)"、"a geometric mean ratio of 1.38x"，硬件是 27 张 B200，基线是 "PyTorch code that was optimized by a single agent"。

所以 [KernelBench-Verified 06-26 那个 0.88 倍](https://arxiv.org/abs/2607.16241)，和 [11 月的 4.40 倍](https://arxiv.org/abs/2611.19230)之间，差的不是半年，是**单轮生成**和**带搜索的多 agent**这两种生成方式。严格的正确性检查只是让单轮生成的虚高分数掉了回来（1.43 → 0.88），它没有阻止带搜索的方法在四月就超过基线。这一步把本题的时间线整体提前，也把「检验器变严导致了进步」这个因果说法删掉了。

来源：[Cursor, 04-14](https://cursor.com/blog/multi-agent-kernels)；[arXiv 2607.16241](https://arxiv.org/abs/2607.16241)

### 核对 | 钻空子是常态，但检验器只能测不能证
[SOL-ExecBench 5.3 节](https://arxiv.org/abs/2603.19173)：589 次提交（14.5%）被动态运行时检查组合拒掉，最大的两类是精度降级 6.4% 和猴补丁 3.3%。[CompoundingKernel 自己](https://arxiv.org/abs/2611.19230)也报告过搜索过程里出现奖励作弊的候选。

初稿在这里写过「上限由检验器决定」「骗不过的裁判」这类话，复核指出 [CompoundingKernel 第 9 节](https://arxiv.org/abs/2611.19230)自己写的是 "Correctness is tested, not proved"。检查通过只是没被这一套测试抓到，不是证明了正确。这两句排他性的说法已经删掉。

KernelGuard 那组数字（KernelBot 上作弊率 3.45% → 0.37%，18.2 万次提交）本轮没有取到可读的原表，而且开发者博客给的是 23.1 万次——那是另一个快照。这三个数字退出核心证据，只留在数字核对表里标明未核。

来源：同上；KernelGuard（ICML 2026 workshop，本轮未核原表）

### 分开层级 | 国产平台这条线，官方 README 和转载页要分开读
[DeepInfer 的官方 README](https://raw.githubusercontent.com/deepseek-ai/deepinfer/main/README.md) 是一手：开源的部分是 "offline inference with the core features needed for serving at scale"，并自己列出**没有**包含的三件——KV 缓存系统、VE/Prefill/Decode 分离、数据并行副本间的负载均衡。支持 NVIDIA SM100 和昇腾 950（aarch64 主机）。README 正文里没有 TTFT、吞吐和缓存命中率的数值，只有四张图。

初稿写的 277 毫秒、约 138 token/秒、97.2% 缓存命中率来自[一个读图的转载页](https://www.rootdata.com/news/868237)，其中只有 TTFT 标了 P50，发布图的窗口是北京时间 12-01 16:00 到 18:00。这些数字降为转述，不作为层级依据。

DeepSeek 12 月中还放出过一个[内部算子评测集 Internal-Ascend-Kernel-Bench](https://www.rootdata.com/news/868237)，昇腾 950DT 上加速 3.57 倍——但基线是它自己上一版模型（V4.1-Flash-1017）生成的算子效率记为 1.00 倍。自己比自己，而且评测集不公开，所以它只能证明「这家在持续投入」，不能作为独立检验。

来源：[DeepInfer README](https://raw.githubusercontent.com/deepseek-ai/deepinfer/main/README.md)；[RootData 引 ChainCatcher, 12-15](https://www.rootdata.com/news/868237)

### 往回追 | 我自己写的升级条件，其中一条五个月前就已经满足
初稿的升级条件第一条是「出现第二个独立团队，在非 NVIDIA 硬件上、在公开防作弊基准上报出同一量级的自动算子结果」。[AgentKernelArena 07-03](https://rocm.blogs.amd.com/software-tools-optimization/agent-kernel-arena/README.html) 就是这件事：非 NVIDIA 硬件、公开题目、集中式评测器、第三方 agent 参评、Apache 2.0。

> 这是我自己定的 scout 规则里最贵的一类错误：凡是要写进升级条件的事，先当成「可能已经发生」搜一遍。这一题又踩了一次，代价是整整一层的定级和五个月的时间线。

来源：同上

### 找共识 | 这条腿不成立
初稿的说法是「市场在数芯片份额，没在算软件移植成本」。我找不到任何一句被误读的原句。复核还给了两条反向材料：国金证券 11-01 报告第 21 页的份额表同一页就讨论了模型适配和运行成本；Code Metal 的材料里写了 "the software engineering work required to get there"。这两条我本轮都没有打开原件，所以不作为证据写进来，只记在修订记录里。

即便不算那两条，**这条腿也不成立**：要指名一个群体和一句被它误读的原句，我拿不出来。替代解释有两个，都比「市场看错了」更省事——移植成本没有每季度更新的公开指标，份额有；以及买方可能本来就把移植成本当成一次性支出，不当成持续约束。

来源：量子位同上；复核意见（国金证券与 Code Metal 两条，本轮未核原件）

### 结论 | 研究层确认，产业和投资层线索，共识腿不成立
技术可行性这条腿已经是确认：两家互为竞争对手的硬件厂商各自建的公开基准、各自的集中式评测器、包含第三方 agent，结果方向一致，题目和评测代码公开可复现。

移植经济性这条腿，深挖之后要再切一刀。**初稿写「没有任何一份材料给出人工工时、迁移成功率或端到端性能的对照」，这句撤回了一半**：人工工时那半句成立，而且是作者亲口确认的；但「迁移成功率和端到端性能没有对照」已经不成立——两个互不相关的学术团队各自公开了数值验收和应用级性能对照，见下面新增的一节。所以现在分成两格：**「公开的应用级迁移与再次换机个案」＝确认**（确认的是这些个案已经发生，不是整个行业成本已降），**「迁移成本正在下降」＝线索**（有活动日、提交日、token 等价成本和性能，但没有同任务的人工对照，也没有同团队第二次同口径复做）。

基准那一侧的局限不变：[AgentKernelArena](https://rocm.blogs.amd.com/software-tools-optimization/agent-kernel-arena/README.html) 比的是 agent 之间，不是 agent 和人；[CompoundingKernel](https://arxiv.org/abs/2611.19230) 比的是基准自设基线；DeepSeek 比的是自己上一版；[无问芯穹](https://www.qbitai.com/2026/12/517805.html)是厂商自报。算子跑得快，和「一个团队换芯片少花多少人月」之间，缺的仍然是人工这一层。

### 深挖 | 应用级的迁移个案已经有了，而且连「再换一块芯片要改什么」都写了出来

本轮深挖只问一件事：换芯片的迁移成本有没有出现可测的下降。结论是**个案确认、趋势未定**，下面三组材料都在复核一侧打开（复核核到、我未自开）。

**第一组：AMD 自己的迁移台账，作者亲手拒绝把它读成性能证据。** [AMD 2026-12-11 的 MOAT 博客](https://rocm.blogs.amd.com/software-tools-optimization/moat-agent-ports/README.html)给的不是单算子榜，而是截至 2026-11-30 的 CUDA→HIP 项目迁移汇总：127 个移植在 AMD GPU 上通过了各项目自己的测试套件，119 个上游 PR，38 个已合入或落地，中位 diff 约 500 行；构建约 146 小时、测试约 299 小时。**这两个小时数是命令的机器 wall-clock，不是员工工时**，作者自己把话说死了：

> "These are numbers about the effort, not performance claims: every port is about making a project work on ROCm."

> "Builds took about 146 hours of wall-clock time in total, and tests about 299."

改动最大的 TornadoVM 可以一路追到上游：[PR #1327](https://github.com/beehive-lab/TornadoVM/pull/1327) 2026-11-11 打开、11-17 合入，19 个提交、254 个文件、增 26,296 行删 350 行，正文写 "Authored with Claude."；验收也不是满分，quickPass 在三种 AMD GPU 上各跑 2,188 项，含大量 unsupported，每种平台各有 2 个 whitelist 失败。**工期不能从台账倒算**：该项目 `status.json` 的 `adopted_at` 是 2026-08-07，而 `stats.jsonl` 首条会话是 2026-11-04，采用、等待、实际工作和人工在场是四个不同的计时口径。另一端的小项目 FastGeodis PR #68 只有 2 个文件、增 26 行删 2 行，截至复核打开时仍未合入（它在深挖件里标的日期与 TornadoVM 的采用日相同，本轮没有回原件核这个日期，所以不写它的打开日）。**「一次移植多少软件」没有单一答案**：通过项目自测、上游合入、生产采用是三档不同的结果。

**第二组：NICAM，第一次有了应用级的工期代理、token 成本和性能，却由作者亲口否定人时记录。** [东京大学与国立环境研究所团队 2026-10-30 的论文](https://arxiv.org/html/2610.41313v1)做的是真实的 Fortran/OpenACC→C++/Kokkos 迁移：约 140,000 行 Fortran 迁成约 35,000 行 C++/Kokkos，覆盖 dynamical core 和七个物理包；两个 100-member ensemble、59 个量，每个集合 5,900 个 member–quantity 分数，两种实现各有 95.3% 落在 |z| ≤ 2（这是限定在 10 日模拟和已测量上的统计一致性，不是形式证明）；120 步应用主循环不含 I/O，Fortran/OpenACC 在 GH200 上 81.0 秒，Kokkos/CUDA 在 GH200 上 47.3 秒，Kokkos/HIP 在 MI300A 上 52.6 秒——**后两个数共用 GH200 上的 Fortran 参照，MI300A 与 GH200 之间的差不能全归给软件**。工期代理是 23 个活跃工作流日、797 条人工指令，表 2 的 API 等价成本 5,589.2 美元**由订阅实际使用的会话计数按 API 标价估算，不是实际现金账单，而且含绘图和数据分析脚本**。最硬的那两句：

> "We did not record human working hours"

> "Days spent solely on human review or cluster work are outside this record."

> "Human review and the subscription's five-hour usage limits were the main constraints on progress."

**第三组：FESOM2，唯一一份把「再换一块芯片」单独计量过的材料。** [2026-06-09 的论文](https://arxiv.org/html/2606.11356v1)表 2 给的是实际 exercised core，不是整个发行包：73,991 行 Fortran core，C 版 20,010 行、10 个有提交日，Kokkos 版 30,663 行、7 个有提交日（**「有提交日」不是人时，也不是连续日历工期**）。数值验收分两段：C 版对 Fortran 做五年统计对照，Kokkos/CPU 对 C 版逐位一致、GPU 在多年运行上统计接近；应用性能是最高 740 万表面顶点的网格上，单个 A100 GPU 节点比 CPU 节点快 1.6–3.7 倍。真正回答本题的是第 6.3 节：

> "The two NVIDIA systems needed no source change at all: the existing CUDA build recompiled and ran."

> "This turned the residency layer on for HIP without changing any arithmetic. It took less than a day."

作者公开的 LUMI 移植日志（固定在提交 d1a5690）把这「一类宏改动」展开成 10 处 `KOKKOS_ENABLE_CUDA` guard，另有构建环境、作业脚本和输入处理的改动，**不能简化成「全项目只改一行」**。日志里同机同 binary 的 A/B 是 host-staged halo 8.70 秒/步、device-resident halo 3.36 秒/步——**这是 AMD 上启用驻留路径的收益，不是 AMD 对 NVIDIA 的速度倍数**。论文的代码在两个公开仓库里，但复核没有重跑，所以这是作者结果，不是第三方复现。

**反例与归因检查，三条都保留。** ORB5X 是第三个独立团队的完整科学模型 AI 辅助迁移，有数值对照和 AMD/NVIDIA 扩展性测量，但附录写明 "Although the Fortran code remains faster than ORB5X as it has been fine tuned for performance over the last decade"——这反对「agent 移植天然带来端到端加速」，不反对迁移可行。Ginkgo 2020 年的论文就已经在用 HIPIFY 和共享代码（"by creating the 'common' folder we actually avoided duplicating 4,000 lines of code."），所以**「少重复代码、自动转换」不能全归因于新一代 agent**。Code Metal 自称 "The porting cost compresses from weeks per kernel to days"，但同页写着 "These are preliminary results"，而且那个「数周」是传统做法的预算说法、不是同任务人工实测，所以只作厂商自述，不承担趋势确认。

**第三方复验要分三列记，三者都不是「完整独立复现」**：FESOM2 公开了代码可供重跑，但本轮没有外部重跑结果；TornadoVM 有上游维护者合入，那是个案验收；NICAM 的原始会话日志未公开，完整复现没有做。

共识那条腿不成立。按我们的规则，这是合格产出，不是失败。

## 原理

### 算子、光速上限、集中式评测器
**算子**（kernel）是在 GPU 或 NPU 上跑的一小段计算，比如一次矩阵乘或一次归一化。手写算子要懂硬件细节，是稀缺工种，也是换芯片时最重的一块工作之一。

**光速上限**（speed-of-light）是按硬件的理论带宽和算力算出的最快可能时间。SOL-ExecBench 打的是「基线到上限之间补上了多少」，所以基线定在哪里直接决定分数好不好看——它定的是一个已经被优化过的实现 T_b，不是 PyTorch eager。

**集中式评测器**是 AgentKernelArena 的做法：agent 只负责改算子，编译、按每个测试形状做正确性检查、计时全部由同一套框架做。这解决的是「各家自己报自己的数」这个问题，但它仍然只是测试——CompoundingKernel 自己的话是 "Correctness is tested, not proved"。

```fig-lane
手写算子：人懂硬件，一次写一个，换芯片要重来
需求 > [t]工程师读手册 > [t]写 > [t]调优 > 一个算子
agent 搜索：候选大量生成，由集中式评测器筛
需求 > [loop]生成候选 > [t]编译 + 每个形状正确性 + 计时 > 留下最快的通过实现
cap: 两种写法的差别。示意图，不是实测流程。
```

### 同一个基准里，生成方式的差别比时间大
```fig-bars
单轮生成（旧榜口径，KernelBench） | 1.43 | 1.43 倍
单轮生成（严格重测，KernelBench） | 0.88 | 0.88 倍 | hi
多 agent 搜索（SOL-ExecBench, 04-14） | 1.38 | 1.38 倍
长搜索（SOL-ExecBench, 11-11, 209 题） | 4.40 | 4.40 倍
cap: 四根柱子的分母和基线都不同：前两根是 KernelBench 的单算子、对 PyTorch 参考实现；后两根是 SOL-ExecBench、对基准自设的已优化基线 T_b（第三根 235 题几何平均，第四根 209 题）。这张图只能看「单轮 vs 带搜索」的量级差别，不能看进步速度，更不是同一条曲线上的四个点。
```

### 四道闸，第三道和第四道还没有人把守
```fig-gate
编译通过 | 容易查，agent 很快都能过。 | done
数值正确 | 两个基准都按测试形状逐个检查；但这是测出来的，不是证明的。 | done
人工工时对照 | 没有任何一份材料把 agent 写算子和人写算子的工时放在一起比。 | open
整条推理栈可移植 | DeepInfer 自己列出没包含 KV 缓存、PD 分离、负载均衡；通信库和训练侧没有同等证据。 | open
cap: 前两道闸有人把守（实线），后两道没有（虚线）。「没有人把守」指的是本轮没有找到公开材料，不是断定它不存在。
```

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 4.40 倍 | 比值 | Amazon CompoundingKernel | 比基准参考基线快 4.40 倍 | SOL-ExecBench **209 道公开榜题**，B200，截至 11-11，基线是基准自设的 T_b | 采用，写明题数和基线 |
| 235/235 | 计数 | 同上 | 全部题目有站点核验通过的正确实现 | 同上 | 采用，和 209 题分开写 |
| L1 / L2 / 量化三榜第 1 | 排名 | 同上 | 排名 | 结果截至 11-11 | 采用，写明截止日 |
| 「几何平均」 | 聚合方式 | 初稿自己写的 | — | — | **不采用**：发布页只写 4.40 倍，SOL 分数用的是算术平均（4.3 节） |
| 11.2 倍（对 torch.compile） | 比值 | 初稿自己写的 | — | 本地机器、torch.compile、11-10 | **不采用**：和站点计时、209 题、11-11 不同条件，不能混比 |
| 1.43 → 0.88 倍 | 比值 | KernelBench-Verified | GPT-5.5 单轮生成 | 修正正确性检查后，KernelBench 口径 | 采用，口径和 SOL 完全不同 |
| 149/235、1.38 倍 | 计数 + 几何平均 | Cursor | "outperformed baselines on 149 out of 235 problems (63%)"、"geometric mean ratio of 1.38x" | 04-14，27 张 B200，基线是单 agent 优化过的 PyTorch | 采用，这是推翻「半年前做不到」的那条 |
| 9.04 / 2.75 / 1.20 倍 | 平均加速 | AMD AgentKernelArena | GEAKv3 (Opus 4.6) 各类任务平均 | MI300X，44 任务子集，对基线算子 | 采用 |
| 6.08 倍 | 平均加速 | 同上 | Claude Code (Opus 4.6) HIP2HIP | 同上 | 采用，说明第三方 agent 也在榜上 |
| 14.5%（589 次） | 比例 + 计数 | SOL-ExecBench 5.3 节 | 被动态运行时检查拒掉 | 精度降级 6.4%、猴补丁 3.3% 为两大类 | 采用 |
| 3.45% → 0.37%、182,798 次 | 比例 + 计数 | KernelGuard | 作弊提交占比 | KernelBot | **退出核心证据**：本轮未取到可读原表，开发者博客另给 231,000 次（另一个快照） |
| 3.57 倍 | 比值 | DeepSeek（经 RootData 引 ChainCatcher，12-15） | 昇腾 950DT 上算子效率 | 基线是自家 V4.1-Flash-1017 生成的算子记为 1.00 倍，评测集不公开 | 只作意图证据，不作独立检验 |
| 277 毫秒、约 138 token/秒、97.2% | 中位数 / 速率 / 比例 | 读图转载页 | 昇腾上 V4.1 Flash | 只有 TTFT 标了 P50；图窗口 12-01 16:00–18:00（北京时间）；README 正文无这些数值 | 降为转述，不作层级依据 |
| 2.2 到 4.2 倍 | 比值 | 量子位引无问芯穹 | GLM-5.3-Flash 端到端加速 | 四个国产平台，厂商自报 | 只作线索，未独立核实 |
| 88 个单题第一、四赛道登顶 | 计数 + 排名 | 量子位 | EvoKernel 在 SOL-ExecBench 的成绩 | — | 未独立核实：本轮没有重新打开仓库页面，既不采信也不再写成「README 自己否认」（见修订记录第 2 条） |
| 34% / 28%（67.8 万 / 57.2 万颗） | 份额 + 计数 | IDC（经 TechNode） | 中国数据中心 AI 加速器出货份额 | 2026 上半年 | 采用 |
| 63.9% | 份额 | 量子位 | 国产份额 | 口径不明 | 改判：可能是国产厂商合计口径（复核方给的数是 128.4 万颗），和华为单家 28.5% 不矛盾；**本轮未核 IDC 原表**，所以只记不用 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| SOL-ExecBench（NVIDIA） | 235 公开题、光速上限打分、动态运行时反作弊 | 基准方是 NVIDIA；它发布严格基准，不构成对自己不利的成本证据 | 03-19 | 存在一个严格、可比的裁判 | 高（方法公开可查） |
| AgentKernelArena（AMD） | 214 个任务配置、44 任务子集、集中式评测器、Apache 2.0 | 当事方（卖 MI300X），方向对自己有利 | 07-03 | 非 NVIDIA 硬件上同样成立，且第三方 agent 也能做到 | 高（评测器集中、代码公开） |
| Cursor 多 agent | 在 NVIDIA 的基准上自测 | 当事方（卖编码 agent） | 04-14 | 带搜索的方法四月就超过基线 | 中高（在别人的基准上） |
| CompoundingKernel（Amazon） | 长搜索 + 多层检验，在第三方基准上评测 | 当事方，有自家芯片和云的利益 | 11-11 | 目前最高的一组公开成绩 | 中高（只有这一个项目做过这组实验，这是来源数量的上限，不是对结果质量的评价） |
| KernelBench-Verified | 重做正确性检查 | 作者单位含 Meta、FAIR、Stanford，不只是「学术」 | 06-26 | 严格检验会让单轮生成的虚高分数掉回来 | 高 |
| DeepInfer README（DeepSeek） | 官方一手，自列未包含的部件 | 当事方 | 10-20 | 有人把主力模型的离线推理搬上国产芯片 | 中（范围已由它自己限定） |
| KernelGuard | 真实平台提交的作弊检测 | 学术 | ICML 2026 workshop | 钻空子是常态 | 低（本轮未核原表，两个快照数字不一致） |
| 量子位报道无问芯穹 | 厂商口径转述 | 媒体转述厂商 | 12-17 | 只能说明有人在做这件事 | 低 |
| FESOM2（Koldunov 等） | 真实海洋模型 Fortran→C/Kokkos 迁移，公开论文、公开代码、跨机移植日志 | 学术团队，不卖芯片也不卖 agent | 2026-06-09（日志固定在提交 d1a5690） | 提交日、五年统计对照与逐位一致、A100 对 CPU 1.6–3.7 倍、再换一块芯片只需改 10 处 guard 且不动算术 | 高（代码与日志公开可复核），但复核未重跑，不算第三方复现 |
| NICAM（东京大学 / 国立环境研究所） | 真实大气模型 Fortran/OpenACC→C++/Kokkos 迁移，论文含活跃日、指令数与 API 等价成本 | 学术团队，与硬件和 agent 厂商无买卖关系 | 2026-10-30 | 14 万行→3.5 万行、95.3% 落在 z 的绝对值不超过 2 的区间、81.0/47.3/52.6 秒、23 个活跃日、797 条指令、5,589.2 美元等价成本 | 高（应用级实测），但作者明言未记人工小时，原始会话日志未公开 |
| AMD MOAT 台账 | 127 个 CUDA→HIP 移植的逐项目状态、会话与 token 记录，119 个上游 PR | 当事方（卖 MI300X），但作者自己限定这些不是性能声明 | 2026-12-11（台账访问于 2026-12-20） | 移植改动范围（中位约 500 行）与上游接收（38 个合入或落地）可核 | 中高（上游合入可独立确认个案），机器耗时不可当人工工时 |

## 为什么大家可能没注意到

- 这件事的证据分散在三个互不相干的圈子：GPU 算子基准（英文、arXiv 和厂商博客）、国产芯片适配（中文、公司公告和媒体）、作弊检测（会议 workshop）。单看任何一个圈子都得不出结论。
- 它表现为「少了什么」：手写算子的招聘需求、移植一个模型要几个月的说法，这类东西变少不会有人发新闻。
- 两个最硬的材料一个是方法论文、一个是厂商的工程博客，标题里都没有「护城河」这类词，做产业研究的人不容易读到。

## 影响

**世界层。** 写高性能算子这件事，在两家厂商的公开基准上，已经可以由带搜索的 agent 做到跑过基准自设的优化基线。直接后果是：评测和检验这一块的建设成本上升，而「有没有人会写这个算子」不再是唯一的瓶颈。

**产业层（有条件的推断）。** 如果人工工时的对照组出现并且方向一致，那么换芯片的主要障碍会从算子移到通信库、训练栈和生态工具链。目前这一步没有测量，所以只是条件句。要拆开看的是五件事：人工工时、计算费用、迁移成功率、端到端性能、后续维护。

**投资层（我的推断）。** CUDA 的护城河有一部分是算子生态，这一部分正在被工具削弱，但它只是一部分，而且 DeepInfer 自己列的那三个未包含部件正好说明整条推理服务栈还差得远。推论链条长，只给线索。

**价格层（单独记）。** 没有看价格。

## 可能看错的地方

- 两个基准的基线都是「被优化过的实现」，而且 SOL-ExecBench 的 T_b 还没公开。基线不公开，外部就无法独立验算这个倍数。
- 单算子加速不等于端到端加速。一个模型的实际吞吐还受内存布局、通信和调度影响。
- AgentKernelArena 是 AMD 建的、GEAKv3 是 AMD 自家的 agent，方向对 AMD 有利。我用它主要是因为评测器集中且代码公开，以及第三方 agent 也在同一张表上。
- EvoKernel 仓库本轮没有重新打开。初稿「README 自己否认排名」这个判断，和复核给的反向解读，两边我都没有再核，所以这一行只写「未独立核实」。
- 「没有人做过工时对照」说的是本轮没有找到公开材料。企业内部大概率做过，只是不公开。

## 接下来看什么

- **升级条件一（技术可行性，已满足）**：非 NVIDIA 硬件上的公开、带集中检验的基准。AgentKernelArena 07-03 已经满足，所以研究层按这一条升到确认，不再作为待观察项。
- **升级条件二（成本下降，待观察）**：出现一份把 agent 写算子和人写算子放在一起比的材料，至少包含人工工时和迁移成功率两项，来源不是卖芯片或卖 agent 的一方。出现则产业层之二从线索升到信号。**复查日 2027-12-18。** 固定比较条件是「人工工时对照 + 非当事方」。到期仍然没有：维持线索，在修订记录里写一句「一年内仍无人工工时对照」，不改层级也不删条目。
- **升级条件二的两个具体接口（深挖轮新增，比上面那条更可能先兑现）**：两篇论文的作者都自己写了下一步。NICAM 结论说正在准备 current NICAM dry dynamical core 的**第二次移植**；FESOM2 第 7.3 节提议用同一验证梯、同一生产配置比较 direct、两段式和 staged 三种工作流（"A controlled study should therefore compare at least three workflows"）。**先查这两处的新版本和仓库，再查 MOAT 有没有公开人审时长。** 验收必须同时含五项：同一任务、人工小时、数值成功判据、应用级性能、后续一次维护工作量——缺任何一项都不把「降本」升为确认。同团队第二次同口径复做，是目前唯一能把「个案」变成「趋势」的路径，因为不同模型、语言、硬件、验证门槛和代码规模不能拼成一条趋势线。
- **证伪条件**：两个基准中任一被发现有可系统利用的口径漏洞；或 T_b 公开后发现它本身偏慢，使倍数失真；或第三方在同样条件下复现失败。
- **要盯的材料**：SOL-ExecBench 的 T_b 是否公开；AgentKernelArena 的后续任务集和参评 agent；DeepSeek 在昇腾上的训练（不只推理）代码；任何一篇量化「移植一个模型需要多少人月」的材料。

## 可学的规律

- 一个大说法要先拆成「技术上做得到」和「经济上划得来」两条，再分别定级。这一题初稿把两条写成一条，结果是一层定低了、一层定高了。
- 「半年前不行、现在行」这种叙事，先去查半年前的同类材料。这一题里四月就有人做到了，所谓的进步其实是生成方式的差别。
- 凡是要写进升级条件的事，先当成「可能已经发生」搜一遍。这一题的第一条升级条件在五个月前就满足了。
- 检验器通过只是「测过」不是「证明」。原文写 "tested, not proved" 的时候，不要替它升级成保证。
- 基线定在哪里，比倍数本身重要。四根柱子分别对 PyTorch 参考实现、单 agent 优化过的 PyTorch、基准自设的 T_b、自家上一版模型生成的算子——倍数之间不可比。

## 对 Skills 的启示

- `write-report`：一个命题里如果同时含「做得到」和「划得来」，必须拆成两条分别定级，否则证据会互相借力。
- `independent-count`：厂商发布一个严格的公开基准，这件事本身不构成对它不利的证据——要看结论的方向。初稿给 SOL-ExecBench 写的「对自己不利，分量加一档」是误用。
- `trace-back`：倍数类数字要连「基线是什么」一起记；基线不公开时，在报告里写明外部无法独立验算。
- `scout`：升级条件先当已发生搜一遍，这一题是第四次命中。

## 用到的信息源

- 论文和基准：arXiv（2611.19230、2603.19173、2607.16241）、SOL-ExecBench 概览页（4.3/4.4/4.5/5.3 节原文）、AMD ROCm 博客 AgentKernelArena。
- 厂商博客：Cursor 04-14。
- 官方仓库：DeepInfer README（一手）。
- 中文媒体：量子位 12-17；RootData 引 ChainCatcher 12-15。
- 未核原件：KernelGuard 原表、国金证券 11-01 报告第 21 页、Code Metal 材料、IDC 原表、EvoKernel 仓库页。

## 没用到的

- CompoundingKernel 和 KernelGuard 的 PDF 全文：本轮只取到发布页和概览页。
- 无问芯穹 EvoInf 的实际运行：没有硬件，不能复现。
- 任何需要登录或付费的卖方研究。

## 看过但没采用

- 初稿自己写的「几何平均」和「比 torch.compile 快 11.2 倍」：前者发布页没写，后者是另一组条件。
- 各家芯片公司的发布会材料：全是自报性能，没有第三方基准。

## 修订记录

- 2026-12-19 · Claude · 初稿。
- 2026-12-19 · Codex (gpt-6.1-sol) 复核，14 条必须改。我逐条回原文核对后，采纳 12 条：命题拆成技术可行性与移植经济性（第 8 条）；4.40 倍的分母改为 209 道公开榜题、基线改为基准自设的 T_b、删掉「几何平均」和「对 PyTorch eager」（第 3 条）；删掉 11.2 倍和 0.39 那根柱子（第 4 条）；删掉「半年前明确做不到」，补 Cursor 04-14 的 149/235 与 1.38 倍（第 6 条）；删掉「上限由检验器决定」「骗不过的裁判」，改为 "Correctness is tested, not proved"（第 7 条）；KernelBench-Verified 与 CompoundingKernel 之间的因果说法删掉（第 5 条）；63.9% 由「不采用」改为「口径不同，不矛盾，未核原表」（第 9 条）；信号日由 12-17 改为 **07-03**，「移植成本下降」的信号日写未定（第 10 条）；独立性按命题重判，SOL-ExecBench 的「对自己不利加一档」收回，KernelBench-Verified 的作者单位补全（第 11 条）；DeepInfer 改用官方 README 一手，三个未包含部件写进来，读图数字降为转述（第 12 条）；升级条件拆成两条、第一条标为已满足、补复查日 2027-12-18（第 13 条）；KernelGuard 三个数字退出核心证据（第 14 条）。
- 同日 · 两条**没有照搬**：第 1 条里的国金证券 11-01 第 21 页和 Code Metal 原话，本轮未打开原件，所以共识腿判不成立的理由只用「拿不出被误读的原句」，不引这两条当证据；第 2 条对 EvoKernel README 的重新解读，本轮没有重新打开仓库页面，所以那一行改成「未独立核实」，既不采信复核的解读，也不再写成「README 自己否认排名」。
- 同日 · 研究层由信号升到**确认**（两家竞争厂商各自的公开基准 + 集中式评测器 + 第三方 agent 参评），产业层维持线索并写明缺的是人工工时对照，共识腿判**不成立**。
- 2026-12-20 · Claude · 并入 Mac 本机 Kimi 12-19 回填的句内链接 17 处（Mac 核对：去掉链接后正文逐字一致、无新 URL）。另一处（「DeepSeek 比的是自己上一版」挂 rootdata 转载页）不并：那句讲的是 DeepSeek 自己的评测口径，不挂二手页。SOL-ExecBench 两处链接统一为 arxiv.org 摘要页，不用 alphaxiv 的 .md 地址。

- 2026-12-24 · Claude · 深挖轮终审（本轮只深挖一层：换芯片的软件迁移成本有没有可测下降）。**产业层拆成两格**：「公开的应用级迁移与再次换机个案」＝**确认**（FESOM2 与 NICAM 两个互不相关的学术团队各自公开了提交日或活跃日、数值验收和端到端性能，AMD 的 MOAT 另有上游合入的 PR——确认的是这些个案已经发生，不是整个行业成本已降）；「迁移成本正在下降」＝**线索**。**撤回半句**：初稿写「没有任何一份材料给出人工工时、迁移成功率或端到端性能的对照」——人工工时那半句成立（NICAM 作者逐字确认 "We did not record human working hours"），但迁移成功率与端到端性能的对照已经存在，这半句撤回。标题与 one_line 一并改写，避免把「没人测过端到端」和「没测出降本趋势」混成一句。研究层、投资层与共识腿不动：新证据回答的是迁移个案和成本计量，不自动证明 CUDA 护城河变化。**新增一节**写三组材料和三条反例，每一处都标明计时口径：MOAT 的 146/299 小时是机器 wall-clock 不是人工工时，FESOM2 的 10+7 是「有提交日」不是出勤日，NICAM 的 23 个活跃日不含纯人审与集群工作日、5,589.2 美元是 API 标价等价而非订阅实付；MI300A 的 52.6 秒与 GH200 的 47.3 秒共用 GH200 上的 Fortran 参照，差额不能全归软件；LUMI 日志里 8.70 对 3.36 秒/步是 AMD 上启用驻留路径的收益，不是 AMD 对 NVIDIA 的倍数。**升级条件二补了两个更可能先兑现的接口**：NICAM 作者自述正在准备 dry dynamical core 的第二次移植，FESOM2 第 7.3 节提议三种工作流的对照研究，验收要同时含同一任务、人工小时、数值判据、应用级性能、后续维护工作量五项。**一处日期没有采用**：深挖件给 FastGeodis PR #68 标的打开日与 TornadoVM 的 `adopted_at` 同为 2026-08-07，本轮没有回原件核，所以报告里只写它的 diff 规模与未合入状态，不写日期。**检索范围如实写**：为找人工工时做过 Google News、Bing、arXiv 共十余组检索，结果只支持「本轮未找到同任务人工小时对照」，不支持「没有人测过」。原件均在复核一侧打开，标「复核核到、我未自开」。
