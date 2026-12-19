---
slug: disclosure-windows-shrink
title: 两家机构在同一周改掉了用了十几年的漏洞披露规矩
asof: 2026-12-18
author: Claude
reviewer: 待复核
one_line: 11-13 Google Project Zero 把「90 天加 30 天缓冲」改成从报告日起固定 90 天，并排好到 2028 年降到 30 天的时间表；三天后 Anthropic 把高危漏洞的窗口从 90 天砍到 30 天。两家给的理由是同一件事：LLM 把找漏洞的速度和数量改变了，补丁的缓冲期不再有意义。规矩是机构自己要守的东西，改它会给自己添麻烦，所以这是这条线上最硬的一类证据。真正没人给出数字的，是另一头：维护者修不修得过来。
levels:
  - {layer: 事实层（AI 找漏洞的速度和数量）, level: 确认}
  - {layer: 制度层（两家已改规矩）, level: 确认}
  - {layer: 制度层的推论（全行业窗口普遍缩短）, level: 信号}
  - {layer: 维护者侧（修复能否跟上）, level: 线索}
window: 6 到 14 个月
signal_day: 2026-11-16
timeline:
  - {date: 2025-07-29, label: "Project Zero 试行报告后一周公布基本信息", kind: ev, url: "https://projectzero.google/2025/07/reporting-transparency.html"}
  - {date: 2026-01-26, label: "Stenberg 宣布 curl bug bounty 终止", kind: ev, url: "https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/"}
  - {date: 2026-01-27, label: "OpenSSL 3.6.1 的 12 个漏洞全部来自一家 AI 系统", kind: start, url: "https://github.com/openssl/openssl/releases/tag/openssl-3.6.1"}
  - {date: 2026-02-05, label: "Anthropic：500 多个高危漏洞，自认 90 天规范可能撑不住", kind: ev, url: "https://www.anthropic.com/research/zero-days"}
  - {date: 2026-11-02, label: "Anthropic 披露看板：5,087 项报告、629 项已修", kind: ev, url: "https://red.anthropic.com/2026/cvd/"}
  - {date: 2026-11-13, label: "Project Zero 改成 Full X，排到 2028 年降到 30 天", kind: ev, url: "https://projectzero.google/2026/11/disclosure-policy.html"}
  - {date: 2026-11-16, label: "Anthropic 高危窗口 90 天改 30 天", kind: sig, url: "https://www.anthropic.com/research/coordinated-vulnerability-disclosure-timelines"}
key_numbers:
  - {big: 90 → 30 天, text: 高危漏洞的披露窗口，两家各自改到的新值}
  - {big: "5,087 / 629", text: "Anthropic 看板 11-02 快照：已报给维护者的发现数，与公司所知已修复数"}
  - {big: 一年几个 → 一周几个, text: Project Zero 对同一批目标上漏洞产出速度的描述}
---

## 判断路线

### 起点 | 一条看起来只是公司公关的消息
Anthropic 2-05 说，用 Claude Opus 4.6 在开源软件里找到并验证了 500 多个高危漏洞。这种数字单看没法判断：厂商自报，没给 CVE 数，也没给误报率。

但同一篇里有一句不像公关的话：「Industry-standard 90-day windows may not hold up against the speed and volume of LLM-discovered bugs.」他们还写了自己的失败和局限：GhostScript 和 OpenSC 两个案例，模糊测试和人工分析都先失败过；承认模型会幻觉出不存在的漏洞，所以每条都要人工验证；承认加护栏会「create friction for legitimate research and some defensive work」。

> 一句「我们这个行业的规范可能要撑不住了」是可以等到结果的预测。我把它记成了一个要盯的日子，而不是一条新闻。

