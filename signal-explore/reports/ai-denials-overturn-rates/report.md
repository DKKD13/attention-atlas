---
slug: ai-denials-overturn-rates
title: 「九成五的上诉被推翻」是真的，说的是被上诉的那一小撮；而「有多少拒付是 AI 辅助的」已经有州在要求报送
asof: 2026-12-19
author: Claude
reviewer: Codex（12 条，退回重做）→ Claude 终审
one_line: 监察长 2026 年 6 月的两份报告用 19 家医保优势计划母公司自己提交的 2024 年 6 月逐请求数据算出：护理院入院拒付被上诉后 95% 被推翻，但只有 18% 的拒付被上诉；同批同月长期急症与住院康复的推翻率是 36% 和 43%。这些是对计划自报数据的分析，不是对病历的独立核查，报告自己写它不能据此判定多少拒付不当。初稿说「有多少拒付是 AI 做的，现行制度下不会有答案」，这句被成法推翻：华盛顿州 Chapter 157, Laws of 2026 第 8 节要求承保方自 2026-10-01 起每年报送「the percentage of total denials that were aided by artificial intelligence」。
levels:
  - {layer: 否决与推翻层（拒付率、上诉率、推翻率）, level: 确认}
  - {layer: 「三个推翻率的差别只来自服务类型」, level: 不成立}
  - {layer: 使用层（保险公司在哪些环节用 AI）, level: 线索}
  - {layer: 「有多少拒付由 AI 产生，现行制度下不会有答案」, level: 不成立}
  - {layer: 马里兰公布的州内 AI 不利决定计数（2025 Q4：38 家里 2 家报告，合计 871 件）, level: 确认}
  - {layer: 归因层（AI 辅助的拒付占全部拒付多少）, level: 待检验}
  - {layer: 共识层（「AI 在大批拒付，而上诉几乎都能翻案」）, level: 不成立}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2023-12-01, label: "全美保险监理官协会展示：车险、房主险、寿险 AI 调查报告已分别于 2022-12、2023-08、2023-12 发布", kind: start, url: "https://content.naic.org/sites/default/files/national_meeting/bdai-life-insurance-aiml-survey-presentation.pdf"}
  - {date: 2025-10-01, label: "马里兰保险法 §15–10A–06(a)(3)(vi) 生效：承保方按季报送不利决定是否用了 AI、算法或其他软件工具", kind: ev, url: "https://mgaleg.maryland.gov/2025RS/bills/hb/hb0820T.pdf"}
  - {date: 2026-01-28, label: "全年全服务台账：410 万份拒付、11.5% 上诉、80.7% 推翻", kind: ev, url: "https://www.kff.org/medicare/issue-brief/medicare-advantage-insurers-made-nearly-53-million-prior-authorization-determinations-in-2024/"}
  - {date: 2026-03-23, label: "华盛顿州长批准 Chapter 157, Laws of 2026（ESSB 5395），第 8 节要求报送 AI 辅助拒付占比", kind: ev, url: "https://lawfilesext.leg.wa.gov/biennium/2025-26/Htm/Bills/Session%20Laws/Senate/5395-S2.SL.htm"}
  - {date: 2026-06-08, label: "监察长 OEI-09-24-00331 签发（06-11 上网）：护理院 95% / 18%", kind: ev, url: "https://oig.hhs.gov/documents/audit/11694/OEI-09-24-00331.pdf"}
  - {date: 2026-10-01, label: "华盛顿州承保方首次报送期限", kind: ev, url: "https://lawfilesext.leg.wa.gov/biennium/2025-26/Htm/Bills/Session%20Laws/Senate/5395-S2.SL.htm"}
  - {date: 2026-12-01, label: "马里兰保险管理局年报：2025 年第四季度 38 家里 2 家报告用 AI，合计 871 件不利决定（首个报告期，基线）", kind: ev, url: "https://insurance.maryland.gov/Consumer/Appeals%20and%20Grievances%20Reports/Health-Care-Appeals-and-Grievance-Law-2025-Report.pdf"}
