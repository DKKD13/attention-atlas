---
slug: ai-finds-cves
title: AI 找漏洞进入维护流程，数量口径仍对不上
asof: 2026-12-19
author: Kimi
reviewer: Claude（终审）
one_line: OpenSSL、curl 与 Anthropic 的公开记录确认，AI 参与的漏洞发现已经进入实际修复流程。但同一个 curl 在 2026 年 7 月整月关闭了漏洞报告入口，10 月又把九成以上的报告赶出私密渠道，所以「这套验证闸门可以推广」只能是线索。backlog 的「15 对 5」不是同一单位：15 是 AISLE 相关的 OpenSSL CVE 个数，5 是 Stingrai 的事件行数。行业自主发现占比仍无法从这些材料算出。
levels:
  - {layer: 世界层（AI 参与的漏洞发现与修复）, level: 确认}
  - {layer: 维护流程层（验证闸门能否推广）, level: 线索}
  - {layer: 严格归因层（自主发现的占比）, level: 线索}
  - {layer: 投资层（验证、分流与修复服务）, level: 线索}
  - {layer: 价格层, level: 另记}
  - {layer: 共识差距这条腿, level: 不成立}
window: 6 到 12 个月
signal_day: 2025-06-24
timeline:
  - {date: 2024-11-01, label: "Project Zero 公布 Big Sleep 的 SQLite 漏洞，维护者当天修复", kind: start, url: "https://projectzero.google/2024/10/from-naptime-to-big-sleep.html"}
  - {date: 2025-06-24, label: "XBOW 公布近 1,060 份提交、130 份已解决，第二家独立团队", kind: sig, url: "https://xbow.com/blog/top-1-how-xbow-did-it"}
  - {date: 2025-07-15, label: "Big Sleep 参与的 SQLite CVE 发布", kind: ev, url: "https://cveawg.mitre.org/api/cve/CVE-2025-6965"}
  - {date: 2025-09-30, label: "OpenSSL 发布首个 AISLE 相关的 3 个 CVE", kind: ev, url: "https://openssl-library.org/news/secadv/20250930.txt"}
  - {date: 2025-10-29, label: "AISLE 公开自主分析器主张", kind: ev, url: "https://aisle.com/blog/aisle-discovers-three-of-the-four-openssl-vulnerabilities-of-2025"}
  - {date: 2026-01-26, label: "curl 宣布终止奖金计划", kind: ev, url: "https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/"}
  - {date: 2026-04-22, label: "curl 报告确认率回升，垃圾报告不再构成原问题", kind: ev, url: "https://daniel.haxx.se/blog/2026/04/22/high-quality-chaos/"}
  - {date: 2026-05-22, label: "Anthropic 公布 Glasswing 首轮人工复核漏斗", kind: ok, url: "https://www.anthropic.com/news/glasswing-initial-update"}
  - {date: 2026-07-01, label: "curl 整月关闭漏洞报告入口，08-03 才重开", kind: ev, url: "https://daniel.haxx.se/blog/2026/06/15/curl-summer-of-bliss/"}
  - {date: 2026-10-14, label: "curl 自己确认 AISLE 相关 35 个 CVE", kind: ok, url: "https://daniel.haxx.se/blog/2026/10/14/a-curl-audit-by-aisle/"}
  - {date: 2026-10-26, label: "curl 把低危中危报告移出私密渠道，改走公开 issue", kind: ev, url: "https://daniel.haxx.se/blog/2026/10/20/do-minor-curl-vulnerabilities-in-the-open/"}
  - {date: 2026-12-05, label: "Anthropic 更新完整披露快照", kind: ok, url: "https://red.anthropic.com/2026/cvd/"}
key_numbers:
  - {big: "15 对 5", text: "前者是 AISLE 相关 OpenSSL CVE 个数，后者是 Stingrai 的事件行数，不是同一分母"}
  - {big: "60,727 → 1,424", text: "Anthropic 12-05 快照中候选到上游修复的数量，中间还有两条不同报送路径"}
  - {big: "低于 5% → 15% 到 16%", text: "curl 2025 年与 2026 年 4 月的报告确认率，时期不同，不是严格对照实验"}
  - {big: 9 个均无公开记录, text: "depthfirst 所列 39210 至 39218 在 12-19 的 CVE 官方查询结果，不等于漏洞不存在"}
---

## 判断路线

### 起点 | 先看到四组看似互相打架的数字

backlog 把四件事放在一起：LessWrong 转述 AISLE 在 OpenSSL 的 12/12，curl 因 AI 垃圾报告关闭奖金计划，Stingrai 的严口径表只有 5 条，FFmpeg 又出现 21 个零日。我最初要查的是：AI 找漏洞到底产生了真实成果，还是只产生了更多报告？严口径表和厂商自报为什么差得这么远？

LessWrong 原帖本轮返回 429，所以没有把其中的句子当证据。直接可读的一手入口是 OpenSSL 的发布说明、Stenberg 的博客和厂商自己的技术文章。

