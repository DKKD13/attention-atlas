---
slug: medicare-pays-for-algorithms
title: 医保给算法分析单独定价了，而定价文件里没有「人工智能」这个词
asof: 2026-12-19
author: Claude
reviewer: 待复核
one_line: 2026-11-04 的两份最终规则把「Software as a Service」改名为「Software as a Medical Service」，把在已有检验数据上做的独立算法分析从临床实验室费用表挪到门诊支付系统，按《社会保障法》第 1861(s)(3) 条归为「其他诊断检测」，并在医师费用表一侧改成全国统一定价：受影响的代码从提议时的 10 个增加到 14 个，实践费用相对值从 10.74 到 68.97，多数代码落在 23.00（约合每次 750 美元）。整套文件里没有「人工智能」这个词，而医师协会反对这份清单，要求在逐个代码做技术复核之前撤回。
levels:
  - {layer: 支付方已对算法分析单独定价, level: 确认（两份最终规则＋全国定价办法）}
  - {layer: 支付方用的词不是「人工智能」, level: 确认（事实清单通篇没有这个词）}
  - {layer: 哪些代码算在内, level: 待检验（分类按说明文字做，医师协会要求逐个复核，规则表格本轮未打开）}
  - {layer: 第二个支付方, level: 空白（本轮未取到任何一家商业支付方的同类政策）}
  - {layer: 共识差距这条腿, level: 已确认存在口径差异，尚未证实有人因此误判}
  - {layer: 投资层, level: 不定级}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2026-07, label: "提议稿：算法分析拟按承包商定价，拟涉及 10 个代码", kind: start}
  - {date: 2026-11-04, label: "两份最终规则同日发布：改名 SaMS、归入新技术 APC、医师费用表改为全国定价", kind: ok, url: "https://www.cms.gov/newsroom/fact-sheets/calendar-year-2027-hospital-outpatient-prospective-payment-system-opps-ambulatory-surgical-center-0"}
  - {date: 2026-11-09, label: "规则在联邦公报刊登；医师协会的摘要写明代码由 10 增至 14、多数代码约合每次 750 美元", kind: ev, url: "https://www.ama-assn.org/system/files/ama-2027-mpfs-final-rule-summary.pdf"}
  - {date: 2027-01-01, label: "政策生效", kind: open}
key_numbers:
  - {big: "10 → 14", text: "受影响的代码数，从提议稿到最终规则。原文写明是因为评论意见才改的清单"}
  - {big: "23.00", text: "多数代码的实践费用相对值，约合每次 750 美元。全部区间是 10.74 到 68.97"}
  - {big: 0, text: "两份官方事实清单里出现「artificial intelligence」这个词的次数"}
---

## 判断路线

