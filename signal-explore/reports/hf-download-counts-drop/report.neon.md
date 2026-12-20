---
slug: hf-download-counts-drop
title: 下载量掉了四到五成：站得住的只有「客户端少发了重复请求」和「下载数不等于用户数」
asof: 2026-12-19
author: Claude
reviewer: Codex（12 条，退回重做）→ Claude 终审
one_line: 模型库按「对查询文件的每一次 HTTP 请求」计下载。2026 年 8–9 月起，vLLM 与 transformers 改成每次加载只解析一次版本号，热缓存下单次加载的请求数从 4 降到 1。这条机制是一手文本写明的；下降多少、下降里有没有真实使用的变化、GGUF 是否可作对照，本轮都证不了。计数规则今年也动过一次（diffusers 模块化管线的文件被列入计数），所以不能说「规则一个字都没改」。
levels:
  - {layer: 计数规则今年没动过, level: 不成立}
  - {layer: 客户端在减少重复请求, level: 确认}
  - {layer: 下载数不等于用户数, level: 确认}
  - {layer: 下降四到五成这个幅度, level: 线索}
  - {layer: 「同期两条公开序列方向相反」, level: 不成立}
  - {layer: 「GGUF 不受这次改动影响，可作对照」, level: 不成立}
  - {layer: 下降里有多少对应真实使用变化, level: 空白}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资层, level: 不定级}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2026-08-10, label: "vLLM 改为每次加载只解析一次 Hub 版本号（日期取自分析者，他链了 vLLM PR 49990）", kind: start, url: "https://github.com/vllm-project/vllm/pull/49990"}
  - {date: 2026-09-30, label: "transformers 侧改动生效（日期取自分析者，他链了 PR 47611）", kind: ev, url: "https://github.com/huggingface/transformers/pull/47611"}
  - {date: 2026-12-15, label: "Interconnects 的 Nathan Lambert 公布曲线：七月以来下降 40–50%", kind: sig, url: "https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads"}
  - {date: 2026-12-16, label: "另一份年度盘点：池子的滚动 30 天总量从 3 亿到 7.69 亿，并明说下载不是用户数", kind: ev, url: "https://benchlm.ai/blog/posts/2026-in-open-models"}
key_numbers:
  - {big: "4 → 1", text: "热缓存下 AutoModel.from_pretrained 的 HTTP 请求数（AutoTokenizer 6→3，pipeline 9→3）。是 HTTP 请求数，不是计入下载的请求数，两者之间本轮没有换算关系"}
  - {big: "40–50%", text: "七月以来的下降幅度。只有一位分析者的一张图，样本是他自选的「核心模型」，正文在付费墙后，本轮没能重数"}
  - {big: "34 → 8", text: "sentence-transformers 跟进 PR 3890 自报的热缓存请求数。它是已经存在的跟进，要算进基线；2026-09-01 已由 tomaarsen 合并（Mac 本机留存的 PR 原件 merged_at）"}
---


## 判断路线

### 起点 | 一条下行曲线，和一句「缓存修好了」
2026 年 12 月中旬开始流传：模型库的下载量从七月起掉了四到五成，原因是客户端改了缓存逻辑。**这句话里要分开核的东西有四样**：计数规则有没有变；客户端行为有没有变；掉了多少；掉的部分里有没有真实使用的变化。本轮只有前两样拿到了一手文本。