来源：[OpenSSL 3.6.1 发布说明](https://github.com/openssl/openssl/releases/tag/openssl-3.6.1)；[Stenberg，2026-01-26](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)；[Stingrai 追踪表](https://www.stingrai.io/blog/ai-attributed-cve-tracker-2026-verified-credits)

### 核对 | OpenSSL 的 12 个都能核到，但公告证明的是 AISLE 人员报告，不是无人参与

OpenSSL 2026-01-27 安全公告逐项列出 12 个 CVE。每一项的报告者栏都有 AISLE Research 的研究员。严重性为 1 个 High、1 个 Moderate、10 个 Low。CVE-2025-11187 还列了 Metadust 的 Hamza 作为独立共同报告者，所以「12/12 全由 AISLE 独家发现」并不准确。

公告还列出修复作者。AISLE 人员参与修复的有 5 项：CVE-2025-15468、66199、68160、69418 和 69421。发现、报告和写补丁是三种不同贡献，不能都写成「AI 拿了 12 个补丁」。

AISLE 自己 01-26 的文章说它的自主分析器发现了全部 12 个，并称其中 5 个修复建议被纳入 OpenSSL。OpenSSL 的公告可以交叉确认 AISLE 人员、报告和修复，但公告本身没有出现 AI 或 autonomous 字样。自主性归因仍要依赖 AISLE 自述。

> 一手公告足以把「AISLE 相关漏洞被维护者接受并修复」定为事实，却不足以把「12 个全部由机器自主发现」定为事实。

来源：[OpenSSL 2026-01-27 原始安全公告](https://openssl-library.org/news/secadv/20260127.txt)；[AISLE 的 12/12 自述](https://aisle.com/blog/aisle-discovered-12-out-of-12-openssl-vulnerabilities)

### 往回追 | 15 的算式可以复走，但它不是 Stingrai 那张表的反证

OpenSSL 2025-09-30 的公告里，已经有 3 个 CVE 由 Stanislav Fort（Aisle Research）报告并参与修复。加上 2026-01-27 的 12 个，合起来是 15 个 AISLE 相关 OpenSSL CVE，这是我的逐项计数。

按编号年份看，2025 年 9 月的 3 个加上 2026 年 1 月批次中的 10 个 CVE-2025-*，共 13 个；另外 2 个是 CVE-2026-22795 和 22796。因此「13 + 2 = 15」也能复走。编号年份不是公开日年份。

到 2026-04-07，OpenSSL 又发布 7 个问题，其中 5 个有 AISLE 报告者。AISLE 因此把三次发布合计为 20 个，并称其中 10 个修复来自自己的系统。这个 20 和 10 是截至 4 月的厂商累计口径，不应该倒写进 1 月的 15。

> backlog 里的 15 不是凭空来的。问题在于拿它去和另一张表的「5 条」直接比较。

来源：[OpenSSL 2025-09-30 公告](https://openssl-library.org/news/secadv/20250930.txt)；[OpenSSL 2026-01-27 公告](https://openssl-library.org/news/secadv/20260127.txt)；[OpenSSL 2026-04-07 公告](https://openssl-library.org/news/secadv/20260407.txt)；[AISLE 对三次发布的累计](https://aisle.com/blog/aisle-discovers-20-openssl-zero-days-in-6-months)

### 修正 | Stingrai 的 5 是事件行，且只收公告中能确认 AI 归属的记录

Stingrai 表的直接答案写的是 5 个记录，其中 4 个带 AI 发现者信用，另 1 个是特意保留的人类发现对照。表格里 FFmpeg 那一行同时覆盖 CVE-2026-39210 至 39218 这 9 个编号。所以，5 不是 5 个 CVE。

它的纳入标准还要求具名发现者、原始公告里的信用核对，以及已确认修复。研究截止时间是 2026 年 7 月。Stingrai 另一篇归因文章明确讨论了 OpenSSL：官方公告只写 AISLE 的人名，AISLE 自己的文章才写 autonomous analyzer。它没有公开对 AISLE 这 15 个 CVE 的逐条排除清单。我的推断是，这张表展示的是符合它 AI 信用口径的少量事件。所以 5 不能拿来核对 15，也不能据此声称 Stingrai 已经审过并否决了这 15 个。

> 15 是「某机构相关的 CVE 个数」，5 是「满足另一套 AI 归因规则的事件行数」。本题的表面矛盾到这里被证伪，而不是靠选一个更大的数字解决。

来源：[Stingrai 追踪表及方法](https://www.stingrai.io/blog/ai-attributed-cve-tracker-2026-verified-credits)；[Stingrai 对 CVE 归因字段的分析](https://www.stingrai.io/blog/cve-credit-ai-attribution-gap-2026)

### 降级 | 严口径表自己也混入了尚未公开的编号，depthfirst 的 9 个至今没有公开记录

depthfirst 的原文写「21 Zero-Days in FFmpeg」，总运行成本约 1,000 美元，并声称每个结果都配有可复现的 PoC 输入。它列出 9 个 CVE 编号，其余 12 个使用内部 DFVULN 编号，并称剩余问题已修复。本轮没有打开或运行 PoC。这些内容和实际可复现性都属于发现方自述，不是独立复测。

Stingrai 在 2026-08-08 的检查中发现，这 9 个编号在 CVE Services 和 NVD 都没有公开记录。本轮在 2026-12-19 重查 CVE 官方接口，CVE-2026-39210 至 39218 仍全部返回 HTTP 404、CVE_RECORD_DNE。同号段对照 CVE-2026-39006 正常返回 PUBLISHED，发布日期为 2026-06-15。

这只能说明截至查询日没有公开 CVE 记录，不能推出编号从未预留，更不能推出漏洞不存在。

初稿在这里说得过重，这一轮改正：Stingrai **自己披露了**这个状态。方法一节写 "Where a CVE cluster is still reserved at NVD, its severities are marked pending rather than estimated"，FFmpeg 那一行的 CVSS 单元格直接写着 "Reserved at NVD (pending)"。所以问题不是表格隐瞒，而是标题里的 verified credits 和单元格里的 pending 并存——读标题的人拿到的是「已核」，读单元格的人拿到的是「还没公开」。

来源：[depthfirst 原始研究文章](https://depthfirst.com/research/21-zero-days-in-ffmpeg)；[Stingrai 对 9 个编号的核验](https://www.stingrai.io/blog/verify-ai-vulnerability-discovery-claims)；[CVE-2026-39210 查询入口](https://cveawg.mitre.org/api/cve/CVE-2026-39210)；[同号段对照 CVE-2026-39006](https://cveawg.mitre.org/api/cve/CVE-2026-39006)

### 修正 | FFmpeg 还有两个不同的「21」，AISLE 那一批的 6 个 CVE 已发布

The Hacker News 2026-06-06 报道的是 depthfirst 的 21 个零日。AISLE 2026-08-05 发布的另一篇文章也写 21，但内容是 21 个有效安全问题，其中只有 6 个获得 CVE，另外 15 个没有 CVE。两者主体、时间和口径都不同。

本轮查官方 API，AISLE 的 6 个编号 CVE-2026-64830 至 64835 全都是 PUBLISHED，发现者都写 Pavel Kohout, Aisle Research，记录还带有 FFmpeg 修复提交链接。以 64830 为例，VulnCheck 的公告列出了修复版本范围和提交哈希。FFmpeg 自己的安全页当前没有列出这两组编号，而且明确欢迎社区补充缺失 CVE，所以项目页的缺席本身也不能证伪记录。

来源：[The Hacker News，2026-06-06](https://thehackernews.com/2026/06/ai-agent-uncovers-21-zero-days-in.html)；[AISLE 的 21 个问题与 6 个 CVE](https://aisle.com/blog/aisle-finds-21-security-issues-in-ffmpeg)；[CVE-2026-64830 官方记录](https://cveawg.mitre.org/api/cve/CVE-2026-64830)；[VulnCheck 对 64830 的公告](https://www.vulncheck.com/advisories/ffmpeg-heap-buffer-overflow-via-vobsub-subtitle-demuxer)；[FFmpeg 安全页](https://ffmpeg.org/security.html)

### 升级 | Anthropic 的漏斗证明规模已经出现，也证明瓶颈已经换位

Anthropic 2026-12-05 的披露快照给出一条比 CVE 标题更完整的链路：60,727 个候选，6,265 个经外部安全公司复核，5,894 个被判定有效，外部复核口径的真实阳性率为 94.1%。1,964 个经复核后报给维护者，另有 3,315 个未经同等复核直接报送，合计 5,279 个。

下游有 3,352 个得到维护者回应，1,424 个已在上游修复。另有 910 个公告标识，包括 311 个 CVE 和 599 个 GHSA。同一发现可以同时有 CVE 和 GHSA，所以 910 不是唯一漏洞数。

这个页面的保留意见同样重要。真实阳性包括重复问题和维护者可能不会修的真实缺陷，也可能含复核方误判。直接报送的部分可能含误报。补丁也不等于用户已经安装。

还有一条是本轮补上的：**这个看板会回溯下修**。它的说明页有一节「CHANGES BETWEEN UPDATES」，记了 08-26 把时间口径从太平洋时间改成 UTC，并把卡片上的「Reported to tracker」改成「Discovered or logged」（日期因此可能变早）。11-02 那次更新又把三项总数相对 10-02 **调低**，包括报给维护者的总数、维护者已回应数，以及由 Anthropic 直接报给维护者的数。理由是 "We found that many reported findings were duplicates of our other findings"，另外撤回的发现不再计入。

所以 12-05 的 60,727 / 5,279 / 1,424 只能当快照，不能当台账的最终值。附带一个诚实的限制：这个域名在本轮容器网络里取不到实时页面，我读到的是 12-03 的存档副本。所以**只核到 08-26 与 11-02 两次修订**，12-05 之后说明页是否又加了一条，本轮没有核到。

> 带代价的部分不只是模型跑了 60,727 个候选，而是外部公司花时间复核、维护者回应并发布了 1,424 个修复。世界层的变化因此从「演示能找到」升级为「发现、分流和修复流程已经在运转」。

来源：[Anthropic 披露看板，2026-12-05 快照](https://red.anthropic.com/2026/cvd/)；[看板说明页与修订记录](https://red.anthropic.com/2026/cvd/about/)；[Glasswing 2026-05-22 初次更新](https://www.anthropic.com/news/glasswing-initial-update)

### 修正 | curl 的 1 月不是结局，4 月确认率回升，10 月维护者主动公布 AISLE 审计

curl 2026-01-26 的终止公告写，奖金计划自 2019 年 4 月开始，最终累计 87 个确认漏洞、支付超过 10 万美元。2025 年确认率降到 5% 以下，而此前通常高于 15%。backlog 的 81 个和超过 9 万美元来自 Stenberg 2025-07-14 的旧快照，不是最终值。

随后变化很快。curl 02-25 宣布 03-01 回到 HackerOne，奖金仍然取消。04-22，Stenberg 写「The slop situation is not a problem anymore」：报告频率约为 2025 年的两倍，确认率回到 15% 到 16%，几乎每份报告都在不同程度上使用 AI。他同时警告，真实漏洞变多仍可能加重维护者负担。

10-14，Stenberg 又确认 AISLE 相关工作已产生 35 个已发布 curl CVE，并写道：「In the curl project we have nothing but positive experiences from having cooperated closely with Aisle all this time.」这不是厂商单方宣传，而是维护者自己的总结。

> 「取消公开奖金」和「拒绝 AI 找到的有效漏洞」不是一回事。curl 先拆掉奖励低质量报告的机制，随后继续使用带人工复核的 AI 分析。1 月的静态截图不能代表全年。

需要补的是：10-14 那篇正面文章里，Stenberg 把这次工作称为「the *5th* external official audit of curl over several years」，并写 AISLE 的大量发现是 "backed up by a team of skilled humans"。维护者验收的是产出，不是重跑对方那套系统，而且维护者自己点明了人的参与。

来源：[curl 终止奖金公告](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)；[2025-07-14 旧快照](https://daniel.haxx.se/blog/2025/07/14/death-by-a-thousand-slops/)；[curl 2026-02-25 渠道调整](https://daniel.haxx.se/blog/2026/02/25/curl-security-moves-again/)；[High-Quality Chaos，2026-04-22](https://daniel.haxx.se/blog/2026/04/22/high-quality-chaos/)；[curl 的 AISLE 审计总结，2026-10-14](https://daniel.haxx.se/blog/2026/10/14/a-curl-audit-by-aisle/)

### 降级 | 同一个项目在同一年关了一个月的入口，又把九成报告赶出私密渠道

这是本轮最该补、也最该改判的一段。2026-06-15，curl 公告从 **07-01 00:00 CEST** 起停止处理漏洞报告，HackerOne 表单和安全邮箱都不处理，**08-03 09:00 CEST** 才重开。付费支持合同客户不受影响，GitHub issue 和 PR 照常。理由写得很直白：维护者在约四个月的高强度报告量之后需要休息。8-03 的复盘文章自己说，那是 "took the entire month of July off from vulnerability reporting"。

更重的一步在 10 月。10-07 的文章记了 curl 8.23.0 有 **22 个待公开漏洞**，其中 1 个高危（CVE-2026-92392）。10-20 公告称：从 **10-26** 起，评级为 LOW 或 MEDIUM 的漏洞报告必须作为**公开的 GitHub issue** 提交，只有 HIGH 和 CRITICAL 继续走私密的 HackerOne。已经在 HackerOne 的低危中危报告，会被请去 GitHub，同时在 HackerOne 以 informative 关闭，从而变成公开。文章给出的唯一比例是：过去几年里**超过九成**的提交可以很快判定为低于 HIGH。理由写的是 "avalanche of vulnerability reports"，关键维护者 "strained, overloaded"。

把这三件事排在一起看：4 月的确认率回升、7 月的整月停收、10 月把九成报告移出私密流程、10 月同时表扬一次外部 AI 审计。它们可以同时成立，但合起来不支持「这套验证闸门可以推广」。

> 所以 **维护流程层从信号降到线索**。公开材料最完整的那个项目，恰恰是先关门一个月、再拆掉私密分流的那个。拿它当「可推广的闸门」的样板，方向反了。而且这一层本来就缺自己的共识腿：GOAL 要求三条腿各自成立，个案成果不能替。

来源：[curl summer of bliss，2026-06-15](https://daniel.haxx.se/blog/2026/06/15/curl-summer-of-bliss/)；[What the bliss taught us，2026-08-03](https://daniel.haxx.se/blog/2026/08/03/what-the-bliss-taught-us/)；[22 个待公开漏洞，2026-10-07](https://daniel.haxx.se/blog/2026/10/07/twenty-two-pending-curl-vulnerabilities/)；[低危中危改走公开 issue，2026-10-20](https://daniel.haxx.se/blog/2026/10/20/do-minor-curl-vulnerabilities-in-the-open/)

### 定信号日 | 起点往前挪到 2024-11-01，宽口径信号日改成 2025-06-24

初稿把起点放在 2025-07-15 的 SQLite CVE，并把 2025-10-29 定为信号日。两个都偏晚，这一轮改掉。

**起点改成 2024-11-01。** Project Zero 自己的文章写 "We believe this is the first public example of an AI agent finding a previously unknown exploitable memory-safety issue in widely used real-world software"，并写 "We discovered the vulnerability and reported it to the developers in early October, who fixed it on the same day"。发现方自述加上维护者当天修复，已经是「AI 参与的发现进入维护流程」的第一例公开记录，比初稿的起点早了八个多月。初稿的「看过但没采用」里写着「本轮搜索没有定位到预期的 2024 年原文」——这次定位到了，所以把那条撤掉。

**宽口径信号日改成 2025-06-24。** 第二家用自己的系统、自己的目标、在别人的记分板上留下结果的是 XBOW。它 2025-06-24 的文章写，通过 HackerOne 提交了近 1,060 个漏洞，其中 **130 个已解决**、303 个已 triage、208 个重复、209 个 informative、36 个不适用；文章还写，它的安全团队在提交前做过复核。这既是第二次独立测量，也自带代价和上限：解决率 130/1,060，而且「提交前人工复核」这句出自它自己，直接削弱任何「全自动」的读法。

这两个日期都不是「全球第一例」的断言，而是「本轮找到的最早公开记录」。CVE 官方记录本身就显示口径不统一：SQLite 的 CVE-2025-6965 写「with assistance from Google Big Sleep」，FFmpeg 的 CVE-2025-59734 则只写「Google Big Sleep」。因此，严格到「没有人类参与发现」的信号日，本轮仍记未定。

来源：[Project Zero，2024-11-01](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html)；[XBOW，2025-06-24](https://xbow.com/blog/top-1-how-xbow-did-it)；[CVE-2025-6965 官方记录](https://cveawg.mitre.org/api/cve/CVE-2025-6965)；[CVE-2025-59734 官方记录](https://cveawg.mitre.org/api/cve/CVE-2025-59734)

### 找共识 | 真正可指认的差距在漏斗状态，「AI 发现就更危险」则缺证据

本轮能指认的差距是：厂商文章写「assigned CVEs」，追踪表把事件收进「verified CVE records」，但截至 12-19，depthfirst 的 9 个编号仍没有公开记录。预留、已分配、已发布、维护者已修复和已安装是不同状态。这是公开记录状态之间的差距，不等于漏洞造假，也不足以证明整个市场都误读。

反向证据也要保留。VulnCheck 交叉检查了 2026 年上半年的两个 AI 归因数据集：1,061 个 AI 辅助发现的漏洞中，14 个确认在野利用，占 1.3%，与同期整体漏洞的利用率大致相同。它的结论是，AI 主要提高发现数量，没有显示这类漏洞天然更容易被利用。该结论只覆盖上半年，不能外推到 12 月。

VulnCheck 同文写 Glasswing 有 126 个公开 CVE，那是它的上半年研究快照。Anthropic 12-05 的当前快照已是 311 个 CVE 加 599 个 GHSA。两个数字的日期和标识口径不同，不能写成一方造假。

> 终审补充（Claude）：按「找共识」那条规则，这里指认的是**公开记录状态之间的差距**，不是某一群人在某句话里的误判。我同意作者的处理——没有统计市场共识，就不能写成「市场普遍低估」。所以这条腿的层级压在线索。替代解释是：编号状态滞后在 CVE 体系里是常态，读者看到「21 个零日」时关心的是技术结果，而不是编号状态；不关心不等于误判。

来源：[VulnCheck 2026 上半年利用报告](https://www.vulncheck.com/blog/state-of-exploitation-1h-2026)；[Anthropic 当前看板](https://red.anthropic.com/2026/cvd/)；[Stingrai 对编号状态的核验](https://www.stingrai.io/blog/verify-ai-vulnerability-discovery-claims)

### 压住层级 | 厂商总数、自主性和投资链条都不能从 CVE 数直接推出

本轮访问时，AISLE 首页写 925+ CVE，专门的 CVE 页面写 943。两个页面可能更新节奏不同，我没有版本存档，也没有逐项独立复核，所以都不用作行业总量。

CVE 的 schema 允许用自由文本记录人、机构和工具，也有 finder、reporter、remediation developer、tool 等角色，但没有「自主程度」字段。OpenSSL 的 CVE-2026-28386 甚至只写 reporter 和 remediation developer，没有 finder。这意味着任何「AI 自主 CVE 总数」都需要额外规则，不是直接查询一个标准字段就能得到。

curl 的实际采用证明维护者愿意使用这类系统，却没有披露付费金额、收入或利润。投资层只能跟踪验证、分流和补丁服务的真实付费采用，不能从 CVE 数直接映射上市公司收入。价格层本轮没有取行情。

来源：[CVE Record Format schema](https://raw.githubusercontent.com/CVEProject/cve-schema/main/schema/CVE_Record_Format.json)；[CVE-2026-28386 官方记录](https://cveawg.mitre.org/api/cve/CVE-2026-28386)；[AISLE 首页](https://aisle.com/)；[AISLE CVE 列表](https://aisle.com/cve-discoveries)

### 结论 | 世界层确认，维护流程降为线索，严格自主归因和投资层也是线索

**世界真的在变。** OpenSSL 和 curl 的维护者记录、Google 的不同归因写法、Anthropic 的外部复核与上游修复，共同确认 AI 参与的漏洞发现已进入真实维护流程。这一确认不依赖股价，也不等于机器无人参与。

**和共识的差距这条腿不成立。** 已证实的是：事件行、CVE 个数、报告者、发现者、预留编号和公开记录，经常被放在不同口径里。backlog 原来的「15 对 5」矛盾不成立——这个修正经本轮复核后仍然站得住。但按 `consensus-gap` 的规矩，**已确认存在口径差异，尚未证实有人因此误判**：本轮没有找到任何一句可指认的误读，也没有统计市场共识。替代解释是，编号状态滞后在 CVE 体系里是常态，读者看到「21 个零日」时关心的是技术结果，而不是编号状态；不关心不等于误判。

**有一条能等到结果的路径。** 未来 6 到 12 个月，可以等项目方连续公布报告量、确认率、处理时长和修复数，也可以等 CVE 归因从自由文本变成可查询字段。维护流程的可推广性**降到线索**（curl 的停收与分流改制是反向证据），严格自主占比是线索，投资层是线索，价格另记。

## 原理

### 从模型候选到用户修复，不是一条数字可以概括的漏斗

**候选**是模型标记的可能问题。**真实阳性**是复核后认为确有问题，但可能重复、超出项目威胁模型或暂时不修。**CVE** 是公开漏洞编号体系中的一条记录，**GHSA** 是 GitHub 的安全公告。二者都可能存在，编号本身不等于已修复，修复也不等于用户已安装。

Anthropic 的流程还有一条旁路：部分结果经外部安全公司复核后报送，部分应维护者要求直接报送。因此，不能拿最上面的候选数和最下面的补丁数，算一个严格实验意义上的转化率。

```fig-lane
发现与复核
60,727 个候选 > [t]6,265 个外部复核 > 5,894 个判定有效
两条报送路径
1,964 个复核后报送 > [t]加上 3,315 个直接报送 > 5,279 个总报送
维护者处理
3,352 个得到回应 > [loop]设计、验证并发布补丁 > 1,424 个上游修复
公开标识
311 个 CVE > [t]加上 599 个 GHSA > 910 个标识，同一发现可兼有
cap: Anthropic 2026-12-05 快照。各行是不同阶段的存量或累计数，不是同一批样本的严格纵向转化实验。
```

### CVE 能记「谁做了什么」，但不能直接记「机器有多自主」

CVE 的信用字段可以写发现者、报告者、分析者、修复作者和工具。角色值是结构化的，具体名称和参与方式却写在自由文本里。没有统一字段表达「人只按了开始按钮」还是「人读代码、选目标并主导发现」。

```fig-gate
编号已发布 | 官方 API 返回 PUBLISHED；depthfirst 的 9 个编号本轮仍无记录。 | open
发现者与报告者分开 | OpenSSL 常写 reporter；Google 两条记录分别写「人 + 协助」和 Big Sleep。 | done
自主程度可比较 | schema 没有统一字段，项目方和发现方可能使用不同说法。 | open
维护者接受并修复 | OpenSSL、curl 和 Anthropic 的下游记录可以核实这一阶段。 | done
cap: done 表示本轮能核到的检查，open 表示公开记录还不能统一回答的部分。
```

### 为什么验证闸门比「是否用了 AI」更有解释力

**可复现证明**（PoC）是让维护者能重复触发同一问题的输入或步骤，能把「模型觉得这里危险」变成「这段输入在这个版本确实产生了这个行为」。但 PoC 仍要核对版本、权限、配置和实际影响，不能自动等同于严重漏洞。

curl 的全年变化说明，同一个项目可以同时经历低质量报告暴增和高质量 AI 审计。FFmpeg 当前要求具名人工复核、可复现用例、源码版本和堆栈轨迹，同时写明不接受自动提交。GNOME 维护者和 OpenSSF 工作组讨论的也不是简单识别 AI 文本，而是把验证责任放到提交者一侧。

来源：[FFmpeg 报告要求](https://ffmpeg.org/security.html)；[GNOME 维护者的反面意见](https://blogs.gnome.org/mcatanzaro/2026/06/08/please-do-not-ban-ai-assisted-issue-reports/)；[OpenSSF AI-SLOP 讨论](https://github.com/ossf/wg-vulnerability-disclosures/issues/178)

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 12/12；1 High、1 Moderate、10 Low | 单次发布中的 CVE 个数与严重性 | OpenSSL 01-27 公告 | 12 个条目均列 AISLE 人员；11187 另有 Hamza 共同报告 | OpenSSL 3.6.1 等协同发布 | 采用为维护者确认，不写成全部独家或全部自主 |
| 5 个修复 | 修复作者归属 | OpenSSL 公告；AISLE 自述 | 15468、66199、68160、69418、69421 的修复栏含 AISLE 人员 | 参与修复不等于每项补丁完全未改 | 采用为 5 个参与修复，不写成 12 个 |
| 15 = 3 + 12；13 + 2 | 我的逐项计数 | OpenSSL 三次条目中的前两批 | 2025-09-30 三个，2026-01-27 十二个；按编号年份为 13 个 2025、2 个 2026 | AISLE 相关，不排除共同报告者 | 采用，明确不是 Stingrai 的同口径反证 |
| 5 个记录、4 个 AI 信用 | 事件行数 | Stingrai | 表中 5 行，FFmpeg 一行覆盖 9 个编号；Exim 是人类发现对照 | 研究截止 2026-07 | 采用为行数，不改写成 5 个 CVE |
| 20 个、10 个修复 | 厂商累计数 | AISLE 04-24 | 三次 OpenSSL 发布合计 20，10 个接受其修复 | 截至 2026-04；官方 04-07 公告可核 5 个新增报告者 | 保留为厂商累计，不倒写进 1 月 |
| 63 天 | 两个报告日期的差值 | AISLE；OpenSSL 04-07 | AISLE 01-06 报告，Anthropic 03-10 独立报告同一 CVE-2026-28386 | 同一漏洞的共同发现，不是两家发现数量对比 | 采用为独立共同发现案例 |
| 21 个、约 1,000 美元、9 + 12 | 厂商自报发现数、成本、编号状态 | depthfirst | 21 个零日，9 个列 CVE，12 个用 DFVULN 内部编号 | 有 PoC 自述，无第三方复跑 | 只作厂商研究线索，成本不作行业平均 |
| 9 个 404；对照项 PUBLISHED | 本轮公开记录状态检查 | CVE 官方 API | 39210 至 39218 均 CVE_RECORD_DNE；39006 为 PUBLISHED | 2026-12-19 查询；不排除曾预留 | 采用为「未公开」，不写成「漏洞是假的」 |
| 21 个问题、6 个 CVE、15 个其他 | 另一批厂商自报发现数 | AISLE 08-05 | 21 个有效安全问题，6 个 CVE，15 个其他 | 与 depthfirst 的 21 是不同事件 | 分列；6 个官方记录均发布，15 个未逐项核验 |
| 87 个、超过 10 万美元 | 公告日的累计，不是结算值 | Stenberg 01-26 | 87 confirmed vulnerabilities；over 100,000 USD | 原文给的是公告日 2026-01-26 的累计；计划正式停止日是 2026-01-31，两者之间的新增未公布 | 采用为公告日累计，不写成最终结算 |
| 81 个、超过 9 万美元 | 旧时点累计 | Stenberg 2025-07-14 | 81 of them；over 90,000 USD | 2025-07 快照 | 只用于解释旧数来源，不作为最终值 |
| 高于 15% → 低于 5% | 报告确认率的历史变化 | Stenberg 01-26 | north of 15%；below 5% | 历史通常水平与 2025 年 | 采用，保留约数和时期 |
| 15% 到 16%；约 2 倍 | 后续确认率与报告频率 | Stenberg 04-22 | 回到并略超 2024 年水平；报告频率约为 2025 年两倍 | 2026-04 的个人项目观察，不是严格实验 | 采用，不能把 1 月当结局 |
| 第 5 次外部正式审计 | 维护者对产出的局部验收 | Stenberg 10-14 | the 5th external official audit of curl over several years；findings "backed up by a team of skilled humans" | 验收的是产出，没有重跑 AISLE 那套系统 | 采用为维护者验收，不作为独立复现 |
| 07-01 00:00 → 08-03 09:00 CEST | 入口关闭的起止时刻 | curl 2026-06-15 公告 | 停止处理 HackerOne 表单与安全邮箱；付费支持合同不受影响 | 整整一个月；GitHub issue 与 PR 照常 | 采用为维护流程层的反向证据 |
| 10-26；超过九成 | 制度改动生效日与分流比例 | curl 2026-10-20 公告 | LOW/MEDIUM 改走公开 GitHub issue，HIGH/CRITICAL 留在 HackerOne；过去几年超过九成提交可很快判定低于 HIGH | 理由写 "avalanche of vulnerability reports"、维护者 "strained, overloaded" | 采用为维护流程层降级的主要依据 |
| 22 个待公开、1 个高危 | 单次发布的积压 | Stenberg 10-07 | curl 8.23.0 有 22 个待公开漏洞，其中 CVE-2026-92392 为 HIGH | 没有给出积压时长 | 采用为积压存在的事实，不换算处理时长 |
| 近 1,060、130 已解决 | 厂商自报提交与状态 | XBOW 2025-06-24 | 近 1,060 份经 HackerOne 提交；130 resolved、303 triaged、208 duplicates、209 informative、36 not applicable；提交前经自家安全团队复核 | 状态由项目方在 HackerOne 上标注，总数与复核流程由 XBOW 自述 | 用作宽口径第二次独立测量；解决率 130/1,060 一并记 |
| 2024-11-01；当天修复 | 第一例公开记录 | Project Zero | first public example of an AI agent finding a previously unknown exploitable memory-safety issue；reported in early October, "fixed it on the same day" | 发现方自述 + 维护者当天修复；报告日在 2024 年 10 月初 | 采用为时间线起点，不写成全球第一例的断言 |
| 三项总数下修 | 台账的回溯修订 | Anthropic 看板说明页 | 11-02 更新把报给维护者数、维护者已回应数、直接报送数相对 10-02 调低；"We found that many reported findings were duplicates of our other findings" | 本轮只读到 12-03 的存档副本，12-05 之后是否又修订未核 | 采用为「快照不是台账」的依据 |
| 35 个 CVE | 维护者确认的累计成果 | Stenberg 10-14 | thirty-five published curl vulnerabilities and CVE Ids | AISLE 相关工作，维护者自己的文章 | 采用；不据此计算全行业份额 |
| 60,727、6,265、5,894、94.1% | 候选、外部复核、有效数与真实阳性率 | Anthropic 12-05 看板 | 94.1% true positives of 6,265 | 含重复和 won't fix，可能有复核错误 | 采用并连同保留意见使用 |
| 1,964 + 3,315 = 5,279 | 两条报送路径与总报送数 | Anthropic 12-05 看板 | 复核后报送与直接报送相加 | 直接报送可能含误报 | 复算一致，不算严格全流程转化率 |
| 3,352、1,424 | 维护者回应与上游修复 | Anthropic 12-05 看板 | Acknowledged by maintainer；Patched upstream | 修复不代表用户已经安装 | 采用为比候选更靠后的证据 |
| 910 = 311 + 599 | 公告标识数 | Anthropic 12-05 看板 | 311 CVE records and 599 GitHub Security Advisories | 同一发现可兼有两个标识 | 复算一致，不写成 910 个唯一漏洞 |
| 1,061、14、1.3% | AI 归因样本与确认在野利用 | VulnCheck | 1,061 个中 14 个确认利用，约 1.3% | 2026 上半年，两个数据集合合并 | 采用为反例和时期限定，不外推到年末 |
| 126 对 311 + 599 | 不同时点和口径的公开标识数 | VulnCheck；Anthropic | VulnCheck 上半年写 126 个 CVE；Anthropic 12-05 写 311 CVE、599 GHSA | 日期、覆盖范围和是否含 GHSA 均不同 | 不作为互相证伪，分列快照 |
| 925+ 与 943 | 厂商当前页面总数 | AISLE 两个页面 | 首页 925+；CVE 页 943 | 本轮访问未取得一致版本时间 | 不采用为行业总量，只提示动态页面需留快照 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| OpenSSL 官方公告 | 逐项列报告者、修复者、严重性和影响条件 | 维护者，决定是否接受和修复；不负责证明 AI 自主性 | 2025-09-30、2026-01-27、04-07 | AISLE 相关漏洞真实进入协同披露和修复 | 高，限维护者确认部分 |
| AISLE 研究文章 | 自主分析器、自述发现过程和累计数 | 发现方和产品卖方，有宣传动机 | 2025-10-29 至 2026-10-14 | 自主性主张、技术细节和累计口径 | 中低；需与维护者记录配对 |
| Google / CVE 官方记录 | 对两个 CVE 使用不同的自由文本信用 | 发现方兼编号机构；记录可公开复核 | 2025-07-15、10-06 | AI 参与方式在官方记录里并不统一 | 高，限确切信用文本 |
| curl / Daniel Stenberg | 关闭奖金、改渠道、跟踪确认率、公开 AISLE 审计 | 直接承担报告处理成本的维护者 | 2025-07 至 2026-10 | 低质量报告的代价和高质量审计的采用可以同时成立 | 高，限单一项目 |
| Anthropic 看板与外部复核 | 候选漏斗、外部公司复核、维护者回应和补丁 | 模型卖方；有外部复核，但仍由 Anthropic 发布 | 2026-05-22、12-05 | 大规模发现和修复流程正在运行，瓶颈在人工环节 | 中高，保留其自报和口径限制 |
| depthfirst | 21 个自报结果、PoC 主张、成本与内部编号 | 发现方和产品卖方 | 2026-06 | 存在关于可复现材料的主张；公开 CVE 状态不成立 | 中低，不能承担公开 CVE 数证据 |
| VulnCheck | 合并 AI 归因数据集并与利用数据交叉 | 独立漏洞情报公司，也销售相关产品 | 2026 上半年报告 | AI 归因漏洞未显示更高的早期利用率 | 中高，限其样本与截止期 |
| Stingrai | 二手整理、归因分类、逐项 API 核验 | 渗透测试服务商，有自己的混合服务立场 | 研究截止 2026-07；另文 08-08 检查 | 解释 5 行的口径和编号核验方法 | 中，作方法与共识材料，不作世界总量 |

宽口径下至少有 Google、AISLE/OpenSSL、Anthropic 和 curl 几类独立机构与材料。高分量的是维护者接受、修复和公开记录。最缺的是跨项目统一的自主程度、固定期间的真实阳性率和维护者处理时长，所以严格自主归因不能超过线索。

## 为什么大家可能没注意到

- 「5 条记录」读起来像 5 个 CVE，实际一行可以是 9 个编号的集合。「15 个 CVE」又是另一种单位。单看标题很容易误判。
- CVE 编号中的年份可以对应发现或编号安排，不一定是公开年份。2026 年 1 月批次里多数仍是 CVE-2025-*。
- 项目公告通常写人名和角色，厂商博客才写 AI 自主性。只读其中一边，会分别低估采用或高估自主性。
- curl 最有传播力的是 1 月关闭奖金。后续的 4 月确认率回升、7 月整月停收、10 月把低危中危赶出私密渠道、10 月正面审计，全都散在维护者博客里，而且方向并不一致。只读其中任何一篇，都会得出过强的结论。
- FFmpeg 的 21 出现过两次，主体分别是 depthfirst 和 AISLE。前者 9 个编号仍无公开记录，后者 6 个已经发布，不能合并成一批 42 个。

## 影响

**世界层。** 变化不只是「模型能找漏洞」，而是发现、外部复核、维护者分流、补丁和公告形成了一条实际运行的流水线。瓶颈更多落在验证、修复和用户更新上。PoC 和补丁比候选数更接近真实世界影响。

**维护流程层（我的推断）。** 公开奖金的激励可能需要从「报告数量」转向「可复现且经过验证的报告」。维护者不必在完全接受和完全禁止 AI 之间二选一。curl 的变化提供了一条实例，但还不能证明所有项目都能复制。

**投资层（我的推断）。** 值得跟踪的是能减少维护者人工时间的验证、去重、分流和补丁服务。可观察的中间变量是付费部署、续费、每个有效结果的复核成本和实际修复周期，而不是厂商 CVE 总数。当前没有核实上市公司收入映射，所以只算线索。

**价格层（单独记）。** 本轮没有取得相关公司的股票价格或交易事件序列。漏洞数量、利用率和股价没有混在一起使用。

## 可能看错的地方

- AISLE 的自主性来自自己的文章。OpenSSL 和 CVE 记录只确认人名、报告和修复，不能排除研究人员在目标选择、提示和验证中发挥了很大作用。
- Anthropic 的 94.1% 只适用于完成外部复核的 6,265 个候选，不适用于全部 60,727 个。定义还包含重复和维护者可能不会修的真实问题。
- Anthropic 的补丁数是该公司所知状态，可能漏报无公告修复，也可能有维护者误判。1,424 不代表用户侧已完成部署。
- curl 的确认率来自维护者自己的时期观察，缺少逐月原始数据。4 月的改善可能受渠道、筛选规则和报告者构成变化的影响，不能只归因于模型进步。
- depthfirst 的 9 个编号当前无公开记录，可能是预留或披露延迟。我的查询只能证明公开状态，不能证伪技术结果。
- AISLE 的 6 个 FFmpeg CVE 已发布并带修复链接，但 FFmpeg 项目安全页当前没有列出它们。项目页和 CVE 体系都可能滞后，不能把任何一边当成完整全集。
- Stingrai 是服务商，不是中立标准组织。它的 5 行不是行业普查：没有公开对 AISLE 15 个 CVE 的逐条排除清单，其中一行还包含未公开编号，因此不能当严格分母。
- VulnCheck 的 1.3% 是上半年快照。利用常常滞后于披露，后续比例可能上升。
- 「维护流程层：线索」同样依赖少数项目的公开材料。curl 一家的停收与改制足以挡住升级，却不足以证明别的项目也会这样。本轮没有做跨项目系统统计。
- Anthropic 看板会回溯下修，所以 12-05 的数字是快照，不是台账。本轮只读到说明页 12-03 的存档副本，12-05 之后是否又有修订没有核到。
- Stingrai 的 pending 状态是它自己在方法一节和单元格里写明的。初稿把这写成「标题式概括不够严谨」偏重了，这一轮改成标题与单元格并存的读者风险。

## 接下来看什么

- **升级条件（严格自主归因层）**：两个以上编号机构或维护者采用可机器查询的自主程度字段，或者发布逐项的人工参与说明。只有厂商继续使用 autonomous 一词，不算升级。
- **升级条件（depthfirst 子命题）**：9 个编号成为 PUBLISHED，FFmpeg 或独立第三方核到修复与可复现输入。届时只能把该事件的公开记录状态升级，不会反向改变本报告的 12-19 快照。
- **升级条件（投资层）**：出现可核实的付费部署、续费、收入或按有效修复计价合同，并有客户侧材料确认。维护者免费使用不算收入证据。
- **升级条件（维护流程层，改写后）**：curl 的 10-26 分流制度运行满两个季度后，低危中危改走公开 issue 没有造成积压继续扩大；同时，至少另有两个成熟项目在不关闭入口的前提下，保持同一入口、同一分母的确认率。只要再出现一次「停收」或「把报告赶出私密渠道」，这一层就留在线索。
- **证伪条件（按层对齐，本轮改写）**：
  - 对**世界层**（AI 参与的发现已进入接受与修复流程）有效的证伪是：已合并的补丁被撤回，或维护者公开否认这些发现的归属。维护者过载**不是**这一层的证伪——过载已经发生，它写进基线。
  - 对**维护流程层**有效的证伪是：处理时长与积压继续恶化，或再次关闭入口。本轮已经拿到两次这样的事实，所以这层直接降级，不留作将来的证伪。
  - 对**严格自主归因层**有效的证伪是：公开的自主发现案例被证明主要由人类完成。新模型在未见代码上复测失败**不能**追溯否定已经合并的补丁，只能限制「这套方法可持续」的推论。
  - 对**外部复核质量**有效的证伪是：真实阳性率在全量盲审后明显下降。
- **要盯的材料**：Anthropic 看板的候选、外部复核、直接报送、补丁和 CVE/GHSA 分列快照；curl 的季度确认率与原始报告分类；FFmpeg 安全页及 CVE 状态；OpenSSF AI-SLOP 最终指南；CVE schema 是否增加自主性或人机协作字段。
- **时间窗口与固定基准**：以 Anthropic 2026-12-05 的 60,727、5,279、1,424、311 和 599 为基准，2027 年 6 月复查一次，2027 年 12 月再复查。比较时必须保留日期、入口、去重规则和标识类型，拿不到同口径数据就记「无法比较」，不把变化算成改善。
- **复查日 2027-06-30 和 2027-12-31**（基准固定为 Anthropic 2026-12-05 的 60,727 / 5,279 / 1,424 / 311 / 599）。到期拿不到同口径数据，就在修订记录里写「无法比较」，不把变化算成改善，也不改层级。

## 可学的规律

- 追踪表的「行」、事件的「个」和 CVE 的「编号数」必须分列，不能直接比较。
- CVE 编号年份、实际报告日、公开日和修复日要分列。
- reporter、finder、remediation developer 和 tool 是不同角色，机构归属也不能替代自主程度。
- 查询一个不存在的编号时要加同号段对照项，404 只能说明没有公开记录。
- 维护者「被垃圾报告淹没」和「主动采用高质量 AI 审计」可以在同一年先后成立，而且可以在同一个月里同时成立（curl 的 2026 年 10 月）。
- 证伪条件必须和它要证伪的那一层是同一个命题。维护者过载证伪不了「发现已被接受」，只证伪「这套闸门可以推广」。
- 一个会回溯下修的看板，任何一次读数都只是快照；要用它当基准，必须把修订记录一起读。
- 动态看板必须保留快照日。不同日期的 126、311 和 599 不是天然矛盾。

## 对 Skills 的启示

- `write-report`：数字核对表应增加「计数单位」，至少区分事件行、唯一问题、CVE 编号、公告标识和修复数。本题最初就是把行数当成个数。
- `trace-back`：CVE 编号年份不等于公开年份。时间线应使用公开公告或官方记录发布日期，另留报告日。
- `independent-count`：项目维护者能独立确认「接受、修复和信用」，但不能自动确认厂商所说的「自主程度」。局部交叉验证不能升级整个自主性命题。
- `review`：核验不存在的 CVE 时，要查询官方 API、项目安全页和同号段对照项。缺少对照项时，抓取故障可能被误写成不存在。
- `consensus-gap`：发现两个数字对不上后，先检查单位、研究截止日和纳入规则。本题的表面共识矛盾在核对后消失，不应硬凑成市场差距。
- `review`（本轮新增）：**证伪条件要逐条问它证伪的是哪一层**。写在同一个列表里的四条证伪，可能分别属于四个不同命题，混在一起会让任何一条成真都被读成整份报告被推翻。
- `trace-back`（本轮新增）：一份**持续回溯修订**的公开看板，引用时要连它的修订说明页一起引，并写明读到的是哪一天的版本。
- `scout`（本轮新增）：写「某项目采用了某套流程」之前，把这个项目同一年的**停收、改制、积压**三类公告各搜一遍。正面文章传播最广，制度改动往往只在一篇不起眼的公告里。

## 用到的信息源

- 维护者一手：OpenSSL 2025-09-30、2026-01-27、2026-04-07 公告；curl 维护者 Stenberg 的 2025-07、2026-01、02、04、05、06、08、10 月文章（含 06-15 停收公告、08-03 复盘、10-07 积压、10-14 审计、10-20 分流改制）；FFmpeg 安全页；Redis 官方公告。
- 编号与机制原件：CVE Services 对 SQLite、OpenSSL、FFmpeg 及 depthfirst 所列编号的查询；CVE Record Format schema；VulnCheck 的 FFmpeg 公告。
- 发现方一手：AISLE 的 OpenSSL、curl、FFmpeg 文章和 CVE 页面；depthfirst 的 FFmpeg 研究；Anthropic 的 Glasswing 页面、初次更新和披露看板；Google 对 Big Sleep 的说明。
- 独立或二手核验：Stingrai 的追踪表、归因分析和编号检查；VulnCheck 的上半年利用报告；The Hacker News 的 FFmpeg 报道。
- 完整打开记录、逐字引文、检索入口和失败页面见 sources.md（存放在 Mac 的工作副本里）。

## 没用到的

- [LessWrong 起点帖](https://www.lesswrong.com/posts/7aJwgbMEiKq5egQbd/ai-found-12-of-12-openssl-zero-days-while-curl-cancelled-its)：返回 429，未读正文。报告中的 12、15 和 curl 数字均改由原始公告重建。
- FFmpeg 的修复提交页面：返回人机验证页，没有绕过。修复提交哈希只从 CVE 官方记录和 VulnCheck 公告核录。
- CVE 官网的交互页面和 NVD 的详情页分别只返回 JavaScript 提示和验证脚本，改用 CVE Services 官方 API。没有登录或绕过验证。
- depthfirst 的 PoC 链接没有打开或运行，未做任何漏洞复现。报告只采用其公开研究文章中的自述。
- 需要登录的社区、付费材料和任何私有漏洞记录均未使用。

## 看过但没采用

- [Anthropic 2026-02-05 的 500 多个高危漏洞](https://www.anthropic.com/research/zero-days)：是当时自报且经人工验证的成果，但 12-05 看板提供了更完整、更新的漏斗，所以核心判断采用后者。
- Redis 2026-05-05 公告：用于确认官方只写 Team Xint Code 的人名，不把它另写成 Redis 官方认可的自主 AI 发现。
- [curl 的 Mythos 扫描](https://daniel.haxx.se/blog/2026/05/11/mythos-finds-a-curl-vulnerability/)：5 个模型自称确认的问题经维护者复核剩 1 个低危 CVE，是筛选作用的例子；报告主线已有更完整的 4 月和 10 月材料，未把单次模型比较当成排名。
- [AISLE 的「6 比 0」文章](https://aisle.com/blog/aisle-discovered-six-curl-cves-after-openai-and-anthropic-found-zero)：基线和结果主要来自 AISLE 自述，未用来证明厂商排名。
- [AISLE 首页和 CVE 页的 925+、943](https://aisle.com/cve-discoveries)：两个动态页面的更新时点未取得一致版本，未用作行业总量。
- curl 的 PR #20312：用于检查关闭动作，页面抓取没有完整给出合并时间，最终日期采用 Stenberg 的原始公告。
- [GNOME 维护者文章](https://blogs.gnome.org/mcatanzaro/2026/06/08/please-do-not-ban-ai-assisted-issue-reports/) 和 [OpenSSF 讨论](https://github.com/ossf/wg-vulnerability-disclosures/issues/178)：用于说明流程机制，不把讨论区个人经验当成行业统计。
- Google Project Zero 的 2024-11-01 原文本轮已经打开，不再归在这里：它成了时间线的起点。初稿写「没有定位到预期的 2024 年原文」，是本轮改掉的错之一。
- [curl 的 Mythos 比较](https://daniel.haxx.se/blog/2026/05/11/mythos-finds-a-curl-vulnerability/) 之外的单次模型对比一律没采用，理由同上：单次比较不是排名。

## 修订记录

- 2026-12-19 · Kimi · 初稿。重建 OpenSSL 的 15 个 CVE 计数；解释 Stingrai 的 5 是事件行且采用不同 AI 归因规则；将 depthfirst 的 9 个编号降为当前无公开记录；补入 curl 4 月与 10 月后续及 Anthropic 12-05 漏斗。
- 2026-12-19 · Kimi · 自查后修订。删除「Stingrai 已按规则排除 AISLE 15 个 CVE」的过度推断，明确没有逐条排除清单；把 depthfirst 的 PoC 改为未独立运行的厂商自述。
- 2026-12-19 · Codex · 复核（7 条必须改，结论「降级后发布」）。
- 2026-12-19 · Claude · 二次终审，按复核逐条回原件后改定。**维护流程层 信号→线索**：补 curl 06-15 停收公告（07-01 00:00 → 08-03 09:00 CEST）、08-03 复盘、10-07 的 22 个待公开、10-20 自 10-26 起把 LOW/MEDIUM 赶出私密渠道（超过九成提交低于 HIGH、"avalanche of vulnerability reports"），并写明这一层本来就缺自己的共识腿。**时间线起点 2025-07-15 → 2024-11-01**（Project Zero 自己写 "first public example"、"fixed it on the same day"），**宽口径信号日 2025-10-29 → 2025-06-24**（XBOW 近 1,060 份提交、130 已解决，提交前经自家安全团队复核）；初稿「没有定位到 2024 年原文」据此撤回。**共识腿明确写成不成立**（已确认口径差异、尚未证实有人因此误判），但「15 对 5」矛盾消失这个修正经复核后保留。**87 个、超过 10 万美元改为公告日 2026-01-26 的累计**，计划停止日 01-31 另记。**curl 10-14 的「第 5 次外部正式审计」改记为维护者对产出的局部验收**，并补 "backed up by a team of skilled humans"。**证伪条件按层拆开**：维护者过载写进基线，不再当作世界层的证伪；新模型复测失败不追溯否定已合并的补丁。**Stingrai 那段改轻**：pending 状态是它自己在方法一节和单元格里写明的（"Reserved at NVD (pending)"），问题是标题与单元格并存。**补 Anthropic 看板的回溯下修**（08-26 口径改动、11-02 三项总数相对 10-02 调低、"We found that many reported findings were duplicates of our other findings"）。未照搬的一条：复核称说明页末段有 12-05 的修订和 "We corrected some records and reassigned some findings."，该域名在本轮容器网络里取不到实时页面，我只读到 12-03 的存档副本，核不到这句，故只写到 11-02 为止，并在正文注明范围。
- 2026-12-19 · Claude · 首次终审。共识那条腿明确压在线索并补写替代解释（编号状态滞后是常态，不关心不等于误判）；signal_day 去掉括号里的说明，口径写回正文；fig-lane 的两条流程改成模板允许的写法；fig-gate 的图注改掉「实线/虚线」的说法（渲染出来是 done/open 两种标记）；sources.md 的链接改成说明，云端副本没有这个文件。
