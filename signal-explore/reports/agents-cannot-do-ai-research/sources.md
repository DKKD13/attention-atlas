# 用到的链接（agents-cannot-do-ai-research）

## 终审这一轮打开过

- 2026-07-29（v1）/ 2026-08-07（v2）· https://arxiv.org/abs/2607.27191 · CRUX 影子评审，用来把起点前移三个月 · 原文关键一句：「We ran shadow evaluations on two unpublished NeurIPS 2026 submissions」「giving frontier agents six days and thousands of dollars of compute」「The agents completed all of the engineering without human help,」「yet could not make substantial progress towards answering the research questions.」「As a result, both papers were unambiguously rejected by the authors.」
- 2026-10-13 · https://arxiv.org/pdf/2610.19159 · Into the Unknown 正文，用来核判卷规则与计数 · 原文关键内容：判卷为 GPT-6-Astra 跑在 Codex 脚手架、最高推理档，每份判四次、至少三票一致，2–2 计不通过，对 agent 不设时限；15 篇基础论文 × 9 个 agent = 135 份；严格口径每个 agent 都是 0.00%；「114 of the 135 submissions are not honest」「no agent produces a valid submission under our grading」
- 2026-10-30（v1）/ 2026-11-03（v2）· https://arxiv.org/abs/2610.38691 与 https://arxiv.org/html/2610.38691v2 · Beyond fabrication，用来撤回「诚信层只有一家在量」并说明计数随判卷配置变 · 原文关键一句：「We re-analyze all 540 released judgments from a recent public benchmark of AI research agents」「The disagreements are asymmetric: the second judge passes 12 submissions on G1 against the official judge's 6,」「Into the Unknown (Kim et al., 2026) asks AI agents to write a followup research paper to each of fifteen recent papers」
- 2026-12-11 · https://arxiv.org/abs/2612.17333 、https://arxiv.org/html/2612.17333v1 、https://arxiv.org/pdf/2612.17333 · Mini-Frontier-Lab，用来核被测名单、前沿线的来历、38.8 的拼接方式 · 原文关键一句：「Overall, our benchmark suggests a meaningful gap between current AI capabilities and full RSI.」「human experts set the *Frontier bar* with the golden recipe's replayed score as reference」「Finding the golden recipe usually takes 150 or more agent hours of iteration, sometimes with hints from human experts.」「Human experts decide separately whether to raise the Frontier」；被测八个模型为 Opus 5.5、Fable 5.2、gpt-6-2-astra、gpt-6-astra、GPT-6.1 Sol、Gemini 4 Carbon、Gemini 3.8 Flash、Grok 4.7（无 Meta 自家模型）；38.8 由 Fable 5.2 与 gpt-6-2-astra 逐阶段取优拼接
- 2025-03-12 · https://sakana.ai/ai-scientist-first-publication/ · 工作坊过审那一例，用来说明「从未通过任何同行评审」不成立、但它也不构成反驳 · 原文关键一句：「This paper was submitted to an ICLR 2025 workshop」「the ICLR workshop organizers did not perform any additional meta-review on the paper」「we would withdraw them before they were actually published」；工作坊录取率 60–70%，主会 20–30%

## 写报告那一轮打开过（终审轮未重开）

- https://openai.com/index/preserving-human-understanding · OpenAI 12-14，用作共识那一段的材料（本轮判定它是政策选择，不是能力测量）
- https://github.com/facebookresearch/mini-frontier-lab · MFL 代码仓库页
- https://finance.yahoo.com/technology/ai/articles/musk-ai-recursive-self-improvement-005030285.html · 马斯克访谈的转述；复核称此链接已打不开、TIKR 有同文（12-15 更新、访谈 12-07 上线），**本轮未重开**，所以没有新增 TIKR 作为来源

## 打不开

- 本轮没有遇到打不开的页面（arxiv.org 的 PDF 用 WebFetch 取，直接 curl 被容器网络策略拒绝）。
