# 来源台账

分三段：本轮打开过、未重开、打不开。**发布日**是来源自己写的日期，**打开日**是我取到它的日期（WebFetch 取的是存档副本，存档时间另注）。逐字栏只放原文逐字；转述一律标「转述」。

## 本轮打开过

| 发布日 | 打开日 | 链接 | 用来证明什么 | 原文关键一句（逐字；转述另标） |
|---|---|---|---|---|
| 2025-10-23 | 2026-12-19 | https://indicator.media/p/tech-platforms-fail-to-label-ai-content-c2pa-metadata | 平台标注不全（2025 年样本）；516 的口径 | "published 516 posts containing AI images and videos across Instagram, LinkedIn, Pinterest, TikTok, and YouTube"；"Only 169 posts, or just over 30% of the total, were correctly labeled as AI-generated."；"Pinterest was the most effective at labeling AI images, though its success rate was still just 55%."；"(Disclosure: Alexios also works at Cornell University.)" |
| 2026-03-18 | 2026-12-19 | https://indicator.media/p/ai-labeling-is-still-very-much-a-work-in-progress | 同一执行方的复测 | "more than 200 AI-generated images and videos using Google, Meta, and OpenAI tools"；"only labeled 67% of the AI content I posted"（LinkedIn、Pinterest）；"roughly 50%"（YouTube）；"about one third"（TikTok）；"labeling just 15 of the 105 synthetic images"（Instagram）。付费墙后截断 |
| 2026-03-18 | 2026-12-19 | https://iptc.org/news/ai-disclosure-on-social-media-a-work-in-progress/ | 只用来找原文 | "an update to a previous study conducted in October"（链到上一行原文） |
| 2026-09-29（v1；测试 2026-09-21） | 2026-12-19 | https://arxiv.org/html/2609.38571v1 | 第二个平台测试执行方；上传后信号被去掉 | §4.2："on 21 September 2026"；"we uploaded the 17 generated files"；"Platforms only labelled 36 of the 59 uploads (61%)"；"15/17 of the generated files carried detectable AI provenance signals."；"most original AI provenance signals seem to be stripped by platforms"；"only YouTube showed C2PA-signals in some of the downloaded posts"。转述：Instagram 14/17、TikTok 10/17、X 7/17、YouTube 5/8；作者 Rijsbosch、Bekavac、Tari、van Dijck、Kollnig，Maastricht University 与 University St. Gallen；未经同行评审。只读到前十万字符 |
| 2026 年 11 月 | 2026-12-19 | https://arxiv.org/pdf/2611.26508v1 | 文件层：附元数据、处理后字段与验证 | §5.2："18/19 models attach metadata (8 C2PA, 10 GB 45438, 1 none)"；表 7 题注："Provenance census across 19 commercial video models (605 deliveries: 335 C2PA, 209 GB 45438, 61 none"；表 12 下："Every tested FFmpeg remux and re-encode stripped C2PA manifests across all four C2PA vendors (0 present, 0 authenticated)"；"Our findings therefore characterise the tested endpoints rather than the wider industry."。转述：表 12 C2PA auth. 行 Seedance n=3、FLUX n=1；字段行 Seedance、Grok 各 n=3，FLUX、Runway 各 n=1；GB 字段行 Alibaba、Kuaishou、MiniMax 各 n=3，显式复制时 3/3。作者 Mei 等，北京大学与 TokenRhythm Technologies。存档副本 2026-12-01，无页码 |
| 2019-08-14（页面修改时间；2019 年春测） | 2026-12-19 | https://iptc.org/news/social-media-sites-photo-metadata-test-results/ | 「2019 年春天」的原始出处；测量对象不是 C2PA | "again in Spring 2019"；"embedded Exif and IPTC metadata (in the formats IIM and XMP)"；转述：表里 16 个系统，通篇无 C2PA |
| 2025-02-28（实施 2025-09-01） | 2026-12-19 | https://www.sidley.com/en/-/media/resource-pages/ai-monitor/20250314-china-standard-gb-454382025-labeling-method-for-content-generated-by-ai.pdf?la=en | GB 45438—2025 §6.1 进基线 | "生成合成标签要素:内容的人工智能生成合成属性信息"；转述：其余四类为内容制作方名称或编码、制作编号、内容传播方名称或编码、传播编号；每个文件只保留一个元数据隐式标识 |

## 复核核到、我未自开

- 北大一组表 7 在 PDF 第 11 页、表 12 在 PDF 第 22 页（我取到的文本无页码）。

## 终审撤回

- 初稿逐字栏把 516 写成「带出处标记」的帖子；公开原文是 "516 posts containing AI images and videos"。
- 初稿把一个产品博客（chekr.io）当作「2019 年春天」的出处和共识腿的指认样本，并说它未披露商业利益；改引 IPTC 原页，撤回指认与「未披露」一句。
- 初稿把「18/19」与「8 + 10 + 1」记为原文内部矛盾；是我把两个分母读成一笔账。

## 未重开

- 两轮 Indicator 付费墙后的方法说明。
- Rijsbosch 等人 v1 前十万字符之后的部分。

## 打不开

- 本轮无。
