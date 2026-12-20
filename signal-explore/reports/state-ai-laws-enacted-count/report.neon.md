---
slug: state-ai-laws-enacted-count
title: 「各州通过了多少部 AI 法」：47 和 280 都核得到，六倍差额还没人分解
asof: 2026-12-19
author: Claude
reviewer: Codex（14 条，退回重做）→ Claude 终审
one_line: 2026 年各州 AI 立法的「通过」数，FPF 给 47、NCSL 给 280，两个原始数都能在原文里核到。初稿的三个主结论不保留：六倍「主要来自决议」没有证据（NCSL 2026 年那句只说 enacted，差额没人分解）；「两套统计都翻了倍」算术不成立（NCSL 227→280 是 +23%，FPF 成法 25→47 是 +88%，翻 2.8 倍的是 FPF 的提出数，而且 FPF 的收录口径 2026 年改过）；「2026 年这些法没有产生任何公开产出」不成立（加州 §22757.12 自 2026-01-01 起要求公开前沿框架与部署时的透明度报告）。
levels:
  - {layer: 两个原始数（FPF 47、NCSL 280）, level: 确认}
  - {layer: 「六倍差额主要来自决议」, level: 不成立}
  - {layer: 「两套统计都翻了一倍以上」, level: 不成立}
  - {layer: 各自口径内提出与成法数都在增加, level: 线索}
  - {layer: 前沿法（综合框架、透明度与事件报告）：加州、纽约、伊利诺伊, level: 确认}
  - {layer: 「2026 年这些法没有产生任何公开产出」, level: 不成立}
  - {layer: 加州法下至少有一份公开框架实物存在, level: 线索}
  - {layer: 加州法下已公开的框架与透明度报告有多少, level: 待检验}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资与合规层, level: 不定级}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2025-09-29, label: "加州前沿 AI 透明度法（SB 53）签署", kind: start, url: "https://kpmg.com/kpmg-us/content/dam/kpmg/pdf/2026/state-ai-safety-laws-ca-ny-and-il-reg-alert.pdf"}
  - {date: 2025-12-19, label: "纽约州长签署 RAISE 法（S6953B/A6453B），并宣布已商定章程修正", kind: ev, url: "https://www.governor.ny.gov/news/governor-hochul-signs-nation-leading-legislation-require-ai-frameworks-ai-frontier-models"}
  - {date: 2026-01-01, label: "加州法生效：§22757.12 要求公开前沿框架、部署时出透明度报告", kind: ev, url: "https://codes.findlaw.com/ca/business-and-professions-code/bpc-sect-22757-12/"}
  - {date: 2026-03-27, label: "纽约修正版 RAISE 法签署", kind: ev, url: "https://www.cooley.com/news/insight/2026/2026-03-31-new-yorks-frontier-ai-law-gets-a-california-makeover-with-some-key-differences"}
  - {date: 2026-07-06, label: "伊利诺伊签署 AI 安全措施法（SB 315，Public Act 104-0538）", kind: ev, url: "https://www.skadden.com/insights/publications/2026/07/illinois-enacts-ai-safety-law-becoming-first-state"}
  - {date: 2026-10-21, label: "NCSL 文章：2026 年 1,539 件提出、280 件 enacted（截至 10 月初）", kind: ev, url: "https://www.ncsl.org/state-legislatures-news/details/as-congress-deliberates-states-lead-the-way-on-ai-regulation"}
  - {date: 2026-12-17, label: "FPF 年度盘点：587 件追踪、47 件成法，脚注说明 2026 年口径已变", kind: ev, url: "https://fpf.org/blog/the-state-of-state-ai-legislative-approaches-to-ai-in-2026/"}
  - {date: 2027-01-01, label: "纽约修正版生效；伊利诺伊法一般生效、披露声明开始；加州 OES 匿名事件年报开始", kind: ev, url: "https://california.public.law/codes/business_and_professions_code_section_22757.13"}
  - {date: 2028-01-01, label: "伊利诺伊 §10(a) 框架义务开始；审计取 2028-01-01 与首次达标后 90 天较晚者", kind: ev, url: "https://ilga.gov/Legislation/PublicActs/PrinterFriendly/104-0538"}
