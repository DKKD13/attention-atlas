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

## 打不开

- https://api.semanticscholar.org/graph/v1/paper/arXiv:2504.13837 · 本机网络策略拒绝该域名（403）· 引用量没取到，报告里不写引用量。
