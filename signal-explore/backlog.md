# 选题 backlog

状态：待做 / 进行中 <谁> <时间> / 已完成 / 降级存档 / 拆成新题。优先级：高 / 中 / 低。
一题同时只能一个人做。取题时先把状态改成「进行中」。

| slug | 一句话变化 | 起点材料 | 为什么可能是信号 | 优先级 | 状态 |
|---|---|---|---|---|---|
| reasoning-leaves-cot | 推理正在离开写出来的文字 | 样例报告第一节；Anthropic 12-10 风险报告 | 已有：研究层确认，投资层信号 | 高 | 已完成（Claude，从样例移植并拆细） |
| kv-cache-to-ssd | 推理时 KV 缓存从 HBM 搬到 SSD | 样例第二节；MiniMax MFlashKV 12-09 | 已有：线索 | 高 | 已完成（Claude，从样例移植并拆细） |
| verifier-domains-first | 有自动检验器的领域，AI 先拿下前沿成果 | 样例第三节；Lean FRO 11-21、OpenAI 12-12 | 已有：事件确认，推论线索 | 高 | 已完成（Claude，从样例移植并拆细） |
| sim-to-real-lab-gap | 没有便宜检验器的地方，AI 卡在真实仪器上 | AISLE arXiv 2612.09490；Google VERID 10-16 | 和 verifier-domains-first 互为反面；87%→7% 带成体系的真机数据 | 高 | 已完成（Claude 2026-12-19） |
| agent-kernels-chip-switching | agent 自动写算子，压低换芯片的软件成本 | Amazon CompoundingKernel arXiv 2611.19230；量子位 12-17 | 第三方防作弊基准上的硬证据；和 verifier-domains-first 接口（检验器要够强） | 高 | 已完成（Claude 2026-12-19，待复核） |
| grid-queue-first-audit | 第一次要求数据中心拿出证据的并网审计，九成多通过 | ERCOT 12-10 审计；WoodMac 8-25 768 GW 幽灵负荷 | 估算变实测；限制项从容量变日期 | 高 | 已完成（Claude 2026-12-19，待复核） |
| disclosure-windows-shrink | 两家机构同一周改掉漏洞披露的 90 天规矩 | Project Zero 11-13 Full X；Anthropic 11-16 高危 30 天 | 机构改自己要守的规则＝带代价；维护者侧没数据 | 高 | 已完成（Claude 2026-12-19，待复核） |
| ai-finds-cves | AI 找漏洞这条线一年后可以验收（部分已并入 disclosure-windows-shrink，剩「严口径追踪表与各家自报差得极远」这个矛盾待查）：成果变多，bounty 制度被淹没 | LessWrong「AI found 12 of 12 OpenSSL zero-days」（AISLE，OpenSSL 3.6.1，2026-01-27）；Stenberg 2026-01-26「The end of the curl bug-bounty」（2019 年起付出逾 9 万美元、81 个真实漏洞）；stingrai 的 verified-credit CVE 追踪（口径严，截至 2026-07 只收录 5 条记录）；thehackernews 2026-06 FFmpeg 21 个零日 | 正好检验 verifier-domains-first 的推论：安全有便宜检验器（漏洞能不能复现）。两个方向的代价都在：维护者关掉 bounty 是真实损失，AISLE 的补丁被官方采纳是硬成果。关键矛盾：LessWrong 说 AISLE 一家在 OpenSSL 就有 15 个 CVE，严口径追踪表到 7 月只收 5 条记录——先把口径对齐 | 高 | 已完成（Kimi 写，Claude 终审；15 对 5 的矛盾被证伪，不是同一单位） |
| hbm-stacks-per-package | 每颗封装的 HBM 叠数从 12 涨到 24，和「每 token 用的 HBM 变少」方向相反 | MT 新闻 12-02 https://www.mt.co.kr/industry/2026/12/02/2026120113161977649 ；VLSI Korea 12-03 | 和 kv-cache-to-ssd 互相检验：单位用量和总量是两回事；TSV 产能 +42% 是花钱的证据 | 高 | 已完成（Kimi 写，Codex 复核，Claude 修订发布；共识腿判定不成立） |
| asic-overtakes-gpu-2027 | 2027 年 ASIC 出货翻倍、超过 GPU | TrendForce 11-16（经 Crypto Briefing 11-30 转述） | 合同和产能是代价；要回到一手，查 Google TPU、Trainium3、Meta MTIA 的独立证据 | 中 | 已完成（Claude 2026-12-19；归属纠正为 DIGITIMES，共识腿线索） |
| nvidia-supply-commitments | 英伟达供应承诺一个季度从约 2,790 亿到约 3,900 亿美元，基板签五年 | Kress 在 UBS 会议 12-01（经 BigGo 转述） | 花真钱锁长期产能；要回到 10-Q 原文核对口径；和 12 月「延迟提交季报」一起看 | 高 | 已完成（Kimi 写，Claude 终审发布；共识腿判定不成立） |
| agent-code-shrink | agent 重写代码库后体积变小（Nvidia Nanolize，arXiv 2612.10354） | 样例「看过但没采用」 | 单篇论文；查有没有第二家复现或采用 | 低 | 已完成（Claude 2026-12-19；只有一篇论文，无第三方复现，定为线索） |
| memory-share-of-semis | 存储可能占 2027 年半导体收入 62% | Crypto Briefing 11-30 | 来源不清，先查是谁的情景；和存储股 11 月大跌对照找共识差距 | 中 | 已完成（Claude 2026-12-19；一手是 TechInsights 直陈句，WSTS 口径 59.1%，2026 年已过半） |
| compute-leasing-under-export-control | 美国把「远程使用算力」本身纳入出口管制，并废止 AI 扩散规则 | BIS 12 月的临时最终规则；Paul Weiss、Arnold Porter、Covington 三家所的客户备忘 | 规则改变是带代价的：合规义务落到数据中心和租户身上，不是落到芯片上；和并网排队、锁供两题接得上 | 高 | 已完成 Claude 2026-12-19 |
| agents-cannot-do-ai-research | 两个互相独立的团队用自己设计的基准测出「agent 还做不了前沿 AI 研究 / 开放式科研」，而且最强的那个结果出自论文作者的竞争对手 | Mini-Frontier-Lab（arXiv 2612.17333，12-11，29 题、8 个 agent、464 次尝试，最好 3.4%）；Into the Unknown（arXiv 2610.19159，135 份投稿，严格判定下 0 份全过） | 代价很硬：发布方自己的基准把「AI 自我改进」这条叙事按下去了，而且最高分是别人家的模型；两家机构、两种方法、两个分母，像是第二次独立测量 | 高 | 已完成 Claude 2026-12-19 |
| ai-exclusions-before-courts | 保险公司已经把「因 AI 而起」整段写出保单，而这几个字还没有任何法院解释过 | ISO 的 CG 40 47 01 26 / CG 40 48 / CG 35 08（2026 年 1 月起可附加）；Insurance Journal 12-07 由执业保险律师撰文 | 改自己要遵守的合同条款是硬代价；两头同时出现（绝对除外 + 专门的 AI 承保产品）说明风险在被定价；但「因 AI 而起」这几个字司法上完全没测过 | 高 | 已完成 Claude 2026-12-19 |
| ai-job-cuts-not-in-filings | 公司公开把岗位变化归因于 AI，但法定裁员备案里一次都没出现过 AI；真正在变的是「不招人」，而那只有反事实数字 | Hunton 5-18 备忘：纽约 160 多家 WARN 备案者无一提到 AI；Challenger 截至 11 月 142,393 起「提到 AI 的宣布裁员」；WSJ 12-15 讲无声招聘冻结 | 法定备案是硬文件；一个被广泛引用的追踪表把宣布裁员、净减员、自愿离职、百分比混在一列里，这是能指名的口径错误 | 高 | 已完成 Claude 2026-12-19 |
| ai-content-licensing-prices | 付费授权已成常态，但价格几乎全不披露：少数几个年费数字都来自第三方报道，不是当事方 | Press Gazette 的签约与诉讼清单（47 签约 / 32 起诉，最新条目 11-02）；NYT 与 Google 12-15 的协议「财务条款未披露」；一个授权数据追踪器 12-15 更新 141 条，明确写「披露的是存在，不是价格」 | 真金白银是硬代价；但能核到的价格只有六笔左右，任何「这个市场多大」的推断都没有底座 | 中 | 已完成 Claude 2026-12-19 |
| gpu-rent-two-markets | GPU 租赁价格被讲成一个数，实际分成两段：大集群在涨、小块和合约在跌；而唯一的日频指数自己页面上两个数对不上 | 马斯克 12-05 的说法；SemiAnalysis 称 11 月 B300/GB300 合约价环比降约 10%；Silicon Data 的 H100 日频指数（经第三方 IOSCO 检视） | 租金是真金白银且可公开查；但「跌」这个说法没有分段，而唯一可核的基准页面自相矛盾 | 中 | 已完成 Claude 2026-12-19 |
| china-compute-occupancy | 国内智算中心的「空置」被讲成一个数，实际有三个分母不同的口径：上架率、GPU 利用率、用算占比 | 工信部 2026-03 在用标准机架 1,445 万架、2026-06 上架率 71.4%；某上市公司 12-01 问询函回复里写明单体项目上架率 3.33%；两家机构的 GPU 利用率与用算占比数字 | 法定披露里出现对自己不利的极低数字是硬代价；但三个口径互不可推，「七成空转」这类说法没有统一定义 | 中 | 已完成 Claude 2026-12-19 |

