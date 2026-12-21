# Nemotron 换版与转交门槛的来源台账

## 本轮打开过的

截至 2026-12-20，按发表或提交日期列示，12 月 21 日查阅。工单实验采用同一固定提交。逐行数据列出定位字段，配对、分组和门槛试算均由原始记录计算。节选表示直接读到原件相关段落。


| 日期 | 链接 | 用来证明什么 | 原文关键句或字段 | 读到的程度 |
|---|---|---|---|---|
| 2026-12-17 | [Woliński的实测文章](https://wolinski.com/blog/nemotron-decision-model-dgx-spark.html) | 原实验取三项最低分，转交大模型，门槛事后选定 | 「I picked 0.9 after looking at the whole set」 | 全文 |
| 2026-12-17 | [BF16逐单输出](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.jsonl) | t0025普通优先级得分及全量基线 | 「"confidence": 0.9312269249759557」 | 全文 |
| 2026-12-17 | [NVFP4逐单输出](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.jsonl) | t0025同一选项及全量比较 | 「"confidence": 0.7297362376290223」 | 全文 |
| 2026-12-17 | [原工单与答案](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/tickets.jsonl) | t0025原文，人工合成的标签用于判错 | 「Hallo, Das Paket zur Bestellung A-14393 gilt als zugestellt, ist aber nicht da. Vielen Dank」 | 全文 |
| 2026-12-17 | [原统计程序](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_report.py) | 以三项最低分决定整单去向 | 「min(r['answers'][f]['confidence'] for f in FIELDS)」 | 全文 |
| 2026-12-17 | [请求程序](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/nd_run.py) | 每单三个问题，优先级改写的唯一差异 | 「The customer mentions no deadline and does not say there is no rush」 | 全文 |
| 2026-12-17 | [研究仓库说明](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/README.md) | 机器、两版编号和作者的答案变化总计 | 「Other vLLM builds, GPUs or checkpoint revisions can give other numbers.」 | 全文 |
| 2026-12-17 | [作者汇总](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/summary.json) | 改答案的总数，另列分流与分半检验 | 「"tickets_with_a_different_choice": 38」 | 全文 |
| 2026-12-17 | [BF16顺序重跑](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1-repeat.jsonl) | 同版本复测，t0025复现 | 「"confidence": 0.9312269249759557」 | 全文 |
| 2026-12-17 | [NVFP4顺序重跑](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1-repeat.jsonl) | 同版本复测，t0025复现 | 「"confidence": 0.7297362376290223」 | 全文 |
| 2026-12-17 | [BF16另留工单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-holdout-default.jsonl) | h024低于门槛 | 「"confidence": 0.8479806475766573」 | 全文 |
| 2026-12-17 | [NVFP4另留工单](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-holdout-default.jsonl) | h024高于门槛 | 「"confidence": 0.9202904233249264」 | 全文 |
| 2026-12-17 | [另写的工单与答案](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/holdout.jsonl) | h024退款请求，另写样本 | 「Odesłałem A-52211 w poniedziałek, proszę o oddanie pieniędzy na kartę.」 | 全文 |
| 2026-12-17 | [改写运行脚本](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/run_wording.sh) | 另留集同时四单，改写组同时三十二单 | 「--tickets holdout.jsonl --concurrency 4」 | 全文 |
| 2026-12-17 | [原措辞运行脚本](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/bench/run_ckpt.sh) | 默认顺序与并发测试 | 「run default-c1-repeat --concurrency 1」 | 全文 |
| 2026-12-17 | [BF16并发原措辞](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c32.jsonl) | 保持同时处理量不变的对照 | 「"confidence": 0.9312269249759557」 | 全文 |
| 2026-12-17 | [NVFP4并发原措辞](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.jsonl) | 原措辞下t0025仍过不了线 | 「"confidence": 0.8854316427800193」 | 全文 |
| 2026-12-17 | [BF16并发改措辞](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-wording-neutral-priority-c32.jsonl) | 改写普通优先级后t0025 | 「"confidence": 0.9979376662402142」 | 全文 |
| 2026-12-17 | [NVFP4并发改措辞](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-wording-neutral-priority-c32.jsonl) | 同左，跨线减少 | 「"confidence": 0.9982574806653913」 | 全文 |
| 2026-12-15 | [英伟达发布文](https://developer.nvidia.com/blog/?p=126405) | 低分请求可以转人或大模型 | 「Its probabilities let your application hand low-confidence calls to a larger model or a person.」 | 节选 |
| 2026-12-15 | [英伟达首版模型卡](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/23d5cfcfa6df559b92b1d4be81c7d980055f829e/README.md) | 信心分不能直接当作答对的概率 | 「Confidence is not a calibrated probability of correctness.」 | 节选 |
| 2026-12-15 | [官方NVFP4配置](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4/raw/ef1a265d1bb1cf78685ef48cf249a9e3e0b28535/config.json) | 逐项计数，混合精度 | 「"quant_algo": "MIXED_PRECISION"」 | 全文 |
| 2026-12-01 | [英伟达大会预告](https://blogs.nvidia.com/blog/gtc-washington-dc-kari-briski-open-models/) | 产品名在资料库的最早记录 | 「Briski also announced NVIDIA Nemotron 3.5 Decision, which helps agents make fast, accurate choices.」 | 节选 |
| 2026-12-02 | [量子位大会报道](https://www.qbitai.com/2026/12/514331.html) | 外部已讲转人工 | 「可以决定将任务移交给更强的大模型，或者直接请求人类介入。」 | 节选 |
| 2026-12-15 | [MrKingLollipop讨论](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/1) | 移植帖中 neehanth 的评价，未另测 | 「The low probability drift makes the 4-bit quant especially practical for local evaluation.」 | 节选 |
| 2026-12-15 | [MrKingLollipop模型卡](https://huggingface.co/MrKingLollipop/NVIDIA-Nemotron-3.5-Decision-8B-MLX-4bit/raw/main/README.md) | 小偏差的原始比较 | 「0.9977 vs 0.9975 BF16 on sanity check」 | 节选 |
| 2026-12-16 | [pratikgx实验说明](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/raw/main/README.md) | 自制转换、当地 15 日实测，四组首选与命中数分列 | 「No community quants.」 | 全文 |
| 2026-12-16 | [数据集提交史](https://huggingface.co/api/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/commits/main) | 逐题材料上传时间，按UTC | 「2026-12-16T03:24:37.000Z」 | 全文 |
| 2026-12-16 | [Mac输入与选项](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/suite/fixtures_v1.json) | q21数学证明请求 | 「Prove that the square root of 2 is irrational, then generalize to any prime.」 | 全文 |
| 2026-12-16 | [PyTorch原版](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/torch_mps_bf16_quality.json) | q21大模型概率 | 「0.7748385071754456」 | 全文 |
| 2026-12-16 | [MLX的16位输出](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_bf16_quality.json) | q21大模型概率 | 「0.7748385071754456」 | 全文 |
| 2026-12-16 | [MLX的8位输出](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_8bit_quality.json) | q21大模型概率 | 「0.7745119333267212」 | 全文 |
| 2026-12-16 | [MLX的4位输出](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/results/mlx_4bit_quality.json) | q21大模型概率 | 「0.9629878997802734」 | 全文 |
| 2026-12-16 | [MLX读取程序](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/suite/mlx_decide.py) | 双向读取并取概率最高项 | 「i = max(range(len(p)), key=lambda k: p[k])」 | 节选 |
| 2026-12-16 | [PyTorch对照程序](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/suite/torch_ref.py) | 检查输入编号完全相同 | 「assert inp["input_ids"][0].tolist() == f["ids"]」 | 节选 |
| 2026-12-16 | [Caparas在Sulat的测试](https://news.sulat.com/2026/12/16/nemotron-3-5-decision/) | 按站内署名日，88 题三种顺序，九成线两侧均有错分 | 「On mine, 22 of its 43 wrong reads came back at 90% or higher, and 23 of the right ones came back under it.」 | 节选 |
| 2026-12-16 | [Tech-Times](https://www.techtimes.com/articles/332658/20261216/nvidia-nemotron-35-decision-ships-model-card-warns-confidence-not-probability-correctness.htm) | 转述同一测试，不能重复计数 | 「average confidence was 94% on an 84% hit rate」 | 节选 |
| 2026-12-16 | [Developers-Codex](https://developerscodex.com/nemotron-3-5-decision/) | DC Team 提醒同答也会转人，千例为假设 | 「We verified the arithmetic, and did not run either checkpoint.」 | 全文 |
| 2026-12-17 | [vinnj的Vulkan移植](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/4) | 共用输入一次答四问 | 「Decision Agreement: 11/11 (100.0%) exact match vs. PyTorch BF16」 | 全文 |
| 2026-12-17 | [OROCHI逐问输出](https://raw.githubusercontent.com/1picassoai/orochi/main/docs/benchmarks/nemotron_decision_8b_verify.json) | 八份输入、十一问，四问共用输入时的另一项低分 | 「"true": 0.7057850360870361」 | 全文 |
| 2026-12-17–19 | [alexmv2025与同行的讨论](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/3) | 追问位宽，作者给出8位记录 | 「I will run a follow-up experiment with this mixed 8-bit / NVFP4 sensitivity profile」 | 节选 |
| 2026-12-17 | [LogestiX自制4位报告](https://raw.githubusercontent.com/Alex7MV/logestix/main/docs/model-reports/2026-12-17-NVIDIA-Nemotron-3.5-Decision-8B-BF16.md) | 选中等级不变，集中度下降 | 「level 1 (conf 0.793456; P(2)=0.000374)」 | 节选 |
| 2026-12-17 | [LogestiX的8位报告](https://raw.githubusercontent.com/Alex7MV/logestix/main/docs/model-reports/2026-12-17-NVIDIA-Nemotron-3.5-Decision-8B-BF16-int8-w8a16.md) | 报告落款早于回复，集中度回升 | 「level 1 (conf 0.928332; P(2)=0.000350)」 | 节选 |
| 2026-12-18 | [Gwatermelon在vLLM的回复](https://github.com/vllm-project/vllm/issues/75465) | 较小改动、简单题集上的反例 | 「The examples were easy and repetitive.」 | 节选 |
| 12-16 已有报道，网页未标首发 | [Dynamo对照](https://docs.nvidia.com/dynamo/dev/recipes/nemotron-3-5-decision) | 两个不同版本号的公开总分，不能套用到工单 | 「Packed accuracy is not reported here.」 | 节选 |
| 2026-12-16 | [AI-Prime-Tech](https://aiprimetech.io/blog/nvidia-nemotron-3-5-decision-launch/) | 外界已经指出缺业务门槛 | 「neither a universal confidence threshold nor a measured rate of handoff to a larger model」 | 节选 |
| 2026-12-15 | [Thoughtworks银行实验](https://www.thoughtworks.com/en-gb/insights/blog/generative-ai/reasoning-level-accuracy-without-the-reasoning-cost) | 仅一版的行业场景 | 「Measured on the Nemotron 3.5 Decision 8B BF16 release checkpoint.」 | 节选 |
| 2026-12-16 | [pratikgx转换说明](https://huggingface.co/pratikgx/NVIDIA-Nemotron-3.5-Decision-8B-mlx-4bit/raw/main/README.md) | 每组权重共用转换参数，不能套用官方版 | 「4-bit affine, group size 64」 | 节选 |
| 2026-12-15 | [英伟达解码函数](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/decision_utils.py) | 从候选分数换成概率 | 「score.float().softmax(-1).tolist()」 | 节选 |
| v5.27.1，未标日，仅解释实现 | [Transformers实现](https://raw.githubusercontent.com/huggingface/transformers/v5.27.1/src/transformers/decision/template_utils.py) | 有序评分和选择题的信心算法不同 | 「1 - distance / uniform_distance」 | 节选 |
| 2026-12-17 | [OROCHI 文件提交日期](https://api.github.com/repos/1picassoai/orochi/commits?path=docs/benchmarks/nemotron_decision_8b_verify.json) | OROCHI 明细文件的提交日期 | 「2026-12-17T05:12:47Z」 | 全文 |
| 2026-12-15 | [小偏差版发布日期](https://huggingface.co/api/models/MrKingLollipop/NVIDIA-Nemotron-3.5-Decision-8B-MLX-4bit/commits/main) | 4 位模型公开时间 | 「2026-12-15T17:47:30.000Z」 | 全文 |
| 2026-12-17 | [工单实验提交时间](https://github.com/michalwolinski/nemotron-decision-model-dgx-spark/commit/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d) | 工单与程序的固定提交，按提交日 | 「benchmark scripts, 1,000 + 60 tickets and the raw runs」 | 节选 |
| 2026-12-17 | [原版顺序配置](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c1.meta.json) | BF16，默认读取，同时处理 1 单 | 「"model": "NVIDIA-Nemotron-3.5-Decision-8B-BF16"」 | 全文 |
| 2026-12-17 | [新版顺序配置](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c1.meta.json) | NVFP4，默认读取，同时处理 1 单 | 「"model": "NVIDIA-Nemotron-3.5-Decision-8B-NVFP4"」 | 全文 |
| 2026-12-17 | [改写原版配置](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-wording-neutral-priority-c32.meta.json) | BF16，默认读取，同时处理 32 单 | 「"model": "NVIDIA-Nemotron-3.5-Decision-8B-BF16"」 | 全文 |
| 2026-12-17 | [改写新版配置](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-wording-neutral-priority-c32.meta.json) | NVFP4，默认读取，同时处理 32 单 | 「"model": "NVIDIA-Nemotron-3.5-Decision-8B-NVFP4"」 | 全文 |
| 2026-12-17 | [并发原版配置](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-default-c32.meta.json) | BF16，默认读取，同时处理 32 单 | 「"model": "NVIDIA-Nemotron-3.5-Decision-8B-BF16"」 | 全文 |
| 2026-12-17 | [并发新版配置](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-default-c32.meta.json) | NVFP4，默认读取，同时处理 32 单 | 「"model": "NVIDIA-Nemotron-3.5-Decision-8B-NVFP4"」 | 全文 |
| 2026-12-17 | [DevelopersIO 英文版](https://dev.classmethod.jp/en/articles/nemotron-3-5-decision-8b-dgx-spark/) | 英文机译版本，仅用于定位日文原文 | 「This page has been translated by machine translation.」 | 转述 |
| 2026-12-17 | [森茂洋的日文实验记录](https://dev.classmethod.jp/articles/nemotron-3-5-decision-8b-dgx-spark/) | 森茂洋 16 日测混合负载和固定批处理算法，17 日发表 | 「単発では 0.8872 で strong だった 1 件が、混在では 30 回中 5 回 0.9149 になり、weak に流れています。」 | 节选 |
| 2026-12-16 | [Rezolve.ai 企业软件测试](https://www.rezolve.ai/blog/nemotron-3-5-decision) | 仅测压缩版，不能比较换版前后 | 「Our test environment had no NVIDIA GPU, so we ran NVIDIA's NVFP4 checkpoint through our own CPU implementation, with the weights expanded to 32-bit precision.」 | 节选 |
| 2026-12-17 | [BF16 改类别说明](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-wording-neutral-category-c32.jsonl) | 同一提交，只改其他类别，同时处理 32 单，摘首单优先级 | 「"confidence": 0.9987661478482769」 | 全文 |
| 2026-12-17 | [NVFP4 改类别说明](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-wording-neutral-category-c32.jsonl) | 同一提交，只改其他类别，同时处理 32 单，摘首单优先级 | 「"confidence": 0.998890199795655」 | 全文 |
| 2026-12-17 | [BF16 另写题改普通说明](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/bf16-holdout-neutral-priority.jsonl) | 同一提交，改写普通后，另写的 60 单，摘首单优先级 | 「"confidence": 0.9976955969563617」 | 全文 |
| 2026-12-17 | [NVFP4 另写题改普通说明](https://raw.githubusercontent.com/michalwolinski/nemotron-decision-model-dgx-spark/4a1d80d7790e5ebf1c75ed4083cdb9cc6ce5f91d/runs/nvfp4-holdout-neutral-priority.jsonl) | 同一提交，改写普通后，另写的 60 单，摘首单优先级 | 「"confidence": 0.9976955979156178」 | 全文 |

## 初稿时打开过、本轮未重开

| 日期 | 链接 | 用来证明什么 | 原文关键句或字段 | 读到的程度 |
|---|---|---|---|---|
| 12-21 查阅 | [Mac 说明展示页](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/blob/main/README.md?code=true) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [OROCHI 展示页](https://github.com/1picassoai/orochi/blob/main/docs/benchmarks/nemotron_decision_8b_verify.json) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [8 位报告展示页](https://github.com/Alex7MV/logestix/blob/main/docs/model-reports/2026-12-17-NVIDIA-Nemotron-3.5-Decision-8B-BF16-int8-w8a16.md) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [官方卡展示页](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [Mac 文件目录](https://huggingface.co/api/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [训练数据请求](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/discussions/2) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [模型卡浮动版](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/README.md) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [BF16 发布版本](https://huggingface.co/api/models/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/commits/main) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [Mac 出题程序](https://huggingface.co/datasets/pratikgx/nemotron-3.5-decision-8b-m5-pro-mac-mini-bench/resolve/main/suite/prep_fixtures.py) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [混合配置浮动版](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4/raw/main/config.json) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [pratikgx 简介](https://huggingface.co/pratikgx) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [MrKingLollipop 简介](https://huggingface.co/MrKingLollipop) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [alexmv2025 简介](https://huggingface.co/alexmv2025) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [vinnj 简介](https://huggingface.co/vinnj) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [Mac 版本日期](https://huggingface.co/api/models/pratikgx/NVIDIA-Nemotron-3.5-Decision-8B-mlx-4bit/commits/main) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [英伟达读取入口](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/modeling_nemotron_decision.py) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [NVFP4 发布版本](https://huggingface.co/api/models/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4/commits/main) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [基本测试程序](https://huggingface.co/MrKingLollipop/NVIDIA-Nemotron-3.5-Decision-8B-MLX-4bit/raw/main/nemotron_decision_mlx.py) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [任务交接时机，非本题](https://huggingface.blog/blog/nvidia-nemotron-decide-handoff/) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [解码程序目录入口](https://raw.githubusercontent.com/huggingface/transformers/v5.27.1/src/transformers/decision/__init__.py) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [OROCHI 版本目录](https://github.com/1picassoai/orochi/tree/bdf9756c5ee61daa9fc2ea5473b194c8bb4bc2dd) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [解码配置入口](https://raw.githubusercontent.com/huggingface/transformers/v5.27.1/src/transformers/decision/configuration_utils.py) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [Dynamo 文档改动](https://github.com/ai-dynamo/dynamo/pull/20747.diff) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [Dynamo 发布](https://github.com/ai-dynamo/dynamo/releases/tag/v1.7.1-nemotron-3.5-decision-8b-post.1) | 辅助查阅 | 无 | 摘要 |
| 12-21 查阅 | [llama.cpp 发布](https://github.com/ggml-org/llama.cpp/releases/tag/v1.2.0) | 辅助查阅 | 无 | 摘要 |

## 打不开或未打开

| 日期 | 链接 | 用来证明什么 | 原文关键句或字段 | 读到的程度 |
|---|---|---|---|---|
| 12-21 查阅 | [TechCrunch][unread85] | 403，未用正文 | 无 | 未读 |
| 12-21 查阅 | [旧单文件路径][unread86] | 404，已查包目录 | 无 | 未读 |
| 12-21 查阅 | [OROCHI 树接口][unread87] | 403，公开接口限流 | 无 | 未读 |
| 12-21 查阅 | [英伟达本地系统预告][unread88] | 仅库内片段，未重开 | 无 | 未读 |

[unread85]: https://techcrunch.com/2026/12/15/nvidia-is-latest-to-challenge-jev-with-its-first-open-weight-decision-model/
[unread86]: https://raw.githubusercontent.com/huggingface/transformers/v5.27.1/src/transformers/decision.py
[unread87]: https://api.github.com/repos/1picassoai/orochi/git/trees/bdf9756c5ee61daa9fc2ea5473b194c8bb4bc2dd?recursive=1
[unread88]: https://blogs.nvidia.com/blog/local-ai-openshell-rtx-spark-gtc-dc/