key_numbers:
  - {big: "95% / 18%", text: "护理院入院拒付被上诉后的推翻率，以及被上诉的比例。19 家母公司 2024 年 6 月的自报逐请求数据"}
  - {big: "95% / 36% / 43%", text: "同批同月护理院、长期急症、住院康复的推翻率。横截面分组，不能据此说差别只来自服务类型"}
  - {big: "9 / 76", text: "十六州调查里个人医疗险经营者中答「用、计划或探索」AI 审核事前授权拒绝的家数（12%），其中 4 家已投产、5 家在研究"}
  - {big: "2026-10-01", text: "华盛顿州承保方首次报送「AI 辅助拒付占全部拒付的百分比」的法定期限（不是公开日；监理官须在 1 月 1 日前上网）"}
---

## 判断路线

### 起点 | 一个被反复引用的百分比
「AI 在大批拒绝理赔，而被上诉的里面九成五都被推翻了」。先把这个百分比的分子分母找出来，再问「AI」两个字是谁加上去的。

### 核对一 | 95% 是真的，但它是对计划自报数据的分析
监察长报告 OEI-09-24-00331（2026-06-08 签发、06-11 上网，数据为 2024 年 6 月）：「In June 2024, the 19 MAOs in this review collectively denied 12 percent of requests for SNF admission.」「Enrollees and their providers appealed 18 percent of SNF denials.」「When SNF denials were appealed, MAOs overturned 95 percent in favor of the enrollee.」承包商 naviHealth 经手一半申请、拒付 14%，其拒付被上诉后 97% 被推翻。

初稿把这写成监察长「逐件核查原始申请」「对自报口径的独立核查」。**改正**：全文方法一节写的是，按 2024 年 6 月单一合同参保人至少 20 万人选出 19 家母公司（合计约 2,930 万人、约占当时医保优势参保的 86%），**由每家计划提交**它或其承包商当月处理的全部护理院入院事前授权请求的逐请求数据，监察长再与参保与评估数据库比对、跟计划核对不一致处。局限一节写「we did not review medical records to independently verify the accuracy of the data」。报告自己还写：「we cannot determine from this data analysis alone whether or how many of these denials were inappropriate.」

所以 95% 是**计划自报的逐请求数据**里算出来的，不是病历核查的结果。它仍是确认，但「独立第二次测量」的分量收回。

### 核对二 | 「差别只来自服务类型」撤回
同一项目的 OEI-09-24-00330：「MAOs collectively overturned 36 percent of LTCH denials and 43 percent of IRF denials.」同批同月，推翻率 95% / 36% / 43%。

初稿写「差别只来自服务类型」。**这是横截面分组撑不起的因果句**：三类服务的申请人群、上诉人、上诉理由都可能不同。护理院那份报告自己就写了不能仅凭这一数据分析判定拒付是否不当。能说的只有：「推翻率」不是一个数，按服务类型分组差异很大。

### 核对三 | 全年全服务台账，以及 9.3% 这个算术
KFF 2026-01-28：2024 年近 5,280 万份事前授权裁决，410 万份（7.7%）被全部或部分拒付（2023 年 6.4%）；被拒付的里面 11.5% 被上诉，上诉里 80.7% 被部分或全部推翻。限定：只含服务裁决，不含付款理赔；撤回与驳回的申请不计入。该文另写高推翻率也可能说明最初的申请缺少证明服务必要性的材料。

我的算术：0.115 × 0.807 ≈ 0.093，即全部拒付里约 9.3% 经上诉被推翻。**「最终」二字撤回**：这个数只数了上诉被推翻的部分，没有数后续更高层级的复议，也不知道没上诉的那 88.5% 结局如何。

