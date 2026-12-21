# Augur

> Augur 是古罗马的占卜官，看鸟怎么飞，在事情发生之前读出征兆。我们做的是同一件事：看最懂技术的人往哪里使劲，在共识形成之前读出信号。

**从最懂技术的人当中，比市场更早看见 AI 研究的变化。**

![Augur 的架构：信息源、研究员资料库、每天的收件箱、研究 agent、图谱和信息探索，最后作为插件嵌在 DSH 对话旁边](docs/readme/arch.png)

一件事上了头条、进了卖方报告时，最早动手做它的研究者往往几个月前就在讨论了。Augur 让 agent 每天读完 754 位一线研究者在全网发的每一条，把变化追到技术本质，只把值得跟进的信号交给你。

## 五条设计原则

1. **信号来自最懂的人。** 热度只说明大家在讲什么。最早知道变化的，是亲手训练模型、写内核、跑实验的人。
2. **信息源要丰富，但必须系统分级。** 论文、代码、博客、播客、论坛、中文社区都收；每条按来源角色和可信度分级，模型读懂内容后的判断优先。
3. **靠模型的大窗口发现联系。** 不用关键词和阈值，当天材料、图谱和历史档案整个交给模型；程序只搬运和逐字核对引文。
4. **结论先行，渐进披露。** 每页先给判断和数字，细节收起，每句事实都能点回原文。
5. **原生插件，自然语言交互。** Augur 嵌在 agent 对话旁边，一句话就能翻页、筛选、打开原文；关键决定由你点头。

<details>
<summary>展开：落到流程里的九条做法，和每条反对的做法</summary>

<img src="docs/readme/principles.svg" alt="九条做法：第一性原理、只认一手发声、先写死定义、判断交给模型、流程写成 Skills、深度优先、换模型复核、每步留档、写给人看；每条旁边写着它反对的做法" width="860">

</details>

## 上手

运行需要 DeepSeek Harness（DSH）0.2.x、Node 24 以上。

```sh
git clone https://github.com/DKKD13/attention-atlas
cd attention-atlas/plugin
dsh plugin --profile <你的 profile> add "$(pwd)"
dsh --profile <你的 profile>
```

点左侧导航的「Augur」看整页，也能在对话右侧栏选「Augur 研究面板」边聊边看。仓库只放代码，数据留在你机器上。怎么构建见 [开发说明](docs/DEVELOPING.md)。

### 1. 概览：这次运行读到了什么

AI 写的运行总结在最上面，下面是按高、中、低排的信号。

![概览](docs/readme/overview.gif)

### 2. 一条信号：先结论，再原理和材料

| 结论和要点 | 变了多少 |
|---|---|
| <img src="docs/readme/signal-head.png" width="400"> | <img src="docs/readme/signal-chart.png" width="400"> |
| **材料：谁做了什么，原文怎么写** | **推导过程：每一步怎么确认** |
| <img src="docs/readme/signal-materials.png" width="400"> | <img src="docs/readme/signal-steps.png" width="400"> |

<details>
<summary>其余各节：时间线、原理、影响、可能看错的地方、接下来看什么</summary>

<img src="docs/readme/signal-timeline.png" width="720" alt="时间线">
<img src="docs/readme/signal-principle.png" width="720" alt="原理">
<img src="docs/readme/signal-impact.png" width="720" alt="影响">
<img src="docs/readme/signal-risks.png" width="720" alt="可能看错的地方">
<img src="docs/readme/signal-next.png" width="720" alt="接下来看什么">

</details>

### 3. 追到原文：背后是一份对 AI 研究圈的建模

每句话都能点回资料库原文。资料库按人建模：机构、亲手做过什么、方向、全部发声渠道和核验程度。

![从概览点进一条信号，点角标到来源台账，再打开 arXiv 原文](docs/readme/signal-to-source.gif)

[高清视频](docs/readme/signal-to-source.mp4)

<img src="docs/readme/library.png" width="860" alt="研究者和信息源库：754 位研究者、570 个信息源、13 个方向">

