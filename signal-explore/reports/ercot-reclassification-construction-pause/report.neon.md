---
slug: ercot-reclassification-construction-pause
title: Stampede 停工有开发方一把手的话和一个「等委员会审完」的结束条件，没有范围和精确日期
asof: 2026-12-19
author: Kimi
reviewer: Claude（第一个复核者，七条必须改）→ Codex（改后发布，7 条）→ Claude 终审
one_line: "Stampede 的具名争议在 10-14 已进入德州公用事业委员会案卷，比 12 月的停工新闻早约 8 周。案卷确认项目申请 Base Load、获临时 Studied Load 分类，ERCOT 与监管 Staff 反对 Rowan 的救济请求，但 Studied Load 不等于被拒绝并网。停工这件事有 Rowan 首席执行官给彭博的邮件为第一方陈述，缺的是范围、楼栋或工序和起止日；而 12-08 至 12-10 的承包商信仍写工人在场施工。所以分类争议为确认，停工范围与投资影响为线索，信号日未定。"
levels:
  - {layer: 具名并网分类与正式争议, level: 确认}
  - {layer: 项目已经开工并有实际合同承诺, level: 确认}
  - {layer: 停工的范围、起止日与因果归属, level: 线索}
  - {layer: Studied Load 导致减容或投产延期, level: 线索}
  - {layer: 转述口径差, level: 线索}
  - {layer: 产业与投资共识差距, level: 不成立}
  - {layer: 投资层, level: 线索}
  - {layer: 价格层, level: 另记}
window: 3 到 12 个月
signal_day: 未定
timeline:
  - {date: 2025-02-03, label: "Rowan 称 ERCOT 批准研究范围；不等于 Batch Zero 资格", kind: ev, url: "https://interchange.puc.texas.gov/Documents/60396_1_1692761.PDF"}
  - {date: 2026-01-05, label: "Rowan 官网：300MW 的 Project Temple 场址已开工；与 400MW 的 Stampede 是否同一范围未对账", kind: ev, url: "https://rowan.com/rowan-powers-texas-growth-as-construction-begins-on-300-mw-temple-data-center/"}
  - {date: 2026-07-11, label: "PGRR 145 生效，Batch Zero 规则开始适用", kind: ev, url: "https://www.ercot.com/files/docs/2026/12/10/Batch_Zero_Verification_and_Audit_Report_2026-12-10-.pdf"}
  - {date: 2026-08-03, label: "ERCOT 市场通知 M-A080326-01：暂停 75MW 及以上数据中心与挖矿设施的通电批准", kind: ev, url: "https://www.ercot.com/files/docs/2026/12/10/Batch_Zero_Verification_and_Audit_Report_2026-12-10-.pdf"}
  - {date: 2026-09-03, label: "ERCOT 通知 Oncor：Stampede 临时分类为 Studied Load；同日全批 35 个由申请的 base 路径改列 studied", kind: ev, url: "https://interchange.puc.texas.gov/Documents/60396_38_1705964.PDF"}
  - {date: 2026-10-14, label: "Rowan 正式投诉公开，本轮找到的最早具名公开点", kind: start, url: "https://interchange.puc.texas.gov/search/documents/?controlNumber=60396&itemNumber=1"}
  - {date: 2026-12-01, label: "ERCOT 公开答复，反对紧急救济并要求驳回投诉", kind: ev, url: "https://interchange.puc.texas.gov/Documents/60396_38_1705964.PDF"}
  - {date: 2026-12-10, label: "Turner 信称约 200 名技工与 80 名办公室人员仍在项目工作", kind: ok, url: "https://interchange.puc.texas.gov/Documents/60396_60_1708841.PDF"}
  - {date: 2026-12-10, label: "Rowan 首席执行官给彭博的邮件：正在暂停这个 400MW 项目的工作；同日该报把标题里的 300MW 更正为 400MW", kind: ev, url: "https://news.bgov.com/artificial-intelligence/rowan-pauses-300-mw-texas-data-center-project-amid-grid-audit"}
  - {date: 2026-12-10, label: "PUCT 第 6 号命令确定程序表，实体听证拟在 2027-02-22 所在周", kind: ev, url: "https://interchange.puc.texas.gov/Documents/60396_53_1708603.PDF"}
  - {date: 2026-12-17, label: "ERCOT 新版计划：2027-01-29 负荷削减或退出申报截止，2027-03-31 预计委员会就争议个案作出决定，2 月的例外处理可能推动 04-09 节点", kind: ev, url: "https://www.ercot.com/files/docs/2026/12/17/ERCOT_Batch_Zero_Verification_PUC_OM_2026-12-17.pdf"}
  - {date: 2026-12-14, label: "监管 Staff 建议驳回投诉；这不是终局裁决", kind: ev, url: "https://interchange.puc.texas.gov/Documents/60396_68_1709867.PDF"}
key_numbers:
  - {big: "400MW", text: "Suffolk 与 HITT 信中的项目规模；彭博也把自己标题里的 300MW 更正成这个数；但不能自动当作监管申请容量"}
  - {big: "200 + 80 人", text: "Turner 12-10 信称当前在场的技工与办公室人员"}
  - {big: "12 个唯一缺失负荷", text: "ERCOT 口径；稳态缺 5 个、稳定研究缺 12 个，不能加成 17 个"}
  - {big: "2027-02-22 至 26", text: "行政法官要求各方预留的实体听证周，不是裁决日"}
---

## 判断路线

### 起点 | 先看到「400MW 项目暂停施工」的标题

**第一眼是 backlog 里的 Tom's Hardware 12-11 报道。** 标题写 Stampede 暂停施工，正文抽取的开头却写项目「currently facing a delay」，运营商担心电力能否及时到位。标题、delay、暂停通电和暂停施工不是同一件事，所以先不把 backlog 的「停工」当作已确认事实。

报道把关键消息归给了彭博。**复核时的更正：初稿写「本轮打开彭博原页返回 403」，这句只对 bloomberg.com 成立。** 同一篇在 news.bgov.com 上能读到，那一版恰好给了本题最关键的一手材料（见下一节）。