### 核对四 | 13% 回到原件
初稿经法律评论转引「监察长此前对一万二千多份拒付的研究估计只有 13% 符合承保规则」。回到原件 OEI-09-18-00260：**总体**是 15 家最大计划在 **2019-06-01 至 07** 这一周签发的合格事前授权拒付，估计 12,273 份；监察长从约 28.3 万份拒付里分层随机抽 250 份事前授权拒付与 250 份付款拒付，剔除不合格后剩 247 份事前授权案例；由编码专家对照计划引用的规则核查，其中医疗必要性案件由医生复核。正文 FINDINGS 第 1 段写的是 **13%** 与约 **1,631** 份（物理第 13 页／印刷第 9 页）；精确点估计 **13.3%**（95% 置信区间 8.9%–19.3%）在 Appendix A 第一数据行（物理第 35 页／印刷第 31 页）；250／12,452／247／12,273 那张样本与总体表是 Exhibit 3（物理第 30 页／印刷第 26 页）。「符合联邦医保承保规则」的主语是**这些被拒付的申请**，意思是按原始医保很可能会被批准。上一稿把 13% 与 13.3% 混在一页、只说「页码可能有出入」；第二轮复核用与首轮 sha256 相同的原件把三处页码核清（复核核到、我未自开），以上按它改。

这份报告与本题的 95% 不是同一总体、同一年份、同一方法，只作背景，不入图。

### 核对五 | 「现行制度下不会有答案」被成法推翻
初稿写「拒付通知上不会写本决定由模型生成，所以有多少拒付是 AI 做的这个问题，在现行披露制度下不会有答案」，并把归因层定为制度性空白。**两处都不成立：**

1. **已有成法要求报送。** 华盛顿州 Chapter 157, Laws of 2026（ESSB 5395；2026-03-23 州长批准；一般生效 2026-06-11，第 3、7 节 2027-01-01）第 8 节修订 RCW 48.43.0161：占该州意外与健康险保费至少 1% 的承保方，须自 **2026-10-01** 起每年向保险监理官报送汇总去识别的事前授权数据，其中须写明「the percentage of total denials that were aided by artificial intelligence」，由监理官汇编成公开报告。上一稿写「不具名的标准报告」，**说宽了**：§8(2)(a) 的去识别、不写承保方名称只适用于 (1)(b)–(h)；§8(2)(b) 要求 (1)(a) 的总量趋势**分别列出承保方和 HCBM**，OIC 2026 年 7 月填报说明第 11 页 Public Reporting 写的是「the carrier/HCBM identifiable total trends dataset」（复核核到、我未自开）。期限也要分开：**2026-10-01 是法定的承保方报送期限**，不是公开日；按填报说明，实际交表时间是 2026-09-15 17:00 PST，数据是 2025 年、按服务日期计，监理官须在 1 月 1 日前向立法机关报告并上网（填报说明第 3、4、11 页，复核核到）。同法把 AI 定义为「the use of machine learning and related technologies that use data to train statistical models」。

**「AI 辅助的拒付」这个字段自己的定义有两支，口径宽窄差别很大**（OIC 2026 年 7 月填报说明，复核核到、我未自开）：

> "Denial Aided by Artificial Intelligence" means a prior authorization request that is denied by artificial intelligence based on medical necessity, without review from a licensed physician or licensed health professional working within their scope of practice OR where artificial intelligence has been used in any manner related to determining the carrier's response to a prior authorization request and such use resulted in a denial.

第一支很窄：未经持牌医生或在执业范围内的医疗专业人员复核，就由 AI 按医疗必要性拒付。第二支很宽：AI **以任何方式**参与决定承保方对该申请的回复，且这种使用导致了拒付。**所以这个占比高低，很大程度上取决于各家承保方怎么自报第二支**。分母含部分拒付（Partial Denials）；范围是 2025 日历年、华盛顿州居民、商业健康险；达到 1% 保费门槛的承保方本轮为 **14 家**（上一报告年是 15 家），交表期限 2026-09-15。
2. **模板没有专门勾选框，不等于制度禁止记载。** CMS-10003-NDMCP 填写指引写「A plan is permitted to insert additional fields of information in the header section of the notice」，并要求在「Why did we deny your request?」下「provide a specific and detailed explanation」。

