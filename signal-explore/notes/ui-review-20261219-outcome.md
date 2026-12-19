# UI 复核第一轮（2026-12-19 12:13，Kimi k3.1-pro 在 Mac 上出的 20 条）：处理结果

云端改在 tools/render.py，改完用本机 headless Chromium 复测（见文末）。

## 已改（14 条）

- **第 1 条（高）标签与点错开**：删掉「右对齐放不下就把 lx 钉到估算宽度」那一支。现在三分支：放得下就左对齐；放不下就右对齐；右对齐也放不下就 `clamped`（从点出发、`max-width:min(320px,100%)`、省略号），并给每个标签加完整 `title`。标签的 left 一律等于它自己那个点的 left。
- **第 2 条（高）车道放不下时桌面端连文字也消失**：统计 `dropped`，只要 >0 就给 `.evs` 加 `show` 类（`.evs.show{display:block}`），并在图下补一句「有 N 个时间点在图上放不下标签，完整清单见上方列表」。
- **第 3 条（高）深色红底白字 3.08:1**：新增 `--on-red:light-dark(#ffffff,#10191e)`，`.tab`、`li.up .mv` 改用它。
- **第 7 条（高）红色同时表示信号与确认**：`.tier.l3` 改为 `--slate` 底 + `--on-red` 字；`.key div:first-child strong` 改回 `--ink`；卡片 hover 改 `--slate`。红色只留给信号与升级。
- **第 4 条 375px 的 levels 变成大框**：`.tiers{align-items:flex-start;gap:6px}`、`.tier{line-height:1.4;padding:3px 8px;max-width:100%;text-wrap:pretty}`。
- **第 5 条 l0 虚线弱到像占位**：`.tier.l0{border:1.5px dashed var(--mute);color:var(--mute)}`。
- **第 6 条 首页说明与实际 l0 类型不一致**：改成「灰色虚框 = 非定级或另记类收尾：不成立 / 空白 / 未证实 / 不定级 / 另记；它不是禁用，也不是没加载完」。
- **第 8 条 窄屏表格**：`table{min-width:640px}`、`th{white-space:nowrap}`，包装器输出 `tabindex="0" role="region" aria-label="数据表，可横向滚动"`，表前加「左右滑动看完整表格」（≥760px 隐藏），`.tw:focus-visible` 有轮廓。
- **第 9 条 样例字体没加载**：`page()` 的 head 补两条 preconnect 和 Inter / Source Serif 4 / Noto Serif SC 的 stylesheet，系统字体回退保留。
- **第 11 / 12 条 触控面积与焦点态**：`nav a` 和 `.tab` 改 `inline-flex` + `min-height:44px`，`nav.scroll` 垂直 padding 收到 4px；卡片补 `:focus-visible` 轮廓和 `:active` 底色。
- **第 13 条 首页流程链箭头甩行**：≤600px 改两列编号网格，隐藏箭头。
- **第 14 条 0 值被画成有长度的蓝条**：`v == 0` 时宽度取 0 并加 `zero` 类，`.bars span.b.zero{display:none}`。
- **第 15 条 窄屏密集点重叠**：点数 > 6 时轨道加 `dense`，`@media(max-width:700px){.track.dense{display:none}}`，日期轴与完整列表保留。
- **第 17 / 18 / 19 / 20 条**：加 `跳到正文` 跳过链接并把主体包进 `<main id="main">`；`h1,h2,h3{text-wrap:balance}`、`p,li{text-wrap:pretty}`；日期、关键数字、表格用 `tabular-nums`；首页空状态样式 `.empty` 备好。

## 没改（有理由）

- **第 10 条 首页按层级分组加小标题**：现在首页只有一个 h1 加一串卡片，插 h2 分组会改变卡片列表的结构，和第 17 条刚加的 `main` 一起动风险大；而且层级会随终审频繁变动，组边界会跟着跳。留到报告数再多一些、层级稳定下来再做。
- **第 16 条 100 格示意图加 role="img"**：同意方向，但这个图只在一份报告里出现，等它成为常用图块再统一加 `figure/figcaption`。
- **第 20 条的空状态 HTML**：样式加了，分支没加——`reports/` 为空时 render.py 更早就会报错退出，不会走到首页渲染。

## 复测（本机 headless Chromium，1280px 与 375px）

- 所有 `.lab` 的锚点与它对应的点的横坐标偏差 **0 px**（之前最远 885px）；gpu-rent 页 4 点 4 标签，kv 页 10 点 8 标签、另外 2 个走事件列表。
- 1280px 与 375px 下页面横向溢出均为 **0**。
- 深色下 `.tier.l3` 实测为 `#10191e` 字 / `#7fb6d0` 底，`.tab` 为 `#10191e` 字 / `#ff5a4e` 底，都在 4.5:1 以上。
