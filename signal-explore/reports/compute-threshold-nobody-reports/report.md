---
slug: compute-threshold-nobody-reports
title: 写进法律的算力门槛：要通知、要备存，但没有一条要求向公众公开那个数
asof: 2026-12-19
author: Claude
reviewer: Codex（退回重做）→ Claude 终审
one_line: 欧盟按 10^25 次运算、加州纽约伊利诺伊按 10^26 次运算，把训练算力变成了法律分类。初稿把「向监管报送」和「向公众公开」混成了一件事，这里拆成四件：向委员会通知（欧盟第 52 条第 1 款）、备存技术文件并应要求提供（第 53 条第 1 款 (a)，附件十一）、向公众公开、监管方公布名单（第 52 条第 6 款）。前两件有法定义务；第四件条文规定了，本轮没有找到已公布的名单；第三件在我读过的材料里没有。初稿说「公开的算力数全是第三方估算」，不成立：开发方自己公布过（GPT-3 论文附录 D 的 3.14E+23，以及 Llama 3 论文摘要里高于欧盟门槛的 3.8×10^25，后者是训练预算口径）。第三方计数里的 4 个与 Epoch 投影的约 10 个，单位不同，差额不能解释成披露缺口。信号日撤回。
levels:
  - {layer: 制度层（算力门槛已成法律分类）, level: 确认}
  - {layer: 向监管方通知、备存并应要求提供, level: 确认（欧盟第 52 条第 1 款、第 53 条第 1 款 (a)）}
  - {layer: 监管方公布名单, level: 空白（第 52 条第 6 款有义务，本轮未找到已公布的名单）}
  - {layer: 法律要求向公众公开算力数值, level: 待检验（读过的材料里没有；美国三州法条未逐条打开）}
  - {layer: 「公开的算力数全是第三方估算」, level: 不成立（开发方自己公布过）}
  - {layer: 计数层（有几个模型跨过门槛）, level: 不定级（模型记录、训练运行、法律认定是三种单位）}
  - {layer: 共识差距这条腿, level: 不成立}
  - {layer: 投资与合规层, level: 线索}
window: 6 到 12 个月
signal_day: 未定
timeline:
  - {date: 2025-02-17, label: "Grok-3 成为数据集里第一个被估算超过 10^26 的模型（Epoch 数据集的发布日；投影报告原文只写 February 2025，没有给日）", kind: start, url: "https://epoch.ai/publications/model-counts-compute-thresholds"}
  - {date: 2025-08-02, label: "欧盟 AI 法第五章适用：通知与技术文件义务开始", kind: ev, url: "https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-52"}
  - {date: 2025-09-29, label: "加州 SB 53 签署：前沿模型 = 训练超过 10^26 次运算（含微调、强化学习）", kind: ev, url: "https://legiscan.com/CA/text/SB53/2025"}
  - {date: 2025-12-19, label: "纽约 S6953B 签署（chap.699）", kind: ev, url: "https://kpmg.com/kpmg-us/content/dam/kpmg/pdf/2026/state-ai-safety-laws-ca-ny-and-il-reg-alert.pdf"}
  - {date: 2026-03-27, label: "纽约修正案 S8828 签署", kind: ev}
  - {date: 2026-07-06, label: "伊利诺伊用 10^26", kind: ev, url: "https://www.skadden.com/insights/publications/2026/07/illinois-enacts-ai-safety-law-becoming-first-state"}
  - {date: 2026-12-01, label: "FourWeekMBA 页面：按数据集计 10^25 以上 26 个、10^26 以上 4 个，自称下限", kind: ok, url: "https://fourweekmba.com/ai-sacks-calls-anthropics-ai-bar-100x-too-low-26-models-pass/"}
  - {date: 2027-08-02, label: "欧盟第 111 条第 3 款：2025-08-02 前已上市模型的提供方合规期限", kind: ev, url: "https://cambridge-commentary.ai/article-52/"}
key_numbers:
  - {big: "10^25 对 10^26", text: "欧盟与美国三州的门槛。数不同证明不了独立，数相同也证明不了复制"}
  - {big: "546 / 1,102", text: "第三方数据集里有算力估计的模型，不到一半（49.5%）；2026 年 103 个里 77 个没有估计"}
  - {big: 4 种, text: "通知、备存并应要求提供、向公众公开、监管公布名单。法律对前两种有义务，第三种在读过的材料里没有"}
