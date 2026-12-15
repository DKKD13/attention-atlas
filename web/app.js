/* Atlas v0.3: a triage desk over the tracker's attention snapshots. No dependencies.
   data/core.js (window.ATLAS_CORE) loads up front; data/items.js (window.ATLAS_ITEMS, ~1 MB) loads when idle
   and is only needed for the 原文 lists on researcher pages. */
(() => {
  "use strict";
  const view = document.getElementById("view");
  const C = window.ATLAS_CORE;
  if (!C) {
    view.innerHTML = '<p class="empty"><b>数据没有载入</b>缺少 data/core.js，先运行 scripts/export_atlas.py。</p>';
    return;
  }
  const t0 = performance.now();
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const md = (d) => String(d).slice(5);
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const sign = (v) => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v);

  // ---------- data ----------
  const D = C.dates, N = D.length, LAST = N - 1;
  const R = C.researchers, T = C.topics;
  const RI = Object.fromEntries(R.map((r, i) => [r.id, i]));
  const TI = Object.fromEntries(T.map((t, i) => [t.id, i]));
  const total = (r) => Object.values(r.counts || {}).reduce((a, b) => a + b, 0);
  const ITEMS_TOTAL = R.reduce((a, r) => a + total(r), 0);
  // one series per (researcher, topic): p = share of decayed attention (per ten thousand), rec / base = 7-day / 56-day share (per mille), n = items in 7 days
  const P = C.att.map(([r, t, p, rec, base, n]) => ({ r, t, p, rec, base, n }));
  const byR = R.map(() => []), byT = T.map(() => []);
  for (const x of P) { byR[x.r].push(x); byT[x.t].push(x); }
  const HOLD = 1200; // a researcher "holds" a topic when it is at least 12% of their attention
  const holders = T.map((_, ti) => D.map((_, di) => byT[ti].filter((x) => x.p[di] >= HOLD).length));
  const recent7 = (ri, di) => ((C.recent7 || {})[R[ri].id] || [])[di] || 0;
  const pairOf = (ri, ti) => byR[ri].find((x) => x.t === ti);

  const TYPE = { focus_shift: "注意力转向", topic_convergence: "主题汇聚", new_direction_paper: "新方向论文" };
  const KIND = { reply: "回复", quote: "引用", tweet: "原创", retweet: "转发", paper: "论文" };
  const dateIdx = (d) => { const i = D.indexOf(d); if (i >= 0) return i; const j = D.findIndex((x) => x > d); return j < 0 ? LAST : Math.max(0, j - 1); };

  const SIG = C.signals.map((s) => {
    const ri = s.researcher_id != null ? RI[s.researcher_id] : undefined;
    const ti = TI[s.topic];
    const di = dateIdx(s.as_of);
    const o = { id: s.signal_id, date: s.as_of, md: md(s.as_of), di, kind: s.type, type: TYPE[s.type] || s.type, ri, ti,
      topic: ti !== undefined ? T[ti].label : s.topic, title: s.title, raw: s.why || "", next: s.next_action || "",
      ev: s.evidence || [], score: s.score, who: ri !== undefined ? R[ri].name : "", figs: [], why: s.why || "", rawSame: true, series: null };
    const pr = ri !== undefined && ti !== undefined ? pairOf(ri, ti) : null;
    if (pr) {
      const r = Math.round(pr.rec[di] / 10), b = Math.round(pr.base[di] / 10), n = pr.n[di];
      const x = b ? (r / b).toFixed(1) + " 倍" : "新出现";
      o.series = pr.rec.map((v) => v / 10); o.baseS = pr.base.map((v) => v / 10); o.unit = "%";
      if (s.type === "new_direction_paper") {
        o.metric = `论文 · 该方向基线 ${b}%`;
        o.figs = [["近 7 天占比", r + "%"], ["56 天基线", b + "%"], ["信号来源", "论文"], ["作者位置", /第一|通讯/.test(o.raw) ? "一作或通讯" : "作者"]];
      } else {
        // the tracker's own text uses smoothed shares; the page uses the same numbers as the holdings table
        o.metric = `${b}% → ${r}%`;
        o.figs = [["近 7 天占比", r + "%"], ["56 天基线", b + "%"], ["提升", x], ["近 7 天相关内容", n + " 条"]];
        o.why = `近 7 天这个主题占其内容的 ${r}%，过去 56 天基线是 ${b}%，${b ? "提升 " + x : "此前几乎没有"}，涉及 ${n} 条内容。个人关注点的突变常常早于论文或项目公开。`;
        o.rawSame = false;
      }
    } else if (s.type === "topic_convergence") {
      const num = (re) => { const m = o.raw.match(re); return m ? m[1] : null; };
      const k = num(/(\d+)\s*位研究者/), inst = num(/(\d+)\s*个不同机构/), base = num(/平均\s*([\d.]+)\s*位/), pv = num(/p\s*=\s*([\d.eE+-]+)/);
      o.who = (k || "多") + " 位研究者";
      o.metric = `${k || "?"} 人 · 基线 ${base || "?"} 人/周`;
      o.figs = [["本周新投入", (k || "—") + " 人"], ["基线", (base || "—") + " 人/周"], ["来自机构", (inst || "—") + " 个"], ["显著性", pv ? "p = " + (+pv).toFixed(3) : "—"]];
      if (ti !== undefined) { o.series = holders[ti]; o.unit = "人"; }
    } else {
      o.metric = o.type;
    }
    return o;
  }).sort((a, b) => b.date.localeCompare(a.date) || b.score - a.score);

  // verdicts stay in this browser; same key and shape as v0.2
  const JKEY = "atlas-judgements-v1";
  let JUDGE = {};
  try { JUDGE = JSON.parse(localStorage.getItem(JKEY) || "{}") || {}; } catch (e) { JUDGE = {}; }
  const verdictOf = (id) => (JUDGE[id] && JUDGE[id].v) || "";
  const VL = { tp: "真信号", fp: "误报", unsure: "待核实", "": "待判定" };
  const isOpen = (s) => { const v = verdictOf(s.id); return !v || v === "unsure"; };
  function setVerdict(id, v) {
    if (verdictOf(id) === v) delete JUDGE[id]; else JUDGE[id] = { v, at: new Date().toISOString() };
    try { localStorage.setItem(JKEY, JSON.stringify(JUDGE)); } catch (e) { /* private mode: keep in memory */ }
  }

  // items: lazy
  let ITEMS = null, itemsState = "idle";
  function loadItems() {
    if (itemsState === "loading" || itemsState === "ready") return;
    itemsState = "loading";
    const sc = document.createElement("script");
    sc.src = "data/items.js";
    sc.onload = () => {
      ITEMS = {};
      for (const it of window.ATLAS_ITEMS || []) (ITEMS[it.r] = ITEMS[it.r] || []).push(it);
      for (const k in ITEMS) ITEMS[k].sort((a, b) => b.t.localeCompare(a.t));
      itemsState = "ready";
      if (S.v === "people") render(true);
    };
    sc.onerror = () => { itemsState = "error"; sc.remove(); if (S.v === "people") render(true); };
    document.head.appendChild(sc);
  }

  // ---------- state, routing ----------
  const VIEWS = ["signals", "people", "topics", "map"];
  const S = { v: "signals", id: null, di: LAST, filter: "all", q: "", playing: null, cur: null };
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    S.v = VIEWS.includes(p.get("v")) ? p.get("v") : "signals";
    S.id = p.get("id");
    const d = p.get("d");
    S.di = d && D.includes(d) ? D.indexOf(d) : LAST;
  }
  function hashFor(v, id, di = S.di) {
    const p = new URLSearchParams({ v });
    if (id) p.set("id", id);
    if (di !== LAST) p.set("d", D[di]);
    return "#" + p.toString();
  }
  function go(v, id) { const h = hashFor(v, id); if (location.hash === h) render(); else location.hash = h; }
  let raf = 0;
  function setDate(di) {
    di = Math.max(0, Math.min(LAST, di));
    if (di === S.di) return;
    S.di = di;
    try { history.replaceState(null, "", hashFor(S.v, S.id)); } catch (e) { /* sandboxed: keep date in memory */ }
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(true); });
  }

  // ---------- small drawing helpers ----------
  function spark(arr, mark, w, h, max) {
    if (!arr) return "<span></span>";
    const m = max || Math.max(...arr) || 1;
    const y = (v) => (h - 2 - (v / m) * (h - 4)).toFixed(1);
    const d = arr.map((v, i) => (i ? "L" : "M") + ((i * w) / LAST).toFixed(1) + " " + y(v)).join("");
    const dot = mark != null ? `<circle class="mk" cx="${((mark * w) / LAST).toFixed(1)}" cy="${y(arr[mark])}" r="2.3"/>` : "";
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path class="sp" d="${d}"/>${dot}</svg>`;
  }
  const xTicks = () => [0, Math.round(LAST / 3), Math.round((2 * LAST) / 3), LAST]
    .map((i) => `<span style="left:${((i / LAST) * 100).toFixed(2)}%">${md(D[i])}</span>`).join("");

  function chart(s) {
    if (!s.series) return "";
    const pct = s.unit === "%";
    const top = Math.max(...s.series, ...(s.baseS || []));
    const steps = pct ? [10, 20, 30, 40, 50, 60, 80, 100] : [2, 4, 6, 8, 10, 12, 16, 20, 30, 40];
    const yMax = steps.find((x) => x >= top * 1.05) || Math.ceil(top * 1.1) || 1;
    const X = (i) => (i * 600) / LAST, Y = (v) => 160 - (v / yMax) * 152;
    const path = (a) => "M" + a.map((v, i) => X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("L");
    const line = path(s.series);
    const u = pct ? "%" : "";
    const title = pct ? `${esc(s.who)} 内容里「${esc(s.topic)}」的占比` : `「${esc(s.topic)}」占其注意力 12% 以上的研究者人数`;
    const replay = S.di !== LAST ? `<line class="cur-line" x1="${X(S.di).toFixed(1)}" y1="0" x2="${X(S.di).toFixed(1)}" y2="160"/>` : "";
    return `<figure class="chart" style="margin:0"><figcaption><span>${title}，${md(D[0])} 至 ${md(D[LAST])}</span><span class="legend">
      <span><svg width="16" height="4" aria-hidden="true"><line class="ln" x1="0" y1="2" x2="16" y2="2"/></svg>${pct ? "近 7 天占比" : "人数"}</span>
      ${s.baseS ? '<span><svg width="16" height="4" aria-hidden="true"><line class="ln-base" x1="0" y1="2" x2="16" y2="2"/></svg>56 天基线</span>' : ""}
      <span><svg width="8" height="8" aria-hidden="true"><circle class="mk" cx="4" cy="4" r="3.5"/></svg>触发日 ${s.md}</span>
      ${replay ? `<span><svg width="16" height="4" aria-hidden="true"><line class="cur-line" x1="0" y1="2" x2="16" y2="2"/></svg>回放日 ${md(D[S.di])}</span>` : ""}</span></figcaption>
      <div class="chart-grid"><div class="yax"><span>${yMax}${u}</span><span>${yMax / 2}${u}</span><span>0</span></div>
      <div class="plot"><svg viewBox="0 0 600 160" preserveAspectRatio="none" role="img" aria-label="折线图：${title}">
        <line class="grid-line" x1="0" y1="0.5" x2="600" y2="0.5"/><line class="grid-line" x1="0" y1="80" x2="600" y2="80"/><line class="axis-line" x1="0" y1="159.5" x2="600" y2="159.5"/>
        <path class="area" d="${line}L600 160L0 160Z"/>${s.baseS ? `<path class="ln-base" d="${path(s.baseS)}"/>` : ""}<path class="ln" d="${line}"/>
        <line class="mk-line" x1="${X(s.di).toFixed(1)}" y1="0" x2="${X(s.di).toFixed(1)}" y2="160"/>${replay}
      </svg><span class="dot" style="left:${((s.di / LAST) * 100).toFixed(2)}%;top:${Y(s.series[s.di]).toFixed(1)}px"></span></div>
      <div></div><div class="xax">${xTicks()}</div></div></figure>`;
  }
  const backLink = (v, label) => `<a class="back" href="${hashFor(v, null)}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${label}</a>`;

  // ---------- 信号 ----------
  function vSignals() {
    const list = SIG.filter((s) => s.di <= S.di);
    const open = list.filter(isOpen).length;
    const shown = list.filter((s) => S.filter === "all" || (S.filter === "open" ? isOpen(s) : !isOpen(s)));
    const cur = (S.id && list.find((s) => s.id === S.id)) || shown[0] || list[0] || null;
    S.cur = cur ? cur.id : null;
    S.shown = shown.map((s) => s.id);
    const filt = [["all", "全部", list.length], ["open", "待处理", open], ["done", "已判定", list.length - open]]
      .map(([k, l, n]) => `<button type="button" data-act="filter" data-f="${k}" aria-pressed="${S.filter === k}">${l}<span>${n}</span></button>`).join("");
    const rows = shown.map((s) => { const v = verdictOf(s.id); return `<li><a class="row" href="${hashFor("signals", s.id)}" aria-current="${!!cur && s.id === cur.id}">
      <span class="t">${esc(s.who)} → ${esc(s.topic)}</span><span class="chip ${v || "none"}">${VL[v]}</span>
      <span class="m">${s.md} · ${esc(s.type)} · ${esc(s.metric)}</span>${spark(s.series, s.di, 72, 20)}</a></li>`; }).join("");
    const empty = S.filter === "open"
      ? '<div class="empty"><b>待处理的都看完了</b>下次数据更新后，新信号会出现在这里。</div>'
      : list.length ? '<div class="empty"><b>还没有判定过的信号</b>给信号标上真信号或误报，就会出现在这里。</div>'
        : `<div class="empty"><b>${md(D[S.di])} 之前还没有信号</b>往后拖动日期看看。</div>`;
    return `<div class="split" data-open="${!!S.id && !!cur}">
      <section class="pane-list" aria-labelledby="lt">
        <div class="list-head"><div><h1 class="h-list" id="lt">信号</h1><p class="sub">${S.di === LAST ? "按日期倒序" : "回放到 " + md(D[S.di])}，${open} 条待处理</p></div>
        <div class="seg" role="group" aria-label="筛选信号">${filt}</div></div>
        ${shown.length ? `<ul class="rows">${rows}</ul>` : empty}
        <p class="sub" style="padding:14px 20px">J / K 上下切换，1 / 2 / 3 判定。<button type="button" class="link-btn" data-act="copy">复制判定 JSON</button></p>
      </section>
      <section class="pane-detail" aria-label="信号详情">${cur ? signalDetail(cur) : ""}</section></div>`;
  }

  function signalDetail(s) {
    const v = verdictOf(s.id);
    const vb = [["tp", "真信号", 1], ["fp", "误报", 2], ["unsure", "待核实", 3]]
      .map(([k, l, n]) => `<button type="button" class="vbtn" data-act="verdict" data-v="${k}" aria-pressed="${v === k}">${l}<kbd>${n}</kbd></button>`).join("");
    const links = [s.ri !== undefined ? `<a href="${hashFor("people", R[s.ri].id)}">${esc(R[s.ri].name)} 的注意力持仓 ›</a>` : "",
      s.ti !== undefined ? `<a href="${hashFor("topics", T[s.ti].id)}">主题雷达里的「${esc(s.topic)}」 ›</a>` : ""].join("");
    const figs = s.figs.length ? `<dl class="figs">${s.figs.map(([l, x]) => `<div><dt>${l}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>` : "";
    const ev = s.ev.slice(0, 6).map((e) => {
      const who = RI[e.researcher] !== undefined ? R[RI[e.researcher]].name : "";
      const meta = [md(e.date || s.date), KIND[e.kind] || e.kind || "", who && who !== s.who ? who : ""].filter(Boolean).join(" · ");
      const t = String(e.snippet || "").replace(/\s+/g, " ");
      return `<li><div><div class="m">${esc(meta)}</div><div class="x">${esc(t.length > 160 ? t.slice(0, 160) + "…" : t)}</div></div>
        ${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">原文 ↗</a>` : "<span></span>"}</li>`;
    }).join("");
    return `<div class="detail-inner reading">${backLink("signals", "信号")}
      <div style="display:flex;flex-direction:column;gap:8px"><p class="meta">${esc(s.type)} · ${s.date}</p>
      <h2 class="h-detail">${esc(s.title)}</h2><p class="links">${links}</p></div>
      <div class="verdicts"><span class="muted" style="font-size:13px">你的判断</span>${vb}<span class="muted" style="font-size:12px">判断存在这台设备上，可以复制成 JSON 回写 tracker</span></div>
      ${figs}${chart(s)}
      <div style="display:flex;flex-direction:column;gap:16px">
        <div><h3 class="sec-h">为什么报这条</h3><p class="why">${esc(s.why)}</p>
        ${s.rawSame ? "" : `<details class="raw"><summary>tracker 原始说明（平滑后的口径，数字会略有不同）</summary><p>${esc(s.raw)}</p></details>`}</div>
        ${s.next ? `<div class="next"><h3>下一步</h3><p style="margin:0">${esc(s.next)}</p></div>` : ""}
      </div>
      <div><h3 class="sec-h">证据 · ${s.ev.length} 条原文</h3>${ev ? `<ol class="ev">${ev}</ol>` : '<p class="muted">这条信号没有附原文。</p>'}</div>
    </div>`;
  }

  // ---------- 研究者 ----------
  function peopleList() {
    const di = S.di;
    const out = [];
    R.forEach((r, ri) => {
      if (!total(r)) return;
      let top = null, mv = null;
      for (const p of byR[ri]) {
        if (!top || p.rec[di] > top.rec[di]) top = p;
        const d = p.rec[di] - p.base[di];
        if (p.n[di] >= 3 && d >= 50 && (!mv || d > mv.rec[di] - mv.base[di])) mv = p;
      }
      out.push({ r, ri, n: recent7(ri, di), top: top && top.rec[di] > 0 ? top : null, mv });
    });
    return out.sort((a, b) => b.n - a.n || a.r.name.localeCompare(b.r.name));
  }
  function peopleRows(people, sel) {
    const q = S.q.trim().toLowerCase();
    const shown = q ? people.filter((x) => (x.r.name + " " + (x.r.x_handle || "")).toLowerCase().includes(q)) : people;
    if (!shown.length) return '<div class="empty"><b>没有找到</b>换个名字试试。</div>';
    return `<ul class="rows">${shown.map((x) => {
      const meta = x.n ? `近 7 天 ${x.n} 条 · ${x.top ? esc(T[x.top.t].label) + " " + Math.round(x.top.rec[S.di] / 10) + "%" : "未归入主题"}` : "近 7 天没有内容";
      const d = x.mv ? `<span class="delta">+${Math.round((x.mv.rec[S.di] - x.mv.base[S.di]) / 10)}</span>` : "<span></span>";
      return `<li><a class="row" href="${hashFor("people", x.r.id)}" aria-current="${x.ri === sel}"><span class="t">${esc(x.r.name)}</span>${d}<span class="m" style="grid-column:1/-1">${meta}</span></a></li>`;
    }).join("")}</ul>`;
  }
  function vPeople() {
    const people = peopleList();
    const sel = S.id && RI[S.id] !== undefined ? RI[S.id] : people.length ? people[0].ri : null;
    S.cur = sel;
    S.peopleCache = people;
    return `<div class="split" data-open="${!!S.id && sel !== null}">
      <aside class="pane-list narrow" aria-labelledby="pt">
        <div class="list-head"><div><h1 class="h-list" id="pt">研究者</h1><p class="sub">${people.length} 位有内容，按近 7 天内容数排序</p></div></div>
        <label class="field" style="padding-top:12px">按名字筛选<input id="pq" type="search" value="${esc(S.q)}" placeholder="比如 LeCun" autocomplete="off"></label>
        <div id="peopleRows">${peopleRows(people, sel)}</div>
      </aside>
      <section class="pane-detail" aria-label="注意力持仓">${sel !== null ? personDetail(sel) : ""}</section></div>`;
  }
  function personDetail(ri) {
    const r = R[ri], di = S.di, c = r.counts || {};
    const act = (rc, b) => (b < 20 && rc >= 50 ? "新进" : rc < 10 && b >= 50 ? "退出" : rc - b >= 50 ? "加仓" : rc - b <= -50 ? "减仓" : "持平");
    const rows = byR[ri].filter((p) => Math.max(p.rec[di], p.base[di]) >= 50).sort((a, b) => b.rec[di] - a.rec[di] || b.base[di] - a.base[di]);
    const rest = byR[ri].filter((p) => !rows.includes(p));
    const gmax = Math.max(1, ...rows.flatMap((p) => p.rec));
    const pc = (v) => Math.round(v / 10);
    const chip = { 新进: '<span class="chip up">新进</span>', 退出: '<span class="chip out">退出</span>', 加仓: '<span class="act-up">加仓</span>', 减仓: '<span class="act-down">减仓</span>', 持平: '<span class="act-flat">持平</span>' };
    const body = rows.map((p) => {
      const d = pc(p.rec[di]) - pc(p.base[di]);
      return `<tr><th scope="row"><a href="${hashFor("topics", T[p.t].id)}">${esc(T[p.t].label)}</a></th><td class="r b">${pc(p.rec[di])}%</td><td class="r muted">${pc(p.base[di])}%</td>
        <td class="r b ${d >= 5 ? "act-up" : d <= -5 ? "" : "act-flat"}">${sign(d)}</td><td>${chip[act(p.rec[di], p.base[di])]}</td><td>${spark(p.rec, di, 120, 24, gmax)}</td></tr>`;
    }).join("");
    const restR = rest.reduce((a, p) => a + p.rec[di], 0), restB = rest.reduce((a, p) => a + p.base[di], 0);
    const anyRecent = byR[ri].some((p) => p.rec[di] > 0);
    const top3 = rows.slice(0, 3).reduce((a, p) => a + p.rec[di], 0);
    const up = rows.filter((p) => p.rec[di] - p.base[di] >= 50).sort((a, b) => (b.rec[di] - b.base[di]) - (a.rec[di] - a.base[di]))[0];
    const down = rows.filter((p) => p.base[di] - p.rec[di] >= 50).sort((a, b) => (b.base[di] - b.rec[di]) - (a.base[di] - a.rec[di]))[0];
    const summary = !anyRecent ? "近 7 天没有新内容，表里的「近 7 天」都是 0，基线列反映之前的关注。"
      : `近 7 天前三个主题占其注意力的 ${pc(top3)}%。` + (up ? `加得最多的是 ${esc(T[up.t].label)}，从基线 ${pc(up.base[di])}% 到 ${pc(up.rec[di])}%` : "没有明显加仓的主题")
        + (down ? `；${esc(T[down.t].label)} 从 ${pc(down.base[di])}% 减到 ${pc(down.rec[di])}%。` : "。");
    const xN = (c.reply || 0) + (c.retweet || 0) + (c.tweet || 0) + (c.quote || 0);
    const sigs = SIG.filter((s) => s.ri === ri && s.di <= di);
    const sigList = sigs.length ? `<ul class="plain">${sigs.map((s) => `<li style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px"><span><span class="m muted" style="font-size:12px">${s.md} · ${esc(s.type)} · ${VL[verdictOf(s.id)]}</span><br>${esc(s.topic)}：${esc(s.metric)}</span><a href="${hashFor("signals", s.id)}" style="font-size:13px">去判定 ›</a></li>`).join("")}</ul>` : '<p class="muted" style="margin:0">这段时间没有关于这位研究者的信号。</p>';
    return `<div class="detail-inner">${backLink("people", "研究者")}
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:16px">
        <div><h2 class="h-person">${esc(r.name)}</h2><p class="meta" style="margin-top:4px;color:var(--ink-2)">${esc([r.grp, r.area].filter(Boolean).join(" · "))}${r.x_handle ? ` · <a href="https://x.com/${esc(r.x_handle)}" target="_blank" rel="noopener">X @${esc(r.x_handle)}</a>` : ""}${r.arxiv_name ? " · arXiv 作者名 " + esc(r.arxiv_name) : ""}</p></div>
        <div class="stepper"><button class="icon-btn" data-act="step" data-d="-1" aria-label="前一个快照" ${di === 0 ? "disabled" : ""}><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <div class="lbl"><b>截至 ${D[di]}</b><span>${di === LAST ? "最新快照" : "回放中"}</span></div>
          <button class="icon-btn" data-act="step" data-d="1" aria-label="后一个快照" ${di === LAST ? "disabled" : ""}><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      </div>
      <dl class="figs small"><div><dt>全部内容</dt><dd>${total(r)} 条</dd></div><div><dt>X（回复 ${c.reply || 0} · 转发 ${c.retweet || 0} · 原创 ${c.tweet || 0}）</dt><dd>${xN} 条</dd></div>
        <div><dt>arXiv 论文</dt><dd>${c.paper || 0} 篇</dd></div><div><dt>近 7 天</dt><dd>${recent7(ri, di)} 条</dd></div></dl>
      <div><h3 style="font-size:16px;font-weight:600">注意力持仓</h3><p class="why" style="margin-top:4px">${summary}</p></div>
      ${rows.length ? `<div class="scroll-x"><table class="tbl" style="min-width:640px"><thead><tr><th scope="col" style="width:34%">主题</th><th scope="col" class="r" style="width:11%">近 7 天</th><th scope="col" class="r" style="width:11%">56 天基线</th><th scope="col" class="r" style="width:10%">变化（点）</th><th scope="col" style="width:12%">动作</th><th scope="col" style="width:22%">${md(D[0])} 至 ${md(D[LAST])}</th></tr></thead>
        <tbody>${body}</tbody><tfoot><tr><th scope="row">其余 ${rest.length} 个主题合计</th><td class="r">${pc(restR)}%</td><td class="r">${pc(restB)}%</td><td class="r">${sign(pc(restR) - pc(restB))}</td><td><br></td><td><br></td></tr></tfoot></table></div>
      <p class="note">占比是近 7 天该主题的内容权重除以全部内容权重。动作：基线低于 2% 且现在不低于 5% 记「新进」；现在低于 1% 且基线不低于 5% 记「退出」；其余变化达到 5 个点记「加仓」或「减仓」。橙点是 ${md(D[di])}。</p>`
        : '<p class="muted">这位研究者在这一天还没有主题数据。</p>'}
      <div class="two"><div><h3 class="sec-h">这段时间的信号</h3>${sigList}</div><div><h3 class="sec-h">近 7 天原文</h3>${recentItems(r.id, di)}</div></div>
    </div>`;
  }
  function recentItems(rid, di) {
    if (itemsState !== "ready") {
      if (itemsState === "error") return '<p class="muted" style="margin:0">原文没有载入。<button type="button" class="link-btn" data-act="retry">重试</button></p>';
      loadItems();
      return '<p class="muted" style="margin:0">正在载入原文…</p>';
    }
    const end = D[di], start = new Date(Date.parse(end) - 6 * 864e5).toISOString().slice(0, 10);
    const list = (ITEMS[rid] || []).filter((it) => it.t.slice(0, 10) <= end && it.t.slice(0, 10) >= start).slice(0, 5);
    if (!list.length) return '<p class="muted" style="margin:0">近 7 天没有新内容。</p>';
    return `<ol class="ev">${list.map((it) => {
      const tp = (it.topics || []).slice().sort((a, b) => b[1] - a[1])[0];
      const meta = [md(it.t.slice(0, 10)), KIND[it.kind] || it.kind, tp && TI[tp[0]] !== undefined ? T[TI[tp[0]]].label : ""].filter(Boolean).join(" · ");
      const t = String(it.text || "").replace(/\s+/g, " ");
      return `<li><div><div class="m">${esc(meta)}</div><div class="x">${esc(t.length > 150 ? t.slice(0, 150) + "…" : t)}</div></div>${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">原文 ↗</a>` : "<span></span>"}</li>`;
    }).join("")}</ol>`;
  }

  // ---------- 主题 ----------
  function growth(ti, di) {
    const h = holders[ti];
    const a = h.slice(Math.max(0, di - 6), di + 1), b = h.slice(Math.max(0, di - 27), Math.max(0, di - 6));
    if (!b.length) return null;
    const ma = mean(a), mb = mean(b);
    if (!mb) return ma ? Infinity : 0;
    return ma / mb - 1;
  }
  function trend(ti, di) {
    const g = growth(ti, di), n = holders[ti][di];
    if (g === null) return { g, lab: '<span class="act-flat">—</span>', pct: "—", cls: "act-flat" };
    if (g === Infinity) return { g, lab: '<span class="chip hot">新出现</span>', pct: "新", cls: "act-up" };
    const v = Math.round(g * 100);
    const lab = !n && !v ? '<span class="act-flat">—</span>' : g >= 1 ? '<span class="chip hot">爆发</span>' : g >= 0.25 ? '<span class="chip up">上升</span>'
      : g <= -0.25 ? '<span class="chip cool">降温</span>' : '<span class="act-flat">平稳</span>';
    return { g, lab, pct: !n && !v ? "—" : sign(v) + "%", cls: v >= 25 ? "act-up" : v <= -25 ? "b" : "act-flat" };
  }
  function vTopics() {
    const di = S.di;
    const rows = T.map((t, ti) => ({ t, ti, n: holders[ti][di], tr: trend(ti, di) }))
      .sort((a, b) => (b.tr.g ?? 0) - (a.tr.g ?? 0) || b.n - a.n);
    const sel = S.id && TI[S.id] !== undefined ? TI[S.id] : rows[0].ti;
    const smax = Math.max(1, ...holders.flat());
    const top = (ti) => byT[ti].filter((p) => p.p[di] >= HOLD).sort((a, b) => b.p[di] - a.p[di]).slice(0, 3).map((p) => R[p.r].name).join("、") || "暂无";
    const body = rows.map(({ t, ti, n, tr }) => `<tr class="click" data-href="${hashFor("topics", t.id)}" aria-selected="${ti === sel}">
      <th scope="row"><a href="${hashFor("topics", t.id)}">${esc(t.label)}</a></th><td>${tr.lab}</td><td class="r b">${n}</td><td class="r ${tr.cls}">${tr.pct}</td>
      <td>${spark(holders[ti], di, 140, 24, smax)}</td><td class="ppl">${esc(top(ti))}</td></tr>`).join("");
    const ups = rows.filter((x) => x.tr.g !== null && x.tr.g >= 0.25 && x.n);
    const downs = rows.filter((x) => x.tr.g !== null && x.tr.g <= -0.25).reverse();
    const lead = (ups.length ? `上升最快的是 ${ups.slice(0, 2).map((x) => esc(x.t.label) + "（" + x.tr.pct + "）").join("、")}` : "这段时间没有明显上升的主题")
      + (downs.length ? `；降温最快的是 ${esc(downs[0].t.label)}（${downs[0].tr.pct}）。` : "。");
    return `<div class="page"><section class="page-main" aria-labelledby="rt">
      <div class="page-head"><div><h1 class="h-page" id="rt">主题雷达</h1><p class="sub" style="font-size:14px;color:var(--ink-2)">${T.length} 个主题，按关注人数的变化排序。关注 = 该主题占某位研究者注意力 12% 以上。</p></div>
      <span class="muted" style="font-size:13px">${S.di === LAST ? "截至" : "回放到"} ${md(D[di])} · 近 7 个快照对比之前 21 个</span></div>
      <p class="lead">${lead}</p>
      <div class="scroll-x"><table class="tbl" style="min-width:720px"><thead><tr><th scope="col" style="width:28%">主题</th><th scope="col" style="width:10%">趋势</th><th scope="col" class="r" style="width:9%">关注人数</th><th scope="col" class="r" style="width:9%">变化</th><th scope="col" style="width:17%">${md(D[0])} 至 ${md(D[LAST])}</th><th scope="col" style="width:27%">关注最多的人</th></tr></thead><tbody>${body}</tbody></table></div>
      <p class="note" style="margin-top:12px">标签：+100% 以上爆发，+25% 以上上升，−25% 以下降温，其余平稳。关注人数少于 3 的主题，百分比波动大，只作参考。</p>
      </section><aside class="page-aside" aria-labelledby="st">${topicAside(sel, di)}</aside></div>`;
  }
  function topicAside(ti, di) {
    const t = T[ti], tr = trend(ti, di);
    const hold = byT[ti].filter((p) => p.p[di] >= HOLD).sort((a, b) => b.p[di] - a.p[di]);
    const near = byT[ti].filter((p) => p.p[di] >= 600 && p.p[di] < HOLD).sort((a, b) => b.p[di] - a.p[di]);
    const li = hold.map((p) => {
      const rc = Math.round(p.rec[di] / 10), b = Math.round(p.base[di] / 10), pv = Math.round(p.p[di] / 100), up = rc - b >= 5;
      const note = !p.n[di] && !p.rec[di] ? "近 7 天没有新内容" : up ? `近 7 天 ${rc}%，基线 ${b}%，加仓` : b - rc >= 5 ? `近 7 天 ${rc}%，低于基线 ${b}%` : `近 7 天 ${rc}%，基线 ${b}%`;
      return `<li><div class="top"><a href="${hashFor("people", R[p.r].id)}" style="color:var(--ink);font-weight:500">${esc(R[p.r].name)}</a><span class="b num">${pv}%</span></div>
        <div class="bar" aria-hidden="true"><i class="${up ? "up" : ""}" style="width:${Math.min(100, pv)}%"></i></div><div class="n ${up ? "up" : ""}">${note}</div></li>`;
    }).join("");
    const sigs = SIG.filter((s) => s.ti === ti && s.di <= di);
    return `<div><p class="meta" style="font-size:12px">已选主题</p><h2 id="st" style="font-size:18px;font-weight:600;margin-top:2px">${esc(t.label)}</h2>
      <p class="sub" style="color:var(--ink-2)">${holders[ti][di]} 人关注 · 变化 ${tr.pct}</p></div>
      <div><h3 class="sec-h">谁在持有（占其注意力）</h3>${li ? `<ul class="holders">${li}</ul>` : '<p class="muted" style="margin:0">这一天没有人在这个主题上超过 12%。</p>'}
      ${near.length ? `<p class="note" style="margin-top:10px">接近门槛：${near.slice(0, 4).map((p) => esc(R[p.r].name) + " " + Math.round(p.p[di] / 100) + "%").join("、")}</p>` : ""}</div>
      <div><h3 class="sec-h">相关信号</h3>${sigs.length ? `<ul class="plain">${sigs.map((s) => `<li><a href="${hashFor("signals", s.id)}">${s.md} · ${esc(s.who)} ${esc(s.type)} ›</a></li>`).join("")}</ul>` : '<p class="muted" style="margin:0">还没有和这个主题有关的信号。</p>'}</div>`;
  }

  // ---------- 图谱 ----------
  const RING = ["reasoning_rl", "post_training", "safety_alignment", "interpretability", "theory_learning", "ai_for_science", "world_models",
    "robotics_embodied", "multimodal_vision", "generative_media", "open_models", "frontier_models", "compute_industry", "pretraining_scaling",
    "architectures", "efficiency_systems", "long_context_memory", "evals_benchmarks", "coding", "agents"];
  const SHORT = { reasoning_rl: "Reasoning & RL", post_training: "Post-training", safety_alignment: "Safety", interpretability: "Interpretability",
    theory_learning: "Theory", ai_for_science: "AI for science", world_models: "World models", robotics_embodied: "Robotics", multimodal_vision: "Multimodal",
    generative_media: "Image / video", open_models: "Open-weight", frontier_models: "Frontier releases", compute_industry: "Compute",
    pretraining_scaling: "Pretraining", architectures: "New arch", efficiency_systems: "Efficiency", long_context_memory: "Long context",
    evals_benchmarks: "Evals", coding: "AI for code", agents: "Agents" };
  const ring = RING.filter((id) => TI[id] !== undefined).map((id) => TI[id]).concat(T.map((_, i) => i).filter((i) => !RING.includes(T[i].id)));
  const CX = 400, CY = 330, RT = 262, RB = 236;
  const ANG = {};
  ring.forEach((ti, k) => { ANG[ti] = -Math.PI / 2 + (k * 2 * Math.PI) / ring.length; });
  const mapSel = () => (S.id && RI[S.id] !== undefined ? RI[S.id] : RI.ylecun !== undefined ? RI.ylecun : 0);

  function mapSvg() {
    const di = S.di, sel = mapSel();
    const nodes = [];
    R.forEach((r, ri) => {
      const ps = byR[ri].filter((p) => p.p[di] > 0);
      const sum = ps.reduce((a, p) => a + p.p[di], 0);
      if (!sum || !total(r)) return;
      let x = CX, y = CY;
      for (const p of ps) { x += (p.p[di] / sum) * RB * Math.cos(ANG[p.t]); y += (p.p[di] / sum) * RB * Math.sin(ANG[p.t]); }
      nodes.push({ ri, x, y, rad: Math.min(11, 3 + Math.sqrt(total(r)) / 3), ps, n: total(r) });
    });
    nodes.sort((a, b) => b.n - a.n);
    let edges = "", selEdges = "";
    for (const nd of nodes) for (const p of nd.ps) {
      if (p.p[di] < HOLD) continue;
      const tx = CX + RT * Math.cos(ANG[p.t]), ty = CY + RT * Math.sin(ANG[p.t]), w = (0.6 + (p.p[di] / 10000) * 2.4).toFixed(2);
      const l = `<line x1="${nd.x.toFixed(1)}" y1="${nd.y.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke-width="${w}"`;
      if (nd.ri === sel) selEdges += `${l} class="edge-sel"/>`; else edges += `${l} class="edge" stroke-opacity="${(0.25 + (p.p[di] / 10000) * 0.5).toFixed(2)}"/>`;
    }
    const placed = [];
    let labels = "";
    for (const nd of [...nodes].sort((a, b) => (b.ri === sel) - (a.ri === sel) || b.n - a.n)) {
      const name = R[nd.ri].name, w = name.length * 6.3 + 4, right = nd.x > CX + 120;
      const x = right ? nd.x - nd.rad - 4 : nd.x + nd.rad + 4, bx = right ? x - w : x;
      const box = [bx, nd.y - 8, bx + w, nd.y + 6];
      if (placed.some((q) => !(box[2] < q[0] || box[0] > q[2] || box[3] < q[1] || box[1] > q[3]))) continue;
      placed.push(box);
      labels += `<text class="rlabel${nd.ri === sel ? " sel" : ""}" x="${x.toFixed(1)}" y="${(nd.y + 4).toFixed(1)}" text-anchor="${right ? "end" : "start"}">${esc(name)}</text>`;
    }
    const circles = nodes.sort((a, b) => (a.ri === sel) - (b.ri === sel)).map((nd) => `<g class="node" data-rid="${esc(R[nd.ri].id)}" tabindex="0" role="button" aria-label="${esc(R[nd.ri].name)}，${nd.n} 条内容">
      <circle class="${nd.ri === sel ? "node-sel" : "node-c"}" cx="${nd.x.toFixed(1)}" cy="${nd.y.toFixed(1)}" r="${nd.rad.toFixed(1)}"><title>${esc(R[nd.ri].name)}，${nd.n} 条内容</title></circle></g>`).join("");
    const topics = ring.map((ti) => {
      const a = ANG[ti], tx = CX + RT * Math.cos(a), ty = CY + RT * Math.sin(a), c = Math.cos(a), sn = Math.sin(a);
      const lx = CX + (RT + 14) * c, ly = CY + (RT + 14) * sn + 4 + (sn > 0.9 ? 8 : sn < -0.9 ? -2 : 0);
      return `<rect class="tnode" x="${(tx - 4).toFixed(1)}" y="${(ty - 4).toFixed(1)}" width="8" height="8" rx="1.5"/><text class="tlabel" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${Math.abs(c) < 0.2 ? "middle" : c > 0 ? "start" : "end"}"><a href="${hashFor("topics", T[ti].id)}">${esc(SHORT[T[ti].id] || T[ti].label)}</a></text>`;
    }).join("");
    return `<svg viewBox="0 0 800 660" role="img" aria-label="研究者注意力图谱：圆环上是 ${T.length} 个主题，每个点是一位研究者，位置是其注意力的重心">
      <circle class="ring" cx="${CX}" cy="${CY}" r="${RT}"/><circle class="ring-in" cx="${CX}" cy="${CY}" r="${RT / 2}"/>
      <g>${edges}</g><g>${selEdges}</g><g>${topics}</g><g>${circles}</g><g>${labels}</g></svg>`;
  }
  function mapAside() {
    const ri = mapSel(), r = R[ri], di = S.di;
    const ps = byR[ri].filter((p) => p.p[di] > 0).sort((a, b) => b.p[di] - a.p[di]).slice(0, 4);
    return `<div><h2 class="sec-h">怎么读</h2><p class="why" style="font-size:14px">圆环上是 ${T.length} 个主题，相近的主题挨在一起。每个点是一位研究者，位置是其注意力的重心：越靠近某个主题，注意力越集中在那里；靠近中心，说明关注分散。点越大，内容越多。点一下换人。</p></div>
      <div><p class="meta" style="font-size:12px">已选研究者</p><h2 style="font-size:18px;font-weight:600;margin-top:2px">${esc(r.name)}</h2>
      <p class="sub" style="color:var(--ink-2);margin-bottom:8px">${total(r)} 条内容 · ${md(D[di])} 注意力最多的主题</p>
      ${ps.length ? `<ul class="plain toplist">${ps.map((p) => `<li><span>${esc(T[p.t].label)}</span><span class="b num">${Math.round(p.p[di] / 100)}%</span></li>`).join("")}</ul>` : '<p class="muted">这一天没有数据。</p>'}
      <p style="margin:12px 0 0"><a href="${hashFor("people", r.id)}">打开注意力持仓 ›</a></p></div>
      <p class="callout">图谱用来看结构、找相邻的人，不用来判定信号。判定都在信号页完成。</p>`;
  }
  function vMap() {
    const ticks = SIG.map((s) => `<i style="left:${((s.di / LAST) * 100).toFixed(2)}%" title="${s.md} ${esc(s.who)}"></i>`).join("");
    return `<div class="page"><section class="page-main" aria-labelledby="mt">
      <div class="page-head"><h1 class="h-page" id="mt">图谱</h1><p class="sub" id="mapSub">${md(D[S.di])} · 线 = 占其注意力 12% 以上的主题</p></div>
      <div class="map-wrap" id="mapSvg">${mapSvg()}</div>
      <div class="timeline"><button type="button" class="icon-btn" data-act="play" id="playBtn" aria-label="${S.playing ? "暂停回放" : "从头回放"}">${playIcon()}</button>
        <div class="track"><label class="sr" for="day">回放日期</label><input id="day" type="range" min="0" max="${LAST}" value="${S.di}" aria-valuetext="${D[S.di]}">
        <div class="ticks" aria-hidden="true">${ticks}</div><div class="tl-x"><span>${md(D[0])}</span><span>橙色刻度 = 当天有信号</span><span>${md(D[LAST])}</span></div></div></div>
      </section><aside class="page-aside" id="mapAside">${mapAside()}</aside></div>`;
  }
  const playIcon = () => S.playing ? '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor"/></svg>'
    : '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.8v8.4L10 6z" fill="currentColor"/></svg>';
  function togglePlay() {
    if (S.playing) { clearInterval(S.playing); S.playing = null; }
    else {
      if (S.di === LAST) setDate(0);
      S.playing = setInterval(() => { if (S.di >= LAST) togglePlay(); else setDate(S.di + 1); }, 280);
    }
    const b = $("#playBtn");
    if (b) { b.innerHTML = playIcon(); b.setAttribute("aria-label", S.playing ? "暂停回放" : "从头回放"); }
  }

  // ---------- render ----------
  function renderChrome() {
    for (const a of document.querySelectorAll(".tabs a")) {
      a.href = hashFor(a.dataset.tab, null);
      if (a.dataset.tab === S.v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    }
    $("#openCount").textContent = String(SIG.filter((s) => s.di <= S.di && isOpen(s)).length);
    $("#dateLabel").innerHTML = S.di === LAST ? `截至 ${md(D[S.di])}` : `<button type="button" class="link-btn replay" data-act="latest" title="回到最新快照">回放 ${md(D[S.di])}</button>`;
    $("#prevDay").disabled = S.di === 0;
    $("#nextDay").disabled = S.di === LAST;
    $("#stats").textContent = `${R.length} 位研究者 · ${ITEMS_TOTAL.toLocaleString("en")} 条内容`;
  }
  function render(soft) {
    if (S.playing && S.v !== "map") togglePlay();
    renderChrome();
    if (soft && S.v === "map" && $("#mapSvg")) {
      $("#mapSvg").innerHTML = mapSvg();
      $("#mapAside").innerHTML = mapAside();
      $("#mapSub").textContent = `${md(D[S.di])} · 线 = 占其注意力 12% 以上的主题`;
      const day = $("#day");
      if (+day.value !== S.di) day.value = S.di;
      day.setAttribute("aria-valuetext", D[S.di]);
      return;
    }
    const keep = soft ? { v: view.scrollTop, l: $(".pane-list") ? $(".pane-list").scrollTop : 0, d: $(".pane-detail") ? $(".pane-detail").scrollTop : 0 } : null;
    const hadFocus = document.activeElement && document.activeElement.id === "pq";
    view.innerHTML = S.v === "signals" ? vSignals() : S.v === "people" ? vPeople() : S.v === "topics" ? vTopics() : vMap();
    if (keep) {
      view.scrollTop = keep.v;
      if ($(".pane-list")) $(".pane-list").scrollTop = keep.l;
      if ($(".pane-detail")) $(".pane-detail").scrollTop = keep.d;
    } else view.scrollTop = 0;
    if (hadFocus) { const q = $("#pq"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }

  // ---------- events ----------
  window.addEventListener("hashchange", () => { readHash(); render(); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b) {
      const act = b.dataset.act;
      if (act === "filter") { S.filter = b.dataset.f; render(true); }
      else if (act === "verdict" && S.cur) { setVerdict(S.cur, b.dataset.v); render(true); }
      else if (act === "copy") copyJudgements(b);
      else if (act === "latest") setDate(LAST);
      else if (act === "step") setDate(S.di + Number(b.dataset.d));
      else if (act === "play") togglePlay();
      else if (act === "retry") { itemsState = "idle"; loadItems(); render(true); }
      return;
    }
    const node = e.target.closest(".node[data-rid]");
    if (node) { go("map", node.dataset.rid); return; }
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.hash = tr.dataset.href;
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "day") setDate(Number(e.target.value));
    else if (e.target.id === "pq") { S.q = e.target.value; const box = $("#peopleRows"); if (box) box.innerHTML = peopleRows(S.peopleCache || peopleList(), S.cur); }
    else if (e.target.id === "q") renderResults();
  });
  $("#prevDay").addEventListener("click", () => setDate(S.di - 1));
  $("#nextDay").addEventListener("click", () => setDate(S.di + 1));
  $("#themeBtn").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("atlas-theme", t); } catch (e) { /* ignore */ }
  });

  async function copyJudgements(btn) {
    const out = SIG.filter((s) => JUDGE[s.id]).map((s) => ({ signal_id: s.id, as_of: s.date, type: s.kind,
      researcher: s.ri !== undefined ? R[s.ri].id : null, topic: s.ti !== undefined ? T[s.ti].id : null, verdict: JUDGE[s.id].v, judged_at: JUDGE[s.id].at }));
    const text = JSON.stringify(out, null, 2);
    try { await navigator.clipboard.writeText(text); btn.textContent = `已复制 ${out.length} 条`; }
    catch (e) {
      btn.textContent = "浏览器不让直接复制，请手动复制下面的文本";
      const ta = document.createElement("textarea");
      ta.value = text; ta.rows = 6; ta.readOnly = true; ta.style.cssText = "display:block;width:100%;margin-top:8px;font:12px/1.5 ui-monospace,monospace";
      btn.after(ta); ta.select();
    }
  }

  // keyboard: J/K move, 1/2/3 judge, [ ] step the date, ⌘K or / search
  const sw = $("#switcher"), qi = $("#q"), res = $("#results");
  let swSel = 0, swItems = [];
  function openSwitcher() { sw.hidden = false; qi.value = ""; renderResults(); qi.focus(); }
  function closeSwitcher() { sw.hidden = true; }
  function renderResults() {
    const q = qi.value.trim().toLowerCase();
    const all = [
      ...R.filter((r) => total(r)).map((r) => ({ label: r.name, kind: "研究者", h: hashFor("people", r.id), k: (r.name + " " + (r.x_handle || "")).toLowerCase() })),
      ...T.map((t) => ({ label: t.label, kind: "主题", h: hashFor("topics", t.id), k: t.label.toLowerCase() })),
      ...SIG.map((s) => ({ label: s.title, kind: "信号 · " + s.md, h: hashFor("signals", s.id), k: (s.title + " " + s.who + " " + s.topic).toLowerCase() })),
    ];
    swItems = (q ? all.filter((x) => x.k.includes(q)) : all.filter((x) => x.kind !== "主题")).slice(0, 12);
    swSel = 0;
    res.innerHTML = swItems.length ? swItems.map((x, i) => `<li><a href="${x.h}" aria-selected="${i === swSel}"><span>${esc(x.label)}</span><span class="k">${esc(x.kind)}</span></a></li>`).join("")
      : '<li class="empty" style="padding:16px">没有匹配的结果</li>';
  }
  $("#searchBtn").addEventListener("click", openSwitcher);
  sw.addEventListener("click", (e) => { if (e.target === sw || e.target.closest("a")) closeSwitcher(); });
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (sw.hidden) openSwitcher(); else closeSwitcher(); return; }
    if (!sw.hidden) {
      if (e.key === "Escape") closeSwitcher();
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        swSel = Math.max(0, Math.min(swItems.length - 1, swSel + (e.key === "ArrowDown" ? 1 : -1)));
        res.querySelectorAll("a").forEach((a, i) => a.setAttribute("aria-selected", String(i === swSel)));
      } else if (e.key === "Enter" && swItems[swSel]) { e.preventDefault(); location.hash = swItems[swSel].h; closeSwitcher(); }
      return;
    }
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "/") { e.preventDefault(); openSwitcher(); }
    else if (e.key === "[") setDate(S.di - 1);
    else if (e.key === "]") setDate(S.di + 1);
    else if (e.target.closest && e.target.closest(".node") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go("map", e.target.closest(".node").dataset.rid); }
    else if (S.v === "signals") {
      const ids = S.shown || [];
      if ((e.key === "j" || e.key === "k") && ids.length) {
        const i = ids.indexOf(S.cur);
        const next = ids[Math.max(0, Math.min(ids.length - 1, (i < 0 ? -1 : i) + (e.key === "j" ? 1 : -1)))];
        if (next) go("signals", next);
      } else if (["1", "2", "3"].includes(e.key) && S.cur) { setVerdict(S.cur, ["tp", "fp", "unsure"][Number(e.key) - 1]); render(true); }
      else if (e.key === "Escape" && S.id) go("signals", null);
    }
  });

  // ---------- boot ----------
  readHash();
  render();
  const ready = performance.now() - t0;
  window.__atlas = { S, ready, signals: SIG.length, items: () => itemsState };
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(loadItems, { timeout: 4000 });
})();
