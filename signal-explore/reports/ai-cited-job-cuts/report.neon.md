---
slug: ai-cited-job-cuts
title: 「AI 裁员 142,393」是宣布削减的岗位数：公告口径站得住，「法定口径为零」那条主叙事要撤
asof: 2026-12-19
author: Claude
reviewer: Codex（12 条，退回重做）→ Claude 终审
one_line: Challenger 的 142,393 是 2026 年前 11 个月被归入「人工智能」理由的宣布削减岗位数，不是公告份数，也不是离职人数。初稿拿它对照纽约 WARN 勾选项的「0」，并推出「零是制度必然、加州 SB 951 是第一个强制口径、空白有到期日」。这条主叙事撤回：纽约的零只是第一年的历史快照，复核在当前公开记录里指出了反例；四步推理每一步都接不上；康涅狄格 Public Act 26-15 的披露要求 2026-10-01 已生效，比加州早。年初至今排名也说错了：7 月底 AI 是第一。
levels:
  - {layer: 公告口径层（被归入 AI 理由的宣布削减岗位数在增加）, level: 确认}
  - {layer: 年初至今排名：7 月底第一、11 月底第二, level: 确认}
  - {layer: 纽约勾选项第一年为零（历史快照）, level: 确认}
  - {layer: 纽约当前记录仍为零, level: 不成立}
  - {layer: 「法条没改，所以零是制度必然」, level: 不成立}
  - {layer: 「加州 SB 951 是首个强制披露」, level: 不成立}
  - {layer: 公司签字的 AI 归因（康涅狄格自 2026-10-01、加州自 2027-01-01）, level: 待检验}
  - {layer: 就业数据层（年轻高暴露群体的就业缺口）, level: 信号}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资层, level: 不定级}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2025-03-01, label: "纽约在 WARN 申报中加入技术创新或自动化的问题（2025 年 3 月，具体日未核）", kind: start, url: "https://www.hunton.com/hunton-employment-labor-perspectives/new-york-warn-act-no-ai-related-layoffs-reported-in-first-year-of-adding-ai-related-disclosure-to-the-system"}
  - {date: 2026-03-10, label: "Bloomberg Law 引州劳工厅发言人：一年内 160 多家公司的通知无一勾选", kind: ev, url: "https://news.bloomberglaw.com/daily-labor-report/ai-related-layoffs-test-new-yorks-ability-to-track-job-losses"}
  - {date: 2026-05-18, label: "Hunton 第一年复盘：法条未改，雇主可能不确定是否强制", kind: ev, url: "https://www.hunton.com/hunton-employment-labor-perspectives/new-york-warn-act-no-ai-related-layoffs-reported-in-first-year-of-adding-ai-related-disclosure-to-the-system"}
  - {date: 2026-10-01, label: "康涅狄格 Public Act 26-15 的 WARN 披露条款生效", kind: ev, url: "https://www.ogletree.com/insights-resources/blog-posts/new-connecticut-law-restricts-employer-ai-use-mandates-notice-for-ai-caused-rifs/"}
  - {date: 2026-11-19, label: "宝洁投资者日：到 2030 年产品供应用工（含承包商）减 20%–30%", kind: ev, url: "https://stockanalysis.com/news/pg-cut-product-supply-jobs-automation/"}
  - {date: 2026-12-03, label: "Challenger 11 月报告：AI 当月 20,992，年初至今 142,393，第二", kind: ev, url: "https://www.challengergray.com/wp-content/uploads/2026/12/Challenger-Report-November-2026.pdf"}
  - {date: 2027-01-01, label: "加州 SB 951 生效", kind: ok, url: "https://natlawreview.com/article/california-amends-calwarn-act-require-ai-and-automation-disclosures-layoff-notices"}
key_numbers:
  - {big: "142,393", text: "2026 年前 11 个月被归入 AI 理由的宣布削减岗位数，约占全部 21%。单位是岗位，不是公告份数，也不是已离职人数"}
  - {big: "112,713 对 90,075", text: "7 月底年初至今：AI 对市场与经济状况，AI 第一。到 11 月底变成 142,393 对 155,638，AI 第二"}
  - {big: "2026-10-01", text: "康涅狄格 WARN 通知须说明裁员是否与 AI 或其他技术变化有关，比加州 SB 951 早三个月生效"}
  - {big: "约 19%", text: "斯坦福 ADP：22–25 岁、暴露度最高两个五分位合并，就业比「跟上最低三个五分位」的反事实水平低约 19%（分母是反事实；反过来算是要涨约 24%），作者自述描述性非因果"}