---

## 判断路线

### 起点 | 法律把训练算力变成了分类
加州、纽约、伊利诺伊三部前沿模型法共用同一组门槛：训练超过 10^26 次运算的基础模型，加上含关联方上年度总营收超过 5 亿美元的开发者（[三州对照表](https://kpmg.com/kpmg-us/content/dam/kpmg/pdf/2026/state-ai-safety-laws-ca-ny-and-il-reg-alert.pdf)）。欧盟用 10^25。这一题问：**这个数要报给谁、谁能看到。**

### 拆开 | 「报」有四种，初稿混成了一种
初稿标题「没有人必须报」，正文又写欧盟有两周通知义务，把「向监管报送」和「向公众公开」混在一起。拆开：

| 动作 | 依据 | 对象 | 本轮状态 |
|---|---|---|---|
| 通知 | 欧盟第 52 条第 1 款：满足第 51 条第 1 款 (a) 项后，或一旦知道将会满足，"without delay and in any event within two weeks" 通知委员会 | 欧盟委员会 | 有法定义务 |
| 备存并应要求提供 | 欧盟第 53 条第 1 款 (a)："draw up and keep up-to-date the technical documentation of the model … which shall contain, at a minimum, the information set out in Annex XI"，应要求提供给 AI 办公室与成员国主管机关。**附件十一 Section 1 第 2(d) 项逐字点名了算力**："(d) the computational resources used to train the model (e.g. number of floating point operations), training time, and other relevant details related to the training;"（复核在本机取到，我未自开） | 监管方 | 有法定义务 |
| 向公众公开 | — | 公众 | 读过的材料里没有这样的义务 |
| 监管方公布名单 | 欧盟第 52 条第 6 款：委员会须确保公布系统性风险模型名单并保持更新，不妨碍知识产权与商业机密 | 公众 | 条文规定了；本轮没找到已公布的名单 |

名单也要说准：它是**被认定为有系统性风险的模型名单**，不是算力实耗表。即使公布了，也不会给出每个模型用了多少算力。

美国三州：加州 SB 53 §22757.11 把前沿模型定义为训练超过 10^26 次整数或浮点运算的基础模型，(i)(2) 把原始训练、其后的微调、强化学习及其他实质修改都计入（转述，[法案页](https://legiscan.com/CA/text/SB53/2025)）。三部法要求的公开材料（前沿 AI 框架、透明度报告等）里要不要写出算力数值，我只读了条款梳理与这一条定义，其余法条没有逐条打开，所以「法律要求向公众公开算力数值」这一层写**待检验**，不写「没有」。

### 撤回 | 「公开的算力数全是第三方估算」
初稿写「本轮找到的由开发方自己公布的训练算力数值：0 份」，并把「开发方第一次自己披露」列为升级条件。这不对：OpenAI 的 GPT-3 论文 arXiv v4 目录里有附录 D「Total Compute Used to Train Language Models」（第 46 页），就是开发方自己公布的各模型训练算力。附录表格我这一侧读不到（文本在附录之前截断），下面用的是 **Mac 本机文件** reviews/evidence/compute-threshold-nobody-reports-20261220/（https://arxiv.org/pdf/2005.14165v4 ，取得 2026-12-19T17:28:24Z，HTTP 200，6,768,044 字节，sha256 97fd272f1fdfc18677462d0292f5fbf26ca86b4d1b485c2dba03269b643a0e83，第 46 页）：表 D.1 里 GPT-3 175B 一行为 Total train compute **3.64E+03 PF-days**、**3.14E+23 flops**，参数 174,600 百万、训练 token 3,000 亿。这比 10^26 低约两个半数量级。附录开头另有一句口径限定："As a simplifying assumption, we ignore the attention operation, as it typically uses less than 10% of the total compute for the models we are analyzing."——开发方自己公开的数也带口径。开发方自报算力这件事早就发生了，那条升级条件移出。

**而且门槛以上的也有。** 只举 GPT-3 会让人以为「过了门槛的模型没有一家自报」：Llama 3 论文 v3 的摘要自己写 "our flagship language model was pre-trained using 3.8×10^25 FLOPs, almost 50× more than the largest version of Llama 2"（复核在本机取到，我未自开），这已经高于欧盟的 10^25。要写清口径：§3.2 把这个数称作 "our training budget"，是开发方给出的训练预算口径，**不是经审计的法定累计实耗**，两者不能当成同一件事。

另记一条较近的线索：FourWeekMBA 一页转述 Anthropic 联合创始人 Sam McCandlish 2026-12-04 在 X 上说，Anthropic 2026 年发布的大多数 Claude 模型（包括前沿模型）训练算力低于 1e26 FLOPs，"In many cases they used considerably less."，没有给逐个模型的数（[转述页](https://fourweekmba.com/ai-anthropic-most-2026-claude-models-used-under-1e26-flops/)，原帖本轮未开）。这是开发方对「在不在门槛之上」的定性自述，不是数值。

### 核对 | 第三方计数：作者、日期、覆盖率都要改
初稿引的 26 / 4 / 0 与 546 / 1,102、77 / 103，数能核到，但出处挂错了：它们出自 **FourWeekMBA** 的页面（[链接](https://fourweekmba.com/ai-sacks-calls-anthropics-ai-bar-100x-too-low-26-models-pass/)，页面未署作者，复核记为 2026-12-01，内容涉及 11-30 的事件），不是 Epoch 的数据集页面。页面原句（以下引文取自网页工具转出的文本，直取 HTML 是 JS 挑战页）："Of 1,102 models, 546 carry a training-compute estimate."；"26 sit at or above 10^25, from 17 organisations; 4 sit at or above 10^26; none reaches 10^27."；Epoch "has no compute estimate for 77 of the 103 models it lists for 2026."；"The counts are a floor, not a census."

初稿写「一半多一点的模型才有算力估计」，算反了：546 / 1,102 = 49.5%，**不到一半**。

「下限」也要说准：缺估计的模型会造成漏计，但有估计的那些本身带误差。Epoch 自己两处说法不完全一致，并排记（均为 Mac 本机文件，2026-12-19 取得，HTTP 200）：

- 数据页 FAQ「How accurate is the data?」："'Confident' records are accurate within a factor of 3x, 'Likely' records within a factor of 10x, and 'Speculative' records within a factor of 30x, larger or smaller."
- 文档页「Estimating confidence」："the confidence statuses specify the following bounds as 90% confidence intervals: Confident - ±3x (~0.5 orders of magnitude). Likely - ±10x (1 order of magnitude). Speculative - ±31x (~1.5 orders of magnitude)."

一处写 30x、一处写 ±31x，只有文档页说明是 90% 置信区间。所以门槛附近的估算值可能落在门槛两侧，这个计数**不是严格下界**，只是「已估到的那部分里的计数」。

### 改判 | 「4 对约 10」不能拿来量披露缺口
Epoch 2025-05-30 的投影（[报告](https://epoch.ai/publications/model-counts-compute-thresholds)）数的是**独立训练运行**："involve a distinct training run exceeding some compute threshold"；后训练不另计，例如 DeepSeek-R1 与 V3 只算一个；报告自己说有的政策框架会把每个部署变体分开算，那样口径会更宽。

所以三种东西单位不同：

| 数 | 单位 | 来源 |
|---|---|---|
| 4（≥10^26） | 数据集里有估计的**模型记录** | FourWeekMBA 按 Epoch 数据集自行计数 |
| 约 10（2026 年中位投影） | **独立训练运行** | Epoch 投影，2025-05-30 发表 |
| 法律认定的模型 | 按各法定义（加州把微调、强化学习也计入） | 尚无公布 |

初稿把 4 与约 10 的差额解释成「披露缺口」，撤回。

### 撤回 | 信号日 2025-09-29
初稿的推理是「欧盟 10^25、加州 10^26，数值不同，所以是两次独立判断」。数相同证明不了复制，数不同也证明不了独立；而且立法选门槛不是对「有几个模型跨过门槛」的测量。信号日改**未定**。

### 改正 | 纽约的日期
纽约签署日初稿写 2025-12-16，应为 **2025-12-19**（州长办公室当日新闻稿，我在 state-ai-laws-enacted-count 终审时已开；S6953B 的 Actions 栏 "signed chap.699" 为复核核到，nysenate.gov 我这一侧不可用）。另补已签署的修正案 **S8828（2026-03-27）**。这与 [state-ai-laws-enacted-count](state-ai-laws-enacted-count.html) 那份报告的日期一致。

### 改正 | 「转到后训练就能绕开门槛」不是统一成立
初稿在影响里说「若训练算力转向后训练或推理期，三个州会同时失准」。加州 §22757.11(i)(2) 已把微调、强化学习等实质修改计入算力，所以把算力挪到后训练，在加州并不能统一绕开门槛；推理期算力是否计入是另一个问题。

### 找共识 | 不成立
2026-11-30 前后关于门槛高低的公开争论，本轮只读到 FourWeekMBA 的二手整理，原帖与原文都没打开。初稿写了「讨论几乎都停在第 1 款」这类没有样本的传播断言，删掉；也删掉了「二手页面时间戳前后矛盾」的判断（跨日读取的二手材料不能这样判），以及对争论一方职务的描述（是否在任本轮没核）。没有找到把下限读成普查、并据此作出判断的原句，共识腿**不成立**。

### 分开层级
- **制度层**：确认。
- **通知、备存并应要求提供**：确认。
- **监管方公布名单**：空白。
- **法律要求向公众公开算力数值**：待检验。
- **「公开的数全是第三方估算」**：不成立。
- **计数层**：不定级。
- **共识腿**：不成立。
- **投资与合规层**：线索。

## 原理

### 一个触发义务的量，和一个外部能核验的量
训练算力等于硬件数量 × 单卡速度 × 训练时长 × 利用率。开发方自己知道；外部只能反推。法律用它做分类时，可以要求向监管方通知（欧盟第 52 条）、要求备存待查（第 53 条）、由监管方主动认定（第 52 条第 4 款），或公布名单（第 52 条第 6 款）。这些都不等于向公众公开数值。

```fig-gate
门槛写进了法律 | 欧盟 10^25；加州、纽约、伊利诺伊 10^26。 | done
向监管方通知 | 欧盟第 52 条第 1 款：两周内。 | done
备存并应要求提供 | 欧盟第 53 条第 1 款 (a)，附件十一。 | done
监管方公布名单 | 第 52 条第 6 款有义务；本轮未找到已公布的名单；名单不是算力实耗表。 | open
向公众公开算力数值 | 读过的材料里没有这样的义务；美国三州法条未逐条打开。 | open
cap: done 表示有法定义务，open 表示本轮没有拿到或没有核清。
```

## 数字核对表

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 10^25 | 欧盟门槛 | **第 51 条第 2 款**（不是第 1 款 (a) 自己列数） | 原文 "A general-purpose AI model shall be presumed to have high impact capabilities pursuant to paragraph 1, point (a), when the cumulative amount of computation used for its training measured in floating point operations is greater than 10^25…" | 经网页工具文本核到（直取返回 429；我这一侧的网络禁 EUR-Lex 与 artificialintelligenceact.eu，本轮也无法自开）；复核核到、我未自开 | 采用 |
| 两周 | 通知期限 | 第 52 条第 1 款 | "without delay and in any event within two weeks" | — | 采用 |
| 第 53 条第 1 款 (a) | 备存义务 | 服务台 | "draw up and keep up-to-date the technical documentation of the model" | 应要求提供 | 采用 |
| 2027-08-02 | 合规期限 | 第 111 条第 3 款（原文已核） | "Providers of general-purpose AI models that have been placed on the market before 2 August 2025 shall take the necessary steps in order to comply with the obligations laid down in this Regulation by 2 August 2027." | 不是委员会公布名单的截止日 | 采用，写明对象 |
| 10^26 | 加州门槛 | SB 53 §22757.11 | 含微调、强化学习等（(i)(2)） | — | 采用 |
| 26 / 4 / 0 | 模型记录计数 | FourWeekMBA | "26 sit at or above 10^25 … 4 sit at or above 10^26; none reaches 10^27." | 自称下限；估算带倍数级误差。原文是从网页工具转出的文本取到的，直取 HTML 返回 JS 挑战页 | 采用为已估部分的计数 |
| 546 / 1,102 | 覆盖率 | 同上 | "Of 1,102 models, 546 carry a training-compute estimate." | 49.5%，不到一半 | 采用 |
| 77 / 103 | 2026 年缺估计 | 同上 | "no compute estimate for 77 of the 103 models it lists for 2026" | 基数与上一行不同 | 采用 |
| 约 10（2026）/ 约 30（2027 年初）/ 80（2028）/ 235（2030，中位情景；同报告另写「2030 年初超过 200 个」） | 投影中位数 | Epoch 2025-05-30 | 独立训练运行，后训练不另计 | 投影，不是观测 | 采用，不与 4 相减 |

## 独立来源

按命题拆：

| 命题 | 来源 | 说明 |
|---|---|---|
| 门槛与义务的条文 | 欧盟服务台、剑桥评注、加州法案页、律所梳理 | 条文本身各自是原件或其转述 |
| 有几个模型跨过门槛 | Epoch 数据集（FourWeekMBA 计数）与 Epoch 投影 | 同出 Epoch，算一个数据源、两种方法 |
| 开发方自报 | GPT-3 论文附录 D 表 D.1（3.14E+23 flops，低于两条门槛）；Llama 3 论文 v3 摘要（3.8×10^25 FLOPs，高于欧盟门槛，口径是 "our training budget"）；McCandlish 的 X 帖（经转述） | 前两者各自是开发方原件（GPT-3 为 Mac 本机文件已核，Llama 3 为复核核到、我未自开）；最后一项只是定性，原帖要登录未开 |

## 为什么大家可能没注意到
- 「通知监管方」和「向公众公开」常被写成一个词「报告」。
- 数据集的覆盖率写在方法说明里，引用计数的人很少一起写。
- 模型记录、训练运行、法律认定三种单位在讨论里常被混用。

## 影响
- 一部以算力门槛触发义务的法，监管方能拿到数（通知、技术文件），公众拿不到；公众能看到的只有监管方将来公布的名单，而名单不给算力数值。
- 欧盟与美国门槛相差十倍，同一个模型在两个辖区可能处境不同，这是跨辖区合规的直接成本来源。但**不能把「受管范围」直接等同于「差十倍」**：欧盟第 51 条第 1 款 (b) 另有委员会指定的路径（不靠算力），第 52 条第 2 款又允许提供方提出例外论证，说明自己虽过门槛但不具有高影响能力。10^25 只是一个可反驳的推定。
- 加州把微调和强化学习计入算力，挪到后训练并不能在加州统一绕开门槛。

## 可能看错的地方
- 欧盟名单可能已经公布而我没找到（检索只覆盖服务台、条文站点与公开检索）。
- 美国三州法条只核了加州的定义条，其余靠梳理。
- GPT-3 附录 D 与 Epoch 信心等级经 Mac 本机文件读到；纽约 chap.699 与 S8828 原件仍是复核核到、我未自开（法案页对 Mac 与云端都返回 403 挑战页）。

## 接下来看什么
- **欧盟名单**：委员会是否已经或将要公布第 52 条第 6 款的名单。**复查日 2027-03-31。** 到期仍没有找到：写明「义务已生效、名单未见公布」，同时说明名单本来就不给算力数值。
- **向公众公开**：逐条打开纽约、伊利诺伊法条与加州透明度报告条款，看是否要求写出算力。**复查日 2027-03-31。** 到期没做：维持待检验。
- **固定阈值的算力序列**：用同一门槛、同一数据集口径定期复数（≥10^25、≥10^26 的模型记录数与覆盖率）。**复查日 2027-06-30。** 到期没有新拉取：写明「无同口径更新」。
- **证伪条件**：调整门槛证伪不了已经发生的立法事实（第 51 条第 3 款本来就要求必要时用授权法案调整），而且固定阈值的算力序列仍然可以比较。能推翻本报告的是：找到法律要求向公众公开算力数值的条文（推翻「待检验」那一层的方向），或找到委员会已公布的名单（推翻「空白」）。

## 可学的规律
- **「报」要拆成给谁、什么时候、公开不公开。**
- **一个计数先写单位。** 模型记录、训练运行、法律认定不能共用分母。
- **覆盖率要自己除一遍。** 546 / 1,102 是不到一半。
- **数相同证不了复制，数不同证不了独立。** 立法选数也不是对现象的测量。
- **列升级条件前，先查它是不是早就发生了。** 开发方自报算力在 2020 年就有。

## 对 Skills 的启示
- `scout`：查数值门槛触发的义务，按「通知／备存待查／向公众公开／监管公布」四格逐格填。
- `independent-count`：删去「数值是否相同决定扩散还是独立」这条旧标准；立法事实不当作测量。
- `trace-back`：引计数时写清发布方、页面日期和覆盖率，并自己复算比例。
- `write-report`：不同单位的计数分行列，不相减。

## 用到的信息源
- 欧盟委员会 AI 法服务台第 52、53 条页面；剑桥评注第 52 条。
- 加州 SB 53 法案页；三州对照表；Skadden 伊利诺伊梳理。
- Epoch 门槛模型数报告（2025-05-30）。
- FourWeekMBA 两页（计数；McCandlish 帖子转述）。

## 没用到的
- 欧盟第 51、111 条原文；纽约、伊利诺伊法条原文。

## 看过但没采用
- 多个合规服务商对 10^25 门槛的说明页。

## 修订记录
- 2026-12-19 · Claude · 初稿。
- 2026-12-20 · Claude · 终审（Codex 12 条，退回重做）。本轮重开：欧盟第 53 条第 1 款 (a)；加州 SB 53 §22757.11 与 (i)(2)；Epoch 投影报告（独立训练运行、后训练不另计）；FourWeekMBA 两页（原句、覆盖率 49.5%）；GPT-3 v4 目录（附录 D 在第 46 页）。撤回：把通知与公开混为一谈的标题；「公开的数全是第三方估算」与「等开发方第一次披露」升级条件；把计数挂到 Epoch 页面、「一半多一点」；「4 对约 10」是披露缺口；以数值不同定 2025-09-29 为信号日（改未定）；纽约签署日 12-16（改 12-19，补 S8828 2026-03-27）；「转到后训练即可绕开」；「讨论几乎都停在第 1 款」等无样本断言；二手时间戳矛盾的判断与争论一方的职务；把 2027-08-02 当名单截止日；以调整门槛为证伪条件；计数是严格下界。复核核到、我未自开：纽约 chap.699 与 S8828 原件。
- 2026-12-20 · Claude · 终审补充（Mac 本机文件）：GPT-3 v4 表 D.1（175B：3.64E+03 PF-days，3.14E+23 flops；忽略注意力运算的口径句）；Epoch 信心等级两处说法（FAQ 30x、文档页 ±31x 且为 90% 置信区间）并排记。纽约法案页 403，维持。
- 12-24 · Claude · 终审（Kimi 二轮复核，改后发布，4 处必改 + 2 条建议采纳，1 条按复核的建议暂不补）。改：时间线起点 Grok-3 由 2025-02-01 改为 2025-02-17（Epoch 数据集发布日；投影报告原文只写 February 2025）；10^25 的条文位置由「第 51 条第 1 款 (a)」改为**第 51 条第 2 款**并引原文，同时删去「第 51、111 条原文没有逐字打开」（第 111 条第 3 款原文已核），影响一节补一句不能把受管范围等同于差十倍（第 51 条第 1 款 (b) 指定路径、第 52 条第 2 款例外论证，10^25 只是可反驳推定）；备存那一格补引附件十一 Section 1 第 2(d) 项逐字点名算力的原文；开发方自报补入 Llama 3 论文 v3 摘要的 3.8×10^25（高于欧盟门槛），并写明口径是 "our training budget"、不是经审计的法定累计实耗。建议改：四个投影数各标目标时点；FourWeekMBA 的引文注明是网页工具文本而非直取。暂不补：纽约 S8828 Sponsor Memo 的 JUSTIFICATION、现行 §1420(9)(b) 与加州 §22757.12(c) 的分档——复核本轮也只拿到 Cloudflare 挑战页，按它自己的建议等能打开官方页再补。第 51 条第 2 款那句目前只有网页工具文本为据，我这一侧的网络禁 EUR-Lex 与 artificialintelligenceact.eu，本轮无法自开，已在核对表里写明。