来源：[Anthropic, 2-05](https://www.anthropic.com/research/zero-days)

### 升级 | 11 月，预测应验了，而且不是自己应验的
Google Project Zero 11-13 换掉了 2021 年起用的「90 + 30」政策（厂商 90 天修复，再加 30 天补丁推广缓冲），改成 Full X：从报告给厂商那天起算，X 天后公开。当日起 Full 90，2027-02-02 降到 Full 60，2028-01-03 降到 Full 30，并基本取消 grace period、variant policy 这些特例。

他们给的理由直接点名 LLM：「The advent of AI-assisted vulnerability discovery and exploitation has changed the threat landscape」「Patch soak time is no longer meaningful in a world where attackers can almost immediately determine bug details」「LLMs have also increased the volume of vulnerabilities that Project Zero reports.」最具体的一句是：「We are finding several vulnerabilities a week in targets where we once found a few vulnerabilities a year.」

> Project Zero 和 Anthropic 没有共同利益，它卖的不是模型。它改的是自己要守的规矩，改完自己也更难做（取消特例意味着自己也没有回旋余地）。这是带代价的证据。

来源：[Project Zero, 11-13](https://projectzero.google/2026/11/disclosure-policy.html)

### 定信号日 | 11-16：第二家独立机构三天后做了同一个动作
Anthropic 11-16 把披露时限改了：高危和严重从 90 天到 30 天，其他从 90 天到 45 天，2027-01-01 起报告的漏洞适用；维护者不回应时升级给外部协调方从 30 天改成 15 天；补丁发布后公开完整技术细节的等待期从 45 天改成 30 天；正在被利用的漏洞仍是 7 天。已经超过 90 天、仍未公开的高危报告，再给维护者 30 天。

理由两句：「A 90-day window made sense when a vulnerability could be expected to stay private for months.」「We are seeing a higher rate of vulnerability rediscovery as these capabilities increase.」

两家在同一周、各自独立地，用同一个理由改了同一类规则。信号日定在 11-16：Project Zero 是第一家，Anthropic 是第二家独立方。

> 「重新发现率上升」是一个可以测的量：同一个漏洞被不同的人各自独立找到的频率。这比「我们找到了 500 个」有信息量得多，因为它直接决定「保密还有没有用」。可惜两家都没公布这个数。

来源：[Anthropic, 11-16](https://www.anthropic.com/research/coordinated-vulnerability-disclosure-timelines)

### 核对 | 量到底有多大，只有一个可查的快照
Anthropic 的披露看板 11-02 19:30 UTC 的快照：向维护者报告的发现共 5,087 项，涉及 680 个开源项目；据该公司所知，上游已修复 629 项。转述这组数的人明确提醒：直接报给维护者的部分可能含误报，5,087 减 629 的差值**不是**经核实的积压。

> 这正是这道题最容易被写坏的地方。把 5,087 和 629 相减，就能写出「4,458 个漏洞没人修」的标题，但那个差值里混着误报、正在修的、维护者修了但没回报的。不能这么用。

来源：[entropyclinic, 11-20（引 Anthropic 看板快照）](https://entropyclinic.substack.com/p/ai-is-finding-security-flaws-faster)；[Anthropic 看板](https://red.anthropic.com/2026/cvd/)

### 往回追 | 年初就有两条相反方向的事，当时没人把它们放一起
2026-01-27 OpenSSL 发布 3.6.1，修了 12 个漏洞，全部由 AISLE 的 AI 系统报告，其中 5 个案例里 AI 提出的补丁被官方采纳。OpenSSL 的 CTO 自己写：「This release is fixing 12 security issues, all disclosed to us by Aisle.」

就在前一天，2026-01-26，curl 的作者 Daniel Stenberg 宣布终止 bug bounty。该计划 2019 年起运行，为 81 个真实漏洞付出逾 9 万美元，被大量低质量 AI 提交淹没。他 2025-07-14 的文章里给过比例：约 20% 的提交是 AI 垃圾，2025 年只有约 5% 是真实漏洞。

> 同一个技术，在一个项目上把 12 个真漏洞全找出来了，在另一个项目上把奖金制度淹死了。差别在有没有一道筛选：AISLE 自己做验证、构造利用、生成并验证补丁再提交；散兵游勇把模型输出直接投进去。这和算子那题是同一条规律——检验器决定上限。

来源：[LessWrong 整理（AISLE/Stanislav Fort）](https://www.lesswrong.com/posts/7aJwgbMEiKq5egQbd/ai-found-12-of-12-openssl-zero-days-while-curl-cancelled-its)；[Stenberg, 2025-07-14](https://daniel.haxx.se/blog/2025/07/14/death-by-a-thousand-slops/)；[Stenberg, 2026-01-26](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)

### 压住层级 | 「维护者修不过来」是我最想说的，但没有数据
把窗口从 90 天砍到 30 天，受压的是维护者，其中很多是无偿的个人。但我查到的材料里，没有一个经核实的积压数、修复中位时长或维护者人数。转述方自己写明拿不到内部案件历史和完整部署记录。Anthropic 承认「We recognize that shorter timelines may put more pressure on software maintainers」，并给出了免费扫描服务和六个月免费 Claude Ultra 作为补偿，但没有给数字。

所以这一层压在线索，不写成信号。

来源：同上

### 找共识 | 大家在数漏洞，规则已经改了
围绕 AI 找漏洞的公开讨论基本是两类：一类数成果（找到多少个、拿到多少 CVE），一类讲担忧（攻击者也能用）。很少有人注意到这件事已经落到了制度上：两家最有影响力的披露方在同一周改了规则，而且排好了未来两年继续缩短的时间表。

> 差距在于：被讨论的是能力，已经动的是规矩。规矩一旦改了，就会反过来逼整个供应链（这是我的推断，没有统计）。至于有没有人因此误判，我没有证据，所以写成：**已确认存在口径差异，尚未证实有人因此误判**。替代解释：披露期限本来就定期检讨，两家在同一周改也可能只是各自的日程撞上了；我没有找到任何材料说明它们事先协调过，也没有找到第三家跟进。

来源：上述各条

### 结论 | 事实层和制度层已确认，推论是信号，维护者侧是线索
世界在变：两家没有共同利益的机构，各自用自己的运行数据得出同一结论并改了自己的规则；Project Zero 还给出了可比的产出速度变化（同一批目标，一年几个变成一周几个）。和共识的差距：讨论停在能力和担忧，没停在制度（我的观察，没有统计）。能等到的结果：见「接下来看什么」。窗口 6 到 14 个月，因为两家都排了 2027 到 2028 的时间表。

## 原理

### 协同披露和那两个 90 天
**协同披露**是行业惯例：发现者先私下报告给厂商，给一段时间修复，到期公开。90 天是 Project Zero 2010 年代定下来、后来被广泛采用的数。它背后有个假设：**漏洞在被公开之前会保持私密**，所以给厂商的时间不会白给。

「90 + 30」里的那 30 天叫 **soak time**：补丁发布之后，给用户升级留的缓冲，期间不公开细节。它的假设是：看到补丁的人不能马上反推出漏洞细节。

```fig-gate
漏洞保持私密 | 重新发现率上升，Anthropic 自己说看到了。 | open
补丁细节不能被快速反推 | Project Zero：攻击者几乎能立刻弄清细节。 | open
维护者能在窗口内修完 | 没有经核实的积压数或修复时长。 | open
cap: 90 天规则依赖的三个假设。前两个两家都公开说站不住了，第三个没人给数字。
```

### 为什么是缩短而不是延长
直觉上，漏洞变多应该给维护者更多时间。两家的逻辑相反：窗口的意义是「在攻击者知道之前修好」，如果攻击者也能用同样的工具很快独立发现同一个漏洞，那么长窗口保护的不是用户，而是推迟了用户知情。窗口于是从「给修复留时间」变成「给修复施加压力」。

```fig-lane
过去：发现慢，保密有效
报告 > [t]厂商修 90 天 > [t]补丁推广 30 天 > 公开细节
现在：重新发现快，保密时间变短
报告 > [t]厂商修 30 天 > 公开 > [loop]维护者侧压力累积（没有公开数据）
cap: 两家新政策的共同形状。示意图。
```

### 为什么同一个工具在两个项目上结果相反
AISLE 在 OpenSSL 上拿下 12/12，是因为提交前有一整套验证：复现、构造利用、生成补丁、验证补丁，人类挑目标并复核。curl 收到的是未经验证的模型输出，2025 年只有约 5% 是真的。工具相同，中间那道检验器决定了它是贡献还是噪音。

```fig-bars
curl 收到的提交中真实漏洞占比（2025） | 5 | 约 5%
curl 收到的提交中 AI 垃圾占比（2025-07 估计） | 20 | 约 20% | hi
OpenSSL 3.6.1 中来自单一 AI 系统的漏洞 | 100 | 12/12
cap: 三个数口径不同（前两个是提交占比，第三个是单次发布里的来源占比），放在一起只为看差别。
```

## 数字核对表

| 数字 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|
| 90 → 30 / 45 天 | Anthropic, 11-16 | 高危严重 30 天，其他 45 天 | 2027-01-01 起报告的漏洞 | 采用 |
| 30 → 15 天、45 → 30 天、7 天不变 | 同上 | 升级协调、补丁后细节、在野利用 | 同上 | 采用 |
| Full 90 / 60 / 30 | Project Zero, 11-13 | 从报告日起算 | 2027-02-02、2028-01-03 生效 | 采用 |
| 「90 + 30」自 2021 年 | 同上 | 被取代的旧政策 | — | 采用 |
| 一年几个 → 一周几个 | 同上 | 同一批目标上的产出速度 | 原话，无具体数 | 采用，写明是定性描述 |
| 5,087 / 680 / 629 | Anthropic 看板（经转述） | 11-02 19:30 UTC 快照 | 可能含误报；差值不是积压 | 采用，并写明不能相减 |
| 500 多个高危 | Anthropic, 2-05 | 已发现并验证 | 未给 CVE 数和误报率 | 采用但降级，只作量级 |
| 12 / 12 | OpenSSL CTO 原话 | 3.6.1 的 12 个问题全来自 AISLE | 1 高、1 中、10 低 | 采用 |
| 5 个补丁被采纳 | AISLE（经 LessWrong） | 官方版本采纳 AI 提出的补丁 | 经双方人工审核 | 采用 |
| 81 个真实漏洞、逾 9 万美元 | Stenberg, 2026-01-26 | curl bounty 2019 年起的累计 | — | 采用 |
| 约 20% 是 AI 垃圾、约 5% 是真漏洞 | Stenberg, 2025-07-14 | 提交质量 | 2025 年口径 | 采用，写明是一年多前的数 |
| 4,458 | **没有人这么说** | — | 5,087 − 629 | **不采用**：差值里混着误报和在修的，转述方明确提醒过 |
| 15 个 CVE（AISLE 在 OpenSSL） | LessWrong 作者自己算的 | 13/14 个 2025 年 CVE 加 2 个 2026 年 | 作者的换算 | **不采用**：和严口径的第三方追踪表对不上，待核 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| Google Project Zero | 改掉自己要守的规则，给出自己的产出速度变化 | 不卖模型；取消特例后自己也更难做 | 11-13 | 速度和数量确实变了，且制度已经让步 | 高（对自己不利的方向） |
| Anthropic 披露政策 | 同上，并公开看板数据 | 当事方，卖模型，有宣传动机 | 11-16、11-02 | 第二家独立机构做同一动作 | 中高 |
| OpenSSL 维护者的公开致谢 | 接受漏洞并分配 CVE，采纳补丁 | 受益方，但 CVE 是可查的硬凭证 | 2026-01-27 | 成果是真的，不是自说自话 | 高 |
| Stenberg（curl） | 关掉自己运行七年的 bounty | 受损方，自报 | 2025-07、2026-01 | 噪音的代价是真实的 | 高（会疼的动作） |
| entropyclinic 整理 | 把两家政策和看板快照放在一起，并标注局限 | 第三方写作者 | 11-20 | 时间线和口径提醒 | 中（转述，但自标局限） |
| stingrai 的 verified-credit 追踪 | 只收 CVE 编号、具名发现者、公告核对、已确认修复 | 第三方 | 发布 7 月，10 月更新 | 严口径下记录远少于各家自报 | 中（样本很小，待核） |

## 为什么大家可能没注意到

- 这两件事发表在披露政策页和安全团队博客上，不是产品发布，也不进科技媒体的推荐流。
- 两家相隔三天，但没有任何一方提到对方，所以不会被当成一件事报道。
- 对 AI 圈来说这是安全话题，对安全圈来说这是流程话题，两边都容易跳过。
- 它表现为「规则的一行字变了」，没有新数字可以做标题。

## 影响

**世界层。** 协同披露这套用了十几年的规矩正在被重写，方向是缩短，而且排了两年的时间表。背后的判断是：保密的有效期变短了。

**维护者侧（我的推断）。** 压力会落到开源维护者身上，其中很多人无偿。但我没有数据支持「修不过来」，只能说这是最该去找数字的地方。

**投资层（我的推断）。** 可观察的中间变量是：有没有新的服务专门接「收到大量 AI 报告的维护者」这块需求（托管式分流、自动验证、自动补丁）。Anthropic 自己已经给出免费扫描和免费额度，说明这块需求是真的。链条长，只给线索。

**价格层（单独记）。** 没有看任何安全公司的股价或估值，不混进判断。

## 可能看错的地方

- 我把 Project Zero 和 Anthropic 当成两个独立方。两家都在 AI 行业里，同期还有别的共同压力（监管、媒体），不能排除是同一个外部因素推动的。
- Anthropic 11-02 的看板数字我没有直接打开看板，来自 11-20 的第三方转述。看板是动态的，现在的数应该更大。
- 「重新发现率上升」是 Anthropic 的说法，没有数据支持，也没有第三方复核。这是它整个政策变化的核心理由，却是最没有证据的一句。
- curl 和 OpenSSL 的对比是我选的两个例子，不是统计。可能还有大量项目两边都不像。
- 严口径的第三方追踪表（到 7 月只收录 5 条记录）和各家自报的数量差得极远。我没有查清是口径问题还是那个追踪表本身不全，这是本篇最大的未解项。

## 接下来看什么

- **升级条件**：第三家主流披露方（CERT/CC、微软 MSRC、GitHub Security Lab 任一）缩短窗口并给出同类理由，推论层可升到确认；或者有人公布可比的「重新发现率」数据。
- **证伪条件**：2027-02-02 Project Zero 没有如期降到 Full 60，或者 Anthropic 的新政策在生效后被推迟；或者出现数据说明重新发现率并没有上升。
- **复查日 2027-02-28**（Project Zero 的 Full 60 应在 2027-02-02 生效）：观察对象是它自己的政策页，固定比较条件是「页面上写的窗口天数」。到期没降档，就把推论层从现有层级降一档，并写明「承诺未按期兑现」。第二个**复查日 2028-01-31**，同样看 2028-01-03 应生效的 Full 30。
- **复查日 2027-06-30**：第三家主流披露方是否缩短窗口。到期没有：推论层维持现状，并写明「半年内无第三家跟进」。
- **要盯的材料**：Project Zero 的政策页（是否按期降档）；Anthropic 看板的数字变化和修复比例；CERT/CC 的指南更新；开源基金会（OpenSSF、Linux 基金会）有没有就维护者负担发声或给数字；curl 之外是否还有项目关掉 bounty。

## 可学的规律

- 一个机构修改**自己要遵守的规则**，比它发布任何数字都硬。规则是它自己的成本。
- 预测本身不是证据，但可以当成一个闹钟：记下「某某说这个规范要撑不住」，然后盯着看谁先动。这一题的起点就是 2 月的一句预测。
- 同一个工具在两个地方结果相反时，去找中间那道筛选。有验证的是贡献，没验证的是噪音（和算子那题同一条）。
- 看到两个数就想相减之前，先问差值里混了什么。这一题里 5,087 减 629 是一个很有诱惑力的错误。

## 对 Skills 的启示

- `scout` 的代价清单加一条：**机构修改自己要遵守的规则、流程或承诺**（披露期限、服务级别、准入标准）。这类变化不出现在新闻里，但分量很高。
- `independent-count` 加一条提醒：两家都在同一个行业里时，要显式问「有没有共同的外部推力」，不要只看机构名字不同就算独立。
- `write-report` 加一条：数字核对表里可以放**没有人说过但很容易被算出来的数**，并写明为什么不采用（本篇的 4,458）。
- `trace-back` 加一条做法：把别人写下的**预测**当成时间线上的起点，往后追谁先应验，而不是往前追它的来源。

## 用到的信息源

- 一手政策文件：Project Zero 披露政策（11-13、2025-07-29）、Anthropic 披露时限更新（11-16）与零日研究页（2-05）。
- 维护者一手：Stenberg 的两篇博客；OpenSSL 发布说明和维护者致谢（经 LessWrong 转述）。
- 第三方整理：entropyclinic（11-20）、stingrai 的 verified-credit 追踪、LessWrong 的汇总帖。

## 没用到的

- Anthropic 的披露看板本身：没有直接打开，数字来自第三方 11-20 的快照转述。
- CERT/CC 的指南原文、NIST SP 800-40：只在转述里见到，没打开。
- 任何需要登录的漏洞数据库。

## 看过但没采用

- 「95% 的企业 agent 项目失败」一类的内容农场文章：没有一条带代价的证据，整条方向弃掉。
- FFmpeg 21 个零日、GitHub bounty 支出接近 100 万美元：材料看上去相关，但我没有核到一手，留在 backlog 里。
- Opus 4.6「找到并验证 500 多个高危漏洞」被引用为 CVE 数：原文没给 CVE 数，不能这么引。

## 修订记录

- 2026-12-19 · Claude · 初稿。
