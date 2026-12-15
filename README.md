# Atlas · 观

AI 研究者注意力图谱。把 [ai-researcher-tracker](../ai-researcher-tracker) 算出的注意力和信号，
做成 Obsidian 式的「笔记 + 图谱 + 时间回放」界面。设计思路延续自 [Augur](https://github.com/DKKD13/Augur)。

![](docs/screenshot-inbox.png)
![](docs/screenshot-graph.png)

## 能做什么

- **信号收件箱（首页）**：每个信号一行，走势小图 + 强度 + 证据；点开看原文；标「真 / 误报 / ?」，可复制成 JSON 回写 tracker 做误报分析。下面是主题雷达（爆发 / 上升 / 平稳 / 降温）。
- **全局图谱**：研究者、主题、信号三类节点。连线粗细 = 该主题占这个人注意力的比例。悬停只亮邻居。
- **时间回放**：底部时间轴拖动日期，整张图跟着变；▶ 自动回放；◆ 标出信号触发日，点一下直接跳过去。
- **笔记**：每个研究者 / 主题 / 信号一篇。研究者笔记有当天注意力 vs 56 天基线、注意力演变曲线、动态流；信号笔记有理由、核实步骤和原文证据。
- **右栏**：局部图谱、属性、反向链接。
- **⌘K** 快速切换；`I` 收件箱；`G` 图谱；`F` 适配视图；`⌥[ / ⌥]` 后退 / 前进；`⌥←/→` 前后切换日期；明暗主题。

## 运行

```bash
# 1. 从 tracker 的数据库导出快照
python3 scripts/export_atlas.py --db ~/Documents/ai-researcher-tracker/data/tracker.db \
  --config ~/Documents/ai-researcher-tracker/config --out web/data/atlas.js

# 2. 直接打开 web/index.html，或起一个静态服务
cd web && python3 -m http.server 8780
```

无构建步骤、无外部网络依赖（d3 已放在 `web/vendor/`）。

## 结构

```
scripts/export_atlas.py   tracker SQLite -> web/data/atlas.js（唯一的数据契约）
web/index.html            三栏外壳
web/app.js                图谱、时间轴、笔记、反向链接、快速切换
web/style.css             明暗两套主题
docs/RESEARCH.md          Obsidian 类 UI 调研 + 路线图
docs/COMPETITORS.md       竞品调研（论文图谱 / 趋势工具 / 知识图谱）及据此做的改动
```

`web/data/atlas.js` 是生成物，内容全部来自公开的 X 帖子和 arXiv 论文。
