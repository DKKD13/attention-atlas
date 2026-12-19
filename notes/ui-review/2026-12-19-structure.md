# Atlas 结构与语义评审（kimi 跑的，2026-12-19 第二轮）

评的是 main 82ea4a7。上一轮评的是选择器和中文串，这一轮只评结构和语义：间距、字号、颜色用量都不再提（上一轮已经落地）。
跑的人：本机 kimi code 的免费接口，模型 coding-model-pro-1216，四路独立调用，互不共享上下文，只读不改代码。
喂进去的规则：仓库自己的 `.interface-design/system.md`，以及作者本人的 interface-design、impeccable（含 craft floor）、kimi-design 三份规范。
每条格式：位置（文件:行号 + 元素或选择器）｜问题｜改成什么。拿不准的另起一节「需要复核」。

| 路 | 范围 | 用时 | 进 tok | 出 tok | 正文 | 需复核 |
|---|---|---|---|---|---|---|
| 一 | web/index.html 整份 | 281s | 16,346 | 20,952 | 12 | 6 |
| 二 | web/app.js 的标题层级与 landmark | 364s | 31,813 | 29,294 | 13 | 5 |
| 三 | web/app.js 的表格、表单、可交互元素语义 | 347s | 31,102 | 25,393 | 16 | 7 |
| 四 | plugin/ui/panel.css 与 plugin/lib/client.js | 437s | 23,954 | 33,669 | 15 | 6 |

正文一共 56 条，需复核 24 条。四路都是 finish_reason=stop，没有遇到限流或额度提示。
第二、三路喂的是 app.js 里按关键字抽出的行（带原始行号，中间略去的地方写了省略号），不是整份文件，所以它看不到的上下文都进了「需要复核」。

## 核过的部分
回原文件逐一比对了被引用最多的那些行，全部对得上：
- index.html：第 2 行确有写死的 `data-theme="light"`；第 6 行 favicon 是 `data:,`；第 8 行 meta 名为 `claude:search`、整段英文、写死 2,595 条；第 9 行读 localStorage 与系统暗色在同一个 try 里；第 17 行 brand 的 `aria-label` 盖住了可见文字「研究者注意力」；第 24 行 `href="#signals"` 配 `data-tab="watch"`；第 36 行 main 内是 `<p class="empty">正在载入</p>` 且全页无 noscript；第 40 行 toast 带 `role="status"` 和 `hidden`；第 44 行搜索框没有 combobox 语义；第 48–54 行七个脚本都没有 defer。
- app.js：463/465、475/477、497、1579/1584、1917、2011/2015、628、660、703、1004、1059、1079 这些行的元素和引文都与评审所述一致。
- panel.css：第 9–11 行确实在 `.atlas-wrap` 上重定义了 `--paper`、`--ink`、`--rule` 等无前缀变量；第 15–20 行暗色只挂在 `prefers-color-scheme`；第 23 行 `.atlas-strips` 是 `flex: none` 且没有高度上限；第 27 行 `.atlas-step` 的基准确为 `16em`。
- client.js：第 75 行 postMessage 用 `"*"`；第 136–141 行只比对 `e.source`，没有校验 `e.origin`；第 295 行 iframe 有 `title: "Atlas"` 但没有 sandbox。

## 先看哪几条（这一节是本机的判断，不是模型写的）
1. 面板内嵌页框没有 sandbox，发消息用通配源，收消息不校验来源（client.js:75、136–141、295）。
2. 面板在 `.atlas-wrap` 上重定义了 Atlas 的全局变量名，又只跟系统暗色走，和页面自己的 `[data-theme="dark"]` 会打架（panel.css:9–11、15–20）。
3. 脚本加载失败或被禁时整页停在「正在载入」，没有 noscript 兜底（index.html:36）。
4. 多条提示条同时折行时 `.atlas-strips` 没有高度上限，会把页框压到接近零高（panel.css:23）。
5. 资料库等页面从 h1 直接跳到 h3，aside 里的 h3 在大纲里挂错了位置（app.js:628、1059、477 等）。
6. 顶栏导航的 `data-tab` 还是旧名（watch / objects / people / log），和地址对不上（index.html:24–28）。

## 一、web/index.html（外壳）

