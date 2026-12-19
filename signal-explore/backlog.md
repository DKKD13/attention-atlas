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
| nvidia-supply-commitments | 英伟达供应承诺一个季度从约 2,790 亿到约 3,900 亿美元，基板签五年 | Kress 在 UBS 会议 12-01（经 BigGo 转述） | 花真钱锁长期产能；要回到 10-Q 原文核对口径；和 12 月「延迟提交季报」一起看 | 高 | 已二次终审 Claude 2026-12-19（Codex 7 条全部属实全部采纳：信号日 10-29 → 07-23、产业层与投资层由信号降线索、front matter 共识腿改不成立、SK hynix 的 backlog 口径已在三季报改写、Kinsus 复查日改 2028-09-30） |
| agent-code-shrink | agent 重写代码库后体积变小（Nvidia Nanolize，arXiv 2612.10354） | 样例「看过但没采用」 | 单篇论文；查有没有第二家复现或采用 | 低 | 已完成（Claude 2026-12-19；只有一篇论文，无第三方复现，定为线索） |
| memory-share-of-semis | 存储可能占 2027 年半导体收入 62% | Crypto Briefing 11-30 | 来源不清，先查是谁的情景；和存储股 11 月大跌对照找共识差距 | 中 | 已完成（Claude 2026-12-19；一手是 TechInsights 直陈句，WSTS 口径 59.1%，2026 年已过半） |
| compute-leasing-under-export-control | 美国把「远程使用算力」本身纳入出口管制，并废止 AI 扩散规则 | BIS 12 月的临时最终规则；Paul Weiss、Arnold Porter、Covington 三家所的客户备忘 | 规则改变是带代价的：合规义务落到数据中心和租户身上，不是落到芯片上；和并网排队、锁供两题接得上 | 高 | 已完成 Claude 2026-12-19 |
| agents-cannot-do-ai-research | 两个互相独立的团队用自己设计的基准测出「agent 还做不了前沿 AI 研究 / 开放式科研」，而且最强的那个结果出自论文作者的竞争对手 | Mini-Frontier-Lab（arXiv 2612.17333，12-11，29 题、8 个 agent、464 次尝试，最好 3.4%）；Into the Unknown（arXiv 2610.19159，135 份投稿，严格判定下 0 份全过） | 代价很硬：发布方自己的基准把「AI 自我改进」这条叙事按下去了，而且最高分是别人家的模型；两家机构、两种方法、两个分母，像是第二次独立测量 | 高 | 已完成 Claude 2026-12-19 |
| ai-exclusions-before-courts | 保险公司已经把「因 AI 而起」整段写出保单，而这几个字还没有任何法院解释过 | ISO 的 CG 40 47 01 26 / CG 40 48 / CG 35 08（2026 年 1 月起可附加）；Insurance Journal 12-07 由执业保险律师撰文 | 改自己要遵守的合同条款是硬代价；两头同时出现（绝对除外 + 专门的 AI 承保产品）说明风险在被定价；但「因 AI 而起」这几个字司法上完全没测过 | 高 | 已完成 Claude 2026-12-19 |
| ai-job-cuts-not-in-filings | 公司公开把岗位变化归因于 AI，但法定裁员备案里一次都没出现过 AI；真正在变的是「不招人」，而那只有反事实数字 | Hunton 5-18 备忘：纽约 160 多家 WARN 备案者无一提到 AI；Challenger 截至 11 月 142,393 起「提到 AI 的宣布裁员」；WSJ 12-15 讲无声招聘冻结 | 法定备案是硬文件；一个被广泛引用的追踪表把宣布裁员、净减员、自愿离职、百分比混在一列里，这是能指名的口径错误 | 高 | 已终审 Claude 2026-12-19（Codex 12 条） |
| ai-content-licensing-prices | 价格不是没人公布，是大多数人没公布：当事方自己公布过的至少有两例（Informa 单笔接入费下限、Wiley 季报收入科目），空白的是全市场总额 | Informa 2024-05-08 市场公告第 3 页 "an initial data access fee ($10m+)"；Wiley 2026-09-03 季报 "AI licensing revenue totaled $14 million"；授权追踪器自己两个页面 141 对 143 且不求和 | 真金白银是硬代价；逐笔价格的分母（未披露占比）没有任何一方有动机去统计 | 中 | 已二次终审 Claude 2026-12-19（Codex 退回重做 9 条，逐条回原件核过；初稿的「没有一笔由当事方公布」「财报还没单列」「清单落后六周」「47/32」四处已撤回） |
| gpu-rent-two-markets | 「GPU 租金在跌」缺的不是数字是「哪一段」：公开日频指数至少两个、口径不同（一个只测按需、一个混合租赁类型），其中一个页面上三处数字对不上 | 马斯克 12-05 的说法；SemiAnalysis 称 11 月 B300/GB300 合约价环比降约 10%；Silicon Data 的 H100 日频指数（经第三方 IOSCO 检视） | 租金是真金白银且可公开查；两边的原话各自划清了范围，所以共识腿不成立，真正的空白是大集群合同价 | 中 | 已终审（Codex 14 条） Claude 2026-12-19 |
| china-compute-occupancy | 国内智算中心的「空置」被讲成一个数，实际有三个分母不同的口径：上架率、GPU 利用率、用算占比 | 工信部 2026-03 在用标准机架 1,445 万架、2026-06 上架率 71.4%；某上市公司 12-01 问询函回复里写明单体项目上架率 3.33%；两家机构的 GPU 利用率与用算占比数字 | 法定披露里出现对自己不利的极低数字是硬代价；但三个口径互不可推，「七成空转」这类说法没有统一定义 | 中 | 已完成 Claude 2026-12-19 |

