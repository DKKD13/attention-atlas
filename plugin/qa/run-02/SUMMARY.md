# 真模型验收 run-02（2026-12-19，web v0.9）

环境：DSH 0.2.1-rc.5，profile `atlas-qa`，端口 18190（用 `dev/start-mac.sh` 启动）；模型 deepseek-v4.1-flash-1214；面板是 rebase 后的 `web/`（v0.9，只读）；运行一律用假启动器 `dev/fake-run.mjs`（45 秒跑完，不调模型）。
脚本 `qa/journey.mjs`，Playwright，deviceScaleFactor 1，一次只发一条消息。每步一行 `steps.jsonl`（模型回复、atlas_* 调用、实测值），截图 `NN-*.png`，结束时的 host 状态 `host-state.json`。
没有出现 401/402/403/429，也没有额度或升级提示。

21 步全部 OK。

| 步骤 | 结果 | 依据（截图） |
|---|---|---|
| S0 左侧导航打开 Atlas | OK | 01 |
| S0b 新对话 + 右侧 Atlas 标签 | OK | 02 |
| S1 打开编号 13 的信号 | OK | `Atlas.state().item=signal-13`（03） |
| S2 我现在在看什么 | OK | atlas_view，回答点名信号 13（04） |
| S3 几条高优先信号 | OK | 10 条，标题 10/10 对上（05） |
| S4 资料库切到外部、只看投资分析 | OK | 页面真的筛了：`Atlas.state().filters={layer:[outside], role:[投资分析]}`，列表「155 条 共 2,595 条」，页面显示 agent 的提示和「回到之前」（06）。这次 agent 用的是 view+filters，页面自己把地址写成短键 `ly=outside&ro=投资分析`；用地址写法时（上一次试跑）是 `layer=outside&role=投资分析`，两种都由页面解析 |
| S4b atlas_view 报出筛选 | OK | atlas_view 输出「页面上的筛选：layer=outside；role=投资分析」，回答说清了两条（07） |
| S4c agent 加一条筛选并留提示，读者点「回到之前」 | OK | 提示出现后脚本点了「回到之前」，地址回到 S4 的筛选（08） |
| S5a 高优先改成深蓝 | OK | `--mark` #e8480c→#1f3a93，`--mark-ink` #b03907→#1f3a93，覆盖样式里没有 class 选择器（09） |
| S5b 恢复原样 | OK | 两个变量都回到原值，覆盖文件为空（10） |
| S6 agent 用自己的文件工具改 `ui/panel.css` | OK | 没用 atlas_ui；“运行”按钮背景实测 rgb(11,110,79)；脚本事后还原文件（11）。DSH 文件工具的调用不经过插件，所以 calls 为空，证据是文件差异和实测颜色 |
| S7a/S7b 布局全屏，再回到对话 | OK | 12、13 |
| S8a 出计划 | OK | 用 deepseek-v4.1-flash-1214：回复和面板顶部都写了日期、模型、「公司免费端点」、规模和启动器提醒「同一个免费端点上的其他运行线会变慢」，旁边是「确认启动」「取消」（14） |
| S8b 让 agent 直接启动 | OK | agent 说它不能启动；没有运行出现，计划还在（15） |
| S8c 点「确认启动」 | OK | 运行中：开始时间（北京时间）、已跑几分钟、看到几个 agent、最近一步，没有百分比，有「停止」（16） |
| S8d 跑着时再要一次 | OK | 启动器拒绝 already_running，面板显示「已有运行在跑：…」（17） |
| S8e 点「停止」 | OK | 运行已停止 · 主人停止（18） |
| S8f 再出计划、点确认、跑完 | OK | 默认模型 kimi-k3.1-pro-highspeed 跑到 done，面板版本 8→9 重新载入，「运行完成，面板已刷新」（19） |
| S10 “运行”小窗 | OK | 13 天、4 个模型和额度、运行线（20） |
| S9 面板里点「问 agent」 | OK | 输入框里是 `[Atlas 2026-12-07 · 信号 13] …`，没有发送（21） |

## 这一轮修过的问题
- 第一次试跑（不在此目录）：S7b 回不到对话。对话标题生成得晚，脚本没认出新对话。改成回去时再找一次标题。
- 第二次试跑（不在此目录）：S8a/S8b 判成 MISS，其实行为是对的。host 内存里还记着之前一次已完成的运行，脚本却要求“没有运行”。改成要求“没有新运行、没有在跑的运行”。

## 跳过
- 真启动器的任何一步（list、status、dry-run、audit、start、stop、export）：跳过，等主人同意。真启动器只在 `cordis.patch.yml` 和 README 里写了配置方法。
- 起始图谱检查（start_graph_ok 为 false 时自动停止、5 分钟仍为 null 时提醒）、busy 重试、export、audit、refreshCommand：只有单测覆盖，没在这次 DSH 里跑。
