---
slug: hf-download-counts-drop
title: 下载量掉了四到五成，而计数规则一个字都没改
asof: 2026-12-19
author: Claude
reviewer: 待复核
one_line: 模型库的下载计数规则是「对查询文件的每一次 HTTP 请求（含 GET 与 HEAD）都算一次下载」，这条规则今年没动过。动的是被计数的那一侧——vLLM 2026-08-10、transformers 2026-09-30 先后改成「每次加载只解析一次版本号」，热缓存下单次加载的请求数从 4 降到 1、从 9 降到 3。于是曲线在七月之后向下弯了四到五成，而这四到五成里没有一个用户消失。
levels:
  - {layer: 计数规则（发布方文档口径）今年没变, level: 确认}
  - {layer: 客户端请求数确实大幅下降, level: 确认}
  - {layer: 下降四到五成这个幅度, level: 线索}
  - {layer: 同期两条公开序列的方向相反, level: 确认}
  - {layer: GGUF 份额上升里有多少来自计数差异, level: 空白}
  - {layer: 共识差距这条腿, level: 线索}
  - {layer: 投资层, level: 不定级}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2026-08-10, label: "vLLM 改为每次加载只解析一次 Hub 版本号", kind: start}
  - {date: 2026-09-27, label: "transformers PR 47611 讨论中给出热缓存下的请求数：4→1、6→3、9→3", kind: ev, url: "https://github.com/huggingface/transformers/pull/47611"}
  - {date: 2026-09-30, label: "transformers 侧改动生效（日期取自分析者，他未给 PR 编号）", kind: ev}
  - {date: 2026-12-15, label: "Interconnects 的 Nathan Lambert 公布曲线：七月以来下降 40–50%", kind: sig, url: "https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads"}
  - {date: 2026-12-16, label: "另一份年度盘点用同一个公开数据集算出池子从 3 亿涨到 7.69 亿", kind: ok, url: "https://benchlm.ai/blog/posts/2026-in-open-models"}
key_numbers:
  - {big: "4 → 1", text: "热缓存下 AutoModel.from_pretrained 的 HTTP 请求数；AutoTokenizer 6→3，pipeline 9→3。这是 transformers 自己在 PR 里报的数"}
  - {big: "40–50%", text: "七月以来下载量的下降幅度。只有一位分析者的一张图，样本是他自己选的「核心模型」，正文在付费墙后"}
  - {big: "4.4% → 33.1%", text: "GGUF 仓库占同一个池子下载量的比例，2025-12-01 到 2026-12-01。而 GGUF 的每一个文件请求都单独计数"}
---


## 判断路线

### 起点 | 一条下行曲线，和一句没人去核的因果
2026 年 12 月中旬开始流传的说法是：模型库的下载量从七月起掉了四到五成，原因是「缓存修好了」。**这句话里有两个东西值得分开核**：掉的是什么（计数，还是使用），以及改的是哪一侧（计数的人，还是被计数的人）。