- web/index.html:36 `<main id="view" tabindex="-1">` 与 48–54 `<script src="...">`｜整页内容全靠底部脚本注入，外壳没有 `<noscript>`；在禁用脚本、宿主沙箱拦截脚本或 `app.js` 加载失败时，页面会永远停在 `"正在载入"`，不符合 `.empty`「一句发生了什么，一句怎么办」的规则｜在 `<main>` 内补 `<noscript>` 说明当前环境跑不了脚本以及怎么继续，并给初始占位加上加载状态语义（如 `role="status"`）。
- web/index.html:9 首屏内联 `<script>` 与 web/index.html:2 `<html lang="zh-CN" data-theme="light">`｜`localStorage.getItem("atlas-theme")` 和 `matchMedia("(prefers-color-scheme: dark)")` 放在同一个 `try` 里，嵌入受限 iframe 导致读取存储抛错时会直接进 `catch(e){}`，跳过系统暗色判断并沿用第 2 行写死的 `data-theme="light"`；而 `:root` 本就是亮色，这个属性既多余又会锁死亮色｜把读取 `localStorage` 单独包进 `try`，失败时仍按 `prefers-color-scheme` 决定主题，并删掉第 2 行写死的 `data-theme="light"`。
- web/index.html:24–28 `nav.nav a[data-tab]`｜同一链接上的路由地址和 `data-tab` 语义错位：`href="#signals"` 配 `data-tab="watch"`、`href="#topics"` 配 `data-tab="objects"`、`href="#library"` 配 `data-tab="people"`、`href="#runs"` 配 `data-tab="log"`，是旧命名残留，违背「地址用全名」「人和 agent 都要能手写地址」的约定｜若脚本已不读这组旧键就直接删掉 `data-tab`；若仍在用，就统一改成与 `href` 一致的 `signals` / `topics` / `library` / `runs` 并同步脚本与文档。
- web/index.html:48–54 `<script src="data/...">`、`<script src="app.js">`｜6 份数据脚本和 `app.js` 全部是不带 `defer` 的同步阻塞脚本，浏览器要依次下载执行完才结束解析，且后面没有任何依赖它们同步执行的内联脚本｜给这 7 个脚本统一加上 `defer`，在保持现有先后顺序的前提下让外壳先完成解析和绘制。
- web/index.html:16–36 `<header class="rail">` 至 `<main id="view" tabindex="-1">`｜`<main>` 已经留了 `tabindex="-1"` 供程序聚焦，但前面顶栏/侧栏里有品牌链接、搜索按钮、7 个导航链接和主题按钮共 10 个 Tab 停靠点，外壳却没有跳过导航的链接｜在 `<header>` 之前加一条指向 `#view` 的「跳到正文」链接，平时视觉隐藏、获得焦点时显示。
- web/index.html:41–42 `#switcher` 与 `.sw-box[role="dialog"]`｜用外层 `<div class="switcher" id="switcher" hidden>` 包内层 `role="dialog" aria-modal="true"` 手写模态框，多了一层包裹，且背景里的 `<header>`、`<main>`、`<aside>` 没有 `inert`，原生 Esc 关闭、焦点圈定与焦点归还都没有平台兜底｜改用单个原生 `<dialog>` 元素配合 `showModal()` 与 `::backdrop`，去掉外层 `#switcher` 包裹。
- web/index.html:44–45 `<input id="q">` 与 `<ul class="sw-list" id="results">`｜输入框只是普通 `type="search"`，没有 combobox 角色和 `aria-controls="results"`、`aria-autocomplete="list"`，下面的 `#results` 也没有 `role="listbox"`，读屏无法把输入框和候选结果关联起来｜给 `#q` 补齐 combobox 语义与对 `#results` 的控制关系（展开态和当前高亮项由脚本同步），并给 `#results` 加上 `role="listbox"`。
- web/index.html:40 `<div class="toast" id="toast" role="status" hidden>`｜`role="status"` 实时播报区初始带了 `hidden`，不在无障碍树里；若脚本在同一帧里去掉 `hidden` 并写入文字，读屏容易漏报这条带「回到之前」的提示｜让 `#toast` 常驻无障碍树，空闲时只做视觉隐藏而不挂 `hidden`，有消息时再写入文本。
- web/index.html:8 `<meta name="claude:search">`｜文档声明了 `lang="zh-CN"`，但唯一的描述 meta 用了私有名称 `claude:search`、整段英文，还把动态条数写死成 `"2,595 items"`，数据更新后容易和 `data/library-items.js` 脱节，同时缺少标准的中文 `<meta name="description">`｜去掉写死的条数（改为不带具体数字的描述或由构建生成），并补一条与页面语言一致的标准 `<meta name="description">`。
- web/index.html:6 `<link rel="icon" href="data:,">`｜用空 data URL 占位压掉图标请求，浏览器标签页、书签和宿主工作台面板列表里都拿不到可识别的站点图标｜换成内联 SVG data URI 的简洁几何图标，同样不发额外请求，不留空 `data:,`。
- web/index.html:18 `<button type="button" class="search" id="searchBtn">`｜按钮只有 `aria-label="搜索信号、技术方向或研究者"`，没有声明它会弹出对话框，也没有指向弹层的控制关系｜给 `#searchBtn` 加上 `aria-haspopup="dialog"` 和指向搜索对话框的 `aria-controls`。
- web/index.html:17 `<a class="brand" href="#overview" aria-label="Atlas 概览">`｜可见文字包含 `"研究者注意力"`，却被 `aria-label="Atlas 概览"` 整个覆盖，读屏结果和屏幕可见标签不一致｜去掉这个 `aria-label`，让链接直接读出可见文字「Atlas 研究者注意力」。

### 需要复核

- web/index.html:23–29 `nav.nav a` 与 web/index.html:7 `<title>`｜初始 HTML 里没有任何 `aria-current="page"`｜复核 `app.js` 在 hash 路由切换时是否同步维护 `aria-current="page"`，以及是否按当前页/条目更新 `document.title`（而非一直停在 `"Atlas · AI 研究者注意力图谱"`）。
- web/index.html:48–53 非首屏数据脚本｜按第 8 行描述首屏只开概览，但 `data/gmap.js`、`data/reader.js`、`data/runs.js`、`data/library.js`、`data/library-items.js` 全部在首屏载入｜复核 `app.js` 首屏渲染和导航计数（`#nSignals`、`#nTopics`、`#nLibrary`、`#nRuns`）是否必须立即拿到这些数据；若只服务对应子页，应改为进入该页时再按需加载。
- web/index.html:9–11 首屏内联脚本与 web/index.html:44 `<input id="q" type="search">`｜首屏脚本只读了一次系统暗色偏好，没有像第 11 行宽度 `mq` 那样监听 `"change"`；`<head>` 里也没有 `color-scheme` 声明｜复核 `app.js` 是否补了系统主题变化监听，以及 `style.css` 是否已设置 `color-scheme`（未设置则补 `<meta name="color-scheme" content="light dark">`，避免暗色下原生搜索框配色不跟随）。
- web/index.html:8 `<meta name="claude:search">`｜不确定 `claude:search` 是不是宿主规定的必需字段，也不确定 `"2,595 items"` 是手写还是构建注入｜对照 `docs/PLUGIN.md` 和构建脚本核对；若是宿主必需字段就保留名称，只处理语言与硬编码数字。
- web/index.html:37 `<aside class="assist" id="assist" data-block="library.assistant">`｜该 landmark 放在全局 `.shell` 里、在 `<main id="view">` 之外，命名却挂在 `library.` 下（顶栏用的是 `data-block="shell.nav"`）｜复核它是资料库专属还是全站通用；若全站通用，改成 `shell.*` 命名并与 `docs/PLUGIN.md` 对齐。
- web/index.html:41–46 `#switcher` 与 web/index.html:24–28 `.n` 计数｜仅凭外壳看不出弹层键盘行为和导航条数文案｜复核 `app.js` 是否实现了弹层 Esc 关闭、焦点圈定与归还、方向键选择候选，以及 `#nSignals` 等计数在读屏文本里是否带单位（条、位、次）。
## 二、web/app.js：标题层级与 landmark

