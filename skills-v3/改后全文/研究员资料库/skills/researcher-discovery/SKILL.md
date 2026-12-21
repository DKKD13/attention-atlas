---
name: researcher-discovery
description: 给研究员资料库找人、补档案、核实账号。按专业度（不是名气）找海内外 AI 研究员，查清身份、入选依据和全部渠道，写成 drop/people/<id>.json。
whenToUse: 要新增研究员、补全某个人的经历和渠道、核实某个账号是不是本人、或者跑 GOAL.md 的阶段 1 和阶段 2 时
---

# 找人和补档案

## 开工前读

- `CONTRACT.md` 第一、二节：people 文件的格式、渠道代码、方向表、核实等级
- `drop/_known_people.json`：库里已有的人。找到的人如果已经在里面，用这里的 id，在旧档案上补充，不要新建
- `${KIMI_SKILL_DIR}/references/criteria.md`：收不收一个人怎么判断
- `${KIMI_SKILL_DIR}/references/orgs.md`：海内外头部公司、实验室、大学（起点，不是门槛）
- `${KIMI_SKILL_DIR}/references/seeds.md`：从哪些地方批量找人
- `${KIMI_SKILL_DIR}/references/accounts.md`：每个渠道怎么找到本人账号、怎么核实

## 收人的标准

满足下面任意一条，并且有能点开核对的证据，就可以收：

1. **一线做事的人**：近三年在有分量的论文上是第一作者、共同一作、通讯作者或核心贡献者；或者是重要开源项目的核心维护者（提交记录可查）；或者在大模型技术报告的核心贡献者名单里。
2. **头部机构的人**：现在或以前在头部公司的研究、工程团队，或者头部大学实验室的教授、博士后、博士生（要有论文）。
3. **管理者**：在知名公司做过研究或工程负责人（团队负责人、研究总监、首席科学家、CTO 等），有公开报道或本人履历可查。
4. **拆解的人**：长期写有技术细节、能核对的拆解（内核、芯片、推理成本、评测、模型结构），不在大机构也收。

不收：只转述新闻的科技博主、营销号、只发观点没有一手工作的 KOL、身份核实不了的人。名气大、但近两年只代表公司表态的人可以收，roles 写 `official`，notes 里说明。

判断细节看 `references/criteria.md`。核心一句：**看这个人亲手做了什么、写得多具体，不看粉丝数。**

## 每一批怎么做

一批不超过 20 人。

1. **定来源**：从 `references/seeds.md` 里挑一个来源（例如某份技术报告的作者表、某个开源项目的贡献者、`python3 server/worklist.py mentions` 的结果），或者处理 `python3 server/worklist.py profiles` 列出的人。12-19 起先做第八节「专业社区里的痕迹」，其中「独立验证的人」最先。
2. **逐个查人**：
   1. 身份：全名、中文名（只写有公开出处的）、现在的机构和职位，每条带出处链接。
   2. 入选依据 `inclusion`：至少 1 条，最好 2 到 3 条，每条写清是什么工作、链接、日期。
   3. 渠道：按 `references/accounts.md` 的顺序把每个渠道查一遍。找到的写进 `channels`；查过确实没有的，在 `drop/coverage/<channel>/<id>.jsonl` 写一行 `not-found`，note 写查了哪里。
   4. 核实：每个账号写 `verified` 等级、`evidence`（凭什么认定是本人）、`found_via`（从哪找到的）。
   5. 归类：`directions` 从 `CONTRACT.md` 的方向表里选 1 到 3 个；`roles`、`region`、`org_type` 按 CONTRACT 写。
3. **写文件**：`drop/people/<id>.json`。改旧档案时先读旧文件，在上面补充后整体覆盖。
4. **导入检查**：`python3 server/importer.py`，看 `drop/logs/import-errors.log`，修掉本批的错误。
5. **加人就抓**：同一批里用 `channel-crawl` 把新人的内容、报道与访谈抓进来；内容够 10 条的，用 `person-portrait` 写画像。
6. **记录**：在 `drop/logs/discovery-<YYYY-MM-DD>.md` 追加本批：用了什么来源、收了谁（一句话理由）、没收谁（一句话理由）；在 `drop/logs/progress.md` 追加一段进度。

## id 怎么起

- 小写英文名或拼音，去掉空格和符号：`tridao`、`sujianlin`、`songlinyang`
- 重名时加机构或方向：`weizhang-deepseek`、`weizhang-msra`
- 库里已有的人，一律用 `_known_people.json` 里的 id

## 同名怎么办

中文名和常见英文名重名非常多。认定是同一个人，至少要两处对得上：机构、合作者、研究方向、主页互链、论文邮箱域名。对不上就分成两个人，或者只写 `likely` / `unverified`，在 evidence 里写清楚哪里对得上、哪里对不上。宁可漏，不可错：把两个人的内容混在一页，比漏掉一个账号的害处大。

## 隐私

只收和研究、工作、行业有关的公开信息。不收住址、电话、私人邮箱、家人、健康、感情等；不收私密账号；不把匿名账号和真人对上号，除非本人公开说过。小红书、微博、即刻上的个人生活号，即使是本人，也只在内容以专业为主时才登记。

## 质量自查（每批写完对一遍）

- 每个人都能回答：这个人亲手做过什么？证据链接打得开吗？
- 每个 `self-linked` / `cross-linked` 的账号，evidence 里写的链接关系真的存在吗？
- 方向是不是从方向表里选的？region 写对了吗？
- 有没有把同名的两个人混在一起？
- 有没有写进任何私人信息？