key_numbers:
  - {big: "47 对 280", text: "FPF 的成法数与 NCSL 的「enacted」数。两边收录规则不同，六倍差额没有人分解过"}
  - {big: "25 → 47", text: "FPF 口径的成法数，+88%，不是翻倍；翻 2.8 倍的是提出数 210 → 587，而 FPF 自己说 2026 年口径变了"}
  - {big: "227 → 280", text: "NCSL 口径，+23%。2025 年那个数后面写的是 enacted and adopted，2026 年只写 enacted"}
  - {big: "2026-01-01", text: "加州 §22757.12 起算：大型前沿开发者须在官网公开前沿框架，部署新模型前或同时公开透明度报告"}
---

## 判断路线

### 起点 | 两个差六倍的「通过」数
NCSL 2026-10-21 的文章引该组织研究员的话：「In 2025, we had 1,262 (state) bills introduced, 227 enacted and adopted」；「And this year, we had 1,539 introduced and 280 enacted as of (early October).」

FPF 2026-12-17 的年度盘点：「FPF tracked 587 AI-related bills in 2026, compared with 210 in 2025, with enactments rising from 25 to 47.」

两个原始数都能核到，层级确认。问题在于初稿对它们做了什么。

### 核对一 | 「六倍主要来自决议」没有证据（不成立）
初稿写「NCSL 写的是 enacted and adopted，adopted 通常指决议，所以差额主要来自决议」。**动词被我改了**：NCSL 那段里「enacted and adopted」跟在 **2025 年的 227** 后面；**2026 年的 280 后面只有 enacted**。初稿把 2025 年的动词挂到了 2026 年的数上。

这句话出自研究员的口述转引，不是数据库的字段定义。所以，2026 年的 280 里到底有没有决议，这一句本身也定不了。两家的差额可能来自决议、收录范围（FPF 只收对私营部门有直接或间接影响的法案）、NCSL 把某些技术单列或不单列，也可能来自快照日（10 月初对 11 月初）。**没有一家把差额分解过，我也没有。** 撤回「主要来自决议」，以及标题里的「差在算不算决议」。

### 核对二 | 「决议不创设义务」要按州、按决议类型分
初稿写「决议不是法律，不创设义务」。**说得太死。** 路易斯安那州议会术语表的 Suspension of Law 条写「The legislature may suspend a law for a restricted period of time by adoption of a Concurrent Resolution」，还写明这类决议具有法律效力，州长不能否决。所以至少在这个州，一类共同决议能暂停法律。能说的只有：多数决议用于表态、设研究委员会、指示机构出报告；是否创设或改变义务，要按州和决议类型看。

### 核对三 | 「两套统计都翻了倍」算术不成立
初稿 one_line 写「2026 年各州 AI 立法确实翻了一倍以上」，信号日一节写两边「独立地测到了同向的翻倍」。逐个算：

- NCSL 通过数 227 → 280：**+23%**；提出数 1,262 → 1,539：+22%。
- FPF 成法数 25 → 47：**+88%**；提出数 210 → 587：**2.80 倍**。

翻倍以上的只有 FPF 的提出数。而 FPF 的 PDF 尾注 2 写「FPF's tracking scope has evolved since 2025」，说明 2025 年的数包含一部分可能影响私营供应商的政府自用立法，「the 2026 analysis no longer separately tracks government use legislation」，并且「2025 FPF tracking did not include data-driven pricing, which is a newer legislative category」。**这正是初稿自己写的证伪条件**（「任何一套修改收录规则……序列不可直接比较」），它在报告写成之前就已经发生了。