web/app.js:628、1045、1075 `section.fct > h3.fct-h`（`<section class="fct" data-facet="${f.k}"><h3 class="fct-h">`、`<section class="fct" data-facet="time"><h3 class="fct-h"><span>发布时间</span>`）｜资料库「逐条看」左侧筛选栏在 DOM 中排在结果区之前（659 在 661 前，1078 在 1080 前），筛选组直接用 `<h3>`；未选人物或来源时全页只有 `<h1 class="h-page">资料库</h1>`（703、1226），从 h1 直接跳到 h3；选中人物或来源时，`<h2 class="h-item">`（1004、1016）反而排在这些 h3 之后，大纲顺序倒置｜把筛选组标题改为 h2，或给筛选栏设一个 h2 级标题、筛选组保留 h3，保证 h1 之后先出现 h2。
web/app.js:1059、1061 `section.pin > h3.grp-h`、`h3.grp-h`（`<h3 class="grp-h"><span>置顶的一条</span>`、`<h3 class="grp-h">当前筛选的其他条目</h3>`）｜资料库结果区这两个分组标题在未选人物或来源时同样从 h1 直接跳到 h3；选中人物或来源时，又会在大纲里变成该人物或来源 h2（1004、1016）的下级，而不是结果列表的分组｜给结果区 `.res` 设一个 h2 级标题（如当前视图名或结果计数），把这两个分组标题置于其下；或直接改为 h2。
web/app.js:477-480、514、1584 `aside.aside section h3`（`<section><h3>关联这个方向的信号</h3>`、`<section><h3>出现在这些方向的时间线上</h3>`、`<aside class="aside"><section><h3>你的判定<small>只存在这个浏览器里</small></h3>`）｜技术方向详情、人物页、正式信号页的 `<aside class="aside">`（475、512、1584）与 `.main` 并列，内部 `<section>` 却直接用 `<h3>`；读屏标题大纲会把它们挂到正文最后一个 h2（「时间线」472、「历史」510、正式信号最后一个字段）下面；正式信号页「你的判定」因此嵌在左侧字段 h2 下，与 1585 的「和你的判定分开记」矛盾｜把 `<aside class="aside">` 内各 `<section>` 的 `<h3>` 改为 `<h2>`，并给这三个 `<aside>` 加 `aria-label` 说明用途。
web/app.js:1918、2011、2015、2016、2022、2025、2026 `#mapPick`、`h3.pick-t`、`h4.rd-h`（`<div id="mapPick"></div>`、`<h3 class="pick-t">${esc(short(o))}</h3>`、`<h4 class="rd-h">为什么值得关注</h4>`、`<h4 class="rd-h">关联这个方向的信号</h4>`、`<h4 class="rd-h">最近几条</h4>`）｜图谱页 `<aside class="map-rail" aria-label="选中的内容和图例">`（1917）里，`#mapPick` 排在「颜色表示什么」等 `<h2>`（1920、1923、1924）之前，本身只是 `<div>`，选中内容后却用 h3/h4；一旦选中，大纲先跳到 h3/h4 再回到 h2｜把 `.pick` 容器改为 `<section>`，`h3.pick-t` 改为 `<h2>`，其下三个 `h4.rd-h` 改为 `<h3>`。
web/app.js:660、1079 `div.facets`（`<div class="facets" id="libFacets" data-block="library.facets" aria-label="筛选">`、`<div class="facets" id="libSide" data-block="library.facets" aria-label="筛选" aria-busy="${!facOk}">`）｜在无 `role` 的 `<div>` 上写 `aria-label="筛选"`，`generic` 角色不支持命名，读屏会忽略这个名称，筛选栏也不会成为 landmark（1079 的 `aria-busy` 有效，但名称无效）｜把筛选栏容器改为 `<aside>` 或 `<nav>`，或加 `role="region"`，保留 `aria-label="筛选"`。
web/app.js:463、497、1579 `div.main > section.sec`（463 `<section class="sec">` 包 465 `<h1 class="h-page">${esc(o.title)}</h1>`；497 `<section class="sec">` 包 499 `<h1 class="h-page">${esc(p.name)}</h1>`；1579 `<section class="sec">` 包 1580 `<h1 class="h-page">${esc(s.title)}</h1>`）｜技术方向详情、人物页、正式信号页把含 `<h1>` 的页头包在 `<section class="sec">` 里，与后面的 `<section class="sec"><h2 ...>` 并列；`<h1>` 在结构上变成第一个摘要区块的标题，而不是整页主内容的标题｜去掉包 `<h1>` 的 `<section>`，改用 `<header>`（与列表页 `.pg-head` 一致），或把 `.main` 改为 `<article>`、页头用 `<header>`，让各 `<h2>` 区块同属这个 `<h1>`。
web/app.js:443 `section.sec`（`<section class="sec">${seg}`）｜技术方向列表页这个 `<section>` 里只有筛选页签、表格和 `<p class="note">`，没有标题，也没有 `aria-label` / `aria-labelledby`｜在 `<section>` 内补一个 `<h2>`，或改为 `<div>`，让表格直接跟在 `<header class="pg-head">` 的 `<h1>` 之后。
web/app.js:693 `section.lib-sec[data-block="library.cited"]`（`<section class="sec lib-sec" data-block="library.cited"><p class="note">agent 在技术方向和人物页里引用过的原始链接，每行下面是引用它的那句话。</p>${seg}`）｜资料库「agent 引用过的链接」视图的 `<section>` 直接以说明段落开头，没有标题｜补一个 `<h2 class="h-sec">`（与 679、1215 的 `lib-sec` 一致），或把外层 `<section>` 改为 `<div>`。
web/app.js:1188 `section.sec[data-block="library.portrait"]`（`<section class="sec" data-block="library.portrait">`，下一行 1189 为 `<p class="by">资料库写的画像`）｜资料库人物画像区块自身没有标题，内部列表在 1184 用的是 `<section class="pt-list"><h3 class="h-sec">${title}</h3>`｜给画像区块补一个 `<h2>`，内部 `pt-list` 保持 `<h3>`；若不需要独立区块语义，把外层改为 `<div>`。
web/app.js:1044、1045 `details.fct` 与 `section.fct`（`<details class="fct" data-facet="${f.k}"...><summary class="fct-h"`、`<section class="fct" data-facet="${f.k}"><h3 class="fct-h">`）｜资料库筛选栏里折叠的筛选组用 `summary` 不进标题大纲，非折叠的用 `<section>`+标题进大纲，同一列只有部分筛选组出现在标题列表里｜统一两种筛选组的语义：要么都作为同级标题进入大纲，要么都不用 `<section>`+标题、统一靠筛选栏 landmark 加分组标签。
web/app.js:1951 `section.prog`（`<section class="prog" aria-label="各技术方向的进展" data-block="map.progress">`，1952 为 `<h2 class="h-sec">进展<small>`）｜用 `aria-label` 直接给区域定名，与内部可见标题「进展」不一致，也没有关联到该 `<h2>`｜去掉 `aria-label`，给 `<h2>` 加 `id` 并改用 `aria-labelledby` 指向它。
web/app.js:1059 `section.pin`（`<section class="pin" data-block="library.pinned" aria-label="置顶的一条"><h3 class="grp-h"><span>置顶的一条</span>`）｜`aria-label` 与内部标题文字重复，用硬编码标签代替标题关联，改文案时容易两处脱节｜去掉 `aria-label`，改为 `aria-labelledby` 指向标题元素的 `id`。
web/app.js:1920 `div.tabs[role="group"]`（`<section class="sec"><h2 class="h-sec">颜色表示什么</h2><div class="tabs" role="group" aria-label="颜色表示什么">`）｜控件组的 `aria-label` 与所属区块的 `<h2>` 重名，但这组按钮实际切换的是「主题分组」和「立场」，重名没有说明控件作用｜把控件组的 `aria-label` 改成说明切换动作的名称（如「圆盘上色方式」）。

## 需要复核

