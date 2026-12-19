# 来源台账 · datacenter-water-peak

## 本轮打开过原文

- 2026-05-07 签署存档，2026-07-01 生效 · https://laws.flrules.org/files/Ch_2026-065.pdf
  佛州 2026 年第 65 章（SB 484）。用来证明：许可程序里的硬约束。
  原文：s.373.262(4)(a)「an allocation of at least an average daily flow of 100,000 gallons of water per day」、节水计划「at a minimum」须「incorporates recycling cooling water before discharge or disposal」；s.373.262(4)(b)「may not approve a permit application made under this part by a largescale data center without a hearing」；s.373.262(3)「shall require the use of reclaimed water」；s.7 政府问责机构须「submit the study to the Governor, the President of the Senate, and the Speaker of the House of Representatives」，2027-07-01 前；s.8 一般生效日 2026-07-01。该法不要求公开任何用水数据。

- v1 2026-03-03 · https://arxiv.org/abs/2603.02705 ，正文取自 https://arxiv.org/pdf/2603.02705v1
  「Small Bottle, Big Pipe: Quantifying and Addressing the Impact of Data Centers on Public Water Systems」，Han（UC Riverside）/ Li（RIT）/ Wierman（Caltech）/ Ren（UC Riverside）。
  用来证明：峰值容量这套口径。原文「697–1,451 million gallons per day (MGD)」；乐观情形 227–604 MGD；「on the order of $10 billion」，高增长最高 580 亿；峰值系数「3 to 10」、数据中心「substantially higher」、规划时「conservatively adopt[s] an average peaking factor of 4.5」；到 2030 年占公共供水取水量 0.6–1.1%、消耗性用水 4–7%；用水强度取自五家超大规模运营商与七家托管商 2024 年可持续发展报告，「Rather than relying on simulated WUE models」；每 MGD 1,000 万到 4,000 万美元，取自 17 个公共供水工程。
  自述限制：运营商「rarely disclose their peak water requirements」；「projection uncertainties inherently remain」；报告「varying levels of reporting quality」；估值「should not be interpreted as the actual financial obligations of data center operators」；只算范围一直接取水，不含电力与供应链，不含消防与生活用水；本地影响「disproportionately larger」。
  未读：正文最后约 2 万字符。

- 2026 年 7 月 · https://www2.itif.org/2026-data-centers-water.pdf
  Robin Gaster, ITIF。用来证明：全国没有实测，以及三套口径的定义。
  原文「There is no accurate national data on water consumption by data centers.」；耗水定义「lost to the local supply through evaporation or other industrial processes」；「less than 1 percent of total U.S. water consumption」（分母是联邦地质调查局的全国消耗性用水评估，覆盖约 90% 的全国取水）；间接用水「gathering data on indirect consumption through energy generation is even more challenging」「the LBNL estimate may well need adjustment」「USGS and NLR estimates may be outdated」；火电全国均值 0.47 加仑/千瓦时 → 每新增 1 GWh 约 474,230 加仑，「just over 4 billion gallons annually」；区域差 2.1（太平洋西北）到 0.13（加州）加仑/千瓦时；火电侧「> 60% of U.S. thermoelectric capacity」用湿式循环冷却塔。

- 2024 年 12 月 · https://climate.mit.edu/sites/default/files/2025-02/lbnl-2024-united-states-data-center-energy-usage-report.pdf （offset 100000 读到第 5 节）
  用来证明：全国年耗水量级与它的性质。原文「By 2023, hyperscale and colocation account for 84% of the 66-billion-liter total.」；第 4 节定义 WUE(site) 为每千瓦时多少升、模型算出，模拟值的前提是系统「are commissioned and operate as designed」。
  我的换算：660 亿升 ÷ 3.78541 ≈ 174 亿加仑。

- 2026-09-21 签署并存档（2026 年第 436 章） · https://calmatters.digitaldemocracy.org/bills/b-30233
  加州 AB 2469。用来证明：按峰值触发、成本全额锁回申请方。该页整理的要点：触发条件含「an expansion that increases its maximum peak water use」；申请方须提交供水评估、用水预测与节水措施，2028-01-01 起另须提交枯水年缺水预案；申请方须承担供水方核定的输水、处理、蓄水或配水扩容的全部成本；满足条件不保证批准；披露对象是地方机构，不是公众或州。
  **注意：本轮读的是立法追踪页的整理，不是法条全文，报告里已标明。**

## 未重开 / 未独立核实

- 国家实验室报告间接用水那一页（2,110 亿加仑／约 12 倍）：只取到智库的转述，原件该页本轮未取到。
- 加州 AB 2469 法条全文（legiscan 上有，本轮未开）。
- 「约 100 部法案、39 个州」：一家行业刊物的计数，未核，报告里列为不采用。
- 各类「一次对话几瓶水」的换算页面：未开。

## 打不开

- eta-publications.lbl.gov 上的报告 PDF（跳转到 escholarship.org 后 client_error）；改用 climate.mit.edu 上的同一份文件取到。