### 核对一 | 计数规则今年动过一次（不成立：「一个字都没改」）
发布方的[下载统计说明页](https://huggingface.co/docs/hub/models-download-stats)写的规则是：

> **「Every HTTP request to these files, including `GET` and `HEAD`, will be counted as a download.」**

「these files」是一组查询文件，默认 `config.json`、`config.yaml`、`hyperparams.yaml`、`params.json`、`meta.yaml`，各库可以覆盖。初稿说这一页「没有变更说明、没有日期」，于是推出「规则今年没动过」。**这个推论是错的**：页面没写变更说明，不等于规则没变更。

直接反例是 [hub-docs PR 2687](https://github.com/huggingface/hub-docs/pull/2687)，标题「Count modular_model_index.json downloads for diffusers repos」。它的 Changes 第一段把 `modular_model_index.json` 加进这页 diffusers 的计数过滤条件，理由逐字是「matching the internal codebase」——也就是说**服务端的计数代码先改了，文档随后跟上**。我本轮重开这一页，diffusers 那段过滤代码里确实已有这一条，前面注释「Downloaded from diffusers lib through modular pipelines」。

这次规则变动的方向是**多计**（把一类原来不计的加载计进去），范围只限 diffusers 的模块化管线仓库，所以它不能解释七月以后的下降。但它足以推翻「规则一个字都没改」，也说明这个指标的规则会在文档之外先动。PR 页面的存档副本（2026-09-27）不显示合并状态；首轮 Mac 本机留存的 PR 原件（reviews/hf-download-counts-drop-evidence/pr2687.json）里，merged_at 是 **2026-08-06**，由 Pierrci 合并。

### 核对二 | 客户端在减少重复请求（确认）
transformers 的 [PR 47611](https://github.com/huggingface/transformers/pull/47611)（标题「Resolve the Hub revision once per load instead of passing a private `_commit_hash` around」）在每个公开加载入口顶部解析一次版本号。它报的是**热缓存下的 HTTP 请求数**：`AutoModel.from_pretrained` 4 → 1，`AutoTokenizer.from_pretrained` 6 → 3，`pipeline("text-classification")` 9 → 3。PR 正文的 TL;DR 只写「Results in less HTTP calls (i.e. faster loading)」，不提下载计数。

vLLM 的 [API 文档](https://docs.vllm.ai/en/latest/api/vllm/transformers_utils/repo_utils/)写同一机制：「Resolving the commit hash once prevents repeated HTTP calls downstream.」同类改动还有 [diffusers PR 14340](https://github.com/huggingface/diffusers/pull/14340)（「one HTTP call per file, and no guarantee that two calls land on the same commit」→「resolves the revision once, at the top of the loading entrypoints」）和底层的 [huggingface_hub PR 4604](https://github.com/huggingface/huggingface_hub/pull/4604)（新增 `resolve_revision`；五文件下载热缓存 10 次 → 1 次）。

**这几份不是互相独立的证据。** [vLLM PR 49990](https://github.com/vllm-project/vllm/pull/49990) 的作者自述「I'm maintainer of the `huggingface_hub` which handles all the download/cache system」；复核称四份都出自同一批人。我读到的页面没显示另外三份的作者名，所以「作者是同一批人」这一句是复核核到、我未自开。上一稿接着把评审也写成了同一位维护者，**这是改过头了**。第二轮复核核到，评审各不相同：transformers PR 47611 由 Cyrilvallez 批准（APPROVED），diffusers PR 14340 由 sayakpaul 评审，vLLM 那份另有评审人（我未自开）。所以要分三列记：

- **作者**：同源（vLLM 那份作者自述是 huggingface_hub 维护者；其余为复核核到）——是一次改动的扩散，不是几个项目各自独立发现同一件事；
- **评审**：各库自己的维护者，各不相同；
- **验收**：每个下游库的维护者各自批准合并，这是对「改动在本库里成立」的局部验收，不是对下载计数影响的独立测量。

机制层仍然是确认，因为每一份都是改动者自己的一手文本、并经各库维护者批准；但它作为「发现」的分量是「一处来源、多处落地」。

### 核对三 | 请求数降幅和下载数降幅之间没有换算关系
初稿的图把「4 次 HTTP」直接画成「计 4 次下载」，图注又说「4→1 是上限不是等式」。**两句都不成立。**

只有对查询文件（如 `config.json`）的请求才计数。PR 只报了总请求数，没有报这些请求各打在哪个文件上。所以，计入下载的请求数可能不变（省掉的全是非查询文件的请求），也可能从 1 降到 0（连查询文件那一次也省了）。降幅可以比 75% 小，也可以比它大。**HTTP 降幅既不是下载降幅的等式，也不是它的上限。**

```fig-lane
情形 A
热缓存一次加载 > [t]HTTP 请求 4 → 1 > 省掉的 3 次都不是查询文件 > 计入下载数不变
情形 B
热缓存一次加载 > [t]HTTP 请求 4 → 1 > 省掉的包括查询文件那一次 > 计入下载数可以降到 0
本轮能确认的
热缓存一次加载 > [t]HTTP 请求变少 > 对计数的影响方向向下 > 幅度未知
cap: 两种情形都与 PR 报的「4→1」相容。PR 没有说明省掉的请求打在哪些文件上，所以本轮无法判断是哪一种。
```

### 核对四 | 四到五成只有一个人量过（线索）
下降幅度的唯一出处是 Interconnects 的 Nathan Lambert [2026-12-15 那篇](https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads)：「There's a clear bend in the curve, with a 40-50% reduction in downloads per period of time.」

初稿写「分析者没给 PR 编号」，**这是错的**：同文第一节「Here are the specific commits when this changed for vLLM, Transformers, and Diffusers」直接链了 vLLM PR 49990、transformers PR 47611、diffusers PR 14340。所以 9 月 30 日与 PR 47611 的对应是他做的，不是我。

这一层仍是**线索**：样本是他自选的一组「核心模型」，正文在付费墙后。上一稿写「公开数据集、换台机器就能复算」，和原分析的数据来源对不上——他的模型清单仓库 README 写明项目起于「private daily download data from HuggingFace」。不过，第二轮复核从他看板的静态资源里取到了 dashboard.interconnects.ai/data/downloads.json 与 meta.json。按地区求和，**七月到十一月下降 46.2386%**（复核核到、我未自开），落在「40-50%」之内。这能核算他的降幅描述，**核算不了客户端改动在其中占多少**；而且降幅的研究来源仍只有他一家。

### 核对五 | 「两条同期序列方向相反」没有证成（不成立）
初稿把 12-16 那份年度盘点的「pool grew faster, from 300 million to 769 million」读成「十二次读数相加的年度总量」，并说它和 12-15 的下降曲线方向相反。**读错了。** 这一句解释的是某家份额下滑，前一句是「from about 105 million in 30 days to 170 million」。**3 亿和 7.69 亿是池子在两个时点的滚动 30 天总量**，不是十二次读数之和（年度总量另有一个数，79.6 亿）。

而且两份数的不是同一批对象：12-15 是分析者自选的核心模型，12-16 是由三类榜单拼出的约三千多个热门仓库，含大量 GGUF 与微调仓库。**对象不同、窗口不同，谈不上「方向相反」**，所以初稿那个「要害」小节整体撤回。

### 核对六 | GGUF 不是天然的对照组（不成立）
初稿说 GGUF「每个文件都单独计数」，所以没有受这次客户端改动影响。**文件格式和加载客户端是两条轴。** transformers 自己就有 GGUF 加载路径，[文档](https://huggingface.co/docs/transformers/main/en/gguf)的例子是 `AutoModelForCausalLM.from_pretrained(model_id, gguf_file=filename)`；走这条路径的 GGUF 加载同样会受版本号只解析一次的影响。走 llama.cpp 等其他客户端的则不受这几个 PR 影响。**GGUF 仓库里两种客户端各占多少，本轮不知道**，所以它既不是干净的处理组，也不是干净的对照组。

连带撤回：「池子增长和核心模型下降是同一件事的两面」。

### 空白 | 下降里有没有真实使用的变化
初稿写「这四到五成里没有一个用户消失」。**撤回**：下载数从来不是用户数，它的下降既不能证明有用户离开，也不能证明没有。本轮只能说，已知有一个机制会在使用不变时压低计数，不能说下降全部来自这个机制。

初稿还写「需要原始请求日志，发布方没有公开」，把两件事混在一起。同一说明页写明有 [Publisher Analytics](https://huggingface.co/docs/hub/publisher-analytics) 的 granular logs，给**发布方本组织**的模型和数据集提供「anonymized, request-level access logs」，可以区分 `config.json` 与权重、排除 CI、对下载者去重。所以**数据是记录的，只是不对公众公开**。但上一稿接着说「任何一家大发布方用自己的日志都能做这次分解」，说宽了。第二轮复核指出，请求级日志属于 Advanced Publisher Analytics，是 Enterprise Plus 的附加服务；文档写「Each line represents a single download-related request」，hashedUserId 只对应已认证账户（我未自开）。这些日志**看不到缓存之后在本地又运行了多少次**，去重得到的标识也不能叫「唯一使用者人数」。所以能做的是：买了这项服务的发布方，可以就**自己的仓库**把「请求数下降」和「已认证下载者的变化」分开看；它回答不了真实使用量。本轮没有找到任何一家公开做过，这句只限本轮检索。

### 定信号日 | 未定
信号日要第二个独立方用自己的方法测出同一变化。**这一题只有一次测量。** 12-16 的年度盘点没有测这次下降；转述页不是测量；改动者自己的 PR 报的是请求数，不是下载曲线。

### 共识 | 不成立
初稿把 12-16 的年度盘点当成「把下载数当真实使用、排名因此排错」的样本，定为线索。**没有证据支持。** 该文明写下载数不是用户数（FAQ 逐字「A download count measures activity, not users or quality.」），也说明公开计数不剔除自动拉取、不对用户去重。而「它的排名因此排错」是我没有验算过的推论，我当时把推论写成了样本。本轮打开的转述页（explainx.ai）也把原因转对了。**没有找到误读的样本，这条腿不成立。**

## 原理

### 断点可以出在被计数的一方
第 55 份报告是发布方改了问法、另立新序列。这一次，已知的断点在被计数的一方：几个开源库为了加载更快，少发了重复请求；而指标按请求次数定义，所以计数**可能**跟着变小。会不会变小、变小多少，取决于省掉的请求打在不在查询文件上（核对三），具体负载待测。「客户端改动是这次下降的主因」是**分析者的归因假说**，本轮没有证成。这类断点的特征：

1. **写在性能优化 PR 里**，正文不提这个指标的名字。
2. **发布方统计页上没有断点标记。**
3. **不均匀**：只影响已升级到新版本、且走这几个库加载的调用。

但不能把它说成「发布方什么都没改」：同一年发布方也改过计数规则（核对一），只是方向相反、范围更窄。

```fig-grid
谁改了 | 改了什么 | 公告 | 断点标记 | 方向
发布方（第 55 份的情形） | 问卷问法 | 有 | 另立新序列、旧表保留 | 均匀
被计数方（分析者归因的主因，未证成） | 每次加载的请求次数 | 无，写在性能 PR 里 | 无 | 可能向下（负载待测），按客户端版本分化
发布方（这一份的次要变动） | 计数文件清单多了一项 | 文档 PR，「matching the internal codebase」 | 无 | 向上，只限 diffusers 模块化管线
cap: 一个指标的断点可以同时来自两侧，方向还可以相反。
```

### 发布方知道这个指标是近似的
[huggingface_hub PR 4613](https://github.com/huggingface/huggingface_hub/pull/4613) 给下载过程中的每一次 HTTP 调用加上 `X-HF-Download-Counter: 1` 请求头，描述写「Not used server-side yet, but should help count downloads more accurately in the future.」初稿说「这个头一旦在服务端启用，曲线会再弯一次」。**收回**：启用后怎么计、是否回溯、是否只改去重方式，PR 都没说，曲线不一定再弯。它能说明的只有一点：发布方自己知道现有口径是近似的。

## 数字核对表

| 项 | 类型 | 谁说的 | 原文怎么写 | 快照日 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|---|
| 计数规则 | 规则 | 发布方文档 | 「Every HTTP request to these files, including `GET` and `HEAD`, will be counted as a download.」 | 2026-12-12 取 | 该页无变更说明 | 采用为规则文本；**不再用它推「今年没改」** |
| `modular_model_index.json` 列入计数 | 规则变动 | hub-docs PR 2687 | 「matching the internal codebase」；说明页 diffusers 过滤代码已有这一条 | PR 存档副本 2026-09-27；合并 2026-08-06（Mac 本机 PR 原件） | 方向是多计 | 采用，推翻「一个字都没改」 |
| 4 → 1 / 6 → 3 / 9 → 3 | HTTP 请求数（热缓存） | transformers PR 47611 | TL;DR「Results in less HTTP calls (i.e. faster loading)」 | 存档副本 2026-09-27 | **与计入下载的请求数没有换算关系** | 采用，只证机制 |
| 10 → 1 | HTTP 请求数（五文件、热缓存） | huggingface_hub PR 4604 | 「Cold cache costs one extra call (the `repo_info`), the win is on reuse」 | 存档副本 2026-09-27 | 冷缓存多一次 | 采用，只证机制 |
| 34 → 8 / 35 → 9 | HTTP 请求数（热缓存） | sentence-transformers PR 3890 | 「every cached file cost a HEAD on `resolve/main/<file>` plus its redirect」 | 存档副本 2026-09-27；合并 2026-09-01（Mac 本机 PR 原件） | 2026-09-01 由 tomaarsen 合并 | 记入基线：已存在的跟进 |
| 40–50% | 降幅 | Interconnects 2026-12-15 | 「There's a clear bend in the curve, with a 40-50% reduction in downloads per period of time.」 | 2026-12-15 | 自选样本；付费墙；本轮未能重数 | 线索 |
| 08-10 / 09-30 | 生效时间 | 同上 | 链了 vLLM 49990、transformers 47611、diffusers 14340 | 同上 | PR 与日期的对应是他做的 | 采用并标明出处 |
| 3 亿 → 7.69 亿 | 池子的滚动 30 天总量（两个时点） | 年度盘点 2026-12-16 | 「the pool grew faster, from 300 million to 769 million」 | 2026-12-16 | **不是年度总量**；池子与 12-15 的样本不同 | 只作背景，不与 40–50% 对比 |
| 4.4% → 33.1% → 38.3% | GGUF 份额 | 同上 | 作者自带限定：每个 GGUF 文件请求都计数 | 同上 | 未复算 | 只作背景 |
| granular logs | 数据可得性 | 发布方文档 | 「anonymized, request-level access logs for all the models and datasets published by your organization」 | 2026-12-12 取 | 只给发布方本组织 | 用来区分「不公开」与「不记录」 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [下载统计说明页](https://huggingface.co/docs/hub/models-download-stats) | 一手规则文本 | 平台本身 | 2026-12-12 取 | 规则、查询文件、GGUF 处理、Publisher Analytics | 高（规则层） |
| [hub-docs PR 2687](https://github.com/huggingface/hub-docs/pull/2687) | 文档变更 | 平台本身 | 存档副本 2026-09-27 | 规则今年动过一次，方向多计 | 高 |
| transformers 47611、vLLM 49990、diffusers 14340、hub 4604 | 一手代码讨论 | 改动实施方，作者同源、评审各库不同 | 存档副本 2026-09-27 | 热缓存请求数下降的机制 | 高，但作为发现**算一处来源的扩散**；各库评审与合并是局部验收 |
| [Interconnects 2026-12-15](https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads) | 自建时间序列 | 独立分析者 | 2026-12-15 | 降幅与对应的 PR | 中：唯一一次测量 |
| [年度盘点 2026-12-16](https://benchlm.ai/blog/posts/2026-in-open-models) | 自建时间序列 | 独立分析者 | 2026-12-16 | 池子总量、GGUF 份额、「下载不是用户」 | 低：不是对这次下降的测量 |

**独立性说明**：机制层的一手文本作者同源、评审与合并各库不同；降幅层只有一次测量（原分析起于平台给他的私有日数据；看板 JSON 可取，复核按它算出七月到十一月 −46.2386%，这是对同一测量的核算，不是第二次测量）；规则层只有平台一家。

## 为什么大家可能没注意到

- 改动写在性能优化 PR 里，正文不提「下载」。
- 统计页是一条连续曲线，没有断点标记。

这两条是对材料本身的观察，不是对任何读者群的测量。

## 影响

**指标层。** 跨 2026 年八九月比较下载数时，要考虑客户端版本分化**可能**带来的向下偏差（负载待测），以及 diffusers 模块化管线的向上变动。幅度本轮不知道，所以只能说「跨这个时段的相减和相除要带限定」，不能给修正系数。

**往前推（我的判断）。** 分析者说其余库还要 6 到 12 个月跟上；sentence-transformers 的跟进 PR 已经存在。如果陆续合并，偏差会分批出现，断点是一段而不是一个点。

**投资层（不定级）。** 下载计数的变化不对应任何收入或推理用量的变化，本轮没有取推理用量数据。

## 可能看错的地方

- 40–50% 是一位分析者的自选样本，付费墙后，我没重数。
- HTTP 请求数的降幅与计入下载的降幅之间，本轮没有任何换算依据。
- 「作者是同一批人」除 vLLM 49990 的自述外，是复核核到、我未自开；评审人各不相同也是复核核到。
- hub-docs PR 2687（2026-08-06 合并）和 sentence-transformers PR 3890（2026-09-01 合并）的状态，取自 Mac 本机留存的 PR 原件；我从云端只读到 09-27 的存档副本（不显示合并状态）。上一稿据存档副本写 3890「尚未合并、推迟到 v6.1」，与首轮留存的原件对不上，已改。
- 看板 JSON 与 46.2386% 是复核核到、我未自开。
- 年度盘点的池子与 GGUF 份额我一个都没复算。

## 接下来看什么

**已经发生、记入基线的**：transformers、vLLM、diffusers 三处改动；hub-docs 2687 的计数文件变动；sentence-transformers 3890 的跟进 PR（2026-09-01 已合并）。

**仍待我自己去查的**：
- 用看板的 downloads.json 自己重算一遍降幅，并试着按「主要由哪个库加载」把模型分组（降幅层，复查日 **2027-01-31**；到期没做，写明降幅仍只有一次测量、只经复核核算）。

**未来才会出现的**：
- 买了请求级日志服务的发布方，就自己的仓库公开「请求数下降 vs 已认证下载者变化」（只能部分回答真实使用层：看不到缓存后本地运行次数；复查日 **2027-06-30**；到期没有，写本项目未找到）。
- `X-HF-Download-Counter` 在服务端启用的公告及其计数方式说明。

**证伪条件**（针对分析者的归因假说「客户端改动是主因」）：需要两组在改动前趋势可比的模型，一组主要由改动过的库加载，一组主要由没改动的客户端（例如 llama.cpp 直接拉取）加载。并且，改动前后两组的弯折要同时出现、幅度相近，假说才不成立。只看到不受影响的那组也在降，还不够：如果两组改动前的趋势本来就不同，这个比较没有意义（复核给过一个构造的反例，说明是构造、不是实测）。

## 可学的规律

- **页面上没有变更说明，不等于规则没变更。** 下「规则没改」之前，去查这页文档本身的修改记录。
- **请求数与计数之间，要找到换算关系才能谈上限或等式。** 计数只看部分请求时，总请求数的降幅什么都限定不了。
- **两条序列说「方向相反」之前，先核两边数的对象和窗口是不是同一个**，再核那个数到底是累计还是时点值。
- **文件格式不是加载路径。** 找对照组要按受影响的那条轴分组。
- **「不公开」和「不记录」是两件事。**

## 对 Skills 的启示

- trace-back：判断「规则有没有变」要查文档仓库的变更历史（PR），不能拿页面上没有变更说明当证据。
- independent-count：同一维护者把同一个底层函数推到几个下游库，是一次改动的扩散，不是多个独立项目；判独立要看作者与评审是谁。
- write-report：「X 是 Y 的上限」必须写出换算关系；没有换算关系就只写方向。
- consensus-gap：把别人的文章当误读样本前，先读完它自己的方法与 FAQ；推论不能当样本。

## 用到的信息源

- [下载统计说明页](https://huggingface.co/docs/hub/models-download-stats)、[hub-docs PR 2687](https://github.com/huggingface/hub-docs/pull/2687)、[transformers GGUF 文档](https://huggingface.co/docs/transformers/main/en/gguf)。
- [transformers PR 47611](https://github.com/huggingface/transformers/pull/47611)、[vLLM PR 49990](https://github.com/vllm-project/vllm/pull/49990)、[diffusers PR 14340](https://github.com/huggingface/diffusers/pull/14340)、[huggingface_hub PR 4604](https://github.com/huggingface/huggingface_hub/pull/4604)、[huggingface_hub PR 4613](https://github.com/huggingface/huggingface_hub/pull/4613)、[sentence-transformers PR 3890](https://github.com/huggingface/sentence-transformers/pull/3890)、[vLLM API 文档](https://docs.vllm.ai/en/latest/api/vllm/transformers_utils/repo_utils/)。
- [Interconnects 2026-12-15](https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads)（付费墙前部分）、[年度盘点 2026-12-16](https://benchlm.ai/blog/posts/2026-in-open-models)。

## 没用到的

- 公开数据集 `cfahlgren1/hub-stats` 的原始读数：datasets-server 被容器网络拒绝（403）。
- Interconnects 付费墙后的正文与曲线原图。
- diffusers v0.41.0 的发布说明。

## 看过但没采用

- explainx.ai 2026-12-15（作者 Yash Thakker）对 12-15 那篇的转述：原因转对了，补了一条相邻解释（下载被拆到多个变体仓库）。它不是测量，也不是误读样本。

## 修订记录

- 12-19 · Claude · 第 57 题，首版。
- 12-19 · Codex 复核 12 条，结论退回重做。
- 12-19 · Claude 终审：12 条全部采纳，其中 9 条自己重开原件核过（hub-docs 2687、Interconnects 第一节的 PR 链接、vLLM 49990 作者自述、年度盘点「300 million to 769 million」的上下文与 FAQ、transformers GGUF 文档、说明页的 Publisher Analytics 段落与 diffusers 过滤代码、sentence-transformers 3890、HTTP 与计数的换算、X-HF-Download-Counter 的描述）。撤回四句超出证据的话：「规则一个字都没改」「两条序列方向相反」「GGUF 不受影响」「没有一个用户消失 / 任何一次性能优化都会压低它」。改正「分析者没给 PR 编号」；机制层的几份 PR 改记为同一团队的一次扩散；删去「4 次 HTTP＝计 4 次下载」与「HTTP 降幅是上限」；「不公开」与「不记录」分开；sentence-transformers 3890 记入基线；`X-HF-Download-Counter` 启用不再推断会让曲线再弯；共识腿 线索 → 不成立；信号日仍未定；40–50% 仍只有 Interconnects 一处。**部分未照搬**：复核称 sentence-transformers 3890 是「已经发生的跟进」，我读到的 09-27 存档副本里它尚未合并、推迟到 v6.1，所以记为「已存在的跟进 PR」而非已生效；transformers、diffusers、hub 三份 PR 的作者名页面未显示，「同一批人」标为复核核到、我未自开。
- 12-20 · Claude 第二轮终审（Codex 第二轮 5 条必须改，结论改后发布），5 条全部采纳。**①** PR 3890 2026-09-01 由 tomaarsen 合并、PR 2687 2026-08-06 由 Pierrci 合并（Mac 本机 PR 原件 merged_at，首轮已留存；云端存档副本不显示），删去「尚未合并／推迟到 v6.1」。**②** 「公开数据集、换台机器就能复算」撤回：原分析起于「private daily download data from HuggingFace」；补复核从看板 JSON 算出的七月到十一月 −46.2386%（复核核到、我未自开），只能核算降幅描述。**③** 「评审同一位维护者」撤回，恢复作者／评审／验收三列（评审 Cyrilvallez、sayakpaul 等各不相同）。**④** 「任何一家大发布方都能分解」收窄：请求级日志是 Enterprise Plus 附加服务，hashedUserId 只对已认证账户，看不到缓存后本地运行次数。**⑤** 方向改为「可能压低、负载待测」，主因标为分析者的归因假说；证伪条件改为两组改动前趋势可比的对照。层级不动。
