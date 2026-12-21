## 主图

把榜单上的各家和亚马逊的两个版本按训练算力排在一起（图 1）。最费算力的是英伟达的 SONIC，**21,000 GPU 小时**；最省的 PartyMimic 只用 **0.52**。行走类动作的误差却挤在一起，大多在 25 到 33 毫米。[·](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/gpu_hours_provenance.json)[·](https://arxiv.org/html/2611.40248v1)

```bars
# log
title: 图 1　算力差了四个数量级，误差在同一档
sub: 横条：训练用的 GPU 小时（对数刻度）。右侧数字：GPU 小时 · 行走类动作的全身位置误差（毫米）
src: sim2real 榜单的算力出处文件与榜单数据；Holosoma-Tracker 论文。橙色两行是亚马逊的旗舰和实验版
SONIC（英伟达） | 21000 | 21,000 · 28.73
Humanoid-GPT（银河通用） | 15000 | 15,000 · 42.71
HoloMotion（地平线） | 9200 | 9,200 · 32.97
Holosoma-Local（亚马逊旗舰） | 6000 | 6,000 · 26.81 | h
TeleopIT | 400 | 400 · 36.25
HEFT | 116.01 | 116 · 32.23
Mimic Lite v1.1 | 50.1 | 50.1 · 25.11
Holosoma-SM（亚马逊实验版） | 36 | 36 · 24.94 | h
CartanMimic | 4.67 | 4.67 · 24.93
SuperMimic（榜单方重训） | 1.65 | 1.65 · 40.54
PartyMimic | 0.52 | 0.52 · 26.39
cap: 亚马逊两行用它自己的评测设置，和榜单各行差约 1 毫米，只能看出在同一档，不能排名次。
```

## 原理

### 全身跟踪器是什么，在哪一层

**全身跟踪器是最底层的控制程序，上面所有东西都要经过它。**

人形机器人的软件大致分三层。最上层决定机器人做什么，比如一个视觉语言动作模型就在这一层。中间层把任务变成一段参考动作。这段动作可以来自人戴着头显遥操作，也可以来自录好的动作。

最底层就是**全身跟踪器**。它负责让机器人在不摔倒的前提下贴着参考动作走：每秒 50 次读入机器人自身状态和参考动作，输出 29 个关节的目标位置。[·](https://arxiv.org/html/2611.40248v1)

从 2024 年的 HumanPlus 到今年的十几个发布，都在做这一层。因为底层跟不准，遥操作采到的数据就是脏的，上层模型学到的也是脏的。

### 原来的做法为什么要上万 GPU 小时

**老方法靠试错，每次该往哪边改是估出来的。**

主流做法是一种强化学习算法，叫 **PPO**。这种算法把仿真器当黑箱：先让机器人做一遍动作，看得分，再做一遍，再看得分。它拿不到「第 7 个关节多转一点，得分会变多少」这种信息，所以只能靠很多次尝试的得分差别去估。但机器人有 29 个关节，每秒要决定 50 次。这样一来，算法要估的方向非常多，估得又粗，只能靠量堆。（这一段是算法的一般性质，不出自这次的材料。）

亚马逊[论文](https://arxiv.org/html/2611.40248v1)里的旗舰版本，用了约 **6,000 GPU 小时**。它的配置能看出这个量有多大：用 64 块 GPU，让 262,144 个仿真机器人同时试，一共 40,000 轮。[榜单](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/gpu_hours_provenance.json)上算力最高的一行是英伟达的 SONIC，用了 **21,000 GPU 小时**。

### 新做法改了哪一步

**新方法把「估方向」换成了「算方向」。**

伯克利的 [SuperMimic](https://arxiv.org/abs/2610.28480) 多做了一步。它先用仿真器里记下的数据，训练一个神经网络，输入现在的身体状态和动作，输出下一刻的身体状态；这个网络就是一个**可微分的世界模型**。接着，它让策略在这个网络里往前想象几步，再把「想象出来的动作和参考动作差多少」沿着网络直接反向传回去。++这样每个关节该往哪边改、改多少，是算出来的。++

> 「In 3 hours on a single GPU」
>
> 单块 GPU，3 小时。
>
> — SuperMimic 论文摘要，10-21 [·](https://arxiv.org/abs/2610.28480)

为什么要另学一个模型，而不直接对仿真器求导？因为仿真器里脚一着地，受力就会突变，这种地方求不了导；而神经网络是平滑的，处处能求导。（推断，是这类方法的通常理由。）

亚马逊在[自己的论文](https://arxiv.org/html/2611.40248v1)里用这个方法训了一个实验版本，用时 **36 GPU 小时**。它的配置是 1 块 GPU、4,096 个仿真机器人、100,000 轮。

表题：表 1　同一个团队的两种训练方法：GPU 小时差 167 倍

| | PPO（亚马逊旗舰） | 世界模型（亚马逊实验版） |
|---|---|---|
| 怎么知道该往哪改 | 从大量尝试的得分里估 | 沿着学出来的模型求导，直接算 |
| 同时试的仿真机器人 | 262,144 个 | 4,096 个 |
| 轮数 | 40,000 | 100,000 |
| 机器人数 × 轮数 | 约 105 亿 | 约 4.1 亿，是前者的 1/26（推算） |
| GPU 小时 | 约 6,000 | 36，是前者的 **1/167** |

图注：这些数字出自亚马逊论文的训练配置。因为两种方法每一轮走的步数没有读到，「机器人数 × 轮数」只能说明量级，不能当成仿真步数的精确比较。

> 「less than 1% of the GPU-hours」
>
> 不到 1% 的 GPU 小时。
>
> — 亚马逊 Holosoma-Tracker 论文，讲实验版本的一句，12-01 [·](https://arxiv.org/html/2611.40248v1)

### 按这个原理，它应该在哪里不行

**新方法应该在接触地面多的动作上不行，数据显示确实如此。**

++新方法的长处和短处来自同一个性质。++世界模型是平滑的，所以它能求导。但真实的物理在接触的瞬间是突变的，平滑的模型在这些地方必然预测不准。另外，模型只见过训练数据附近的状态。它往前想象的步数一多，误差就会一步步放大，所以它只能往前想几步。（推断。）

按这个原理可以推出两条结论，拿数据来对照：

表题：表 2　按原理推出的两条预测，数据都对上了

| 按原理应该看到 | 实际数据 | 对上了吗 |
|---|---|---|
| 行走、操作这类接触简单的动作，快方法追得上 | 亚马逊实验版对旗舰：行走 24.94 对 26.81 毫米，操作 24.38 对 33.85 毫米，实验版误差更低[·](https://arxiv.org/html/2611.40248v1) | 对上 |
| 倒地、翻滚这类接触多的动作，快方法落后 | 榜单方重训的 SuperMimic 在这类动作上误差 167.78 毫米，是榜上最差的一档[·](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/leaderboard.json)；亚马逊实验版在 HumanTracker 基准上总成功率 84.9%，旗舰 90.3%[·](https://arxiv.org/html/2611.40248v1) | 对上 |

不过，「接触多所以预测错」这个原因没有人专门测过。这些数据只说明，现象和原理的预测方向一致。

### 还能走多远

**能走多远，取决于两件还没有人量过的事。**

- **数据量。** 动作越多，世界模型要覆盖的状态就越多。最快的 PartyMimic 只用了 41 小时动作数据[·](https://github.com/Roboparty/PartyMimic)。相比之下，亚马逊用了 851 小时[·](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/holosoma_tracker/data/DATASET_CARD.md)，两者差了 20 倍。SuperMimic 的摘要说算力随数据增长得慢，但这件事没有第二方在大数据量上验证过。
- **真机。** 快方法在真实机器人上的表现，没有第三方量过。因为世界模型是照着仿真器学的，仿真器本身又和真实世界有差距，中间等于隔了两层。
- **没变的东西。** 新方法省下来的是算力。至于动作数据从哪来、有没有许可、真机验证由谁来做，这几件事都没有变。++所以算力便宜之后，门槛会落到这几样上。++（推断。）

## 材料：最懂的人做了什么、说了什么

表题：表 3　六件事，按时间排：谁做了什么，原文怎么写

| 日期 | 谁做了什么 | 原文怎么写 | 这说明什么 |
|---|---|---|---|
| 10-21 | **伯克利的一个课题组**（Pieter Abbeel 是作者之一）<br>提出新的训练方法 SuperMimic，在[论文](https://arxiv.org/abs/2610.28480)摘要里说，用一块 GPU 训练 **3 小时**，成绩超过了一个用 128 块 GPU 训练 7 天的对手。 | <span class="orig">「In 3 hours on a single GPU」</span><br>一块 GPU，3 小时。<br><span class="by">SuperMimic 论文摘要 [·](https://arxiv.org/abs/2610.28480)</span> | 这时只有他们自己这么说，没有别人验证过。 |
| 11-07 | **RoboParty 实验室**（RoboParty 维护着一张公开榜单：用同一套评测程序，去跑各家公开的全身跟踪器）<br>放出自己的模型 [PartyMimic](https://github.com/Roboparty/PartyMimic)，说 30 分钟能训完。 | <span class="orig">「trained in about 30 min on a single RTX 4090」</span><br>在一块 RTX 4090 上训练约 30 分钟。<br><span class="by">PartyMimic 仓库说明 [·](https://github.com/Roboparty/PartyMimic)</span> | 这是它自己的模型、自己量的时间，还不能算别人验证。 |
| 11-19 | **RoboParty**<br>RoboParty [把 SuperMimic 等四个别人的方法各自从头重新训练了一遍](https://github.com/EGalahad/sim2real/commit/d703bef)，记下实际用时：最短 **50 分钟**，最长 **120 分钟**，都只用一块 GPU。榜单的算力记录里也写了重训 SuperMimic 那一行。 | <span class="orig">「Add PartyMimic and reproduced baselines to the G1 leaderboard」</span><br>把 PartyMimic 和复现的几个基线加进榜单。<br><span class="by">榜单仓库 11-19 的提交说明 [·](https://github.com/EGalahad/sim2real/commit/d703bef)</span><br><br><span class="orig">「99 min x 1 GPU / 60 = 1.6500 GPU hours.」</span><br>99 分钟，一块 GPU，合 1.65 GPU 小时。<br><span class="by">榜单的算力出处文件 [·](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/gpu_hours_provenance.json)</span> | 这是最要紧的一条。++这是第一次有提出方以外的人量出「一两个小时就能训完」。++<br><br>重训出来的成绩一般：SuperMimic 的行走误差是 40.54 毫米，榜上好的几家在 25 毫米上下；倒地、翻滚类动作的误差是 167.78 毫米，是榜上最差的一档。[·](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/leaderboard.json)<br><br>RoboParty 自己也有模型参赛，它训练别人的方法时有没有调到最好，不清楚。 |
| 12-01 | **亚马逊 FAR 团队**<br>发布全身跟踪器 Holosoma。在亚马逊这篇[论文](https://arxiv.org/html/2611.40248v1)里，便宜的版本赢了自己的旗舰：主推的旗舰版本用了约 **6,000 GPU 小时**；标着「实验性」的版本用 SuperMimic 的方法，只花 **36 GPU 小时**。便宜版本的行走误差是 24.94 毫米，旗舰 26.81；操作误差是 24.38 毫米，旗舰 33.85。 | <span class="orig">「less than 1% of the GPU-hours」</span><br>不到 1% 的 GPU 小时。<br><span class="by">Holosoma-Tracker 论文，讲实验版本的一句 [·](https://arxiv.org/html/2611.40248v1)</span> | 一个团队公布对自己旗舰不利的数字，造假没有好处，所以这组数可信度高。<br><br>论文也写了便宜版本的短处：在 HumanTracker 基准上，它的总成功率是 84.9%，旗舰是 90.3%。[·](https://arxiv.org/html/2611.40248v1)<br><br>要注意一点：Pieter Abbeel 同时是 SuperMimic 和这篇论文的作者。亚马逊这组数和 SuperMimic 出自同一拨人，不能算两家各自验证。 |
| 12 月初 | **地平线**<br>地平线在[自己的技术报告](https://arxiv.org/pdf/2611.41643)里，用 HumanTracker 基准测了英伟达的 SONIC，总成功率 89.40%，分数和亚马逊的对上了：亚马逊的评测工具包里，同一个模型记的是 89.4%。 | 这一条没有摘到原句 | 两家各自跑出同一个数，说明这套评测的分数靠得住。这一条和训练算力无关。 |
| 12-16 | **亚马逊**<br>发布 16 天后，亚马逊在仓库里[补了一次提交](https://github.com/amazon-far/holosoma/commit/f03a6a12)，补写了一句：权重不能商用。 | <span class="orig">「docs(tracker): the checkpoints are released under CC BY-NC 4.0」</span><br>文档：这些权重按 CC BY-NC 4.0 发布，也就是只能非商用。<br><span class="by">Holosoma 仓库 12-16 的提交说明 [·](https://github.com/amazon-far/holosoma/commit/f03a6a12)</span><br><br><span class="orig">「HiPHI contributes 30,652 of the 174,753 clips (532 of the 851.1 hours)」</span><br>174,753 段动作里有 30,652 段来自 HiPHI，按时长是 851.1 小时里的 532 小时。<br><span class="by">Holosoma 数据卡 [·](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/holosoma_tracker/data/DATASET_CARD.md)</span> | 原因在训练数据（见亚马逊的数据说明）。HiPHI 是动捕公司 Noitom 的数据集。按 [eWeek 的报道](https://www.eweek.com/news/noitom-hiphi-motion-dataset-humanoid-ai-china-apac/)，它只允许非商业研究使用。这句是媒体转述，许可原文没有读到。 |

### 把这几条放在一起看

**三处量出来的结果一致。** 提出方报的是 3 小时，RoboParty 实测用了 50 到 120 分钟，亚马逊的便宜版本用了 36 GPU 小时。相比之下，大厂旗舰需要 6,000 到 21,000 GPU 小时。

**真正独立的验证只有一处。** SuperMimic 和亚马逊的论文有共同作者，两边算同一拨人。++和他们不相干、又亲手重新训练过的，只有 RoboParty。++

**有几方还没有说话。** 算力最高的英伟达、银河通用和地平线，没有读到他们对「一两个小时训完」的回应。作者和同行在 X 上的讨论也没有读到。亚马逊代码仓库里别人提的问题同样没有读到。

**这件事是怎么进入资料库的。** 10-06 和 10-20，资料库先后收到 Pieter Abbeel 参与的两篇跟踪器论文。后一篇就是 SuperMimic，但当时只有摘要。11-30，资料库又收到他参与的亚马逊论文，摘要里把 SuperMimic 列为可用的训练方法之一。直到读到全文讲训练配置的那一节，才看到便宜版本赢了旗舰。

**外面的报道讲了什么。** ++没有人把几家的训练算力排在一起看。++ 没有找到讲这一层的券商报告。量子位 11-30 的一篇文章提到了 SuperMimic 和 SONIC，但没有提亚马逊这次发布。[凤凰网 12-01 的转载](https://tech.ifeng.com/c/8yVHiBDKO5y)讲的是亚马逊的真机演示，文章也提到便宜版本只用约 0.6% 的算力、成功率更低。

> 「亚马逊开源人形运动跟踪控制方案，让G1不靠视觉放瓶子，误差仅1厘米」
>
> — 凤凰网转载机器人前瞻，标题，12-01 [·](https://tech.ifeng.com/c/8yVHiBDKO5y)

## 推导过程

### 1. 线头：同一篇论文里，便宜的做法赢了贵的。
亚马逊的[论文](https://arxiv.org/html/2611.40248v1)里，实验版本用的算力比旗舰少，误差也更低。旗舰用了约 **6,000 GPU 小时**，实验版本用了 **36**。行走误差上，实验版本是 24.94 毫米，旗舰是 26.81。操作误差上，实验版本是 24.38，旗舰是 33.85。

### 2. 往回追：便宜的做法是谁先提出的。
伯克利在 10-21 提出了 [SuperMimic](https://arxiv.org/abs/2610.28480)，时间比亚马逊的论文早 **40 天**。这算线索，因为这时只有提出方自己的说法。

### 3. 找第二个人：有没有不相干的团队重新量过。
有。第三方[榜单](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/leaderboard.json)在 11-19 把四个同类方法[重新训练了一遍](https://github.com/EGalahad/sim2real/commit/d703bef)，最长用了 **120 分钟**。因此，++信号日定在这一天。++

### 4. 验尺子：不同来源的数能不能放在一起。
++不同来源的数，能看出各家在同一档，不能排名次。++

拿同一个 SONIC 来核对，[地平线](https://arxiv.org/pdf/2611.41643)量出 89.40%，亚马逊的工具包里是 89.4%，两边对得上。但看同一个 SONIC 的行走误差，榜单上是 28.73 毫米，亚马逊是 29.73 毫米，差 1 毫米。[·](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/leaderboard.json)

### 5. 找反面：哪里还撑不住确认。
++这个判断目前停在信号。++

一方面，两边的动作数据量差了 20 倍。到了难的动作上，差距也还在。另一方面，真机表现没有第三方量过。至于 SONIC 的 21,000，这个数是榜单引用对方报告的总数，没有回到原件核对。[·](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/gpu_hours_provenance.json)

### 6. 顺着问：算力不再是门槛，门槛在哪。
门槛在数据的使用许可上。亚马逊用于训练的 851 小时动作数据里，有 532 小时来自动作捕捉公司 Noitom 的 HiPHI，占比约 **62.5%**。[·](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/holosoma_tracker/data/DATASET_CARD.md) 但 HiPHI [只允许非商业研究使用](https://www.eweek.com/news/noitom-hiphi-motion-dataset-humanoid-ai-china-apac/)。++亚马逊的权重因此也是[非商用许可](https://github.com/amazon-far/holosoma/commit/f03a6a12)。++

> 「HiPHI contributes 30,652 of the 174,753 clips (532 of the 851.1 hours)」
>
> HiPHI 占 174,753 段里的 30,652 段，851.1 小时里的 532 小时。
>
> — 亚马逊 Holosoma 数据卡 [·](https://github.com/amazon-far/holosoma/blob/release/holosoma-tracker/src/holosoma_tracker/holosoma_tracker/data/DATASET_CARD.md)

## 影响

**世界。** 在公开记录里，训练一个第一梯队的通用跟踪器，所需算力已经从万级 GPU 小时降到了个位数。9-15 那一版榜单里，最省算力的一条记录是 50 GPU 小时；到了 12-16 这一版，已经有 5 条记录不超过 2 GPU 小时。[·](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/gpu_hours_provenance.json)

**产业（推断）。** 底层跟踪器正在变成谁都训得出来的东西。这样一来，剩下的门槛是两样：一是有许可的高质量动作数据，二是在真机上的验证。

**投资（推断，线索）。** 「谁有最大的集群来训底层控制」的分量会下降，「谁手里有可商用的动作数据」的分量会上升。因为没有找到卖方材料在讲这件事，所以不知道它是不是已经反映在价格里。

## 可能看错的地方

- 下面这些数要是有错，主图的两端就会变。SONIC 的 21,000 没有回到原文核对。CartanMimic 那五行来自外部提交，提交方和所用数据也没有查到。
- 在 41 小时语料上 30 分钟就能训完，不等于换到 851 小时语料上，也能在个位数小时内训完。
- 榜单方自己也是参赛者。它重训别人的方法时跑出来的成绩偏低，不排除没有调到位。
- 亚马逊比 SONIC 好的那 3 毫米，可能全部来自多出来的 532 小时 HiPHI 数据。论文写明没有分开测。

## 接下来看什么

- **2027-03-31 前：**有团队在不少于 500 小时的语料上，用世界模型方法训出跟踪器，而且这个团队和 SuperMimic 作者、RoboParty 都无关。GPU 小时不超过 100，并且 HumanTracker 总成功率不低于 88%，就算对。在大语料上复现失败，并给出对照，就算错。
- **2027-01-31 前：**榜单的数据文件或 HumanTracker 仓库里，出现亚马逊这一行。这一行出现了，亚马逊的仿真成绩才算有外人复跑。
- **不设日期：**有动捕数据公司公布面向机器人训练的商用授权价格或合同；或者，有机器人公司在公开文件里把动作数据授权列为成本项。只有这一条兑现，投资那一层才能往上走。

## 数字核对表

快照日期：2026-12-21。

| 数字 | 数值类型 | 谁说的 | 原文怎么写 | 条件 | 我们怎么用 |
|---|---|---|---|---|---|
| 851.1 小时；174,753 段 | 语料总量 | Holosoma 数据卡 | 「174,753 clips, 851.1 hours at 50 Hz」 | 含左右镜像段 | 采用 |
| 532 小时；30,652 段 | 其中一个来源 | 数据卡 | 「HiPHI contributes 30,652 of the 174,753 clips (532 of the 851.1 hours)」 | 含镜像；重定向后 | 采用 |
| 62.5% | **推算** | 532 ÷ 851.1 | 论文写「more than 60% of the hours」 | 按小时 | 采用，属推算 |
| 617.5 小时 | 上游数据集规模 | eWeek 转述 Noitom | 617.5 小时动捕，132 位表演者 | 人体动作原始时长，不含镜像 | 只作背景。它和 532 不是一个口径，不相减 |
| 288 小时 | 上游数据集规模 | SONIC 数据说明页 | 约 288 小时，142,220 段含镜像 | BONES-SEED 全集 | 采用为 Bones 部分的量级 |
| 26.81 对 29.73 毫米 | 平均误差 | Holosoma 论文表 1 与 expected.json | Locomotion-80 全身位置误差 | MuJoCo，Model 15，种子 0，只用骨盆高度失败规则 | 采用。只有作者自己量过 |
| 90.3% 对 90.7% | 成功率 | 论文表 2 | HumanTracker 2,500 段总成功率，Holosoma-Local 对 Humanoid-GPT | Humanoid-GPT 与 HumanTracker 出自同一机构 | 采用。写明这一项 Holosoma 不是第一 |
| 78.3% 对 85.0% | 成功率 | 论文表 1 | Ground-60，Holosoma-Local 对 ScaleBFM-XL | 60 段地面类动作 | 采用。写明这一项 Holosoma 不是第一 |
| 约 6,000 GPU 小时 | 训练算力 | 论文 | 64 块 L40S，262,144 个环境，40,000 轮 | Holosoma-Local，PPO | 采用 |
| 36 GPU 小时 | 训练算力 | 论文 | 1 块 L40S，4,096 个环境，100,000 轮；「less than 1% of the GPU-hours」 | Holosoma-SM（MJWarp），论文称 experimental | 采用。这是对自己旗舰不利的数 |
| 24.94 对 26.81；24.38 对 33.85 毫米 | 平均误差 | 论文 | SM 变体对旗舰，行走类与操作类全身误差 | 同一协议 | 采用 |
| 84.9% 对 90.3% | 成功率 | 论文表 2 | SM 变体对旗舰，HumanTracker 总成功率 | 同一协议 | 采用。和上一行必须一起摘 |
| 21,000 GPU 小时 | 训练算力 | sim2real 榜单出处文件 | status: direct_reported，三个 SONIC 版本共用一个总数 | 榜单引用对方报告 | 采用为量级。没有回到 SONIC 原文核对 |
| 0.52、1.65、2.0、0.98、0.83 GPU 小时 | 训练算力 | 榜单出处文件 | 「31 min x 1 GPU」「99 min x 1 GPU」等 | 榜单方实测；PartyMimic 是自家模型，其余四个是重训别人的方法 | 采用 |
| 89.4% 与 89.5% 对 89.40% 与 89.52% | 对照行 | Holosoma 工具包对 HoloMotion-2 表 2 | SONIC 与 SONIC v1.1 的 HumanTracker 总成功率 | 两个机构各自跑 | 采用。只证明基准可重复 |
| 28.73 对 29.73 毫米 | 同一模型两套协议 | 榜单对 Holosoma 工具包 | SONIC 的 Locomotion-80 全身误差 | 机器人模型与失败规则不同 | 采用为两套协议之间的差，约 1 毫米 |
| 0.06 对 0.59 对 0.65 米 | 真机平均根部漂移 | 论文 | Global、Local、SONIC v1.1，动作捕捉定位 | 四段动作，每段 13.5 到 32 秒 | 采用，标明样本只有四段 |
| 72.6% 对 12.2% | 遥操作成功率 | 论文 | 跪地取放任务，Holosoma-Local 对 SONIC 最好的一种模式 | 四位操作员，每任务两班 | 采用为线索。另一项任务上 SONIC 更快（38.0 对 60.7 秒） |
| 「1 厘米」 | 真机演示 | 项目页与凤凰网 | 放瓶子的落点误差约 1 厘米 | 单个演示 | 不用。它不是统计量 |
| Holosoma-Local 在榜上排第几 | 没有人说过 | 读者容易自己排 | 把 26.81 插进榜单的 Locomotion 列 | 两套协议差约 1 毫米，榜上前六名之间也只差 3 毫米 | 不能这么排。只能说在同一档 |

## 独立来源

| 来源 | 方法 | 利益关系 | 日期 | 证明了什么 | 分量 |
|---|---|---|---|---|---|
| Holosoma-Tracker 论文与仓库（Amazon FAR） | 自训、自测，放出权重与评测工具包 | 作者即发布方 | 2026-11-30 起 | 发布物存在；仿真与真机成绩（自报）；SM 变体的算力与成绩 | 中。SM 那一组对自己旗舰不利，分量加一档 |
| 下载核对 | 下载、算哈希、读文件结构 | 无 | 2026-12-21 | 四个权重完整并与文档一致 | 高，但只覆盖这一件事 |
| SuperMimic 论文（伯克利） | 提出世界模型训练法，自测 | 方法提出方；与 Holosoma 共享一位作者 | 2026-10-21 | 单卡小时级可训出通用跟踪器（自报） | 中 |
| sim2real 榜单（RoboParty Lab） | 同一评测程序跑二十多个公开模型，重训四个方法并记时 | 榜单方自己也有参赛模型 | 2026-09-15 起，11-19 加入重训 | 小时级训练可复现；各家 GPU 小时并排 | 中高。重训别人的方法这部分是独立测量 |
| HoloMotion-2 技术报告（地平线） | 在 HumanTracker 上自测并跑 SONIC 对照 | 自家模型的发布方 | 2026-12 初 | HumanTracker 上 SONIC 两行可被第二方重复 | 中。只抬基准这一层 |
| HumanTracker 仓库（银河通用等） | 基准发布方，公布各模型结果 | 基准方同时是 Humanoid-GPT 的发布方 | 2026-08-14 起 | 基准定义与 SONIC 的公布值 | 中 |
| Holosoma 数据卡引用的各数据许可 | 许可文本 | 数据方 | 多个日期 | 语料的可用范围 | 高 |
| 凤凰网转载机器人前瞻 | 转述 | 媒体 | 2026-12-01 | 只作共识材料 | 低 |

Holosoma 自己的成绩只有作者一组测量。这是来源数量的上限，不是对结果质量的评价。

## 数据口径

| 这个数 | 覆盖什么 | 不覆盖什么 |
|---|---|---|
| 851.1 小时 | Holosoma-Local 的训练语料，重定向到 G1 之后，含镜像 | 不是五个上游数据集的原始时长之和。Global 的语料论文没有重述 |
| 全身位置误差（毫米） | 仿真里各身体部位相对参考动作的平均位置偏差 | 不是真机误差；不含摔倒之后的帧 |
| MotionDecode 成功率 | 全程骨盆高度误差不超过 0.30 米的片段占比（Holosoma 工具包口径） | 榜单口径还多一条重力方向规则，两者不能互换 |
| HumanTracker 成功率 | 跑到片段末尾的有效片段占全部片段的比例 | 不衡量跟得准不准，那是 MPJPE |
| GPU 小时 | 训练所用 GPU 数乘以时长 | 不同来源的显卡型号不同（L40S、RTX 4090、H100）；不含调参、失败的尝试和数据处理 |
| 「九个基线」 | 论文表里的九行 | 工具包可直接重跑的只有其中两行 |
| 「未检出外部复跑」 | 榜单数据文件、HumanTracker 仓库、两轮网页检索 | 不含 Holosoma 仓库的 issue、Discord、X |

### 用到的信息源

- 论文一手：Holosoma-Tracker 全文（arXiv 2611.40248 v1），逐表核了数据集、基线、主表、算力、真机和限定。
- 仓库一手：克隆 amazon-far/holosoma，读发布分支的提交记录、模型卡、数据卡、评测工具包说明、baselines.json、expected.json、SHA256SUMS。
- 权重一手：下载四个 ONNX，核 sha256，读输入输出维度、参数量和元数据。
- 基准方一手：克隆 EGalahad/sim2real 读榜单数据文件、GPU 小时出处文件和提交记录。克隆 GalaxyGeneralRobotics/HumanTracker 读提交记录。
- 同期论文：HoloMotion-2 技术报告、SuperMimic 摘要。
- 数据方：SONIC 训练数据说明页、eWeek 对 HiPHI 发布的报道。
- 转述：凤凰网 12-01。

### 没用到的

- Holosoma 仓库的 issue 列表：页面不允许抓取，没读到。
- sim2real 的第 19 号合并请求（CartanMimic）：抓取服务对 GitHub 限流，没读到。
- HiPHI 在 Hugging Face 的许可原文：需要申请访问，只读了 eWeek 的转述和 Holosoma 模型卡的引用。
- 评测没有重跑：评测数据所在的两个站点没能访问。
- X 上作者和同行的帖子：没有打开。

### 看过但没采用

- strands-labs/robots 第 4249 号合并请求：9-29 把 Holosoma 的行走权重接进另一个框架，做了哈希校验。它接的是旧的行走策略，不是跟踪器，而且 strands-labs 是亚马逊系的项目，不算独立。
- nico-bohlinger/xsoma：用世界模型重做 Holosoma 的行走任务，自述比 FastSAC 快 12.3 倍。方向一致，但它是速度跟踪任务，不是全身动作跟踪，不计入。
- 几家论文聚合站的条目：全部是摘要转述。

### 修订记录

- 2026-12-21 · Claude · 初稿。尚未经过第二个模型复核。
- 2026-12-21 · Claude · 按读者批注把「判断路线」改写成「推导过程」，主语从亚马逊的发布换成算力门槛。
