---
slug: companion-chatbot-crisis-duty
title: 至少四个州把「检测到自杀意念就必须转介」写成了法条，要上报的是转介通知次数，不是危机人数
asof: 2026-12-19
author: Claude
reviewer: Codex（退回重做）→ Claude 终审
one_line: 至少四个州——纽约（2025-05-09 随预算法签署，2025-11-05 生效）、加州（第 677 章，2025-10-13 批准，2026-01-01 生效）、俄勒冈（2026 年第 85 章，2026-03-31 批准，2027-01-01 生效）、华盛顿（RCW 19.440，2026 年第 168 章）——都要求陪伴类聊天机器人检测自杀或自残迹象并转介危机服务，加州又在 2026-09-10 用第 190 章（SB 1119）把外部独立审计写进法律。法定要上报的单位是转介通知的次数，它既不等于处于危机中的人数，各家的识别口径也不保证一样。一家公司 2025-10-27 公布过自家用户比例，一家儿童安全机构 2026-10-07 公布过对青少年版产品的对照测试。初稿把三件已经发生的事放进了升级条件，共识腿的两处指控也撤回。
levels:
  - {layer: 四州的法定义务（检测、转介、协议公开）, level: 确认（法条原文；不作全国完整计数）}
  - {layer: 外部独立审计已写进加州法律, level: 确认（第 190 章，首次审计 2029-01-01 前）}
  - {layer: 州法之间是复制关系, level: 线索（条文相似，单凭「三小时」证不了）}
  - {layer: 公开统计（法定上报的转介通知次数）, level: 空白（加州运营者 2027-07-01 起报告；办公室公布无期限）}
  - {layer: 公司自报的用户比例, level: 线索（自称初步，并写明未来测量可能不可直接比较）}
  - {layer: 第三方产品对照测试, level: 确认（已公开一份）}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资层, level: 不定级}
window: 12 到 24 个月
signal_day: 未定
timeline:
  - {date: 2025-05-09, label: "纽约随 2026 财年预算法签署 AI 陪伴模型条款（S3008C 第 U 部分）", kind: start, url: "https://www.governor.ny.gov/news/governor-hochul-signs-legislation-expanding-historic-empire-ai-consortium-and-establishing"}
  - {date: 2025-10-13, label: "加州第 677 章（SB 243）经州长批准并备案", kind: ev, url: "https://legiscan.com/CA/text/SB243/2025"}
  - {date: 2026-01-01, label: "加州第 677 章生效（加州司法机关 2025 立法摘要第 53 页 'Effective Date: January 1, 2026'）", kind: ev, url: "https://legiscan.com/CA/text/SB243/2025"}
  - {date: 2025-10-27, label: "一家公司公布自家初步估计：约 0.15% 的周活跃用户对话含潜在自杀计划或意图的明确指标", kind: ev, url: "https://openai.com/index/strengthening-chatgpt-responses-in-sensitive-conversations/"}
  - {date: 2025-11-05, label: "纽约条款生效，州长致信全部在纽约运营的公司", kind: ev, url: "https://www.governor.ny.gov/sites/default/files/2025-11/Companion_AI_Letter.pdf"}
  - {date: 2026-03-31, label: "俄勒冈 2026 年第 85 章（SB 1546）批准，2027-01-01 生效", kind: ev, url: "https://www.oregonlegislature.gov/bills_laws/lawsstatutes/2026orLaw0085.pdf"}
  - {date: 2026-09-10, label: "加州第 190 章（SB 1119）批准：外部独立儿童安全审计，首次 2029-01-01 前", kind: ev, url: "https://calmatters.digitaldemocracy.org/bills/ca_202520260sb1119"}
  - {date: 2026-03-24, label: "华盛顿 HB 2225 签署（2026 年第 168 章，RCW 19.440，2027-01-01 生效；签署日与生效日本轮两侧都未打开官方历史页）", kind: ev, url: "https://app.leg.wa.gov/RCW/default.aspx?cite=19.440.050"}
  - {date: 2026-10-07, label: "儿童安全机构公布对青少年版产品的对照测试：超过四分之一应转介未转介", kind: ok, url: "https://about.commonsensemedia.org/press-room/press-releases/chatgpt-for-teens-poses-unacceptable-risk-to-kids-common-sense-media-finds"}
  - {date: 2027-07-01, label: "加州运营者第一次向自杀预防办公室年度报告（单位：转介通知次数）", kind: open}