| 研究员页：每人近 14 天的话题和变化 | 关注轨迹：近 28 天每天的条数 |
|---|---|
| <img src="docs/readme/researchers.png" width="420"> | <img src="docs/readme/researchers-track.png" width="420"> |

完整名单见 [研究者和信息源库](docs/RESEARCHERS.md)。

### 4. 图谱：看信号怎样慢慢长出来

拖动时间轴，回到过去任何一天。

![图谱](docs/readme/map.gif)

[高清视频](docs/readme/map.mp4)

### 5. 在对话里追问

页面上任何一段都能「在对话中继续研究」，变成引用卡，改好再发。agent 知道你在看哪一页，能直接替你翻过去。

![在对话里问最值得跟的信号，agent 在右边打开它](docs/readme/agent-chat.gif)

[高清视频](docs/readme/agent-chat.mp4)

| 你说 | 它做什么 |
| --- | --- |
| 「最近有什么信号？」 | 列出信号和近期运行，每条带出处 |
| 「这条的依据里哪些是论文和代码？」 | 把资料库筛到这条信号引用的一手材料 |
| 「把 12-15 这天再跑一遍」 | 起草运行计划，你点「确认启动」才开始 |

## 核心概念

| 概念 | 定义 |
| --- | --- |
| **研究者** | 一手技术判断的生产者：亲手做技术的人，和亲手把别人的技术拆开看的人。高管和官方博客单列为「官方表态」。 |
| **研究对象** | 一件具体的技术事情，细到工程做法。「推理」太粗，「把 prefill 和 decode 拆到不同硬件」才算。 |
| **关注** | 一个人把真实精力花在一个研究对象上，从浅到深：顺口一提、给出看法、亲自测过、正在做、发了论文或代码。 |
| **信号** | 研究圈对一个研究对象的看法或投入发生了移动，带高、中、低优先级。第二个独立团队测出同一变化的那天是**信号日**。 |

## 怎么做到的

- **找人看亲手做了什么，不看名气。** 比如设计 llama.cpp 量化格式的 Iwan Kawrakow 几乎只在 GitHub 发言，苏剑林博客里的推导常比论文早。最优先找独立验证过别人成果的人：黎曼猜想机器证明那条，关键的四个人一个都不在原名单里。
- **原文全文，一条不挑。** 每个人各渠道公开的内容全都抓下来，不总结也不截断；登录态抓到的内容和付费报告只存本机。X 的 API 暂停后，改用只读、限速的网页抓取。
- **两层发信号，用回放检验。** 规则层按天自动更新「研究者 × 主题」映射，研究 agent 读原文、写信号页。按时间回放 11-01 到 12-12，规则层给出 6 条信号，跨研究者规则触发 0 次，可见「整个圈子在移动」得靠 agent 层补。
- **每条信号上线前，由 Neon 按小节重写，** 数字、人名、链接、原句一个都不能改。

一条材料要过四道关才写成信号：是不是研究者的一手判断，算不算一次关注，整个圈子变没变，三条腿是否都有证据。

<img src="docs/readme/goal-gates.svg" alt="一条材料过四道关才写成信号：一手判断、算一次关注、圈子在变、三条腿都有证据" width="860">

写成之后，每条信号走同一条交付流水线：逐字核对、换模型独立复核、修订、链接收敛、通顺改写、渲染交付。复核判撤回的不交付。

<img src="docs/readme/pipeline.svg" alt="从研究员资料库到交付：预分拣、并行挖掘、六步交付流水线、人工核对后上线" width="860">

找人分级细则、回放明细、误报漏报和系统结构都在 [方法](docs/METHOD.md)。

## 现在到哪一步了

- 研究 agent 按天回放 11-24 到 12-14，跑了 21 次，图谱现有 88 个研究对象。信号正按新写法逐条重写。
- 资料库收录 754 位研究者，扩充后的名单还没全接入研究 agent 收件箱。
- 目前界面只有中文，也只能在 DSH 运行。

另见：[插件说明](plugin/README.md) · [地址和接口](docs/PLUGIN.md) · [MIT 许可证](LICENSE)