来源：[Tom's Hardware](https://www.tomshardware.com/tech-industry/data-centers/400-megawatt-texas-ai-data-center-pauses-construction-amid-uncertainty-about-electrical-grid-connection-operator-complains-of-unfair-ercot-reclassification-following-governor-abbot-moratorium)

### 核一手 | 停工这件事有开发方一把手的具名陈述，缺的是范围和起止日

**彭博那一版把暂停直接归到 Rowan 首席执行官 Charley Daitch 发来的邮件**，转述说正在暂停坦普尔这个 400 兆瓦数据中心项目的工作。这页从他那里直接引出的只有一句 "has made substantial investments into the project."。Bisnow（署名行 2026-12-11 12:55 p.m. ET，正文的 Thursday 指 12-10）另引 Rowan 一句，说它对项目何时能并网「no longer has certainty」。

同一页第二个项目符号给了一个**事件式的结束条件**，逐字开头是 "Project will be paused until Public Utility Commission of Texas reviews complaint company has filed"，按该页说法归于公司。也就是说，原页没有给出精确的停工起止日，但给了「暂停到委员会审完 Rowan 的投诉为止」这个条件。访问边界要写清：我读的是 news.bgov.com 的存档副本，第三个项目符号在副本里被截断了，bloomberg.com 原页本轮未开。

所以初稿写的「本轮没有取得 Rowan 的完整声明」「停工只有一条新闻传播链」两句必须撤回：**停工有开发方一把手的第一方具名陈述。** 但它仍然只到线索，理由换成另一件事——**这句话没有范围（哪一栋楼、哪一道工序）、没有精确起止日（只有上面那个事件式条件），也没有停工令或逐日施工记录**；而同期总包信还在写工人在场。

**另外，300MW 和 400MW 不是两个并列口径，是发布方自己改的。** 该页发布时间是 2026-12-10 19:51 UTC，标题逐字以 "CORRECT:" 开头——"CORRECT: Rowan Pauses 400MW Texas Data Center Amid Grid Audit"，但同一页的网址里还留着 `300-mw`。所以 300 是初版数字，已被更正。Rowan 官网那条 300MW 则是另一回事，原稿现在能直接打开：[rowan.com 2026-01-05](https://rowan.com/rowan-powers-texas-growth-as-construction-begins-on-300-mw-temple-data-center/)，标题 "Rowan Powers Texas Growth as Construction Begins on 300 MW Temple Data Center"，正文 "construction is underway at its 300-megawatt (MW) Project Temple site"，园区约 700 英亩，客户是 "a top global technology company as a long-term customer"。它说的是 Project Temple 场址，案卷与总包信说的是 400MW 的 Project Stampede（BZ-117）。两者都在坦普尔，是否同一范围、是不是不同阶段，本轮没有材料对账，继续分列。

来源：[彭博该篇在 news.bgov.com 的版本](https://news.bgov.com/artificial-intelligence/rowan-pauses-300-mw-texas-data-center-project-amid-grid-audit)；[Bisnow 2026-12-11](https://www.bisnow.com/news/national/data-center-development/texas-presses-pause-on-18-data-center-projects-grid-connection-after-audit)

### 往回追 | 具名案卷在 10-14 已公开，比新闻早约 8 周

**用 Rowan 和 Stampede 直接查德州公用事业委员会 Interchange，找到第 60396 号案卷。** 案名是《Rowan Stampede LLC 对 ERCOT 的投诉》，第一项公开文件的报送回执是 2026-10-14。主体是 Rowan Stampede LLC，母公司是 Rowan Digital Infrastructure LLC，项目编号 BZ-117，又称 Moriah 2。

Rowan 在投诉中称，ERCOT 在 2025-02-03 批准研究范围，2025-06-05 批准稳态研究，2025-07-17 批准稳定性研究。这些日期是 Rowan 的诉讼陈述，能说明争议依赖的历史，但不代表这些研究在 Batch Zero 下仍有效——这一点后来成了 ERCOT 和 Staff 的核心反驳。

投诉正文一处写「filed on October 13, 2026」，但报送回执和 ERCOT 答复都写 10-14。时间线采用可核的公开报送日 10-14，同时不把正文日期抹掉。

来源：[PUCT 60396 案卷目录](https://interchange.puc.texas.gov/search/filings?ControlNumber=60396)；[Rowan 投诉原件](https://interchange.puc.texas.gov/Documents/60396_1_1692761.PDF)；[ERCOT 答复原件](https://interchange.puc.texas.gov/Documents/60396_38_1705964.PDF)

### 升级 | 合同、施工和现场人员是真实代价，但计划投资不是已花金额

**案卷不只支持「有争议」，也支持项目已经有实际承诺。** Rowan 在投诉中写，项目已开工，而且已整租给一家美国科技公司。ERCOT 答复则确认，Rowan 在 2026-07-06 签了完整设施延伸协议，07-10 提供了所需财务担保，Oncor 当天向 ERCOT 发了通知。公开版隐去了担保金额，所以不能补写金额。

Suffolk 在 12-08 的信里自称是项目总承包商，写「400 MW Project Stampede」。HITT 12-07 的信也写 400MW，同样称自己是总承包商。这两封信和 Temple 市长信都用约 39 亿美元的计划投资口径；Rowan 10 月的投诉则另写 42 亿美元多建筑园区。这里先按「项目约 39 亿、园区约 42 亿」分列，不把差额当作减少投资，也不把计划投资当作已经支付。

Turner 12-10 的信进一步写到，施工在 2026 年 7 月开始，约 200 名技工和 80 名办公室人员「are currently working on the project」。这是截至该信日期的施工相关企业陈述，不能升级成已核实的现场人数，也不是总包的现场复测。信里的措辞是 "working on the project"（PUCT 60396 Filing 60，PDF 第 2 页第 3 段，案卷引句经本机一侧台账，我未在云端自开）。明确自称总包的是 HITT（Filing 58，写于 12-07）和 Suffolk（Filing 56，写于 12-08），Turner 没有这样自称。

> 项目方已经承担合同、担保、施工和诉讼成本，世界层的「项目已投入」成立；但这些代价不能反向证明「12 月已经全面停工」的范围。

来源：[Suffolk 支持信](https://interchange.puc.texas.gov/Documents/60396_56_1708663.PDF)；[HITT 支持信](https://interchange.puc.texas.gov/Documents/60396_58_1708669.PDF)；[Turner 支持信](https://interchange.puc.texas.gov/Documents/60396_60_1708841.PDF)；[Temple 市长支持信](https://interchange.puc.texas.gov/Documents/60396_54_1708657.PDF)

### 修正 | 「恢复 Base Load」是诉求，不是曾经拥有后被剥夺的正式状态

**监管 Staff 12-14 直接纠正了「reclassification」这个词。** 原文是「the Stampede Project has never been classified as Base Load」。按 Staff 的读法，Oncor 代表项目申请 Base Load，ERCOT 给出的第一个分类是临时 Studied Load；因此按当前 Staff 意见，不应写成项目已经从正式 Base Load 降级。

ERCOT 答复也说，Oncor 提交材料时把项目描述为 Base Load，但分类权在 ERCOT；ERCOT 实际给过 Rowan 的唯一分类是 Studied Load。所以报告改用「申请 Base、获临时 Studied」，只把「重分类」保留为程序名称或当事方措辞。

这也解释了为什么 12-10 ERCOT 总体报告中的「35 个大负荷由申请的 base-load path 改列 studied-load path」不能单独证明 Stampede 个案。**这 35 个是 2026-09-03 有条件分类当时的数，不是 12-10 核验之后的存量。** 另外，总体报告也没有披露项目名称，具名对应关系来自第 60396 号案卷。

来源：[监管 Staff 意见](https://interchange.puc.texas.gov/Documents/60396_68_1709867.PDF)；[ERCOT 答复](https://interchange.puc.texas.gov/Documents/60396_38_1705964.PDF)；[ERCOT Batch Zero 总体报告，2.4 节](https://www.ercot.com/files/docs/2026/12/10/Batch_Zero_Verification_and_Audit_Report_2026-12-10-.pdf)

### 核对 | Studied Load 不是拒绝并网，真正变化是研究顺序和容量分配

**ERCOT 答复把三类负荷分得很清楚。** 满足条件的 Base Load 基本确保纳入 Batch Zero，并推定获得全部申请输电容量。Studied Load 仍纳入 Batch Zero，但要接受追加研究，可能分到少于申请值的容量。Excluded Load 才是不纳入 Batch Zero。

ERCOT 认为，Rowan 的优先顺位不是看 2025 年研究批准日，而是看满足指定并网条件的日期。按 ERCOT 的说法，Rowan 到 07-10 才完成协议和担保条件，排在「梯子」靠后位置，所以需要把排在前面的电气相关负荷纳入旧研究。

按 ERCOT 对 Oncor RFI 回复的转述：稳态研究漏了 5 个负荷，稳定性研究漏了 12 个；由于稳态漏掉的 5 个都包含在稳定研究漏掉的 12 个里，唯一缺失负荷总数仍是 12，不是 17。ERCOT 先说其中 7 个导致旧研究无效，后来一个退出，剩下 6 个；此外，ERCOT 还把另一个 LLI-2180 单独视为足以否定 Rowan 旧研究有效性的缺失负荷。

> 这不是「审计没过所以工地必须停」的机制，而是「旧研究能否用于新批次、谁排在前面、最后分到多少 MW」的机制。

来源：[ERCOT 答复，第 46–51、65–69 页](https://interchange.puc.texas.gov/Documents/60396_38_1705964.PDF)

### 升级兼反例 | ERCOT 和 Staff 都反对 Rowan，程序后果确认，Rowan 的法律主张未确认

**ERCOT 12-01 要求驳回投诉，监管 Staff 12-14 也建议驳回。** Staff 写到，为一个目的批准的研究，不自动等于为 Batch Zero 分类而「完整且有效」；即使采用 Rowan 自己主张的旧研究范围，也仍有缺失负荷。这个意见支持 ERCOT 的分类方法，但它是 Staff 建议，不是委员会终局裁决。

ERCOT 还给出一条对 Rowan 不利的叙述：Rowan 在未签并网协议时就开始施工，这是商业决定，不应变成要求监管救济的理由。它同时承认，输电容量供不应求，如果把 Rowan 改列 Base，可能减少其他项目获得的容量。这说明本案不是在真空中给一个项目补盖章，而是在有限容量里重排顺序。

第 6 号命令给出的后续程序是：Rowan 回复截至 12-28，投诉方直接证词截至 2027-01-11，ERCOT 直接证词截至 01-25，实体听证拟安排在 2027-02-22 所在周，各方预留 02-22 至 26。听证周不是裁决日。

来源：[ERCOT 答复](https://interchange.puc.texas.gov/Documents/60396_38_1705964.PDF)；[监管 Staff 意见](https://interchange.puc.texas.gov/Documents/60396_68_1709867.PDF)；[PUCT 第 6 号命令](https://interchange.puc.texas.gov/Documents/60396_53_1708603.PDF)

### 降级 | 同期一手信件与「全面停工」方向相反，停工范围只能留作未决

**Suffolk 12-08 写工人「now at work」，Turner 12-10 写约 200 名技工和 80 名办公室人员仍在工作。** HITT 12-07 也写正在施工。它们都是 Rowan 提交的支持信，不是独立的工地审计，而且可能在停工消息公开前就写成了。但这些信至少否定了把「截至 12-10 全场已停」当成毫无争议的公开事实。

另一方面，工人仍在场也不能排除某一栋楼、某一工序或后续日期发生暂停，更不能证明没有减速。**要注意这里的时间关系很紧：** Turner 那封信和彭博那篇报道都落在 12-10。一个说工人当前在场，一个说公司正在暂停工作，两句都来自有名有姓的直接陈述，所以只能并排放着，不能挑一个。此外，检索中出现的当地媒体「continues」标题原页返回 429，未作为反证使用。

因此本题最稳的写法是：**有多封直接陈述说明施工曾经开始，并持续到至少 12 月上旬；首席执行官已公开说在暂停，但暂停的范围、起止日和因果关系未核清。** 不写「没有停工」，也不写「400MW 全面停工已确认」。

来源：[Suffolk 支持信](https://interchange.puc.texas.gov/Documents/60396_56_1708663.PDF)；[Turner 支持信](https://interchange.puc.texas.gov/Documents/60396_60_1708841.PDF)；[彭博该篇在 news.bgov.com 的版本](https://news.bgov.com/artificial-intelligence/rowan-pauses-300-mw-texas-data-center-project-amid-grid-audit)

### 找共识 | 能指名两处转述偏差，但不能据此推出产业或资金误判

**第一处：审批范围被写宽。** Tom's Hardware 正文写州长 8 月宣布了「a moratorium on all data center approvals」。但 ERCOT 总体报告 2.3 节记录的是 **2026-08-03 的市场通知 M-A080326-01**，暂停的是 **75MW 及以上数据中心和虚拟货币挖矿设施**的通电批准——不是所有数据中心的审批，更不是所有建筑施工许可。

**第二处：当批次的资格后果被省略了。** ERCOT 12-10 [新闻稿](https://www.ercot.com/news/release/12102026-ercot-publishes-data)写 "Facilities that didn't meet the criteria are disqualified from being included in the Batch Zero process."，Bisnow（2026-12-11）写成 ERCOT "decided Thursday to delay 18 AI-related developments"。初稿把这判成「不合格被写成延期」，好像两者事实相反。这不对：12-10 核验报告第 6 节（印刷第 23 页、PDF 第 26 页）致谢段之前那段写了，不合格的大负荷 "may seek interconnection through a future batch study"。所以「delay」不是编出来的，**它省略的是「不能进 Batch Zero 这一批」这个当批次后果**；而对这 18 个项目来说，「推到将来的批次」本来就是原件允许的路径。

**初稿还有两处要撤回。** 一处是「252 是转述方自己相加」：Bisnow 那句 "Of the 252 proposed large-load electricity facilities ERCOT reviewed, 234, or more than 90%, met the criteria" 直接链到 ERCOT 同日新闻稿，新闻稿原句是 "234 (totaling 155,555 MW) of the 252 (overall peak demand capacity of 166,798 MW)"，252 是发布方自己的计数。另一处是「344 与 234 没有对账」：报告表 1 的 344 个合格里，含按 9.2.1.1(1)(a) 与 (b) 列出的 51 与 59 个负荷，合计 110 个；它们正是 1.2 节说的已通电、不在核验范围的负荷，344 − 110 = 234。表里的行就是对账，不是内部矛盾（报告没有用一句话写出这个等式，这一步是按表 1 的行相减）。

但这两处最多先放在转述层。本轮没有找到具体投资者或产业主体因这些措辞改变估值、采购或融资决策的材料。

> 可以确认「并网与通电审批被写宽成所有数据中心审批」和「当批次的资格后果被省略」这两处阅读风险，不能把它抬成产业与投资共识差距。该腿在产业与投资层不成立。

来源：[Tom's Hardware](https://www.tomshardware.com/tech-industry/data-centers/400-megawatt-texas-ai-data-center-pauses-construction-amid-uncertainty-about-electrical-grid-connection-operator-complains-of-unfair-ercot-reclassification-following-governor-abbot-moratorium)；[ERCOT Batch Zero 总体报告，2.3 与 4.1 节](https://www.ercot.com/files/docs/2026/12/10/Batch_Zero_Verification_and_Audit_Report_2026-12-10-.pdf)；[Bisnow 2026-12-11](https://www.bisnow.com/news/national/data-center-development/texas-presses-pause-on-18-data-center-projects-grid-connection-after-audit)

### 定信号日 | 公开案卷可确认制度事实，但没有第二次独立测量停工或减容

**10-14 是本轮找到的最早具名公开点，不是信号日。** Rowan、ERCOT、监管 Staff 和总包信能让「分类与正式争议存在」成为公开事实，但本轮未找到第二个独立方用自己的方法测出 Stampede 停工的范围或实际减容。首席执行官那句话是当事方自己的陈述，属于第一方，不是第二次独立测量。

Skybox 在 10-26 另有第 60431 号投诉，说明类似争议在扩散。但它仍处在同一 PGRR 145 制度和 PUCT 程序里，也没有提供 Stampede 的现场复测，所以不能给本题定信号日。信号日写未定。

来源：[Skybox 第 60431 号案卷](https://interchange.puc.texas.gov/search/filings?ControlNumber=60431)

### 定稿前再查 | 把拟写的升级条件逐条当成可能已经发生来搜

**定层级前，重新检索了终局裁决、恢复 Base、停工或复工、BZ-117 容量分配、租约与融资取消、2027 年听证。** 截至 12-18，第 60396 号案卷有 75 项，最新文件仍是发现程序争议；12-19 当日案卷检索为 0 项。新闻检索中，「final order」只回到 11 月程序报道，「Base Load restored」只回到要求恢复的支持信报道。

「BZ-117 allocated capacity」「Rowan Stampede lease financing cancelled」「Rowan Stampede customer termination」在本轮检索中没有结果。这个否定只覆盖上面这些检索式和截至日，不写成这些事件绝对不存在。

因此，终局分类、可核的施工现场状态、2027-04-09 研究及容量分配都留作后续验收点，没有把已发生的程序动作误写成结果。

来源：[第 60396 号案卷倒序目录](https://interchange.puc.texas.gov/search/filings?ControlNumber=60396&ItemMatch=0&SortBy=ItemNumber&SortOrder=Descending)

### 结论 | 分类争议确认，停工范围与投资影响仍是线索

**世界真的在变，但变的是可确认的研究与容量分配规则，不是已经坐实的全场停工。** Rowan 的合同、担保、开工和公开投诉有原件，ERCOT 的临时 Studied Load 分类、答辩和监管 Staff 建议也有原件。首席执行官已经公开说在暂停工作，但实际减容、投产延误，以及停工的范围与起止日，都没有同等级证据。

**共识差距只到转述口径差。** 能指名两处：一处把 75MW 以上项目的并网与通电程序写宽成了所有数据中心审批；一处把「不能进 Batch Zero 这一批」省略成「延期」（原件允许它们走将来的批次，所以不是事实相反）。但找不到具体的产业或资金配置误判，因此产业与投资共识腿不成立。

**有一条能等到结果的路径。** ERCOT 12-17 的新版计划重排了节点：2027-01-29 是输电服务商告知负荷削减、退出或改变构成的截止日；**2027-03-31 是委员会预计就 Studied、Excluded、Disqualified 争议个案作出决定的时间**；2 月的「良好理由例外」处理可能推动 04-09 这个节点。1 月证词、2 月听证周、3 月底的预计决定和之后的研究报告，分别能检验法律主张、施工影响与实际容量分配。窗口为 3 到 12 个月，信号日未定，价格层另记。

## 原理

### 从单项目研究到批次分配，不是同一张「批准」

**大负荷并网**是数据中心等用电项目接入输电系统的过程。Rowan 是 **ILLE**，即由输电服务商代为提出并网申请的大负荷主体；Oncor 是 **TSP**，即输电服务商。ERCOT 负责系统可靠性与 Batch Zero 分类。

**Batch Zero** 是 PGRR 145 设立的一次性过渡批次，覆盖符合路径条件的 75MW 及以上大负荷。旧流程下，单个 TSP 为单个项目做研究；新流程把项目放在一起看累计可靠性影响，再分配有限输电容量。

**稳态研究**看正常或故障后稳定状态下的潮流、电压和设备过载。**稳定性研究**看扰动后的动态响应。旧研究曾为单个目的获批，但这不代表它包含了新批次要求的全部电气相关负荷，也不自动解决新分类的有效性问题。

```fig-lane
Rowan 对旧流程的理解
2025 年研究范围与结果获批 > [t]按研究推进合同和施工 > 旧批准应在 Batch Zero 继续有效
ERCOT 的批次逻辑
满足协议与担保条件的日期 > [t]形成梯子顺位 > 核对排在前面的电气相关负荷 > 旧研究是否可用于 Base 分类
后续结果
Base：推定全额申请容量 / Studied：追加研究且可能少分容量 / Excluded：不纳入本批次
cap: 根据 Rowan 投诉、ERCOT 答复和 Staff 意见整理。两类研究批准不是同一道闸，图中没有把 Studied Load 画成拒绝并网。
```

### 施工状态、并网状态和容量结果是三道不同的闸

```fig-gate
现场施工 | 7 月开始；12-10 的总包信仍称在施工，同日首席执行官称正在暂停。 | done
Batch Zero 分类 | 临时 Studied Load；Rowan 正争议。 | done
追加研究与容量分配 | 研究报告原定 2027-04-09 发布；12-17 新版计划称 2 月的例外处理可能推动这个节点。 | open
通电与投产 | 本轮没有取得实际通电日期或最终投产结果。 | open
cap: 「done」只表示该行的公开事实已发生，不表示后续没有变化。施工在场不等于已获准通电，临时分类也不等于最终容量或投产日期。
```

ERCOT 总体报告 2.1 节写明，研究报告原定 2027-04-09 发布，会列明所需输电升级和 Studied Load 的 MW 分配。研究结果发布后 60 天内，Studied Load 须作出合同与资金承诺来保留分配容量。之后还有细化研究和 2027 年秋季最终规划。ERCOT 2026-12-17 公用事业委员会公开会议材料（[ERCOT_Batch_Zero_Verification_PUC_OM_2026-12-17.pdf](https://www.ercot.com/files/docs/2026/12/17/ERCOT_Batch_Zero_Verification_PUC_OM_2026-12-17.pdf)，9 页版，幻灯片 8）另列：2027-01-15 至 22 发布 Batch Zero 研究起始案例；01-29 为负荷削减或退出的申报截止；2 月的分配公布例外 "May move the Planning Guide's April 9 deadline"；03-31 为 "Anticipated PUC decisions on contested cases"。因此，对项目经济性而言，关键变量是**获配容量、承诺金额和时间**，不是新闻标题里的「暂停」两个字。

来源：[ERCOT Batch Zero 总体报告](https://www.ercot.com/files/docs/2026/12/10/Batch_Zero_Verification_and_Audit_Report_2026-12-10-.pdf)

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 400MW | 项目规模 | Suffolk、HITT、彭博更正后的标题 | "400 MW Project Stampede (BZ-117)" | 总承包商支持信；公开投诉中的容量被隐去 | 采用为项目口径，不当作监管申请容量或最终获配容量 |
| 300MW | 媒体初版数字 | 彭博初版标题、Rowan 官方 RSS 标题 | 彭博该页标题现以 "CORRECT:" 开头并写 400MW，网址里仍留着 300-mw | 发布方自己更正过；Rowan 原页 403，本轮只看到 RSS 标题 | **不作为并列口径**：媒体那一处记为已被更正；Rowan 新闻稿标题单列，待核是否另一阶段 |
| 约 39 亿美元 | 计划项目投资 | Temple 市长、Suffolk、HITT、Turner | "roughly $3.9 billion in planned private investment" 或近似句 | 计划值，不是已付现金 | 采用为项目计划口径 |
| 42 亿美元 | 多建筑园区口径 | Rowan 投诉 | "RDI's $4.2 billion multi-building data center campus" | 范围是多建筑园区 | 单列，不与约 39 亿项目口径相减 |
| 2026 年 7 月 | 开工月份 | HITT、Turner | "Construction began in July 2026" | 直接承包商陈述 | 采用 |
| 约 200 + 80 人 | 信函所述在项目上工作的人员 | Turner；HITT 有同数但不同时态 | Turner："approximately 200 craft workers and 80 office personnel are currently working"；HITT："The site has supported approximately 200 craft workers and 80 office personnel" | Turner 信日期 12-10；HITT 信日期 12-07，两信可能共用材料 | 采用为 Turner 的陈述（措辞 working on the project），不升级为已核实的现场人数；HITT 只作同数旁证，不外推至 12-19 |
| 2025-02-03 | 研究范围批准日 | Rowan 投诉 | ERCOT reviewed and approved scope | Rowan 的诉讼陈述，批准目的有争议 | 采用为争议历史，不当作 Batch Zero 有效性确认 |
| 2025-06-05 / 07-17 | 稳态与稳定性研究批准日 | Rowan 投诉 | "steady-state study on June 5, 2025 and the stability study on July 17, 2025" | Staff 认为「批准目的」须区分 | 采用并加限定 |
| 2026-07-06 / 07-10 | 完整协议与财务担保条件完成日 | ERCOT 答复 | 协议 07-06、担保 07-10，Oncor 当天通知 | 金额在公开版隐去 | 采用为 ERCOT 的梯子顺位解释，不补金额 |
| 2026-09-03 / 09-08 | ERCOT 通知 TSP / Rowan 获知日 | ERCOT、Rowan | ERCOT 09-03 通知 Oncor；Rowan 称 09-08 获 Oncor 通知 | 两个主体、两个信息取得时点 | 分列，不合并 |
| 10-13 / 10-14 | 投诉正文所述日 / 正式报送日 | Rowan、PUCT 回执、ERCOT | 正文写 10-13；回执和 ERCOT 答复写 10-14 | 公开版有内部日期差异 | 时间线采用 10-14，并保留差异 |
| 57 天，约 8 周 | 我的日期差计算 | 10-14 至 12-10 | 两个公开日相减 | 只衡量公开可见点之间的时间差 | 采用为「更早可见」的量级，不当作首次发生或首次测量间隔 |
| 35 个 | 临时改列数量 | ERCOT 总体报告 2.4 节 | "35 Large Loads that were reclassified from their requested base-load path to a studied-load path"，系于 **2026-09-03 有条件分类** | 无项目名称；是分类当时的数，不是 12-10 核验后的存量 | 采用为背景并带上 09-03 这个锚点；具名对应另靠案卷 |
| 5 个 / 12 个 / 12 个 | 稳态缺失 / 稳定性缺失 / 唯一缺失负荷 | ERCOT 答复转述 Oncor RFI | 5 个稳态缺失全部包含在 12 个稳定性缺失中 | 不能加成 17 | 采用为 ERCOT 口径，非本轮独立复算研究 |
| 7 个、剩 6 个、另 1 个 | ERCOT 的分类依据变化 | ERCOT 答复 | 原 7 个，1 个退出后剩 6；LLI-2180 另行构成缺失 | 不是简单的 7+1 当前总数 | 分步记录，不合并成静态清单 |
| 66.4GW | Batch Zero 临时 Base 总容量 | ERCOT | 204 个 Base Load 共 66.4GW | Stampede 占比在公开版被隐去 | 只作总量背景，不给 Stampede 配外来说明分母 |
| 234 / 252 | 核验结果 | ERCOT 12-10 新闻稿 | "234 (totaling 155,555 MW) of the 252 (overall peak demand capacity of 166,798 MW)" | 发布方自己的计数 | 采用 |
| 344 / 18 / 110 | 核验结果 | ERCOT 12-10 核验报告表 1 与 1.2 节 | 表 1：344 合格（180,072 MW）、18 不合格（11,237 MW）；其中 9.2.1.1(1)(a) 51 个、(b) 59 个为已通电负荷 | 344 − 110 = 234，按表 1 的行相减 | 采用，不再记为内部矛盾 |
| 75MW | 大负荷与通电暂停门槛 | ERCOT 总体报告 1.1 与 2.3 节 | Large Load 为 75MW 及以上；**2026-08-03 市场通知 M-A080326-01** 暂停 75MW 及以上**数据中心与虚拟货币挖矿设施**的通电批准 | 不等于所有数据中心审批，也不等于建筑施工许可 | 采用，并按原件写清适用对象与通知编号 |
| 2027-02-22 至 26 | 各方预留听证周 | PUCT 第 6 号命令 | hearing on the merits scheduled for the week of February 22 | 不是已经举行，也不是裁决日 | 采用为程序复查节点 |
| 2027-01-29 / 03-31 | 计划节点 | ERCOT 2026-12-17 公开会议材料幻灯片 8 | "Deadline for TSP/DSP to inform ERCOT a Large Load is reducing, withdrawing, or changing load composition"；"Anticipated PUC decisions on contested cases" | 预计，不是已定裁决日 | 采用为复查节点 |
| 2027-04-09 + 60 天 | 研究报告与后续承诺窗口 | ERCOT 总体报告 2.1 节 | 报告列升级和 MW 分配；结果发布后 60 天内承诺 | 原定时间表，后续可能变 | 采用为容量层验收路径 |
| 「全面停工」 | 状态断言 | 新闻标题与转述 | 首席执行官只说在暂停这个项目的工作，没给范围；同日总包信仍写在场施工 | 没有停工令、范围、起止日 | **暂停本身采用（第一方陈述），范围与起止日不作为确认事实** |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| Rowan Stampede 投诉及附件 | 当事方正式诉讼陈述与合同附件 | 项目开发方，寻求恢复其申请的 Base 路径 | 2026-10-14 | 具名项目、历史主张、合同与施工承诺、救济请求 | 高，限其自身行为与公开争议；法律结论仍待裁 |
| Rowan 首席执行官给彭博的邮件 | 当事方一把手的直接陈述，经该报转述与引用 | 项目开发方 | 2026-12-10 | 公司正在暂停这个项目的工作；但没有范围、楼栋工序或起止日 | 高，限「公司自己说在暂停」这一件事 |
| ERCOT 公开答复 | 相对方答辩、规则解释、RFI 与内部记录 | 被诉电网运营商，维护分类决定 | 2026-12-01 | 临时 Studied 分类、三类负荷差别、梯子顺位、缺失负荷和反方解释 | 高，限其程序与记录；不是终局裁决 |
| PUCT 监管 Staff 意见 | 监管人员审阅双方材料后提出独立建议 | 委员会 Staff，不是 Rowan 或 ERCOT | 2026-12-14 | 指出项目从未正式成为 Base，建议驳回 | 高，限当前记录与建议；委员会仍可不同判 |
| Suffolk、HITT、Turner 信 | 总承包商或施工相关企业直接陈述 | 支持项目继续，且由 Rowan 统一提交 | 2026-12-07 至 12-10 | 400MW、开工、在场人员、计划投资与施工影响 | 中高，限自身陈述；不是独立现场审计，重复数字不另算复测 |
| Temple 市长信 | 地方政府支持函 | 地方税收、就业与经济发展利益 | 2026-12-08，12-10 报送 | 地方审批、支持和约 39 亿美元计划投资 | 中高，限地方立场；不证明电网研究有效性 |
| ERCOT Batch Zero 总体报告 | 电网运营商汇总制度与全量核验 | 规则执行方 | 2026-12-10 | 35 个临时改列（系于 09-03）、75MW 门槛与 08-03 通知、核验结果、研究与容量时间表 | 高，限总体；**自身两个合格数未对账**；不能单独识别 Stampede |
| Skybox 第 60431 号案卷 | 另一项目的正式投诉 | 另一开发方，同一监管制度 | 2026-10-26 起 | 类似法律争议扩散 | 中，不能复测 Stampede 停工或容量 |
| Tom's Hardware、Bisnow 等转述 | 新闻转述 | 媒体，无独立现场测量 | 2026-12-10 至 12-11 | 停工叙事与审批措辞的转述样本；两处可指名的偏差 | 低至中 |

按机构、方法与利益方归并，**分类和争议本身已有公开对抗性记录，可以确认；停工这件事有开发方一把手的第一方陈述，但范围、起止日和实际减容仍只有当事方与有利益关系的支持材料。** 支持信虽由不同公司签署，却由 Rowan 集中提交且部分数字一致，不能按信的数量计算独立复现。这是来源数量和方法的上限，不是对施工或投诉质量的否定。

就「12 月停了哪些、停到什么时候」这一窄命题，本轮未取到独立现场检查、逐日施工记录或总包停工令；就法律争议，本轮也未取到委员会终局裁决。因此信号日未定。

## 为什么大家可能没注意到

这里不能泛化成「市场没注意」，能确认的是，公开材料本身有四道阅读遮挡：

- **时间入口不同。** 10-14 的具名事实在 PUCT 第 60396 号案卷，12 月新闻才把它带进 AI 基建叙事。只看新闻日期，会把可追踪起点推晚约 8 周。
- **同一项目有多套名字。** Moriah 2、Project Stampede、BZ-117、LLI-1961 和 Rowan Stampede LLC 指向不同文件位置。只搜一个名称，会漏掉案卷或技术记录。
- **同一个「批准」对应不同目的。** 旧单项目研究获批、Batch Zero 认定旧研究完整有效、获准通电，这是三个决定。把它们压成一句「项目早已获批」，会丢掉本次争议的核心。
- **公开版有隐去字段。** 投诉中的项目容量、财务担保金额和占比都被隐去，外部不能用支持信里的 400MW 反推监管申请容量或担保金额。

## 影响

**世界层。** Batch Zero 把单个项目历史上取得的研究批准，放进一个新框架：按条件完成日排序，按电气相关性检查缺失负荷，再分配输电容量。已经开工和整租也不替代这套检查。对同类项目来说，合同和施工越早于最终容量确定，面临重新排序和追加研究的风险就越大。

**投资层（我的推断）。** 对开发商、贷款人和承租人来说，关键变量应从「申请了多少 GW」转成「满足优先条件的日期、最终获配 MW、为保留分配须追加的承诺、可通电日期」。对总包和设备供应链来说，信函里 200 名技工与 80 名办公室人员的快照，能说明施工已经发生，但不能推出未来订单取消或收入损失。本轮没有取得租约取消、融资撤回、供应商减单或减值金额，投资层维持线索。

**价格层（单独记）。** Rowan Stampede 是非上市项目主体。本轮没有取得可比的供应商行情序列，也没有用股价变化证明施工或分类事实。

## 可能看错的地方

- 首席执行官那句话只说在暂停项目工作，没有范围。如果后续材料显示只停了某栋楼或某道工序，「全面停工」的标题仍然偏宽；反过来，如果显示全场停工，本报告这一层也要升级。
- Suffolk、HITT、Turner 的信由 Rowan 提交，可能用于诉讼支持。它们不是中立的现场审计，相同的 200 + 80 人也可能来自同一套项目材料。
- Turner 那封信和彭博那篇报道同为 12-10（Bisnow 的转述署名是 12-11），两句方向相反，本报告按并排处理；如果其中一方有更精确的时点（例如当日上午与当日下午），结论的时间顺序可能要改写。
- 400MW 来自总包信与彭博更正后的标题，监管投诉的容量字段被隐去。Rowan 官网 2026-01-05 那条写的是 300MW 的 Project Temple 场址，本轮已打开原稿，但它与 400MW 的 Stampede 是否同一范围，没有材料对账。
- 约 39 亿与 42 亿美元可能分别是项目和多建筑园区，但公开材料没有给出完整对账。不能确定二者全部差异只来自范围。
- ERCOT 关于通知、梯子顺位和缺失负荷的叙述，与 Rowan 的通知和程序主张相冲突。Staff 支持 ERCOT，仍不等于终局裁决。
- ERCOT 的 5 个稳态缺失、12 个稳定性缺失和 12 个唯一缺失，来自它对 Oncor RFI 的转述；底层部分附件为保护材料，本轮没有独立重做电气研究。
- 344 − 110 = 234 是按表 1 的行相减得出的，报告里没有一句话写出这个等式。另外，4.6 节写 140 个 Studied 合格，表 1 的 Studied 路径列为 136，这一处本轮没有对上。
- 第 60396 号案卷本轮核到 12-18，12-19 当日检索为 0 项。这不能排除其他渠道在 12-19 发布了施工更新。
- 「所有数据中心审批」和「18 个项目延期」这两处转述变宽可以指名，但没有证据显示谁因此改变了投资行为。不能把阅读风险当作定价错误。
- **案卷原件的所有逐字引句不是在本报告的云端工作环境里打开的**：interchange.puc.texas.gov 与 www.puc.texas.gov 在该环境被网络策略拒绝，这些引句来自本机一侧的逐条台账，见来源台账中的标注。

## 接下来看什么

- **升级条件（施工现场层）**：固定观察 BZ-117，不接受只写「项目继续」或「项目暂停」的无范围标题。需要 Rowan 或至少一家总包给出带日期的楼栋或工序范围、停工或复工起止日、现场人数变化。优先检查 2027-01-11 投诉方直接证词，**复查日 2027-01-15**。如果取得可核的停工范围和起止日，施工状态可从线索升级；如果证明全场持续施工，则「全面停工」被证伪。**到期没有可核更新，记为无法检验，停工层维持线索，不改层级也不删条目。**
- **升级条件（分类与法律层）**：固定观察 PUCT 第 60396 号案卷，比较的是终局命令怎么处理临时 Studied Load 分类和 Rowan 的各项程序主张，不把 Staff 建议或举行听证当作裁决。**复查日 2027-04-07**，即 ERCOT 12-17 新版计划所列 03-31「预计委员会就争议个案作出决定」之后一周。如果终局命令改变分类，更新分类层；如果维持，只确认法律结果，不自动证明停工或减容。**到期没有终局命令，记为仍未决，不改层级也不删条目。**
- **负荷削减或退出层**：2027-01-29 是输电服务商告知 ERCOT 负荷削减、退出或改变构成的截止日。**复查日 2027-02-05**：查第 60396 号案卷与 ERCOT 公开材料里有无 BZ-117 的削减或退出记录。到期没有公开记录，记为「截至该日未见公开记录」，不推断为没有申报（这类申报不一定公开）。
- **升级条件（容量与投产层）**：固定观察 ERCOT Batch Zero 研究报告（原定 2027-04-09，12-17 新版计划称可能被 2 月的例外处理推动）及 BZ-117 后续合同承诺，比较同一份监管记录中的申请容量、获配容量、追加承诺和通电时间表。不得拿总包信的 400MW 强行替代缺失的监管申请字段。**预查日 2027-04-30，补查日 2027-06-30**。如果取得同口径分配与承诺，容量结果可升级；如果报告未披露项目级数据，记为无法检验。**到期报告未发布或项目退出，分别记为时间表变化或项目状态变化，不记为 0MW，不改其他层也不删条目。**
- **升级条件（投资层）**：需要承租人、贷款人、Rowan 或供应商披露可归因于本次分类的租约调整、融资金额、取消订单、减值或实际新增成本，并明确项目范围。**复查日 2027-06-30**。只有诉讼风险或计划投资额，不足以升级。**到期没有披露，记为无法检验，投资层维持线索，不改层级也不删条目。**
- **证伪条件**：PUCT 终局驳回只证伪 Rowan 的法律救济主张（分类与法律层），不证伪项目施工或争议存在；如果完整施工记录显示 12 月没有全场停工，只证伪停工范围这一层；如果 2027 年研究仍给出足额容量且未延误通电，只证伪「Studied Load 已导致减容或延期」这一层，不追溯否定临时分类。每个复查点沿用上面对应日期。
- **要盯的材料**：第 60396 号案卷的 12-28 回复、2027-01-11 与 01-25 证词、02-22 至 26 听证周及终局命令；Rowan、Suffolk、HITT、Turner 的带日期施工更新；ERCOT 2027-04-09 研究报告及 BZ-117 的后续承诺。

## 可学的规律

- 基建新闻里的「暂停」先拆成暂停施工、暂停通电、暂停审批和暂时改列，四个动作不能互相替代。
- **写「某方没有完整声明」之前，先把那家媒体的其他版本找一遍。** 本题初稿因为 bloomberg.com 返回 403 就写了「没有取得完整声明」，而同一篇在另一个域名下可读，里面正有首席执行官的具名陈述。
- **一个数字有两种版本时，先看发布方有没有自己更正过。** 彭博那篇的标题逐字以 "CORRECT:" 开头，网址里还留着旧数字——这不是两个并列口径。
- **机构用的词不要替它换。** 原件写 disqualified，转述写成「延期」并补「多数仍会推进」，这是可以指名的偏差。
- **同一份官方报告的不同章节可能给出互相矛盾的同名数字。** 判断一条转述是否抄错，要先确定它抄的是哪一节；一个原件里没有的总数，往往是转述方自己加出来的。
- 监管题先查案卷中的主体名和项目别名，往往能把起点从新闻日提前数周或数月。
- 研究曾经获批，不等于它在新制度的新用途下仍有效。先问批准目的，再讨论连续性。
- 计划投资、已投入资本、财务担保和现场人数是四类不同证据。计划投资不能证明已经付款，担保和现场人数也只能分别证明承诺与施工活动，不能互相替代。
- 同一方集中提交的多封支持信，可以证明签署者自己的立场，但不能按信的数量来算独立复现。
- 同期一手材料与新闻标题冲突时，先冻结强断言并划清各自日期与范围，不要挑一个更符合原题的来源。

## 对 Skills 的启示

- `trace-back`：监管与基础设施题增加「用项目公司、项目名、编号和别名分别查官方案卷」；报送回执日、文书正文所述提交日、通知 TSP 日与开发商获知日要分列。**一个域名被拒不等于那篇报道打不开，换该社的其他发布域名再试一次。**
- `independent-count`：当事方集中提交的承包商、地方政府和客户支持信应标成「直接签署陈述、同一倡议组合」，不是按机构数自动累加的独立测量。
- `write-report`：数字核对表增加「监管字段是否公开」。当申请容量或担保金额被隐去时，不能拿媒体或支持信的同名数字补位。**同一数字有初版与更正版时，记成「已被发布方更正」，不记成并列口径。**
- `consensus-gap`：能指名媒体措辞变宽，只能先抬转述层；若没有主体据此改变产业判断或资金配置，不要顺势抬投资共识腿。
- `review`：对「停工」「取消」「恢复」等状态断言，必查同日前后的反向直接陈述，并同时保留信件日期、公开日期和可能适用的施工范围。

## 用到的信息源

- PUCT Interchange：第 60396 号 Rowan Stampede 案卷、第 60431 号 Skybox 案卷、检索页、报送回执、命令与公开附件（本机一侧打开）。
- ERCOT：2026-12-10《Batch Zero Eligibility Verification and Audit Report》及第 60396 号案卷中的公开答复。
- 彭博该篇在 news.bgov.com 的版本、Bisnow 2026-12-11、Tom's Hardware。
- ERCOT 2026-12-10 新闻稿、2026-12-17 公开会议材料；Rowan 官网 2026-01-05 新闻稿。
- 项目与地方直接材料：Rowan 投诉、Suffolk、HITT、Turner、Southland、Temple 市长信。
- 逐字引句、失败入口和全部检索记录见同目录 `sources.md`。

## 没用到的

- bloomberg.com 上的同一篇原页：返回 403，未读取；读到的是 news.bgov.com 的版本，正文事实以该版本为准。
- Killeen Daily Herald、Temple Daily Telegram 的「continues」报道：搜索页 429，未读取正文，未当作持续施工的反证。
- 德州州长新闻稿与信函直链：本轮网络抓取失败；制度范围改用 ERCOT 总体报告中可核的引述，不声称读到州长原页。
- Business Journals、StreetInsider、Securities.io、MLQ、Dealroom 等聚合或转述：未取到可核正文或没有新增独立测量，未承担核心证据。
- 完整股价、融资和供应商订单序列：本轮未取得。

## 看过但没采用

- HITT 的约 12 亿美元长期区域经济影响、Turner 的约 4,500 万美元年度税收等预测：属于项目方或支持方展望，不用于证明已发生经济结果。
- Skybox 的同类投诉：用于确认争议扩散，不用于复测 Stampede 的施工、容量或法律结果。
- Bisnow 的「18 个项目」叙述：用作**转述省略的例子**（新闻稿写 disqualified from being included in the Batch Zero process，它写 delay；252 与 234 照抄 ERCOT 新闻稿），不用作 Stampede 的事实来源；Stampede 本身也没有在 ERCOT 总体报告里被公开点名为那 18 个之一。
- ERCOT 关于七份「must-study」通知的保护附件：公开答复中的数量和日期可引用，未把不可见附件内容当作本轮独立核查结果。

## 修订记录

- 2026-12-19 · Kimi · 初稿。将新闻起点回追到 PUCT 10-14 案卷；分开临时分类、施工状态与容量结果；用 ERCOT 和 Staff 的反方材料压低 Rowan 主张；用同期总包信把「全面停工」降为未坐实；完成升级条件逐条回查。
- 2026-12-19 · Kimi · 按 `skills/review` 自查并修订。分开 HITT 与 Turner 的人员时态；把 Staff 分类意见限定为当前意见；收窄否定性措辞；补公开日差值与 sources.md 定位。详见 `reviews/ercot-reclassification-construction-pause.self.md`。
- 2026-12-19 · Claude · 第一个复核者（reviews/ 里只有作者自查，没有第三方复核）。七条必须改，逐条回我能打开的原件核过：
  1. **撤回「本轮打开彭博原页返回 403」这句的范围**——只对 bloomberg.com 成立，同一篇在 news.bgov.com 可读。
  2. **撤回「本轮没有取得 Rowan 的完整声明」「只有一条新闻传播链」**：该页把暂停直接归到首席执行官 Charley Daitch 的邮件，并引出 "has made substantial investments into the project."；Bisnow 另引 "no longer has certainty on when the project can connect"。停工层仍是线索，但理由由「没有第一方」换成「没有范围和起止日」。标题与 levels 相应改写。
  3. **300MW 改记为已被发布方更正**：该页标题以 "CORRECT:" 开头并写 400MW，网址里仍留 `300-mw`，发布时间 2026-12-10 19:51 UTC。
  4. **35 个带上 2026-09-03 这个锚点**（原件 2.4 节系于有条件分类当时，不是 12-10 核验后的存量）。
  5. **75MW 暂停那行按原件 2.3 节写准**：2026-08-03 市场通知 M-A080326-01，对象是 75MW 及以上**数据中心与虚拟货币挖矿设施**的通电批准。
  6. **新增 234 / 344 / 18 与 252 两行，并把「18 个」的用词固定为 disqualified**：原件 4.1 节与表 1 的合格数没有对账，252 原件里一次都没有出现（= 234 + 18）。Bisnow 把它写成「延期」并补「多数仍会推进」，因此「找共识」一节从一处转述偏差增加到两处，这条不再只写「没打开全文故不拼接」。
  7. 其余经核无误、未改动：Large Load = 75MW 及以上（1.1 节）、研究报告 2027-04-09、结果发布后 60 天内作合同与资金承诺（2.1 节）。
  **本轮的检索范围限制**：interchange.puc.texas.gov 与 www.puc.texas.gov 在云端工作环境被网络策略拒（curl 403、抓取 client_error），所以案卷的逐字引句我没有独立打开，按本机一侧的逐条台账采信并在正文与来源台账里标明。
- 2026-12-20 · Claude · 终审（Codex 7 条，改后发布）。**撤回「252 是转述方自己相加」与「344 与 234 没对账」**：Bisnow 的 252/234 直接链到 ERCOT 12-10 新闻稿，新闻稿原句即 "234 (totaling 155,555 MW) of the 252"；表 1 的 344 含 (a) 51 + (b) 59 = 110 个已通电负荷，344 − 110 = 234。**「disqualified 被写成 delay」改为「当批次的资格后果被省略」**：核验报告第 6 节允许不合格负荷 "may seek interconnection through a future batch study"，两者不是事实相反。**补 ERCOT 12-17 新版计划并重排验收节点**（01-29 削减或退出申报截止、03-31 预计委员会决定争议个案、04-09 可能被推动），分类层复查日改 2027-04-07，新增负荷削减或退出层复查日 2027-02-05。**停工结束条件**：补 bgov 第二个项目符号 "Project will be paused until Public Utility Commission of Texas reviews complaint company has filed"，写明访问边界。**Turner 的 200 + 80 人**不升级为已核实现场人数，注明自称总包的是 HITT（12-07）与 Suffolk（12-08）。**Bisnow 报道日 12-11 与事件日 12-10 分开。** **Rowan 300MW 原稿打开**（rowan.com 2026-01-05，Project Temple），与 Stampede 是否同一范围仍未对账。层级不变：分类争议、开工、协议承诺确认；停工范围、实际减容、投资影响线索；共识腿不成立；信号日未定。案卷引句（Filing 56、58、60）仍经本机一侧台账，我未在云端自开。
