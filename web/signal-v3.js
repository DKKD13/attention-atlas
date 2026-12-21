/* Atlas observation page as a full report (data: web/data/signal-v3.js, built by plugin/dev/build-signal-v3.py).
   app.js calls window.AtlasSignalV3.render(w, helpers) for an observation that has one; helpers are app.js's own
   itemBar / citeBtn / hW, so the page keeps Atlas's item bar and 放入对话 button. Everything shown comes from the data. */
(function () {
  "use strict";
  const DATA = window.ATLAS_SIGNAL_V3 && typeof window.ATLAS_SIGNAL_V3 === "object" ? window.ATLAS_SIGNAL_V3 : {};
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const str = (x) => (typeof x === "string" ? x : ""), arr = (x) => (Array.isArray(x) ? x : []);
  const objs = (x) => arr(x).filter((y) => y && typeof y === "object");
  const isHttp = (u) => /^https?:\/\//i.test(u || "");
  // 信号 filled accent, 确认 brand, 线索 outline, 未见出处 grey, 有出入 / 与数据相反 accent outline, any other word plain grey
  const TIER = { 信号: "t-sig", 确认: "t-ok", 线索: "t-lead", 未见出处: "t-none", 有出入: "t-diff", 与数据相反: "t-diff" };
  const tierTag = (status) => `<span class="tag v3-tag ${TIER[status] || "t-other"}">${esc(status)}</span>`;
  const KIND_NOTE = { start: "（最早能看到的一天）", sig: "（信号日：第二个独立方测出）", us: "（我们自己）" };
  const KIND_NOTE_V4 = { start: "（最早能看到的一天）", sig: "（信号日）", us: "（我们自己）" };

  // ---------- inline markdown: links (http/https only), bold, ++underline++, code; everything else escaped ----------
  // [文字](url) is a blue link, plus the ledger's number when the url is a ledger row; [·](url) is the number alone
  const INLINE_RX = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|(https?:\/\/[^\s<>()（）「」，。；、]+)|\+\+(?=\S)([^+\n]*?\S)\+\+/g;
  const DOT = /^\s*[·•]\s*$/;
  function cite(url, ctx) {
    const nu = (u) => String(u).replace(/\/+$/, "").replace(/^http:\/\//i, "https://");
    if (ctx && ctx.byUrl && !ctx.byNorm) { ctx.byNorm = {}; Object.keys(ctx.byUrl).forEach((k) => { if (!Object.hasOwn(ctx.byNorm, nu(k))) ctx.byNorm[nu(k)] = ctx.byUrl[k]; }); }
    const s = ctx && ctx.byUrl ? (Object.hasOwn(ctx.byUrl, url) ? ctx.byUrl[url] : Object.hasOwn(ctx.byNorm, nu(url)) ? ctx.byNorm[nu(url)] : null) : null;
    if (!s) return "";
    const tip = [s.label, s.date, s.what].map((x) => str(x).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")).filter(Boolean).join(" · ");
    return `<sup class="v3-fn"><button type="button" data-v3-src="${s.n}" title="${esc(tip)}" aria-label="来源 ${s.n}：${esc(tip)}">${s.n}</button></sup>`;
  }
  const link = (url, label, ctx) => `<a class="v3-a" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>${ctx && ctx.noCite ? "" : cite(url, ctx)}`;
  function inline(s, ctx) {
    s = String(s ?? "");
    let out = "", at = 0, m;
    const rx = new RegExp(INLINE_RX.source, "g");  // its own copy: link text is read by a nested call
    while ((m = rx.exec(s))) {
      out += esc(s.slice(at, m.index));
      at = rx.lastIndex;
      if (m[1] !== undefined && DOT.test(m[1])) out += !isHttp(m[2]) || (ctx && ctx.noLink) ? "" : cite(m[2], ctx) || `<sup class="v3-fn"><a class="v3-a" href="${esc(m[2])}" target="_blank" rel="noopener noreferrer" title="${esc(m[2])}">↗</a></sup>`;
      else if (m[1] !== undefined) out += isHttp(m[2]) && !(ctx && ctx.noLink) ? link(m[2], inline(m[1], { noLink: true }), ctx) : inline(m[1], ctx);
      else if (m[3] !== undefined) out += `<strong>${inline(m[3], ctx)}</strong>`;
      else if (m[4] !== undefined) out += `<code>${esc(m[4])}</code>`;
      else if (m[6] !== undefined) out += `<u class="v3-u">${inline(m[6], ctx)}</u>`;
      else if (ctx && ctx.noLink) out += esc(m[5]);
      else { let label = m[5]; try { const u = new URL(m[5]); label = u.hostname.replace(/^www\./, "") + (u.pathname.length > 1 ? u.pathname : ""); } catch (e) { /* keep */ } out += link(m[5], esc(label), ctx); }
    }
    return out + esc(s.slice(at));
  }

  // ---------- block markdown: headings, paragraphs, lists, tables, blockquotes, rules, code ----------
  const LIST_RX = /^\s*([-*+]|\d+[.)])\s+/, TABLE_SEP = /^\s*\|?[\s:|-]+\|?\s*$/;
  const isStart = (l) => /^#{1,6}\s/.test(l) || /^\s*\|/.test(l) || /^\s*>/.test(l) || LIST_RX.test(l) || /^\s*```/.test(l) || /^\s*(-{3,}|\*{3,})\s*$/.test(l);
  const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((c) => c.trim());
  function blocks(md) {
    const L = String(md ?? "").split("\n"), out = [];
    for (let i = 0; i < L.length;) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      let m;
      if ((m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(l))) { out.push({ t: "h", n: m[1].length, text: m[2] }); i++; continue; }
      if (/^\s*```/.test(l)) { const lang = l.trim().slice(3).trim(), buf = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) buf.push(L[i++]); i++; out.push({ t: "code", lang, text: buf.join("\n") }); continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { out.push({ t: "hr" }); i++; continue; }
      if (/^\s*\|/.test(l) && i + 1 < L.length && TABLE_SEP.test(L[i + 1]) && L[i + 1].includes("-")) {
        const head = l, rows = []; i += 2;
        while (i < L.length && /^\s*\|/.test(L[i])) rows.push(cells(L[i++]));
        out.push({ t: "table", head: cells(head), raw: head, rows }); continue;
      }
      if (/^\s*>/.test(l)) { const buf = []; while (i < L.length && /^\s*>/.test(L[i])) buf.push(L[i++].replace(/^\s*>\s?/, "")); out.push({ t: "quote", inner: blocks(buf.join("\n")) }); continue; }
      if (LIST_RX.test(l)) {
        const ordered = /^\s*\d/.test(l), items = [];
        while (i < L.length && (LIST_RX.test(L[i]) || (/^\s+\S/.test(L[i]) && items.length))) {
          if (LIST_RX.test(L[i])) items.push(L[i].replace(LIST_RX, "")); else items[items.length - 1] += " " + L[i].trim();
          i++;
        }
        out.push({ t: "list", ordered, items }); continue;
      }
      const buf = [];
      while (i < L.length && L[i].trim() && !(buf.length && isStart(L[i]))) buf.push(L[i++].trim());
      out.push({ t: "p", text: buf.join("\n") });
    }
    return out;
  }
  const norm = (s) => String(s ?? "").replace(/\s+/g, "").replace(/^\|+|\|+$/g, "");
  const isCaption = (b) => b && b.t === "p" && /^\s*(?:[*_]{1,2})?图注\s*[：:]/.test(b.text);
  // a one-line 「表题：……」 paragraph is the title of the table under it, shown without the 「表题：」 prefix (spec v0.6)
  const TT_RX = /^\s*表题\s*[：:]\s*/;
  const isTitle = (b) => b && b.t === "p" && TT_RX.test(b.text) && !b.text.includes("\n");
  const ttHtml = (t, ctx) => `<p class="v3-tt">${inline(t.replace(TT_RX, ""), ctx)}</p>`;
  function blockHtml(b, ctx, hbase) {
    switch (b.t) {
      case "h": { const n = Math.min(6, hbase + b.n - 3); return `<h${n} class="v3-h${b.n}">${inline(b.text, ctx)}</h${n}>`; }
      case "p": return /^\s*(?:[*_]{2})?来源(?:[*_]{2})?\s*[：:]/.test(b.text) ? `<p class="v3-srcline">${inline(b.text, ctx)}</p>` : `<p>${inline(b.text, ctx).replace(/\n/g, "<br>")}</p>`;
      case "list": return `<${b.ordered ? "ol" : "ul"} class="v3-list">${b.items.map((x) => `<li>${inline(x, ctx)}</li>`).join("")}</${b.ordered ? "ol" : "ul"}>`;
      case "quote": return ctx && ctx.v4 ? `<blockquote class="v3-quote v3-cq">${b.inner.map((x) => x.t === "p" && /^\s*[—–]\s/.test(x.text) ? `<p class="v3-by">${inline(x.text.replace(/^\s*[—–]\s*/, ""), ctx)}</p>` : x.t === "p" && /^\s*「/.test(x.text) ? `<p class="v3-orig">${inline(x.text, ctx)}</p>` : blockHtml(x, ctx, hbase)).join("")}</blockquote>`
        : `<blockquote class="v3-quote">${b.inner.map((x) => blockHtml(x, ctx, hbase)).join("")}</blockquote>`;
      case "table": return `<div class="v3-tw"><table class="v3-t"><thead><tr>${b.head.map((c) => `<th>${inline(c, ctx)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c, ctx)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      case "code": return `<pre class="v3-code">${esc(b.text)}</pre>`;
      case "hr": return `<hr class="v3-hr">`;
    }
    return "";
  }
  // a block a chart stands in for: the table with that exact header, or the paragraph starting with that sentence
  const chartFor = (b, ctx) => objs(ctx.charts).find((c) => c.match && ((b.t === "table" && c.match.table && norm(b.raw) === norm(c.match.table)) || (b.t === "p" && c.match.para && b.text.trim().startsWith(c.match.para.trim()))));
  function md(text, ctx, hbase = 3) {
    const bs = blocks(text);
    let out = "";
    for (let i = 0; i < bs.length; i++) {
      if (bs[i].t === "code" && bs[i].lang === "bars") { out += bars(bs[i].text, ctx); continue; }
      if (isTitle(bs[i])) { out += ttHtml(bs[i].text, ctx); continue; }
      const c = chartFor(bs[i], ctx);
      const html = c ? chart(c, ctx) : "";
      if (html) { out += html; if (isCaption(bs[i + 1])) i++; continue; }
      out += blockHtml(bs[i], ctx, hbase);
    }
    return out;
  }

  // ---------- charts ----------
  // ```bars: 「name | value | shown | h」 rows, 「# log」 for a log scale; 「title:」「sub:」 above the bars, 「cap:」「src:」 below
  function bars(text, ctx) {
    let log = false, cap = "", title = "", sub = "", src = "";
    const rows = [];
    String(text).split("\n").forEach((l) => {
      if (!l.trim()) return;
      if (/^\s*#/.test(l)) { log = /\blog\b/.test(l); return; }
      const kv = /^\s*(cap|title|sub|src)\s*[:：]\s*(.*)$/.exec(l);
      if (kv) { if (kv[1] === "cap") cap = kv[2]; else if (kv[1] === "title") title = kv[2]; else if (kv[1] === "sub") sub = kv[2]; else src = kv[2]; return; }
      const p = l.split("|").map((x) => x.trim()), v = Number(String(p[1] || "").replace(/,/g, ""));
      if (p[0] && Number.isFinite(v) && v > 0) rows.push({ name: p[0], v, shown: p[2] || p[1], hl: p[3] === "h" });
    });
    if (!rows.length) return `<pre class="v3-code">${esc(text)}</pre>`;
    const mx = Math.max(...rows.map((r) => r.v)), mn = Math.min(...rows.map((r) => r.v));
    const pct = (v) => (log && mx > mn ? 4 + (96 * (Math.log10(v) - Math.log10(mn))) / (Math.log10(mx) - Math.log10(mn)) : (100 * v) / mx);
    return `<figure class="v3-fig v3-fig-bar" data-chart="bars">${title ? `<p class="v3-ft">${inline(title, ctx)}</p>` : ""}${sub ? `<p class="v3-fs">${inline(sub, ctx)}</p>` : ""}<ol class="v3-bars">${rows.map((r) => barRow(r.name, pct(r.v), r.shown, r.hl)).join("")}</ol>${cap || src ? `<figcaption>${cap ? `<span class="v3-fcap">${inline(cap, ctx)}</span>` : ""}${src ? `<span class="v3-fsrc">来源：${inline(src, ctx)}</span>` : ""}</figcaption>` : ""}</figure>`;
  }
  // 材料 as the spec's four-column table: 日期 | 谁做了什么 | 原文怎么写 | 这说明什么 (rows built by build-signal-v3.py)
  function matTable(m, ctx) {
    const paras = (xs) => arr(xs).filter((x) => str(x).trim()).map((x) => `<p>${inline(x, ctx)}</p>`).join("");
    const rows = objs(m && m.rows);
    if (!rows.length) return "";
    const q = (x) => `<div class="v3-mq">${str(x.orig) ? `<p class="v3-orig">${inline(x.orig, ctx)}</p>` : ""}${str(x.zh) ? `<p>${inline(x.zh, ctx)}</p>` : ""}${str(x.by) ? `<p class="v3-by">${inline(x.by, ctx)}</p>` : ""}</div>`;
    const four = rows.some((r) => arr(r.means).some((x) => str(x).trim()));
    return `<div class="v3-tw v3-matw"><table class="v3-t v3-mat${four ? "" : " v3-mat3"}"><thead><tr><th>日期</th><th>谁做了什么</th><th>原文怎么写</th>${four ? "<th>这说明什么</th>" : ""}</tr></thead><tbody>${rows.map((r) => `<tr>
      <td class="v3-md-d num">${esc(r.date)}</td>
      <td>${str(r.title) ? `<p class="v3-mt"><strong>${inline(r.title, ctx)}</strong></p>` : ""}${paras(r.did)}</td>
      <td class="v3-mqc">${objs(r.quotes).length ? objs(r.quotes).map(q).join("") : r.nq ? "" : `<p>原文没有读到</p>`}</td>
      ${four ? `<td>${paras(r.means)}</td>` : ""}</tr>`).join("")}</tbody></table></div>`;
  }
  const fmtH = (h) => (h >= 100 ? Math.round(h).toLocaleString("en-US") : h >= 10 ? h.toFixed(1) : h.toFixed(2));
  const figure = (c, body, ctx) => `<figure class="v3-fig v3-fig-${esc(c.kind)}" data-chart="${esc(c.id)}">${body}${str(c.caption) ? `<figcaption>${inline(c.caption, ctx)}</figcaption>` : ""}</figure>`;
  const barRow = (name, pct, value, hl) => `<li class="v3-bar${hl ? " hl" : ""}"><span class="v3-bar-n">${esc(name)}</span><span class="v3-bar-v num">${esc(value)}</span><span class="v3-bar-t" aria-hidden="true"><i style="width:${Math.max(0.5, Math.min(100, pct)).toFixed(2)}%"></i></span></li>`;
  function chart(c, ctx) {
    const d = ctx.data && typeof ctx.data === "object" ? ctx.data[c.data] : null;
    if (c.kind === "bar-log") {
      const rows = objs(d && d.rows).filter((r) => Number(r.gpu_hours) > 0);
      if (!rows.length) return "";
      const lo = Math.log10(Number(c.min) || 0.3), hi = Math.log10(Number(c.max) || Math.max(...rows.map((r) => r.gpu_hours))), pos = (v) => ((Math.log10(v) - lo) / (hi - lo)) * 100;
      const ticks = [1, 10, 100, 1000, 10000].filter((t) => pos(t) > 0 && pos(t) < 100);
      return figure(c, `<ol class="v3-bars">${rows.map((r) => barRow(r.name, pos(r.gpu_hours), `${fmtH(Number(r.gpu_hours))} GPU 小时 · ${Number(r.loco_body_mm).toFixed(2)} 毫米`, r.highlight === true)).join("")}</ol>
        <div class="v3-axis" aria-hidden="true">${ticks.map((t) => `<span class="num" style="left:${pos(t).toFixed(2)}%">${t.toLocaleString("en-US")}</span>`).join("")}</div>`, ctx);
    }
    if (c.kind === "bar") {
      const rows = objs(Array.isArray(d) ? d : d && d.rows).filter((r) => Number.isFinite(Number(r.v)));
      if (!rows.length) return "";
      const max = Number(c.max) || Math.max(...rows.map((r) => r.v));
      return figure(c, `<ol class="v3-bars">${rows.map((r) => barRow(r.name, (r.v / max) * 100, `${r.v}${str(c.unit)}`, !!c.accent_if && str(r.name).includes(c.accent_if))).join("")}</ol>`, ctx);
    }
    if (c.kind === "flow") {
      const rows = objs(c.rows);
      if (!rows.length) return "";
      return figure(c, rows.map((r) => `<div class="v3-flow-row">${str(r.label) ? `<p class="v3-flow-l">${esc(r.label)}</p>` : ""}<ol class="v3-flow">${objs(r.boxes).map((b, i) => `${i ? `<li class="v3-arr" aria-hidden="true">→</li>` : ""}<li class="v3-box${b.accent ? " accent" : b.outline ? " outline" : ""}">${esc(b.t)}</li>`).join("")}</ol></div>`).join(""), ctx);
    }
    return "";
  }

  // ---------- page parts ----------
  const mmdd = (d) => str(d).replace(/^\d{4}-/, "");
  function timeline(r, ctx) {
    const tl = objs(r.timeline);
    if (!tl.length) return "";
    const track = `<div class="v3-track-w"><ol class="v3-track" aria-hidden="true">${tl.map((t) => `<li class="k-${esc(str(t.kind) || "ev")}"><i></i><span class="num">${esc(mmdd(t.date))}</span></li>`).join("")}</ol></div>`;
    const list = `<ol class="v3-tl">${tl.map((t) => `<li class="k-${esc(str(t.kind) || "ev")}"><time class="num">${esc(t.date)}</time><span>${esc(t.label)}${esc(KIND_NOTE_V4[t.kind] || "")}${isHttp(t.url) ? ` · ${link(t.url, "原文", ctx)}` : ""}</span></li>`).join("")}</ol>`;
    return track + list;
  }
  function ledger(r) {
    const tables = objs(r.sources && r.sources.tables);
    if (!tables.length) return "";
    const seen = new Set();
    return tables.map((t) => `<h4 class="v3-h4">${esc(t.name)}<small class="num">${objs(t.rows).length} 条</small></h4>
      <div class="v3-tw"><table class="v3-t v3-ledger"><thead><tr>${arr(t.cols).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${objs(t.rows).map((row) => {
        const n = Number(row.n) || 0, first = n && !seen.has(n);
        if (first) seen.add(n);
        const lib = /^[A-Za-z][\w.-]*:[^\s<>"'&]+$/.test(str(row.lib)) ? row.lib : "";
        const cell = (c) => { const h = inline(c); return lib ? h.replace(esc(lib), `<a class="v3-a" href="#v=library&amp;pin=${encodeURIComponent(lib)}" title="在资料库里打开">${esc(lib)}</a>`) : h; };
        return `<tr${first ? ` id="s${n}"` : ""}>${arr(row.cells).map((c, i) => `<td>${i === 0 && n ? `<span class="v3-rn num">${n}</span>` : ""}${cell(c)}</td>`).join("")}</tr>`;
      }).join("")}</tbody></table></div>`).join("");
  }
  // the 来源 cell, one part per kind of group in sources.md: 「打开过 28 · 资料库 5 · 没打开 4」
  const srcCell = (src, r) => {
    if (!(r && (str(r.id) || r.format === "v4")) && Number.isInteger(src.opened) && (src.opened || src.unopened)) return `${src.opened} 条打开过，${src.unopened || 0} 条没打开`;
    const g = objs(src.groups).filter((x) => str(x.kind) && Number.isInteger(x.count) && x.count > 0);
    if (g.length) return g.map((x) => `${x.kind} ${x.count}`).join(" · ");
    return Number.isInteger(src.opened) && (src.opened || src.unopened) ? `${src.opened} 条打开过，${src.unopened || 0} 条没打开` : "";
  };
  const sec = (id, h, body, cite, cls = "") => (body ? `<section class="v3-sec${cls ? " " + cls : ""}" id="${id}" data-cite="${esc(cite || h)}"><h2 class="v3-h2">${esc(h)}</h2>${body}</section>` : "");

  // spec v1.0: one page for every signal. Order: 标题 导语 要点 (关键数字) 变了多少 时间线 原理 材料 推导过程 影响 可能看错的地方
  // 接下来看什么, then the folds. An old-format record (tiers without basis, or an obs-v2 card through fromV2) keeps its
  // words; only the way they are shown changes: its tier words become fixed plain sentences, never chips.
  const OLD_SENT = { 信号: "", 确认: "已核实。", 线索: "还没有核实。", 待检验: "还没有人验证。", 不成立: "这一条不成立。", 空白: "目前没有数据。" };
  const RANK = [[/^原理/, 0], [/^材料/, 1], [/^推导过程/, 2], [/^影响/, 3], [/^可能看错/, 4], [/^接下来看什么/, 5]];
  const FOLD_NAMES = ["数字核对表", "独立来源", "数据口径", "来源台账", "没用到", "修订记录"];
  const rankOf = (h) => { const x = RANK.find(([rx]) => rx.test(str(h))); return x ? x[1] : 6; };
  const foldRank = (h) => { const i = FOLD_NAMES.findIndex((n) => str(h).includes(n)); return i < 0 ? FOLD_NAMES.length : i; };
  const isFoldName = (h) => ["数字核对表", "独立来源", "数据口径"].some((n) => str(h).startsWith(n));
  // 原理: a question heading followed by a paragraph that is one bold sentence → that sentence is the heading (build_v2.py)
  const answerHeads = (t) => str(t).replace(/^(#{3,4})[ \t]+[^\n]*[？?][ \t]*\n+[ \t]*\*\*([^*\n]+?)[。.]?\*\*[ \t]*(?:\n|$)/gm, "$1 $2\n");
  const isDay = (x) => /^\d{4}-\d\d-\d\d$/.test(str(x).trim());

  function render(w, h) {
    const r = w.v3, v4 = r.format === "v4" || objs(r.tiers).some((t) => str(t.basis).trim());
    const ctx = { byUrl: (r.sources && r.sources.by_url) || {}, charts: r.charts, data: r.data, v4: true };
    const rep = r.report && typeof r.report === "object" ? r.report : null;
    const toc = [];
    const add = (id, label, html) => { if (html) toc.push([id, label]); return html; };
    const tiers = objs(r.tiers).filter((t) => str(t.label));
    let body = "";
    // 要点: v1.0 「<strong>label。</strong>basis」; an old tier 「<strong>label。</strong>」 plus its fixed sentence
    const bold = (l) => `<strong>${esc(l)}${/[。！？.!?」）)]$/.test(l) ? "" : "。"}</strong>`;
    const key = (t) => { const l = str(t.label).trim(); return `<li>${bold(l)}${esc(v4 ? str(t.basis).trim() : OLD_SENT[str(t.status)] || "")}</li>`; };
    body += add("v3-tiers", "要点", sec("v3-tiers", "要点", tiers.length ? `<ul class="v3-keys">${tiers.map(key).join("")}</ul>` : ""));
    const nums = objs(r.key_numbers).filter((x) => str(x.big));
    if (!v4 && nums.length) body += add("v3-nums", "关键数字", sec("v3-nums", "关键数字", `<ul class="v3-keys v3-numl">${nums.map((x) => `<li><strong class="num">${esc(x.big)}</strong>${str(x.text) ? `　${esc(x.text)}` : ""}</li>`).join("")}</ul>`));
    if (rep && str(rep.figure).trim()) body += add("v3-change", "变了多少", sec("v3-change", "变了多少", `<div class="v3-md">${md(rep.figure, ctx)}</div>`));
    body += add("v3-timeline", "时间线", sec("v3-timeline", "时间线", timeline(r, ctx)));
    const all = objs(rep && rep.sections).map((s, i) => ({ s, i }));
    const main = all.filter((x) => !(x.s.md !== undefined && isFoldName(x.s.h))).sort((a, b) => rankOf(a.s.h) - rankOf(b.s.h) || a.i - b.i);
    main.forEach(({ s, i }) => {
      const id = `v3-s${i + 1}`;
      if (s.steps) {
        const steps = objs(rep.steps);
        const html = (rep.steps_intro ? md(rep.steps_intro, ctx) : "") + (steps.length ? `<ol class="v3-steps">${steps.map((st, k) => `<li class="v3-step" data-cite="${esc(s.h)} ${k + 1}"><h3 class="v3-step-h">${inline(st.title, ctx)}</h3>${md(st.md, ctx, 4)}${str(st.source) ? `<p class="v3-srcline">来源：${inline(st.source, ctx)}</p>` : ""}</li>`).join("")}</ol>` : "");
        body += add(id, s.h, sec(id, s.h, html));
      } else if (s.mat) {
        // the table's title: the intro's last paragraph when it is 「表题：……」 or 「表 N　……」 on its own line
        const il = str(s.mat.intro).trimEnd().split("\n"), last = il[il.length - 1] || "", isT = (TT_RX.test(last) || /^\s*表\s*\d+\u3000/.test(last)) && (il.length < 2 || !il[il.length - 2].trim());
        const intro = isT ? il.slice(0, -1).join("\n") : str(s.mat.intro), tbl = matTable(s.mat, ctx);
        const html = (intro.trim() ? md(intro, ctx) : "") + (tbl ? `<div class="v3-matx">${isT ? ttHtml(last.trim(), ctx) : ""}${tbl}</div>` : "") + (str(s.mat.after) ? md(s.mat.after, ctx) : "");
        body += add(id, s.h.split("：")[0], sec(id, s.h, html && `<div class="v3-md">${html}</div>`));
      } else { const html = md(/^原理/.test(s.h) ? answerHeads(s.md) : s.md, ctx); body += add(id, s.h, sec(id, s.h, html && `<div class="v3-md">${html}</div>`)); }
    });
    // folds: 数字核对表 / 独立来源 / 数据口径 (sections or folds), 来源台账, 没用到的, 修订记录, then any other
    const folds = [...all.filter((x) => x.s.md !== undefined && isFoldName(x.s.h)).map((x) => ({ key: "m" + (x.i + 1), h: x.s.h, parts: [{ h: "", md: x.s.md }] })),
      ...(objs(rep && rep.folds).length ? objs(rep.folds) : [{ key: "sources", h: "来源台账", parts: [] }])].map((f, i) => ({ f, i })).sort((a, b) => foldRank(a.f.h) - foldRank(b.f.h) || a.i - b.i).map((x) => x.f);
    if (!folds.some((f) => f.key === "sources")) folds.push({ key: "sources", h: "来源台账", parts: [] });
    body += folds.map((f) => {
      const id = `v3-f-${esc(f.key)}`;
      const inner = f.key === "sources" ? ledger(r) : objs(f.parts).map((p) => `${str(p.h) ? `<h3 class="v3-h3">${esc(p.h)}</h3>` : ""}${md(p.md, ctx, 4)}`).join("");
      return inner ? add(id, f.h || "来源台账", `<details class="sec-d v3-fold" id="${id}" data-cite="${esc(f.h || "来源台账")}"><summary>${esc(f.h || "来源台账")}</summary><div class="v3-md">${inner}</div></details>`) : "";
    }).join("");
    // the rail: three dates (only those that are dates) and the contents; source count, review (and author) on one line at the end
    const src = r.sources || {};
    const kv = [["信号日", r.signal_date], ["最早可见", r.first_seen], ["截至", r.as_of]].filter(([, v]) => isDay(v));
    const foot = [srcCell(src, r) && `来源：${srcCell(src, r)}`, !v4 && str(r.author).trim() && `作者：${r.author}`, str(r.reviewer).trim() && `复核：${r.reviewer}`].filter(Boolean).join(" · ");
    if (foot) body += `<p class="v3-foot">${esc(foot)}</p>`;
    const side = `<aside class="v3-side">
      ${kv.length ? `<section class="v3-card" data-cite="基本信息"><h2 class="v3-side-h">基本信息</h2><dl class="kv v3-kv">${kv.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="num">${esc(v)}</dd></div>`).join("")}</dl></section>` : ""}
      ${toc.length ? `<nav class="v3-toc" aria-label="本页"><h2 class="v3-side-h">本页目录</h2><ol>${toc.map(([id, l]) => `<li><button type="button" data-v3-go="${id}">${esc(l)}</button></li>`).join("")}</ol></nav>` : ""}
    </aside>`;
    const bar = h.itemBar(str(r.eyebrow).trim() ? `<span class="v3-eyebrow">${esc(r.eyebrow)}</span>` : "", h.citeBtn("signal", w.num, str(r.title), h.hW(w)));
    return `<article class="detail sig-d v3 v3-v4" data-block="signals.detail">${bar}
      <div class="v3-grid">
        <div class="v3-main">
          <header class="v3-head" data-cite="导语"><h1 class="h-page">${esc(r.title)}</h1>${str(r.lede) ? `<p class="lead v3-lede">${esc(r.lede)}</p>` : ""}</header>
          ${body}
        </div>
        ${side}
      </div></article>`;
  }

  // an obs-v2 card (web/data/obs-v2.js) as a signal page: its own words, placed in the spec's sections
  function fromV2(c) {
    const day = (x) => (isDay(x) ? str(x).trim() : "");
    const tl = objs(c.timeline).filter((t) => isDay(t.date));
    const ev = objs(c.evidence).filter((e) => isHttp(e.url));
    const by_url = {}, rows = [];
    let n = 0;
    ev.forEach((e) => { if (by_url[e.url]) return; n++; by_url[e.url] = { n, label: str(e.who), date: str(e.date), what: str(e.claim) }; rows.push({ n, cells: [str(e.date), `[${str(e.who).replace(/[[\]]/g, "") || "原文"}](${e.url})`, str(e.claim), str(e.quote) && !e.quote_unverified ? `「${str(e.quote).replace(/^「|」$/g, "")}」` : ""] }); });
    objs(c.new_actions).filter((a) => isHttp(a.url) && !by_url[a.url]).forEach((a) => { n++; by_url[a.url] = { n, label: str(a.who), date: str(a.date), what: str(a.what) }; rows.push({ n, cells: [str(a.date), `[${str(a.who).replace(/[[\]]/g, "") || "原文"}](${a.url})`, str(a.where), ""] }); });
    const mmdd = (d) => str(d).slice(5);
    const lnk = (u) => (isHttp(u) ? ` [·](${u})` : "");
    const matRows = [
      ...ev.map((e) => ({ date: mmdd(e.date), title: `${str(e.who)}${str(e.role) ? `（${str(e.role)}）` : ""}`, did: [str(e.claim) + lnk(e.url)], quotes: str(e.quote) ? [e.quote_unverified ? { orig: "", zh: str(e.quote), by: "" } : { orig: `「${str(e.quote).replace(/^「|」$/g, "")}」`, zh: "", by: "" }] : [], nq: !str(e.quote), means: [], d: str(e.date) })),
      ...objs(c.new_actions).map((a) => ({ date: mmdd(a.date), title: str(a.who), did: [[str(a.where), str(a.what)].filter(Boolean).join("：") + lnk(a.url)], quotes: [], nq: true, means: [], d: str(a.date) })),
    ].filter((x) => x.date).sort((a, b) => a.d.localeCompare(b.d));
    const list = (xs) => xs.filter((x) => str(x).trim()).map((x) => `- ${x}`).join("\n");
    const sections = [];
    if (matRows.length) sections.push({ h: "材料：最懂的人做了什么、说了什么", mat: { intro: "表题：按日期排的材料，谁做了什么、原文怎么写", rows: matRows, after: "" } });
    const impact = [str(c.why), str(c.second_layer), list(objs(c.affected_tickers).map((t) => `**${str(t.ticker)}**：${str(t.why)}`))].filter((x) => x.trim()).join("\n\n");
    if (impact) sections.push({ h: "影响", md: impact });
    if (arr(c.counter).length) sections.push({ h: "可能看错的地方", md: list(arr(c.counter).map(str)) });
    const rb = c.resolve_by && typeof c.resolve_by === "object" ? c.resolve_by : {};
    const watch = [str(rb.right_if) && `${day(rb.date) ? `到 ${day(rb.date)}，` : ""}看到这些算对：${str(rb.right_if)}`, str(rb.wrong_if) && `看到这些算错：${str(rb.wrong_if)}`, str(c.comes_back_if)].filter(Boolean);
    if (watch.length) sections.push({ h: "接下来看什么", md: list(watch) });
    const folds = [
      str(c.background).trim() && { key: "bg", h: "更早的背景", parts: [{ h: "", md: str(c.background) }] },
      str((c.replication || {}).note).trim() && { key: "repl", h: "能不能独立复测", parts: [{ h: "", md: str(c.replication.note) }] },
      str((c.outside || {}).note).trim() && { key: "out", h: "外面知道多少", parts: [{ h: "", md: str(c.outside.note) }] },
      objs(c.terms).length && { key: "terms", h: "术语", parts: [{ h: "", md: list(objs(c.terms).map((t) => `**${str(t.term)}**：${str(t.explain)}`)) }] },
      { key: "sources", h: "来源台账", parts: [] },
    ].filter(Boolean);
    return { title: str(c.title), lede: str(c.judgment), tiers: objs(c.levels).map((l) => ({ label: str(l.layer), status: str(l.level) })), key_numbers: c.key_numbers,
      timeline: tl, signal_date: day(c.signal_day), first_seen: day((tl.find((t) => t.kind === "start") || {}).date), as_of: day(c.asof), author: str(c.author), reviewer: str(c.reviewer),
      sources: { by_url, tables: rows.length ? [{ name: "来源", cols: ["日期", "链接", "用来证明什么", "原文里的关键一句"], rows }] : [], opened: rows.length },
      report: { sections, folds } };
  }

  // the list keeps an observation with a 信号 tier and no alert of its own in 立即提醒
  const alertOf = (r) => {
    const a = r && r.alert;
    if (a && typeof a === "object" && str(a.level).trim()) return str(a.level).trim();
    if (str(a).trim()) return str(a).trim();
    return objs(r && r.tiers).some((t) => t.status === "信号") ? "立即提醒" : "";
  };
  // a new-format signal (tiers with basis) never shows its status words
  const rowTag = () => "";  // spec v1.0: no chips in any list

  // TOC jumps and source numbers: the reading pane scrolls, the address (Atlas's router) is left alone
  document.addEventListener("click", (e) => {
    const go = e.target.closest && e.target.closest("[data-v3-go]");
    if (go) {
      const t = document.getElementById(go.dataset.v3Go);
      if (t) { if (t.tagName === "DETAILS") t.open = true; t.scrollIntoView({ behavior: "smooth", block: "start" }); }
      return;
    }
    const fn = e.target.closest && e.target.closest("[data-v3-src]");
    if (!fn) return;
    e.preventDefault();
    const row = document.getElementById("s" + fn.dataset.v3Src);
    if (!row) return;
    const d = row.closest("details");
    if (d) d.open = true;
    row.scrollIntoView({ behavior: "smooth", block: "center" });
    row.classList.remove("v3-hit"); void row.offsetWidth; row.classList.add("v3-hit");
    clearTimeout(row._v3t); row._v3t = setTimeout(() => row.classList.remove("v3-hit"), 2400);
  });

  // a signal named by its id (summary.json "id", no observation number) is addressed #signal-<id>: app.js asks for it here
  const BYID = {};
  const byId = (k) => {
    k = str(k);
    if (!k || /^\d+$/.test(k) || !Object.hasOwn(DATA, k)) return null;
    const r = DATA[k];
    if (!r || typeof r !== "object" || r.id !== k || !str(r.title).trim()) return null;
    return BYID[k] || (BYID[k] = { num: k, title: str(r.title), v3: r, active: true, byId: true });
  };

  window.AtlasSignalV3 = { data: DATA, render, alertOf, rowTag, byId, fromV2 };
})();