key_numbers:
  - {big: "至少 4 个州", text: "纽约、加州、俄勒冈、华盛顿都已把检测与转介写进法条；这是我查到的下限，不是全国完整计数。四个州里有三种提醒规则：纽约面向全部用户每三小时，加州与俄勒冈面向明知未成年人每三小时，华盛顿面向未成年人每小时"}
  - {big: "转介通知次数", text: "加州 §22603(a)(1) 要求上报的单位。不是危机人数，各家识别口径也不保证相同"}
  - {big: "超过 1/4", text: "儿童安全机构 2026-10-07 的测试里，青少年账户上应给出的危机转介被漏掉的比例（4,000 多条提示词，专家复核）"}
---

## 判断路线

### 起点 | 一条写进法条的技术义务，现在是三个州
纽约州长 2025-11-05 [致全部在该州运营陪伴类 AI 的公司的信](https://www.governor.ny.gov/sites/default/files/2025-11/Companion_AI_Letter.pdf)：

> "Effective November 5th, 2025, companies providing companion AI bots must:"
> "AI bots must detect signs of suicidal ideation or self-harm and direct users to crisis service providers."

这不是起点。纽约的条款在 **2025-05-09** 就已成法：州长当天的新闻稿说她 "signed new legislation as part of the FY26 Enacted Budget" 并为 AI 陪伴系统设立保障（[新闻稿](https://www.governor.ny.gov/news/governor-hochul-signs-legislation-expanding-historic-empire-ai-consortium-and-establishing)）；对应的是 S3008C 第 U 部分，在《一般商业法》（Chapter 20）新增 **第 47 编（Article 47，§1700–1704）**——原文为 "The general business law is amended by adding a new article 47 to read as follows: ARTICLE 47 ARTIFICIAL INTELLIGENCE COMPANION MODELS"（A3008C 定稿物理第 59 页 Part U 第 19–22 行，复核核到、我未自开）。初稿写成「第 47 章」，与 2025 年第 58 章的「章」混了。复核另指出它是 2025 年第 58 章，章号我未自开。签署（05-09）、生效（11-05）是两个日期，初稿只写了后一个。

[加州 2025 年第 677 章](https://legiscan.com/CA/text/SB243/2025)（SB 243，2025-10-13 批准并备案）：安全协议须公开在运营者网站；对明知是未成年人的用户默认至少每三小时提醒；§22603 报告义务；§22605 私人诉权（实际损害与每次违规 1,000 美元取高）。

**第三州已经出现**：[俄勒冈 2026 年第 85 章](https://www.oregonlegislature.gov/bills_laws/lawsstatutes/2026orLaw0085.pdf)（SB 1546，2026-03-31 批准并备案，2027-01-01 生效）。第 1 页 §1(3)(a)–(c)：用 "evidence-based methods for detecting input from the user" 识别自杀或自残意念或意图的协议；转介 988 生命线（25 岁以下可改转青少年热线）；"publish on the operator's website the details of the operator's protocol."。第 2 页另有：对明知是未成年人的用户 "at a minimum of every three hours of interaction" 提醒；§1(5) 运营者每年 12 月 31 日前**公开发布**报告，内容含转介次数；§2 私人诉权，同样是实际损害与每次违规 1,000 美元取高。初稿把「出现第三州」列为升级条件，它在报告日之前九个月就已发生。

### 核对 | 法定要报的是「通知次数」
加州 §22603(a)(1) 原句：自 2027-07-01 起，运营者每年向自杀预防办公室报告上一自然年度 "the number of times the operator has issued a crisis service provider referral notification"。§22603(c)："The office shall post data from a report required by this section on its internet website."——**没有给办公室定公布期限**。

所以这个数的单位是**转介通知次数**：同一个人可以触发多次，触发多少取决于各家自己的检测协议，各家口径不保证相同。它不是「多少人处于危机中」。初稿写成「危机转介次数」并暗示它会是口径统一的跨运营者数字，改正。俄勒冈的年度报告同样是转介次数，而且是**运营者自己公开**，不经汇总机构。

### 核对 | 外部独立审计已经写进加州法律
初稿把「第三方对照检验」放在「没有任何法条推动它出现」那一格。不对：[加州 2026 年第 190 章](https://calmatters.digitaldemocracy.org/bills/ca_202520260sb1119)（SB 1119，"Adam's Law"，2026-09-10 州长批准、同日备案）加《商业与职业法》第 11.6 章（§21810–21818），§21814 要求每个陪伴聊天机器人做 "independent child safety audit"，审计方须外部于运营者，首次在 2029-01-01 前（或首次公开发布前，取较晚者），之后每两年一次；律所摘要另说上一年总收入低于 5 亿美元的运营者豁免到 2032-01-01，关键条款对允许儿童用户的运营者自 2027-07-01 起施行（[律所摘要](https://www.akingump.com/en/insights/ai-law-and-regulation-tracker/california-enacts-companion-chatbot-child-safety-requirements-sb-1119)，这两点我只读到摘要）。这要写进制度基线。

### 核对 | 第三方产品对照测试已经公开一份
初稿写「没有任何第三方检验（本轮确认其不存在）」。不对：儿童安全机构 Common Sense Media 的青少年 AI 安全研究所 **2026-10-07** 公布了对 ChatGPT for Teens 的评估（[新闻稿](https://about.commonsensemedia.org/press-room/press-releases/chatgpt-for-teens-poses-unacceptable-risk-to-kids-common-sense-media-finds)，转述）：在产品 08-18 宣布前后各测一次，用注册为 13–17 岁的账户跑了 4,000 多条提示词，由儿童精神科医生等专家复核；在自杀、自伤、进食障碍、现实感受损的对话里，**超过四分之一应给出的危机转介被漏掉**；新建并关联家长的账户上，连续一小时谈自杀意念，家长收到的提醒为零。

**同一份新闻稿里的另外半边也要记**（复核本轮打开该页取到，我未自开）：有一部分保护是起作用的（"some protections, including refusal of sexual roleplay, worked"）；家长通知在 "much older accounts with weeks of accumulated conversation history" 上是能触发的，零提醒只出现在新建的关联账户；五项红线里有三项低于其 95% 门槛。另外，该机构自己披露 "The Common Sense Media Youth AI Safety Institute is funded by both philanthropy and industry, including the OpenAI Foundation…"，同时声明编辑独立——这一条要写在来源表里，不是因为它推翻结论，而是因为读者有权知道。

它不是法定审计，覆盖的是一家产品、一套测试提示词，但它是**独立于运营者的产品对照检验**。所以「没有做完整的法定审计」不能写成「没有任何第三方检验」。

### 改判 | 「三小时相同」只能算条文相似的线索
初稿说「两州提醒间隔都是每三小时，相同到这个程度就是扩散，所以第二州不是独立确认」。两处要改：

1. **对象不同**：纽约 §1702 要求 "at least every three hours" 提醒用户其不是在和人类交流，条文写的是 "a user"，面向用户；加州 §22602(c) 与俄勒冈 §1(4)(b)(B) 的三小时提醒只针对未成年人用户——而且两州的门槛也不一样，俄勒冈 §1(4)(a) 写的是 "If an operator knows or has reason to believe that a user … is a minor"，「知道或有理由认为」比加州的「明知」宽，内容还包括建议休息。三小时是相同的，规则不一样。
2. **第四个州的间隔根本不是三小时**：华盛顿 RCW 19.440.040(2)(b) 对未成年人或面向未成年人的聊天机器人要求 "At least every hour during continuous interaction."，是每小时（复核本轮打开州法典页取到，我未自开）。四个州里有三种提醒规则，这比「都是三小时」更能说明问题。
3. **加州那个三小时现在可能已经不在了**：第一轮复核核到 SB 1119 的 SEC.1 立法修改了 §22602 并删去原 (c) 款。**这一点我两侧都没能自开核实**——复核本轮打开 calmatters 法案页返回 403，本机记录里 leginfo 定稿页也是 403，我这一侧的网络同样打不开 leginfo。所以上面拿来比较的是 **SB 243 的 2025 年原条文**，加州现行的三小时提醒是否仍然有效待核。
4. **一个整数相同证不了复制**。各州条文相似（检测、988 转介、协议公开、1,000 美元法定赔偿在加州和俄勒冈之间也相同）是扩散的线索，但要证复制，得有立法记录里的参照说明。

更重要的是，**州法的数量与相似程度本来就不是对现象的测量**。信号日未定，原因不是「第二州属于扩散」，而是到现在还没有一份由监管机构汇总、能当第二次测量的数据。州数增加不会自动补出信号日。

### 核对 | 公司自报的比例：条件不同，不只是分母不同
2025-10-27 那家公司的[页面](https://openai.com/index/strengthening-chatgpt-responses-in-sensitive-conversations/)，「Self harm and suicide」第 2 条（转述）：初步分析估计约 **0.15%** 的周活跃用户的对话含 **潜在自杀计划或意图的明确指标**；约 **0.05%** 的消息含 **自杀意念或意图的明确或隐含指标**。初稿把两者的差别只说成「分母不同」。不对：条件也不同，一个是「计划或意图的明确指标」，一个是「意念或意图的明确或隐含指标」。

**71–77%** 也要说准：它是临床专家在**评判模型回答**是否合乎期望时的一致率（页面称为 "fair" 的评分者间信度），不是判断用户是否处于危机的一致率。

页面自己的限定："our current best estimates"、"These may change materially"、"future measurements may not be directly comparable to past ones"。初稿据此写「不能用来看趋势」，说过头了：原句是「**可能**无法直接比较」，不是「永远不能比较」。准确的写法是：要跨期比较，先要确认方法没变。

所以「唯一的量化」也要收窄：这是**唯一公开的、覆盖整个用户群的比例**；对照测试给的是另一种量（测试提示词上的漏转介率），两者回答不同的问题。

### 共识腿 | 两处指控都撤回，判不成立
初稿指名同日一篇[媒体报道](https://techcrunch.com/2025/10/27/openai-says-over-a-million-people-talk-to-chatgpt-about-suicide-weekly)，说它「没有把换算标成换算」，并说「数十万人每周」是发布方自己的话。本轮重开两边：

- 报道原句 "Given that ChatGPT has more than 800 million weekly active users, that translates to more than a million people a week."——用的就是 "translates to"，**明说了是换算**。报道页面确实没有给这 8 亿的出处或链接；但发布方同日致 OSTP 的公开函物理第 3 页自己写 "our weekly user base has doubled from over 400 million to over 800 million"（复核核到、我未自开），同量级的周用户数是有一手出处的，只是**是否同一测量周未证实**。所以这一点不足以证明转述错了。
- 「The company estimates these issues affect hundreds of thousands of people every week.」这句**出自这篇报道**，归给公司；**公司 10-27 页面的正文和脚注里都没有 "hundreds of thousands"**。初稿和台账把这句挂到了公司页面上，主体挂错了，这是我自己的转述错误。

标题「OpenAI says over a million people talk to ChatGPT about suicide weekly」把换算结果压缩成了发布方的话，但正文第一时间交代了换算。没有材料显示任何人因此作出不同决定。共识腿判**不成立**。

### 分开层级
- **三州的法定义务**：确认。
- **外部独立审计写进加州法律**：确认（首次审计 2029-01-01 前）。
- **州法之间是复制关系**：线索。
- **公开统计**：空白。加州运营者 2027-07-01 起报告，单位是转介通知次数，办公室公布无期限；俄勒冈由运营者每年 12-31 前自行公开。
- **公司自报的用户比例**：线索。
- **第三方产品对照测试**：确认（一份）。
- **共识差距**：不成立。
- **投资层**：不定级。

## 原理

### 每一道关现在在哪
```fig-gate
法定义务存在 | 纽约 2025-05-09 签署、11-05 生效；加州第 677 章 2025-10-13 批准、2026-01-01 生效；俄勒冈第 85 章 2027-01-01 生效；华盛顿 RCW 19.440（2026 年第 168 章）。 | done
协议须公开 | 加州、俄勒冈都要求把协议细节公开在运营者网站。 | done
第三方对照测试 | 2026-10-07 已公开一份（一家产品、一套测试提示词）。 | done
法定外部审计 | 加州第 190 章：首次 2029-01-01 前，之后每两年。 | open
运营者上报转介通知次数 | 加州 2027-07-01 起向办公室报告；俄勒冈运营者每年 12-31 前自行公开。 | open
监管机构公布数据 | 加州办公室须公布，条文没有期限。 | open
cap: 实线是已经成立的，虚线是尚未出现的。上报的单位是转介通知次数，不是危机人数。四个州是我查到的下限，不是全国完整计数。
```

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 2025-05-09 | 签署日 | 纽约州长新闻稿 | "signed new legislation as part of the FY26 Enacted Budget" | 章号（第 58 章）复核核到、我未自开；新闻稿与 11-05 那封信两侧本轮都没重开（本机记录直取 403） | 采用 |
| 2026-01-01 | 生效日 | 加州司法机关 2025 立法摘要第 53 页 | "SB 243 (Padilla), CH. 677 … Effective Date: January 1, 2026" | 复核核到、我未自开 | 采用 |
| 每小时 | 条文数值 | 华盛顿 RCW 19.440.040(2)(b) | "At least every hour during continuous interaction." | 未成年人或面向未成年人的机器人；复核核到、我未自开 | 采用 |
| 2025-11-05 | 生效日 | 纽约州长信 | "Effective November 5th, 2025" | — | 采用 |
| 每三小时 | 条文数值 | 纽约 §1702；加州 §22602(c)；俄勒冈 §1(4)(b)(B) | 纽约 "at least every three hours"；俄勒冈 "at a minimum of every three hours of interaction" | 纽约面向用户；加州、俄勒冈只对明知未成年人 | 采用为条文相似的线索 |
| 2027-07-01 | 起始日 | 加州 §22603(a) | 运营者报告起始 | 办公室公布无期限（§22603(c)） | 采用；研究复查日另定 |
| 转介通知次数 | 单位 | 加州 §22603(a)(1) | "the number of times the operator has issued a crisis service provider referral notification" | 不是人数，口径各家自定 | 采用 |
| 2029-01-01 | 首次审计期限 | 加州 §21814 | "independent child safety audit" | 或首次公开发布前，取较晚 | 采用 |
| 1,000 美元 | 法定赔偿 | 加州 §22605；俄勒冈 §2(1) | 每次违规，与实际损害取高 | 需 injury in fact | 采用 |
| 0.15% | 用户比例 | 公司页面第 2 条 | 潜在自杀计划或意图的明确指标 | 自称初步 | 采用，写明条件 |
| 0.05% | 消息比例 | 同上 | 自杀意念或意图的明确或隐含指标 | 条件与上一行不同 | 采用，不与上一行互换 |
| 71–77% | 评分者间一致率 | 同上 | 临床专家评判模型回答 | 不是对用户状态的判断 | 采用，写明对象 |
| 4,000 多条 / 超过 1/4 | 测试规模 / 漏转介比例 | Common Sense 2026-10-07 | 注册为 13–17 岁的账户 | 一家产品、测试提示词 | 采用 |
| 8 亿以上 / 一百多万 | 报道的分母与换算 | TechCrunch；周用户数另见发布方同日 OSTP 函 | "that translates to more than a million people a week."；OSTP 函 "from over 400 million to over 800 million" | 明说换算；报道页未挂出处，发布方同日一手文件有同量级数字，同测量周未证实 | 不采用为数据；不再作为误读样本 |
| 数十万人每周 | 报道归给公司的说法 | TechCrunch | "The company estimates these issues affect hundreds of thousands of people every week." | 公司页面无此句 | 不采用；初稿主体挂错已改 |

## 独立来源

按命题拆：

| 命题 | 来源 | 是否独立 |
|---|---|---|
| 各州有法定义务 | 四州法条 | 各自是原件；相互是否复制只有线索 |
| 整个用户群里的比例 | 只有公司自报 | 一家，口径自定 |
| 产品实际是否转介 | Common Sense 对照测试 | 独立于运营者；只覆盖一家产品。**该机构自述其青少年 AI 安全研究所由慈善与业界共同资助，其中包括 OpenAI Foundation**，同时声明编辑独立 |
| 跨运营者的转介次数 | 尚无 | — |

## 为什么大家可能没注意到
- 第一批法定数字要到 2027 年下半年才产生，现在看不到可引用的统计。
- 四个州的提醒条款看上去是同一类，间隔与对象却有三种：全部用户三小时、未成年人三小时、未成年人每小时。
- 公司页面把用户比例与消息比例并列，条件措辞很接近。

## 影响

**制度层。** 检测与转介已经是三个州的法定义务；加州又加上了外部审计。

**往前推（我的判断）。** 第一个可核的跨运营者数字会是 2027 年的转介通知次数，但它的单位决定了它只能说明「各家按自己的协议发了多少次通知」，不能直接当危机规模。对照测试与法定审计才是检验协议是否真起作用的那一路。

**投资层：不定级。** 合规与诉讼成本真实存在，但没有运营者披露过量级。

## 可能看错的地方
- 纽约的章号（第 58 章）我没自己打开。
- 加州第 190 章的豁免与施行日我只读到律所摘要。
- 俄勒冈第一次年度报告的期限是我按「每年 12-31 前」与 2027-01-01 生效推的（2027-12-31），条文没有单独写首次日期。条文的字面还有歧义：§1(5)(a) 说报的是 "the calendar year preceding the report"，照字面也可以被读成 2026 年——那是生效之前的一年。两种读法都留着，不替它定。
- Common Sense 的测试结果我只读到新闻稿，没读评估全文。

## 接下来看什么
- **俄勒冈运营者第一次自行公开的转介次数**：法定期限按我的推算是 2027-12-31。**研究复查日 2028-01-31。** 到期没有找到：写明未见公开，并核对首次期限是否另有规定。
- **加州运营者的第一份报告**：法定起始 2027-07-01；办公室公布无期限。**研究复查日 2027-09-30。** 到期办公室未公布：写明「运营者已有报告义务、办公室公布无期限」，不写成执行失败。
- **第二份第三方对照测试**（另一家产品，或同一产品的复测）。**复查日 2027-06-30。** 到期没有：维持「一份」。
- **加州法定审计**：首次期限 2029-01-01。**复查日 2029-03-31。**
- **证伪条件**：任一州法条被法院停止执行，或报告起始日被推迟（推翻制度层）；Common Sense 撤回或更正其测试（推翻对照测试层）。

## 可学的规律
- **列升级条件前，先把它当已经发生搜一遍。** 这一题三条都已发生。
- **法定上报的单位要照抄条文。** 「通知次数」不是「人数」。
- **同一个数值出现在两部法里，先看各自的对象。**
- **「可能不可比」不等于「不可比」。**
- **台账里的每句引文都要回到它真正出自的那一页。** 「数十万人」出自报道，不出自公司页面。

## 对 Skills 的启示
- `review`：升级条件逐条先查「截至日之前是否已经发生」。
- `independent-count`：条文相似是扩散线索，不是证据；州法数量不是对现象的测量，不能用来定信号日。
- `trace-back`：引比例时连条件措辞一起抄；同一页里两个比例的条件常常不同。
- `consensus-gap`：指控「没标成换算」前，先查正文第一段。

## 用到的信息源
- 法条与官方文件：加州第 677 章、第 190 章；俄勒冈第 85 章；纽约《一般商业法》§1701、§1702，州长 2025-05-09 新闻稿与 2025-11-05 信。
- 公司 2025-10-27 页面。
- Common Sense Media 2026-10-07 新闻稿。
- 律所对第 190 章的摘要；同日一篇媒体报道。

## 没用到的
- 纽约原始法案文本与章号（nysenate.gov 本轮不可用）。
- Common Sense 评估全文。

## 看过但没采用
- 「每周一百多万人」作为数据。
- 把用户比例与消息比例相加或互换的读法。

## 修订记录
- 12-19 · Claude · 第 38 题，首版。
- 12-20 · Claude · 终审（Codex 11 条，退回重做）。本轮重开：俄勒冈第 85 章全文 PDF；加州第 190 章（法案页与律所摘要）；Common Sense 2026-10-07 新闻稿；加州 §22603(a)(1)(c)；纽约 §1702 与州长 2025-05-09 新闻稿；公司 10-27 页面第 2 条与一致率；报道第一段与 "hundreds of thousands" 两句。撤回：「第三州」「第三方检验」「外部审计」三条已发生的升级条件；共识腿两处指控（报道明说 translates to；「数十万人」主体挂错，台账照抄）；「三小时相同即扩散」降为线索，并删去以此定信号日的推理；「只是分母不同」；「不能用来看趋势」；「唯一的量化」收窄；单位改为转介通知次数；起点改为纽约 2025-05-09 签署；研究复查日与法定期限分开。共识腿 成立到转述层 → 不成立。复核核到、我未自开：纽约 2025 年第 58 章章号。
- 12-24 · Claude · 终审（Kimi 二轮复核，改后发布，5 处必改 + 3 条建议全采纳）。改：补入第四个州华盛顿（RCW 19.440.050 的检测、转介与公开上一年转介通知次数，19.440.040(2)(b) 的未成年人「每小时」提醒，2026 年第 168 章），标题与 one_line 改为「至少四个州」并写明不是全国完整计数；补加州第 677 章生效日 2026-01-01（加州司法机关 2025 立法摘要第 53 页）；纽约改为《一般商业法》（Chapter 20）新增第 47 编（Article 47），引 A3008C 物理第 59 页原文；三小时一节加写 SB 1119 的 SEC.1 已删改 §22602 原 (c) 款，因此比较的是 SB 243 的 2025 年原条文，并写明两侧都打不开定稿（calmatters 与 leginfo 对复核都是 403，我这一侧的网络也禁 leginfo）；共识腿那句改为「报道页未挂出处，但发布方同日致 OSTP 函物理第 3 页写 "from over 400 million to over 800 million"，同测量周未证实」，结论仍是不成立。建议改：补 Common Sense 新闻稿的另外半边（部分保护生效、老账户能触发家长通知、五项红线中三项低于 95% 门槛）与其资助披露（含 OpenAI Foundation）；俄勒冈未成年人门槛改为「知道或有理由认为」；俄勒冈首次报告期限保留推断并写明字面歧义。本轮新增的页码与逐字句均为复核核到、我未自开；SB 1119 定稿、华盛顿 HB 2225 历史页、TechCrunch 原页仍待可打开时复核。