- **外壳的 `<main>`、`<header>`、`<nav>`**：所给片段没有外壳渲染代码。若外层没有 `<main>`，各页的 `.page` / `.desk`（428、1601、1635、1648）和条目页的 `<div class="main">`（461、495、1577）都不是主内容 landmark；若外层有全站 `<header>` 且视图不在 `<main>`/`<article>`/`<section>` 内，`<header class="ov-head" data-block="overview.lead">`（388）和各页 `<header class="pg-head">`（442、699、703、1226、1649）会被映射为 `banner`，与全站 `<header>` 同页重复；同时需确认全站主导航 `<nav>` 的 `aria-label` 是否与页内 `<nav class="crumbs" aria-label="位置">`（462、496、1578）重名。
- **图谱页是否从 `<h1>` 开始**：`vMap` 开头在 1908 之前被省略；可见部分只有 `<p class="map-title" id="mapTitle"><b>语义图谱</b></p>`（1909），随后直接是 `<h2 class="h-sec">`（1920、1923、1924、1952）。若前面没有 `<h1>`，图谱页缺少 `<h1>`。
- **正式信号详情是否与信号工作台同页出现两个 `<h1>`**：工作台列表有 `<h1 class="h-desk">信号</h1>`（1602），正式信号详情返回 `<div class="page item-page" data-block="signals.detail">` 且含 `<h1 class="h-page">${esc(s.title)}</h1>`（1577、1580）。路由和 1605-1616 行被省略，需确认 `sigPage`（1587）命中时是整页提前返回，还是插进 `.desk-detail`；若是后者，同页会有两个 `<h1>`，`data-block="signals.detail"` 也会重复。
- **`md()` 渲染原文是否注入 `<h1>` 或跳级标题**：1562（`${md(w.raw, "")}`）、1583（`${md(s.raw, "")}`）、1639（`${md(body, "")}`）以及 467、470、471、503、1582 都直接插入 markdown 渲染结果；1634 用 `(String(cur.src).match(/^#\s+(.*)$/m) || [])[1]` 提取标题，说明原文含 `# `。需复核 `md()` 是否剥掉首个 `# ` 并把内部标题整体降级到所在区块标题之下。
- **信号详情「两版并排」的标题**：1568 的 `<article class="detail${both ? " wide" : ""}" data-block="signals.detail">` 在 1570-1575 行被省略；若 `both` 为真时两版都渲染 `<h2 class="h-page">${esc(str(c.title))}</h2>`（1550），同一 `<article>` 会出现两个同级文章标题，且各自的 `<h3 class="rd-h">`（1548、1554-1558）并列，需复核是否按作者分区或加了区分标题。
## 三、web/app.js：表格、表单与可交互元素

1. `web/app.js:627、1038`（`.fct li a`）｜多选筛选项是 `<a href>` 加 `aria-current="${picked.includes(v)}"`（1038 为 `picked.includes(val)`）；`aria-current` 表示一组里唯一的"当前项"，多选时同组会同时出现多个 `aria-current="true"`，读屏念成"当前"而不是"已勾选"，未选项还多输出一个 `aria-current="false"`｜改成 `<button type="button" aria-pressed="true|false">`（或 `role="checkbox"` 加 `aria-checked`）由脚本同步地址；若必须保留链接，去掉 `aria-current`，在链接内加 `.sr` 状态文字如"已选"。
2. `web/app.js:2288、2300`（`.sw-list a`）｜`<a href>` 上写 `aria-selected="${i === swSel}"`，link 角色不支持 `aria-selected`，读屏会忽略；选项没有 `id`，方向键只改 `aria-selected` 不移焦点，上下移动时读屏不知道停在哪一条｜列表容器加 `role="listbox"`，每项用 `role="option"` 带稳定 `id` 和 `aria-selected`，输入框加 `role="combobox"` 与 `aria-activedescendant` 指向当前项；或方向键直接把焦点移到对应 `<a>` 并去掉 `aria-selected`。
3. `web/app.js:424、1617`（`td.barc`，配合 `329` `.lbar`）｜`<td class="barc"${tipAttr(layerText(r))}>${layerBar(r, top1)}</td>` 里唯一内容是 `<span class="lbar" aria-hidden="true"`，三层条数只经 `tipAttr` 挂在提示上，单元格本身没有可读文本，读屏在"分三层""三层各占多少"列读到空单元格｜保留 `.lbar` 的 `aria-hidden="true"`，在 `td` 内补 `<span class="sr">${esc(layerText(r))}</span>`。
4. `web/app.js:1044`（`details.fct > summary.fct-h`）｜`<summary class="fct-h" data-fk="fold:${f.k}">` 里嵌了 `1039` 的 `<a href="...">清除</a>`，点链接会连带触发折叠，读屏会把链接念成折叠按钮的一部分｜把"清除"移出 `<summary>`，放到 `body` 内列表上方。
5. `web/app.js:963`（`[data-act="hub-open"]`、`[data-act="hub-close"]`）｜"展开全文""收起"按钮就地展开收起条目正文，却没有 `aria-expanded`，读屏只能靠按钮文字推断状态｜给两个按钮分别加 `aria-expanded="false"` / `aria-expanded="true"`，展开正文容器有 id 时再加 `aria-controls`。
6. `web/app.js:659、1078、1227`（`.facets-toggle`、`[data-act="assist"]`）｜三处按钮都写了 `aria-expanded`，但都没有 `aria-controls` 指向受控面板；且两处筛选面板 id 不统一（`660` 是 `id="libFacets"`，`1079` 是 `id="libSide"`），读屏无法从按钮定位受控区｜给按钮加 `aria-controls`，两处筛选面板统一 id，助理面板容器也设固定 id 供指向。
7. `web/app.js:368`（`.pv-b zero`）、`660、1079`（`.facets`）｜在无角色的 `<span>` 和 `<div>` 上写 `aria-label`（`<span class="pv-b zero" aria-label="${esc(say)}">0</span>`、`aria-label="筛选"`），generic 角色不支持命名，读屏会忽略：0 的格子只念"0"（同行非 0 格是 `<a>` 能念全），筛选区也没有地标名字｜`368` 去掉 `aria-label` 改成 `0` 加 `<span class="sr">${esc(say)}</span>`；`660、1079` 加 `role="region"`（或改用 `<aside>`/`<section>`）后保留 `aria-label="筛选"`。
8. `web/app.js:269`（`md()` 生成的 `table.tbl`）｜表头是 `<th>${inline(c, base)}</th>`，没有 `scope="col"`，表也没有 `<caption>` 或 `aria-label`｜表头改为 `<th scope="col">`，并按所在小节给表加 `<caption class="sr">` 或 `aria-label`。
9. `web/app.js:694`（`library.cited` 的 `table.tbl`）及 `423、444、507、676、680、1213、1219、1622`（其余 `table.tbl`）｜全文件只有 `372` 的 `.pv` 有 `<caption class="sr">`，其余数据表都没有程序化表名；`694` 所在的 `<section class="sec lib-sec" data-block="library.cited">` 里连标题元素都没有，读屏按表格跳转时分不清是哪张表｜`694` 加 `<caption class="sr">`，其余表加 `<caption class="sr">` 或用 `aria-labelledby` 指向已有小节标题。
10. `web/app.js:662、1082`（`#libN`）｜结果条数随筛选动态变化（`${p ? p.n : "正在读取"}`），`1079、1080` 虽然在 `#libSide`/`#libRes` 上设了 `aria-busy`，但它们不是 live region，读屏不会播报加载完成和条数变化｜给 `#libN` 加 `role="status"`（或 `aria-live="polite"`）。
11. `web/app.js:1567、1920、1584`（`[data-act="writer"]`、`[data-act="mcolor"]`、`[data-act="verdict"]`）｜"看哪一版改写""颜色表示什么""你的判定"都是互斥单选，却用一组各自独立的 `aria-pressed` 按钮，读屏听起来像多个可独立开关的切换按钮｜改成 `role="radiogroup"` 加 `role="radio"`/`aria-checked`（或 `tablist`/`tab`），并支持方向键切换。
12. `web/app.js:319`（`[data-act="mine"]`）｜同时用了 `aria-pressed` 又切换按钮文字（`"已加自选"` / `"加入自选"`），读屏会念"已加自选，已按下"，文字与状态重复｜保留 `aria-pressed` 时固定按钮文字（如"自选"），或去掉 `aria-pressed` 只改文字。
13. `web/app.js:1946`（`.pd`）｜`aria-label="${esc(t.date)} ${esc(cut(plain(t.who), 40))}"` 只有日期和人物，`1925` 说明的"大小是深度，空心是只有题名"只体现在 `.hollow` 和圆点样式里，深度和题名状态只出现在 `tipAttr` 提示中，没进名字｜把深度（没写则写"没写"）和"只有题名"补进 `aria-label`，与 `tipAttr` 内容一致。
14. `web/app.js:628、1045、1059、1075`（`h3.fct-h`、`h3.grp-h`）｜标题里嵌了 `<a>清除</a>` 和 `<a ...>取消置顶</a>`，读屏的标题列表会把操作链接一起念成标题（如"角色 清除""置顶的一条 取消置顶"）｜把链接移出 `h3`，放在同级容器里对齐。
15. `web/app.js:462、496、1578`（`nav.crumbs`）｜面包屑当前页那一级是普通 `<span>`，没有 `aria-current="page"`，分隔符 `<span>/</span>` 也没有 `aria-hidden="true"`，读屏会念出斜杠且不报当前页｜当前页改为 `<span aria-current="page">`，分隔符加 `aria-hidden="true"`。
16. `web/app.js:424`（`tr.cur`）｜概览"最近几次运行"表只用 `<tr${r === RUN ? ' class="cur"' : ""}>` 标出当前显示的运行，行内没有对应文字或状态（`1616` 的运行记录表写了"页面现在显示的这次"）｜在 `424` 的行头补 `.sr` 文字"页面现在显示的这次"。

