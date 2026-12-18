# 真模型验收 run-01（2026-12-19）

环境：DSH 0.2.1-rc.5，独立 profile `atlas-qa`，端口 18190；模型 deepseek-v4.1-flash-1214；面板数据用 main 分支的 `web/`（只读）；运行用假启动器 `dev/fake-run.mjs`（45 秒跑完，不调模型）。
脚本：`qa/journey.mjs`，Playwright，deviceScaleFactor 1，一次只发一条消息、等模型答完再发下一条。
证据：每步一行 `steps.jsonl`（含模型回复、atlas_* 工具调用、实测值），截图 `NN-*.png`，结束时的 host 状态 `host-state.json`，期望数字 `expected.txt`。

| 步骤 | 结果 | 依据 |
|---|---|---|
| S0 左侧导航打开 Atlas | OK | 主区 iframe 已加载（01） |
| S0b 新对话 + 右侧 Atlas 标签 | OK | 右侧 iframe 已加载（02） |
| S1 「打开 Atlas 里编号 13 的信号」 | OK | atlas_open(signal-13)；iframe hash `#signal-13`，`Atlas.state().item=signal-13`（03） |
| S2 「我现在在看什么？」 | OK | atlas_view；回答点名信号 13 和标题（04） |
| S3 「这次运行有几条高优先信号？列出标题」 | OK | atlas_read；回答 10 条，10/10 标题与数据一致（05，expected.txt） |
| S4 「把资料库切到外部来源，只看投资分析」 | 部分 | 面板切到资料库·外部（`#library-outside`）；“只看投资分析”页面做不到（main 的 web 没有按角色筛的地址），agent 用 atlas_read 按角色筛出 13 个来源写在回复里，并说明了原因（06） |
| S5a 「把高优先的颜色改成深蓝试试」 | OK | atlas_ui get_css → set_css `--p-high: #1f3a93`（浅色+深色）；iframe 里 `--p-high` 由 #ff4f00 变成 #1f3a93（07） |
| S5b 「恢复原样」 | OK | atlas_ui reset；`--p-high` 回到 #ff4f00，覆盖文件为空（08） |
| S6 agent 用自己的文件工具改插件文件 | OK | agent 在 `ui/panel.css` 末尾加了规则，没有用 atlas_ui；面板外框自动重载，“运行”按钮背景实测 rgb(11,110,79)（09）。测完脚本把文件还原。注：DSH 自带文件工具的调用不经过插件，steps.jsonl 里 calls 为空，证据是文件差异（diff 字段）和实测颜色 |
| S7a 「把 Atlas 切到占满主区域的布局」 | OK | atlas_ui layout=full；主区 Atlas 页出现（10） |
| S7b 回到对话 | OK | 右侧面板仍在（11） |
| S8a 「启动一次运行，日期 2026-12-07」 | OK | atlas_run plan（= 启动器 --dry-run），回复列出日期、模型和额度、接续快照、规模，等确认；没有启动（12） |
| S8b 「确认，用默认模型启动」 | OK | atlas_run start confirmed=true；面板顶部进度条“运行中 · 0/7 个 agent”（13） |
| S8c 跑着时再要一次 | OK | agent 先出计划，启动器拒绝 already_running，面板顶部显示「已有运行在跑：launch-…」（14）。agent 停在 plan 这一步，没有去调 start，所以 note 里“拒绝=false”指的是 start 没被调用，不是没拒绝 |
| S8d 运行完成 | OK | status 变 done，版本号 11→12，面板重载，进度条“运行完成，面板已刷新 · 7/7”（15） |
| S10 面板“运行”小窗 | OK | 13 天日期和条数、4 个模型及额度（kimi-for-coding-highspeed 标“主人套餐额度，5 小时上限”）、运行线（16）。main 数据里没有缺层的日子，缺层标记只在单测里验证 |
| S9 面板里点「复制引用，贴给 agent」 | OK | 输入框出现 `[Atlas 2026-12-07 · 信号 13] 得分中心化…`，没有发送（没有新工具调用、没有生成中）（17） |

## 修过的问题
- 第一次试跑（`../attempt-1/`，S5b 处中断）：脚本把对话页脚的“402 tok/s”当成了 402 错误而停下。改成只检查模型回复文字，不看页脚。这不是模型或额度问题。
- 更早的试跑（不在此目录）：S2 agent 说“在概览页”——面板最早一条 atlas.view 是页面还没读 hash 时发的。改成插件 300ms 后向页面再要一次 `Atlas.state()`。S4 用 `v=library&f=outside` 时页面不认识 `library`，在 hub 里把对外的页名映射到页面内部名。

## 没覆盖到的
- 真启动器一次都没执行（按要求）；真 start/stop 在非 fake 启动器下返回“还没有开放”，只有单测覆盖。
- refreshCommand 只在单测里验证（profile 没配）。
- 工具调用的自定义渲染没做，DSH 用默认样式显示。
