# 用到的链接（compute-threshold-nobody-reports）

分三段：本轮打开过（逐字抄出用来证明什么）／未重开／打不开。

## 本轮打开过

- 现行版本（2026-12-08 存档副本）· https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-52 · 证明通知义务与公布名单的义务 · 第 52 条逐款：第 1 款开发方须在模型满足第 51 条第 1 款 (a) 项后、或一旦知道将会满足，「without delay and in any event within two weeks」通知委员会并附证明材料，委员会察觉到未通知的模型也可直接认定；第 2 款开发方可随通知提交「sufficiently substantiated arguments」主张例外不构成系统性风险；第 3 款理由不充分即驳回；第 4 款委员会可主动认定，或在科学小组按第 90 条第 1 款 (a) 项发出合格警报后依附件十三的标准认定；第 5 款开发方可在认定六个月后基于新理由申请复评；**第 6 款委员会须确保公布系统性风险模型名单并保持更新**，前提是不妨碍知识产权、保密商业信息与商业机密。页面摘要称触发条件为算力门槛或高影响能力，但操作性条文第 1 款只援引第 51 条第 1 款 (a) 项。
- 现行版本（2026-12-18 存档副本）· https://cambridge-commentary.ai/article-52/ · 证明适用日与存量模型期限 · 含第 52 条第 1 款通知义务的第五章自 **2025-08-02** 起适用；按第 111 条第 3 款，2025-08-02 前已上市的模型须在 **2027-08-02** 前合规，该期限是否覆盖通知义务，评注列为未决问题。
- 2025-05-30 发表（2026-12-18 存档副本）· https://epoch.ai/publications/model-counts-compute-thresholds · 门槛以上模型数的投影 · 数据集里第一个被估算超过 10^26 的是 **Grok-3（xAI，2025 年 2 月）**；中位投影：2026 年约 10 个、2027 年初约 30 个、2028 年 80 个、2030 年「超过 200 个」（情景一节给 235）；2027 年情景区间约 10 到约 80，2030 年约 60 到 500；方法是按硬件支出、硬件性价比与训练时长投影每年最大训练量，再从历史算力分布抽样计数，模型数来自 Notable AI Models 数据集（只覆盖公开已知的、值得记录的模型，开发方未报告时算力为估算值）；80% 置信区间无数值边界；对远低于前沿的门槛，已发布模型总数可能约为投影的四倍。
- 2026-11-30 拉取数据集的一份第三方逐条计数 · **终审更正：出处是 https://fourweekmba.com/ai-sacks-calls-anthropics-ai-bar-100x-too-low-26-models-pass/ （FourWeekMBA，未署作者），不是 epoch.ai/data/ai-models**；初稿此行挂错链接与作者· 逐条口径的门槛以上模型数 · 至少 10^25 有 **26 个**、至少 10^26 有 **4 个**、10^27 有 **0 个**，整理页自述「by our count」、不是 Epoch 发布的数字；数据集 **1,102 个模型中 546 个**有算力估计，其列出的 **2026 年 103 个模型里 77 个没有估计**，自述「a floor, not a census」；同页转述 2026-11-30 的公开争论中出现三个门槛数值的归属（10^25 归 Anthropic 的立法样本与其 6 月框架、10^26 归加州 SB 53 与纽约 RAISE、10^27 为对方认为的当前前沿）。**该页自己的时间戳前后不一致**（称帖子发于 18:52 UTC，而读到时约 02:30 UTC 已有约 32.9 万次浏览），故门槛归属与措辞只作线索，不作引语。
- 2026 年（2026-12-13 存档副本）· https://kpmg.com/kpmg-us/content/dam/kpmg/pdf/2026/state-ai-safety-laws-ca-ny-and-il-reg-alert.pdf · 美国三州的门槛数值与签署生效日 · 三法共用前沿模型 10^26 次运算与大型前沿开发者 5 亿美元营收两个门槛；加州 2025-09-29 签署、2026-01-01 生效，纽约 2025-12-16 签署、2027-01-01 生效，伊利诺伊 2026-07-06 签署、2027-01-01 生效。共同要求为公布前沿 AI 框架、部署前透明度报告、事件上报等，**该页未提到任何要求公开训练算力数值的义务**。
- 2026-07 · https://www.skadden.com/insights/publications/2026/07/illinois-enacts-ai-safety-law-becoming-first-state · 同上，伊利诺伊侧的门槛与义务 · 「large frontier developers」= 含关联方上一自然年总营收超过 5 亿美元；前沿模型 = 训练用了超过 10^26 次运算的基础模型；义务含框架、透明度报告、第三方审计、事件上报与披露声明，**未提到要求公开算力数值**。

