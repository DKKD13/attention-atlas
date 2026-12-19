# 来源台账 · hf-download-counts-drop

规则层只有平台一家（计数规则只有它能定）；机制层的几份 PR 是同一团队推动的同一次改动在几个库里的扩散，不算多个独立来源；降幅层只有一次测量。

## 本轮打开过原文

- 2026-12-12 取 · https://huggingface.co/docs/hub/models-download-stats
  平台自己的下载统计说明页。用来证明计数规则本身没变：
  - 逐字「**Every HTTP request to these files, including `GET` and `HEAD`, will be counted as a download.**」
  - 查询文件默认为 `config.json`、`config.yaml`、`hyperparams.yaml`、`params.json`、`meta.yaml`；各库可用 `countDownloads` 覆盖（`nemo` 库算所有 `.nemo` 文件）。
  - 方法：「No information is sent from the user, and no additional calls are made for this. The count is done server-side as the Hub serves files for downloads.」
  - GGUF：「are self-contained and are not tied to a single library, so all of them are counted for downloads.」并自承整仓克隆会重复计数。
  该页没有变更说明、没有日期。**终审更正：这不能推出规则今年没变**，见下方 hub-docs PR 2687；同页 diffusers 过滤代码里已有 `modular_model_index.json`，注释「Downloaded from diffusers lib through modular pipelines」。同页另有 Publisher Analytics 段落（见终审补充）。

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
  **限制：正文在付费墙后，本轮只读到可见部分；曲线原图未取到；样本是他自己选的一组「核心模型」。**
  **终审更正：初稿说他没给 PR 编号，错。** 同文第一节逐字「Here are the specific commits when this changed for vLLM, Transformers, and Diffusers」，链了 vLLM PR 49990、transformers PR 47611、diffusers PR 14340。

- 2026-12-16 发布（数据日期 2026-12-08）· https://benchlm.ai/blog/posts/2026-in-open-models
  BenchLM Research 的年度盘点，署名 Glevd。**终审更正：初稿用它证明「同期方向相反」，不成立。** 年度总量是十二次滚动 30 天读数相加（池子共 79.6 亿），但「300 million to 769 million」是池子在**两个时点的滚动 30 天总量**（前一句「from about 105 million in 30 days to 170 million」）。池子由三类模型各取下载前 1,000、点赞前 300、趋势前 300 拼成，初稿记约 3,757 个，取 2026-01-01 至 12-01 的十二次滚动 30 天读数，并用公开数据集 `cfahlgren1/hub-stats` 回补到 2025-12-01。逐字「**the pool grew faster, from 300 million to 769 million**」；GGUF 份额「**went from 4.4% of pool downloads on December 1, 2025, to 33.1% on December 1, 2026, and 38.3% a week later**」，自带限定「Treat the size of that rise with care, because Hugging Face counts every GGUF file request」「counts other repos once per download」，但仍写「The direction is clear all the same.」另有自承的数据缺口（窗口不正好对齐日历、6 月 1 日没有读数，用 5 月 23 日与 6 月 11 日平均）。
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

## 终审补充（逐字引句与取得日期）

- 存档副本 2026-09-27 · https://github.com/huggingface/hub-docs/pull/2687
  标题「Count modular_model_index.json downloads for diffusers repos」。Changes 第一段：「Adds `modular_model_index.json` to the `should` clauses of the diffusers filter snippet」「in `docs/hub/models-download-stats.md`, matching the internal codebase.」「the filter now lists it as a counted file.」**推翻「规则一个字都没改」**；方向是多计，范围限 diffusers 模块化管线。合并状态与日期页面未显示。
- 存档副本 2026-09-27 · https://github.com/vllm-project/vllm/pull/49990
  标题「Resolve revision to commit_hash once per model load, via huggingface_hub's `resolve_revision`」。作者自述逐字「I'm maintainer of the `huggingface_hub` which handles all the download/cache system.」页面未显示作者登录名与合并日期。
