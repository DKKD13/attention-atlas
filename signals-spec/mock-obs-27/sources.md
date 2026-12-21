# 来源台账：obs-27 全身跟踪器的开放程度与训练算力门槛

## 打开过的

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2026-12-01 | [arXiv 2611.40248 摘要页](https://arxiv.org/abs/2611.40248) | 标题、八位作者、提交日、只有 v1 | 工具返回的是摘要转述，页面标 Submitted 2026-12-01 |
| 2026-12-01 | [论文 HTML 全文](https://arxiv.org/html/2611.40248v1) | 机构、五个数据来源、九个基线、主表、算力、真机、限定 | 「our comparisons do not separate the contribution of the training data from that of the training recipe」 |
| 2026-12-01 | 同上 | 「开放」的原话 | 「Holosoma-Tracker is open, as it is trained exclusively on public motion data」 |
| 2026-12-01 | 同上 | SM 变体的算力 | 「less than 1% of the GPU-hours」 |
| 2026-11-30 | [amazon-far/holosoma 发布分支](https://github.com/amazon-far/holosoma/tree/release/holosoma-tracker) | 发布物的位置与四次后续提交 | 提交说明「feat: Holosoma-Tracker release」，2026-11-30 12:46:44 -0800 |
| 2026-12-16 | [提交 f03a6a12](https://github.com/amazon-far/holosoma/commit/f03a6a12) | 权重许可写明的日期 | 「docs(tracker): the checkpoints are released under CC BY-NC 4.0」 |
| 2026-12-01 | [提交 7f6bfc28](https://github.com/amazon-far/holosoma/commit/7f6bfc28) | Local 权重发布后被替换 | 「fix(tracker): pin the updated holosoma_local.onnx; drop checkpoint checksums from the docs」 |
| 2026-12-10 | [提交 caf7fe46](https://github.com/amazon-far/holosoma/commit/caf7fe46) | Global 权重重新发布 | 「fix(tracker): pin the re-published Holosoma-Global checkpoints」 |
| 2026-12-16 | [模型卡](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/MODEL_CARD.md) | 四个文件的维度、许可、各数据来源的条款 | 「The code is released under Apache-2.0. The checkpoints are released under CC BY-NC 4.0」 |
| 2026-11-30 | [数据卡](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/holosoma_tracker/data/DATASET_CARD.md) | 语料不分发；HiPHI 占比 | 「The release carries no clips.」「HiPHI contributes 30,652 of the 174,753 clips (532 of the 851.1 hours)」 |
| 2026-11-30 | [评测工具包说明](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/holosoma_tracker/eval/README.md) | 工具包覆盖范围、协议、预期数值 | 「default: the SONIC release control only」「Held-out audit artifacts ... are not part of the kit」 |
| 2026-11-30 | [baselines.json](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/holosoma_tracker/eval/motiondecode/baselines.json) | 只打包两个基线 | bundles 下只有 sonic_release 与 sonic_v1_1 |
| 2026-11-30 | [SHA256SUMS](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/holosoma_tracker/SHA256SUMS) | 四个文件下载后哈希一致 | 「21554e94…5b46  holosoma_local.onnx」等四行 |
| 2026-11-30 | [发布页 holosoma-tracker-v1.0](https://github.com/amazon-far/holosoma/releases/tag/holosoma-tracker-v1.0) | 四个 ONNX 的下载地址。资产列表没有加载出来，下载量未取到 | 「Holosoma-Tracker v1.0 checkpoints」 |
| 未标 | [项目页](https://amazon-far.github.io/holosoma-tracker/) | 机构、放出了什么、「1 厘米」演示 | 页面没有写许可，也没有日期 |
| 2026-12-16 | [sim2real 榜单数据 leaderboard.json](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/leaderboard.json) | 27 行、无 Holosoma、各行误差 | 末次提交「Add HEFT-Harness and Anchor 1 to leaderboard and observation support」，2026-12-16 |
| 2026-12-16 | [gpu_hours_provenance.json](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/gpu_hours_provenance.json) | 各行 GPU 小时与出处类型 | 「31 min x 1 GPU / 60 = 0.5167 GPU hours.」「99 min x 1 GPU / 60 = 1.6500 GPU hours.」 |
| 2026-11-19 | [sim2real 提交 d703bef](https://github.com/EGalahad/sim2real/commit/d703bef) | 信号日：榜单方重训四个方法并上榜 | 「Add PartyMimic and reproduced baselines to the G1 leaderboard」 |
| 2026-09-15 | [sim2real 榜单页面](https://egalahad.github.io/sim2real/leaderboard) | 榜单协议。工具返回的是 9-15 的存档 | 「Matched G1 motion-tracking results across released policies」 |
| 2026-09-30 | [HumanTracker 仓库](https://github.com/GalaxyGeneralRobotics/HumanTracker) | 基准方、SONIC 日常类 93.7%、无 Holosoma、末次提交 9-30 | 「Evaluate nine released G1 trackers on HumanTracker」（9-28 提交） |
| 2026-12 初 | [HoloMotion-2 技术报告](https://arxiv.org/pdf/2611.41643) | 第二方在 HumanTracker 上的 SONIC 对照行 | 表 2：SONIC 89.40，SONIC 1.1 89.52 |
| 2026-10-21 | [SuperMimic 摘要页](https://arxiv.org/abs/2610.28480) | 起点：世界模型训练法 | 「In 3 hours on a single GPU」 |
| 2026-11-07 | [PartyMimic 仓库](https://github.com/Roboparty/PartyMimic) | 首个提交日、自述的训练时间与语料 | 「trained in about 30 min on a single RTX 4090」 |
| 2026-08-20 | [eWeek 对 HiPHI 发布的报道](https://www.eweek.com/news/noitom-hiphi-motion-dataset-humanoid-ai-china-apac/) | HiPHI 的规模与非商用条款。转述，不是许可原文 | 文章转述为非商业研究免费，没有直接引语 |
| 2026-11-03 | [SONIC 训练数据说明页](https://nvlabs.github.io/GR00T-WholeBodyControl/user_guide/training_data.html) | BONES-SEED 的规模 | 「a large subset of SONIC training data」 |
| 2026-12-01 | [凤凰网转载机器人前瞻](https://tech.ifeng.com/c/8yVHiBDKO5y) | 共识材料 | 「亚马逊开源人形运动跟踪控制方案，让G1不靠视觉放瓶子，误差仅1厘米」 |
| 2026-10-01 | [strands-labs/robots 合并请求 4249](https://github.com/strands-labs/robots/pull/4249) | 看过但没采用：接的是旧的行走权重 | 「acceptance ran in MuJoCo on a Mac (CPU)」 |
| 2026-11 | [nico-bohlinger/xsoma](https://github.com/nico-bohlinger/xsoma) | 看过但没采用：行走任务，不是跟踪器 | 仓库简介「12.3x faster than FastSAC on four H100s」 |

## 早先打开过、这次没有重开

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2024-06-15 | [HumanPlus，arXiv 2406.10454](https://arxiv.org/abs/2406.10454) | 用跟踪器支撑遥操作的先例。早先引用，这次没有重开 | 无 |

## 打不开或未打开

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 |
|---|---|---|---|
| 2026-12-21 | [Holosoma 仓库 issue 列表](https://github.com/amazon-far/holosoma/issues?q=tracker) | 想查有没有人报告复跑结果。页面不允许抓取 | 无 |
| 2026-12-21 | [sim2real 合并请求 19](https://github.com/EGalahad/sim2real/pull/19) | 想查 CartanMimic 的提交方与语料。抓取服务对该站限流 | 无 |
| 2026-12-21 | [HiPHI 在 Hugging Face 的页面](https://huggingface.co/datasets/noitomrobotics/HiPHI) | 许可原文。需要申请访问，没有打开 | 无 |
| 2026-12-21 | MotionDecode 评测数据（Hugging Face）与 SONIC 对照文件（Google Drive） | 评测数据与对照文件所在的两个站点没能访问，评测没有重跑 | 无 |