以上未列出的检查项在本片段中的事实：所有 `<button>` 都写了 `type="button"`；搜索框（`629、662、1040、1082、1218`）、下拉框（`663、1082、1924`）、日期框（`1076`）、滑块（`1913`）和文本域（`1329`）都有可访问名字；`.chip-x`（`409、634、1047`）都是带 `href` 和 `aria-label="取消筛选：…"` 的链接，名字包含可见文字。

## 需要复核

- `web/app.js:440、673、1204`（`tr.click`）：整行点击的事件代理代码不在本次片段里。三行的 `<th scope="row">` 内都有指向同一地址的 `<a href>`，键盘 Tab 能到达目标页；需要复核两点：点行内其他链接（`1206、1207` 的条数链接）时会不会同时触发 `data-href` 跳转；整行点击是否另有键盘处理。
- `web/app.js:1454、232`（依赖 `tipAttr()` 实现）：`tipAttr` 的定义不在片段里。若它只输出 `data-tip`（同 `231` 直接写的 `data-tip`），则 `1454` 的 `<span class="as-cite bad" tabindex="0"...>?</span>` 读屏只会念"?"，`232` 的 `<span class="srcmark" tabindex="0" data-tip="...">` 的说明也读不到，且这类可聚焦 span 没有角色。
- `web/app.js:1946、1948`（`.pd`、`.pl`）：`updateMapChrome()` 在 `2000` 行后被截断，只看到更新 `mfam`/`manchor`/`mcolor`（`1997–1999`），看不到选中某个方向或点后是否给 `.pl`/`.pd` 同步 `aria-pressed` 或 `aria-current`；另外每条时间线条目都是一个 Tab 停靠点，是否有 roving tabindex 或方向键导航需要复核。
- `web/app.js:1911`（`[data-act="mplay"]`）：初始为 `aria-label="回放"`，播放/暂停切换时是否更新 `aria-label` 或 `aria-pressed` 不在片段里。
- `web/app.js:2288` 附近（`.sw-list` 外层列表与输入框）：片段里看不到输入框是否已有 `role="combobox"`、`aria-expanded`、`aria-controls`，以及打开/关闭面板时的焦点进出。
- `web/app.js:1227、1255`（`[data-act="assist"]`）：`aria-expanded` 切换时焦点是否移入助理面板、收起时是否回到触发按钮，以及面板容器是否已有稳定 id，需要复核。
- `web/app.js:440、445、1902、1948`（`famDot()`）：定义不在片段里，需确认输出的是空装饰元素或带 `aria-hidden="true"`，否则会污染链接和按钮名字。
## 四、plugin/ui/panel.css 与 plugin/lib/client.js

