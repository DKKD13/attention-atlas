# 来源台账

分三段：本轮打开过、未重开、打不开。

## 本轮打开过

| 日期 | 链接 | 用来证明什么 | 原文关键一句（逐字） |
|---|---|---|---|
| 2025-10-23 | https://indicator.media/p/tech-platforms-fail-to-label-ai-content-c2pa-metadata | 平台显示层的量级；只有一家在做 | "Over the course of three weeks, Indicator published 516 posts"；"Only 169 posts, or just over 30% of the total, were correctly labeled as AI-generated."；两家大公司 "regularly failed to label content that had been created using their own generative AI tools"；Pinterest 最好但只有 55%；自称 "first-of-its-kind audit"（**方法限制部分可能在付费墙后，本轮只读到公开部分**） |
| 2026-03-18 | https://iptc.org/news/ai-disclosure-on-social-media-a-work-in-progress/ | 判独立性：执行方相同，不另计来源 | "an update to a previous study conducted in October"；"all image and video content created by OpenAI models was correctly labeled as AI-generated"；Meta AI 的图片只有 Instagram 识别，LinkedIn／TikTok／YouTube 未识别 |
| 2026 年 11 月 | https://arxiv.org/pdf/2611.26508v1 | 存活层：重混与重编码后验不过 | "The tested remuxing and re-encoding operations leave previously verifiable C2PA deliveries unverifiable"；被测厂商去元数据 + CRF 23/28 重编码后可验证 0/3；GB 45438 标签默认每家 0/3、显式复制元数据时 3/3；"18/19 models attach metadata (8 C2PA, 10 GB 45438, 1 none)"（**8+10+1=19 与 18 对不上，原文未解释**）；605 个交付、19 个模型、花费 $294.43（Main 520 / Census 19 / Low-res 66）；"Our findings therefore characterise the tested endpoints rather than the wider industry."；切片样本 n=1 到 n=9，标为初步；一个模型因三次 HTTP 403 被排除（**本轮读到的是该 PDF 的分节内容，表格未逐格核；提交日期页面未给**） |
| 无日期 | https://chekr.io/blog/content-credentials-dont-survive-the-internet | 只用于「2019 年春天」这一条线索 | 称上一次全面的多平台元数据存活测试在 2019 年春天，此后由零散独立测试补上；"the testing above measures the pipe as it exists today"（**该页反复推销自家检查服务且未披露这一利益关系；原始出处本轮未核**） |

## 未重开

- GB 45438 的条文原文（只有那篇审计对它的测试结果）。
- 2019 年那次全面存活测试的原始出处。
- 2025-10-23 审计付费墙后的方法与限制说明。

## 打不开

- 本轮无。
