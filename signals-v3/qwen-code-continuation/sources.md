# 来源台账　Qwen4 代码续写

## 打开过的

证据截至 2026-12-20。2026-12-21 访问。日期取发布、提交或测试记录日期，标查阅的入口只供导航。逐题文件摘录原始字段。媒体和译文只用于还原当时的公开说法。

| 日期 | 链接 | 用来证明什么 | 原文里的关键一句 | 读到的程度 |
|---|---|---|---|---|
| 2026-12-18 | [effeuteha 的讨论](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/185) | 事后选上限，续写另换随机初始值 | 「I chose the higher limits after seeing the earlier scores.」 | 全文 |
| 2026-12-18 | [Bessot 全文与图 1、14、15](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/) | 图 15 已列六版两段耗量，图 14 检查文字差异 | 「I assumed a resumed answer equals a one-go answer. It does not.」 | 全文 |
| 2026-12-18 | [oQ4e 首轮逐题表](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main.livecode.graded-official.json) | 首轮输出和 47 题触顶 | 「"truncated": 47」 | 全文 |
| 2026-12-18 | [oQ4e 第一次续写](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+more.livecode.graded-official.json) | 第一段累计长度和通过数，abc391_f 写满额度 | 「"abc391_f": 65536」 | 全文 |
| 2026-12-18 | [oQ4e 第二次续写](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/results/per-question/4e.main+most.livecode.graded-official.json) | 最终累计长度和通过数，abc391_f 又写了 71 个 token | 「"abc391_f": 65607」 | 全文 |
| 2026-12-18 | [固定版 README](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/README.md) | 完整测试、样本和可复查范围 | 「Readers can recompute every score from the grades, but cannot regrade the original programs.」 | 全文 |
| 2026-12-18 | [原始汇总表](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/RESULTS.md) | 单题连续生成仅作参考，另列各次判分 | 「Official tests: 42 of 42 passed (reference only, not in any score).」 | 全文 |
| 2026-12-05 | [Bojie Li 实验文章](https://01.me/2026/12/looped-adapter-qwen-think-less/) | 原版重跑的波动，发布日期取文末 | 「同一个原版模型跑两次，60 道 LiveCodeBench 题中会有 6～12 道结果不同。」 | 全文 |
| 2026-12-07 | [Jason Titus 重测](https://blog.tiltastech.com/projects/looped-qwen4-controlled-reanalysis/) | 作者采纳外部意见，给交卷留空间 | 「They were right about our initial accuracy headline.」 | 全文 |
| 2026-12-07 | [Titus 控制实验分数表](https://github.com/jasontitus/loopedqwen/blob/main/docs/SCORECARD_QWEN4_35B.md) | 每题三次的两种计分，括号为未催交口径 | 「65.00% (57.78%)」 | 全文 |
| 2026-12-18 | [PU197 的讨论](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions/183) | 固定预算下反复答题，询问可比设置 | 「这里有任何官方对齐的测试版本吗？」 | 全文 |
| 2026-12-08 | [Qwen 模型卡固定版](https://huggingface.co/Qwen/Qwen4-35B-A3B/raw/c93e56b88723044caa5fb44d752795e41f7a0cc8/README.md) | 推理和最终回答可分设上限 | 「Final Response: Set the maximum output length to 131,072 tokens.」 | 全文 |
| 2026-12-12 | [oMLX 社区记录](https://omlx.ai/benchmarks/intelligence/1u67f2g1) | 6 位社区记录，思考设置冲突，不比较成绩 | 「16,384 per question」 | 全文 |
| 2026-12-05，07 更新 | [AI.info 更正](https://ai.info/news/looped-qwen4-recurrent-depth-benchmark-results) | 媒体知道单跑和截断问题 | 「Update, Dec. 7: Titus updated his post with a controlled multi-seed re-test.」 | 转述 |
| 2026-12-13 | [汇智网译文](https://www.hubwiz.com/blog/looped-qwen4-retest-what-held-up/) | 中文已有截断解释，归回 Titus | 「关于最初那个准确率头条，他们是对的。」 | 转述 |
| 2026-12-18 | [Bessot 实验计划节本](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/PLAN.md) | 私下制定，续写事后追加 | 「Exploratory, decided after the 65,536 and 262,144 results, not part of the plan fixed before the tests.」 | 全文 |
| 2026-12-18 | [仓库提交记录](https://api.github.com/repos/effeuteha/qwen4-apple-silicon-benchmarks/commits) | 首次发布提交与后续更正同日 | 「Publish Qwen4 measurements and offline analysis on Apple silicon」 | 全文 |
| 2026-12-04，07 更新 | [Titus 首篇](https://blog.tiltastech.com/projects/looped-qwen4-35b-recurrent-depth/) | 旧分数和后续更正共存 | 「+18.3 pp on LiveCodeBench v6」 | 全文 |
| 2026-12-05 | [我爱自然语言处理](https://www.52nlp.cn/ainlp-e1d716dbe53d0174f352) | 早期中文报道的成绩口径 | 「各组同样只给以 stop 正常结束的输出计分」 | 转述 |
| 2026-12-08 | [模型卡记录](https://huggingface.co/Qwen/Qwen4-35B-A3B/commits/main/README.md) | 所引版本的日期与版本号 | 「Update MTP weights (1207)」 | 全文 |
| 2026-12-21 查阅 | [Bojie Li 仓库](https://github.com/bojieli/looped-qwen-controlled) | Li 团队的代码和文章同源 | 「the same stock model disagree on 6-12 of the 60 problems.」 | 全文 |
| 2026-12-18 | [冻结仓库首页](https://github.com/effeuteha/qwen4-apple-silicon-benchmarks/tree/fcb0c24c046288fab8cf6eab6180a5c825b80e09) | 固定版本和 README 为同源 | 「One Mac, one model family and one engine.」 | 全文 |
| 2026-12-21 查阅 | [模型卡展示页](https://huggingface.co/Qwen/Qwen4-35B-A3B) | 以固定版为准 | 「Final Response: Set the maximum output length to 131,072 tokens.」 | 全文 |
| 2026-12-18 | [第一轮纠错](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/docs/CORRECTIONS.md) | 另一轮的评分更正，不合并 | 「The quality scores were mis-graded」 | 全文 |
| 2026-12-21 查阅 | [HOPE 技术说明](https://huggingface.co/aadeshdev/Qwen4-35B-A3B-HOPE/blob/main/docs/technical-reference.md) | 旁查量化方案，无本题三段重跑，未用 | 「For the completed 175-problem V2 evaluations, see LiveCodeBench v6 results.」 | 全文 |
| 2026-12-04 | [oMLX M5 Pro](https://omlx.ai/benchmarks/intelligence/j2b30xza) | oQ4e-mtp 过 67/100，只有一档预算 | 「16,384 per question」 | 全文 |
| 2026-12-04 | [oMLX M1 Pro](https://omlx.ai/benchmarks/intelligence/unv16ktv) | oQ4e-mtp 过 75/100，只有一档预算 | 「16,384 per question」 | 全文 |
| 2026-12-10 | [oMLX M2 Max](https://omlx.ai/benchmarks/intelligence/iktwaic7) | oQ4e-mtp 过 67/100，只有一档预算 | 「16,384 per question」 | 全文 |
| 2026-12-21 查阅 | [模型讨论目录](https://huggingface.co/Qwen/Qwen4-35B-A3B/discussions?p=0&sort=recently-created&status=open) | 仅用于定位首帖 | 「Qwen4-35B-A3B on 150 LiveCodeBench problems — 34 of 47 truncated answers passed after continuation」 | 目录 |

## 初稿时打开过、本轮未重开

无。

## 打不开或未打开

| 查阅日 | 链接 | 缺口 | 原文里的关键一句 | 读到的程度 |
|---|---|---|---|---|
| 2026-12-21 | [文章数据下载](https://effeuteha.github.io/qwen4-apple-silicon-benchmarks/article-data.json) | 响应尾部截断，未用于结论，改用完整逐题表和图表 | 无 | 不完整 |
| 2026-12-21 | [仓库目录接口](https://api.github.com/repos/effeuteha/qwen4-apple-silicon-benchmarks/git/trees/fcb0c24c046288fab8cf6eab6180a5c825b80e09?recursive=1) | 无有效响应，另开固定版首页 | 无 | 未读到 |
| 2026-12-21 | [测试脚本说明](https://raw.githubusercontent.com/effeuteha/qwen4-apple-silicon-benchmarks/fcb0c24c046288fab8cf6eab6180a5c825b80e09/harness/README.md) | 无有效响应，设置以固定版 README 和实验文章为准 | 无 | 未读到 |
| 2026-12-21 | [Bojie Li 纯文本说明](https://raw.githubusercontent.com/bojieli/looped-qwen-controlled/main/README.md) | 未取到，改读网页 | 无 | 未读到 |
| 2026-12-21 | [Bojie Li 提交接口](https://api.github.com/repos/bojieli/looped-qwen-controlled/commits) | 未取到，博客按文末日期 | 无 | 未读到 |
| 2026-12-21 | [oMLX 另一条记录](https://omlx.ai/benchmarks/intelligence/8061393n) | 返回 404，同站其他三条可读，未引成绩 | 无 | 未读到 |