1. `plugin/lib/client.js:295 iframe.atlas-frame + plugin/lib/client.js:75 sendTo + plugin/lib/client.js:136-141 onMessage`｜内嵌页框没有 sandbox 属性，向页框发消息用通配源 `"*"`，收消息只比对 `e.source` 不校验 `e.origin`；一旦同源页框内发生跳转或被导航到外部地址，新文档仍可冒充 `"atlas.cite"` 往对话输入框写草稿，且页框保留顶层跳转、弹窗等全部能力｜给 iframe 加最小权限的 sandbox（先保留 allow-scripts 与 allow-same-origin，禁掉顶层导航、弹窗、模态框），把 `"*"` 改为 `window.location.origin`，并在 onMessage 开头校验 `e.origin === window.location.origin`
2. `plugin/ui/panel.css:15-20 @media (prefers-color-scheme: dark) .atlas-wrap + plugin/ui/panel.css:13,41,44 .atlas-wrap / .atlas-runs-btn / .atlas-sheet`｜面板暗色 token 只跟系统 `"prefers-color-scheme: dark"` 走，不跟 Atlas 规则的 `[data-theme="dark"]` 走，背景却吃宿主的 `"var(--canvas, var(--paper))"`；当宿主或 Atlas 手动切暗色且与系统主题相反时，面板变成深底配 `"--ink: #17160f"` 深字，且 `.atlas-runs-btn` 与 `.atlas-sheet` 仍用 `"var(--paper)"` 浮出异色底｜把暗色覆盖挂到 `[data-theme="dark"] .atlas-wrap` 下（系统媒体查询只作无属性时的兜底），并让 `.atlas-runs-btn` 与 `.atlas-sheet` 的背景统一改用与 `.atlas-wrap` 相同的画布变量
3. `plugin/ui/panel.css:9-11,17-19 .atlas-wrap + plugin/lib/client.js:59 ensurePanelCss`｜样式表直接插进宿主 `document.head`，却在 `.atlas-wrap` 上原样重定义 `"--paper"` `"--ink"` `"--ink-soft"` `"--graphite"` `"--rule"` `"--rule-firm"` `"--rule-ctl"` `"--float"` 这组无前缀变量：既与 Atlas 页面 token 形成两份会漂移的拷贝，又会通过继承覆盖 `.atlas-wrap` 子树内任何宿主插槽或浮层用到的同名变量｜把面板本地副本改为面板专属前缀（如 `--atlas-panel-*`），或由同一份 token 源生成，不在宿主文档树里占用 Atlas 的全局变量名
4. `plugin/ui/panel.css:23 .atlas-strips + plugin/ui/panel.css:26-31 .atlas-strip / .atlas-strip b / .atlas-step + plugin/lib/client.js:219,233 Strip`｜299px 宽时提示条内容盒约 275px，`.atlas-step` 的弹性基准 `"16em"`（192px）加上 `"flex: none"` 的状态词和列间距后超出单行：遇到 `"运行完成，面板已刷新"`（约 120px）时正文直接被挤到第二行，其余带按钮的短条也会把按钮挤到单独一行；而 `.atlas-strips` 是 `"flex: none"` 且无高度上限与滚动，多条提示同时出现并折行时会把 `.atlas-frame` 压到接近零高｜用容器查询在窄栏下调小 `.atlas-step` 的弹性基准或改为按内容收缩，让短状态词、正文与按钮能合理同行，并给 `.atlas-strips` 设最大高度与纵向滚动（或折叠次要条）以保住 iframe 高度
5. `plugin/lib/client.js:262-263,293-294 RunSheet / .atlas-runs-btn`｜`"role": "dialog"` 的运行浮层缺少完整对话框行为：打开后焦点仍停在触发按钮上，没有 Escape 关闭，点 `"关闭"` 卸载按钮后焦点掉回 document.body，从关闭按钮继续 Tab 会直接进入浮层下方的 iframe；触发按钮也只有 `"aria-expanded"`，没有 aria-haspopup="dialog" 和指向浮层 id 的 aria-controls｜给浮层加 id 并在触发按钮上补 aria-haspopup="dialog" 与 aria-controls，打开时把焦点移入浮层、监听 Escape 关闭、关闭后把焦点还给 `.atlas-runs-btn`，并处理 Tab 顺序避免焦点无提示地落进被遮挡的 iframe
6. `plugin/lib/client.js:179 PlanStrip`｜四条提示条里只有需要人拍板的启动计划用了 `"role": "group"` 和 `"aria-label": "启动计划"`，其余纯通知条反而都是 `"role": "status"`；计划靠轮询异步出现，`group` 不是实时区域，读屏器不会播报有新的 `"待确认"` 计划｜把 PlanStrip 改成带可访问名字的 `role="region"` 并加 `aria-live="polite"`（或放进统一的礼貌播报容器），让异步到达的确认请求能被读屏器感知
7. `plugin/ui/panel.css:30 .atlas-warn + plugin/lib/client.js:182-185 PlanStrip`｜DOM 里 `.atlas-warn`（`"提醒："`）排在 `.atlas-actions` 之前，CSS 却用 `"order: 3"` 把它视觉上挪到按钮之后；299px 下按钮换到单独一行后，提醒被压到整条最底部，视觉顺序与读屏朗读顺序、Tab 焦点顺序相反｜去掉 `"order: 3"`，让 DOM 顺序与视觉顺序一致（把提醒放进 `.atlas-step` 内随说明一起折行，或把 DOM 节点移到按钮之后）
8. `plugin/lib/client.js:295,298-299,342 iframe.atlas-frame`｜iframe 的 `"title": "Atlas"` 是固定产品名：既没说明框内内容，也没区分 `panel: "full"` 主页面与 `panel: "side"` 对话侧栏；右侧页签 `"keepMounted: true"` 时两个 iframe 同时挂在文档里，读屏器框架列表中会出现两个同名 `"Atlas"`｜按面板用途和当前视图生成可区分的 title（主页面如「Atlas 研究简报」、侧栏如「Atlas 研究面板（对话侧栏）」，并在 atlas.view 更新时带上当前页名）
9. `plugin/lib/client.js:184-185,228 PlanStrip / Strip 按钮`｜未开放启动时把原因 `"真正启动还没有开放"` 只放在 disabled 按钮的 title 上，原生 disabled 按钮既不能聚焦也不触发悬停事件，键盘与读屏用户读不到原因；点击后 busy 与 stopping 又把当前聚焦的按钮置为 disabled，导致焦点丢失，且名字变为 `"正在启动…"` / `"正在停止…"` 时不会被播报｜把不可启动的原因写进提示条可见文本（如 `.atlas-warn`），进行中状态改用 `aria-disabled="true"` 与 `aria-busy="true"` 保留焦点（在处理函数里拦截重复点击），不要用原生 disabled 踢走焦点
10. `plugin/ui/panel.css:41 .atlas-runs-btn + plugin/ui/panel.css:44,50 .atlas-sheet / .atlas-sheet li + plugin/lib/client.js:258,260 RunSheet`｜299px 下 `"position: absolute"` 的 `.atlas-runs-btn` 长期压在单栏 iframe 右下角的内容区上；打开后的 `.atlas-sheet` 宽 275px，横向盖住面板九成以上且下方 iframe 仍可聚焦，而 `.atlas-sheet li` 是不换行的 flex 行、子项没有 `min-width: 0` 与断词，`"atlas-models"` 和 `"atlas-lines"` 遇到长模型名加额度或长运行线名加快照日期时会横向撑出或挤扁右列｜窄栏下把 `.atlas-runs-btn` 收进正常文档流（如顶部或底部工具条）不再悬浮遮挡页框，浮层在窄栏下改为铺满面板宽度，并给 `.atlas-sheet li` 加 `flex-wrap: wrap`、`min-width: 0` 和 `overflow-wrap: anywhere`
11. `plugin/lib/client.js:208,222,225 Strip runEl`｜Strip 每 2 秒强制重渲染，`runEl` 的 `"role": "status"` 隐式 `aria-atomic="true"`，正文里又带每分钟变化的 `"已跑 "` + mins + `" 分钟"`，每过一分钟读屏器就会把整条运行状态连同按钮重念一遍（且 `.atlas-strips` 内最多并列三个 `"role": "status"`）；同时模型与额度只写在容器的 `"模型："` title 里，键盘和触屏用户看不到，还可能被读屏器当作区域名称或描述重复播报｜只让状态切换（运行中到完成/失败/停止）进入实时区域，把计时与进度明细放到 `aria-live="off"` 的子节点或设 `aria-atomic="false"`，并把模型与额度像 PlanStrip 一样写进可见的 `.atlas-step` 文本、去掉容器上的 title
12. `plugin/lib/client.js:39,211,217-219 say / Strip`｜`"运行失败"`（含失败原因 `run.reason`）在结束 20 秒后自动消失，`say()` 的错误提示 6 秒后消失、`hostNotice` 8 秒后消失，既不能悬停或聚焦暂停，也没有手动关闭按钮；反倒是成功的 MergeStrip 会一直留到点 `"知道了"`，失败信息比成功信息更短命｜失败与错误类提示条改为常驻直到用户手动关闭，自动消失的纯通知在鼠标悬停或内部聚焦时暂停计时
13. `plugin/lib/client.js:151-153,179,198,225,233,262,293 onMessage / Strip / PlanStrip / MergeStrip / RunSheet`｜仓库规则要求每个区块都有 `data-block` 把手并向宿主列出，但上报给宿主的 `"blocks"` 只取自 iframe 内的 `"A.blocks()"`；面板自己的提示条容器、启动计划条、运行条、并入条、运行按钮和运行浮层都没有 `data-block`，agent 无法按统一把手指向或让宿主定位这些面板区块｜给面板各区块补稳定的 `data-block` 名字（如 `panel.strips`、`panel.plan`、`panel.run`、`panel.merge`、`panel.runs`），并在第 153 行上报时与 iframe 内的列表合并
14. `plugin/lib/client.js:250,257,259,262-263 RunSheet`｜运行浮层的可见标题 `"运行"` 用的是 `<b>`，没和 `"role": "dialog"` 通过 aria-labelledby 关联（另写了一份 `"aria-label": "运行"`），下面三个分节 `"可跑的日期 "` `"模型和额度"` `"运行线"` 却直接用 `<h4>`，在宿主文档大纲里跳过了 h2/h3｜把浮层标题改成 `<h2>`（或合适级别的标题元素）并用 `id` + `aria-labelledby` 作为对话框名字，三个分节标题相应改为 `<h3>`
15. `plugin/lib/client.js:185,201,228,263 各操作按钮`｜按钮可访问名字脱离上下文或完全冗余：`"停止"` 和 `"取消"` 没说明停哪次运行、取消哪份计划；MergeStrip 的 `"aria-label": "知道了"` 与可见文字一字不差，没说明是在关闭并入提示；运行浮层的 `"关闭"` 没说明关闭什么｜删掉与可见文字重复的 `aria-label`，其余按钮补以可见文字开头的完整名字（如 `停止运行 <run.id>`、`取消启动计划`、`知道了，关闭并入结果提示`、`关闭运行面板`）

