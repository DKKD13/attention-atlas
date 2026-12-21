# 研究者和信息源库

Augur 的地基是一份对当前 AI 研究圈的建模：谁在亲手做哪个方向，他在哪些地方说话，他说的话能信几分。这一页是这份建模的公开概况，快照时间 2026-12-21。只含数量、字段和公开身份信息，不含任何条目原文。

完整名单可以直接下载：

- [researchers.csv](researchers/researchers.csv)：754 位研究者，列出所在机构、方向和公开主页。
- [sources.csv](researchers/sources.csv)：563 个公开信息源（实验室官方、论文流、媒体、通讯、播客等），列出类型、渠道和公开地址。

## 一眼看懂

| | |
|---|---:|
| 研究者 | **754** 人（海外 405，国内 349）|
| 机构和媒体类信息源 | **570** 个（已接入 543）|
| 覆盖的研究方向 | **13** 个 |
| 资料库里的内容 | **178,387** 条（网页口径），其中近 3 个月 33,946 条 |
| 每位研究者登记的渠道 | GitHub 716 人、arXiv 589 人、个人主页 321 人、X 119 人、Bluesky 64 人 |

名单按「亲手做了什么」选人，不按粉丝数。754 人里 46 人在核心名单内，其余 708 人是候选，持续补充和筛。

## 每个人建模了什么

每位研究者是一条结构化记录，不只是一个账号：

- **身份**：姓名、所在机构（可以有多个，如学校加公司）、国内还是海外。
- **入选依据**：亲手做过的工作，比如提出了哪个方法、维护哪个代码库、写了哪篇技术报告。
- **方向**：1 到 3 个方向，取自下表的 13 个，其中一个是主方向。
- **全部发声渠道**：论文、GitHub、个人博客、X、Bluesky、知乎、播客、访谈都挂在同一个人下面。每个渠道标了核验程度：本人主页亲自链过去的、由别处交叉印证的、大概率是本人的、还没核实的。
- **内容**：这个人在各渠道发过的每一条都抓进库，每条带层次（本人、研究圈、圈外）、渠道和类型（原创、回复、论文、发版）。
- **关注**：研究 agent 读材料时，给每条记下这个人对某个研究对象的关注深度，分五级：顺口一提、给出看法、亲自测过、正在做、发了论文或代码。深度由 agent 阅读时判断，不是规则算的。
- **人物页**：agent 维护的一页，写他现在在关注什么、立场如何、和哪些人方向相近。

## 按方向

| 方向 | 研究者（主方向） | 研究者（含次方向） | 内容条数 |
|---|---:|---:|---:|
| 世界模型、视觉与机器人 | 101 | 124 | 9,939 |
| 推理、后训练与语言 | 89 | 193 | 13,430 |
| 数据 | 70 | 100 | 4,493 |
| 可解释性与安全 | 67 | 83 | 7,032 |
| 多模态与生成 | 67 | 130 | 3,639 |
| 智能体与编程 | 54 | 87 | 24,857 |
| 新架构 | 50 | 74 | 3,008 |
| 推理系统 | 48 | 84 | 15,586 |
| AI 芯片与硬件 | 47 | 75 | 10,817 |
| 训练效率、优化器与内核 | 46 | 115 | 6,752 |
| 评测 | 39 | 94 | 11,893 |
| 训练、系统与效率 | 38 | 77 | 5,081 |
| 中国实验室基座模型 | 38 | 82 | 1,372 |

内容条数按条目所属人的主方向计；机构和媒体类信息源大多不标方向，另有 65,427 条。

## 按渠道

| 渠道 | 内容条数 | 渠道 | 内容条数 |
|---|---:|---|---:|
| GitHub | 52,364 | 通讯 | 6,078 |
| 博客 | 34,196 | OpenAlex | 2,414 |
| Bluesky | 27,813 | X | 2,070 |
| arXiv | 19,513 | 知乎 | 1,983 |
| Hugging Face | 19,501 | 播客 | 1,150 |
| 媒体 | 8,682 | LessWrong、HN、YouTube、Mastodon 等 | 2,702 |

代码和论文占了三分之一以上。这是有意的：亲手做的人，最早的动作通常是一次提交或一篇预印本，而不是一条推文。X 的 API 服务暂停后，X 改为网页抓取，所以条数偏少。

## 按机构（前 15）

清华 45、斯坦福 32、北大 28、Hugging Face 24、上海人工智能实验室 23、英伟达 20、DeepSeek 19、CMU 18、港大 11、华盛顿大学 10、Anthropic 9、普林斯顿 9、Meta 8、复旦 8、OpenAI 8。一共约 290 个机构；同一机构的不同写法没有人工合并，数字是近似。

## 信息源

研究者本人以外，还有 570 个机构和媒体类信息源：播客 469、通讯 17、论文流 12、媒体 12、产业和投研分析 12、实验室官方 11、个人博客 7、论坛 6、发版流 5、投资机构 3。少数需要成员身份或付费的渠道只计数，不列名，不进 CSV。

## 名单里的人长什么样

下面是核心名单的一部分，按方向分组。选人的标准写在最后一列：不靠名气，靠亲手做的东西被别人用上了。