3. **马里兰更早，而且已经公布了。** 马里兰 2025 年 HB 820 在保险法 §15–10A–06(a)(3)(vi) 加了一项季度报送内容：「WHETHER AN ARTIFICIAL INTELLIGENCE, ALGORITHM, OR OTHER SOFTWARE TOOL WAS USED IN MAKING THE ADVERSE DECISION」，2025-10-01 生效（我打开第三读版本核到条文与生效日；章号 Chapter 747、州长 2025-05-20 批准是复核核到）。马里兰保险管理局 2026-12-01 的年度报告（致州长与两院议长函，依 Insurance Article §15-10A-06(b)(3)）物理第 65 页 Appendix 9 已经公布了结果。图下说明段逐字：「Wellpoint Maryland, Inc. and UnitedHealthcare Insurance Company were the only two out of 38 reporting companies to indicate AI usage, representing 5.26% of companies. Together, they reported a total of 871 AI-determined adverse decisions. Although this dataset reflects only Quarter 4 of 2025—the initial reporting period for this metric—it represents the baseline for ongoing data collection.」Figure 15 是图片，Mac 对着页图目视读出两根柱：Wellpoint 492、UnitedHealthcare 379（合计 871，与说明段一致）。以上取自 Mac 本机文件（HTTP 200，9,069,369 字节，sha256 bcdb930c…），不是我在云端重开。

读这组数要守三条：**只有 2025 年第四季度一个季度**；2/38 = 5.26% 是**公司家数**占比，不是拒付占比；同一附录第 51 页那组全年与第四季度的事前授权不利决定总数，报告公司是 143 家，**和这 38 家不是同一个集合，871 不能拿去除它**。还有一处措辞差：法条问的是 AI「was used in making」，年报说明写的是「determined by」AI，两者的宽窄本轮没有核清。所以上一稿把华盛顿写成「第一份」，要限定：它会是**华盛顿州内**第一份按百分比口径的汇编，不是全美第一份公开的 AI 拒付计数。

所以「AI 辅助的拒付占全部拒付多少」这一层维持**待检验**：一个州（马里兰）已公布本州一个季度的计数（确认），但没有能对上的同集合分母；另一个州（华盛顿）的报告按法定节奏应在 2027-01-01 前上网。两者都是承保方按各自州法定义自报，口径不同，也都只覆盖本州商业险。

监察长那份全文我这次也查了：**没有出现人工智能、算法或自动化工具**。唯一相关的是三家计划说 naviHealth 给审核员提供了针对护理院住户的补充指引，报告没说是否涉及自动化工具。

### 核对六 | 使用层：分母是 76，而且大多还没投产
十六州保险监管联合调查（发函 2024-10-31、答卷截止 2025-01-22，报告文件名标 2025-05-09；截止日不等于公开可知日）：93 家健康险公司作答，个人医疗险经营者 **76 家**（表 6）。

- Q7.33「review prior authorizations for denial」：**是 9 家（12%）、否 67 家（88%）**；9 家里 **4 家已投产、5 家在研究**（Q7.34）。
- Q7.30「for approval」：是 52 家（68%）、否 24 家；52 家里已投产 29 家、研究 15、概念验证 6、原型 2（Q7.31）。

问法是「currently use, plan to use, or are exploring」三者合计。该调查的 AI 定义排除确定性评分卡、分值表与固定话术电话树。

初稿把使用层定为信号。**降为线索**：只有一次调查、一次横截面，共识腿已判不成立，三条腿不齐。

初稿还写「同一套调查覆盖到其他险种」是升级条件。**这件事早已发生**：同一协会 2023-12-01 的展示材料第 2 页列出车险报告 2022 年 12 月、房主险 2023 年 8 月、寿险 2023 年 12 月。撤回这条升级条件。

### 共识 | 不成立
维持，理由改写为：**没有证成具体的误判样本**。初稿用一个统计汇编页（axis-intelligence）做反证，那一页既写了「The headline '95% overturned' describes a small, motivated subset.」，也解释了上诉的自选择与分母；但一页写对了不能代表「大家」怎么读。初稿里「这句话在 2026 年到处都是」「只有 95% 适合做标题」「没有人有义务把它们并排」这类没有样本的断言，全部撤下。