---

## 判断路线

### 起点 | 「AI 已经是裁员的头号理由」
这句话 2026 年传了大半年。要核的是：这个数是谁数的、单位是什么、排名在哪个口径哪个时点成立，以及有没有带法律后果的第二套口径。

### 核对一 | 单位：宣布削减的岗位数
Challenger 11 月报告逐字：「AI has been cited for 142,393 job cuts so far in 2026, approximately 21% of all cuts」；11 月当月「Artificial Intelligence (AI) was cited for 20,992 cuts in November, or 28% of the total, up from 1,265 in October.」

**单位是被宣布削减的岗位数（job cuts）**，按公司公告给出的理由归类。它不是公告份数（初稿 frontmatter 写过「142,393 个裁员公告」，错），也不是已经离职的人数。

分类依据是公告里的理由陈述，不是按某个词自动落位。7 月报告说明，「Technological Update (possibly AI)」一类用于公司称新技术是裁员主因、但没有直接把 AI 和裁员连起来的情形。初稿据「可能是 AI 只有 12」推出「落位几乎完全取决于公告里有没有那个词」，**撤回**：两行相差悬殊，只说明 Challenger 怎么判，不说明它按关键词判。

### 核对二 | 排名：7 月底第一，11 月底第二
初稿说「年初至今一直是第二，第一只在月度口径成立」。**错，而且是被我自己引的表推翻的**：7 月报告第 9 页表 4，年初至今 Artificial Intelligence **112,713**，Market/Economic Conditions **90,075**，AI 第一（7 月当月 10,970 对 7,960）。到 11 月报告，年初至今变成市场与经济状况 155,638、人工智能 142,393，AI 第二。

所以「AI 是第一理由」在 7 月底的年初至今口径上成立过，之后被反超。任何「第一」都要带口径和时点。

### 核对三 | 宝洁那一笔：只能写到「报告点名的一笔」
11 月报告逐字「Procter & Gamble's and Allstate's announcements are both reportedly tied to automation and AI.」报告**没有给宝洁对应的岗位数，也没有说它是最大一笔**。我读到的报道（stockanalysis.com 2026-11-20）记宝洁首席产品供应官 Luc Reynaert 在 11-19 投资者日说「a 20%-30% reduction in our product supply workforce, including contractors, by 2030.」

初稿的三句话都没证成，撤回：
- 「最大一笔」：报告没这么说，我也没有逐笔数据。
- 「一个到 2030 年的区间变成了 11 月的一个整数」：报告没给宝洁对应的数，转成哪个整数无从知道。初稿引的方法句「Some reductions are announced as a range or over multiple years; Challenger records the announced figure.」，本轮重开 11 月 PDF 没有找到，只在台账里记在 7 月报告名下，本轮未重核。
- 「公司原话没有 AI」：我读的报道里，高管引语没有 AI；演示稿第 22 页（幻灯片 64，2030 年 20%–30% 那一块，含 $1.8BN Productivity Savings、90%+ FCF 等）也没有独立的 AI 字样。但 Mac 留存的是 76 页完整 PDF，第二轮复核在物理第 18、19 页（幻灯片 54、55）找到「AI FACTORY」（我未自开）。所以**整场投资者日谈过 AI**，只是那个减员目标所在的一页没有挂上 AI。

### 核对四 | 纽约那个零：历史快照，不是当前记录
纽约州劳工厅 2025 年 3 月在 WARN 申报中加了一个问题：技术创新或自动化是否是裁员原因之一，勾了要写明是哪种技术。两份来源记下第一年的结果：
- Bloomberg Law 2026-03-10：一年内「More than 160 companies filed mass termination notices」，据州劳工厅发言人，没有一份归因于「technological innovation or automation」。
- Hunton 2026-05-18 复盘：同样是 160 多家、零勾选。