| large-load-tariffs | 数据中心专属大负载费率（最低用电承诺、退出费、担保）在多州被批准，和「AI 把电费转嫁给居民」的主流说法方向相反 | 已完成 Claude 2026-12-19 | 高 |

| retractions-and-ai-text | 期刊撤稿量创新高，但撤稿公告里几乎不写「AI 生成」这个原因 | 已完成 Claude 2026-12-19 | 中 |

| ai-hallucination-sanctions | 法院对 AI 编造判例的处置被当成一个数在传，实际分母从来没人给过：被指控、被认定、被制裁是三层 | 已完成 Claude 2026-12-19 | 中 |

| ai-detectors-switched-off | 多所大学把 AI 写作检测功能关掉，而「检测器能查出来」仍是公开讨论的默认假设 | 已完成 Claude 2026-12-19 | 中 |

| server-depreciation-life | 「云厂不断拉长服务器折旧年限来美化利润」是流行说法，但法定披露里有人在**缩短** | 各家 10-K / 10-Q 的 useful life 会计估计变更披露 | 会计估计变更要在法定文件里写明影响金额，是带代价的硬披露 | 高 | 已完成 Claude 2026-12-19（同一天两个方向；共识腿不成立，残值层空白） |

| ai-drug-trial-readouts | 「AI 发现的药在临床一期成功率 80–90%」被当成结论在传，但它出自一份样本极小的分析，而且二期读数陆续出来了 | 2024 年那份 AI 发现分子的临床成功率分析；各家 2025–2026 的管线停止与读数 | 临床试验是最硬的代价：失败要公告、要计提；而「成功率」这个数的分母（哪些分子算 AI 发现、停掉的算不算）几乎没人定义 | 高 | 已完成 Claude 2026-12-19（审计把一期 80–90% 重算为 71%、校正后不显著；计数层空白；「零获批」已被 9-23 的批准推翻） |

| rl-beyond-base-measurement | 「RL 只是重排基座已有能力」被当成定论，但它靠的是一条没有误差棒、上限 16k 的 pass@k 曲线 | arXiv 2504.13837 v5 原文；2609.22547 v3 的配对推断判定 | 原件可查：上限、采样数、有没有报不确定性，三样都写在它自己的实验设置里；质疑方只有一家，但协议公开可复现 | 中 | 已完成 Claude 2026-12-19（方法层缺项确认、结论层待检验、共识腿只到「已确认方法差异」） |