## 需要复核

- `plugin/lib/client.js:42,149,295` iframe sandbox 的最终令牌清单：`contentWindow.location.hash` 与 `contentWindow.Atlas` 依赖同源直读，同源下同时开 allow-scripts 与 allow-same-origin 并不能隔离父页面；未提供 `web/` 源码，无法确认 Atlas 页是否用到表单提交、下载、剪贴板、弹窗或本地存储，需复核后定令牌，或把这两处直读改为 postMessage 后去掉 allow-same-origin。
- `plugin/ui/panel.css:8-56` `.atlas-` 类名与无前缀变量的实际撞名情况：未提供 `web/style.css` 和 DSH 宿主样式表，无法确认宿主或 Atlas 主站是否也定义了 `.atlas-` 开头的类，以及宿主是否在 `.atlas-wrap` 子树内使用 `--paper`、`--ink`、`--rule` 等同名变量。
- `plugin/ui/panel.css:13,15` 与宿主主题切换的衔接：未提供 DSH 宿主代码及 iframe 内主题同步逻辑，无法确认宿主切暗色时改的是否为 `[data-theme="dark"]`，也无法确认 iframe 内的 Atlas 页如何跟随宿主主题。
- `plugin/lib/client.js:193,197,201` 模块级 `mergeSeen`：在一个面板点 `"知道了"` 会同时关掉另一个面板的并入提示，刷新页面后已读提示又会出现；需复核这是有意跨面板共享还是应按面板或按 `m.at` 记住已读。
- `plugin/lib/client.js:198-201,225-228` 在 `"role": "status"` 内放操作按钮（`"知道了"`、`"停止"`）：ARIA 实践建议 `status` 只放纯通知文本，需用 VoiceOver / NVDA 实测按钮在实时区域内的朗读与聚焦表现，再决定是否拆成 `role="region"` 包裹独立只读 `status` 文本。
- `plugin/lib/client.js:179,228,258,260` 的 `"atlas-plan"`、`"atlas-stop"`、`"atlas-models"`、`"atlas-lines"` 在 `plugin/ui/panel.css` 中没有对应规则：需复核是遗留死类名还是预留钩子；若是留给宿主的钩子，则与仓库规则「宿主只按 `data-block` 选、不按内部类名」冲突。
---

## 落地结果（云端这边改完后补写，2026-12-19）

改在三个提交里：`86f8cf9` 插件、`4979d89` 页面与外壳，以及 Mac 在 DSH 里复验后补的插件文案。
下面按评审的四节写每条的结果；没改的写清楚为什么。

### 一、web/index.html（12 条）

全部照改，除两条：

- **原生 `<dialog>` + `showModal()`**：没换。`showModal()` 会把弹层放进浏览器的顶层并铺一张覆盖整个 DSH 窗口的 backdrop，而这个页面经常嵌在面板里，不该遮住宿主。这条要的行为另外补齐了：打开时焦点进输入框、背后的 `.shell` 设 `inert`、Escape 关闭、关闭后焦点回到搜索按钮，选中一条结果后焦点去正文。
- **首屏六份数据脚本按需加载**：没改。七个脚本都加了 `defer`，但顶栏的四个计数（信号、技术方向、资料库、运行）在首屏就要拿到这几份数据，拆开要改构建，不在这一轮。

其余照改：`noscript`、占位 `role="status"`、读 localStorage 与读系统暗色分开并删掉写死的 `data-theme="light"`（还补了监听系统主题变化，Mac 复验时看到的「页框要重载才变暗」正是这个）、删掉对不上的 `data-tab`、`defer`、「跳到正文」、combobox 与 listbox 语义、toast 常驻、description、favicon、`aria-haspopup`、品牌链接的 `aria-label`。

