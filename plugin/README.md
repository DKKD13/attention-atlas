# dsh-atlas：把 Atlas 研究面板装进 DeepSeek Harness

这是一个 DSH 插件。装上以后：
- 左侧导航多一个「Atlas」，点开是整页的 Atlas；对话右侧栏也可以开一个 Atlas 标签，边聊边看。
- DSH 里的 agent 多 5 个工具，可以替你读数据、翻到某一页、看你正在看什么、试着改面板样式、查看和启动回测运行。
- 面板里点「复制引用，贴给 agent」，引用会放进当前对话的输入框，等你改好再发，不会自动发出去。

面板本身就是 Atlas 的 `web/` 目录（只读，插件不改它），嵌在 iframe 里。

## 安装

需要 Node 24（DSH 0.2.x 的要求）。

```sh
dsh plugin --profile <你的 profile> add <本目录的绝对路径>
```

然后在该 profile 的 `cordis.patch.yml` 里加配置（都可省略）：

```yaml
- id: dsh-atlas
  config:
    webDir: /绝对路径/web            # Atlas 的 web 目录；默认是本插件旁边的 ../web
    dataDir: /绝对路径/dsh-atlas-data # 假启动器的状态；默认 $DSH_HOME/dsh-atlas
    runCommand: fake                 # 回测启动器；fake = dev/fake-run.mjs（测试用）
    runEnv: { ATLAS_FAKE_SECONDS: "45" }
```

接真启动器（写法已备好，本插件的测试从不执行它）：

```yaml
    runCommand: [python3, bench/goal_agent/launch.py]
    runCwd: /Users/<你>/Documents/ai-researcher-tracker
    refreshCommand: [...]   # 可选：运行完成后跑一次，再让面板重载
```

接真启动器时只开放 list、status 和出计划（--dry-run）；真正的启动和停止会回复“还没有开放”。

插件目录挪了位置后，profile 里的链接会失效，要重新执行一次 `dsh plugin add`。

## agent 能用的工具

| 工具 | 做什么 |
|---|---|
| `atlas_read` | 读数据：概览、某条信号、按优先级/阶段列信号、技术方向、资料库（按层、角色、地位、关键词筛）。数据文件变了会自动重读 |
| `atlas_open` | 让面板翻到某个地址，比如 `signal-13`、`library-outside`、`v=signals&pr=high`；回复里会说有没有面板收到 |
| `atlas_view` | 用户现在在面板的哪一页、哪一条 |
| `atlas_ui` | 看/写/清空覆盖样式，切换布局（side 在对话旁 / full 占满主区）。样式只用 `[data-block="…"]` 和 `:root` 变量写，不依赖页面的 class 名 |
| `atlas_run` | list / status / plan / start / stop。只有主人明确要求才出计划；先说清日期、模型和额度、规模（一天约 20–60 分钟、1700 万–6400 万 prompt tokens），主人同意后才启动；不自己换模型；一次只跑一个，再要就提示「已有运行在跑」；遇到 429 停下不重试 |

agent 也可以直接用自己的文件工具改 `ui/overlay.css` 或 `ui/panel.css`，面板会自动重载。

## 启动器约定

启动器是一个外部命令，有四个子命令，每次只打印一行 JSON，第一个字段是 `ok`；拒绝时是 `{ok:false, error, detail}`，面板原样显示 detail：

```
list
start --date D --model M --from <运行线> [--dry-run]
status [--label L]
stop --label L
```

各字段见 `dev/fake-run.mjs` 和 `test/runner.test.mjs`。进度只从 status 读，不解析日志；运行结果文件只读不写。

## 测试

```sh
npm test                      # 即 node --test test/*.test.mjs，20 个用例，只用假启动器
```

真模型验收（需要一个跑着的 DSH，日志里有带 token 的登录地址）：

```sh
node qa/journey.mjs --web-log <dsh 日志> --web-dir <Atlas web 目录> --out qa/run-01 \
  [--playwright <含 node_modules/playwright 的目录>] [--only 1,2,3]
```

每步写一行 `steps.jsonl`、一张截图；结果汇总见 `qa/run-01/SUMMARY.md`。跑之前清空假启动器状态（`<dataDir>/runs/`），否则同一天的运行线会提示已存在。

## 删除测试 profile

```sh
rm -rf ~/.dsh/profiles/atlas-qa
```

对话记录存在 DSH 共用的 `~/.dsh/storages` 里，删 profile 不会删掉它们，需要的话在 DSH 里手动归档。
