# 来源台账

分三段：本轮打开过、未重开、打不开。**发布日**是来源自己写的日期，**打开日**是我取到它的日期。逐字栏只放原文逐字；转述一律标「转述」。

## 本轮打开过

| 发布日 | 打开日 | 链接 | 用来证明什么 | 原文关键一句（逐字；转述另标） |
|---|---|---|---|---|
| 2026-11-04 | 2026-12-19 | https://www.cms.gov/newsroom/fact-sheets/calendar-year-2027-hospital-outpatient-prospective-payment-system-opps-ambulatory-surgical-center-0 | 改名、改归类、改支付体系；这一页「artificial intelligence」零次 | 术语由 "Software as a Service (SaaS)" 改为 "Software as a Medical Service"；转述：自 2027 年起改按门诊系统支付、归第 1861(s)(3) 条「其他诊断检测」、「少量」代码转入新技术 APC、过渡步骤 |
| 2026-11-04 | 2026-12-19 | https://www.cms.gov/newsroom/fact-sheets/calendar-year-cy-2027-medicare-physician-fee-schedule-final-rule | 这一页没有算法分析段落；「artificial intelligence」零次 | "effective on or after Jan. 1, 2027" |
| 2026 年 11 月 | 2026-12-19 | https://www.ama-assn.org/system/files/ama-2027-mpfs-final-rule-summary.pdf | 14 个代码、相对值、全国定价、反对理由 | 按页脚第 9 页："CMS revised the code list in response to commenter feedback, so 14 codes are affected rather than the 10 proposed."；"The resulting PE RVUs range from 10.74 to 68.97, with most codes at 23.00 (roughly $750 per service)"；"In a significant change from the proposed rule, CMS will nationally price these services rather than contractor price them."；"descriptor-based classification is not reliable"；"CMS did not directly respond to that concern, citing instead payment predictability and site-neutral pricing with the OPPS."（这句接的不是分类争议） |
| 2026 年 11 月 | 2026-12-19 | https://www.ama-assn.org/system/files/ama-2027-opps-final-rule-summary.pdf | 14 是子集；O1 | 转述（第 4 页）：30 个指定 SaMS 代码进新技术 APC，新设状态指示符 O1；14 个实验室分析代码由实验室费用表移入；该段不含 algorithm、artificial intelligence、AI |
| 2025 年 11 月 | 2026-12-19 | https://www.medpac.gov/wp-content/uploads/2024/10/MedPAC_Payment_Basics_25_clinical_lab_FINAL_SEC.pdf | 实验室费用表自 2018 年起每码一价 → 「第一次全国定价」不成立 | 第 1 页："Pursuant to PAMA, beginning in 2018, CMS sets CLFS rates based on the weighted median of private-payer rates."；"CMS establishes a weighted median for each HCPCS code based on private-payer rates"（2026 年 10 月版同句；复核引的是 2024 年版） |
| 2026 年 11 月 | 2026-12-19 | https://www.hfma.org/wp-content/uploads/2026/11/510160-CY-2027-OPPS-ASC-Final-Rule-Summary.pdf | 门诊规则刊宪日 | "published on November 6, 2026"；正文生效日写作 "January 1, 2026"（判为笔误，不采用）；SaMS 一节在 WebFetch 取到的文本之外 |
| 2026-11-06 | 2026-12-19 | https://www.reedsmith.com/our-insights/blogs/health-industry-washington-watch/102o8ks/cms-finalizes-interim-payment-policy-for-software-as-a-medical-service-in-hospita/ | CMS 对分类取舍的理由；表格编号；O1 | 转述：定义为通过算法分析支持临床决策的软件技术（不含 AI 字样）；独立算法分析属第 1861(s)(3) 条「其他诊断检测」；SaMS 名称用于区分临床算法与一般云工具；非实验室类须有 FDA 上市许可；清单在门诊规则 Table 85 与医师费用表 Table A-D8；O1 "provides separate payment for SaMS without multiple procedure discounting" |
| 2026-01-27 | 2026-12-19 | https://www.bcbstx.com/provider/education/education/news/2026/1-15-2026--see-updates-to-our-fee-schedules | 只作路线：BCBSTX 费率更新公告 | 转述：2026-05-01 起调整专业与辅助服务最高允许费率；页面不直接链到费率变更表 |

