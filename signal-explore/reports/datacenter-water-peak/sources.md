# 来源台账 · datacenter-water-peak

## 本轮打开过原文

- 2026-05-07 签署存档，2026-07-01 生效 · https://laws.flrules.org/files/Ch_2026-065.pdf
  佛州 2026 年第 65 章（SB 484）。用来证明：许可程序里的硬约束。
  原文：s.373.262(4)(a)「an allocation of at least an average daily flow of 100,000 gallons of water per day」、节水计划「at a minimum」须「incorporates recycling cooling water before discharge or disposal」；s.373.262(4)(b)「may not approve a permit application made under this part by a largescale data center without a hearing」；s.373.262(3)「shall require the use of reclaimed water」；s.7 政府问责机构（OPPAGA）须委托一项独立的跨学科政策研究并「submit the study to the Governor, the President of the Senate, and the Speaker of the House of Representatives」，2027-07-01 前，内容涵盖经济与税收影响、土地与水等自然资源使用、能源使用与电价影响、公共健康与安全，并提出选址与缓解建议——**该节不要求任何峰值用水测量**；s.8 一般生效日 2026-07-01（第 1、4、8 节自成法之日起生效）。该法不要求公开任何用水数据。
  **本轮新核到并据此改正正文的两点**：第 3 节新设 **§366.043「Large load tariffs for public electric utilities」**，要求公用电力公司在大负荷电价与服务条款里确保大负荷客户承担其**全部服务成本**（并禁止特定外国实体接受服务）——**管的是电不是水**，初稿把它读成了水务扩容成本；§373.203(4) 里「大型数据中心」的 **50 兆瓦**门槛是**用电**口径，定义为最高的 15 分钟平均负荷。

- v1 2026-03-03 · https://arxiv.org/abs/2603.02705 ，正文取自 https://arxiv.org/pdf/2603.02705v1
  「Small Bottle, Big Pipe: Quantifying and Addressing the Impact of Data Centers on Public Water Systems」，Han（UC Riverside）/ Li（RIT）/ Wierman（Caltech）/ Ren（UC Riverside）。
  用来证明：峰值容量这套口径。原文「697–1,451 million gallons per day (MGD)」；乐观情形 227–604 MGD；「on the order of $10 billion」，高增长最高 580 亿；峰值系数区间「3 to 10」——**本轮按 §3.1.2 拆开**：实测比 The Dalles「exhibits a measured peaking factor of 2.21」、Prince William 服务区某报告「reaches 10 in 2024」；由月度数据推的下限 凤凰城冷却塔 1.46 × 监管指引的 1.5「最低调整系数」=「at least 2.19」、西得梅因带蒸发辅助干冷 4.30 × 1.5 =「at least 6.45」（含生活用水）；由申请量推的规划系数 威斯康星「implies a peaking factor exceeding 30」、Leesburg「approximately 8 or higher」、印第安纳「6.3 or higher」。§3.1.2 按冷却方式分节，并写明带蒸发辅助的系统「generally exhibit substantially higher peaking factors」。全国推算用的 4.5 出自 **§4.2.3**：「conservatively adopt an average peaking factor of 4.5」，理由「often provision water capacity with worst-case considerations and redundancy」，同节两条限定「an individual data center's actual peak daily water use can be lower than its total capacity requirement」与各地峰值日「may not align nationally on the same day」，另记蒸发冷却「can improve the annual water efficiency while simultaneously increasing the peaking factor」。另有「data centers often request more water than their actual demand to hedge against extreme heat events」。到 2030 年占公共供水取水量 0.6–1.1%、消耗性用水 4–7%；用水强度取自五家超大规模运营商与七家托管商 2024 年可持续发展报告，「Rather than relying on simulated WUE models」；每 MGD 1,000 万到 4,000 万美元，取自 17 个公共供水工程。
  自述限制：运营商「rarely disclose their peak water requirements」；「projection uncertainties inherently remain」；报告「varying levels of reporting quality」；估值「should not be interpreted as the actual financial obligations of data center operators」；只算范围一直接取水，不含电力与供应链，不含消防与生活用水；本地影响「disproportionately larger」。
  未读：正文最后约 2 万字符。