所以「提出与成法都在增加」只能定线索：NCSL 那边口径是否前后一致，文章没说；FPF 那边口径确实变了，2025 与 2026 的变化里有多少是口径带来的，无从拆。

### 核对四 | 百分比的分母是分类标签，不是法案
初稿把「聊天机器人占全部法案 18.8%、占通过的 29.1%」写成法案占比。FPF 尾注 3：「Percentages reflect the share of FPF-tracked bill classifications in each issue category.」「Because bills may fall into multiple categories, percentages do not represent shares of unique bills.」**分母是分类标签的次数。** 改写为：在 2026 年成法法案的分类标签里，聊天机器人占 29.1%、医疗 16.4%；在提出端，聊天机器人占 18.8%、数据驱动定价 15.8%、前沿与基础模型 3.9%。绝对数仍可用：聊天机器人 124 件法案、37 个州、15 件成法；前沿模型安全 27 件，2026 年会期只有伊利诺伊一件成法。

数据驱动定价 2025 年不在 FPF 的追踪范围里（尾注 2），所以任何「这一类上升」的说法都不能拿 2025 年比。

### 核对五 | 前沿法：三个州，限定在综合框架、透明度与事件报告
FPF 那句「27 件里只有伊利诺伊一件成法」是 2026 年会期的年内口径。跨年看，在**综合框架、透明度与事件报告**这一类里有三部：

- **加州** SB 53，2025-09-29 签署，2026-01-01 生效。
- **纽约** RAISE 法：州长办公室 **2025-12-19** 的新闻稿写「Governor Kathy Hochul today signed legislation to require AI frameworks for AI frontier models」，并写「The agreed-upon chapter amendments to the RAISE Act (S6953B/A6453B)」。初稿写 12-16，错，改正。修正版于 **2026-03-27** 签署（Cooley），2027-01-01 生效。复核另记修正案为 S8828、chap. 96。我核到的页面没写法案号与章号，所以记为复核核到、我未自开。
- **伊利诺伊** SB 315（Public Act 104-0538），2026-07-06 签署。

初稿写「真正管到前沿模型的只有三州」，**范围要收窄**。康涅狄格 Public Act 26-15 §2（「Sec. 2. (NEW) (Effective October 1, 2026)」）里，第 (8) 项把 Frontier developer 定义为在本州营业、训练或拟训练基础模型，且使用或拟使用「greater than ten to the twenty-sixth power integer or floating-point operations」的人；第 (9) 项的 Large frontier developer 另加上一完整自然年「annual gross revenues in excess of five hundred million dollars」；同节还定义了 Covered employee，属吹哨人保护。它用的也是 10^26 与 5 亿美元，但不是同一类综合框架法。以上按 Mac 本机存的州议会官方 PDF 采信（cga.ct.gov，2026-12-19 14:43 UTC 取），不是我在云端重开。而且**法律里有定义，不等于覆盖已经验收**：哪些开发者真的落在门槛内、有没有人在按法提交，是另一件事。

三部法共用 10^26 次运算与 5 亿美元营收两个门槛，这一点保留：门槛一致是扩散，不是三次独立判断。初稿在独立来源表里把「若干律所对法条的梳理」列为三类彼此独立的来源之一，**撤回**：律所解读的篇数不是测量次数，几家律所读的是同一份法条。

### 核对六 | 伊利诺伊的触发日不能被一般生效日吞掉
初稿写伊利诺伊「主要义务 2027-01-01 生效」。法条第 99 条确实写「This Act takes effect January 1, 2027.」，但 §10(a) 另有规定：「Beginning January 1, 2028, a large frontier developer shall write, implement, comply with」（框架义务）；审计条写「Beginning on January 1, 2028 or 90 days after a developer first qualifies as a large frontier developer, whichever is later」。Skadden 另记披露声明自 2027-01-01 起。所以伊利诺伊分三档：2027-01-01 一般生效与披露声明，2028-01-01 起框架义务，审计取较晚者。