| gas-turbine-queue-gw | 「燃气轮机排到 2032、总量 122 GW」——这个数在公司自己的公告里是订单积压加槽位预留两样相加 | GE Vernova 2026-10-28 的 8-K；公司 12-03 自家会议转录 | 客户在交付前六年先付约两成合同额，是写在付款节奏里的硬代价；两项的方向这一季还是反的 | 高 | 已完成 Claude 2026-12-19（122 = 64 + 58；「现在排到 2032」不成立；共识腿不成立） |

| time-horizon-doubling | 「任务时长每 X 个月翻倍」被当成刻度尺，但点估计旁边的 95% 区间是 13 到 2,645 小时 | 原始论文 2503.14499；2026-11-20 季度更新的附录 B；WeirdML 2026-02-16 | 测量方自己写明题集一年内被做满、新题更难且部分人工判分、曲线是两套题合并拟合——这是「量具换过」的自述 | 中 | 已完成 Claude 2026-12-19（数字层与方法层确认，趋势层信号，共识腿不成立） |

| peer-review-llm-policy | 「两成同行评审是 AI 写的」出自检测厂商；ICML 用 PDF 水印抓到的是约 1%，每条人工复核 | Pangram 2025-11-18；ICML 2026-03-18 公告；arXiv 2603.20450 | 会议桌拒 497 篇是硬代价；两个数差二十倍，一个是上限一个是下限，中间无测量 | 高 | 已完成 Claude 2026-12-19（制度层确认、检测不可执行确认、计数层空白、共识腿线索） |

| datacenter-water-peak | 水的争论用年总量，卡住项目的是峰值容量；两个州已把扩容成本锁回项目方 | LBNL 2024-12 报告水那一节；arXiv 2603.02705；佛州 Ch.2026-65；加州 Ch.436 | 许可程序里的硬约束（强制听证、全额承担扩容成本）都没有数字；峰值系数是决定成本的参数，而运营商最少披露 | 高 | 已完成 Claude 2026-12-19（量级与制度层确认、峰值层信号、全国实测空白、共识腿不成立） |

| ai-copyright-registrations | 「登记了 6,000 件人机协作作品」被广泛引用；一手证词写的是 7,000 件申请，而且 AI 部分是被声明排除的 | 版权局局长 2026-05-12 参议院书面证词；版权局报告第二部分；FY2025 年报 | 转述同时改了数字、单位和方向；真正待检验的是科罗拉多那件没做声明的案子 | 中 | 已完成 Claude 2026-12-19（规则层与计数层确认、「AI 部分受保护」空白且是结构性的、共识腿线索、信号日未定） |

| si-renaming-federal-counts | 行政令把联邦公开材料里的 AI 改成 SI，而食药局那份器械清单恰恰是按术语关键词建的 | 第 14434 号行政令（总统文件汇编）；食药局 11-16 专页；器械清单页 12-09；联邦公报 2026-25733（12-17） | 改名不动范围（系于 15 U.S.C. 9401(3)），但下游靠关键词自动生成的清单会在某个日期前后变成两个东西，而断点不出现在清单任何一栏 | 中 | 已完成 Claude 2026-12-19（制度层与定义层确认、清单影响待检验、官方总数空白、共识腿不成立、信号日 12-17） |

| chip-smuggling-enforcement | 「25 亿美元芯片走私案」被当成既成事实；官方唯一的总量是 17 名被告、6 起调查，芯片台数没有任何总计 | 司法部与商务部 2026-11-17 联合声明；司法部 2026-12-08 替代起诉新闻稿 | 起诉书里最硬的数字（金额）恰恰最不适合估规模；被点名／被调查／被起诉／被定罪是四件事 | 中 | 已完成 Claude 2026-12-19（执法层确认、规模层空白、定罪层待检验、「十八倍」不定级、共识腿线索、信号日未定） |