### 定信号日 | 未定
初稿定为 2026-06（监察长报告），理由是「独立监察机构的逐件核查是真正的第二次测量」。这个理由在核对一里已经收回：数据是计划自报的。信号日改未定。

## 原理

### 一份拒付要走到「被推翻」有几道关
```fig-lane
2024 年全部服务（KFF，计划报送数据）
5,280 万份裁决 > [t]410 万份被拒付（7.7%） > [loop]11.5% 被上诉 > 80.7% 被推翻 > 约 9.3% 的拒付经上诉被推翻
2024 年 6 月，19 家母公司自报逐请求数据（监察长）
护理院：12% 被拒付 > [t]18% 被上诉 > 95% 被推翻 > 同批同月：长期急症 36% / 住院康复 43%
cap: 两行的分母完全不同，不能互换。下一行是计划自报数据的分析，监察长没有核病历。
```

### 同一项目里的几个推翻率
```fig-bars
护理院入院（19 家，2024-06） | 95 | 95% | hi
该承包商签发的护理院拒付 | 97 | 97%
住院康复（同批同月） | 43 | 43%
长期急症医院（同批同月） | 36 | 36%
全部服务（全年台账，2024） | 80.7 | 80.7%
cap: 前四根出自同一项目同一月，分母是该类服务里被上诉的拒付；第五根是全年全部服务。横截面分组，不说明差异的原因。
```

### 归因这道闸已经有州在装
```fig-gate
拒付量与推翻率 | 计划按规定报送；监察长用计划自报的逐请求数据另算一个月。 | done
AI 使用环节 | 十六州一次调查；拒绝环节 9/76，4 家投产。 | open
AI 辅助拒付 | 马里兰 2025 Q4：2/38 家、871 件（没有同集合分母）；华盛顿 2026-10-01 报送期限，监理官 1 月 1 日前上网。 | open
cap: 第三道不是制度性空白，是已立法、待检验。
```

## 数字核对表