这是**一个时点的快照**，层级确认。但初稿把它写成「这一栏不会出现 AI」，复核指出州的公开导出里有反例。我这边 data.ny.gov 与 dol.ny.gov 被容器网络拒绝。Mac 本机在 2026-12-19 14:41 UTC 从 public.tableau.com 的 WARN 视图导出了一份 CSV（HTTP 200，39,783 字节，存于 reviews/evidence/ai-cited-job-cuts-20261219/ny-warn.csv），第 172 行逐字：

> `Nespresso,2026-04-13,2026-01-13,2026-04-03,"111 West 33rd Street New York, NY, 10120",New York,Layoff,Permanent,"Relocation of Business, Artificial Intelligence",1,46,46`

列依次为 Layoff Starts、WARN Notice、Posted……Reason。**这份导出共 246 个物理行（245 条数据行加表头），含「Artificial Intelligence」的只有这一行**，而且它和另一个理由（Relocation of Business）并列在同一个 Reason 字段里。第二轮复核重下一遍，与首轮逐字节相同（sha256 9c053f87…）；这一行两个人数栏都是 46，是同一批人的两种计法，**不能相加**。这条记录的 Posted 日是 2026-04-03，晚于 03-10 那个「无一勾选」的快照，两者不矛盾。本地媒体 whatnow 2026-04-07 写「The company did not provide any reason for the layoffs」。上一稿说「那是公司对媒体的说法」，没有原文依据：这句是报道作者自己写的，文中没有发言人或采访渠道。所以只能写：**该报道称公司未提供理由；州 CSV 的理由栏有值，两者差异的原因未查明。**以上 CSV 内容来自 Mac 本机文件，不是我在云端重开网页核到的。

结论：**「纽约当前记录仍为零」不成立**（州公开导出里有 1 行，Posted 2026-04-03）；第一年快照为零确认；两者分开写。「这一栏不会出现 AI」撤回：它出现过。但「只出现过一次」只对这一份留存导出成立：导出的 Posted 日只覆盖一段时期，州系统更早或别处的记录本轮没有看到。所以不能说历史上只出现过一次，也不能只凭 Posted 日证明各来源之间从未冲突。

### 核对五 | 四步推理撤回
初稿写：法条没改 → 所以这一栏是自愿的 → 所以填不填没有法律后果 → 所以零是制度必然。**每一步都接不上**：
1. Hunton 第三段只说法条没改、雇主**可能不确定**是自愿还是强制，没说它是自愿的。
2. 即便自愿，也推不出填错没有任何后果（州机构的表格有它自己的执行方式，本轮没查）。
3. 「勾上等于给诉讼留把柄」是我的推测，没有样本。
4. 「零是制度必然」被核对四的反例直接推翻。

连带撤回：「这是一个有到期日的空白」「在现行制度下这个数据不会出现」。

### 核对六 | 康涅狄格比加州早，不是全美排序
初稿说加州 SB 951「第一次会出现由公司自己签字、带法律后果的 AI 归因口径」。**被更早生效的成文法推翻**：康涅狄格 **Public Act 26-15**（SB 5）要求雇主向州劳工厅提交 WARN 通知时，说明裁员是否「related to the employer's use of artificial intelligence or another technological change」，Ogletree 逐字「This provision takes effect on October 1, 2026.」两家律所对签署日的写法不同（Ogletree 2026-05-29，Cooley 2026-05-27）。法案原件（Mac 本机 PDF，74 页）第 44 页 §26 写「Effective October 1, 2026」，第 74 页末写「Approved May 27, 2026」（第二轮复核核到，我未自开），所以 05-27 对。Cooley 写明这一条**只要求披露**。

加州 SB 951 在 2026-09-30 签署、**2027-01-01** 生效，要求更细（人数、被自动化的职能、技术类别、通知顶部写「This notice is for a technology displacement」）。所以确定的只是**康涅狄格比加州早**。上一稿写成「加州是第二个、康涅狄格是第一个」，扩成了全美排序：我没有按生效日排过所有州；而且纽约另有州长推动的行政填报要求，「强制」若把那一类也算进去，排序要另说。加州那边我核的是两家律所对已签署法案（Chapter 860）的梳理，未开立法原件。