### 核对一 | 规则一个字都没改
发布方自己的[下载统计说明页](https://huggingface.co/docs/hub/models-download-stats)把规则写得很死：

> **「Every HTTP request to these files, including `GET` and `HEAD`, will be counted as a download.」**

被计数的「these files」是一组查询文件——默认是 `config.json`、`config.yaml`、`hyperparams.yaml`、`params.json`、`meta.yaml`，各个库可以用 `countDownloads` 覆盖成自己的（`nemo` 库算的是所有 `.nemo` 文件）。同页还写明计数「is done server-side as the Hub serves files for downloads」，不从用户侧收集任何信息。

**这一页通篇没有任何方法变更说明，也没有日期。** 它描述的规则和去年一样。

> 所以这不是一次口径变更。**是被计数的那一侧改了行为。**

### 核对二 | 客户端把重复请求去掉了
transformers 的 [PR 47611](https://github.com/huggingface/transformers/pull/47611)（标题逐字：「Resolve the Hub revision once per load instead of passing a private `_commit_hash` around」）在每个公开加载入口的最上面解析一次版本号，再把结果当普通 `revision` 参数往下传。它自己报的数是**热缓存下的 HTTP 请求数**：

- `AutoModel.from_pretrained`：**4 → 1**
- `AutoTokenizer.from_pretrained`：6 → 3
- `pipeline("text-classification")`：**9 → 3**

PR 正文的 TL;DR 只写「Results in less HTTP calls (i.e. faster loading)」——**它从头到尾没有提过下载计数**。改的人在优化加载速度，计数是被顺带改掉的。

vLLM 那边同样的机制写在它自己的 [API 文档](https://docs.vllm.ai/en/latest/api/vllm/transformers_utils/repo_utils/)里：`resolve_revision` 是「Best-effort attempt to resolve a Hub revision to a commit hash」，并且逐字写着「**Resolving the commit hash once prevents repeated HTTP calls downstream.**」

把这两件事接起来，机制就完整了：**规则按请求数计数 → 客户端每次加载少发几个请求 → 同样的使用量产生更少的「下载」。**

```fig-lane
一次加载，两种年份
2025 年的 transformers > [t]热缓存下 4 次 HTTP 请求 > 计 4 次下载
2026-09-30 之后 > [ok]热缓存下 1 次 HTTP 请求 > 计 1 次下载
中间发生的事 > [loop]把版本号解析从每文件一次改成每次加载一次 > 使用量没有变化
cap: 请求数是 PR 自己报的热缓存数字。它们是 HTTP 请求数，不是「计入下载」的请求数——只有对查询文件的请求才计数，所以 4→1 是上限不是等式。
```

### 核对三 | 四到五成这个数只有一个人量过
下降幅度的唯一出处是 Interconnects 的 Nathan Lambert [2026-12-15 那篇](https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads)，逐字是「There's a clear bend in the curve, with a 40-50% reduction in downloads per period of time.」他同时给出三个生效时间：vLLM **8 月 10 日**、transformers **9 月 30 日**、diffusers 自 v0.41.0 起成为默认（他没给日期）。

**这个数要降一档，有三个理由**：样本是他自己选的一组「核心模型」而不是全站；正文在付费墙后，我只读到可见的部分；**本轮我没能自己重数**——他用的那个公开数据集（`cfahlgren1/hub-stats`）要走 datasets-server，而那个主机被容器的网络策略拒绝（403）。

所以这一层写**线索**。要说清楚的是：**这不是一个原则上不可复算的数**。数据集是公开的，任何人换一台机器就能把同一条曲线画出来——我只是这一轮做不到。

### 要害 | 同一个月，两条公开序列方向相反
一天之后（**2026-12-16**），另一份年度盘点[用同一个公开数据集](https://benchlm.ai/blog/posts/2026-in-open-models)做了另一件事：取 3,757 个热门模型，把 2026 年一月到十二月的十二次滚动 30 天读数加起来排名。它的结论里有这么一句——某家的份额从 35.1% 降到 22.1%，原因是「**the pool grew faster, from 300 million to 769 million**」。

**一边说七月以来掉了四到五成，一边说池子一年里长了一倍半。** 两份材料用的是同一个公开数据集，相隔一天。

这两件事可以同时为真，而且大概率就是同时为真——因为它们数的不是同一批仓库：

- 走库加载的仓库（transformers / vLLM / diffusers）在八月到九月之间丢掉了每次加载的重复请求；
- **GGUF 仓库没有丢**。发布方文档里专门写了一段：GGUF 文件「are self-contained and are not tied to a single library, so all of them are counted」，并且承认这会在整仓克隆时重复计数。

而同一份年度盘点给出的 GGUF 份额是：**2025-12-01 的 4.4% → 2026-12-01 的 33.1% → 一周后 38.3%**。

> 所以池子的增长和核心模型的下降，很可能是**同一件事的两面**：分母里计数规则更宽的那一部分在变大，计数更省的那一部分在变小。

### 空白 | 没有人把这两样分开
GGUF 份额从 4.4% 涨到 33.1%，这里面有多少是真的有人在本地跑模型，有多少是「别人少计了而它没少计」造成的相对上升？**本轮没有找到任何人做过这个分解。**

那份年度盘点自己提了其中一半——它写「Treat the size of that rise with care, because Hugging Face counts every GGUF file request」，对照的是「counts other repos once per download」。**但它提的是每文件计数这个长期存在的差异，没有提八九月那次客户端改动。** 这两个因素都朝同一个方向推高 GGUF 的份额。

这一层写**空白**：要分解它，需要把两类仓库各自的请求数按时间拆开，而这需要原始请求日志，发布方没有公开。

```fig-gate
计数规则今年没变 | 文档页逐字规则在，无变更说明、无日期。 | done
客户端请求数下降 | transformers PR 自报热缓存 4→1、9→3；vLLM 文档同一机制。 | done
40–50% 的幅度 | 一位分析者、自选样本、付费墙；本轮我重数不了（主机被拒）。 | open
两条序列方向相反 | 两份公开材料，同一数据集，相隔一天。 | done
GGUF 上升里的真实成分 | 需要原始请求日志，未公开；本轮无人分解。 | open
cap: 第三道是我这一轮取不到，第五道是现在没有人做过——两者性质不同。
```

### 定信号日 | 未定
按本项目的规矩，信号日是第二个独立方用自己的方法测出同一变化的那天。**这一题现在只有一次测量。** 12-16 那份年度盘点虽然用了同一个数据集，但它没有测这次下降，也没有提这次客户端改动——它不是第二次独立测量，它是一个受影响而未察觉的使用者。

其余几份本轮见到的页面都是对 12-15 那篇的转述。**转述不是测量。**

### 共识 | 线索
这条腿这次有具体对象，但我只能定到线索。

**具体的句子**：12-16 那份年度盘点在解释某家份额下滑时写「the pool grew faster, from 300 million to 769 million」，并据此排出了一份年度下载榜（「It's our model of the year by downloads.」）。如果 12-15 那篇的结论成立，那么 2026 年这十二次读数**横跨了一次客户端行为变更**，用它们相加得到的年度总量和排名，对走库加载的模型是偏低的，对 GGUF 仓库是偏高的——而它恰好把 GGUF 份额的上升当作方向明确的事实写了下来（「The direction is clear all the same.」）。

**为什么只定线索，不定更高**：第一，那份盘点自己给了一条相邻的限定（每文件计数），说明作者知道计数规则会扭曲比较，只是没有涵盖这一个因素；第二，**我没有自己复算过它的池子总量，也没有复算过那条下降曲线**，所以「它的排名被扭曲了」这句话现在是推论，不是我测出来的；第三，我本轮打开的转述页里，有一篇已经写出了相邻的解释（下载被拆到多个变体仓库，所以模型看起来变弱），虽然它没有把这件事和 GGUF 的上升接起来。

> 本项目的规矩是：没有样本不能指认误读。**这次有样本，但我还没有能力验算那个样本错在哪。** 所以是线索。

## 原理

### 「计数规则没变」和「口径没变」不是一回事
第 55 份报告写的是发布方自己改了问法，于是序列断开，发布方另立了一条新序列并留下旧表。**这一次正好相反：发布方什么都没改，断点是被计数的一方造成的，而且没有任何人需要为它发公告。**

这类断点有三个性质让它特别难发现：

1. **没有公告。** 改动写在两个开源库的性能优化 PR 里，正文连「下载」两个字都不提。
2. **没有断点标记。** 发布方的统计页仍然是一条连续曲线，前后不加注。
3. **不均匀。** 它只影响走库加载的那部分仓库，所以不但压低了总量，还改变了**构成**——这比单纯的水平移动更容易被读成趋势。

```fig-grid
谁改了 | 改了什么 | 公告 | 断点标记 | 影响是否均匀
发布方（第 55 份的情形） | 问卷问法 | 有 | 另立新序列、旧表保留 | 均匀
被计数方（这一份的情形） | 客户端请求次数 | 无 | 无 | 不均匀，按仓库类型分化
cap: 两类断点都会让曲线弯折，但只有第一类会留下可以对齐的记录。
```

### 发布方知道这个指标是近似的
一个旁证：同一个客户端库在 2026 年 9 月合并过一个 [PR](https://github.com/huggingface/huggingface_hub/pull/4613)，给下载过程中的每一次 HTTP 调用加上 `X-HF-Download-Counter: 1` 请求头，描述里写着「**Not used server-side yet, but should help count downloads more accurately in the future.**」

**发布方自己已经在造第二套计数办法了**，并且用的词是「more accurately」。这说明现有口径的近似性不是外界的发现，而是内部的共识。这条也是本题最值得盯的升级条件：如果这个头真的被服务端启用，曲线会再弯一次。

## 数字核对表

| 项 | 类型 | 谁说的 | 原文怎么写 | 快照日 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|---|
| 计数规则 | 规则 | 发布方文档 | 「Every HTTP request to these files, including `GET` and `HEAD`, will be counted as a download.」 | 2026-12-12 取 | 该页**无变更说明、无日期** | 采用，作为规则未变的依据 |
| 查询文件 | 规则 | 同上 | 默认 `config.json`、`config.yaml`、`hyperparams.yaml`、`params.json`、`meta.yaml`；各库可用 `countDownloads` 覆盖 | 同上 | — | 采用：**只有对这些文件的请求才计数** |
| GGUF 的计数 | 规则 | 同上 | 「are self-contained and are not tied to a single library, so all of them are counted」，并承认整仓克隆会重复计数 | 同上 | — | 采用，用来解释构成变化 |
| 4 → 1 / 6 → 3 / 9 → 3 | 请求数（热缓存） | transformers PR 47611 | TL;DR 只说「Results in less HTTP calls (i.e. faster loading)」，数字在描述里 | 2026-09-27 取 | **是 HTTP 请求数，不是计入下载的请求数**；页面未显示合并日期 | 采用，标明是上限不是等式 |
| 「prevents repeated HTTP calls downstream」 | 机制 | vLLM API 文档 | `resolve_revision`：「Best-effort attempt to resolve a Hub revision to a commit hash」 | 2026-12-16 取 | 该页未写明缓存命中时的完整行为 | 采用 |
| 40–50% | 降幅 | Interconnects 2026-12-15 | 「There's a clear bend in the curve, with a 40-50% reduction in downloads per period of time.」 | 2026-12-15 | **自选「核心模型」样本；正文付费墙；本轮未能重数** | 采用但降一档 |
| 08-10 / 09-30 / v0.41.0 | 生效时间 | 同上 | vLLM、transformers、diffusers | 同上 | **他未给 PR 编号**；09-30 与 PR 47611 的日期和机制一致，这个对应是我做的 | 采用，并标明对应关系是我的判断 |
| 3 亿 → 7.69 亿 | 池子总量 | 年度盘点 2026-12-16 | 「the pool grew faster, from 300 million to 769 million」 | 2026-12-16 | 池子 = 约 3,757 个热门模型，十二次滚动 30 天读数相加 | 采用，**我未复算** |
| 4.4% → 33.1% → 38.3% | 份额 | 同上 | GGUF 仓库占池子下载量，2025-12-01 / 2026-12-01 / 一周后 | 同上 | 作者自带限定：每文件计数 | 采用，**我未复算** |
| 「more accurately in the future」 | 自述 | 客户端库 PR 4613 | 「Adds a `X-HF-Download-Counter: 1` header to every HTTP call made through `get_session` while running a download.」「Not used server-side yet, but…」 | 2026-09-27 取 | 页面未显示状态与合并日期 | 采用，作为发布方已知近似性的证据 |
| 曲线原图 | 图 | Interconnects | — | — | **付费墙后，本轮只读到可见部分** | 未取到 |
| 原始请求日志 | 数据 | — | — | — | 未公开 | 不存在，写进空白层 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [发布方下载统计说明页（本轮开过）](https://huggingface.co/docs/hub/models-download-stats) | 一手规则文本 | 被讨论的平台本身 | 2026-12-12 取 | 计数规则、查询文件清单、GGUF 的特殊处理 | 高（规则层） |
| [transformers PR 47611（本轮开过）](https://github.com/huggingface/transformers/pull/47611) | 一手代码讨论 | 改动的实施方 | 2026-09-27 取 | 热缓存下的请求数变化；**正文不提下载计数** | 高（机制层） |
| [vLLM API 文档（本轮开过）](https://docs.vllm.ai/en/latest/api/vllm/transformers_utils/repo_utils/) | 一手文档 | 另一个实施方 | 2026-12-16 取 | 同一机制在另一个库里的表述 | 高（机制层，**与上一行是两个独立项目**） |
| [客户端库 PR 4613（本轮开过）](https://github.com/huggingface/huggingface_hub/pull/4613) | 一手代码讨论 | 发布方自己的库 | 2026-09-27 取 | 发布方在造第二套计数办法，用词「more accurately」 | 高 |
| [Interconnects 2026-12-15（本轮开过，付费墙前部分）](https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads) | 自建时间序列 | 独立分析者 | 2026-12-15 | 降幅、三个生效时间、他自己的限定 | 中：唯一一次测量，样本自选 |
| [年度盘点 2026-12-16（本轮开过）](https://benchlm.ai/blog/posts/2026-in-open-models) | 自建时间序列（同一公开数据集） | 独立分析者 | 2026-12-16 | 池子总量与 GGUF 份额；**不提这次客户端改动** | 中：不是第二次测量，是受影响方 |

**独立性说明**：机制层有两个来源，而且是两个独立开源项目（transformers 与 vLLM），这是真的两次；**降幅层只有一次测量**。规则层只有发布方一家，这是结构性的——计数规则只有它能定。但**这不是来源数量的问题就等于质量的问题**：底层数据集是公开的，换一台能连上 datasets-server 的机器就能复算，本轮是我取不到。

缺口：曲线原图与付费墙后的正文；我自己对那条曲线和那个池子总量的复算；GGUF 份额上升的成分分解。

## 为什么大家可能没注意到

- 改动写在性能优化的 PR 里，**正文一次都没提「下载」**，所以按关键词搜不到。
- 发布方的统计页是一条连续曲线，不加断点标记，也不发公告。
- 影响不均匀，所以它表现为「构成变化」而不是「水平下移」——后者容易被怀疑，前者容易被当成趋势。

这三条是我对材料本身的观察，不是对任何读者群的测量。

## 影响

**指标层。** 把这个下载数当作采用度指标的所有排名、图表和年度盘点，只要跨过 2026 年八九月，就同时掺了两个方向的偏差：走库加载的仓库被压低，GGUF 仓库相对被抬高。**跨这个断点的相减和相除都不成立。**

**往前推（我的判断）。** 分析者自己说剩下的库还要 6 到 12 个月才会跟上。如果是这样，这条曲线接下来会继续分批向下弯，每一次都对应某个库的一次版本发布——**也就是说这个断点不是一个点，是一段**。而发布方那个新请求头一旦在服务端启用，会再弯一次，方向未必相同。

**投资层（不定级）。** 推不出方向。下载计数的变化不对应任何收入或用量的变化，本轮也没有取任何一家的推理用量数据。

## 可能看错的地方

- 4→1 这组数是**HTTP 请求数**，不是计入下载的请求数；只有对查询文件的请求才计数，所以它是降幅的上限，不能当等式。
- transformers 9 月 30 日那次改动与 PR 47611 的对应**是我做的**，分析者没有给 PR 编号。PR 页面上我也没有看到合并事件与日期。
- 40–50% 的样本是分析者自选的「核心模型」，不是全站；正文我只读到付费墙前的部分。
- 池子 3 亿→7.69 亿和 GGUF 份额那几个数我**一个都没有复算**。
- diffusers 那一支我只有分析者的一句话（v0.41.0 起成为默认），没有打开它的发布说明。
- 我没有查这次下降在平台自己的公开图表上是什么样子，也没有找到平台方对此的任何公开表态。

## 接下来看什么

- **升级条件（降幅从线索到确认）**：换一台能访问 datasets-server 的机器，用公开数据集 `cfahlgren1/hub-stats` 自己把 2026 年的序列画出来，**分别画走库加载的仓库和 GGUF 仓库**，看弯折是不是只出现在前者。**复查日 2027-01-31。** 到期没做：写明「降幅仍只有一次测量」。
- **升级条件（构成分解从空白到有答案）**：出现任何一份把 GGUF 份额上升拆成「真实本地使用」与「计数差异」的分析。**复查日 2027-06-30。** 到期没有：写明本项目未找到，不写不存在。
- **要盯的材料**：`X-HF-Download-Counter` 这个请求头有没有在服务端启用（启用当天曲线会再弯一次）；diffusers 之后还有哪些库跟进，以及每一次跟进对应的版本号与日期；平台方有没有就这次下降发表过任何说明。
- **证伪条件**：有人把两类仓库分开画出来，发现弯折在两类上同时出现且幅度相近——那样这份报告的机制解释就不成立。

## 可学的规律

- **「口径变了」要先问改的是哪一侧。** 发布方改规则会留下公告和新旧序列；**被计数的一方改行为，什么都不留下**，而且往往写在一个不提这个指标的 PR 里。
- **按「请求次数」定义的指标，衡量的是客户端的礼貌程度，不是使用量。** 任何一次性能优化都会压低它。
- **不均匀的断点比均匀的断点危险**，因为它伪装成构成变化，而构成变化看起来像趋势。
- **一个数据集是公开的，就不能说「只有一家能数」**；来源数量的上限和可复算性是两件事，本轮取不到只是本轮的限制，要写清楚是哪一种。
- **同月出现两条方向相反的公开序列时，先看它们数的是不是同一批对象**，再看中间有没有跨过某个断点——这一次两样都中了。

## 对 Skills 的启示

- trace-back：遇到一条弯折的指标曲线，除了查发布方有没有改规则，**还要查被计数的客户端有没有改行为**；后者的线索在开源库的性能优化 PR 里，而且不会出现该指标的名字，要按机制词（revision、resolve、cache、HTTP calls）搜。
- independent-count：**转述不是测量，受影响而未察觉的使用者也不是第二次独立测量。** 只有一次测量时，信号日写未定。
- write-report：按请求数定义的指标，报告里必须写明「它是上限不是等式」，并把 HTTP 请求数与「计入该指标的请求数」分成两行。
- consensus-gap：**有样本但自己还没能验算那个样本错在哪时，这条腿定线索**，并把「我为什么验算不了」写进正文。

## 用到的信息源

- 平台的[下载统计说明页](https://huggingface.co/docs/hub/models-download-stats)。
- [transformers PR 47611](https://github.com/huggingface/transformers/pull/47611)、[客户端库 PR 4613](https://github.com/huggingface/huggingface_hub/pull/4613)、[vLLM API 文档](https://docs.vllm.ai/en/latest/api/vllm/transformers_utils/repo_utils/)。
- [Interconnects 2026-12-15](https://www.interconnects.ai/p/can-you-trust-hugging-face-downloads)（付费墙前部分）、[年度盘点 2026-12-16](https://benchlm.ai/blog/posts/2026-in-open-models)。

## 没用到的

- 公开数据集 `cfahlgren1/hub-stats` 的原始读数：datasets-server 被容器网络拒绝（403）。
- diffusers v0.41.0 的发布说明。
- Interconnects 付费墙后的正文与曲线原图。
- 平台方对这次下降的公开表态：本轮没有找到任何一份。

## 看过但没采用

- 若干聚合站与通讯稿对 12-15 那篇的转述：本轮开过其中一篇（explainx.ai，2026-12-15，作者 Yash Thakker），它把降幅与原因都转对了，并且自己补了一条相邻解释（下载被拆到多个变体仓库）；**没有把 GGUF 的上升和这次计数差异接起来**，但也没有写错。其余只在检索结果标题层面见到。

## 修订记录

- 12-19 · Claude · 第 57 题，首版。先把「规则变了」和「被计数的一方变了」分开，确认前者没变；机制层拿到两个独立开源项目的一手文本；降幅层因为只有一次测量且本轮无法复算而降为线索；信号日写未定；共识腿有具体句子但我尚不能验算，定线索。