| large-load-tariffs | 数据中心专属大负载费率（最低用电承诺、退出费、担保）在多州被批准，和「AI 把电费转嫁给居民」的主流说法方向相反 | 已完成 Claude 2026-12-19 | 高 |

| retractions-and-ai-text | 期刊撤稿量创新高，但撤稿公告里几乎不写「AI 生成」这个原因 | 已完成 Claude 2026-12-19 | 中 |

| ai-hallucination-sanctions | 法院对 AI 编造判例的处置被当成一个数在传，实际分母从来没人给过：被指控、被认定、被制裁是三层 | 已完成 Claude 2026-12-19 | 中 |

| ai-detectors-switched-off | 多所大学把 AI 写作检测功能关掉，而「检测器能查出来」仍是公开讨论的默认假设 | 已完成 Claude 2026-12-19 | 中 |

| server-depreciation-life | 「云厂不断拉长服务器折旧年限来美化利润」是流行说法，但法定披露里有人在**缩短** | 各家 10-K / 10-Q 的 useful life 会计估计变更披露 | 会计估计变更要在法定文件里写明影响金额，是带代价的硬披露 | 高 | 已完成 Claude 2026-12-19（同一天两个方向；共识腿不成立，残值层空白） |

| ai-drug-trial-readouts | 「AI 发现的药在临床一期成功率 80–90%」被当成结论在传，但它出自一份样本极小的分析，而且二期读数陆续出来了 | 2024 年那份 AI 发现分子的临床成功率分析；各家 2025–2026 的管线停止与读数 | 临床试验是最硬的代价：失败要公告、要计提；而「成功率」这个数的分母（哪些分子算 AI 发现、停掉的算不算）几乎没人定义 | 高 | 已完成 Claude 2026-12-19（审计把一期 80–90% 重算为 71%、校正后不显著；计数层空白；「零获批」已被 9-23 的批准推翻） |

| rl-beyond-base-measurement | 「RL 只是重排基座已有能力」被当成定论，但它靠的是一条没有误差棒、上限 16k 的 pass@k 曲线 | arXiv 2504.13837 v5 原文；2609.22547 v3 的配对推断判定 | 原件可查：上限、采样数、有没有报不确定性，三样都写在它自己的实验设置里；质疑方只有一家，但协议公开可复现 | 中 | 已完成 Claude 2026-12-19（方法层缺项确认、结论层待检验、共识腿只到「已确认方法差异」） |

| gas-turbine-queue-gw | 「燃气轮机排到 2032、总量 122 GW」——这个数在公司自己的公告里是订单积压加槽位预留两样相加 | GE Vernova 2026-10-28 的 8-K；公司 12-03 自家会议转录 | 客户在交付前六年先付约两成合同额，是写在付款节奏里的硬代价；两项的方向这一季还是反的 | 高 | 已完成 Claude 2026-12-19（122 = 64 + 58；「现在排到 2032」不成立；共识腿不成立） |
