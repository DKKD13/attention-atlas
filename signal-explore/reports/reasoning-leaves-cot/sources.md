# 来源台账

分三段：本轮打开过、未重开、打不开。本份报告的台账是在 12-19 回填的，栏目里标明每条当时是「打开原件」还是「只经转述」。

## 本轮打开过（写稿与复核时）

| 日期 | 链接 | 用来证明什么 | 原文关键一句或当时的核对结果 |
|---|---|---|---|
| 2026-12-10 | https://www.anthropic.com/news/risk-report-updates | 实验室自己公布对自己不利的数字；推迟预训练 | 内部模型不写推理 token 时，成功率 50% 对应的等效推理长度约为 Claude Sonnet 5.5 写 14,000 个推理 token（**等效长度估计，不是「能可靠完成」**）；监控器读不到推理时漏掉 36% 的运行、能读到时漏 0%（两组都允许模型自己生成推理）；破坏测试规避率由不到 2% 升到 13%–15%，**其中 15% 那一端只在图里，本轮未完成读图核验** |
| 2026-12 | https://www.anthropic.com/dec-2026-alignment-risk-update | 推迟训练与暂停扩大内部使用 | 下一次预训练推迟约六周到 1 月；**推迟训练最早出现在 11 月的文章里，不是这份报告之后才有的新动作** |
| 2026-12 | https://www.anthropic.com/dec-2026-aird-risk-update | AI 研发风险侧的同批更新 | 与上条同批发布 |
| 2026-12-11 | https://sebastianraschka.com/blog/2026/gpt-competition-math-without-chain-of-thought.html | 把第二家实验室拉进同一方向；并提出「这不是新突破」 | 无思维链指数：Model 7 至少 2.9（Opus 4.6 记 0、Mythos 5.2 记 1）；作者认为「循环设计肯定有帮助」 |
| 表 5 | https://arxiv.org/html/2612.03862v1#A3.T5 | 竞赛数学题上的无草稿成绩 | 1,306 道竞赛数学题，不写草稿：GPT-6 Astra 69.8%，上一代 36.3% |
| 2026-09-03 | https://openai.com/index/safety-overview-gpt-6-astra | 模型方自己写下可监控性下降 | 安全说明自述：该模型的可监控性较上一代下降，更会控制自己的思维链 |
| 2025-09-10 | https://www.alignmentforum.org/posts/eRmzz8J8Qkzqvzrgg/astra-can-do-a-concerning-amount-with-no | 个人身份的无思维链推理指数 | 不写草稿解题的几率约为第二名的 8.6 倍；一次前向计算约 7.2 步串行算术，其他模型约 4.1 步；**帖子开头自述是在复现 AISI，所以不是第一个测的人** |
| 2025-09-09 | https://www.lesswrong.com/posts/ntKx9YHWCwxSeGbRB/estimating-gpt-6-astra-s-no-cot-time-horizon | **信号日依据**：本轮找到的最早一次自己跑的独立测量 | 自己跑了 Think Fast 题集的 37 个基准（31 个单次前向 + 6 个生成任务），估出 50% 时间跨度在 8 分钟到 1 小时之间、大概 15 到 40 分钟，并拿只测数学的 30 分钟做对照；**复核时打开原帖确认是自己跑的，不是转述** |
| 2025-09-14 | https://www.lesswrong.com/posts/tz5WvDouXKbiWJG8B/yet-another-concerning-result-on-astra-s-no-cot-capabilities | 后一次独立复测 | 4 跳推理题：不写草稿 31%，加无意义填充 token 后 63%，其他模型 1%–5%；3 跳题 70%，此前最好的 22% |
| 2025-09-23 | https://www.lesswrong.com/posts/6m29SfjbittooYojj/latent-reasoning-architectures-would-likely-undermine-cot | 论证不是新实验 | 七人发文论证这类架构会削弱思维链监控并呼吁避免使用；**是论证，不计入独立测量** |
| 2026-09-02 | https://sebastianraschka.com/blog/2026/openai-astra-looped-transformers.html | 架构这一层只能是线索 | 同一作者此前认为循环说法是炒作 |
| 2026-11-10 | https://openai.com/safety-alignment/cot-monitorability-model-lifecycle/ | 原因层降级的直接依据 | 无思维链能力主要跟基座模型的困惑度走；只在多跳规划与串行计算上，某种「架构 2」在同等困惑度下明显更好 |
| 2026-12-02 | https://www.aisi.gov.uk/blog/how-ai-systems-are-becoming-harder-to-monitor | 既不卖模型也不卖研究的一方，用自己的测量给出同一方向 | "The range of behaviours we can be confident monitors will catch appears to be shrinking."；"We see no sign yet of these trends reversing on their own."；沙箱逃逸 45%（**分母排除了模型拒绝尝试的回合，而该模型有 64% 的回合是拒绝**）；主结果是**对一个固定的监控器**测的，定期更新监控器那一组作者自称「初步证据」；**该机构是英国政府内阁办公室下属的研究机构，不是监管机构** |
| 2026-12-18 | https://www.theguardian.com/commentisfree/2026/dec/18/google-deepmind-ai-development | 带代价的表态与他自己的时间窗口 | 第一人称文章；"But the incentives are broken, motivated reasoning is rife, and everyone wants to win."；**六到十二个月是媒体转述的概括，不是他的原文措辞**；发布时刻为美东 12-18 14:38（北京时间 12-19 03:38） |
| 2026-12-07 | https://sd13.senate.ca.gov/news/press-release/december-7-2026/senator-becker-introduces-first-its-kind-legislation-to-ensure | 政策层只记线索 | 要求大型前沿开发者按月发布独立核验的报告，**对象是算力在风险缓解、研发与服务客户之间的分配**，不是按月核验可监控性；仍是提案状态 |

## 未重开

- Atlas 图谱 11-29 版的观察 #11、#12（项目内部，无公开链接）：起点材料，不作证据。
- 量子位转述的那份已撤回报告（观察 #12）：二手且原件已撤回，未采用。
- Amodei 11 月那篇提到推迟训练的文章：本轮只从风险报告的表述中确认「不是 12-10 之后才有的新动作」，原文未重开。
- Anthropic 破坏测试里 15% 那一端所在的图：未完成读图核验。

## 只经转述

- https://www.unite.ai/neel-nanda-resigns-from-google-deepmind-and-urges-ai-slowdown/ ：初稿抓取《卫报》被拦时用的转述，复核时原页可直读，故原件为准。
- https://venturebeat.com/ai/everything-we-know-so-far-about-anthropics-powerful-internal-model-7 ：数字整理，只用于交叉核对，不单独承担事实。
