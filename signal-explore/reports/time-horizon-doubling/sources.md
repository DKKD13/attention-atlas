# 用到的链接（time-horizon-doubling）

## 本轮打开过

- 2025-03-18（v1）/ 2026-07-10（修订）· https://arxiv.org/abs/2503.14499 · 原始口径，用来核「七个月」的年份范围与限定 · 原文关键一句：「has been doubling approximately every seven months since 2019」「though the trend may have accelerated in 2024.」
- 2026-11-20 · https://metr.org/blog/2026-11-20-q4-2026-capability-update/ · 季度更新（正文 + Background + 附录 B + 附录 E，分段读：开头、偏移 20,000、偏移 100,000，合计覆盖约十二万字符的全部两段）· 原文关键一句：「doubling roughly every 3.61 months (95% CI 2.08-4.94), or 110 days」「40 h (13–2645)」（GPT-6 Astra，附录 B）「39 h (12–1253)」（Opus 5.5）「Within a year, models had saturated the TH1.1 suite.」「Unlike our earlier suites, TH2 includes some tasks that are manually graded by humans」「Because our new tasks are far harder than those in our original suite」「We defined (score, time) points for 34 of the 36 new tasks」「Human baselines are directly used for only 9% of our estimates for how long it takes a human to complete the task.」（Background）；TH1.1 题集 **222 道**，含 SWAA、HCAST、RE-Bench；附录 B Figure 20 图注「Short TH1.1 tasks (under 10 minutes) are included to help constrain the fits.」；稳健性检查第 1 项给人类用时乘随机噪声后翻倍时间仍接近，整体结论「most modelling choices do not result in large changes to our ability estimates」；Figure 26 后那张表三列（标准估计 / 改两道题的估计 / 把 TH2 中 0.5 以上估计拉长四倍）对 GPT-6 Astra 给出 40 h (13–2645) / 29 h (14–946) / **32 h (13–120)**，对 Opus 5.5 给出 39 h (12–1253) / 30 h (13–450) / 29 h (12–111)「the higher Lifecycle Cost subset is 2.9x as expensive as the lower Lifecycle Cost subset」「current public evidence is insufficient to rule out drastic AI R&D acceleration in the next couple of years.」；朴素外推到 200 小时落在 2027 年 7 月
- 2026-02-16 · https://www.lesswrong.com/posts/hoQd3rE7WEaduBmMT/weirdml-time-horizons · 另一套题上的同向结果（**不是第二次独立测量**：人类用时由模型估计）· 原文关键一句：「a doubling time of 4.8 months [3.8, 5.8]」（校准版 5.7 [4.4, 6.8]）「we have no ground truth」「not directly comparable」；作者自述「WeirdML is my benchmark」，该基准受 METR 支持并被 Epoch AI 的榜单收录
- 2026-11-20 · https://aglena.com/metr-ai-agents-40-hour-time-horizon-doubling-2026/ · 共识材料（被指认的第一篇）· 原文关键一句：「METR's own 95% confidence interval for GPT-6 Astra runs from 13 hours to 2,645 hours.」「On the verifiable part of the new suite alone, the doubling time is faster still: 1.65 months.」——区间写得准，所以它不是误读者
- 2026-11-21 · https://topfive.ai/2026/11/21/metr-time-horizon-40-hours-gpt-6-astra-opus-5-5/ · 共识材料（被指认的第二篇）· 原文关键一句：「METR gives GPT-6 Astra a 95% interval of 13 to 2,645 hours」；也写了 2.08–4.94、可验证子集 1.65「which it calls noisy」与多条限定——同样不是误读者

- 2026-01-22 · https://metr.org/notes/2026-03-20-impact-of-modelling-assumptions-on-time-horizon-results/ 的同系列前一篇 https://metr.org/notes/2026-01-22-time-horizon-limitations/ （作者 Thomas Kwa）· 用来定建模假设层 · 原文关键一句：「The paper had a small number of tasks (only ~170) because we prioritize quality over quantity.」「Error bars have historically been a factor of ~2 in each direction.」「no idea whether Claude's 'true' time horizon is 3.5h or 6.5h」；「Despite these limitations」一节写「The most important numbers to estimate were the slope of the long-run trend」「I think the paper did well here.」
- 2026-03-20 · https://metr.org/notes/2026-03-20-impact-of-modelling-assumptions-on-time-horizon-results/ · 测量方自家的敏感性分析 · 原文关键一句：「The variation in the results from reasonable methods is ~1.5x in 50% TH and 2x in 80% TH.」
- 2026-10-08 · https://arxiv.org/html/2610.12466v1 · 外部统计重析（Drew T. Nguyen、William Fithian，加州大学伯克利分校统计系）· 用来定建模假设层并补上本报告初稿漏掉的一方 · 关键内容：228 道题、26 个模型；用样条与项目反应理论「relax the assumption」（难度随人类用时对数线性）；作者明说「do not challenge」那条指数增长；「it is nearly flat in a region from 2–30 min but close to linear elsewhere」。**本轮只读到网页版前十万字符**，翻倍时间与不确定性的结论段落未读到。

## 未重开

- https://metr.org/time-horizons/ 数据页：未打开。
- 80% 口径的那一组数：未取。
- 外部重析那篇的后两万字符（含它自己关于翻倍时间与不确定性的结论）：未读到。

## 打不开

- 本轮没有遇到被拒的域名（arxiv.org 走 WebFetch；metr.org、lesswrong.com 正常）。
