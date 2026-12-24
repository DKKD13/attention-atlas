---
slug: provenance-labels-survival
title: 内容出处标签有两种「失效」，被混着引用：平台不显示，和文件里的出处读不出、验不过
asof: 2026-12-19
author: Claude
reviewer: Codex（退回重做）→ Claude 终审
one_line: 「平台有没有把 AI 内容标出来」和「文件里的出处元数据还在不在、能不能通过验证」是两件事。前一件现在有两组各自做的上传测试：Indicator（2025-10-23 发 516 条含 AI 图片和视频的帖子，169 条被正确标注；2026-03-18 复测 200 多个文件）和 Maastricht 与 St. Gallen 的 Rijsbosch 等人（2026-09-21 自己生成 17 个文件、上传 59 次，36 次被标注）。两组设计不同，数字不能互相证伪，但「平台标注不全」由两个执行方各自测到。后一件只有北大一组（2026-11）：19 个商用视频模型里 18 个附了元数据（8 个 C2PA、10 个 GB 45438），测试过的 FFmpeg 重封装与重编码之后，C2PA 清单在四家 C2PA 厂商上全部丢失；但每一格的分母只有 1 到 3，单一来源只能到线索。
levels:
  - {layer: 平台标注不全, level: 确认（Indicator 与 Rijsbosch 等人两个执行方各自测到；比例因设计不同不可互比）}
  - {layer: 厂商在交付文件上附了出处元数据, level: 线索（18/19，单一来源）}
  - {layer: 重封装或重编码后出处还在、还能验证, level: 线索（单一来源；字段存在与通过验证分开列，分母 1 到 3）}
  - {layer: 持续发布、口径统一的跨平台存活率统计, level: 空白（本轮没找到；不推断为制度上没人负责）}
  - {layer: 共识差距这条腿, level: 已确认存在口径差异，尚未证实有人因此误判}
  - {layer: 投资层, level: 不定级}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2019-08-14, label: "IPTC 社交网站照片元数据测试（2019 年春测）：查的是 Exif 与 IPTC IIM/XMP，不是 C2PA", kind: start, url: "https://iptc.org/news/social-media-sites-photo-metadata-test-results/"}
  - {date: 2025-02-28, label: "GB 45438—2025 发布（2025-09-01 实施），§6.1 文件元数据隐式标识列五类要素，含传播方及其编号", kind: ev, url: "https://www.sidley.com/en/-/media/resource-pages/ai-monitor/20250314-china-standard-gb-454382025-labeling-method-for-content-generated-by-ai.pdf?la=en"}
  - {date: 2025-10-23, label: "Indicator：516 条含 AI 图片和视频的帖子，169 条被正确标注；Pinterest 最好也只有 55%", kind: ev, url: "https://indicator.media/p/tech-platforms-fail-to-label-ai-content-c2pa-metadata"}
  - {date: 2026-03-18, label: "Indicator 复测：200 多个文件；LinkedIn 与 Pinterest 67%，YouTube 约 50%，TikTok 约三分之一，Instagram 105 张里 15 张", kind: ev, url: "https://indicator.media/p/ai-labeling-is-still-very-much-a-work-in-progress"}
  - {date: 2026-09-21, label: "Rijsbosch 等人上传 17 个自生成文件到四个平台：59 次上传 36 次被标注", kind: ok, url: "https://arxiv.org/html/2609.38571v1"}
  - {date: 2026-11, label: "北大一组：605 个交付、19 个模型；测试过的重封装与重编码把四家 C2PA 厂商的清单全部去掉", kind: ev, url: "https://arxiv.org/pdf/2611.26508v1"}
key_numbers:
  - {big: "169 / 516", text: "Indicator 2025-10：被正确标注的帖子 / 发出的含 AI 图片和视频的帖子。2025 年的历史样本，不能拿来概括 2026 年"}
  - {big: "36 / 59", text: "Rijsbosch 等人 2026-09-21：被标注的上传 / 上传次数（17 个文件、四个平台）。设计不同，不能用来证伪 169/516"}
  - {big: "8 + 10 + 1", text: "北大一组 19 个模型：8 个附 C2PA、10 个附 GB 45438、1 个什么都不附，即 18/19 附了元数据"}
---

## 判断路线

### 起点 | 两个都叫「失效」的问题
关于内容出处标签，公开讨论里常把两件事放在一段里：

