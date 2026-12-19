# 用到的链接（peer-review-llm-policy）

## 本轮打开过

- 2025-11-18 · https://www.pangram.com/blog/pangram-predicts-21-of-iclr-reviews-are-ai-generated · 21% 的一手出处 · 原文关键一句：「Pangram analyzed every paper and peer review submitted to ICLR and found 21% of reviews show signs of being AI-generated.」「While Pangram's false positive rate is extremely low, it is non-zero.」「overall false positive rate is 1 in 10,000 on test set documents」；五档分类，15,899 条落在「完全由 AI 生成」；页面写「19,000 papers and 70,000 reviews」，而 15,899 ÷ 21% ≈ 75,710（我的计算）。
- 2026-03-18（含 03-26 更新） · https://blog.icml.cc/2026/03/18/ · ICML 的水印执法 · 逐字：「the reviewer used an LLM at some point when composing the review」「we are not making a judgment call about the quality of flagged reviews or the reviewers' intentions」；795 条命中、506 位评审人、约占全部评审 1%、51 人过半、桌拒 497 篇（约投稿 2%，对应 398 位互评评审人）、17 万条短语词典、族系误报概率 0.0001；署名为程序主席 Alekh Agarwal、Miroslav Dudik、Sharon Li、Martin Jaggi，科学诚信主席 Nihar B. Shah，传播主席 Katherine Gorman、Gautam Kamath。
- 2026-09-16 · https://arxiv.org/html/2609.19420v1 · 《Use and Effects of LLMs in Peer Review: A Randomized Experiment and Survey at ICML 2026》 · 中间那一段的唯一测量 · 作者 Sunnie S. Y. Kim、Wesley Hanwen Deng、Jennifer Wortman Vaughan、Buxin Su、Weijie Su、Alekh Agarwal、Sharon Li、Martin Jaggi、Daniel G. Goldstein、Nihar B. Shah、Miroslav Dudík（Microsoft Research NY、宾夕法尼亚大学、Google Research、威斯康星大学麦迪逊分校、EPFL、CMU）——**其中五位与上一条公告署名重合**；匿名事后问卷 1,486 份；保守（禁用）组自报用过 22.5%、未用 77.5%、有过不允许的用法 22.5%，宽松组 91.5% / 8.5% / 36.5%；Pangram 抽样（800 + 500 + 500 条，标签 human-written / AI-generated / mixed）判「完全人写」保守组 52.2%、宽松组 37.0%（随机化子样本 48.2% / 35.4%）。**本轮只读到网页版前十万字符**，§5.2.1 的细分图与 §5.3 的局限一节未读到。
- 2026-12-04 · https://blog.neurips.cc/2026/12/04/reflections-on-the-neurips-2026-evaluations-datasets-track/ · 信号日的依据 · 关键内容：投稿 PDF 内埋隐藏提示注入，只标记评审或元评审中**完整出现**水印（即输出几乎未经改动）者，由赛道主席逐条人工复核以排除只是提到水印存在的情形；确认 8 位领域主席（约 2.1%）与 25 位评审人（约 0.7%）违规，涉及 33 条评审、12 条元评审；其中 10 人同时是该赛道作者，导致 8 篇桌拒，其中两篇本会被接收；该赛道评审过程不允许使用大模型。赛道主席为 Konstantina Palla、Joaquin Vanschoren、Jessica Schrouff、Alexandre Drouin、Lijun Wu。
- v1 2026-03-20 / v2 2026-06-23 · https://arxiv.org/html/2603.20450v2 · 检测器可执行性 · 关键内容：表 2 分易、难两个子集，每个子集给 AI-BP / AI-EP / AI-HI 的真阳性率与 H-AI 的假阳性率，末列为纯人写评审的假阳性率；**97.0（Pangram 3.0）/ 96.0（GPTZero）/ 72.1（Fast-DetectGPT 无论文上下文，带上下文 75.3）/ 21.6（Binoculars 无上下文，带上下文 20.5）全部是难子集 AI-BP 列**，AI-BP 指只把论文与会议官方评审指引喂给模型、评审人不贡献任何内容；难子集 H-AI 假阳性率 Pangram 3.1%、GPTZero 3.4%（易子集均 3.0%；按润色所用模型不同，Pangram 在 1.3%–5.5% 之间，GPTZero 对 Qwen-3-30B 为 9.2%）；表 2 说明里逐字「Hence, Polishing-only policies are currently not enforceable.」；完全禁用政策下润色稿被判为 Human 的漏报率 Pangram 74.7%、GPTZero 10.5%；§4.2 的对抗改写（Undetectable AI）**只在易子集上报**，Pangram 检出 100% → 44.6%，GPTZero 误伤 3.0% → 65.6%；约 2,250 次错误指控是按 7.5 万条 × 3% 的推算。**本轮读到网页版前十万字符。**
- 无日期 · https://iclr.cc/Conferences/2027/AIPolicyForReviewers · 留痕式政策已落地 · 逐字：「you will be required to report your original, self-written paper assessment, and any LM interactions」；允许「有限而负责任地」辅助撰写，披露强制，评审表单内设文本框，违规可导致纪律处分（含桌拒该评审人自己的投稿）。
- 2026-03-31 · https://blog.iclr.cc/2026/03/31/a-retrospective-on-the · 会议自己没有公布这个数 · 原文关键一句：「While systems exist for detecting LLM-generated content, their accuracy is far from perfect」「we did not want to penalize cases where an LLM was used to assist with writing」；对全部评审跑了两个检测器但未给命中数、未点名工具，只把「两个检测器都判为完全由 LLM 生成」的名单交给领域主席。
- 2026-05-24 · https://blog.pebblous.ai/report/iclr-2026-ai-peer-review-crisis/en/ · 共识腿材料 · §3.4 表六行，其中「GPTZero (Stanford evaluation)｜Average 22% FP｜Multi-genre text, external evaluation｜Stanford evaluation」——**主体是 GPTZero，来源栏无年份、无作者、无链接**；同表另有「Pangram EditLens｜FP 1 / 100,000｜…(vendor claim)｜Pangram Labs (2026)」与「GPTZero (self-benchmark)｜99.39% accuracy, 0.00% FP｜Vendor claim, no independent verification」；页面确实把两处标为 vendor claim。它另写检测厂商发布在 ICLR 回顾「Days later」之后——**这一处是错的**，厂商页面是 2025-11-18。
- 2025 年 9 月 · https://www.nber.org/system/files/working_papers/w34223/w34223.pdf · 检测器误报与漏报的学术测量 · 关键内容：表 B.2 里的 0.2222 是 **Pangram** 在 50 词以下短文本、某一模型某一类语料上的**漏报**率；中长文本上 Pangram 的误报率为 0.0000 到 0.0075；作者 Jabarian 与 Imas（芝加哥大学布斯商学院），**不是斯坦福**。
- 2025-11-23 · https://r02b.github.io/llm_generated_reviews_iclr · 独立研究者对厂商数据的梳理 · 要点：21% 只数五档里的「完全生成」那一档；主张检测结果只应作分流信号。
- 2025-11-19 · https://blog.iclr.cc/2025/11/19/iclr-2026-response-to-llm-generated-papers-and-reviews/ · 时间线上的一点。

## 未重开

- arXiv 2609.19420v1 的后两万字符（§5.2.1 细分图、§5.3 局限）。
- arXiv 2603.20450v2 的后两万字符。
- 被引作「Stanford evaluation」的那份原件：本轮没有找到。
- ICLR 2026 Fact Sheet、LessWrong 上质疑该检测厂商的帖子：未开。

## 打不开

- 本轮没有遇到被容器策略拒绝的域名（arxiv.org、blog.icml.cc、blog.neurips.cc、iclr.cc、nber.org 均可取）。

## 检索范围

- 本轮按「ICML LLM reviewer policy watermark」「ICLR AI policy for reviewers 2027」「NeurIPS unauthorized LLM use reviewers」「randomized experiment LLM peer review ICML survey」等词检索。凡是只在检索结果标题里见过的，都记在「未重开」或正文的「没用到的」里。
