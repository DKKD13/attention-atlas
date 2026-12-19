# dsh-atlas：把 Atlas 研究面板装进 DeepSeek Harness

这是一个 DSH 插件。装上以后：
- 左侧导航多一个「Atlas」，点开是整页的 Atlas；对话右侧栏也可以开一个 Atlas 标签，边聊边看。
- DSH 里的 agent 多 5 个工具，可以替你读数据、翻到某一页、看你正在看什么、试着改面板样式、查看和启动回测运行。
- 面板里点「复制引用，贴给 agent」，引用会放进当前对话的输入框，等你改好再发，不会自动发出去。

面板本身就是 Atlas 的 `web/` 目录（只读，插件不改它），嵌在 iframe 里。

## 在这台 Mac 上试一下

1. 打开“终端”，运行（路径换成这个插件所在的位置）：
   ```sh
   <插件目录>/dev/start-mac.sh
   ```
   它会用 `atlas-qa` 这个 DSH 配置在 18190 端口启动 DSH，最后打印一行 `http://127.0.0.1:18190/?token=…`。模型的 key 只放进 DSH 进程的环境变量，不会打印出来。
2. 把那行地址复制到浏览器打开，就登录进 DSH 了。这个地址相当于登录凭证，只给自己用。
3. 左侧导航点「Atlas」看整页；或者点「新会话」，发一句话，再点右上角“打开右侧边栏”，选「Atlas 研究面板」，就能边聊边看。
4. 试着对 agent 说：「打开 Atlas 里编号 13 的信号」「把资料库切到外部来源，只看投资分析」「把高优先的颜色改成深蓝试试」「恢复原样」。
5. 用完关掉：`<插件目录>/dev/start-mac.sh stop`（只停这个脚本启动的那一个）。

再次运行 `start-mac.sh` 时如果 DSH 已经在跑，它只会重新打印登录地址。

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
    appendCwd: /绝对路径/Atlas 仓库    # 可选：运行跑完后自动并进这个仓库的 Atlas 数据
```

面板里的资料库要看本机的全部内容（不只是 agent 读过的那些），再加一行资料库的地址：

```yaml
    libraryHub: http://127.0.0.1:8765   # 本机 researcher-hub 的地址
```

只接受本机地址（`127.0.0.1`、`localhost`、`::1`，http）；写别的会在日志里说明并忽略，面板照旧。资料库里是用本人登录态抓来的材料，不走网络。

接真启动器时，真正的启动、停止和导出还要再加一行 `allowStart: true`，不加就会回复“还没有开放”。目前这一行没有打开；2026-12-19 只在只读守卫后面对真启动器调过列日期、查状态、试运行检查和审计（见 `qa/run-04/`），没有真启动过。

插件目录挪了位置后，profile 里的链接会失效，要重新执行一次 `dsh plugin add`。

## agent 能用的工具

| 工具 | 做什么 |
|---|---|
| `atlas_read` | 读数据：概览、某条信号、按优先级/阶段列信号、技术方向、资料库的逐条材料（和页面一样按层、角色、地位、类型、来源、哪次运行、篇幅、关键词筛）。数据文件变了会自动重读 |
| `atlas_open` | 让面板翻到某个地址或设好筛选，比如 `signal-13`、`v=library&layer=outside&role=投资分析`、`v=signals&priority=high`。每次都带一句 note，面板上会显示它和「回到之前」按钮 |
| `atlas_view` | 用户现在在面板的哪一页、哪一条、设了哪些筛选 |
| `atlas_ui` | 看/写/清空覆盖样式，切换布局（side 在对话旁 / full 占满主区）。样式只用 `[data-block="…"]` 和 `:root` 变量写，不依赖页面的 class 名 |
| `atlas_run` | list / status / plan / stop / export / audit / merge。agent 只能出计划，不能启动：计划出现在面板顶部，写着日期、模型、用谁的额度、规模（一天约 20–60 分钟、1700 万–6400 万 prompt tokens）和启动器的提醒，只有你点「确认启动」才会开始。跑着的时候面板顶部有「停止」。不自己换模型；一次只跑一个，再要就提示「已有运行在跑」；遇到 429 停下不重试 |

agent 也可以直接用自己的文件工具改 `ui/overlay.css` 或 `ui/panel.css`，面板会自动重载。

## 启动器约定

启动器是一个外部命令，每个子命令只打印一行 JSON，第一个字段是 `ok`；拒绝时是 `{ok:false, error, detail}`，面板和 agent 都把 detail 原样转给你：

```
list
start --date D [--model M] [--from <运行线>] [--dry-run] [--rerun]
status [--label L]          → {ok, runs:[…]}
stop --label L
export --label L
audit [--line L]            （只读）
```

各字段见 `dev/fake-run.mjs` 和 `test/runner.test.mjs`。插件的做法：
- 进度只从 status 读，不解析日志；跑着时显示开始时间、已跑几分钟、看到几个 agent、最近一步，不显示百分比。时间按北京时间显示。
- 启动约一分钟后看 `start_graph_ok`：是 false 就立刻停掉并告诉你这次作废；5 分钟还是 null 也会告诉你。
- `busy` 会隔几秒重试一次；`label_exists` 时 agent 会告诉你可以重跑成哪个名字，你同意才带 `--rerun`。
- 运行跑完后，如果配置了 `appendCwd`（Atlas 仓库的位置），就把这次运行并进 Atlas：先 `export --label`，再在那个仓库里跑 `python3 -I scripts/atlas_data.py append <导出目录>`，成功后面板重新载入。面板顶部写明并入了哪一天、几条信号还没有改写卡片、几条还没判断阶段；被拒绝时把原因原样写出来（最常见的是 `not_next`：只能并入接着页面现在那一天跑的下一天）。agent 用 `atlas_run` 的 `merge` 可以手动重新并入一次跑完的运行，用 `status` 或 `atlas_view` 能看到最近一次并入的结果。插件自己不写运行结果，并入由 Atlas 的脚本完成。

## 测试

```sh
npm test                      # 即 node --test test/*.test.mjs，24 个用例，只用假启动器；并入的用例在临时拷贝上跑真的 scripts/atlas_data.py
```

真模型验收（需要一个跑着的 DSH，日志里有带 token 的登录地址）：

```sh
node qa/journey.mjs --web-log ~/.dsh/profiles/atlas-qa/dsh-atlas-data/dsh.log --web-dir <Atlas web 目录> --out qa/run-02 \
  [--playwright <含 node_modules/playwright 的目录>] [--only 1,2,3]
```

每步写一行 `steps.jsonl`、一张截图；结果汇总见 `qa/run-02/SUMMARY.md`（上一版界面的结果在 `qa/run-01/`），并入运行的验收见 `qa/run-03/SUMMARY.md`（`--only 11`，要求 profile 的 `appendCwd` 指向一份临时克隆）。跑之前清空假启动器状态（`<dataDir>/runs/`），否则同一天的运行线会提示已存在。

## 删除测试 profile

```sh
rm -rf ~/.dsh/profiles/atlas-qa
```

对话记录存在 DSH 共用的 `~/.dsh/storages` 里，删 profile 不会删掉它们，需要的话在 DSH 里手动归档。