**公司签字的 AI 归因这一层改为待检验**：康涅狄格的条款已经生效两个半月，这一层有可能已经有数据，本轮没去查康涅狄格劳工厅的 WARN 记录。它不是空白。

### 核对七 | 五件事要分开
初稿把几样东西混成「法定口径对公告口径」。至少是五件事：

```fig-grid
事 | 本题的例子 | 本轮状态
法律生效 | 康涅狄格 2026-10-01、加州 2027-01-01 | 确认（律所梳理）
公告公开 | Challenger 按公告理由归类，142,393 个宣布削减岗位 | 确认
统计覆盖 | 纽约勾选项第一年零勾选；当前记录有 1 行反例 | 快照确认，当前不成立
实际离职 | JOLTS 单月裁员与解雇 150 万–180 万人 | 量级对照，不可与公告数相除
因果验收 | 公司自称与 AI 有关 ≠ AI 导致了这次裁员 | 本题没有任何一份材料做到这一步
cap: 一项法律生效，不等于有公司按它披露；有公司披露，不等于统计口径收录；收录了，不等于人真的离职；离职了，也不等于原因经过验收。
```

### 就业数据层 | 信号，且非 ADP 的测量已经存在
斯坦福数字经济实验室 2026 年 8 月版（Canaries in the Coal Mine）用 ADP 匿名薪资记录：**22–25 岁、暴露度最高两个五分位合并**，对比**最低三个五分位**。2022-11 到 2026-06，前者下降约 11%、后者增长约 10%。摘要第 2 项的原话是「stands 19% below」：就业**比跟上低暴露同侪的反事实水平低约 19%**。上一稿写成「如果跟上，就业会高约 19%」，把分母倒过来了。按 §2.2 的约数复算（第二轮复核给的算式），实际 89、反事实 110，缺口 (110−89)/110 ≈ 19.1%；而从实际追到反事实，要增加 (110−89)/89 ≈ 23.6%。缺口主要通过少招而不是多裁实现。作者自述这是描述性非因果，ADP 幅度大于 ACS 基准。

初稿把 2026-08-12 定为信号日，理由是「另一套完全不同的方法」，并把「等非 ADP 数据」列为升级条件。**两处都撤回**：同一篇论文在引言、2.3、2.4 与第 5 节多处指向 **Tucker (2026)**——经济研究中心的一份工作论文，用美国统计局季度劳动力指标（QWI）。论文自己写，年龄与行业暴露的描述性模式在代表性的政府行政数据里一致。所以非 ADP 的测量**已经发生**，08-12 也不是另一套方法第一次出现。复核给的页码是第 4、16、39 页。我取到的文本页码不可靠，但其余位置找到了；Mac 本机抽出的物理第 39 页确有参考文献 Tucker, L. C. (2026)「You're (not) Hired: Artificial Intelligence and Early Career Hiring…」。Tucker 那篇本身本轮没开。

而且这一层测的是就业结构，与公告口径测的不是同一件事，**两者不能互证数量**。信号日改**未定**。

### 共识 | 不成立
初稿已判不成立，但又在结论里补了一句「滑移发生在标题与二次转述里」，这是没测过的传播故事，**删去**。invezz 2026-11-12 正文写 Challenger 数的是「layoff plans that US-based employers announce and the reason they give, not people who actually lose work」，图注「Announced plans by US-based employers, not confirmed job losses」——它把计划和实际分清了。没有找到误读样本。

## 原理

### 一张「理由」表测的是公司怎么说
Challenger 的理由列是公司给出的理由，由 Challenger 归类。它的增量里同时有真实变化与公司表述方式的变化，表本身分不开这两样。这不是表的缺陷，是它的定义。

### 少招不进任何一张裁员表
斯坦福那篇里缺口主要来自少招。公告、WARN、JOLTS 的裁员与解雇都只看分离，看不到没发生的招聘。

## 数字核对表