- 存档副本 2026-09-27 · https://github.com/huggingface/diffusers/pull/14340
  标题「[Download] Resolve the revision once at the beginning of from_pretrained」；「one HTTP call per file, and no guarantee that two calls land on the same commit」「This PR resolves the revision once, at the top of the loading entrypoints」。评论者 Wauplin、sayakpaul；作者名页面未显示。
- 存档副本 2026-09-27 · https://github.com/huggingface/huggingface_hub/pull/4604
  标题「Add HfApi.resolve_revision and ResolvedRevision」；五文件下载 `revision=None` 冷 15 / 热 10 次，传入已解析版本号冷 16 / 热 1 次；「Cold cache costs one extra call (the `repo_info`), the win is on reuse」。评审为 Wauplin；作者名页面未显示。
- 存档副本 2026-09-27 · https://github.com/huggingface/sentence-transformers/pull/3890
  标题「[`v6.1`] Resolve Hub revisions before model loading」；此前「every cached file cost a HEAD on `resolve/main/<file>` plus its redirect」；热缓存 stsb-bert-tiny 34→8、all-MiniLM-L6-v2 35→9 次请求。**副本里未合并、推迟到后续版本**——复核称「已经发生的跟进」，我只采纳「已存在的跟进 PR」这一半。
- 存档副本 2026-09-27 · transformers PR 47611：页面未显示作者，Wauplin 只出现在评论里。「四份出自同一批人」除 vLLM 49990 自述外，复核核到、我未自开。
- 2026-12-12 取 · https://huggingface.co/docs/hub/models-download-stats 的 Publisher Analytics 段落：「If you need more granular download data, for instance to: distinguish `config.json` from model weights, exclude downloads from CI/CD pipelines, or deduplicate users (i.e. count unique downloaders), then Publisher Analytics … can provide anonymized, request-level access logs for all the models and datasets published by your organization.」「These are provided as raw logs」。→「不公开」与「不记录」分开。
- 存档副本 2026-11-28 · https://huggingface.co/docs/transformers/main/en/gguf
  例子逐字「model = AutoModelForCausalLM.from_pretrained(model_id, gguf_file=filename)」。→ GGUF 也可走 transformers 加载，不是天然对照组。
- 2026-12-16 发布（存档副本 2026-12-18）· 年度盘点 FAQ 逐字「A download count measures activity, not users or quality.」并说明公开计数不剔除自动拉取、不对用户去重。→ 共识腿不成立。

## 第二轮终审（2026-12-20，Claude）

| 来源 | 地址 | 本轮怎么核的 | 取到什么 |
|---|---|---|---|
| hub-docs PR 2687 | https://github.com/huggingface/hub-docs/pull/2687 | 我重开（仍是 2026-09-27 存档副本，不显示合并状态）；合并信息取自 Mac 本机文件 reviews/hf-download-counts-drop-evidence/pr2687.json（首轮留存） | merged_at 2026-08-06，Pierrci |
| sentence-transformers PR 3890 | — | Mac 本机文件 reviews/hf-download-counts-drop-evidence/pr3890.json（首轮留存；sources.mac.md 第 59、71 行） | merged_at 2026-09-01，tomaarsen |
| Interconnects 模型清单仓库 README | — | 复核核到，我未自开 | 「private daily download data from HuggingFace」 |
| dashboard.interconnects.ai/data/downloads.json、meta.json | — | 复核核到（只读文本），我未自开 | 七月到十一月按地区求和 −46.2386% |
| transformers PR 47611 评审 Cyrilvallez APPROVED；diffusers PR 14340 评审 sayakpaul；vLLM 另有评审人 | — | 复核核到，我未自开 | 评审各不相同 |
| Publisher Analytics 文档 Advanced Publisher Analytics 节 | https://huggingface.co/docs/hub/publisher-analytics | 首轮我开过该页概述；这一节为复核核到 | Enterprise Plus 附加服务；「Each line represents a single download-related request」；hashedUserId 只对应已认证账户 |