## 未重开

- 欧盟 AI 法第 51 条与第 111 条的原文：数值与期限均从第 52 条页面与剑桥评注读取，没有逐字打开。
- 美国三州的法条原文与实施细则：所以正文里「没有找到要求公开训练算力数值的义务」这句明确写了范围仅限读过的条款梳理。
- Epoch 的 Notable AI Models 数据集本身：没有自行拉取复算，26 / 4 / 0 与 546/1,102 按第三方计数记录。
- 2026-11-30 公开争论双方的原帖与原文：没有打开，门槛归属与措辞只作线索。

## 打不开

- 欧盟委员会按第 52 条第 6 款应当公布的系统性风险模型名单：本轮**没有找到**。检索范围是委员会的 AI 法服务台、AI 法条文站点与公开检索，**不含任何付费数据库，也不含需要申请的欧盟文件登记**。返回的全是条款解读、律所通讯与合规服务商说明页，没有一条指向实际公布的名单，也没有任何一页给出已收到多少份通知。正文据此写「空白」，并明确这不等于「名单不存在」。
- 开发方自己公布的训练算力数值：本轮一份都没有找到，检索范围同上。

## 终审补充（12-20，Codex 复核退回重做后重开；英文引号为逐字，其余转述）

- 现行（存档 2026-11-29）· https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-53 · 备存并应要求提供 · 第 53 条第 1 款 (a) "draw up and keep up-to-date the technical documentation of the model"，至少含附件十一信息，应要求提供给 AI 办公室与成员国主管机关。
- 现行 · https://legiscan.com/CA/text/SB53/2025 · 加州门槛与计入范围 · §22757.11 前沿模型 = 训练超过 10^26 次整数或浮点运算的基础模型；(i)(2) 计入原始训练与其后的微调、强化学习及其他实质修改（转述）。
- 2025-05-30（存档 2026-12-19）· https://epoch.ai/publications/model-counts-compute-thresholds · 投影的单位 · "involve a distinct training run exceeding some compute threshold"；后训练不另计（DeepSeek-R1 与 V3 算一个）；有的政策框架会把部署变体分开算（转述）。
- 页面未署日期（复核记 2026-12-01）· https://fourweekmba.com/ai-sacks-calls-anthropics-ai-bar-100x-too-low-26-models-pass/ · 计数与覆盖率 · "Of 1,102 models, 546 carry a training-compute estimate."；"26 sit at or above 10^25, from 17 organisations; 4 sit at or above 10^26; none reaches 10^27."；"The counts are a floor, not a census."。546/1,102 = 49.5%（我算）。
- 未署日期 · https://fourweekmba.com/ai-anthropic-most-2026-claude-models-used-under-1e26-flops/ · 开发方定性自述（二手） · 转述 McCandlish 2026-12-04 X 帖：2026 年大多数 Claude 模型训练算力低于 1e26，"In many cases they used considerably less."；原帖未开。
- arXiv 2005.14165v4 · https://arxiv.org/pdf/2005.14165v4 · 开发方自报算力 · 目录列 "D Total Compute Used to Train Language Models" 在第 46 页；附录表格本轮读取截断未取到。

Mac 本机文件（reviews/evidence/compute-threshold-nobody-reports-20261220/）：GPT-3 v4 PDF，取得 2026-12-19T17:28:24Z，HTTP 200，6,768,044 字节，sha256 97fd272f1fdfc18677462d0292f5fbf26ca86b4d1b485c2dba03269b643a0e83，第 46 页表 D.1 GPT-3 175B "3.64E+03 | 3.14E+23"，附录开头 "As a simplifying assumption, we ignore the attention operation, as it typically uses less than 10% of the total compute for the models we are analyzing."；Epoch 数据页 FAQ（17:26:09Z，200）"'Confident' records are accurate within a factor of 3x, 'Likely' records within a factor of 10x, and 'Speculative' records within a factor of 30x, larger or smaller."；Epoch 文档页 estimation（17:35:06Z，200）"Speculative - ±31x (~1.5 orders of magnitude)"，并写明为 90% confidence intervals。

复核核到、我未自开：纽约 S6953B "signed chap.699"（2025-12-19）与 S8828（2026-03-27）原件（nysenate.gov 对云端与 Mac 都返回 403 挑战页）。McCandlish X 原帖需登录，未开。