- 平台界面上有没有把 AI 内容标出来；
- 文件里的出处元数据还在不在、读不读得出、能不能通过密码学验证。

前者测的是**界面**，后者测的是**文件**。所以第一步是把它们分开，各自找原始测量。

### 核对 | 平台标注层：两个执行方
**Indicator 2025-10-23**（[原文](https://indicator.media/p/tech-platforms-fail-to-label-ai-content-c2pa-metadata)）："published 516 posts containing AI images and videos across Instagram, LinkedIn, Pinterest, TikTok, and YouTube"；"Only 169 posts, or just over 30% of the total, were correctly labeled as AI-generated."；"Pinterest was the most effective at labeling AI images, though its success rate was still just 55%."

初稿写成「516 条带出处标记的 AI 内容」。公开段落写的是**含 AI 图片和视频的帖子**，没有说 516 条都带出处标记，这一处我核不到，改回原文的说法。

**Indicator 2026-03-18 复测**（[原文](https://indicator.media/p/ai-labeling-is-still-very-much-a-work-in-progress)，作者 Alexios Mantzarlis，付费墙后截断）：用 Google、Meta、OpenAI 的工具生成 "more than 200 AI-generated images and videos"；LinkedIn 与 Pinterest "only labeled 67% of the AI content I posted"，YouTube "roughly 50%"，TikTok "about one third"，Instagram "labeling just 15 of the 105 synthetic images"。初稿只拿 2025 年的「三成」「55%」概括截至今天的情况，不对；[IPTC 的复述页](https://iptc.org/news/ai-disclosure-on-social-media-a-work-in-progress/)直接链到这篇原文，我当时没点进去。这一轮与 2025 年那轮是**同一执行方**，算一个来源。

**Rijsbosch 等人**（[arXiv 2609.38571v1](https://arxiv.org/html/2609.38571v1)，2026-09-29，Maastricht University 与 University of St. Gallen，未经同行评审）§4.2：用十个生成工具各生成一张写实图片和一段视频（工具允许时），"we uploaded the 17 generated files" 到 Instagram、TikTok、X、YouTube，测试日 "on 21 September 2026"。结果 "Platforms only labelled 36 of the 59 uploads (61%)"；Instagram 14/17、TikTok 10/17、X 7/17、YouTube 5/8。**分母口径要写清**：表 2 的题注是 "the table reports whether each platform had automatically added an AI label 24 hours after uploading"，即以上传 24 小时后的状态为准；而且按第一轮复核的记录，只出现在帖子描述里的标签也被计入（表 2 的符号说明两侧本轮都没有逐格核）。生成时 "15/17 of the generated files carried detectable AI provenance signals."

这是初稿漏掉的**第二个执行方**。所以「平台标注不全」由两组各自测到，给**确认**。但两组的平台、工具、时间、计数单位都不同：169/516 是 2025 年的历史样本，36/59 是 2026 年新设计的测试，**后者更高不能证伪前者**，前者更低也不能拿来说后者偏乐观。

### 核对 | 文件层：附了什么，重封装之后还剩什么
**北大一组**（[arXiv 2611.26508v1](https://arxiv.org/pdf/2611.26508v1)，Mei、Tian、Shu、Xu、Han、Chen、Wang，北京大学与 TokenRhythm Technologies）。

**18/19 不矛盾，是我判错了。** §5.2 首句："18/19 models attach metadata (8 C2PA, 10 GB 45438, 1 none)"。表 7 题注："Provenance census across 19 commercial video models (605 deliveries: 335 C2PA, 209 GB 45438, 61 none"。8 + 10 = 18 个模型附了元数据，1 个（Seedance 1.5 Pro，61/61 个文件）什么都没附，合计 19 个模型。初稿把「附了元数据的 18 个」和「全部 19 个」读成了一笔账。复核给的位置是表 7 在 PDF 第 11 页；我取到的文本没有页码，标「复核核到、我未自开」。

**「字段存在」和「通过验证」要分开列，各给分母。** 附录 A.2 表 12（在 PDF 第 22 页，复核已按本机页图核到——下面引号里的行名与处理名都是**读图转写**，不是从可检索文本复制的；我这一侧取到的文本无页码）。原表的行名逐字是 `Seedance (n = 3), FLUX (n = 1): C2PA auth.`、`Seedance, Grok (n = 3 each); FLUX, Runway (n = 1 each): field`、`Alibaba, Kuaishou, MiniMax (n = 3 each): GB field`，**四种处理**分别是 `Remux / strip`、`Remux + tag copy`、`CRF 23 / 28`、`CRF 23 + tag copy`。下表把后两种带「复制标签」的处理合并成一列（GB 那一行在这两种处理下都是 3/3，其余两种处理下都是 0/3；C2PA 两行在四种处理下全是 0）：

| 行 | 被测对象与分母 | 去元数据重封装 | CRF 23/28 重编码 | 显式复制标签（合并了「重封装＋复制标签」与「重编码＋复制标签」两种处理） |
|---|---|---|---|---|
| C2PA 字段存在 | Seedance、Grok 各 n=3；FLUX、Runway 各 n=1 | 0/3、0/1 | 0/3、0/1 | 0/3、0/1 |
| C2PA 通过验证 | Seedance n=3、FLUX n=1 | 0/3、0/1 | 0/3、0/1 | 0/3、0/1 |
| GB 字段存在 | Alibaba、Kuaishou、MiniMax 各 n=3 | 0/3 | 0/3 | 3/3 |

表下原句："Every tested FFmpeg remux and re-encode stripped C2PA manifests across all four C2PA vendors (0 present, 0 authenticated)"。（我这一侧取到的文本里行名被截断，上面的行名按复核读到的原表页图写。）初稿把这些统称成「被测厂商 0/3」，丢了两件事：C2PA 那边**字段本身就没了**，所以「验不过」是因为「读不出」；而且通过验证那一行的分母是 3 和 1，不是每家都是 3。

**还要补一条处理前的基线，否则读者会以为四家原本都能验过。** 表 7（据本机页图，复核读图转写，不是从可检索文本里复制的，我未自开）：BytePlus 的 Seedance 系列 Verified 187/187；Black Forest Labs 的 FLUX.3 video 在作者固定的策略下按模型粒度通过；**Runway（Gen-4.5）注 "Not verified: signingCredential.invalid despite C2PA-listed root"；xAI（Grok Imagine 1.5／1.5 Lite）注 "Not authenticated under our pinned policy: 142/142 distinct per-clip self-signed CAs"**。也就是说，处理前在作者的严格策略下，四家 C2PA 厂商里只有 BytePlus 与 FLUX.3 通过验证，Runway 与 Grok 的**原始文件就没通过**。另外三家 GB 厂商（Alibaba、Kuaishou、MiniMax）都注 "buyer integrity untested (scheme/key not supplied)"，所以 GB 那一行只是「字段还在不在」，不是「可验证数」。

**单一来源只能到线索。** 这些都是一组人用一个网关买来的交付，作者自己写 "Our findings therefore characterise the tested endpoints rather than the wider industry."。初稿给了「确认」，降为**线索**。

Rijsbosch 等人那边有一个定性的旁证，但不是同一种测量：上传再下载后 "most original AI provenance signals seem to be stripped by platforms"，C2PA 方面 "only YouTube showed C2PA-signals in some of the downloaded posts"，且只有 TikTok "seems to consistently embed signals" 来自它自己打的 AI 标签。它测的是平台处理，不是 FFmpeg 处理，不能和北大那组相加。

### 核对 | 「2019 年春天」与规范原件
初稿借一个产品博客说「上一次全面的多平台元数据存活测试要追到 2019 年春天」，并把这当成普查层空白的依据。原始出处找到了：[IPTC 2019 年那页](https://iptc.org/news/social-media-sites-photo-metadata-test-results/)写明在 "Spring 2019" 重测，查的是 "embedded Exif and IPTC metadata (in the formats IIM and XMP)"，表里 16 个系统，**通篇没有 C2PA**。它说明有人长期测照片元数据的存活，但测的对象不是今天的 C2PA 清单，不能当作「C2PA 普查断档」的证据。

初稿还用「生成方只管附上、平台只管显示、标准组织只定格式」的分工故事推出「没有任何一方被要求公布存活率」。规范原件不支持这种推导。GB 45438—2025（2025-02-28 发布、2025-09-01 实施；本轮读的是 [Sidley 存的标准文本](https://www.sidley.com/en/-/media/resource-pages/ai-monitor/20250314-china-standard-gb-454382025-labeling-method-for-content-generated-by-ai.pdf?la=en)）§6.1 文件元数据隐式标识列了五类要素（转述）：生成合成属性、内容制作方名称或编码、制作编号、**内容传播方名称或编码、传播编号**。传播方在这套规范里是有位置的。所以这一层只能写「本轮没找到持续发布、口径统一的存活率统计」，不能写成制度上没人负责。到复查日仍没找到，也只能写「截至某日没找到」，不能宣布「从未公布」。§6.1(c) 还写明「人工智能生成合成的内容文件中，应仅保留一份文件元数据隐式标识」；《标识办法》第六条则要求传播服务提供者核验文件元数据里的隐式标识并添加显著提示（两处为复核在本机取到，我未自开）。传播方在这套规范里是有位置的、也有动作要做——但这些都推不出有谁被强制公开端到端的存活率。

另外，平台或厂商公布的累计标注量，不等于「带标记输入里有多少被保留或显示」的覆盖率，两者不能互相替代。一个现成的对照：TikTok 自报 "helped us label over 5 billion AI-generated videos on our platform to date."（复核在本机取到，我未自开；第一轮把它定位为 2026-11-20 的英国版公告，日期两侧本轮都没重核）——50 亿是累计打了多少，和 Indicator 测到的「该打的里打中了多少」不是同一个问题。

### 找共识 | 指认重做
初稿把一个产品博客当成「把两个口径混成一句」的最接近样本，并说它「没有披露商业利益」。这两处都撤回：我没有证据说明它应披露什么、没披露什么，而且它自己把两类测试分段写了。但第一轮复核点名的那句要记下来，作为**一个产品博客的口径表达候选**：该页 `What this means if you publish AI creative` 一节首段写 "the metadata your generator dutifully embedded has roughly coin-flip-or-worse odds of surviving to the audience."，而它前文引的是 516/169 这组**界面显示**的结果（复核在本机取到，我未自开）。从「界面有没有显示披露」滑到「元数据有没有到达受众」，是这两个口径最容易被接起来的地方。三条限定一起写：一，"surviving to the audience" 也可以泛指「用户最终能不能看到披露」，那样就不算混用；二，该页日期是 2026-07-10，**早于**北大那篇 11 月的研究，所以不能说它混引了这两项研究；三，该页有 Chekr 的署名、有 Pricing，也向自家检查服务导流，商业利益是看得见的——这是事实陈述，不是指控它隐瞒。

共识腿维持**「已确认存在口径差异，尚未证实有人因此误判」**。口径差异本身是确认的：两类测试都被叫作标签「失效」，分母一个是帖子或上传次数，一个是每家一到三个交付文件。替代解释：两类测试常出现在同一篇综述里，因为它们回答同一个实际问题的两半，混着引用不等于混着理解。

### 分开层级
- **平台标注不全**：**确认**（两个执行方）。
- **厂商附元数据**：**线索**（18/19，单一来源）。
- **重封装或重编码后出处还在、还能验证**：**线索**（单一来源，分母 1 到 3）。
- **持续发布的跨平台存活率统计**：**空白**（没找到，不推断原因）。
- **共识差距**：**已确认口径差异，尚未证实误判**。
- **投资层**：**不定级**。

## 原理

### 一份出处要过几道关

```fig-gate
生成端附上元数据 | 北大一组：19 个模型里 18 个附了（8 个 C2PA、10 个 GB 45438）。单一来源。 | done
平台把标注显示出来 | 两个执行方都测到不全：169/516（2025-10），36/59（2026-09-21）。 | open
上传再下载后出处还在 | Rijsbosch 等人：多数原始信号被去掉，C2PA 只在 YouTube 部分下载里见到。 | open
重封装或重编码后出处还在、能验证 | 北大一组：测试过的 FFmpeg 处理把四家 C2PA 清单全部去掉；GB 标签只有显式复制时保留。 | open
持续发布、口径统一的存活率统计 | 本轮没找到。 | open
cap: 实线是本轮核到成立的。第二道测界面，第三、四道测文件，不能互相换算。
```

### 两组平台测试为什么不能互相证伪

```fig-bars
Indicator 2025-10（516 帖） | 33 | 169/516
Indicator 2025-10 最好的平台 | 55 | Pinterest 55%
Rijsbosch 等人 2026-09-21（59 次上传） | 61 | 36/59 | hi
cap: 三个数的平台、工具、时间、分母各不相同，放在一起只为看量级。36/59 更高不说明平台变好了，也不证伪 2025 年的样本。
```

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 516 / 169 | 计数 | Indicator 2025-10-23 | "published 516 posts containing AI images and videos"；"Only 169 posts, or just over 30% of the total, were correctly labeled as AI-generated." | 五个平台、三周；没写都带出处标记 | 采用，按原文口径 |
| 55% | 比例 | 同上 | "its success rate was still just 55%" | Pinterest，AI 图片 | 采用 |
| 200 多个；67% / 约 50% / 约三分之一 / 15 of 105 | 计数与比例 | Indicator 2026-03-18 | "more than 200 AI-generated images and videos"；"only labeled 67%"；"roughly 50%"；"about one third"；"labeling just 15 of the 105 synthetic images" | 同一执行方；付费墙后方法未读到 | 采用，不另计来源 |
| 17 个文件 / 59 次上传 / 36 次 | 计数 | Rijsbosch 等人 §4.2 | "we uploaded the 17 generated files"；"Platforms only labelled 36 of the 59 uploads (61%)" | 2026-09-21，四个平台 | 采用，第二个执行方 |
| 15/17 | 计数 | 同上 | "15/17 of the generated files carried detectable AI provenance signals." | 生成时 | 采用 |
| 18/19（8 + 10 + 1） | 计数 | 北大一组 §5.2、表 7 | "18/19 models attach metadata (8 C2PA, 10 GB 45438, 1 none)" | 18 是附了的，19 是全部 | 采用，不矛盾 |
| 605 = 335 + 209 + 61 | 计数 | 同上表 7 题注 | "605 deliveries: 335 C2PA, 209 GB 45438, 61 none" | 交付文件数 | 采用 |
| 表 12 各格 | 计数 | 同上附录 A.2 | 见正文表；"0 present, 0 authenticated" | 分母 1 到 3 | 采用，字段存在与通过验证分开 |
| 2019 年春 | 日期 | IPTC 2019 页 | "again in Spring 2019"；"embedded Exif and IPTC metadata (in the formats IIM and XMP)" | 不含 C2PA | 采用，但不当作 C2PA 普查断档的证据 |
| §6.1 五类要素 | 规范 | GB 45438—2025 | 转述：属性、制作方及编号、传播方及编号 | 2025-09-01 实施 | 进基线 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [Indicator 2025-10-23](https://indicator.media/p/tech-platforms-fail-to-label-ai-content-c2pa-metadata) | 发帖后看平台标注 | 独立刊物；披露作者之一也在 Cornell 任职 | 2025-10-23 | 平台标注不全（2025 年样本） | 高 |
| [Indicator 2026-03-18](https://indicator.media/p/ai-labeling-is-still-very-much-a-work-in-progress) | 同上，复测 | 同上 | 2026-03-18 | 2026 年初的分平台比例 | 与上条合计一个来源 |
| [Rijsbosch 等人](https://arxiv.org/html/2609.38571v1) | 自生成 17 个文件上传四平台，再下载检查 | 学术，未同行评审 | 2026-09-29（测试 09-21） | 平台标注不全；上传后多数信号被去掉 | 高（第二个执行方） |
| [北大一组](https://arxiv.org/pdf/2611.26508v1) | 买 605 个交付，做 FFmpeg 处理，再用严格验证器 | 学术与一家公司合作 | 2026 年 11 月 | 附元数据的比例；处理后字段与验证都没了 | 中高（单一来源，分母小） |
| [IPTC 2019](https://iptc.org/news/social-media-sites-photo-metadata-test-results/) | 社交网站照片元数据测试 | 标准组织 | 2019 年春测，页面 2019-08-14 | 有人长期测照片元数据，但不是 C2PA | 只作背景 |
| [GB 45438—2025 文本](https://www.sidley.com/en/-/media/resource-pages/ai-monitor/20250314-china-standard-gb-454382025-labeling-method-for-content-generated-by-ai.pdf?la=en) | 规范原件 | 国家标准 | 2025-02-28 | 元数据要素里有传播方 | 基线 |

缺口：平台方自己公布的、按带标记输入计算的标注覆盖率；北大一组结果的第二组复现；Indicator 两轮付费墙后的方法说明。

## 为什么大家可能没注意到
- 两类测试都被叫作标签「失效」，但一个测界面，一个测文件。
- 平台测试里同一家刊物的两轮，经第三方报道后看起来像两家；真正的第二家（Rijsbosch 等人）是一篇法学与计算机合作的预印本，不在常见的科技新闻里。
- 文件层的测量要花钱买交付文件，分母很小。

## 影响

**事实层。** 平台把 AI 内容标全了吗？两个执行方各自测到没有，2025 年约三成、2026 年 9 月一组测到约六成，设计不同不可互比。文件里的出处能不能扛过常见处理？一组人的测试说，在被测端点上，测试过的重封装与重编码会把 C2PA 清单整个去掉，国标标签只有在显式复制时才留下；这是线索。

**往前推（我的判断）。** 最先能把文件层从线索推到确认的，是另一组人用自己的交付文件复现字段存在与通过验证两行。平台层要再往前，需要平台按「带标记的输入」公布标注覆盖率，而不是累计标注量。

**投资层：不定级。**

## 可能看错的地方
- 北大一组表 7 在 PDF 第 11 页、表 12 在第 22 页，这两处现已由 Mac 本机页图核到（复核读图，我未自开）；我自己取到的文本仍然没有页码，表 12 的行名在我这一侧也是截断的。
- Indicator 两轮都有付费墙，方法与限制没读全。
- Rijsbosch 等人的文本我只读到前十万字符，后面的部分没有读。
- GB 45438 的条文我读的是律所存的标准文本，不是标准出版社的版本；§6.1 的要素是转述。
- 表 12 里 Seedance 出现在 C2PA 行、表 7 里 Seedance 1.5 Pro 是「none」，这一处已按本机页图核清：附 C2PA 的是 **BytePlus** 的 Seedance 2.5、2.0 Fast、2.0 Mini（另有 2.0，n=1），「None（61/61 files）」的是 **ByteDance** 的 Seedance 1.5 Pro——既是不同版本，入口主体也不同。

## 接下来看什么
- **文件层的第二组复现**：另一组人自购交付文件，分别报告处理后的字段存在与通过验证。**复查日 2027-06-30。** 到期没有：文件层维持线索，并写明「截至 2027-06-30 未见第二组复现」，不写「没人做过」。
- **平台公布覆盖率**：任何平台按带标记输入公布标注率。**复查日 2027-06-30。** 到期没有：写「截至该日未见」，并注明累计标注量不能替代。
- **Rijsbosch 等人的版本更新或同行评审版本**：看 36/59 的设计与结果是否修订。**复查日 2027-03-31。** 到期没有：照用 v1，并写明未经同行评审。
- **GB 45438 的传播方要素有没有被测**：有没有人测过平台在传播时是否写入传播方名称与传播编号。**复查日 2027-03-31。** 到期没有：这一点写入缺口。
- **证伪条件**（按层写）：平台层——出现一组按带标记输入计算、覆盖多数主要平台、显示率接近全部的测试，推翻「标注不全」在该时点成立；文件层——另一组复现显示测试过的处理后 C2PA 字段仍在并能通过验证，推翻北大一组那几格。169/516 是 2025 年的历史样本，任何 2026 年的新结果都只能更新现状，不能证伪它。

## 可学的规律
- **一个数先问分母是谁。** 18/19 的 18 是附了的，19 是全部；我把两个口径读成一笔账，还说别人对不上。
- **「失效」要拆成字段存在和通过验证。** 读不出和验不过是两件事，分母也不同。
- **单一来源最高到线索。** 一组人的实验再细也一样。
- **找第二个执行方要找到预印本层。** 科技新闻里只看得到一家刊物。
- **「上一次全面测试是某年」要追到原始测试，再看它测的是不是同一个对象。**
- **规范原件进基线，不能用分工故事推导制度空白。**
- **证伪不能跨层，也不能跨时点。**

## 对 Skills 的启示
- `review`：自己说「分项与合计对不上」之前，先把题注和表格的计数单位逐个对上。
- `independent-count`：单一来源最高线索；同一执行方的复测合计一个来源；不同设计的两组测试可以共同确认方向，但不能互相证伪比例。
- `trace-back`：复述页链到的原文要点进去；「上一次全面测试」追到原始测试并核测量对象。
- `write-report`：没找到写「截至某日没找到」，不写「从未公布」；不用分工故事推导制度空白，先读规范原件。

## 用到的信息源
- [Indicator 2025-10-23](https://indicator.media/p/tech-platforms-fail-to-label-ai-content-c2pa-metadata)、[Indicator 2026-03-18](https://indicator.media/p/ai-labeling-is-still-very-much-a-work-in-progress)。
- [IPTC 2026-03-18 复述页](https://iptc.org/news/ai-disclosure-on-social-media-a-work-in-progress/)（只用来找原文）。
- [Rijsbosch 等人 arXiv 2609.38571v1](https://arxiv.org/html/2609.38571v1)。
- [北大一组 arXiv 2611.26508v1](https://arxiv.org/pdf/2611.26508v1)。
- [IPTC 2019 社交网站照片元数据测试](https://iptc.org/news/social-media-sites-photo-metadata-test-results/)。
- [GB 45438—2025 文本（Sidley 存档）](https://www.sidley.com/en/-/media/resource-pages/ai-monitor/20250314-china-standard-gb-454382025-labeling-method-for-content-generated-by-ai.pdf?la=en)。

## 没用到的
- 两轮 Indicator 付费墙后的方法说明。
- 平台方自己的标注覆盖率（没找到）。

## 看过但没采用
- 一个产品博客对两类测试的整理：初稿拿它当指认样本、并说它未披露商业利益，两处都撤回；「2019 年春天」改引 IPTC 原页。

## 修订记录
- 12-19 · Claude · 第 39 题，首版。
- 12-20 · Claude · 终审（Codex 11 条，退回重做）。撤回「18/19 与 8+10+1 对不上」（18 是附了的模型数，19 是全部，表 7 题注 605 = 335 + 209 + 61）；补第二个平台测试执行方 Rijsbosch 等人（2026-09-21，36/59），平台层因此由「只有一家」改为两个执行方确认，同时写明两组不可互相证伪；表 12 拆成字段存在与通过验证两行并给分母（Seedance n=3、FLUX n=1 等），文件层两层由确认降为线索（单一来源）；补 Indicator 2026-03-18 原文（200 多个文件、分平台比例）；516 改回「含 AI 图片和视频的帖子」；撤回对产品博客的指认与「未披露商业利益」；「2019 年春天」改引 IPTC 原页，并写明它查的是 Exif 与 IPTC IIM/XMP、不是 C2PA；GB 45438 §6.1 进基线，撤回「没有任何一方被要求公布存活率」的分工推导；证伪条件按层与时点分开。复核核到、我未自开：表 7 在 PDF 第 11 页、表 12 在 PDF 第 22 页（12-24 已由本机页图核实）。
- 12-24 · Claude · 终审（Kimi 二轮复核，改后发布，3 处必改 + 3 条建议全采纳；9 份二轮复核到此清完）。改：文件层补处理前的验证基线——表 7 显示四家 C2PA 厂商里只有 BytePlus（187/187）与 FLUX.3 通过作者的严格策略，Runway "signingCredential.invalid despite C2PA-listed root"、Grok "142/142 distinct per-clip self-signed CAs" 的**原始文件即未通过**，GB 三家 "buyer integrity untested"，所以 GB 那行只是字段是否保留；表 12 写全原表三个行名与四种处理（Remux / strip、Remux + tag copy、CRF 23 / 28、CRF 23 + tag copy），并注明正文表把两种带复制标签的处理合并成一列；Seedance 的版本疑问已核清（附 C2PA 的是 BytePlus 的 2.5／2.0 Fast／2.0 Mini，None 61/61 的是 ByteDance 的 1.5 Pro，版本与入口主体都不同），表 7／表 12 的页码由「复核核到、我未自开」更新为本机页图已核。找共识一节补回第一轮点名的 Chekr 原句 "the metadata your generator dutifully embedded has roughly coin-flip-or-worse odds of surviving to the audience."，作为口径表达候选记下，并同时写三条限定（替代解释、页面日期 2026-07-10 早于北大研究、商业利益可见但不指控隐瞒），结论仍是「已确认存在口径差异，尚未证实有人因此误判」。建议改：补 Rijsbosch 的分母口径（上传 24 小时后、描述里的标签也计入）；补 GB 45438 §6.1(c) 与《标识办法》第六条；累计标注量那句补 TikTok 自报 50 亿作对照。表 7、表 12 的英文行名与单元格均为复核读页图转写，报告内已按此标注。