- 2026 年 7 月 · https://www2.itif.org/2026-data-centers-water.pdf
  Robin Gaster, ITIF。用来证明：全国没有实测，以及三套口径的定义。
  原文「There is no accurate national data on water consumption by data centers.」；耗水定义「lost to the local supply through evaporation or other industrial processes」；第 3 页「WATER CONSUMPTION」第 2 段：先列直接「directly consumed 17.4 billion gallons annually in 2023」（引国家实验室）、间接 211 billion gallons（称为直接的 12 倍），再用 **"All told"** 引出两者合计，才说「would amount to less than 1 percent of total U.S. water consumption」（分母是联邦地质调查局最近一次全国消耗性用水评估，覆盖约 90% 的全国取水）——**所以这句的分子是直接加间接之和，初稿挂在直接那一项上，已改**；第 4 页第 4 个项目符号：剔除水电后火电均值 0.47 加仑/千瓦时，「generating one additional gigawatt-hour (GWh) requires 474,230 gallons」，年化为「around just over 4 billion gallons annually in additional indirect water consumption」（**年化这一步是原文自己做的**）；间接用水「gathering data on indirect consumption through energy generation is even more challenging」「the LBNL estimate may well need adjustment」「USGS and NLR estimates may be outdated」；火电全国均值 0.47 加仑/千瓦时 → 每新增 1 GWh 约 474,230 加仑，「just over 4 billion gallons annually」；区域差 2.1（太平洋西北）到 0.13（加州）加仑/千瓦时；火电侧「> 60% of U.S. thermoelectric capacity」用湿式循环冷却塔。

- 2024 年 12 月 · https://climate.mit.edu/sites/default/files/2025-02/lbnl-2024-united-states-data-center-energy-usage-report.pdf （offset 100000 读到第 5 节）
  用来证明：全国年耗水量级与它的性质。原文「By 2023, hyperscale and colocation account for 84% of the 66-billion-liter total.」；第 4 节定义 WUE(site) 为每千瓦时多少升、模型算出，模拟值的前提是系统「are commissioned and operate as designed」。
  我的换算：660 亿升 ÷ 3.78541 ≈ 174 亿加仑。

- 2026-09-21 签署并向州务卿存档（2026 年第 436 章，题为「Data centers: water use disclosures.」） · https://legiscan.com/CA/text/AB2469/id/3459423
  加州 AB 2469 定稿文本。用来证明：按峰值触发、成本全额锁回申请方。**本轮已取到条文原句**：第 1 节新增《政府法典》第 65964.7 条，第 (b) 款触发语「would result in the construction, or expansion that increases the maximum peak water use, of a data center」；第 **(b)(2)** 款「The applicant assumes responsibility for the full cost of any required water conveyance, treatment or storage」（并及于配水设施改造，额度「as determined by the applicable water supplier」）；第 (b)(1)(B) 款缺水预案自「Beginning January 1, 2028」起。整章的生效日**条文里没有写**。
  **注意：加州官方站 leginfo.legislature.ca.gov 在本环境里按 robots 规则拒绝抓取，读的是法案文本镜像；初稿读的是立法追踪页（https://calmatters.digitaldemocracy.org/bills/b-30233）的整理，并给那句成本条款加了英文引号——那不是法条原文，已撤回。**

- 2025 年 12 月 · https://www.potomacriver.org/wp-content/uploads/2025/12/2025_WMA_Water_Supply_Study_ICPRB_Dec-2025-export.pdf
  跨州河流委员会 CO-OP 部门《2025 年华盛顿都会区供水研究》（报告号 ICP-596）。用来**撤回初稿「没有任何本地按时段的记录」**。要点：覆盖 WMA 取水口以上的波托马克河流域与都会区本身；图 6-5 给数据中心 2025–2050 年的年用量与**峰值日**用水，分低／中／高三情景；附录表 A.3-2 为「Monthly Adjustment Factors for Seasonal Variation in Data Center Water Use」，表 A.3-1 为 2025–2050 预测；执行摘要称目前上游数据中心消耗性用水「less than 0.1 percent」，2050 中情景总量 117 MGD、其中数据中心 4.7 MGD「about four percent of the total」。
  **性质：规划预测与季节系数，不是水表读数。本轮只读到前十万字符，图表内的具体数值未取到。**

## 未重开 / 未独立核实

- 国家实验室报告间接用水那一页（2,110 亿加仑／约 12 倍）：只取到智库的转述。复核指出它在第 57 页附近的第 5 节；我按偏移 100000 读到的那段只到直接用水（66-billion-liter）就被截断，**本轮仍未读到**。下一轮的取法：按更大的偏移分段读，或找该报告的官方发布页另取一版。
- 都会区供水研究的图 6-5 与附录表 A.3-1、A.3-2 的具体数值。
- 该论文 §3.1.2 所引各地记录的原件（The Dalles、Prince William、凤凰城、西得梅因、威斯康星、Leesburg、印第安纳）。
- 各类「一次对话几瓶水」的换算页面：本轮一个都没打开。
- 「约 100 部法案、39 个州」：一家行业刊物的计数，未核，报告里列为不采用。
- 各类「一次对话几瓶水」的换算页面：未开。

## 打不开

- eta-publications.lbl.gov 上的报告 PDF（跳转到 escholarship.org 后 client_error）；改用 climate.mit.edu 上的同一份文件取到。
