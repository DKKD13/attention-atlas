# 来源台账 · peer-review-llm-policy

## 本轮打开过原文

- 2026-03-18（3-26 更新） · https://blog.icml.cc/2026/03/18/
  用来证明：下限、方法、代价。795 条（约 1%）、506 位适用 Policy A 的评审人、每条人工复核、51 人在过半评审里如此、桌拒 497 篇（对应 398 位互评评审人，另 108 位不是在审投稿的互评人）、17 万条短语词典、截止前测试多数模型命中率 80% 以上、族系误报概率 0.0001、对评审质量与意图不作判断。

- v1 2026-03-20（v2 2026-06-23） · https://arxiv.org/abs/2603.20450 ，正文取自 https://arxiv.org/pdf/2603.20450
  标题「Policies Permitting LLM Use for Polishing Peer Reviews Are Currently Not Enforceable」，作者 Saha / Juneja / Chaudhuri / Sajeevan / Shah / Pruthi。
  用来证明：检测器分不开「润色」与「生成」。表 2 说明句「Hence, Polishing-only policies are currently not enforceable.」；难子集 Pangram 97.0 / 3.1、GPTZero 96.0 / 3.4、Fast-DetectGPT 72.1 / 4.6、Binoculars 21.6 / 0.1；完全禁用政策下漏报 Pangram 74.7%、GPTZero 10.5%；去 AI 味后（仅易子集）Pangram 检出 100→44.6、GPTZero 误伤 3.0→65.6；人写样本取自 PeerRead 3,499 条；EMNLP 2025 政策原话可用于 "paraphrasing, grammatical checks and proof-reading, but not for" 评审内容；按 NeurIPS 7.5 万条 × 3% 推算约 2,250 次错误指控。

- 2026-03-31 · https://blog.iclr.cc/2026/03/31/a-retrospective-on-the
  用来证明：会议自己没有公布这个数。原文「While systems exist for detecting LLM-generated content, their accuracy is far from perfect」「we did not want to penalize cases where an LLM was used to assist with writing」；对全部评审跑了两个检测器但未给命中数、未点名工具；名单只给领域主席，「consider this analysis as an aspect of review quality」；处罚口径是反复被标记为低质量评审的人会被移出评审池。

- 2025-11-18 · https://www.pangram.com/blog/pangram-predicts-21-of-iclr-reviews-are-ai-generated
  用来证明：21% 的一手出处与口径。原文「Pangram analyzed every paper and peer review submitted to ICLR and found 21% of reviews show signs of being AI-generated.」；15,899 条完全生成；五档；「19,000 papers and 70,000 reviews」；「overall false positive rate is 1 in 10,000 on test set documents」；「While Pangram's false positive rate is extremely low, it is non-zero.」；经 OpenReview API 下载 PDF 与 notes；用于桌拒或处罚前应先验证可靠性。
  我的计算：15,899 ÷ 21% ≈ 75,710，与页面写的 7 万对不上。

- 2025 年 9 月 · https://www.nber.org/system/files/working_papers/w34223/w34223.pdf
  「Artificial Writing and Automated Detection」，Jabarian 与 Imas，芝加哥大学布斯商学院 / NBER，工作论文 34223。
  用来纠正那处转述：表 B.2 里的 0.2222 是**漏报**率（50 词以下短文本、Claude Opus 4 的新闻语料），不是误报率，也不是平均值；中长文本上 Pangram 的误报率 0.0000–0.0075；语料为 1,992 条人写样本、六类来源。

- 2025-11-23 · https://r02b.github.io/llm_generated_reviews_iclr
  用来证明：21% 只数五档里的「完全生成」那一档；检测只作分流信号；作者 Noga H. Rotman。

- 2026-05-24 · https://blog.pebblous.ai/report/iclr-2026-ai-peer-review-crisis/en/
  用来指认两处错误：把厂商发布说成在 ICLR 回顾「Days later」之后（实际早四个多月）；把 0.2222 写成「Stanford evaluation: Average 22% FP」（机构错、方向错）。该页同时自标「vendor claim」与「a time-buying tool, not a permanent fix」，所以不能当作「有人因此误判」的例子。标题分母 76,139 与正文 75,800 不一致。

- https://iclr.cc/FAQ/LLM
  用来证明：ICLR 的政策是「允许润色但必须披露」，生成整份评审属潜在道德准则违规，后果可至桌拒该评审人的全部投稿。

## 未重开 / 未独立核实

- ICLR 2025-11-19 的回应原文（时间线引用了，本轮未开）。
- ICLR 2026 Fact Sheet（76,139 这个分母的一手出处）。
- arXiv 2611.26286（评审同质化）、2605.03202（反对未经严格评测就自动化评审）：相邻选题，未开。
- LessWrong 上质疑该检测厂商的帖子：未开。
- 2603.20450 正文的最后约 1.9 万字符（附录末尾）未读，所以「没有专门的限制一节」这个判断只覆盖已读部分。

## 打不开

- 本轮无。