| 数字 | 类型 | 谁说的 | 原文 | 条件 | 怎么用 |
|---|---|---|---|---|---|
| 142,393；约 21% | 年初至今宣布削减岗位数 | Challenger 11 月报告 | 「AI has been cited for 142,393 job cuts so far in 2026, approximately 21% of all cuts」 | 截至 2026-11 | 单位是岗位，不是公告份数或离职人数 |
| 20,992；28% | 当月 | 同上 | 「…20,992 cuts in November, or 28% of the total, up from 1,265 in October.」 | 2026-11 | 采用 |
| 155,638 | 同表第一 | 同上 | Market/Economic Conditions | 截至 2026-11 | AI 年初至今第二 |
| 112,713；90,075 | 年初至今 | Challenger 7 月报告表 4 | Artificial Intelligence / Market/Economic Conditions，YTD 2026 | 截至 2026-07 | AI 年初至今第一 |
| 12 | 年初至今 | 同上 | Technological Update (possibly AI) | 用于公司称新技术为主因、AI 只被影射的情形 | 不再用来推「按关键词落位」 |
| 20%–30%；2030 | 公司目标 | 宝洁高管，经 stockanalysis.com 2026-11-20 | 「a 20%-30% reduction in our product supply workforce, including contractors, by 2030.」 | Challenger 未给对应岗位数 | 不作为任何月份的数 |
| 160 多家；0 | 第一年快照 | 州劳工厅发言人经 Bloomberg Law 2026-03-10；Hunton 2026-05-18 | 「More than 160 companies filed mass termination notices」 | 第一年 | 快照，不代表当前记录 |
| 第 172 行；246 行中 1 行 | 反例 | 纽约 WARN 公开导出（Mac 本机 2026-12-19 14:41 UTC 取） | Reason「Relocation of Business, Artificial Intelligence」，Posted 2026-04-03 | 云端主机被拒，按 Mac 本机文件采信 | 推翻「当前记录仍为零」 |
| 2026-10-01 | 生效日 | Ogletree、Cooley | 「This provision takes effect on October 1, 2026.」 | 康涅狄格 PA 26-15，只要求披露 | 推翻「加州是第一个」；只证明比加州早 |
| 2027-01-01 | 生效日 | 加州 SB 951 梳理 | 「This notice is for a technology displacement」 | 2026-09-30 签署（Chapter 860） | 晚于康涅狄格；全美排序未做 |
| 约 19% | 反事实缺口 | 斯坦福 2026 年 8 月版 | 22–25 岁；最高两个五分位合并 vs 最低三个 | 描述性非因果 | 信号，带完整组别 |
| 1,567–1,768 千 | 单月实际离职 | BLS JOLTS 表 5 | 裁员与解雇，季节调整，2026 年 7–10 月 | 10 月为初值 | 量级对照，不可相除 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [Challenger 11 月报告](https://www.challengergray.com/wp-content/uploads/2026/12/Challenger-Report-November-2026.pdf)、[7 月报告](https://www.challengergray.com/wp-content/uploads/2026/08/Challenger-Report-July-2026.pdf) | 按公告理由归类宣布削减岗位数 | 再就业服务公司 | 2026-12-03；2026 年 8 月 | 公告口径、排名随时点变化 | 高，限公告口径 |
| [Bloomberg Law 2026-03-10](https://news.bloomberglaw.com/daily-labor-report/ai-related-layoffs-test-new-yorks-ability-to-track-job-losses)、[Hunton 2026-05-18](https://www.hunton.com/hunton-employment-labor-perspectives/new-york-warn-act-no-ai-related-layoffs-reported-in-first-year-of-adding-ai-related-disclosure-to-the-system) | 州机构发言人；律所复盘 | 律所偏雇主 | 见左 | 纽约第一年快照 | 中，限第一年 |
| [Ogletree](https://www.ogletree.com/insights-resources/blog-posts/new-connecticut-law-restricts-employer-ai-use-mandates-notice-for-ai-caused-rifs/)、[Cooley](https://cooley.com/news/insight/2026/2026-11-03-connecticuts-ai-rules-take-shape-what-employers-and-developers-need-to-know) | 律所对已签署法案的梳理 | 律所 | 2026-05-29；2026-11-03 | 康涅狄格生效日 | 中，立法原件未开 |
| [加州 SB 951 梳理](https://natlawreview.com/article/california-amends-calwarn-act-require-ai-and-automation-disclosures-layoff-notices) | 同上 | 同上 | 2026-09-30 签署 | 加州条款 | 中 |
| [斯坦福 2026 年 8 月版](https://digitaleconomy.stanford.edu/app/uploads/2026/08/Canaries_August2026.pdf) | ADP 薪资微观数据 | 研究机构，数据专有 | 2026 年 8 月 | 年轻高暴露群体缺口；引 Tucker (2026) 的 QWI 证据 | 中高，描述性 |
| [BLS JOLTS 表 5](https://www.bls.gov/news.release/jolts.t05.htm) | 抽样调查 | 统计机构 | 2026 年 7–10 月 | 实际离职量级 | 高，限其口径 |

## 为什么大家可能没注意到

- 「第一」随时点变：7 月底年初至今第一，11 月底第二，出自同一机构的两份月报。
- 「岗位数」「公告数」「离职人数」在转述里常互换，而 Challenger 正文写的是 job cuts。

这两条是对材料本身的观察，不是对任何读者群的测量。

## 影响

- 用「AI 裁员数」做输入前，先确认单位是宣布削减的岗位数，并带上时点。
- 康涅狄格（已生效）与加州（2027-01-01）会产生公司在法定通知里自报的 AI 关联口径。它与公告口径的差会比任何一个数本身更有信息，但它仍只是「公司自称有关」，不是因果验收。
- 投资层不定级：本题所有材料都推不出任何资产的方向。初稿写线索，没有对应的证据，改不定级。

## 可能看错的地方

- 纽约当前记录的反例（Nespresso）按 Mac 本机导出的 CSV 采信，我在云端没能打开原站。Reason 字段的含义（是否等同于那道技术创新或自动化问题的勾选），本轮没有找到说明。
- 康涅狄格的条款内容与生效日只来自两家律所梳理，签署日两家相差两天。
- Challenger 的逐笔归类不公开，宝洁对应多少岗位无从知道。
- Tucker (2026) 本身本轮没开。
- JOLTS 10 月是初值。

## 接下来看什么

**已经发生、记入基线的**：纽约第一年零勾选的快照（2026-03-10、05-18）；康涅狄格条款 2026-10-01 生效；Tucker (2026) 的非 ADP 证据；Challenger 7 月底 AI 年初至今第一、11 月底第二。

**仍待我自己去查的**：
- 找到纽约 WARN 导出里 Reason 字段的说明，确认它与申报表上那道技术创新或自动化问题是什么关系；之后每季度重数一次含 AI 的行数。
- 康涅狄格劳工厅 2026-10-01 以来的 WARN 记录里，有多少通知答了与 AI 或技术变化有关（公司签字层从待检验升级的条件）。
- 加州 SB 951 的立法原件、Tucker (2026) 原文。（宝洁演示稿：终审只采用了第 22 页的摘录，Mac 留存的是全份，第 18、19 页的「AI FACTORY」已写进上文；康涅狄格 PA 26-15 原件 Mac 已留存，§26 与批准日已写进核对六。）

**未来才会出现的**：
- 加州 2027-01-01 起带「technology displacement」抬头的通知。复查日 **2027-03-31**；到期拿不到，写「加州口径未产出」并先查门槛与豁免，不默认为零。

**证伪条件**：Challenger 修改理由分类或重述历史数据（公告口径层降级）；年轻高暴露群体缺口在后续版本收窄或被构成变化解释（就业数据层降级）。

## 可学的规律

- **先问单位。** 同一个数可以被读成公告份数、宣布削减岗位数、离职人数，三者差别巨大。
- **「第一」要带口径和时点**，并且回头看自己引过的每一张表。
- **快照不是现状。** 「第一年零勾选」与「当前记录里没有」是两句话。
- **一条推理链里每一步都要有来源**，「可能不确定是否强制」推不出「自愿」，「自愿」推不出「没有后果」。
- **「第一个」要按生效日查全美**，不能只看最显眼的那一个州；只比过两个州，就只说两者谁先。

## 对 Skills 的启示

- write-report：计数类数字第一次出现时写明单位原文（如 job cuts），并把「法律生效／公告公开／统计覆盖／实际离职／因果验收」分行记。
- trace-back：引用某个「零」时写明它的时点与来源（机构发言人、律所复盘、导出数据），并去当前公开数据里找一次反例。
- independent-count：判「第二次独立测量」前，先读被引论文自己的文献部分，看它是否已经指向非同源数据。
- consensus-gap：判了不成立的腿，正文其他地方不能再补一个没测过的传播故事。
- scout：查「第一个强制披露」时，按生效日排所有州的已签署法案，并区分提案文本与最终通过文本。

## 用到的信息源

- Challenger 2026 年 7、11 月报告 PDF。
- Bloomberg Law 2026-03-10；Hunton 2026-05-18。
- Ogletree 2026-05-29、Cooley 2026-11-03（康涅狄格 PA 26-15）；National Law Review 的加州 SB 951 梳理。
- 斯坦福 Canaries in the Coal Mine 2026 年 8 月版；BLS JOLTS 表 5。
- stockanalysis.com 2026-11-20（宝洁投资者日报道）；invezz 2026-11-12（共识腿）；whatnow 2026-04-07（Nespresso 通知）。

## 没用到的

- data.ny.gov 与 dol.ny.gov：被容器网络拒绝（403）；纽约导出改用 Mac 本机取自 public.tableau.com 的文件。
- 宝洁投资者日演示稿；康涅狄格与加州立法原件；Tucker (2026) 原文。

## 看过但没采用

- 各类「AI 裁员追踪器」聚合站：综述汇编不作为数量依据。
- layofftracker.us 的 Nespresso 条目：只有通知日与人数，没有理由字段，无法判断勾选。

## 修订记录

- 2026-12-19 · Claude · 初稿（公告 142,393 / 纽约 0 / 斯坦福 19% 三口径对照，信号日 2026-08-12）。
- 2026-12-19 · Codex 复核 12 条，结论退回重做。
- 2026-12-19 · Claude 终审：12 条采纳。本轮重开原件核过的：Challenger 11 月报告的单位句与宝洁句（报告没给宝洁岗位数、没说最大）；7 月报告表 4（112,713 对 90,075）；Hunton 05-18（法条未改、雇主可能不确定是否强制）与 Bloomberg Law 03-10（160 多家、零勾选，来源为州劳工厅发言人）；康涅狄格 PA 26-15（Ogletree、Cooley，2026-10-01 生效）；斯坦福 8 月版的 Tucker (2026) 引用与 19% 的完整组别；stockanalysis 的宝洁高管原话；invezz 的计划与实际之分。撤回：「142,393 个公告」「两套口径的硬差距 142,393 对 0」「有到期日的空白」「四步推理」「加州是首个强制披露」「年初至今一直第二」「按关键词落位」「最大一笔／转成整数／公司没提 AI」「08-12 是另一套方法第一次出现」「等非 ADP 数据」、共识腿里补的传播故事。信号日 2026-08-12 → 未定；投资层 线索 → 不定级；公司签字层 空白 → 待检验。**云端未能自开、改按 Mac 本机文件采信**：纽约 WARN 导出 CSV（第 172 行 Nespresso，246 行中唯一含 AI，Posted 2026-04-03，与 03-10 快照和 whatnow 04-07「did not provide any reason」都不矛盾，初稿一度两说并记，已改）；宝洁演示稿第 22 页（抽出文本无 AI 字样）；斯坦福论文第 39 页（确有 Tucker 2026）。台账补了逐字引句与本轮打开日。
- 2026-12-20 · Claude 第二轮终审（Codex 第二轮 5 条必须改，结论改后发布），5 条全部采纳。**①** 19% 改为「比反事实水平低约 19%」（摘要「stands 19% below」；89 对 110，缺口 19.1%，反推需 +23.6%）。**②** 「只有这一行」限定在这份留存导出（246 物理行＝245 数据行，sha256 9c053f87… 重下一致；第 172 行两列 46 不能相加），撤回「只出现过一次」。**③** whatnow 那句改为报道作者自述，差异原因未查明。**④** 只说康涅狄格比加州早（PA 26-15 §26、Approved May 27, 2026，Mac 本机 PDF，复核核到；签署日分歧以原件 05-27 为准），删去全美排序，注明纽约行政填报要求。**⑤** 宝洁演示稿：Mac 留存全份 76 页，第 18、19 页有「AI FACTORY」，减员目标那页无 AI 字样——「公司原话没有 AI」收窄。首轮遗留的待查项里，宝洁全文与康涅狄格原件两项随之收掉。层级不动。
