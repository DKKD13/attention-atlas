# 用到的链接（bias-audit-null-compliance）

分三段：本轮打开过（逐字抄出用来证明什么）／未重开／打不开。

## 本轮打开过

- 2025-12-02 · https://www.osc.ny.gov/state-agencies/audits/2025/12/02/enforcement-local-law-144-automated-employment-decision-tools · 本题最硬的一份，证明执法层的全部事实 · 纽约州审计长办公室报告 **2024-N-6**，审计期 **2023 年 7 月至 2025 年 6 月**；审计目标是 DCWP 有没有设计并实施有效的第 144 号法执法体系；**审计期内 DCWP 共收到两件 AEDT 投诉**；DCWP 复查了 **32 家**已公布偏见审计的公司的网站与审计、认定 **1 处**不合规，审计人员复查同一批公司、认定**至少 17 处**潜在不合规；结论句逐字「DCWP's AEDT complaint process is ineffective.」；页面写 six key recommendations；页面未给调查数、违规数与测试电话数。
- 现行版本（2026-12-19 读到存档副本）· https://www.nyc.gov/assets/dca/downloads/pdf/about/DCWP-AEDT-FAQ.pdf · 证明义务内容与范围判断权 · 逐字「The Law took effect January 1, 2023. Enforcement begins July 5, 2023.」；雇主须公布最近一次偏见审计结果摘要，含审计日期、数据来源与说明、归入未知类别的人数、申请人或候选人数、选中率或评分率、**所有类别的影响比**，以及该工具的 distribution date（雇主开始使用的日期），可贴在网站招聘版块或以有效链接提供；须在使用前**至少 10 个工作日**通知纽约市居民候选人，说明用了 AEDT 及其评估的资格或特征，并附申请合理便利的方式；AEDT 定义三段式，第三段逐字「substantially assists or replaces discretionary decision-making」；页面**没有指定任何人**判断某工具是否在范围内，只说雇主与中介机构有责任在使用前完成偏见审计、供应商不负该责任；**页面没有写任何罚则金额**。
- 数据 2023-10-24 至 11-09，发表 2024 · https://arxiv.org/pdf/2406.01399 · 证明公开义务的可见性，以及为什么合规率算不出来 · Null Compliance: NYC Local Law 144 and the Challenges of Algorithm Accountability（FAccT 2024）；从 568 家池子随机抽 **391 家**雇主，155 名学生调查员按模范求职者方式检索（公司官网加 LinkedIn 与 Indeed，每家最多 30 分钟，不投简历），第一阶段每家两人各查一遍、结果经核验并邀请雇主纠错；**18 家（5%）公布了偏见审计**（其中 14 家在 267 家有纽约市在招岗位的雇主里、4 家在 124 家无岗位的里）；**13 家（3%）公布了通知**（12 家 / 1 家）；Consumer Reports 两轮共 387 封后续邮件，26 家完成问卷，因此多发现 2 份审计报告；作者自述的限制：**null compliance——没有报告不能读成不合规，因为法律把是否在范围内交给雇主判断**；**使用 AEDT 的雇主的真实分母无从得知，所以合规率无法估算**；样本只覆盖会招康奈尔学生的雇主、以专业岗位为主；投递之后才给的通知看不到；30 分钟检索上限会产生漏报（作者同时说这反映了真实求职者有多难找到报告）；有 1 份审计报告在研究开始前已撤下、被排除。
- 2026-01-30 · https://www.dlapiper.com/en/insights/publications/2026/01/critical-audit-of-nyc-ai-hiring-law-signals-increased-risk-for-employers · 转述数与执法预期，已在正文标注为律所来源 · 称该审计把执法评为「ineffective」；DCWP 复查 32 份审计发现 1 处问题、审计长在同一批里发现至少 17 处；**75%** 的 311 测试电话被错误转接、从未到达 DCWP；罚则**每次违规每天最高 1,500 美元**；DCWP 同意采纳 **13 条建议中的 10 条**（与审计长页面写的 six key recommendations 并列记）；DCWP 承诺改投诉转接、跨部门培训、写成文流程、适当时加入访谈与工具演示，页面未给期限；页面**没有报告 2026 年实际执法增加**，只写雇主「may expect」更频繁的调查与更高罚款，该审计「provides a roadmap」。

## 未重开

- 州审计长报告 2024-N-6 的全文 PDF：只读了摘要页，所以建议条数 6 与 13 的差异、75% 这个比例都并列记或标注为转述。
- 第 144 号法的法条原文与实施细则：罚则金额因此只标注为律所来源。
- 州审计长的新闻稿（https://www.osc.ny.gov/press/releases/2025/12/...）：用于定位报告，数字以报告页为准。

## 打不开

- https://dl.acm.org/doi/full/10.1145/3715275.3732004（Auditing the Audits，ACM 数字图书馆）：站点返回 client_error，没有取到它对审计报告质量的计数。
- 2026 年的实际处罚记录：检索范围是州审计长网站、DCWP 官方页面与公开检索，**不含任何付费数据库**，返回的全部是合规服务商与 SEO 页面（含若干自称「首批违规案例」的文章），没有可打开的官方记录。正文据此只写「本轮没有取到」，没有写成「没有处罚」。

## 终审补充（12-19，Codex 复核退回重做后重开）

- 州审计长报告 2024-N-6 全文 PDF：https://www.osc.ny.gov/files/state-agencies/audits/pdf/sga-2026-24n6.pdf（本轮重开）。逐字："Ultimately, DCWP makes the final decision of whether a tool meets the criteria of an AEDT." 以下为转述、非逐字：审计期内 DCWP 收到 2 件 AEDT 投诉（一件不在纽约市管辖，一件在雇主提交宣誓声明后结案）；审计人员 2024 年 8–9 月打 12 次 311 测试电话，只有 3 次转到 DCWP；抽查对象 32 家 = 22 家雇主 + 10 家供应商，取自康奈尔与 ACLU 已提出疑问的名单，不是随机样本；22 家雇主审计里的潜在问题项为 3（审计方独立性）+ 5（选中率与影响比计算）+ 9（历史数据）= 17，不含公示类；13 条建议，DCWP 答复：采纳 1–6、8、11（11 为有限采纳），部分采纳 10、12，不采纳 7、9，第 13 条在本轮取到的文本里截断。DCWP 自述已做的整改：2025-05 起 311 电子投诉、2025-07 OTI 培训、两封催告函。
- 最终规则 §5-301(d)（Sidley 托管的 DCWP 采纳公告 PDF，链接见正文）：允许在计算影响比时排除占数据不足 2% 的类别。
- Auditing the Audits（FAccT 2025 会议论文终稿）：https://facctconference.org/static/docs/facct2025-206archivalpdfs/facct2025-final14-acmpaginated.pdf（本轮可读，ACM 页面仍打不开）：收集 116 份第 144 号法偏见审计、来自 31 家雇主，86% 找不到首次使用日期。