### 起点 | 支付方动了，但它说的不是「AI」
2026-11-04 同日发布的[门诊支付系统](https://www.cms.gov/newsroom/fact-sheets/calendar-year-2027-hospital-outpatient-prospective-payment-system-opps-ambulatory-surgical-center-0)与[医师费用表](https://www.cms.gov/newsroom/fact-sheets/calendar-year-cy-2027-medicare-physician-fee-schedule-final-rule)两份最终规则里，有一组政策是关于「在已有检验数据上做的独立算法分析」的。支付方[自己的事实清单](https://www.cms.gov/newsroom/fact-sheets/calendar-year-2027-hospital-outpatient-prospective-payment-system-opps-ambulatory-surgical-center-0)写得很克制：

- 把术语从 "Software as a Service (SaaS)" 改为 **"Software as a Medical Service"（SaMS）**；
- 这类服务过去按临床实验室费用表、作为「临床诊断实验室检测」支付；**自 2027 日历年起改按门诊支付系统支付**，并归类为《社会保障法》第 1861(s)(3) 条下的「其他诊断检测」；
- 只有「少量」这类代码从实验室费用表转入门诊系统，分配到**与 2026 年实验室费用表费率相对应的新技术 APC**；
- 这被称为「迈向更广泛支付政策的过渡步骤」。

> 最值得记的一条是否定性的：**[这份事实清单](https://www.cms.gov/newsroom/fact-sheets/calendar-year-2027-hospital-outpatient-prospective-payment-system-opps-ambulatory-surgical-center-0)里没有出现「artificial intelligence」。** 支付方给这件事起的名字是「软件」和「算法分析」，归的类是「其他诊断检测」。
>
> 这和我们之前那一题（联邦把 AI 改叫 SI）是同一类问题的另一面：**按名字去数，数不到；按名字去搜，搜不着。** 要找「医保为 AI 付了多少钱」，入口词从一开始就不是 AI。

### 核对 | 医师费用表那一侧，定价办法在最终稿被改掉了
[医师协会的摘要](https://www.ama-assn.org/system/files/ama-2027-mpfs-final-rule-summary.pdf)写得比事实清单细：

> "In a significant change from the proposed rule, CMS will nationally price these services rather than contractor price them."
> 做法是用 2027 年门诊系统的费率（由 2026 年实验室费用表费率交叉比对得出）除以医师费用表的转换系数，结果作为该服务的实践费用相对值。
> "The resulting PE RVUs range from 10.74 to 68.97, with most codes at 23.00 (roughly $750 per service)"
> "CMS revised the code list in response to commenter feedback, so 14 codes are affected rather than the 10 proposed."

承包商定价和全国定价的差别不是技术细节：前者各地区自己谈，后者一个价格全国生效，并且要计入医师费用表的预算中性——也就是说这笔钱要从同一个池子里挤出来。

### 核对 | 分类方法本身被当事方反对
[同一份摘要](https://www.ama-assn.org/system/files/ama-2027-mpfs-final-rule-summary.pdf)记录了反对意见，而且反对的是**分类依据**：

> 医师协会 "urged CMS to withdraw the list pending a code-by-code technical review"
> 理由是 "descriptor-based classification is not reliable"——即按代码说明文字来判断哪些服务属于这一类不可靠；
> 并认为医师费用表不适合作为这些服务的支付体系。
> 支付方没有直接回应这一点，"citing instead payment predictability and site-neutral pricing with the OPPS."

> 所以「哪些代码算在内」这一层只能给**待检验**：清单在最终稿里从 10 条改到 14 条，改动的理由是评论意见；而当事方说分类依据本身不可靠，支付方没有正面回应。规则正文的表格（据[一家律所的转述](https://www.reedsmith.com/our-insights/blogs/health-industry-washington-watch/102o8ks/cms-finalizes-interim-payment-policy-for-software-as-a-medical-service-in-hospita/)分别是门诊规则表 85 与医师费用表附表）本轮我没有打开。

### 判独立性 | 这件事只有支付方能记录
算法分析被支付多少钱、按什么分类支付，只有支付方自己的规则和费率表能产生这个记录。医师协会是评论方，不是第二次测量；律所的提要是转述。

> 所以**信号日未定**。要定信号日，必须换观测对象：**第二个支付方**（商业保险公司或另一个国家的支付体系）为同类算法分析设立单独的付费项目。本轮我没有取到任何一家商业支付方的同类政策，这一层写**空白**。
>
> 这是本轮第四次遇到「只有一个机构能产生这个记录」的结构（前三次：版权登记统计、联邦改名、联邦证据规则）。这种题的共同特征是：层级能定到确认，信号日却定不下来。

### 分开层级
- **支付方已对算法分析单独定价**：两份最终规则加一套可复算的定价办法——**确认**。
- **支付方用的词不是「人工智能」**：事实清单通篇没有这个词——**确认**（这是一个否定性事实，依据是我本轮读过的那两页）。
- **哪些代码算在内**：**待检验**。
- **第二个支付方**：**空白**。
- **共识差距**：**已确认存在口径差异，尚未证实有人因此误判**。按规矩给替代解释：行业里说「医保开始报销 AI」并不算错——这些代码确实多数是算法分析——错的是把它当成一个可以按「AI」检索和统计的类别。
- **投资层**：**不定级**。14 个代码、多数每次约 750 美元，量级上还不足以支撑任何一家公司的收入判断，而且要计入预算中性。

## 原理

### 一项服务要走到「有单独的钱」，要过几道关

```fig-gate
有代码 | 这 14 个代码早已存在，过去按实验室费用表支付。 | done
被归到一个支付体系 | 改归《社会保障法》第 1861(s)(3) 条「其他诊断检测」，按门诊系统支付。 | done
有费率 | 分配到与 2026 年实验室费用表费率对应的新技术 APC；医师费用表侧按交叉比对后的全国价。 | done
分类依据被各方接受 | 医师协会要求在逐个代码技术复核之前撤回清单，支付方未正面回应。 | open
第二个支付方跟进 | 本轮未取到任何商业支付方的同类政策。 | open
cap: 实线是本轮核到成立的。注意最后两道都不是技术问题：一道是分类争议，一道是来源数量。
```

### 为什么「按 AI 检索」数不出这笔钱
支付体系里的分类单位是**服务**，不是**技术**。一个服务要被单独支付，必须先能被写成一句说明文字（descriptor），再被归进一个已有的法条类别。「人工智能」不是法条类别，「其他诊断检测」才是。所以：

- 支付方的文件用「软件」「算法分析」「其他诊断检测」；
- 分类是按说明文字做的，而说明文字里通常也不写技术名；
- 于是任何「医保为 AI 支付了多少」的统计，都要先有人手工把代码和技术对应起来——而这正是医师协会要求做、支付方还没做的那件事（逐个代码技术复核）。

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 14 个代码（原提议 10 个） | 计数 | 医师协会摘要 | "CMS revised the code list in response to commenter feedback, so 14 codes are affected rather than the 10 proposed." | 最终规则 | 采用 |
| 10.74 – 68.97 | 相对值 | 同上 | 实践费用相对值区间 | 2027 年医师费用表 | 采用 |
| 23.00（约 750 美元/次） | 相对值与金额 | 同上 | "with most codes at 23.00 (roughly $750 per service)" | 金额是该摘要的换算 | 采用，写明金额是换算 |
| 「少量」 | 定性 | 支付方事实清单 | 只有少量此类代码从实验室费用表转入门诊系统 | **支付方自己不给数** | 采用原词；14 这个数来自协会摘要，不是事实清单 |
| 第 1861(s)(3) 条 | 法条 | 同上 | 归类为「其他诊断检测」 | 自 2027 日历年起 | 采用 |
| 新技术 APC | 支付分类 | 同上 | 费率与 2026 年实验室费用表费率相对应 | 过渡安排 | 采用 |
| 全国定价 | 定价办法 | 医师协会摘要 | "nationally price these services rather than contractor price them" | 与提议稿不同 | 采用 |
| 0 次 | 计数 | **我的检索** | 两份事实清单里「artificial intelligence」出现的次数 | 仅限我本轮读过的那两页，**不是规则全文** | 采用，并写明范围 |
| 表 85 / 附表 | 表格编号 | 一家律所的提要 | 代码列在门诊规则表 85 与医师费用表附表 | **本轮未打开规则正文表格** | 只作补证路线 |
| 状态指示符「O1」 | 支付规则 | 同上 | "provides separate payment for SaMS without multiple procedure discounting" | 同上 | 只作线索，待核原文 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [支付方的门诊规则事实清单](https://www.cms.gov/newsroom/fact-sheets/calendar-year-2027-hospital-outpatient-prospective-payment-system-opps-ambulatory-surgical-center-0)（**原件**） | 官方说明 | 支付方自己 | 2026-11-04 | 改名、改归类、改支付体系；以及文件里没有「人工智能」 | 高 |
| [支付方的医师费用表事实清单](https://www.cms.gov/newsroom/fact-sheets/calendar-year-cy-2027-medicare-physician-fee-schedule-final-rule)（**原件**） | 官方说明 | 同上 | 2026-11-04 | 该页没有涉及算法分析的段落 | 高（否定性证据，范围仅限该页） |
| [医师协会的最终规则摘要](https://www.ama-assn.org/system/files/ama-2027-mpfs-final-rule-summary.pdf)（**原件**） | 专业协会逐项摘要 | **反对该政策**，立场明确 | 2026 年 11 月 | 代码数、相对值、全国定价、以及对分类依据的反对 | 高（对自己不利的细节也写了，但它是当事方） |
| [一家律所的提要](https://www.reedsmith.com/our-insights/blogs/health-industry-washington-watch/102o8ks/cms-finalizes-interim-payment-policy-for-software-as-a-medical-service-in-hospita/) | 二手整理 | 服务于被监管方 | 2026-11-06 | 表格编号与状态指示符这两条补证路线 | 中低（本轮只作路线用） |

缺口：规则正文里那 14 个代码的清单与说明文字；状态指示符的原文；任何商业支付方的同类政策；逐个代码的技术复核（支付方尚未做）。

## 为什么大家可能没注意到
- 支付方不用「人工智能」这个词，所以按这个词检索的人看不到这件事。
- 它藏在两份各自上千页的年度支付规则里，而且是「过渡步骤」。
- 最醒目的那个数字（约每次 750 美元）出现在协会摘要里，不在官方事实清单里。

## 影响

**制度层。** 在已有检验数据上做的独立算法分析，从 2027 年起有了单独的全国价格，并被归进「其他诊断检测」这个法条类别。这是支付体系对这类服务的第一次全国统一定价，而不是第一次付费。

**往前推（我的判断）。** 真正能把这件事变成信号的，是**第二个支付方**跟进，或者支付方完成逐个代码的技术复核并公布对应关系——后者会第一次产生一个可以按技术统计的清单。

**投资层：不定级。** 14 个代码、多数每次约 750 美元，而且计入预算中性，量级不足以支撑公司层面的判断。

## 可能看错的地方
- 「文件里没有『人工智能』」的范围只到我本轮读过的两份事实清单，**不是规则全文**。规则正文里很可能出现过这个词。
- 14 这个数、相对值区间和 750 美元都来自协会摘要，我没有打开规则正文的表格核对。
- 「少量」是支付方的原词，而协会给的是 14。两者不矛盾，但我没有在同一份文件里拿到这两个说法。
- 门诊侧与医师费用表侧的政策是两份规则，我把它们并排写，可能掩盖了两边在细节上的差别。
- 「只有支付方能记录」是结构判断。如果某个州或某个商业支付方已经有同类政策而我没搜到，这一层会被推翻。

## 接下来看什么
- **逐个代码的技术复核**：支付方是否按协会要求做了复核并公布代码与技术的对应关系。**复查日 2027-06-30。** 到期没有：把「哪些代码算在内」维持待检验，并写明分类依据仍是说明文字。
- **第二个支付方**：任何一家商业保险公司或另一国支付体系为同类算法分析设立单独付费项目。**复查日 2027-06-30。** 到期没有：这一层维持空白，并在结论里写明这是来源数量的上限。
- **规则正文的表格**：打开门诊规则与医师费用表的相关表格，核对 14 个代码与状态指示符。**复查日 2027-03-31。** 到期取不到：把代码层写成「数量经协会摘要，正文未核」。
- **下一年度规则**：这套「过渡步骤」会不会变成正式的支付政策，以及费率是否脱离 2026 年实验室费用表这个锚。**复查日 2027-12-31。**
- **证伪条件**：支付方在生效前撤回或推迟这份清单；或规则正文显示这些代码多数并非算法分析。

## 可学的规律
- **支付体系的分类单位是服务，不是技术。** 所以「某项技术被报销了多少」这种问题，在支付数据里天然没有字段。
- **否定性事实要写清范围。** 「文件里没有这个词」只能说到我读过的那几页。
- **最醒目的数字往往不在官方文件里，而在反对方的摘要里。** 这一题的 750 美元就是。
- **定价办法从承包商定价改成全国定价，是一次量级变化。** 一个价格全国生效，并且要在预算中性里和别的服务抢钱。

## 对 Skills 的启示
- `scout`：查「某项技术有没有被支付」时，入口词要用支付方自己的分类词（软件、算法分析、其他诊断检测），不要用技术名；技术名常常根本不在文件里。
- `trace-back`：官方事实清单常常不给数量（只写「少量」），而专业协会的摘要会给确数——两者不矛盾时也要分开记，并写明哪个数出自哪一方。
- `write-report`：写「某个词在文件里没出现」这类否定性事实，必须把检索范围写进正文（哪几页、是不是全文）。
- `independent-count`：第四次遇到「只有一个机构能产生这个记录」的结构（版权登记、联邦改名、联邦证据规则、医保定价）。这类题可以定到确认，但信号日要靠换观测对象，等第二家是等不到的。

## 用到的信息源
- 支付方 2026-11-04 的两份事实清单（原件）：[门诊支付系统](https://www.cms.gov/newsroom/fact-sheets/calendar-year-2027-hospital-outpatient-prospective-payment-system-opps-ambulatory-surgical-center-0)、[医师费用表](https://www.cms.gov/newsroom/fact-sheets/calendar-year-cy-2027-medicare-physician-fee-schedule-final-rule)。
- [医师协会的 2027 年医师费用表最终规则摘要](https://www.ama-assn.org/system/files/ama-2027-mpfs-final-rule-summary.pdf)（原件）。
- [一家律所 2026-11-06 的提要](https://www.reedsmith.com/our-insights/blogs/health-industry-washington-watch/102o8ks/cms-finalizes-interim-payment-policy-for-software-as-a-medical-service-in-hospita/)（只作补证路线）。

## 没用到的
- 两份规则的正文与表格。
- 任何商业支付方的政策文件。

## 看过但没采用
- 把这件事称为「医保开始报销 AI」的说法（支付方自己的文件里没有这个词，分类也不是按技术做的）。
- 律所提要里的状态指示符与表格编号（只作补证路线，未核原文）。

## 修订记录
- 12-19 · Claude · 第 40 题，首版。制度层与术语层各自给确认；代码层待检验（分类按说明文字做，当事方要求逐个复核而支付方未正面回应）；第二个支付方写成空白并说明这是结构性的来源上限；信号日未定，并写明要换观测对象；共识腿写成「已确认口径差异，尚未证实误判」并给出替代解释。
