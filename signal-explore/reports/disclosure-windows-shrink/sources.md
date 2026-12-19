# 用到的源（disclosure-windows-shrink）

一行一个：日期 · 链接 · 用来证明什么 · 原文关键一句（逐字）。本轮（12-19 终审）实际打开过的在上半部分；下半部分是从本项目其它报告的核对结果转用的，标注清楚。

## 本轮打开过的

- 2026-11-13 · https://projectzero.google/2026/11/disclosure-policy.html · 三档时间表、取消 soak time 的理由、产出速度、自动化目标 · "Starting today, our policy is “Full 90”" / "On February 2, 2027, we will move to a “Full 60” policy where vulnerabilities are disclosed after 60 days." / "On January 3, 2028, we will move to a “Full 30” policy where vulnerabilities are disclosed after 30 days." / "Patch soak time is no longer meaningful in a world where attackers" / "We are finding several vulnerabilities a week in targets where we once found a few vulnerabilities a year." / "Allow for the policy to be automated by both Project Zero and vendors"
- 2026-11-16 · https://www.anthropic.com/research/coordinated-vulnerability-disclosure-timelines · 新时限、生效日、过渡条款、三条例外 · "The new timelines apply to vulnerabilities reported to vendors and maintainers on or after January 1, 2027." / "In-progress reports as of that date will keep their existing deadlines." / "we will wait 30 days instead of 45 after a patch is available before sharing full technical details" / "In these cases, we will work with the vendor on a remediation timeline." / "This new policy update will not apply to AI-discovered findings that have not received human review"
- 2026-12-17 · https://www.vulncheck.com/blog/cvd-timeline-update-2027 · 第三家的新旧期限，以及它照搬 PZ 节奏 · "Previously, Vulncheck gave software suppliers 120 days to remediate vulnerabilities we reported to them." / "Starting February 2, 2027, our policy will give suppliers 60 days" / "On January 3, 2028, we will move to a 30-day remediation and disclosure policy." / "This cadence matches Google Project Zero's recently revised disclosure policy"

## 初稿时打开过、本轮未重开

- 2026-02-05 · https://www.anthropic.com/research/zero-days · 起点，以及那句自认规范可能撑不住 · "Industry-standard 90-day windows may not hold up against the speed and volume of LLM-discovered bugs."
- 2026-11-02 快照 · https://red.anthropic.com/2026/cvd/ · 看板 5,087 / 680 / 629，以及「差值不是积压」的告诫 · （数字取自看板与转述页，原文一句本轮未重新摘录）

## 从本项目其它报告转用（ai-finds-cves 那一题核对过，本轮未重开）

- 2025-07-14 · Stenberg 博客 · curl 的提交质量快照与安全团队人力口径（7 人、每份报告 3 到 4 人、每人约 30 分钟）
- 2026-01-26 · Stenberg 博客 · bug bounty 宣布终止（停止日 1-31，终止时 87 个、逾 10 万美元）
- 2026-04-22 · Stenberg 博客 · 反向结果 · "The slop situation is not a problem anymore."
- 2026-10-14 · Stenberg 博客 · 35 个与 AISLE 相关的 curl CVE · "nothing but positive experiences"
- 2026-01-27 · OpenSSL 3.6.1 公告 · 12 个问题的报告信用归于 AISLE 人员；第一项另有一位非 AISLE 的独立报告者
- 2026-12-05 快照 · https://red.anthropic.com/2026/cvd/ · 5,279 / 718 / 1,424

## 打不开或未打开

- 复核方指出的三条反向材料（2026-11-15、11-17、11-20）：本轮未重开原件，未作为证据引用。
- AISLE 发布页：一手自述，未作独立复核。