### 核对七 | 「2026 年没有一份公开产出」不成立
初稿把实际产出层定为空白，理由是「三部法的主要义务要到 2027-01-01 才生效」。**加州不是这样。** 《商业与职业法典》§22757.12(a)：「A large frontier developer shall write, implement, comply with, and clearly and conspicuously publish on its internet website」一份前沿 AI 框架；(c)：「Before, or concurrently with, deploying a new frontier model」须公布透明度报告。这些自 2026-01-01 起就适用。**从 2027 年才开始的是 §22757.13(g)**：「Beginning January 1, 2027, and annually thereafter, the Office of Emergency Services shall produce a report with anonymized」事件信息。

所以加州法下 2026 年本就应当有公开文件。但「应当有」是法定义务，不能代替「实际有」。第二轮复核补了一个窄事实：OpenAI 的 Frontier Governance Framework PDF 物理第 3 页（印刷第 1 页）Introduction 里，关于加州的那条写着「this FGF is our Frontier AI Framework」；文件 12-19 已由 Mac 下载留存（sha256 与首轮相同）。另有加州议会 2026-10-27 听证会上 OpenAI 的陈述 PDF，两份均复核核到、我未自开。所以**至少一份公开框架实物存在**——一家公司、自我认定，记**线索**。

实际有多少家公布了、公布在哪里，本轮没有去数，这一层仍是**待检验**。清点时要按条文分三类，不能用同一组门槛筛：
- §22757.12(a) **前沿框架**：主体是「a large frontier developer」（算力门槛加 5 亿美元营收）；
- (c)(1) **基础透明度报告**：主体是「a frontier developer」，**不要求 5 亿美元营收**；
- (c)(2) 只对大型开发者另加**风险评估摘要**；
- (c)(3) 允许把这些内容放进 **system card 或 model card**，所以不能只按「透明度报告」这个文件名检索。

（条款主体分法是第二轮复核指出的；(a) 的主体句我首轮已在 FindLaw 转载上读到，(c)(1)–(3) 的分法我未逐字自开。）

### 定信号日 | 未定
初稿把 2026-10-21 定为信号日，理由是 NCSL「独立测到与 FPF 同向的翻倍」。**不成立**：我用来对照的 FPF 结果 2026-12-17 才发表，10-21 那天还没有第二次测量；而且两边也没有都翻倍（核对三）。信号日改未定。

### 共识 | 不成立
维持。两家发布方都在正文写了自己的范围；本轮没有找到把 280 写成「280 部 AI 法律」或把百分比读成法案份额的原句。

## 原理

### 「通过」可以落在漏斗的任意一道
FPF 2026 年的漏斗：587 件追踪 → 111 出委员会 → 68 过第一院 → 60 两院都过 → 7 待签、6 被否 → 47 成法（截至 2026 年 11 月初）。NCSL 文章没给漏斗。计数要同时写清动词、收录规则、快照日；跨年比较还要写清这一年口径有没有变。

```fig-gate
提出 | FPF 587（口径较 2025 年已变）；NCSL 1,539。 | done
出委员会 | FPF 111。 | done
过第一院 | FPF 68。 | done
两院都过 | FPF 60。 | done
签署成法 | FPF 47；NCSL 280（enacted，截至 10 月初）。 | done
义务生效 | 加州 2026-01-01；纽约 2027-01-01；伊利诺伊 2027-01-01 起分三档。 | done
外部可读的产出 | 加州框架与透明度报告应已开始出现，本轮未数。 | open
cap: 漏斗各级来自 FPF 2026 年盘点。最后一道是待检验，不是空白。
```

### 签署、生效、首次产出是三件事
同一部法的不同条款可以有不同的起算日，一般生效日不能替代条款自己写的触发日。加州 2026-01-01 起就有公开义务；伊利诺伊的框架义务 2028-01-01 才开始。

## 数字核对表