## Mac 本机文件（reviews/evidence/medicare-pays-for-algorithms-20261220/，Mac 自己打开核过；取得时间只留到日期 2026-12-20，HTTP 状态未留）

| 文件 | 字节 / sha256 | 用来证明什么 | 原文关键一句（逐字；转述另标） |
|---|---|---|---|
| govinfo FR-2026-11-06/2026-22739.pdf（门诊规则正文） | sha256 59c73753… | 刊宪日 11-06；14 个代码的法定清单与 APC 归属 | Table 85 表题 "TABLE 85: FINAL NEW TECHNOLOGY APC AND SI ASSIGNMENTS FOR SAMS ANALYSES PERFORMED ON LABORATORY TESTS FOR CY 2027"；转述：14 行，9 个进 APC 1509（$701–$800），0510U→1506，81417→1505，81427→1522，全部 SI 为 O1；物理页＝印刷页−70283；图片表格，按渲染图逐行读。首面（印刷 70284）"Friday, November 6, 2026"，DATES "effective January 1, 2027"；印刷 70613 脚注 173 "The term ''Super Intelligence'' is used herein to refer to what was formerly called Artificial Intelligence or AI."；印刷 70632 "The descriptor cites ''image analysis with artificial intelligence,''"；印刷 70636 "Specifically, we are finalizing payment for 14 SaMS analyses performed on laboratory tests from the CLFS to the OPPS" |
| govinfo FR-2026-11-09/2026-22743.pdf（医师费用表规则正文） | 未留 | 刊宪日、DATES、正文中的 AI | 首面（印刷 70992）"Vol. 91, No. 215 / Monday, November 9, 2026"，[CMS–1848–F]；"These regulations are effective on January 1, 2027."；转述：artificial intelligence 13 次，印刷 71129 两处、71172 脚注 76 改名声明、MIPS IA_AHW_4 "Clinician Use of Artificial Intelligence (AI) to Improve Patient Care"（71545–71546） |
| AMA MPFS 最终规则摘要 | sha256 5aef2cfa…，18 物理页 | SaMS 一节位置 | 物理第 8 页小标题 "Software as a Medical Service (SaMS) Laboratory Analyses"；"The AMA supported the new term, provided that SaMS functions as an interim designation" |
| BCBSTX 专业服务费率变更表 v22 | 266,933 字节，sha256 819e8434… | 商业支付方同码费率只到「2024 年、14 个里 4 个」 | 封面 "2024 Reimbursement Changes/Updates"；"This schedule is not a guaranty of payment."；页脚 "Page 40 of 44"；转述：Post Date 全为 5/16/2024；0376U、0220U、0414U、0418U 出现，其后均为 $706.25；其余 10 个码未出现 |

## 复核核到、我未自开

- 协会医师费用表摘要里 CMS「逐项」取舍（Mac 原件第 8 页 SaMS 一节有该小标题与几句，是否逐项未见全文，不采用）。

## 终审撤回

- 初稿把协会那句 "CMS did not directly respond to that concern" 接在分类争议后面，接错了。
- 初稿台账把协会摘要的日期写成「规则 11-04 发布，11-09 刊宪」并把两份规则当成同一刊宪日，已拆开。

## 未重开

- 2026 年 7 月的提议稿原文。

## 打不开

- federalregister.gov（本会话网络策略拒绝），两份规则正文与表格。
- BCBSTX 费率变更表 v22（检索结果里没有该文件的直接链接；改由 Mac 取回）。
