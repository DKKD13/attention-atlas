# 用到的链接（rl-beyond-base-measurement）

## 本轮打开过

- 2025-04-18（v1）/ 2025-11-24（v5）· https://arxiv.org/abs/2504.13837 · 原结论的出处，用来核版本历史、作者、摘要原句 · 原文关键一句：「Surprisingly, we find that the current training setup does not elicit fundamentally new reasoning patterns.」「the observed reasoning abilities originate from and are bounded by the base model」「current RLVR methods have not yet realized the potential of RL to elicit truly novel reasoning abilities in LLMs」
- 2025-11-24 · https://arxiv.org/html/2504.13837v5 · 原论文正文，用来核评测上限、采样数、有没有报告不确定性 · 原文关键一句：「allowing a maximum generation of 16,384 tokens」「We set the maximum rollout length to 8,192 tokens」「we use n = 128 for MATH500, Minerva, and GSM8K, and n = 1024 for AMC23 and AIME24.」「With this formulation, we can easily estimate pass@k with low variance across all k ≤ n.」
- 2025-05-30 · https://arxiv.org/abs/2505.24864 · ProRL，用来证明同期存在方向相反的结论 · 原文关键一句：「prolonged RL (ProRL) training can uncover novel reasoning strategies that are inaccessible to base models」「including scenarios where base models fail entirely regardless of the number of attempts」
- 2026-09-18（v1）/ 2026-11-03（v3）· https://arxiv.org/abs/2609.22547 · 配对推断那份预印本的摘要页，用来核版本、作者、摘要 · 原文关键一句：「Because adjacent pass@k estimates reuse generations, pointwise error bars cannot establish a crossover.」「asymmetric truncation can create, mask, or reverse crossovers.」
- 2026-11-03 · https://arxiv.org/html/2609.22547v3 · 该预印本正文（分三段读：开头、40,000、100,000 偏移），用来核九检查点结果、32k 题集数值、2%–3%、限定段 · 原文关键一句：「we first evaluate nine public RLVR checkpoints paired with their exact base models on a shared 1,000-prompt pool」「Only Qwen2.5-7B narrowly clears the per-pair band threshold before multiplicity adjustment」「neither meets the simultaneous confidence-band criterion」「Most visually reported crossovers at standard token limits (3k-16k) are not statistically established at typical sample sizes」「a small minority (2%–3%) of base-solved prompts are locked into repeating an incorrect modal answer.」「base models and RLVR models truncate at the per-response token limit at sharply different rates.」「Our statistically supported public crossovers are established at a 32k-token limit on mathematical competition problems;」
- 快照为本轮取页当时 · https://huggingface.co/papers/2504.13837 · 热度计数，用来证明传播广度 · 原文关键一句：无（页面计数：141 赞、2025-04-21 当日第一、20 个合集、0 个模型、GitHub 357）

## 未重开

- 该预印本点名的 Zhou 2026 与 Strozzi 2026：本轮未打开，所以报告里没有指认任何人误读。
- ProRL 的 NeurIPS 2025 版本 PDF：只开了 arXiv 摘要页，会议版未核。
- 原论文的 NeurIPS/ACM 收录页（dl.acm.org）：抓取报 client_error，未取到，报告里因此不写会议收录。

## 终审轮（12-19）新打开或新核到的

- 2026-12-17 08:03:41 UTC · https://arxiv.org/abs/2612.28138 · 信号日依据：第二位作者的独立配对推断 · 标题 Finite-Sample Inference for Pass@k Differences on Fixed Language Model Benchmarks，作者 Yen-hsuan Tseng（页面未给机构），stat.ML，v1 60 KB；摘要给出同一套 1,060 道公开数学题、每模型 128 次尝试上的同时 95% 下界：独立运行下 k = 1 到 10 为正、允许跨模型任意相依下 k = 1 到 8 为正，并写明未确立大 k 处的落后；附带文件含 counts/rl.jsonl 与 counts/base.jsonl（摘要本身没有点名 RLVR）
- 本轮重开 · https://arxiv.org/html/2609.22547v3 · 核 Codex 的 12 条 · 作者栏 Chen Yang, Department of Statistics, Texas A&M University；表 1 九个检查点各自预算 3k–16k（LUFFY-1.5B 在 3k，DeepScaleR-1.5B 与 ProRL-1.5B 另有 8k/16k/32k），7B 行（AceReason-Nemotron-7B、Skywork-OR1-7B，32k）带 dominance p 与首次落后区间；1,000 题 = 500 MATH-500 + 500 DeepScaleR 训练题，1,060 题 = 去重竞赛题（OlympiadBench、Gaokao-2023-EN、AMC 2023、AIME 2024），32k、n = 128、排除训练重叠；§3.3 并排比较逐点检验 + Bonferroni（ProRL-16k 设计下 size .015、power .11）与共享乘子（size .052、power .22）；33/1060 = 3.1% 的分母是全部题数，而正文写的是 base-solved prompts；**该版只有 6.1 与 6.2 两个小节，正文与表 3 都没有引 Tseng 那篇（v3 发布于 2026-11-03，早于 2612.28138）**
- 本轮重开 · https://arxiv.org/html/2504.13837v5 · 核 8,192 的措辞与摘要限定 · 第 4.3 节逐字 "We set the maximum rollout length to 8,192 tokens"（复核转述的被动句 "The maximum rollout length is set to…" 本轮核不到）；第 3 节 maximum generation 16,384 tokens；摘要末段把目前这套 RLVR 做法与未来范式（持续扩展、多轮智能体与环境交互）分开写
- 本轮重开 · https://huggingface.co/papers/2504.13837 · 核热度计数的归期 · 页面标 Published on Apr 18, 2025、Submitted by Yang Yue on Apr 21, 2025，赞数 141 是打开页面时显示的累计数；页面上没有核到「当日榜第一」
- 本轮重开 · https://arxiv.org/abs/2609.22547 · 版本历史 · v1 2026-09-18 20:03:44 UTC、v2 2026-09-25 22:11:29 UTC、v3 2026-11-03 07:12:05 UTC（本轮取到的副本截至 2026-11-22，不排除此后有新版本）

## 打不开

- https://api.semanticscholar.org/graph/v1/paper/arXiv:2504.13837 · 本机网络策略拒绝该域名（403）· 引用量没取到，报告里不写引用量。
