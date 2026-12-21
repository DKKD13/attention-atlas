---
name: channel-crawl
description: 把研究员资料库里每个人在每个渠道公开发过的内容抓全（原文全文），再找齐别人写的关于他的报道、采访、播客和演讲，按 CONTRACT.md 写进 drop/items 和 drop/coverage；包括回填历史和每天增量，也包括把研报、专家访谈放进 drop/materials。
whenToUse: 要抓某人某渠道的内容、跑 GOAL.md 的阶段 3 回填或阶段 4 每日增量、或者整理用户的研报和访谈资料时
---

# 逐渠道抓内容

## 开工前读

- `CONTRACT.md` 第三到六节：内容、覆盖记录、资料的格式，编号规则
- `GOAL.md` 第四节：登录态的规矩（只读、慢、遇阻就停；X 的额度和停手条件）
- `${KIMI_SKILL_DIR}/references/channels.md`：每个渠道的入口、方法、编号、坑

## 抓什么

**这个人在这个渠道公开发的全部内容**：原创、回复、引用、转发、长文、回答、想法、视频、代码发版，一条不挑。是否重要由用户在网页上判断，你不做筛选。

唯一的例外是小红书、微博、即刻这类生活和工作混在一起的平台：只抓和研究、工作、技术、行业有关的帖子，日常生活的帖子跳过，不存。

每条要有：
- `text`：**完整原文**。不总结、不翻译、不改写、不截断。长文要点开全文页抓，不能只存列表页的摘要。视频和播客写简介，有公开字幕或文字稿就接在后面。
- `published_at`：平台显示的发布时间，换算成 UTC。只有日期就写 `T00:00:00Z`。「3 小时前」这类相对时间要按抓取时间换算。
- `parent`：回复、引用、转发时，被回复或被引用那条的作者、链接、原文。看不到原文就只写作者和链接。
- `item_id`：按 `CONTRACT.md` 的编号规则写，重抓时必须不变。
- `fetched_via`：`api`、`rss`、`browser-login`、`browser-public`、`manual`。

## 两种模式

**回填**：从 GOAL.md 规定的起始日期抓到今天。高频渠道（X、GitHub、Hugging Face、Bluesky、Threads、Mastodon、微博、小红书、即刻、Reddit、HN）名单内的人从 2024-01-01 起，候选从 12 个月前起；低频渠道（博客、通讯、arXiv、OpenReview、演讲、播客、YouTube、LessWrong、知乎、公众号、B 站）抓全部历史，coverage 的 note 写「全部历史」。从最新往前翻，翻到起始日期或翻到底为止。

先跑 `python3 server/worklist.py pages`，它按页列出还缺什么，照着它的顺序做。

**增量**：`python3 server/worklist.py gaps --stale 1` 列出要更新的渠道。从 coverage 里记录的 `to` 日期往后抓，多往前重叠 3 天，防止漏掉延迟出现的内容。

## 一个单位怎么做

一个单位 = 一个人的一个渠道。

1. 读这个人的档案（`drop/people/<id>.json`，或 `server/worklist.py gaps` 的输出），拿到账号和链接。
2. 按 `references/channels.md` 里这个渠道的方法抓。
3. 写文件：`drop/items/<channel>/<id>/<YYYY-MM>.jsonl`，按发布月份分文件。重抓同一个月就整体覆盖那个月的文件。
4. 写覆盖记录：`drop/coverage/<channel>/<id>.jsonl` 追加一行，`from` 写这个渠道累计抓全的最早日期，`to` 写抓到的最新日期，`n_items` 写累计条数，`status` 写 `ok` / `partial` / `blocked` / `not-found` / `private`，`note` 写抓不全的原因。
5. 抽查：随机挑 3 条，打开原网页逐字核对正文、时间、链接。不对就修方法重抓。
6. 每做完几个单位，`python3 server/importer.py`，看 `drop/logs/import-errors.log`，修掉错误。在 `drop/logs/progress.md` 追加进度。

断了以后接着做：读 progress.md 最后一段和 coverage，从没写 coverage 的单位继续。

## 登录态的规矩

用户允许用其登录态抓取，但账号安全是第一位的。

