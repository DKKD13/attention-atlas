# 终审前的原件核对 · cloudflare-cpu-single-tenant（Claude，2026-12-19）

这不是复核意见，是我在 Codex 复核之前先回 SEC 原件核过的几条。终审时直接采用。
Kimi 这一稿在原件层面核下来质量很高：金额、分期、交付比例、84 个月起算点、折扣与抵扣条款全部对得上。下面只列要改和要补的。

## 必须改

1. **Akamai 新闻稿那句引错了。** Kimi 写「support CPU workload growth at scale」，原文是
   「The multi-year commitment will support Anthropic's accelerating CPU workload demands.」
   （2026-09-24 新闻稿附件，本轮我开过原文）。引号里的字要换成原句。

2. **front matter 与正文矛盾（Mac 已指出）。** levels 里写「共识差距这条腿（未证实）: 线索」，
   正文结论写「共识差距这条腿不成立」。按项目规则，找到明确反例、且无法指名任何误读主体时
   就是**不成立**。front matter 改成不成立，并把那一行的括注去掉。

## 必须补

3. **换股权证的比例。** Akamai 新闻稿原文：「has issued a warrant to Anthropic」，
   覆盖至多约其流通普通股的 **5%**。Kimi 只写了「部分随首次付款归属、其余随新增合同价值分档归属」，
   没有给上限比例。5% 是这笔交易真实代价的一部分，要写进数字核对表（数值类型：股权稀释上限）。

4. **Cloudflare 的控制权变更终止权。** 8-K 原文除了迟延与服务水平两项，还有一条：
   若 Cloudflare 的控制权转移给**某些特定公司**，客户可无责任终止。这一条比延迟折扣更重，
   因为它把「卖方被谁收购」也写进了客户的终止事由。Kimi 这一稿没有写。
   另：持续可用性不达标时，客户可终止**受影响站点**的服务，不是整份协议——这一点 Kimi 写对了。

5. **「约 79 亿」的条件要连三样一起写。** 8-K 原文是 aggregate payments 约 79 亿，
   subject to adjustments、late-delivery discounts、service credits 三项。Kimi 写了，
   但数字核对表里只写了「受调整、迟延折扣、服务及其他抵扣影响」，建议把三项分列。

## 本轮我开过的原件

- https://www.sec.gov/Archives/edgar/data/1477333/000147733326000063/cloud-20261210.htm
  （Cloudflare 8-K：协议名、签署日 2026-12-10、约 79 亿、84 个月自交付验收起算、2027Q2 末约 45%、
  2027 财年底全量、约 23 亿增量资本开支及分期、迟延与服务抵扣、控制权变更终止权、
  「limited experience delivering large-scale infrastructure for a single customer under a long term arrangement」、
  支出先于交付验收与付款）
- https://www.sec.gov/Archives/edgar/data/1086222/000119312526401048/d288154dex991.htm
  （Akamai 新闻稿：「$11.6 billion of contractual commitment over seven years」、
  「will support Anthropic's accelerating CPU workload demands」、资本开支约 55 亿、
  「no impact to the company's 2026 revenue guidance」、潜在扩张至多再 90 亿、
  权证至多约流通普通股 5%）

## 还没核的

- Cloudflare 12-14 新闻稿附件（de minimis 那句、逾 86 亿与逾 7.5 亿的拆分措辞）。
- Akamai 的 8-K 正文、10-Q、主协议附件、5-07 业绩附件。
- Cloudflare 三季度 10-Q 的 2.37001 亿 / 0.31720 亿两项现金流。
