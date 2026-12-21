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
  const TIER = { 信号: "t-sig", 确认: "t-ok", 线索: "t-lead" };
  const tierTag = (status) => `<span class="tag v3-tag ${TIER[status] || "t-other"}">${esc(status)}</span>`;
  const KIND_NOTE = { start: "（最早能看到的一天）", sig: "（信号日：第二个独立方测出）", us: "（我们自己）" };

  // ---------- inline markdown: links (http/https only), bold, code; everything else escaped ----------
  const INLINE_RX = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|(https?:\/\/[^\s<>()（）「」，。；、]+)/g;
  function cite(url, ctx) {
    const s = ctx && ctx.byUrl && Object.hasOwn(ctx.byUrl, url) ? ctx.byUrl[url] : null;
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
      if (m[1] !== undefined) out += isHttp(m[2]) ? link(m[2], inline(m[1], { noLink: true }), ctx) : inline(m[1], ctx);
      else if (m[3] !== undefined) out += `<strong>${inline(m[3], ctx)}</strong>`;
      else if (m[4] !== undefined) out += `<code>${esc(m[4])}</code>`;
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
      if (/^\s*```/.test(l)) { const buf = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) buf.push(L[i++]); i++; out.push({ t: "code", text: buf.join("\n") }); continue; }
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
  function blockHtml(b, ctx, hbase) {
    switch (b.t) {
      case "h": { const n = Math.min(6, hbase + b.n - 3); return `<h${n} class="v3-h${b.n}">${inline(b.text, ctx)}</h${n}>`; }
      case "p": return /^\s*(?:[*_]{2})?来源(?:[*_]{2})?\s*[：:]/.test(b.text) ? `<p class="v3-srcline">${inline(b.text, ctx)}</p>` : `<p>${inline(b.text, ctx).replace(/\n/g, "<br>")}</p>`;
      case "list": return `<${b.ordered ? "ol" : "ul"} class="v3-list">${b.items.map((x) => `<li>${inline(x, ctx)}</li>`).join("")}</${b.ordered ? "ol" : "ul"}>`;
      case "quote": return `<blockquote class="v3-quote">${b.inner.map((x) => blockHtml(x, ctx, hbase)).join("")}</blockquote>`;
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
      const c = chartFor(bs[i], ctx);
      const html = c ? chart(c, ctx) : "";
      if (html) { out += html; if (isCaption(bs[i + 1])) i++; continue; }
      out += blockHtml(bs[i], ctx, hbase);
    }
    return out;
  }

  // ---------- charts ----------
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
    const list = `<ol class="v3-tl">${tl.map((t) => `<li class="k-${esc(str(t.kind) || "ev")}"><time class="num">${esc(t.date)}</time><span>${esc(t.label)}${esc(KIND_NOTE[t.kind] || "")}${isHttp(t.url) ? ` · ${link(t.url, "原文", ctx)}` : ""}</span></li>`).join("")}</ol>`;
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
        return `<tr${first ? ` id="s${n}"` : ""}>${arr(row.cells).map((c, i) => `<td>${i === 0 && n ? `<span class="v3-rn num">${n}</span>` : ""}${inline(c)}</td>`).join("")}</tr>`;
      }).join("")}</tbody></table></div>`).join("");
  }
  const sec = (id, h, body, cite, cls = "") => (body ? `<section class="v3-sec${cls ? " " + cls : ""}" id="${id}" data-cite="${esc(cite || h)}"><h2 class="v3-h2">${esc(h)}</h2>${body}</section>` : "");

  function render(w, h) {
    const r = w.v3, ctx = { byUrl: (r.sources && r.sources.by_url) || {}, charts: r.charts, data: r.data };
    const rep = r.report && typeof r.report === "object" ? r.report : null;
    const toc = [];
    const add = (id, label, html) => { if (html) toc.push([id, label]); return html; };
    // left column
    const tiers = objs(r.tiers).filter((t) => str(t.label));
    let body = "";
    body += add("v3-tiers", "结论", sec("v3-tiers", "结论", tiers.length ? `<ul class="v3-tiers">${tiers.map((t) => `<li>${tierTag(str(t.status))}<span>${esc(t.label)}</span></li>`).join("")}</ul>` : ""));
    body += add("v3-timeline", "时间线", sec("v3-timeline", "时间线", timeline(r, ctx)));
    objs(rep && rep.sections).forEach((s, i) => {
      const id = `v3-s${i + 1}`;
      if (s.steps) {
        const steps = objs(rep.steps);
        const html = (rep.steps_intro ? md(rep.steps_intro, ctx) : "") + (steps.length ? `<ol class="v3-steps">${steps.map((st, k) => `<li class="v3-step" data-cite="${esc(s.h)} ${k + 1}"><h3 class="v3-step-h">${inline(st.title, ctx)}</h3>${md(st.md, ctx, 4)}${str(st.source) ? `<p class="v3-srcline">来源：${inline(st.source, ctx)}</p>` : ""}</li>`).join("")}</ol>` : "");
        body += add(id, s.h, sec(id, s.h, html));
      } else body += add(id, s.h, sec(id, s.h, `<div class="v3-md">${md(s.md, ctx)}</div>`));
    });
    const folds = objs(rep && rep.folds).length ? objs(rep.folds) : [{ key: "sources", h: "来源台账", parts: [] }];
    body += folds.map((f) => {
      const id = `v3-f-${esc(f.key)}`;
      const inner = f.key === "sources" ? ledger(r) : objs(f.parts).map((p) => `${str(p.h) ? `<h3 class="v3-h3">${esc(p.h)}</h3>` : ""}${md(p.md, ctx, 4)}`).join("");
      return inner ? add(id, f.h || "来源台账", `<details class="sec-d v3-fold" id="${id}" data-cite="${esc(f.h || "来源台账")}"><summary>${esc(f.h || "来源台账")}</summary><div class="v3-md">${inner}</div></details>`) : "";
    }).join("");
    // right column
    const src = r.sources || {};
    const kv = [["信号日", r.signal_date], ["最早可见", r.first_seen], ["截至", r.as_of], ["等结果的窗口", r.window], ["作者", r.author], ["复核", r.reviewer],
      ["来源", Number.isInteger(src.opened) && (src.opened || src.unopened) ? `${src.opened} 条打开过，${src.unopened || 0} 条没打开` : ""]].filter(([, v]) => str(v).trim());
    const nums = objs(r.key_numbers).filter((x) => str(x.big));
    const side = `<aside class="v3-side">
      ${kv.length ? `<section class="v3-card" data-cite="基本信息"><h2 class="v3-side-h">基本信息</h2><dl class="kv v3-kv">${kv.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd${/\d{4}-\d\d-\d\d/.test(v) ? ` class="num"` : ""}>${esc(v)}</dd></div>`).join("")}</dl></section>` : ""}
      ${nums.length ? `<section class="v3-card" data-cite="关键数字"><h2 class="v3-side-h">关键数字</h2><dl class="v3-nums">${nums.map((x) => `<div><dt class="num">${esc(x.big)}</dt>${str(x.text) ? `<dd>${esc(x.text)}</dd>` : ""}</div>`).join("")}</dl></section>` : ""}
      ${toc.length ? `<nav class="v3-toc" aria-label="本页"><h2 class="v3-side-h">本页</h2><ol>${toc.map(([id, l]) => `<li><button type="button" data-v3-go="${id}">${esc(l)}</button></li>`).join("")}</ol></nav>` : ""}
    </aside>`;
    const bar = h.itemBar(`<span class="v3-eyebrow">观察 <span class="num">${esc(w.num)}</span></span>`, h.citeBtn("signal", w.num, str(r.title), h.hW(w)));
    return `<article class="detail sig-d v3" data-block="signals.detail">${bar}
      <div class="v3-grid">
        <div class="v3-main">
          <header class="v3-head" data-cite="导语"><h1 class="h-page">${esc(r.title)}</h1>${str(r.lede) ? `<p class="lead v3-lede">${esc(r.lede)}</p>` : ""}</header>
          ${body}
        </div>
        ${side}
      </div></article>`;
  }

  // the list keeps an observation with a 信号 tier and no alert of its own in 立即提醒
  const alertOf = (r) => {
    const a = r && r.alert;
    if (a && typeof a === "object" && str(a.level).trim()) return str(a.level).trim();
    if (str(a).trim()) return str(a).trim();
    return objs(r && r.tiers).some((t) => t.status === "信号") ? "立即提醒" : "";
  };
  const rowTag = (r) => (r && str(r.main_tier) ? tierTag(r.main_tier) : "");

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

  window.AtlasSignalV3 = { data: DATA, render, alertOf, rowTag };
})();