- **只读**：不发帖、不点赞、不收藏、不关注、不私信、不评论、不加群、不改设置。翻页、点开全文、展开评论可以。
- **慢**：同一网站两次打开页面之间随机等 5 到 15 秒。小红书和知乎每小时不超过 60 个页面、每天不超过 400 个；其他网站每小时不超过 200 个。一个网站连续抓 1 小时后休息 15 分钟。
- **遇阻就停**：验证码、滑块、「访问异常」「操作频繁」「账号存在风险」、被要求重新登录、HTTP 429 或 403，立刻停掉这个网站，不绕过，不解验证码。coverage 写 `blocked` 和现象，progress.md 写一笔，转去抓别的网站；24 小时后再试一次，仍然不行就写进「待用户决定」。
- **X**：用户 12-19 同意用 WebBridge 在他的浏览器里慢慢抓，不花钱。每小时不超过 40 次、每天不超过 300 次（打开一页或滚动加载一次算一次），两次之间等 15 到 45 秒，连续 30 分钟后歇 30 分钟，遇到限流、验证、异常提示立刻停 24 小时。细则在 GOAL.md 第四节，顺序看 `python3 server/worklist.py x`。
- **能不用登录就不用**：有公开接口或 RSS 的渠道（Bluesky、arXiv、GitHub、博客、Substack、YouTube、Hacker News、LessWrong 等）一律用公开方式，`fetched_via` 写 `api` 或 `rss`。

## 报道与访谈（别人写的、关于这个人的）

每个人的页面上除了本人发的内容，还要有别人写的关于他的东西：媒体报道和专访、他当嘉宾的播客、别人录的他的演讲视频、专门介绍他工作的长文。一个人一个单位，方法和来源清单见 `${KIMI_SKILL_DIR}/references/channels.md` 的「报道与访谈」一节。

1. 先用名字加机构或代表作去搜（中文名和英文名都搜），只收能确认是这个人的：报道里的机构、作品、照片说明要和档案对得上。同名的不收，拿不准的不收，在 progress.md 记一笔。
   只收他是主角的：标题或导语点了他的名、他是受访者或嘉宾、或者文章主要讲他的工作。顺带提一句的（引了他一条推、列在一串名字里）不写进 `mentions`。
2. 每条写一行 item：`researcher_id` 写 `null`，`source_id` 写媒体或播客（库里没有就按 `CONTRACT.md` 第六节先登记，`kind` 写 `media` 或 `podcast`，status `candidate`），`channel` 写 `news`（播客写 `podcast`，视频写 `youtube` 或 `bilibili`），`kind` 写 `interview`、`article`、`podcast` 或 `video`，`mentions` 写这个人的 id（一篇讲到库里好几个人就都写上）。
3. `text` 写公开可见的全文；播客和视频写节目简介，官方有文字稿就接在后面。付费墙不绕过，只存标题和公开的开头，这条照存，coverage 写 `partial`。
4. 同一篇被多家转载，只存首发的那家，转载的不重复存。
5. 时间不限，能找到的都收。
6. 找完写 coverage：`drop/coverage/news/<id>.jsonl`，`researcher_id` 写这个人，`channel` 写 `news`，找到了 `status` 写 `ok`、`n_items` 写条数、`note` 写「全部历史」和查了哪些地方；一条都没有写 `not-found`，note 同样写查了哪些地方。
7. 搜索引擎（内置浏览器里的 Google）每小时不超过 30 次、每天不超过 300 次，遇到人机验证就停；优先用媒体站内搜索和公开接口（例如 Apple 播客搜索接口），搜索引擎只补缺。

## 研报和专家访谈（资料）

用户的高临专家访谈、研报等，放 `drop/materials/<source>/<YYYY-MM>.jsonl`：

- `researcher_id` 写 `null`，`channel` 写 `report`、`expert-call` 或 `meeting`，`source` 写机构名（例如「高临」）
- `title` 写标题，`text` 写全文（PDF 先转成文字，表格尽量保留成文字表格）
- `mentions` 写文中提到的、库里已有的研究员 id
- `item_id` 用原平台的编号；没有就用「来源 + 日期 + 标题」拼一个稳定的编号
- 这些资料只存在本机，不上传，不发给任何外部服务

## 隐私

只抓公开内容。私密账号、需要好友关系才能看的内容、群聊不抓。专业帖子里偶尔带到私人信息（家人、住址、健康等）的，这条照常保存原文，但不要在档案或日志里摘录、转述这些信息。
