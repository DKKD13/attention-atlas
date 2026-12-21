# 来源台账：sx-01 预训练损失重新下降

## 打开过的

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2026-11-22 | [OpenAI《Perplexity and Intelligence》](https://openai.com/index/perplexity-and-intelligence) | 量的是什么、GPT-3.5 与 GPT-4 的读数、0.8 与 0.76 的节点、0.68 到 0.70 的预期 | 「sourced from our internal codebase」；公布内部读数「gives competitors a clearer picture of where we stand」 |
| 2026-12-04 | [Anthropic《Measuring model capabilities for pacing the frontier》](https://www.anthropic.com/research/measuring-capabilities-pacing-frontier) | Claude 曲线、对 OpenAI 中段的读数、AECI 对照、10²⁶ FLOPs、METR 的 4 到 10 倍 | 强化学习带来「large gains in capability」而损失「almost no change」；「Each lab measures loss on its own codebase.」 |
| 2026-12-10 | [Anthropic 风险报告更新](https://www.anthropic.com/news/risk-report-updates) | 下一次前沿预训练推迟到 1 月 | 工具返回的是转述：推迟到 1 月以加强权重安全与对齐质量，小规模研发与后训练不停 |
| 2026-12-18 | [Anthropic《Expanding our safeguards on AI research》](https://www.anthropic.com/news/expanding-safeguards-ai-research) | 五类被拦请求、适用范围、退回旧模型、内部豁免 | 「will apply to all users by default」；「Our internal research models do not have these limits」 |
| 2026-11-22 | [Raschka《Pre-training is (still) not plateauing》](https://sebastianraschka.com/blog/2026/pretraining-is-still-not-plateauing.html) | 研究员对尺子的解释与要求 | 「log-perplexity, which is a next-token prediction metric (not a task-solving success metric)」 |
| 2026-11-23 | [Lucas Beyer 的帖子](https://x.com/giffmana/status/2124765224334934187) | 留出代码里智能体代码比例的质疑。经资料库读到，原帖没有另行打开 | 资料库图谱转述：不同留出代码库的智能体与人写比例可能是混杂因素 |
| 2026-11-24 | [Mercor《A simple proxy for perplexity》](https://www.mercor.com/blog/a-simple-proxy-for-perplexity/) | Jason Wei 的六基准代理。链接来自检索结果，正文经资料库的原帖读到 | 资料库图谱转述：1,700 题子集跑 GPT-6.2 Astra 自报成本 7 美元 |
| 2026-12-04 | [Anthropic 发布帖（Sasha Rush、Lucas Beyer 转发）](https://www.anthropic.com/research/measuring-capabilities-pacing-frontier) | 研究员层在当天看到 | 「OpenAI's @merettm recently shared the pretraining loss trend for their models. Now our Chief Science Officer, Jared Kaplan, is sharing ours.」 |

## 资料库条目（没有外链）

| 日期 | 条目 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2026-11-30 | Zvi《OpenAI Shares Perplexity As Measure of Intelligence》，a:13fff7672570 | 对 OpenAI 原图的逐点解读；微软 0.819 的转引 | 「there was little difference in pretraining between GPT-4 and GPT-5.2, almost three years later」；「Its log-perplexity is 0.819」 |
| 2026-12-09 | Zvi《Exploring Perplexity and How to Pace the Frontier》，a:0a4a7a62903d | Kaplan 原话的英文转引 | 「What is meaningful are the shapes of the graphs.」 |
| 2026-12-05 | 量子位《Claude预训练loss曲线公开！烧掉的算力远低预期》，a:5e637bc432df | Fable 5.2 前后三个未公开模型的点 | 「至少两款未公开模型的预训练Loss低于Fable 5.2」 |
| 2026-12-14 | 资料库图谱对象「跨实验室 base-model perplexity 评测协议」 | 11-22 到 12-09 的逐日记录与各方立场 | 无 |

## 只看到标题、没有打开正文

| 日期 | 链接 | 用来证明什么 | 备注 |
|---|---|---|---|
| 2026-08 | [The Next Web：Google 把 AI 的重心从伦敦移到加州](https://thenextweb.com/news/google-ai-power-london-california-kavukcuoglu-hassabis) | 拾象关于 Google 组织调整的说法有公开报道 | 只核到标题 |
| 2026-08 | [Computerworld：Google 把 AI 团队并入 DeepMind 以扩大算力](https://www.computerworld.com/article/2093631/google-consolidates-ai-teams-into-deepmind-to-scale-capacity.html) | 同上 | 只核到标题 |