| ai-act-postponement | 「欧盟推迟了人工智能法」缺两样：推迟到哪一天（有两个日期差八个月）、理由写在哪（说明理由第 40 条，立法者自述配套未就绪）；同一部条例还新设第 75a 条的调查与现场检查权 | Regulation (EU) 2026/1744 官方公报 PDF；程序史页面 | 推迟与加强写在同一份文件里；立法程序本身提供第二次独立确认（两个共同立法者） | 中 | 已完成 Claude 2026-12-19（制度层、理由、新增检查权三层确认；确切适用日待检验（只取到说明理由）；共识腿不成立；信号日 2026-06-29） |
- [x] si-renaming-device-list（FDA 清单改用 SI；单位是条目不是器械）· 2026-12-19 · Claude

| ai-cited-job-cuts | 「AI 成了裁员第一理由」数的是公告里的措辞 | 已完成 Claude 2026-12-19（第 45 题） | 高 | 公告口径 142,393 对法定申报 0；加州 SB 951 给了到期日 |
| state-ai-laws-enacted-count | 「各州通过了多少部 AI 法」差六倍，差在算不算决议 | 已完成 Claude 2026-12-19（第 46 题） | 高 | FPF 47 对 NCSL 280；NCSL 自己两页对 2025 年给出约 100 与 227 |
| bias-audit-null-compliance | 全美第一部 AI 招聘审计法，两年收到两件投诉 | 已完成 Claude 2026-12-19（第 47 题） | 高 | 州审计长 2024-N-6；合规率在制度上没有分母 → 新立「不定级（分母未知）」 |
| compute-threshold-nobody-reports | 写进法律的算力门槛，没有人必须报 | 已终审 Claude 2026-12-20（第 48 题；Codex 12 条，退回重做，27839fd） | 高 | 复核已找到监管取数规范及开发方自报；公众完整受管集合仍未核全，详见 reviews/compute-threshold-nobody-reports.md |
| inference-price-per-capability | 「推理一年降十三倍」数的是同等成绩，不是同一个模型 | 已完成 Claude 2026-12-19（第 49 题） | 高 | 同一问句四个答案：13 倍 / 40 倍 / 5-10 倍 / 名义 600 倍；同一篇论文还给出前沿运行开销年升 3-18 倍；旗舰价 R²=0.031 |
| circular-revenue-what-filings-show | 「循环交易」在法定文件里查得到三样，缺的恰好是归属 | 已完成 Claude 2026-12-19（第 50 题） | 高 | NVDA 非上市股权 616.5 亿＋担保；CRWV 19 亿因合同变可取消被重分类、字母客户不可跨期连线；ORCL RPO 6,380 亿无客户占比；17 CFR 210.4-08(k) 用 should |
| 每句话后面直接挂原文链接（用户 12-19 在报告站评论里提的） | 把每步末尾统一的「来源：」改成句内挂链，并让每条来源再链到用户的知识库 | 进行中 Claude 2026-12-19（render.py + 模板 + skills 已改；50 份存量逐份回填） | 高 | 知识库具体指哪一个待用户回答；句内挂链这一半不依赖答案 |
| ai-share-of-code | 「AI 写了公司 75% 的代码」这句话数的是什么 | 2026-04-22 首席执行官署名博客 | 第一方 75% 无定义；唯一有定义的 50% 是字符口径且排除复制粘贴；第三方全是自报，其中一份三项相加 112；行级数据方不发占比也不说归因 → 空白层（归因缺失） | 中 | 二轮已终审 Claude 2026-12-20（Codex 二轮 5 条，7db89e0） |
| ai-capex-share-of-gdp-growth | 「AI 资本开支占了 GDP 增长的 74%」这个分子是两条远比 AI 宽的国民账户科目 | 2026-06-25 第三次估计发布当天传开的那个算术 | 统计发布方自己说账上没有能识别 AI 的科目；换版本、换季度、净掉进口之后量级全变 | 高 | 二轮已终审 Claude 2026-12-20（Codex 二轮 5 条，91041a8） |
| ai-overviews-publisher-traffic | 「AI 概览砍掉三成新闻流量」与谷歌「总点击量稳定」两句话的分母不同，各自成立 | 2025-08-06 谷歌博客与 2025-08-14 出版商自报数据 | 归因由发布数据的人自己写明做不出来；区间下沿被写成「最高 25%」；搜索只占引荐流量 7.3% | 高 | 二轮已终审 Claude 2026-12-20（Codex 二轮 6 条，2cf2ad9） |
| ai-adoption-rate-question-change | 企业 AI 采用率在 2025-11-17 因问法改写跳了一级，跳幅按行业 47%–159% | 统计局问法变更说明 + 联邦储备理事会 2026-04-03 FEDS Note | 断点被公开记录却没有人分解；三个流传的采用率分母不同 | 中 | 二轮已终审 Claude 2026-12-20（Codex 二轮 2 条） |
| ai-referral-traffic-retail | 「AI 购物者转化率高出 X%」有四个 X，而 AI 流量的绝对份额一次都没公布过 | Adobe 2026-04-16 博客、2026-09 假日预测、2026-12-01 网络周战报 | 定义句只出现一次（点击链接），所以测的不是「AI 替人下单」；方向一年内从 −38% 翻到 +42% | 中 | 已完成 |
| hf-download-counts-drop | 模型库下载量七月以来掉四到五成，而计数规则一个字都没改 | 平台下载统计说明页 + transformers PR 47611 + Interconnects 12-15 | 断点由被计数的一方造成，没有公告也没有标记，且影响不均匀 | 高 | 已完成 |
| cloudflare-cpu-single-tenant | Cloudflare 把逾 86 亿美元 AI 合同拆成 79 亿美元单租户 CPU 基础设施与逾 7.5 亿美元云服务，并预计先投约 23 亿美元 | Cloudflare 2026-12-14 8-K https://www.sec.gov/Archives/edgar/data/1477333/000147733326000063/cloud-20261210.htm | 资本开支、交付违约折扣和客户集中风险都是硬代价；可核对市场是否把 AI 算力合同笼统当成 GPU，或把合同总额当成确定收入 | 高 | 已终审 Claude 2026-12-19（第 44 题，Codex 5 条） |
| memory-cost-demand-destruction | 存储短缺从涨价走向终端缩量，IDC 预测 2027 年手机与 PC 出货均双位数下降，Intel 也给出 PC 下行预期 | IDC 2026-12-02（经 Google News RSS 找到）https://news.google.com/rss/articles/CBMipgFBVV95cUxQbTZzcVM4Tnc0M2xna21laHlVRGVkajlBZWtXcDE3ZUt6OUJYdmY2NnpSM1M5em5DbmtmdVc4SjFMVkZ6cE1EenBMOUh5MjFfTXRmQ3JYMDBvNmpSYWVqVE5aSkFmNWJlVmZpMXlyQWkxY1lfQnhoQkp0MnBYWGNLUDZJWDFhTWw2MFpBVUY5c1ZPSEtMMm9NSGwwM2pabWhwaEFsLWJ3?oc=5 | 终端涨价和出货预期可和存储厂收入景气对照；必须先分清已发生的涨价与仍是预测的需求破坏 | 中 | 待做 |
| ercot-reclassification-construction-pause | Stampede 申请 Base Load、获临时 Studied Load，PUCT 10-14 已公开具名争议；12 月全面停工未坐实 | PUCT 60396 投诉 https://interchange.puc.texas.gov/Documents/60396_1_1692761.PDF ；Tom's Hardware 2026-12-11 https://www.tomshardware.com/tech-industry/data-centers/400-megawatt-texas-ai-data-center-pauses-construction-amid-uncertainty-about-electrical-grid-connection-operator-complains-of-unfair-ercot-reclassification-following-governor-abbot-moratorium | 合同、担保和施工有代价；Studied 不等于拒绝并网，等待 2027 年案卷结果和容量分配 | 高 | 已终审 Claude 2026-12-20（第 51 份；Codex 7 条，改后发布，27b05c8） |