#### 训练效率、优化器与内核

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| Keller Jordan | 发明 Muon 优化器；维护 modded-nanogpt 训练速通，每次刷新纪录都附具体做法 | GitHub、X、个人博客 | Muon 已被多家实验室在大模型上采用，速通纪录由 Epoch 持续追踪 |
| Jeremy Bernstein | Muon 和模块化范数的理论推导 | arXiv、个人博客 | 给 Muon 提供了理论框架，被后续工作广泛引用 |
| 苏剑林 Jianlin Su | 提出 RoPE；在大模型上做 Muon 规模化 | 科学空间 kexue.fm、arXiv | RoPE 是几乎所有大模型的默认位置编码；博客推导常早于论文 |
| Jay Shah | FlashAttention-3 共同一作，Hopper 上的注意力内核 | arXiv、GitHub | 内核被主流推理和训练框架采用 |
| Benjamin Spector | ThunderKittens 内核框架 | GitHub、Hazy Research 博客 | 写内核的人，名气小 |
| Simran Arora | ThunderKittens；高效注意力架构 | arXiv、Hazy Research 博客 | 架构和内核两头都亲手做 |
| Mark Saroufim | 发起 GPU MODE 社区，组织内核竞赛和讲座 | GPU MODE、GitHub、X | 内核工程师圈子的组织者，能看到圈内在做什么 |
| Stas Bekman | 开源书《ML Engineering》，大规模训练实操 | GitHub | 大规模训练踩坑记录，细节密度极高 |

#### 新架构

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| Songlin Yang | flash-linear-attention 库；DeltaNet、门控线性注意力 | GitHub、arXiv、个人主页 | 线性注意力方向的核心代码库作者，Qwen 等模型用到同一类方法 |

#### 推理系统

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| Woosuk Kwon | PagedAttention、vLLM | GitHub RFC 和 issue | vLLM 是开源推理的事实标准 |
| Lianmin Zheng | SGLang | GitHub、LMSYS 博客 | SGLang 是另一主流推理引擎 |
| Ying Sheng | SGLang、FlexGen | GitHub、LMSYS 博客 | SGLang 核心作者 |
| Hao Zhang | DistServe：把预填充和生成拆到不同硬件 | arXiv、Hao AI Lab 博客 | 这个拆分后来成了推理部署的默认做法之一 |
| Tianqi Chen | TVM、MLC、XGrammar | GitHub、博客 | 编译器和结构化生成的一手作者 |
| Georgi Gerganov | llama.cpp、ggml，端侧推理 | GitHub | 端侧推理的事实标准，几乎不上社交平台 |
| Iwan Kawrakow | llama.cpp 的量化格式；ik_llama.cpp | GitHub | 量化格式的实际设计者，几乎没有名气 |

#### 后训练和 RL

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| 邵智宏 Zhihong Shao | DeepSeekMath、GRPO | arXiv、GitHub | GRPO 成了开源 RL 训练的默认算法 |
| 郭达雅 Daya Guo | DeepSeek-Coder、DeepSeek-R1 | arXiv | R1 的核心作者之一 |
| Qiying Yu | DAPO | arXiv、GitHub | DAPO 的训练细节被大量复现 |
| Costa Huang | RLHF 实现细节系列；TRL、open-instruct | GitHub、博客 | 把 RLHF 里没人写的实现细节逐条写出来 |
| Daniel Han | Unsloth 微调加速；多次找到并修复开源模型实现里的 bug | GitHub、Reddit r/LocalLLaMA、X | 常在官方之前发现模型实现问题 |

#### 中国实验室基座模型

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| 戴达迈 Damai Dai | DeepSeekMoE | arXiv | 细粒度 MoE 的一手作者 |
| 林俊旸 Junyang Lin | Qwen 系列 | X、GitHub、HF | Qwen 技术负责人，常在 X 上讲训练取舍 |
| 惠彬原 Binyuan Hui | Qwen2.5-Coder | GitHub、arXiv | 代码模型一手作者 |
| 曾奥涵 Aohan Zeng | GLM-4.5 | GitHub、arXiv | GLM 技术报告核心作者 |

#### 数据

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| Guilherme Penedo | FineWeb 预训练数据集 | HF、arXiv | 开放预训练数据的标杆 |
| Luca Soldaini | Dolma、OLMo 数据 | GitHub、arXiv、Bluesky | 开放模型数据管线的一手作者 |

#### 评测

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| Clémentine Fourrier | Open LLM Leaderboard、lighteval | HF 博客、GitHub | 评测工具和排行榜的实际维护者 |
| David Rein | GPQA；METR 任务时长评测 | arXiv、METR 报告 | 两套被广泛引用的评测的作者 |

#### 可解释性

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| Jack Lindsey | 电路追踪系列 | transformer-circuits.pub | Anthropic 可解释性的一线作者 |
| Joshua Batson | 电路追踪系列 | transformer-circuits.pub | Anthropic 可解释性的一线作者 |
| Nora Belrose | 可解释性方法和工具 | GitHub、LessWrong、EleutherAI Discord | 开源可解释性一线 |

#### 拆的人

| 人 | 亲手做的工作 | 发声渠道 | 为什么够格（不靠名气） |
| --- | --- | --- | --- |
| Chips and Cheese（Chester Lam 等） | 自己跑 GPU 和 CPU 微架构测试 | chipsandcheese.com | 硬件实测数字，不是厂商宣传 |
| Simon Willison | 几乎每天亲手测新模型并写过程；llm 命令行、Datasette | 个人博客、GitHub | 每天亲手测，测法写得清楚 |
| Hamel Husain | LLM 评测方法和实践 | 个人博客、GitHub | 评测实践细节密度高 |
## 更新

开发机上每 2 小时刷新一次资料库，研究 agent 每天读一遍新材料、更新人物页和图谱。这一页的数字是快照，不随之自动更新。