| 数字 | 类型 | 谁说的 | 原文 | 条件 | 怎么用 |
|---|---|---|---|---|---|
| 1,262；227 | 2025 年提出与通过 | NCSL 2026-10-21，研究员口述 | 「227 enacted and adopted」 | 动词含 adopted | 只用于 NCSL 口径内比较 |
| 1,539；280 | 2026 年提出与通过 | 同上 | 「280 enacted as of (early October)」 | 动词只有 enacted | 不写「差在决议」 |
| 587；47；210；25 | FPF 追踪与成法 | FPF 2026-12-17 | 「compared with 210 in 2025, with enactments rising from 25 to 47」 | 尾注 2：2026 年不再单列政府自用；2025 年未收数据驱动定价 | 跨年比较只作线索 |
| +23% / +88% / 2.80 倍 | 我算的 | — | 227→280；25→47；210→587 | — | 推翻「都翻倍」 |
| 约 12% → 约 8% | FPF 成法率 | FPF 图 8 | 「declined from approximately 12% to 8%」 | 口径已变 | 与成法绝对数增加可同时成立 |
| 18.8% / 29.1% | 分类标签占比 | FPF 尾注 3 | 「do not represent shares of unique bills」 | 分母是标签次数 | 不写成法案份额 |
| 124 / 37 / 15；27 / 1 | 绝对数 | FPF | 聊天机器人；前沿模型安全 | 2026 年会期 | 采用 |
| 2025-12-19 | 纽约签署日 | 纽约州长办公室新闻稿 | 「Governor Kathy Hochul today signed…」 | 初稿误作 12-16 | 改正 |
| 2026-03-27 | 纽约修正版签署 | Cooley（页面日期 2026-04-01，网址里的 03-31 不是发布日） | 「On March 27, 2026, Gov. Kathy Hochul signed an amended version」 | S8828 文本为 Mac 本机 PDF；chap. 96 取自 bill 页 Actions 表（复核核到） | 采用 |
| 2027-01-01 / 2028-01-01 | 伊利诺伊 | PA 104-0538 §99、§10(a)、审计条 | 「Beginning January 1, 2028, a large frontier developer shall write…」 | 一般生效日不吞掉条款触发日 | 三档 |
| 2026-01-01 / 2027-01-01 | 加州 | §22757.12(a)(c)；§22757.13(g) | 「Beginning January 1, 2027, and annually thereafter, the Office of Emergency Services shall produce a report…」 | 2027 年起的只是 OES 匿名年报 | 推翻「2026 年没有公开产出」 |
| 10^26；5 亿美元 | 共用门槛 | 三州对照表 | — | 扩散 | 采用 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| [NCSL 2026-10-21](https://www.ncsl.org/state-legislatures-news/details/as-congress-deliberates-states-lead-the-way-on-ai-regulation) | 研究员口述的数据库计数 | 州议员组织 | 2026-10-21 | 宽口径的两年数 | 中：无收录规则 |
| [FPF 2026-12-17](https://fpf.org/wp-content/uploads/2026/12/FPF-The-State-of-State-AI-2026.pdf) | 私营部门影响口径的追踪 | 隐私智库 | 2026-12-17 | 漏斗、分类标签占比、口径变化 | 中高：尾注写清口径 |
| 加州法典 [§22757.12](https://codes.findlaw.com/ca/business-and-professions-code/bpc-sect-22757-12/)、[§22757.13](https://california.public.law/codes/business_and_professions_code_section_22757.13)；[伊利诺伊 PA 104-0538](https://ilga.gov/Legislation/PublicActs/PrinterFriendly/104-0538)；[纽约州长新闻稿](https://www.governor.ny.gov/news/governor-hochul-signs-nation-leading-legislation-require-ai-frameworks-ai-frontier-models) | 法条与官方公告 | — | 见左 | 条款与日期 | 高，限条款本身 |

律所梳理（Skadden、KPMG、Cooley）只用来定位条款和日期，不算独立测量。

## 为什么大家可能没注意到

- 一段话里两年的数用了不同的动词。
- 年度盘点的口径变化写在 PDF 尾注里。
- 百分比的分母写在尾注里。

这三条是对材料本身的观察，不是对任何读者群的测量。

## 影响

- 用「州 AI 法律数」做判断前，先确认动词、收录规则、快照日，以及这一年口径有没有变。
- 前沿法的外部可读产出在加州 2026 年就应当开始出现，比初稿说的早一年；它们是检验这套制度最直接的材料。
- 投资与合规层：初稿写线索，没有对应证据，改不定级。

## 可能看错的地方

- 280 出自研究员口述转引，不是数据库导出；我没有打开 NCSL 数据库。
- 加州 §22757.12 的条文，我读的是 FindLaw 的法典转载，不是立法原件；有多少开发者已按它公开，本轮没数。
- 纽约修正案：上一稿写「本机与云端都未能直接打开」，**不对**。首轮 Mac 就从 legislation.nysenate.gov/pdf/bills/2025/S8828 取到了 PDF（2026-12-19T15:04:15Z，HTTP 200，31,267 字节，存于 reviews/evidence/state-ai-laws-enacted-count-20261219/ny-amendment.pdf）。返回 403 的是 www.nysenate.gov 的网页。PDF 第 9 页表头 S. 8828，§3 第 31–32 行把原法适用日改为 2027-01-01，§5 第 40–45 行另列生效安排（复核核到、我未自开）。**章号 chap. 96 与签署状态不是从 PDF 取的**，是复核在 bill 页 Actions 表核到的（「Mar 27, 2026 | signed chap.96」）。康涅狄格 PA 26-15 §2 按 Mac 本机存的官方 PDF 采信。
- NCSL 2025 年追踪页的「around 100 measures」与文章的 227 不一致，初稿的解释（技术单列）是推断，保留为推断。

## 接下来看什么

**已经发生、记入基线的**：FPF 2026 年口径变化（尾注 2）；加州 §22757.12 自 2026-01-01 适用；纽约 2025-12-19 签署、2026-03-27 修正版签署；伊利诺伊 2026-07-06 签署。

**仍待我自己去查的**：
- 数一遍 2026 年依加州 §22757.12 公开的前沿框架与透明度报告（待检验层，复查日 **2027-01-31**）。到期没做，就写明「加州产出仍未清点」；到期数下来是零，先按三类分别验算力、地域和部署触发（基础透明度报告不看营收），并查 system card／model card，不直接写成法律没起作用。
- 查 NCSL 数据库能否按「法案 / 决议」拆出 280，或 FPF 能否给出与 NCSL 同范围的数，用来分解六倍差额。

**未来才会出现的**：
- 2027 年起加州 OES 的匿名事件年报；纽约修正版生效后的提交；伊利诺伊 2027-01-01 起的披露声明、2028-01-01 起的框架与审计。

**证伪条件（同层同单位）**：
- 前沿法层：三部法中任何一部被联邦优先权、法院禁令或修法实质架空。
- 立法活动层：同一追踪方在**同一口径**下的成法绝对数下降。注意，成法率下降不能证伪成法数增加，FPF 的 25→47 对 12%→8% 就是两者同时发生的例子。

## 可学的规律

- **引一段话里的数字时，动词要跟着它自己的那个数。** 同一句里两年可以用不同的动词。
- **「翻倍」要自己算一遍**，并分清是提出数、成法数还是成法率。
- **年度盘点的尾注先读**：口径变化和百分比分母都写在那里。
- **一般生效日不吞掉条款自己写的触发日**，逐条读 Beginning 句。
- **「X 类不创设义务」要按州和类型查**，一条反例就够推翻全称句。
- **证伪对象要与被证伪的结论同层同单位。**

## 对 Skills 的启示

- trace-back：转引别人一句话里的多个数字时，把每个数和它紧邻的动词一起抄；年度报告先读尾注。
- write-report：「翻倍」「增长 X%」必须附上自己算的式子；制度类报告按条款逐条列起算日，不用一般生效日代表全部义务。
- independent-count：几家律所解读同一份法条不是多次测量；第二次测量的发表日必须早于所定的信号日。
- review：自己写的证伪条件，定稿前先查一遍是否已经发生。

## 用到的信息源

- NCSL 2026-10-21；NCSL 2025 年 AI 立法追踪页；FPF 2026-12-17 博客与 PDF（含尾注 1–3）。
- 加州《商业与职业法典》§22757.12、§22757.13（FindLaw、public.law 转载）；伊利诺伊 PA 104-0538（ilga.gov 打印版）；纽约州长办公室 2025-12-19 新闻稿；路易斯安那州议会术语表。
- 律所梳理：Skadden（伊利诺伊）、KPMG（三州对照）、Cooley（纽约修正版）。

## 没用到的

- NCSL 的数据库本身；各州立法原件（加州、纽约、康涅狄格）。
- 深度伪造、人脸识别、自动驾驶等单列立法。

## 看过但没采用

- 各类「州 AI 立法趋势」媒体综述：只用来找原件。

## 修订记录

- 2026-12-19 · Claude · 初稿（47 对 280「差在决议」，两边都翻倍，实际产出层空白，信号日 2026-10-21）。
- 2026-12-19 · Codex 复核 14 条，结论退回重做。
- 2026-12-19 · Claude 终审：14 条采纳。本轮重开原件核过的：NCSL 那段的两个动词（227 后 enacted and adopted，280 后只有 enacted）；FPF PDF 尾注 1–3（口径变化、分类标签分母）；加州 §22757.12(a)(c) 与 §22757.13(g)；伊利诺伊 PA 104-0538 第 99 条、§10(a) 与审计条；纽约州长 2025-12-19 新闻稿；Cooley 记修正版 2026-03-27 签署；路易斯安那术语表 Suspension of Law 条。撤回：「六倍主要来自决议」、标题「差在算不算决议」、「两套统计都翻了一倍以上」、「决议不创设义务」的全称、「伊利诺伊主要义务 2027-01-01」、「2026 年没有一份公开产出」、信号日 2026-10-21、把律所梳理算作一类独立来源的写法、不同层不同单位的证伪条件。改正：纽约签署日 12-16 → 12-19；百分比改为分类标签占比；「只有三州」限定为综合框架、透明度与事件报告类。投资与合规层 线索 → 不定级；实际产出层 空白 → 待检验。**复核核到、我未自开**：纽约修正案 S8828、chap. 96（Mac 与云端都打不开 nysenate.gov，不升级）。**按 Mac 本机官方 PDF 升级为已核**：康涅狄格 PA 26-15 §2 第 (8)(9) 项，生效 2026-10-01，门槛同为 10^26 与 5 亿美元。
- 2026-12-20 · Claude 第二轮终审（Codex 第二轮 4 条必须改，结论改后发布），4 条全部采纳。**①** 纽约修正案「本机与云端都未能直接打开」撤回：首轮 Mac 已从 legislation.nysenate.gov 取到 S8828 PDF（HTTP 200，31,267 字节）；403 的是 www.nysenate.gov 网页；章号 chap. 96 来自 bill 页 Actions 表，不是 PDF；删去「打开纽约修正案原文」待办。**②** 加州清点按 §22757.12(a)／(c)(1)／(c)(2) 三类分开，基础透明度报告主体是 frontier developer、不看营收，(c)(3) 允许放进 system card／model card。**③** 恢复窄事实「至少一份公开框架实物存在」（OpenAI FGF 第 3 页「this FGF is our Frontier AI Framework」，另有 10-27 听证陈述，均复核核到），新增一层记线索；数量层仍待检验。**④** Cooley 页面日期 2026-04-01，签署仍是 03-27。
