# Atlas · 观

AI 研究者注意力的研究终端。把 [ai-researcher-tracker](../ai-researcher-tracker) 算出的注意力和信号，
按金融研究插件（DSH Finance、AlphaSense、Perplexity Finance）的样子组织：主题像板块，研究者像持仓机构，
信号像异动提醒，每条结论都能点回原文。图谱的排法学自 [Augur](https://github.com/DKKD13/Augur)，见 [docs/GRAPH.md](docs/GRAPH.md)。

![概览](docs/screenshot-overview.png)

| 主题页：一个主题下有多个信号 | 信号：五道门、形成过程、高亮证据 |
|---|---|
| ![](docs/screenshot-topic.png) | ![](docs/screenshot-signal.png) |
| **图谱：回放内容怎么汇成信号** | **窄窗口 / 手机** |
| ![](docs/screenshot-map.png) | ![](docs/screenshot-narrow.png) |

## 概念

主题族 → 主题 → 关注对象 → 信号 → 内容（证据）。研究者是「持有」主题的人，不是图上的节点。

| 概念 | 在页面上 | 类比 |
|---|---|---|
| 研究者 | 研究者页的注意力持仓 | 基金 / 13F 持有人 |
| 主题、主题族 | 主题页、主题族指数 | 个股、板块 |
| 关注 | 注意力份额，12% 以上算关注者 | 持仓占比 |
| 关注的变化 | 新进、加仓、减仓、退出 | 13F 增减持 |
| 关注对象 | 信号的标题，细到工程细节 | 具体催化剂 |
| 信号 | 关注对象上的变化 + 五道门 | 异动提醒 |
| 值得跟进 | 90 天观察期：技术扩散、资本、市场 | 回测结算 |

## 能做什么

- **概览**：要点（按数据规则生成，不是模型写的）、6 个主题族指数、最新信号、主题热力图、关注列表和变化最大的主题。
- **主题页**：关注者人数走势（2 周 / 1 个月 / 全部，信号标在线上）、这个主题下的多个信号、13F 式的关注者表、最新内容、底部是这个主题在图谱里的位置。
- **信号**：左边列表，右边详情：关注对象、立场、Claude 初判、五道门逐条结论、形成过程（触发前 20 天每条内容一个点）、高亮的原文证据、90 天观察期。每条可标真信号 / 误报 / 待核实，判定存在浏览器里，可复制成 JSON。
- **研究者**：名单和每个人的注意力持仓、相关信号、最新内容，以及他的内容在图谱上的分布。
- **图谱**：933 条内容按主题语义排布，颜色是主题族；▶ 按天回放，信号的圈随内容出现逐步填满，触发时闪一下；点信号单独回放它的形成过程。
- 快捷键：`J` / `K` 上下，`1` `2` `3` 判定，`/` 或 `⌘K` 搜索，图谱里空格播放。明暗主题跟随系统，可手动切换。

## 运行

```bash
# 1. 从 tracker 的数据库导出快照（写出 web/data/core.js 和 items.js）
python3 scripts/export_atlas.py --db ~/Documents/ai-researcher-tracker/data/tracker.db \
  --config ~/Documents/ai-researcher-tracker/config --out-dir web/data

# 2. 算图谱位置，合并阅读笔记（写出 web/data/map.js 和 notes.js）
python3 scripts/build_map.py --data web/data --notes notes/atlas_notes.json

# 3. 直接打开 web/index.html，或起一个静态服务
cd web && python3 -m http.server 8780
```

无构建步骤，无第三方依赖。

## 结构

```
scripts/export_atlas.py   tracker SQLite -> core.js（首屏，176 KB）+ items.js（原文，约 1 MB，懒加载）
scripts/build_map.py      主题共现 + 研究者共同关注 + 主题族先验 -> SMACOF 主题位置；内容围绕主题冻结排布
                          -> map.js（18 KB，懒加载）；合并阅读笔记 -> notes.js（9 KB，首屏）
notes/atlas_notes.json    手写的阅读笔记：主题族、主题中文名、每个信号的关注对象、立场、解读、高亮词（草稿）
web/index.html            外壳：页头、导航、状态栏、搜索
web/app.js                五个页面、持有人走势图、形成过程条带图、Canvas 图谱和回放
web/style.css             明暗两套主题；900px 以下单栏
docs/GRAPH.md             Obsidian、Augur 和 Atlas 的图谱排法
docs/FIELDS.md            和研究 agent 图谱的字段对照（v1，暂定），下一版按它改
docs/DESIGN.md            v0.3 的设计原则 + 40 个同类产品
```

`web/data/` 是生成物，内容全部来自公开的 X 帖子和 arXiv 论文。

## 版本

- **v0.4**：按金融研究插件重做界面：概览、主题（一个主题多个信号）、信号（五道门、形成过程、高亮证据）、研究者、图谱。
  图谱改成 Augur 式语义布局：主题按共现和共同关注定位置，内容围绕主题，研究者不再是节点；按天回放内容汇成信号。
- **v0.3**：按设计稿重写。去掉 d3 和力导向布局，首屏数据从 1.9 MB 降到 176 KB；修复窄窗口里整屏变紫的问题。
- **v0.2**：信号收件箱、主题雷达、前进后退。
- **v0.1**：Obsidian 式图谱 + 笔记 + 时间回放。
