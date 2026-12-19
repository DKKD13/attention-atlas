# 来源台账 · hf-download-counts-drop

规则层只有平台一家（计数规则只有它能定），机制层有两个独立开源项目，降幅层只有一次测量。

## 本轮打开过原文

- 2026-12-12 取 · https://huggingface.co/docs/hub/models-download-stats
  平台自己的下载统计说明页。用来证明计数规则本身没变：
  - 逐字「**Every HTTP request to these files, including `GET` and `HEAD`, will be counted as a download.**」
  - 查询文件默认为 `config.json`、`config.yaml`、`hyperparams.yaml`、`params.json`、`meta.yaml`；各库可用 `countDownloads` 覆盖（`nemo` 库算所有 `.nemo` 文件）。
  - 方法：「No information is sent from the user, and no additional calls are made for this. The count is done server-side as the Hub serves files for downloads.」
  - GGUF：「are self-contained and are not tied to a single library, so all of them are counted for downloads.」并自承整仓克隆会重复计数。
  **该页通篇没有任何方法变更说明，也没有日期。** 这是报告「规则没变、变的是被计数的一方」这个判断的依据。

- 2026-09-27 取（存档副本）· https://github.com/huggingface/transformers/pull/47611
  标题逐字「Resolve the Hub revision once per load instead of passing a private `_commit_hash` around」。用来证明机制：在每个公开加载入口顶部解析一次版本号，再把结果当普通 `revision` 往下传；**热缓存下的 HTTP 请求数** `AutoModel.from_pretrained` 4→1、`AutoTokenizer.from_pretrained` 6→3、`pipeline("text-classification")` 9→3。TL;DR 逐字只写「Results in less HTTP calls (i.e. faster loading)」。
  **取页限制：** 页面上没有显示作者、合并事件与合并日期；**正文从头到尾不提下载计数**（这本身是报告的一个论点）。

- 2026-12-16 取 · https://docs.vllm.ai/en/latest/api/vllm/transformers_utils/repo_utils/
  vLLM 自己的 API 文档。用来证明同一机制在另一个独立项目里的表述：`resolve_revision` 是「Best-effort attempt to resolve a Hub revision to a commit hash」，并逐字写着「**Resolving the commit hash once prevents repeated HTTP calls downstream.**」离线加载「reuse the cached `refs/` entry」。
  **限制：** 该页没有写明缓存命中时是否一律跳过 Hub 请求。

- 2026-09-27 取（存档副本）· https://github.com/huggingface/huggingface_hub/pull/4613
  标题「[Download] Send X-HF-Download-Counter header on download calls」。用来证明平台已知现有计数的近似性并在造第二套办法：「Adds a `X-HF-Download-Counter: 1` header to every HTTP call made through `get_session` while running a download.」「**Not used server-side yet, but should help count downloads more accurately in the future.**」
  **限制：** 页面未显示状态与合并日期；维护者只说空跑「won't impact the counter that much」，**没有给任何数字**。

- 2026-12-15 · https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads
  Nathan Lambert（Interconnects）。降幅的唯一出处：逐字「**There's a clear bend in the curve, with a 40-50% reduction in downloads per period of time.**」机制表述「Now, these commands pass a flag `resolve_revision`, which checks for a cached model on the infrastructure.」「If the model is cached, it no longer counts as a download.」三个生效时间：vLLM 8 月 10 日、transformers 9 月 30 日、diffusers 自 v0.41.0 起成为默认（无日期）。他自己的限定：「this is a one-time adjustment to how the ecosystem is measured.」「it will still take 6-12 months for this change to roll out」，其余库「have not implemented this yet」，以及他仍认为开放模型的实际使用在快速增长。另提一个次要因素：平台对用户的网页流量上限。
  **限制：正文在付费墙后，本轮只读到可见部分；曲线原图未取到；样本是他自己选的一组「核心模型」。他没有给任何 PR 编号——09-30 与 PR 47611 的对应是我做的。**

- 2026-12-16 发布（数据日期 2026-12-08）· https://benchlm.ai/blog/posts/2026-in-open-models
  BenchLM Research 的年度盘点，署名 Glevd。用来证明同期另一条方向相反的公开序列：池子约 3,757 个热门模型，取 2026-01-01 至 12-01 的十二次滚动 30 天读数相加，并用公开数据集 `cfahlgren1/hub-stats` 回补到 2025-12-01。逐字「**the pool grew faster, from 300 million to 769 million**」；GGUF 份额「**went from 4.4% of pool downloads on December 1, 2025, to 33.1% on December 1, 2026, and 38.3% a week later**」，自带限定「Treat the size of that rise with care, because Hugging Face counts every GGUF file request」「counts other repos once per download」，但仍写「The direction is clear all the same.」另有自承的数据缺口（窗口不正好对齐日历、6 月 1 日没有读数，用 5 月 23 日与 6 月 11 日平均）。
  **该页不提八九月那次客户端改动**，也不说平台改过计数方法。**池子总量与份额我一个都没有复算。**

- 2026-12-15 · https://explainx.ai/blog/hugging-face-download-counts-drop-40-50-percent-resolve-revision-local-gguf-surge-december-2026
  作者 Yash Thakker。本轮唯一打开的转述页。降幅与原因都转对了（「a cached load no longer counts as a download.」），并自己补了一条相邻解释（下载被拆到多个变体仓库，所以模型看起来变弱）。**没有把 GGUF 的上升和这次计数差异接起来，但也没有写错**——所以共识腿不拿它当例子。

## 未重开 / 未独立核实

- 公开数据集 `cfahlgren1/hub-stats` 的原始读数：**本轮取不到**（见下）。这是降幅层定线索的直接原因。
- diffusers v0.41.0 的发布说明：未开，该支只有分析者一句话。
- vLLM 8 月 10 日那次改动的具体 PR：未定位。
- Interconnects 付费墙后的正文与曲线原图。
- 平台方对这次下降的任何公开表态：本轮没有找到。
- 其余聚合站与通讯稿：只在检索结果标题层面见到。

## 打不开

- datasets-server.huggingface.co：**connect_rejected，HTTP 403（容器网络策略不允许该主机）**。所以我没法用公开数据集自己把曲线画出来。要点：**这个数在原则上是可复算的，数据集公开，换一台机器就能做**——本轮取不到是我的限制，不是来源结构的限制。
- huggingface.co 的文档页与 github.com 的 PR 页本轮可读（部分为存档副本，已逐条标明取得日期）。
