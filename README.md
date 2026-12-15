# Atlas · 观

AI 研究者注意力图谱。把 [ai-researcher-tracker](../ai-researcher-tracker) 算出的注意力和信号，
做成一个每天打开、几分钟处理完的分诊台。设计思路延续自 [Augur](https://github.com/DKKD13/Augur)，
界面按 [设计稿](docs/DESIGN.md) 重写（v0.3）。

![信号收件箱](docs/screenshot-inbox.png)

| 研究者：注意力持仓 | 主题雷达 |
|---|---|
| ![](docs/screenshot-person.png) | ![](docs/screenshot-topics.png) |
| **图谱：注意力重心** | **窄窗口 / 手机** |
| ![](docs/screenshot-map.png) | ![](docs/screenshot-narrow.png) |

## 能做什么

- **信号收件箱（首页）**：左边信号列表，右边详情：为什么报这条、关键数字、走势图（橙点是触发日）、
  原文证据。每条标「真信号 / 误报 / 待核实」，判定存在浏览器里，可以复制成 JSON 回写 tracker 做误报分析。
- **研究者页**：按 13F 持仓的方式看一个人的注意力：每个主题近 7 天占多少、56 天基线是多少，
  标新进、加仓、减仓、退出；下面是注意力走势和近期内容。
- **主题雷达**：20 个主题按「近 7 天 vs 之前 21 天的关注人数」标爆发、上升、平稳、降温，
  百分比旁边给绝对人数；点一个主题看谁在持有、谁在加仓。
- **图谱**：主题排在圆环上，每位研究者的位置是其注意力的重心；拖动日期或按 ▶ 看注意力怎么移动。
- **日期回放**：顶栏 ‹ › 切换日期，所有页面都按所选那天重新计算。
- 快捷键：`J` / `K` 上下，`1` `2` `3` 判定，`[` `]` 前后一天，`/` 或 `⌘K` 搜索，`Esc` 关闭。明暗主题跟随系统，可手动切换。

## 运行

```bash
# 1. 从 tracker 的数据库导出快照（写出 web/data/core.js 和 items.js）
python3 scripts/export_atlas.py --db ~/Documents/ai-researcher-tracker/data/tracker.db \
  --config ~/Documents/ai-researcher-tracker/config --out-dir web/data

# 2. 直接打开 web/index.html，或起一个静态服务
cd web && python3 -m http.server 8780
```

无构建步骤，无第三方依赖。

## 结构

```
scripts/export_atlas.py   tracker SQLite -> web/data/（唯一的数据契约）
                            core.js   首屏数据：研究者、主题、信号、每天的注意力（约 176 KB，gzip 后约 26 KB）
                            items.js  原文内容（约 1 MB），空闲时或打开研究者页时才加载
web/index.html            外壳：顶栏、四个视图、搜索框
web/app.js                收件箱、研究者页、主题雷达、图谱、日期回放、判定
web/style.css             明暗两套主题；900px 以下单栏
docs/DESIGN.md            设计原则 + 40 个同类产品
docs/COMPETITORS.md       v0.2 的竞品调研
docs/RESEARCH.md          Obsidian 类 UI 调研
```

`web/data/` 是生成物，内容全部来自公开的 X 帖子和 arXiv 论文。

## 版本

- **v0.3**：按设计稿重写。去掉 d3 和力导向布局，首屏数据从 1.9 MB 降到 176 KB；收件箱改成列表 + 详情；
  新增研究者持仓页和主题页；修复窄窗口（Claude 侧栏）里整屏变成紫色的问题。
- **v0.2**：信号收件箱、主题雷达、前进后退。
- **v0.1**：Obsidian 式图谱 + 笔记 + 时间回放。
