# signal-explore：信息探索报告工作流

样例：https://claude.ai/artifact/XatMUn9Dgts6khszRF5j7h 。目标：用 Skills 驱动，一轮一题，持续产出「信号判断路线」报告，每轮由另一个模型复核，并把坑写回 Skills。

## 文件
- GOAL.md：任务、信号定义、硬规则、产出。所有参与者先读它。
- skills/：explore-round（一轮的总流程）、scout、trace-back、independent-count、consensus-gap、mechanism、write-report、review、learn。
- templates/report.md：报告格式（front matter + 固定小节 + 图块语法）。
- backlog.md：选题队列和状态。
- LESSONS.md：每轮踩过的坑、可迁移规律、待改 skill。
- reports/<slug>/report.md、sources.md；reviews/<slug>.md（复核）、<slug>.self.md（自查）。
- tools/render.py：把所有报告渲染成 site/index.html + site/r/<slug>.html，发布为一个 Artifact。
- RUN-kimi.md：交给 Kimi Code 跑一轮的提示。

## 分工
- Kimi Code（用户 Mac 上，用户自己的套餐额度）：按 RUN-kimi.md 一轮写一份，循环跑。
- Claude（云端）：自己也按同一套 Skills 写报告；复核 Kimi 的报告并修订定稿；合并 LESSONS 里的「待改 skill」；渲染并发布。

## 一份报告的状态
待做 → 进行中 → 待复核（谁已写）→ 已复核待修订 → 已完成 / 降级存档。
只有「已完成」的报告进入发布的页面。