需复核的四条查过了：`aria-current="page"` 原来就在 hash 路由里维护（app.js 的 `renderChrome`），这一轮改成按链接自己的地址判断；`document.title` 原来一直不变，现在跟着页面和条目走；`color-scheme` 在 `style.css` 的 `:root` 和暗色里都已经设了，不用补 meta；`claude:search` 是宿主字段，名字保留，只去掉写死的条数。`#assist` 继续叫 `library.assistant`：研究助理只有资料库会开，它就是资料库的东西。

### 二、标题层级与 landmark（13 条）

全部照改。三个条目页的 `<h1>` 从 `<section class="sec">` 改成 `<header class="sec">`；三个 `aside` 里的 `<h3>` 升成 `<h2>` 并各自命名；图谱页选中内容装进有名字的 `<section>`、`h3/h4` 各降一级；资料库筛选栏和结果区改成有名字的区域并各补一个只给读屏的 `<h2>`；「agent 引用过的链接」「人物画像」补标题；技术方向列表页那个没有标题的 `<section>` 改成 `<div>`；折叠和不折叠的筛选组都带上标题；「进展」「置顶的一条」改用 `aria-labelledby` 指向看得见的标题；图谱上色那组按钮改名叫「圆盘上色方式」。

需复核里有一条是真的：**图谱页没有 `<h1>`**。补了一个只给读屏的 `<h1>图谱</h1>`。中途一度把 `#mapTitle` 直接当成 h1，发现不对又改回去了——那一行是状态，回放每走一步、每选一个方向都在变，不是页面标题。

### 三、表格、表单与可交互元素（16 条）

全部照改，一处部分：

- **`md()` 渲染出来的表格补 `<caption>`**：只补了 `scope="col"`。那些表格来自 agent 写的 markdown，标题得现编，宁可不写。页面自己的数据表都补了 `caption`（只给读屏）。

其余照改：多选筛选项去掉 `aria-current`、选中的在行内写一句「已选」；搜索结果改成带 id 的 `role="option"`（仍是 `a[href]`，还能新标签页打开）并用 `aria-activedescendant`；分三层的条形和概览里的 0 补上读屏读得到的文字；「清除」「取消置顶」从标题里挪出来（位置和样子没变，用绝对定位放回原处）；展开全文/收起补 `aria-expanded`；筛选按钮和问助理补 `aria-controls`；结果条数补 `role="status"`；三组互斥按钮改成 `radiogroup`+`radio` 并支持方向键，切换后焦点留在原位；「加入自选」去掉 `aria-pressed`；时间线的点在名字里补上深度和「只有题名」；面包屑当前页补 `aria-current`、分隔符 `aria-hidden`；概览「最近几次运行」当前那一行补「页面现在显示的这次」。

顺手修掉一个评审没提、但这轮测出来的真 bug：Enter 选中搜索结果时没有 `preventDefault`，焦点刚还给搜索按钮，这个 Enter 的默认行为就把弹层又打开了。

### 四、插件面板（15 条）

照改 13 条，两条没改：

- **窄栏下把 `.atlas-step` 的 16em 基准调小**：没改。在窄面板里让正文独占一行、按钮下来一行是有意的，Mac 上五种提示条在 299px 实测过都不截断。同一条的另一半（`.atlas-strips` 没有高度上限会把页框压到接近零高）是真的，改了：最多占面板一半，超了自己滚，并且把需要人拍板的启动计划排到最上面。
- **窄栏下把悬浮的「运行」按钮收进文档流**：没改。它只有 32px 高，收进来要从页框身上拿走高度，而高度正是窄面板里最缺的东西（上一条刚刚为此设了上限）。同一条里 `.atlas-sheet li` 不换行的问题改了。

其余照改：iframe 加最小权限 sandbox、`postMessage` 改成本站来源、`onMessage` 开头校验 `e.origin`；暗色跟 `html[data-theme="dark"]` 和 `html.dark` 走、系统设置只兜底；面板那份 token 副本改成 `--atlas-*` 前缀；运行浮层补完整对话框行为（焦点进出、Escape、页框 `inert`）；启动计划条改成带名字的实时区域；`.atlas-warn` 去掉 `order: 3`、DOM 顺序跟着调；两个面板的 iframe title 分开；禁用按钮改成 `aria-disabled` + `aria-busy`，原因写进看得见的话里；运行条只让状态词进实时区域、模型和额度从 title 挪进正文；失败的运行和出错的提示留到人点「知道了」；面板各块补 `data-block` 并在上报时合并；浮层标题改成 `h2`/`h3` 并用 `aria-labelledby`；按钮名字补上宾语。

需复核里 `mergeSeen` 跨面板共享是有意的：同一次并入，认一次就够。

沙箱那条要说清楚：`allow-scripts` 和 `allow-same-origin` 同时开不构成源隔离（面板要直读页框的地址和 `Atlas` 对象），Chrome 每次加载都会这么警告。真正堵住「被导航走的页框冒充页面往输入框写草稿」的是 `onMessage` 里新加的来源校验；sandbox 拿掉的是顶层跳转、表单、下载和 alert 这类能力。

### Mac 在 DSH 里复验（86f8cf9，12 项量测）

sandbox 原文、亮暗四个 computed 值、四条同时在时提示条占比（760px 0.29、299px 卡在 0.50 并自己滚）、条的顺序和「提醒：」的位置、失败条 211 秒后还在、完成条 18.6 秒自己消失、浮层焦点与 Escape 与连按 140 次 Tab 不进页框、299px 下浮层 275px 不溢出、八个按钮都是 32px + 上下各 4px = 40px，全过。加沙箱后页面本身三件事没坏：主题切换、原文链接开新标签、搜索弹层。

复验还发现一条评审没提的：**allowStart 关着时，agent 仍然让主人去点「确认启动」**。`makePlan` 现在把 `enabled` 一起返回，计划文案据此改口，并补了回归用例。

### 守住这些的检查

新写 `structure.js`（在 `/mnt/project-files/atlas-tests/`）：12 个页面逐页查 h1 唯一、标题不跳级、地标有名字、无 role 的元素不写 `aria-label`、表格有名字有 `scope`、id 唯一且引用都指得到、`aria-current`/`aria-selected` 用在该用的角色上、按钮有名字、单选组只有一个 Tab 停靠点。静态页和本机全量模式各 103 项。
新写 `panelcheck.js`：面板样式四种主题 × 宽窄两档共 84 项。

这一轮跑完的回归：navtest9 75、layoutsweep 四档宽度加暗色、structure 103×2、classify 41、hubtest 47、assist 45、modes 13、aimtest 9、hub_smoke 31、panelcheck 84、plugin 单测 27，全过。