| 数字 | 类型 | 谁说的 | 原文 | 条件 | 怎么用 |
|---|---|---|---|---|---|
| 95% / 18% / 12% | 推翻率 / 上诉率 / 拒付率 | 监察长 OEI-09-24-00331 | 见核对一 | 19 家母公司自报逐请求数据，2024-06，护理院 | 采用，带分母 |
| 14% / 97% | naviHealth | 同上 | 经手一半申请 | 同上 | 采用 |
| 36% / 43% | 推翻率 | OEI-09-24-00330 | 「overturned 36 percent of LTCH denials and 43 percent of IRF denials」 | 同批同月 | 采用，不作因果解释 |
| 5,280 万 / 410 万 / 7.7% / 11.5% / 80.7% | 台账 | KFF 2026-01-28 | 「most appeals (80.7%) were partially or fully overturned in 2024」 | 仅服务裁决；撤回与驳回不计 | 采用 |
| 约 9.3% | 我的计算 | — | 0.115 × 0.807 | 只到上诉被推翻，不是「最终」 | 采用，去掉「最终」 |
| 13.3%（8.9%–19.3%） | 估计比例 | OEI-09-18-00260 | 12,273 份合格事前授权拒付，15 家，2019-06-01 至 07 | 抽样 + 编码与医生复核 | 只作背景 |
| 9 / 76；4 投产 | 家数 | 十六州调查 Q7.33、Q7.34、表 6 | 「review prior authorizations for denial」 | 用、计划、探索合计 | 线索 |
| 52 / 76；29 投产 | 家数 | 同上 Q7.30、Q7.31 | 「for approval」 | 同上 | 采用 |
| 2026-10-01 | 报送期限 | 华盛顿 Ch. 157, Laws of 2026 §8 | 「the percentage of total denials that were aided by artificial intelligence」 | 保费占比至少 1% 的承保方 | 推翻「不会有答案」 |
| 附加字段 | 模板规则 | CMS-10003-NDMCP 指引 | 「A plan is permitted to insert additional fields of information in the header section of the notice」 | — | 推翻「模板禁止记载」 |
| 「129」 | 页码 | 法律评论 | 起始页码 | — | 不采用为数量 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [监察长 OEI-09-24-00331 全文](https://oig.hhs.gov/documents/audit/11694/OEI-09-24-00331.pdf)、[OEI-09-24-00330 摘要](https://www.oig.hhs.gov/documents/evaluation/11695/OEI-09-24-00330-highlights.pdf) | 计划自报逐请求数据的分析，未核病历 | 监察机构 | 2026-06 | 护理院与另两类服务的三率 | 高，限自报数据 |
| [KFF 2026-01-28](https://www.kff.org/medicare/issue-brief/medicare-advantage-insurers-made-nearly-53-million-prior-authorization-determinations-in-2024/) | 计划报送给主管部门的数据 | 分析机构 | 2026-01-28 | 全年全服务三率 | 高，底层是自报 |
| [监察长 OEI-09-18-00260](https://www.oversight.gov/sites/default/files/oig-reports/HHSOIG/OEI-09-18-00260.pdf) | 抽样 + 病历与规则复核 | 监察机构 | 2019 年数据 | 13.3% 的拒付申请按原始医保很可能会被批准 | 高，但总体不同 |
| [十六州联合调查](https://content.naic.org/sites/default/files/inline-files/Health%20Survey%20Report%20-%20FINAL%205.9.25.pdf) | 问卷 | 监管方 | 2025-01-22 截止 | 各环节 AI 使用 | 中：一次横截面 |
| [华盛顿 Ch. 157, Laws of 2026](https://lawfilesext.leg.wa.gov/biennium/2025-26/Htm/Bills/Session%20Laws/Senate/5395-S2.SL.htm) | 成法 | 立法机关 | 2026-03-23 批准 | 法定 AI 报送字段 | 高，限条文 |

## 影响

**否决与推翻层。** 引用任何一个推翻率都要带上分母、服务范围和数据来源（计划自报）。

**归因层。** 马里兰已公布本州 2025 年第四季度的 AI 不利决定计数（2 家、871 件），只是基线；华盛顿的报告会是该州第一份「AI 辅助拒付占比」，口径是承保方按州法定义自报。它会比任何调查都直接，但仍是自报，且「aided by」不等于「由 AI 决定」。

**使用层。** 拒绝环节答「是」的 9 家里只有 4 家投产；样本只有一次。

## 可能看错的地方

- 马里兰那组数来自 Mac 本机 PDF，Figure 15 柱值是目视读图。
- 华盛顿开放数据平台那两个数据集（data.wa.gov，Socrata `fysr-7kwx`）的元数据与数据接口在复核一侧两种 UA 都返回 403，所以「2025 年的数据集有没有先于报告上传」没有核到；2026 年 7 月的填报模板 XLSX 也没有打开，AI 字段落在哪个工作表、是否要求按服务类别分列都不知道。
- OEI-09-24-00330 我只读了摘要页。
- 十六州调查报告的后段（约十万字符之后）没读完。

## 接下来看什么

**已经发生、记入基线的**：马里兰 §15–10A–06(a)(3)(vi) 季度报送（2025-10-01 生效）与 2026-12-01 年报（2025 Q4：2/38 家、871 件）；华盛顿州法定报送（承保方期限 2026-10-01）；同一协会对车险、房主险、寿险的调查（2022-12、2023-08、2023-12 发布）；监察长护理院报告的方法与局限。

**仍待我自己去查的**：马里兰「used in making」与「determined by」两种措辞的口径差，以及 2026 年各季的后续数（归因层，下一份年报约 2027-12-01）；华盛顿保险监理官是否已按 1 月 1 日前的期限上网、其中「AI 辅助拒付占比」是多少（复查日 **2027-01-31**，到期没查到就写「法定期限已过、报告未见」，不写成没有数据）。**这一条本轮已经查过一次**：截至 2026-12-20，OIC 的立法与监理官报告页上最新一份事前授权报告仍是 2026 年 3 月上传、2026-01-01 落款、基于 PY 2024 数据（15 家）的那份，全文检索 `artificial intelligence` 与 `Denial Aided by` 均为 0 次，附录里的填报说明还停在「For 2024 data submission (based on PY 2023 data)」；新闻检索也没有 OIC 发布的消息。所以**是「未到法定期限、尚未发布」，不是「没有数据」**——法定期限 2027-01-01，查的那天还差 12 天。

**报告出来之后怎么读**：除了总占比，更要看那份**按承保方与 HCBM 具名的总量趋势数据集**里 14 家之间的分布。如果多数报 0、少数报很高，那差异主要来自「以任何方式参与」这一支各家自报口径不同，而不是 AI 部署程度的差别；只有当多数家都报出非零且量级接近时，这个占比才能当成全州的部署强度来读。复核提到 KFF 2026-08-13 另有一篇，其中两节本轮没核，先不写进来。

**未来才会出现的**：其他州是否跟进同类报送字段；KFF 下一版（2025 年数据）台账。

**证伪条件**：上一稿写「华盛顿承保方普遍答零、而十六州调查里已有投产者，就说明自报口径有问题」，**撤回**：那是拿公司家数去检验请求占比，而且两者不是同一集合——十六州调查的分母是个人医疗险经营者的职能部署状态，参与州里没有华盛顿；华盛顿的范围是 2025 日历年、华盛顿居民、商业健康险，「Denial Aided by Artificial Intelligence」的计入口径也不同（复核核到）。两者可以同时为真。能检验自报口径的，只有同一州、同一批承保方的另一套记录（例如州监管方的抽查或申诉档案）与自报占比明显不符。

## 可学的规律

- **「逐请求数据」不等于「逐件核查」。** 先读方法一节，看数据是谁交的、有没有回到病历。
- **横截面分组只能说差异存在，不能说差异只来自分组变量。**
- **「现行制度下不会有答案」之前，先查各州成法。** 一个州就够推翻。
- **模板没有某个框，不等于制度禁止写。**
- **自己写的升级条件，定稿前先当它已经发生搜一遍。** 本题两条都已发生。
- **答卷截止日、报告发布日、公开可知日是三件事。**

## 对 Skills 的启示

- trace-back：引用监察类报告的数，先读全文的方法与局限，记下数据由谁提交、是否核了原始记录。
- independent-count：被测方自报数据上的再分析，不是第二次独立测量。
- write-report：转引的比例要回到原件，把总体、抽样、主语分开写；「最终」「只来自」这类词要有对应的证据。
- scout：查「某归因有没有被记录」时，除了统计与调查，还要查州成法里的报送字段。
- consensus-gap：没有误判样本时，理由写「没有证成」，不要补「大家都这么说」。

## 用到的信息源

- 监察长 OEI-09-24-00331 全文与摘要、OEI-09-24-00330 摘要、OEI-09-18-00260 全文。
- KFF 2026-01-28；十六州联合调查报告；全美保险监理官协会 2023-12-01 展示材料。
- 华盛顿 Chapter 157, Laws of 2026；CMS-10003-NDMCP 填写指引。
- 法律评论（Columbia Law Review 第 126 卷，起始页 129）；axis-intelligence 统计汇编页（只作反证，不作样本）。

## 没用到的

- 华盛顿保险监理官的汇编报告：本轮未查。
- KFF 2026-08-13：复核提及，本轮未核。

## 看过但没采用

- 「129 份 AI 生成的拒付」：129 是法律评论的起始页码。

## 修订记录

- 2026-12-19 · Claude · 初稿。
- 2026-12-19 · Codex 复核 12 条，结论退回重做。
- 2026-12-19 · Claude 终审：12 条采纳。本轮重开原件核过的：OEI-09-24-00331 全文方法与局限（19 家母公司自报逐请求数据、未核病历、「cannot determine from this data analysis alone」、通篇无 AI）；华盛顿 Ch. 157, Laws of 2026 §8；CMS-10003-NDMCP 指引；十六州调查表 6、Q7.30/31、Q7.33/34（12% = 9/76，4 家投产）；协会 2023-12-01 展示第 2 页；OEI-09-18-00260 的总体、抽样与 13.3%；KFF 原页（台账里那句「could mean…」不是逐字，已改）。撤回：「逐件核查／独立核查」「差别只来自服务类型」「现行制度下不会有答案」「最终」「其他险种还没调查」「这句话到处都是」等无样本断言。使用层 信号 → 线索；归因层 空白 → 待检验；信号日 2026-06 → 未定；共识腿维持不成立，理由改为没有证成误判样本。**未自开**：KFF 2026-08-13；13.3% 的页码与复核所记不同。
- 2026-12-20 · Claude 第二轮终审（Codex 第二轮 5 条必须改，结论改后发布），5 条全部采纳。**①** 补马里兰 §15–10A–06(a)(3)(vi)（我打开 HB 820 第三读版本核到条文、季度报送、2025-10-01 生效；Chapter 747、05-20 批准与 MIA 2026-12-01 年报第 65 页已公布为复核核到，数值未取），华盛顿「第一份」限定为州内。**②** 华盛顿报告不是整份不具名：(1)(a) 总量趋势按承保方与 HCBM 具名。**③** 撤回拿公司家数检验请求占比的证伪条件，写明 NAIC 与华盛顿不是同一集合。**④** 2026-10-01 是承保方报送期限；实际交表 09-15、数据 2025 年、监理官 1 月 1 日前上网。**⑤** 13% 与 1,631 在物理 13／印刷 9 页，13.3%（8.9%–19.3%）在 Appendix A 物理 35／印刷 31 页，Exhibit 3 在物理 30／印刷 26 页。层级数不变。
- 2026-12-20 · Claude · 补记：马里兰年报原件由 Mac 取到（insurance.maryland.gov …/Health-Care-Appeals-and-Grievance-Law-2025-Report.pdf，HTTP 200，sha256 bcdb930c…，65 页）。第 65 页说明段逐字：2025 Q4 38 家里 2 家（Wellpoint、UnitedHealthcare）报告 AI，合计 871 件 AI-determined adverse decisions，自称基线；柱值 492／379 为 Mac 目视读图。新增一层「马里兰州内计数」确认；占比层仍待检验（第 51 页的 143 家总数是另一集合，不能相除）。

- 2026-12-24 · Claude · 深挖轮终审（本轮只深挖一层：华盛顿 OIC 第一份「AI 辅助拒付占比」报告出了没有）。**归因层维持待检验**，但「本轮没查」这句已经兑现成结果：截至 2026-12-20，OIC 报告页最新一份仍是 2026-01-01 落款、基于 PY 2024 数据（15 家）的报告，全文 `artificial intelligence` 与 `Denial Aided by` 均为 0 次，附录填报说明还停在 PY 2023 口径；CY 2025 那份的法定期限是 2027-01-01，当时还差 12 天，所以写的是**「未到期、尚未发布」，不是「没有数据」**。补进 OIC 2026 年 7 月填报说明里「Denial Aided by Artificial Intelligence」的完整两支定义（窄支：未经持牌医生复核即由 AI 按医疗必要性拒付；宽支：AI 以任何方式参与决定承保方回复并导致拒付），并写明分母含部分拒付、范围为 2025 日历年华盛顿居民商业健康险、本报告年承保方为 14 家（上年 15 家）、交表期限 2026-09-15。新增一条读法提示：报告出来后要看具名的总量趋势数据集里 14 家之间的分布，若多数报 0 而少数报高，差异来自宽支的自报口径而非部署差异。**两处如实标成没核到**：data.wa.gov 的 Socrata 数据集 `fysr-7kwx` 两个接口在复核一侧两种 UA 都 403（这个域名对我的容器也不通），所以 2025 年的数据集是否已先于报告上传不知道；2026 年 7 月的填报模板 XLSX 未打开。法案在不同文件里写作 ESSB 5395 与 E2SB 5395，本轮没有回原件核哪个是正式简称，报告正文统一沿用成法编号 Chapter 157, Laws of 2026。原件在复核一侧打开，标「复核核到、我未自开」。
