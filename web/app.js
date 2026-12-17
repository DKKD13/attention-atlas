/* Atlas v0.4: a research terminal over the tracker's attention snapshots, styled like a finance research plugin.
   Hierarchy: 主题族 → 主题 → 关注对象 → 信号 → 内容 (evidence), with researchers as holders, never as map nodes.
   Loads up front: data/core.js (window.ATLAS_CORE) and data/notes.js (window.ATLAS_NOTES, the reading notes).
   Loads lazily: data/items.js (every post and paper) and data/map.js (frozen semantic positions). No dependencies. */
(() => {
  "use strict";
  const view = document.getElementById("view");
  const C = window.ATLAS_CORE, NT = window.ATLAS_NOTES;
  if (!C || !NT) {
    view.innerHTML = '<p class="empty"><b>数据没有载入</b>缺少 data/core.js 或 data/notes.js，先运行 scripts/export_atlas.py 和 scripts/build_map.py。</p>';
    return;
  }
  const t0 = performance.now();
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const md = (d) => String(d).slice(5, 10);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const mean = (a) => (a.length ? sum(a) / a.length : 0);
  const sgn = (v, digits = 0) => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v).toFixed(digits);
  const DAY = 864e5;
  const addDays = (d, n) => new Date(Date.parse(d.slice(0, 10)) + n * DAY).toISOString().slice(0, 10);
  const fmt = (n) => n.toLocaleString("en-US");

  // ---------- data ----------
  const D = C.dates, N = D.length, LAST = N - 1;
  const R = C.researchers, T = C.topics;
  const RI = Object.fromEntries(R.map((r, i) => [r.id, i]));
  const TI = Object.fromEntries(T.map((t, i) => [t.id, i]));
  const FAM = NT.families, TF = NT.topic_family, TZ = NT.topic_zh, TS = NT.topic_short;
  const famDot = (fi) => `<i class="fam" style="background:var(--f${fi})"></i>`;
  const total = (r) => sum(Object.values(r.counts || {}));
  const ITEMS_TOTAL = sum(R.map(total));
  const P = C.att.map(([r, t, p, rec, base, n]) => ({ r, t, p, rec, base, n }));
  const byR = R.map(() => []), byT = T.map(() => []);
  for (const x of P) { byR[x.r].push(x); byT[x.t].push(x); }
  const HOLD = 1200; // a researcher holds a topic when it is at least 12% of their attention
  const holders = T.map((_, ti) => D.map((_, di) => byT[ti].filter((x) => x.p[di] >= HOLD).length));
  const totP = D.map((_, di) => sum(P.map((x) => x.p[di])) || 1);
  const tShare = T.map((_, ti) => D.map((_, di) => sum(byT[ti].map((x) => x.p[di])) / totP[di]));
  const fShare = FAM.map((_, fi) => D.map((_, di) => sum(T.map((_, ti) => (TF[ti] === fi ? tShare[ti][di] : 0)))));
  const recent7 = (ri, di = LAST) => ((C.recent7 || {})[R[ri].id] || [])[di] || 0;
  const pairOf = (ri, ti) => byR[ri].find((x) => x.t === ti);
  const famTopics = FAM.map((_, fi) => T.map((_, ti) => ti).filter((ti) => TF[ti] === fi));
  const dateIdx = (d) => { const i = D.indexOf(d); if (i >= 0) return i; const j = D.findIndex((x) => x > d); return j < 0 ? LAST : Math.max(0, j - 1); };
  const actOf = (rc, b) => (b < 20 && rc >= 50 ? "新进" : rc < 10 && b >= 50 ? "退出" : rc - b >= 50 ? "加仓" : rc - b <= -50 ? "减仓" : "持平");

  const TYPE = { focus_shift: "注意力转向", topic_convergence: "主题汇聚", new_direction_paper: "新方向论文" };
  const KIND = { reply: "回复", quote: "引用", tweet: "原创", retweet: "转发", paper: "论文" };
  const STANCE = { support: ["支持", "↑"], doubt: ["质疑", "?"], neutral: ["中性", "·"], mixed: ["混合", "±"] };
  const VIEW = { tp: "真信号", fp: "大概率误报", unsure: "待核" };
  const stanceHtml = (s) => { const x = STANCE[s] || STANCE.neutral; return `<span class="stance"><i aria-hidden="true">${x[1]}</i>立场：${x[0]}</span>`; };

  const SIG = C.signals.map((s) => {
    const n = NT.signals[s.signal_id] || {};
    const ri = s.researcher_id != null ? RI[s.researcher_id] : undefined;
    const ti = TI[s.topic];
    const di = dateIdx(s.as_of);
    const whoIds = (n.who || []).filter((id) => RI[id] !== undefined);
    const o = {
      id: s.signal_id, date: s.as_of, md: md(s.as_of), di, kind: s.type, type: TYPE[s.type] || s.type, ri, ti,
      title: s.title, raw: s.why || "", next: s.next_action || "", evRaw: s.evidence || [], score: s.score,
      object: n.object || s.title, short: n.short || (ti !== undefined ? TS[ti] : s.topic), stance: n.stance || "neutral",
      reading: n.reading || "", view: n.view || "unsure", viewNote: n.view_note || "", hl: n.hl || [],
      gates: n.gates || [], ev: n.ev || [], con: n.con || [], whoIds,
      who: ri !== undefined ? R[ri].name : `${whoIds.length || "多"} 位研究者`, figs: [],
    };
    o.pass = o.gates.filter((g) => g[2] === true).length;
    o.nodata = o.gates.filter((g) => g[2] === null).length;
    const pr = ri !== undefined && ti !== undefined ? pairOf(ri, ti) : null;
    if (pr) {
      const r = Math.round(pr.rec[di] / 10), b = Math.round(pr.base[di] / 10);
      o.figs = s.type === "new_direction_paper"
        ? [["近 7 天占比", r + "%"], ["56 天基线", b + "%"], ["证据", "一篇论文"], ["作者", /第一|通讯/.test(o.raw) ? "一作或通讯" : "作者"]]
        : [["近 7 天占比", r + "%"], ["56 天基线", b + "%"], ["提升", b ? (r / b).toFixed(1) + " 倍" : "新出现"], ["近 7 天相关内容", pr.n[di] + " 条"]];
    } else if (s.type === "topic_convergence") {
      const num = (re) => { const m = o.raw.match(re); return m ? m[1] : null; };
      const k = num(/(\d+)\s*位研究者/), inst = num(/(\d+)\s*个不同机构/), base = num(/平均\s*([\d.]+)\s*位/), pv = num(/p\s*=\s*([\d.eE+-]+)/);
      o.figs = [["本周投入", (k || "—") + " 人"], ["平时", (base || "—") + " 人/周"], ["机构", (inst || "—") + " 个"], ["显著性", pv ? "p = " + (+pv).toFixed(3) : "—"]];
    }
    return o;
  }).sort((a, b) => b.date.localeCompare(a.date) || b.score - a.score);
  const SIGI = Object.fromEntries(SIG.map((s) => [s.id, s]));
  const sigOfTopic = (ti) => SIG.filter((s) => s.ti === ti);

  // verdicts and watchlist stay in this browser (same verdict key and shape as v0.2 / v0.3)
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep in memory */ } };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const JKEY = "atlas-judgements-v1", WKEY = "atlas-watch-v1";
  const JUDGE = load(JKEY, {});
  const WATCH = Object.assign({ t: [], r: [] }, load(WKEY, {}));
  const verdictOf = (id) => (JUDGE[id] && JUDGE[id].v) || "";
  const VL = { tp: "真信号", fp: "误报", unsure: "待核实", "": "待判定" };
  const isOpen = (s) => { const v = verdictOf(s.id); return !v || v === "unsure"; };
  function setVerdict(id, v) {
    if (verdictOf(id) === v) delete JUDGE[id]; else JUDGE[id] = { v, at: new Date().toISOString() };
    store(JKEY, JUDGE);
  }
  const watching = (k, id) => WATCH[k].includes(id);
  function toggleWatch(k, id) {
    WATCH[k] = watching(k, id) ? WATCH[k].filter((x) => x !== id) : [...WATCH[k], id];
    store(WKEY, WATCH);
  }
  const vChip = (id) => { const v = verdictOf(id); return `<span class="chip v-${v || "none"}">${VL[v]}</span>`; };
  const gDots = (s) => `<span class="gdots" title="五道门：通过 ${s.pass} 道${s.nodata ? "，" + s.nodata + " 道没数据" : ""}" aria-label="五道门通过 ${s.pass} 道">${s.gates.map((g) => `<i class="${g[2] === true ? "p" : g[2] === null ? "n" : ""}"></i>`).join("")}</span>`;

  // ---------- lazy data: items + map ----------
  let ITEMS = null, MAP = null, lazyState = "idle", lazyP = null;
  const IT = { byR: {}, byT: [], day: [], pos: {}, tp: {} };
  let DAY0 = "2026-08-30", NDAYS = 1;
  function inject(src) {
    return new Promise((ok, bad) => {
      const sc = document.createElement("script");
      sc.src = src; sc.onload = ok; sc.onerror = () => { sc.remove(); bad(new Error(src)); };
      document.head.appendChild(sc);
    });
  }
  function loadLazy() {
    if (lazyP) return lazyP;
    lazyState = "loading";
    lazyP = Promise.all([inject("data/items.js"), inject("data/map.js")]).then(() => {
      ITEMS = window.ATLAS_ITEMS || []; MAP = window.ATLAS_MAP || null;
      DAY0 = ITEMS.reduce((m, it) => (it.t < m ? it.t : m), "9999").slice(0, 10);
      const end = ITEMS.reduce((m, it) => (it.t > m ? it.t : m), "0000").slice(0, 10);
      NDAYS = Math.round((Date.parse(end) - Date.parse(DAY0)) / DAY) + 1;
      IT.byT = T.map(() => []);
      ITEMS.forEach((it, i) => {
        IT.day[i] = Math.round((Date.parse(it.t.slice(0, 10)) - Date.parse(DAY0)) / DAY);
        (IT.byR[it.r] = IT.byR[it.r] || []).push(i);
        for (const [t] of it.topics || []) if (TI[t] !== undefined) IT.byT[TI[t]].push(i);
      });
      for (const k in IT.byR) IT.byR[k].sort((a, b) => ITEMS[b].t.localeCompare(ITEMS[a].t));
      for (const l of IT.byT) l.sort((a, b) => ITEMS[b].t.localeCompare(ITEMS[a].t));
      if (MAP) MAP.ix.forEach((i, k) => { IT.pos[i] = [MAP.xy[2 * k], MAP.xy[2 * k + 1]]; IT.tp[i] = MAP.tp[k]; });
      lazyState = "ready";
      render(true);
    }).catch(() => { lazyState = "error"; lazyP = null; render(true); });
    return lazyP;
  }
  const lazyNote = (what) => lazyState === "error"
    ? `<p class="muted">${what}没有载入。<button type="button" class="link-btn" data-act="retry">重试</button></p>`
    : `<p class="muted">正在载入${what}…</p>`;
  const mainTopic = (i) => {
    if (IT.tp[i] !== undefined) return IT.tp[i];
    const ts = (ITEMS[i].topics || []).filter(([t]) => TI[t] !== undefined).sort((a, b) => b[1] - a[1]);
    return ts.length ? TI[ts[0][0]] : null;
  };

  // ---------- state, routing ----------
  const VIEWS = ["overview", "topics", "signals", "people", "map"];
  const S = { v: "overview", id: null, s: null, t: null, filter: "all", range: "all", shown: [], cur: null };
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    S.v = VIEWS.includes(p.get("v")) ? p.get("v") : "overview";
    S.id = p.get("id");
    S.s = p.get("s");
    S.t = p.get("t");
  }
  function hashFor(v, id, extra) {
    const p = new URLSearchParams({ v });
    if (id) p.set("id", id);
    for (const [k, x] of Object.entries(extra || {})) if (x) p.set(k, x);
    return "#" + p.toString();
  }
  function go(v, id, extra) { const h = hashFor(v, id, extra); if (location.hash === h) render(); else location.hash = h; }
  const hT = (ti) => hashFor("topics", T[ti].id), hR = (ri) => hashFor("people", R[ri].id), hS = (s) => hashFor("signals", s.id);

  // ---------- small drawing helpers ----------
  function spark(arr, w, h, opt = {}) {
    if (!arr || !arr.length) return "";
    const lo = opt.min ?? Math.min(...arr), hi = Math.max(opt.max ?? -Infinity, ...arr);
    const span = hi - lo || 1;
    const x = (i) => ((i * w) / Math.max(1, arr.length - 1)).toFixed(1);
    const y = (v) => (h - 2 - ((v - lo) / span) * (h - 4)).toFixed(1);
    const d = arr.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join("");
    const st = opt.color ? ` style="stroke:${opt.color}"` : "";
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path class="sp ${opt.cls || ""}" d="${d}"${st}/></svg>`;
  }
  const delta = (v, digits = 0, unit = "") => `<span class="${v > 0 ? "up" : v < 0 ? "down" : "muted"}">${v > 0 ? "▲" : v < 0 ? "▼" : ""} ${sgn(v, digits)}${unit}</span>`;
  const pct = (f, digits = 1) => (f * 100).toFixed(digits) + "%";
  function highlight(text, terms) {
    let out = esc(text);
    const ts = (terms || []).filter(Boolean).sort((a, b) => b.length - a.length).map((t) => esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!ts.length) return out;
    const re = new RegExp("(" + ts.join("|") + ")", "gi");
    return out.split(/(<[^>]+>)/).map((part) => (part.startsWith("<") ? part : part.replace(re, "<mark>$1</mark>"))).join("");
  }
  const clean = (t) => String(t || "").replace(/\s+/g, " ").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&").trim();
  const cut = (t, n) => (t.length > n ? t.slice(0, n) + "…" : t);

  // tooltips shared by charts and maps
  const tip = $("#tip");
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y + 14;
    if (left + r.width > innerWidth - 8) left = x - r.width - 14;
    if (top + r.height > innerHeight - 8) top = y - r.height - 14;
    tip.style.left = Math.max(8, left) + "px"; tip.style.top = Math.max(8, top) + "px";
  }
  const hideTip = () => { tip.hidden = true; };

  // ---------- holders chart (DSH stock chart: green or red by direction, dashed start value, amber signal markers) ----------
  const CHARTS = {};
  function holdersChart(ti) {
    const days = S.range === "2w" ? 14 : S.range === "1m" ? 30 : N;
    const i0 = Math.max(0, N - days), idx = D.map((_, i) => i).slice(i0);
    const vals = idx.map((i) => holders[ti][i]);
    const W = 640, H = 210, L = 30, RP = 8, TP = 10, B = 24;
    const top = Math.max(2, ...vals);
    const yMax = top <= 4 ? 4 : top <= 6 ? 6 : top <= 8 ? 8 : Math.ceil(top / 4) * 4;
    const X = (k) => L + (k * (W - L - RP)) / Math.max(1, idx.length - 1), Y = (v) => TP + (1 - v / yMax) * (H - TP - B);
    const up = vals[vals.length - 1] >= vals[0];
    const col = up ? "var(--up)" : "var(--down)";
    const line = vals.map((v, k) => (k ? "L" : "M") + X(k).toFixed(1) + " " + Y(v).toFixed(1)).join("");
    const area = line + `L${X(vals.length - 1).toFixed(1)} ${Y(0)}L${X(0).toFixed(1)} ${Y(0)}Z`;
    const yt = [0, yMax / 2, yMax].map((v) => `<line x1="${L}" x2="${W - RP}" y1="${Y(v)}" y2="${Y(v)}"${v === 0 ? ' class="base"' : ""}/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join("");
    const nt = Math.min(4, idx.length - 1);
    const xt = Array.from({ length: nt + 1 }, (_, j) => Math.round((j * (idx.length - 1)) / nt))
      .map((k, j) => `<text x="${X(k)}" y="${H - 6}" text-anchor="${j === 0 ? "start" : j === nt ? "end" : "middle"}">${md(D[idx[k]])}</text>`).join("");
    const sigs = sigOfTopic(ti).filter((s) => s.di >= i0).map((s) => {
      const k = s.di - i0;
      return `<circle class="ch-sig" cx="${X(k).toFixed(1)}" cy="${Y(vals[k]).toFixed(1)}" r="5.5" data-sig="${esc(s.id)}"><title>${esc(s.md + " " + s.short)}</title></circle>`;
    }).join("");
    const id = "c" + ti;
    CHARTS[id] = { X, Y, L, W, RP, idx, vals, col, ti, i0, H, TP, B };
    return `<div class="chart-box" data-chart="${id}">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="折线图：${esc(TZ[ti])} 的关注者人数，${md(D[i0])} 至 ${md(D[LAST])}">
        <g class="ax">${yt}${xt}</g>
        <line class="ch-prev" x1="${L}" x2="${W - RP}" y1="${Y(vals[0])}" y2="${Y(vals[0])}"/>
        <path class="ch-area" d="${area}" style="fill:${col}"/><path class="ch-line" d="${line}" style="stroke:${col}"/>
        <g class="hov" visibility="hidden"><line class="ch-cross" y1="${TP}" y2="${H - B}"/><circle class="ch-dot" r="4.5" style="fill:${col}"/></g>
        ${sigs}
        <rect class="hit" x="${L}" y="0" width="${W - L - RP}" height="${H - B}" fill="transparent"/>
      </svg></div>`;
  }
  function chartHover(box, e) {
    const c = CHARTS[box.dataset.chart]; if (!c) return;
    const svg = box.querySelector("svg"), r = svg.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * c.W;
    const k = Math.max(0, Math.min(c.idx.length - 1, Math.round(((sx - c.L) / (c.W - c.L - c.RP)) * (c.idx.length - 1))));
    const g = svg.querySelector(".hov"); g.setAttribute("visibility", "visible");
    const x = c.X(k), y = c.Y(c.vals[k]);
    g.querySelector("line").setAttribute("x1", x); g.querySelector("line").setAttribute("x2", x);
    g.querySelector("circle").setAttribute("cx", x); g.querySelector("circle").setAttribute("cy", y);
    const di = c.idx[k], sg = sigOfTopic(c.ti).filter((s) => s.di === di);
    showTip(`<b>${D[di]}</b><br>关注者 ${c.vals[k]} 人 · 占全体注意力 ${pct(tShare[c.ti][di])}${sg.map((s) => `<br>信号：${esc(s.short)}`).join("")}`, e.clientX, e.clientY);
  }

  // ---------- formation strip: content nodes forming a signal, one lane per researcher ----------
  function formation(s) {
    if (lazyState !== "ready") { loadLazy(); return lazyNote("原文"); }
    const lanes = (s.whoIds.length ? s.whoIds : s.ri !== undefined ? [R[s.ri].id] : []).filter((id) => RI[id] !== undefined);
    const start = addDays(s.date, -20), end = addDays(s.date, 5), nd = 26;
    const evs = new Set(s.ev), cons = new Set(s.con);
    const W = 640, L = 124, RP = 10, TOP = 22;
    const X = (d) => L + ((Date.parse(d) - Date.parse(start)) / DAY + 0.5) * ((W - L - RP) / nd);
    let y = TOP, body = "", onT = 0, all = 0;
    const fam = TF[s.ti];
    for (const rid of lanes) {
      const list = (IT.byR[rid] || []).filter((i) => { const d = ITEMS[i].t.slice(0, 10); return d >= start && d <= end; });
      const byDay = {};
      for (const i of list) (byDay[ITEMS[i].t.slice(0, 10)] = byDay[ITEMS[i].t.slice(0, 10)] || []).push(i);
      const maxStack = Math.min(8, Math.max(1, ...Object.values(byDay).map((l) => l.length)));
      const h = Math.max(30, maxStack * 8 + 14);
      body += `<line class="lane" x1="${L}" x2="${W - RP}" y1="${y + h}" y2="${y + h}"/><text class="lane-l" x="0" y="${y + h / 2 + 4}">${esc(cut(R[RI[rid]].name, 17))}</text>`;
      for (const [d, l] of Object.entries(byDay)) {
        l.sort((a, b) => (evs.has(b) || cons.has(b)) - (evs.has(a) || cons.has(a)));
        l.slice(0, 8).forEach((i, k) => {
          const it = ITEMS[i], on = (it.topics || []).some(([t]) => t === T[s.ti].id);
          const inWin = d >= addDays(s.date, -6) && d <= s.date;
          if (inWin) { all++; if (on) onT++; }
          const cy = y + h - 7 - k * 8, cx = X(d);
          body += on
            ? `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="${evs.has(i) ? 4.2 : 3.6}" style="fill:var(--f${fam})" class="${evs.has(i) ? "dot-ev" : ""}" data-item="${i}"/>`
            : `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="2.6" class="dot-off" data-item="${i}"/>`;
        });
      }
      y += h + 6;
    }
    const H = y + 18;
    const wx0 = X(addDays(s.date, -6)) - (W - L - RP) / nd / 2, wx1 = X(s.date) + (W - L - RP) / nd / 2;
    const ticks = [-20, -13, -6, 0, 5].map((k) => { const d = addDays(s.date, k); return `<text x="${X(d)}" y="${H - 4}" text-anchor="middle">${md(d)}</text>`; }).join("");
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.short)} 的形成过程：触发前 20 天到触发后 5 天的每条内容">
      <rect class="win" x="${wx0}" y="${TOP - 6}" width="${wx1 - wx0}" height="${y - TOP + 6}"/>
      <text class="lane-l" x="${wx0 + 4}" y="${TOP - 10}" style="font-size:11px">规则看的 7 天</text>
      ${body}<line class="trig" x1="${X(s.date)}" x2="${X(s.date)}" y1="${TOP - 6}" y2="${y}"/>
      <text class="trig-l" x="${X(s.date) + 5}" y="${TOP - 10}">触发 ${s.md}</text><g class="ax">${ticks}</g></svg>`;
    const lead = lanes.length > 1
      ? `${lanes.length} 个人在同一周把内容投向这个主题。彩色点是这个主题的内容，灰点是同一个人别的内容，黑圈是规则附上的证据。每天最多画 8 个点。`
      : `触发前 7 天，他有 ${all} 条内容，其中 ${onT} 条在这个主题上。彩色点是这个主题的内容，灰点是他别的内容，黑圈是规则附上的证据。每天最多画 8 个点。`;
    return `<p class="note">${lead}</p><div class="chart-box strip" data-strip="${esc(s.id)}">${svg}</div><div id="picked"></div>`;
  }
  function itemTip(i) {
    const it = ITEMS[i], tps = (it.topics || []).filter(([t]) => TI[t] !== undefined).map(([t]) => TS[TI[t]]);
    return `<b>${esc(R[RI[it.r]] ? R[RI[it.r]].name : it.r)}</b> · ${KIND[it.kind] || it.kind} · ${md(it.t)}<br>${esc(cut(clean(it.text), 170))}${tps.length ? `<br><span class="tm">主题：${esc(tps.join("、"))}</span>` : '<br><span class="tm">没有归入主题</span>'}`;
  }
  function pickedHtml(i) {
    const it = ITEMS[i];
    return `<div class="picked"><div class="m">${esc(R[RI[it.r]] ? R[RI[it.r]].name : it.r)} · ${KIND[it.kind] || it.kind} · ${it.t.slice(0, 10)}${it.url ? ` · <a href="${esc(it.url)}" target="_blank" rel="noopener">原文 ↗</a>` : ""}</div>${esc(clean(it.text))}</div>`;
  }

  // ---------- views: 概览 ----------
  function topicMoves(di = LAST, back = 7) {
    return T.map((t, ti) => ({ ti, n: holders[ti][di], d: holders[ti][di] - holders[ti][Math.max(0, di - back)], s: tShare[ti][di], ds: tShare[ti][di] - tShare[ti][Math.max(0, di - back)] }));
  }
  function vOverview() {
    const mv = topicMoves();
    const top = [...mv].sort((a, b) => b.n - a.n || b.s - a.s)[0];
    const m28 = topicMoves(LAST, 28);
    const rise = [...m28].sort((a, b) => b.ds - a.ds)[0], fall = [...m28].sort((a, b) => a.ds - b.ds)[0];
    const latest = SIG[0], open = SIG.filter(isOpen).length;
    const best = [...SIG].sort((a, b) => b.pass - a.pass || b.date.localeCompare(a.date))[0];
    const cT = (ti) => `<a class="cite" href="${hT(ti)}">${esc(TS[ti])}</a>`;
    const lead = `<section class="card lead-card" aria-labelledby="lt"><h2 class="sec-h" id="lt">要点 <small>截至 ${D[LAST]}</small></h2><ul>
      <li>关注的人最多的主题是 ${cT(top.ti)}，${top.n} 位研究者把 12% 以上的注意力放在这里。</li>
      <li>四周里份额涨得最多的是 ${cT(rise.ti)}（${sgn(rise.ds * 100, 1)} 个点），降得最多的是 ${cT(fall.ti)}（${sgn(fall.ds * 100, 1)} 个点）。</li>
      <li>最新信号是 ${latest.md} 的 <a class="cite" href="${hS(latest)}">${esc(latest.short)}</a>，${esc(latest.who)}，立场${(STANCE[latest.stance] || STANCE.neutral)[0]}，五道门过了 ${latest.pass} 道。</li>
      <li>按严格定义，7 个信号里还没有一个五道门全过：「早于共识」这道门缺媒体数据。最接近的是 <a class="cite" href="${hS(best)}">${esc(best.short)}</a>（${best.pass}/5）。</li>
      <li>${open ? `还有 ${open} 个信号等你判定。` : "所有信号都已判定。"}</li></ul>
      <p class="by">这段要点由页面按数据规则生成，不是模型写的。</p></section>`;
    const cards = FAM.map((f, fi) => {
      const a = fShare[fi], d = a[LAST] - a[Math.max(0, LAST - 7)];
      return `<a class="idx" href="${hashFor("topics", null, { f: f.id })}"><span class="n">${famDot(fi)}${esc(f.label)}</span><span class="v num">${pct(a[LAST])}</span>
        <span class="d">${delta(d * 100, 1, " 点")} <span class="muted" style="font-weight:400">7 天</span></span>${spark(a, 128, 26, { color: `var(--f${fi})` })}</a>`;
    }).join("");
    const sigRows = SIG.slice(0, 5).map(sigRow).join("");
    const cols = [];
    for (let i = LAST; i >= 0 && cols.length < 7; i -= 7) cols.unshift(i);
    const qmax = Math.max(1, ...T.map((_, ti) => Math.max(...cols.map((i) => holders[ti][i]))));
    const qstep = (v) => (v <= 0 ? 0 : Math.min(6, Math.ceil((v / qmax) * 6)));
    const heatRows = FAM.map((f, fi) => `<tr class="grp"><th colspan="${cols.length + 1}">${esc(f.label)}</th></tr>` + famTopics[fi].map((ti) =>
      `<tr><th scope="row"><a href="${hT(ti)}">${famDot(fi)}${esc(TS[ti])}</a></th>${cols.map((i) => {
        const v = holders[ti][i], q = qstep(v);
        return `<td class="${q >= 4 ? "dk" : ""}" style="background:${q ? `var(--q${q})` : "var(--bg-2)"}" data-tip="${esc(TZ[ti])}<br>${D[i]}：${v} 人关注">${v || ""}</td>`;
      }).join("")}</tr>`).join("")).join("");
    const heat = `<div class="scroll-x"><table class="heat"><thead><tr><th></th>${cols.map((i) => `<th scope="col">${md(D[i])}</th>`).join("")}</tr></thead><tbody>${heatRows}</tbody></table></div>
      <div class="legend"><span>格子 = 当周关注这个主题的人数（注意力 12% 以上）</span>${[1, 3, 6].map((q) => `<span><i class="sw" style="background:var(--q${q})"></i>${q === 1 ? "少" : q === 3 ? "中" : "多"}</span>`).join("")}</div>`;
    return `<div class="page"><div class="main">
      <div class="title-row"><div class="l"><h1 class="h-page">概览</h1><p class="sub">${R.length} 位研究者 · ${T.length} 个主题 · ${fmt(ITEMS_TOTAL)} 条内容 · ${SIG.length} 个信号</p></div>
        <a class="btn" href="${hashFor("map")}">打开语义图谱</a></div>
      ${lead}
      <section class="sec" aria-labelledby="it"><div class="sec-head"><h2 class="sec-h" id="it">主题族指数 <small>占全体研究者注意力的份额</small></h2></div><div class="indices">${cards}</div></section>
      <section class="sec" aria-labelledby="ls"><div class="sec-head"><h2 class="sec-h" id="ls">最新信号</h2><a class="more" href="${hashFor("signals")}">全部 ${SIG.length} 个 ›</a></div><ul class="sig-list">${sigRows}</ul></section>
      <section class="sec" aria-labelledby="hm"><div class="sec-head"><h2 class="sec-h" id="hm">主题热力图 <small>按周</small></h2><a class="more" href="${hashFor("topics")}">主题列表 ›</a></div>${heat}</section>
    </div><aside class="aside">${watchCard()}${moversCard(mv)}
      <div class="card flat"><h3>数据口径</h3><p class="note">份额目前按关键词规则给内容打主题标签后计算，${fmt(ITEMS_TOTAL - NT.placed)} 条内容没有命中任何主题。研究 agent 接入后，主题、关注对象和立场改由模型阅读判断，数字会变。信号的关注对象、立场和五道门是 Claude 读证据后写的草稿，等你审。</p></div>
    </aside></div>`;
  }
  function sigRow(s) {
    return `<li><a class="sig-row" href="${hS(s)}"><span class="d">${s.md}</span><span class="o">${esc(s.short)}</span>
      <span class="m"><span class="chip type">${esc(s.type)}</span><span>${esc(s.who)}</span><span class="fam-label">${famDot(TF[s.ti])}${esc(TS[s.ti])}</span>${stanceHtml(s.stance)}</span>
      <span class="r">${gDots(s)}${vChip(s.id)}</span></a></li>`;
  }
  function watchCard() {
    const ts = WATCH.t.filter((id) => TI[id] !== undefined).map((id) => TI[id]);
    const rs = WATCH.r.filter((id) => RI[id] !== undefined).map((id) => RI[id]);
    const li = [...ts.map((ti) => { const d = holders[ti][LAST] - holders[ti][Math.max(0, LAST - 7)]; return `<li><a href="${hT(ti)}">${famDot(TF[ti])}<span>${esc(TS[ti])}</span></a><span class="num">${holders[ti][LAST]} 人 ${delta(d)}</span></li>`; }),
      ...rs.map((ri) => `<li><a href="${hR(ri)}"><span>${esc(R[ri].name)}</span></a><span class="num muted">近 7 天 ${recent7(ri)} 条</span></li>`)].join("");
    return `<div class="card"><h3>关注列表</h3>${li ? `<ul class="movers">${li}</ul>` : '<p class="note">在主题页或研究者页点「☆ 关注」，就会出现在这里。</p>'}</div>`;
  }
  function moversCard(mv) {
    const ups = mv.filter((x) => x.d > 0).sort((a, b) => b.d - a.d || b.n - a.n).slice(0, 4);
    const downs = mv.filter((x) => x.d < 0).sort((a, b) => a.d - b.d).slice(0, 3);
    const li = (x) => `<li><a href="${hT(x.ti)}">${famDot(TF[x.ti])}<span>${esc(TS[x.ti])}</span></a><span class="num">${x.n} 人 ${delta(x.d)}</span></li>`;
    return `<div class="card"><h3>关注者变化最大 <span class="muted" style="font-weight:400;font-size:12px">7 天</span></h3>
      ${ups.length ? `<ul class="movers">${ups.map(li).join("")}</ul>` : '<p class="note">这一周没有主题的关注者增加。</p>'}
      ${downs.length ? `<ul class="movers" style="margin-top:10px">${downs.map(li).join("")}</ul>` : ""}</div>`;
  }

  // ---------- views: 主题 ----------
  function vTopics() {
    if (S.id && TI[S.id] !== undefined) return topicPage(TI[S.id]);
    const p = new URLSearchParams(location.hash.slice(1)), ff = p.get("f");
    const fams = FAM.map((f, fi) => fi).filter((fi) => !ff || FAM[fi].id === ff);
    const rows = fams.map((fi) => {
      const head = `<tr class="grp"><th colspan="6">${famDot(fi)} ${esc(FAM[fi].label)}<span class="muted">${esc(FAM[fi].desc)}</span></th></tr>`;
      return head + famTopics[fi].map((ti) => {
        const d = holders[ti][LAST] - holders[ti][Math.max(0, LAST - 7)], sg = sigOfTopic(ti);
        return `<tr class="click" data-href="${hT(ti)}"><th scope="row"><a href="${hT(ti)}">${esc(TZ[ti])}</a><span class="t2">${esc(T[ti].label)}</span></th>
          <td class="r b">${holders[ti][LAST]}</td><td class="r">${delta(d)}</td><td class="r">${pct(tShare[ti][LAST])}</td>
          <td>${spark(holders[ti], 120, 24, { min: 0, cls: d > 0 ? "sp-up" : d < 0 ? "sp-down" : "" })}</td>
          <td>${sg.length ? `<span class="ellip" style="display:block">${sg.length} 个 · ${esc(sg[0].short)}</span>` : '<span class="muted">—</span>'}</td></tr>`;
      }).join("");
    }).join("");
    return `<div class="page single"><div class="main">
      <div class="title-row"><div class="l"><h1 class="h-page">主题</h1><p class="sub">${T.length} 个主题，分成 ${FAM.length} 个主题族。关注者 = 把 12% 以上注意力放在这个主题的研究者。</p></div>
      <div class="seg" role="group" aria-label="按主题族筛选"><button type="button" data-act="fam" data-f="" aria-pressed="${!ff}">全部</button>${FAM.map((f, fi) => `<button type="button" data-act="fam" data-f="${f.id}" aria-pressed="${ff === f.id}">${esc(f.label)}</button>`).join("")}</div></div>
      <div class="scroll-x"><table class="tbl" style="min-width:760px"><thead><tr><th scope="col" style="width:32%">主题</th><th scope="col" class="r">关注者</th><th scope="col" class="r">7 天变化</th><th scope="col" class="r">注意力份额</th><th scope="col">${md(D[0])} 至 ${md(D[LAST])}</th><th scope="col" style="width:26%">信号</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">主题族是按语义分的组，同一族的主题在图谱上挨在一起、颜色相同。7 天变化是关注者人数和 7 天前比。</p>
    </div></div>`;
  }
  function topicPage(ti) {
    const t = T[ti], fi = TF[ti], n = holders[ti][LAST], d7 = n - holders[ti][Math.max(0, LAST - 7)];
    const sg = sigOfTopic(ti);
    const hold = byT[ti].filter((p) => p.p[LAST] >= HOLD || p.rec[LAST] >= 50 || p.base[LAST] >= 50).sort((a, b) => b.p[LAST] - a.p[LAST]);
    const newIn = byT[ti].filter((p) => p.p[LAST] >= HOLD && p.p[Math.max(0, LAST - 7)] < HOLD).length;
    const out = byT[ti].filter((p) => p.p[LAST] < HOLD && p.p[Math.max(0, LAST - 7)] >= HOLD).length;
    const itemsN = lazyState === "ready" ? IT.byT[ti].length : null;
    const papers = lazyState === "ready" ? IT.byT[ti].filter((i) => ITEMS[i].kind === "paper").length : null;
    const pc = (v) => Math.round(v / 10);
    const chip = { 新进: '<span class="chip up">新进</span>', 退出: '<span class="chip down">退出</span>', 加仓: '<span class="up">加仓</span>', 减仓: '<span class="down">减仓</span>', 持平: '<span class="muted">持平</span>' };
    const holdRows = hold.map((p) => {
      const a = actOf(p.rec[LAST], p.base[LAST]);
      return `<tr class="click" data-href="${hR(p.r)}"><th scope="row"><a href="${hR(p.r)}">${esc(R[p.r].name)}</a><span class="t2">${esc(R[p.r].grp || "")}</span></th>
        <td class="r b">${Math.round(p.p[LAST] / 100)}%</td><td class="r">${pc(p.rec[LAST])}%</td><td class="r muted">${pc(p.base[LAST])}%</td>
        <td>${chip[a]}</td><td class="r">${p.n[LAST]}</td><td>${spark(p.p, 110, 22, { min: 0 })}</td></tr>`;
    }).join("");
    const objects = sg.length
      ? `<p class="note">这个主题下有 ${sg.length} 个信号，指向 ${new Set(sg.map((s) => s.short)).size} 个不同的关注对象。信号是关注对象上的变化，不是主题本身的变化。</p><ul class="sig-list">${sg.map(sigRow).join("")}</ul>`
      : '<p class="note">这个主题还没有信号。</p>';
    const feed = lazyState === "ready"
      ? (IT.byT[ti].length ? `<ul class="feed">${IT.byT[ti].slice(0, 8).map(feedLi).join("")}</ul><p class="note" style="margin-top:8px">共 ${IT.byT[ti].length} 条，按时间倒序。</p>` : '<p class="note">还没有内容。</p>')
      : (loadLazy(), lazyNote("原文"));
    const watched = watching("t", t.id);
    return `<div class="page"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("topics")}">主题</a><span>/</span><a href="${hashFor("topics", null, { f: FAM[fi].id })}">${esc(FAM[fi].label)}</a><span>/</span><span>${esc(TZ[ti])}</span></nav>
      <div class="title-row"><div class="l"><h1 class="h-title"><span class="fam-label">${famDot(fi)}${esc(TZ[ti])}</span></h1><p class="sub">${esc(t.label)} · ${esc(FAM[fi].label)}</p></div>
        <button type="button" class="btn" data-act="watch" data-k="t" data-id="${esc(t.id)}" aria-pressed="${watched}">${watched ? "★ 已关注" : "☆ 关注"}</button></div>
      <nav class="subtabs" aria-label="本页"><a class="on" href="#sec-ov" data-jump="sec-ov">概述</a><a href="#sec-sig" data-jump="sec-sig">信号 ${sg.length}</a><a href="#sec-hold" data-jump="sec-hold">关注者</a><a href="#sec-feed" data-jump="sec-feed">内容</a><a href="#sec-map" data-jump="sec-map">图谱</a></nav>
      <section class="sec" id="sec-ov">
        <div class="price"><span class="big">${n}</span><span class="unit">人关注</span><span class="chg">${delta(d7)} <span class="muted" style="font-weight:400">较 7 天前</span></span><span class="when">占全体注意力 ${pct(tShare[ti][LAST])} · 截至 ${D[LAST]}</span></div>
        <div class="chart-tools"><div class="seg" role="group" aria-label="时间范围">${[["2w", "2 周"], ["1m", "1 个月"], ["all", "全部"]].map(([k, l]) => `<button type="button" data-act="range" data-r="${k}" aria-pressed="${S.range === k}">${l}</button>`).join("")}</div>
          <span class="legend"><span><svg width="18" height="6" aria-hidden="true"><line x1="0" x2="18" y1="3" y2="3" class="ch-prev"/></svg>区间起点</span><span><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="4" class="mk"/></svg>信号</span></span></div>
        ${holdersChart(ti)}
      </section>
      <section class="sec" id="sec-sig" aria-labelledby="h-sig"><div class="sec-head"><h2 class="sec-h" id="h-sig">信号 <small>主题 → 关注对象 → 信号 → 证据</small></h2></div>${objects}</section>
      <section class="sec" id="sec-hold" aria-labelledby="h-hold"><div class="sec-head"><h2 class="sec-h" id="h-hold">关注者 <small>像 13F 持仓：谁在这个主题上放了多少注意力</small></h2></div>
        ${hold.length ? `<div class="scroll-x"><table class="tbl" style="min-width:640px"><thead><tr><th scope="col">研究者</th><th scope="col" class="r">注意力份额</th><th scope="col" class="r">近 7 天</th><th scope="col" class="r">56 天基线</th><th scope="col">动作</th><th scope="col" class="r">7 天条数</th><th scope="col">${md(D[0])} 至 ${md(D[LAST])}</th></tr></thead><tbody>${holdRows}</tbody></table></div>
        <p class="note">注意力份额是衰减加权后的份额，12% 以上算关注者。动作：基线低于 2% 且近 7 天不低于 5% 为新进；近 7 天低于 1% 且基线不低于 5% 为退出；其余变化 5 个点以上为加仓或减仓。</p>` : '<p class="note">现在没有人在这个主题上投入明显的注意力。</p>'}</section>
      <section class="sec" id="sec-feed" aria-labelledby="h-feed"><div class="sec-head"><h2 class="sec-h" id="h-feed">最新内容</h2></div>${feed}</section>
      <section class="sec" id="sec-map" aria-labelledby="h-map"><div class="sec-head"><h2 class="sec-h" id="h-map">图谱 <small>这个主题和它的邻居</small></h2><a class="more" href="${hashFor("map", null, { t: t.id })}">在图谱中打开 ›</a></div>
        <div class="mini-map" data-mini="topic" data-ti="${ti}">${lazyState === "ready" ? "" : lazyNote("图谱")}</div>
        <p class="note">每个点是一条内容，颜色是主题族，位置由主题之间的语义关系决定（不是按人排）。这个主题的内容高亮，其余变淡。</p></section>
    </div><aside class="aside">
      <div class="card"><h3>主题资料</h3><dl class="kv">
        <div><dt>主题族</dt><dd><span class="fam-label">${famDot(fi)}${esc(FAM[fi].label)}</span></dd></div>
        <div><dt>关注者</dt><dd>${n} 人</dd></div><div><dt>7 天新进 / 退出</dt><dd>${newIn} / ${out}</dd></div>
        <div><dt>注意力份额</dt><dd>${pct(tShare[ti][LAST])}</dd></div>
        <div><dt>内容</dt><dd>${itemsN === null ? "…" : itemsN + " 条"}</dd></div><div><dt>其中论文</dt><dd>${papers === null ? "…" : papers + " 篇"}</dd></div>
        <div><dt>信号</dt><dd>${sg.length} 个</dd></div></dl></div>
      <div class="card"><h3>关注最多的人</h3>${hold.length ? `<ul class="holders">${hold.slice(0, 6).map((p) => `<li><div class="top"><a href="${hR(p.r)}">${esc(R[p.r].name)}</a><span class="num">${Math.round(p.p[LAST] / 100)}%</span></div><div class="bar"><i style="width:${Math.min(100, p.p[LAST] / 100)}%"></i></div></li>`).join("")}</ul>` : '<p class="note">暂无。</p>'}</div>
      <div class="card flat"><h3>口径</h3><p class="note">${esc(FAM[fi].desc)}。主题标签目前来自关键词规则，之后由研究 agent 读内容判断。</p></div>
    </aside></div>`;
  }
  function feedLi(i) {
    const it = ITEMS[i];
    return `<li><div class="m"><span class="src">${KIND[it.kind] || it.kind}</span><a href="${hR(RI[it.r])}" style="text-decoration:none;color:var(--ink);font-weight:500">${esc(R[RI[it.r]] ? R[RI[it.r]].name : it.r)}</a><span>${it.t.slice(0, 10)}</span></div>
      <div class="x">${esc(cut(clean(it.text), 220))}</div>${it.url ? `<a class="open" href="${esc(it.url)}" target="_blank" rel="noopener">原文 ↗</a>` : ""}</li>`;
  }

  // ---------- views: 信号 ----------
  function vSignals() {
    const open = SIG.filter(isOpen).length;
    const shown = SIG.filter((s) => S.filter === "all" || (S.filter === "open" ? isOpen(s) : !isOpen(s)));
    const cur = (S.id && SIGI[S.id]) || shown[0] || SIG[0];
    S.cur = cur ? cur.id : null;
    S.shown = shown.map((s) => s.id);
    const filt = [["all", "全部", SIG.length], ["open", "待判定", open], ["done", "已判定", SIG.length - open]]
      .map(([k, l, n]) => `<button type="button" data-act="filter" data-f="${k}" aria-pressed="${S.filter === k}">${l}<span>${n}</span></button>`).join("");
    const rows = shown.map((s) => `<li><a class="row" href="${hS(s)}" aria-current="${!!cur && s.id === cur.id}"><span class="t">${esc(s.short)}</span>${vChip(s.id)}
      <span class="m"><span>${s.md}</span><span>${esc(s.type)}</span><span>${esc(s.who)}</span><span class="fam-label">${famDot(TF[s.ti])}${esc(TS[s.ti])}</span>${gDots(s)}</span></a></li>`).join("");
    return `<div class="desk" data-open="${!!S.id && !!cur}">
      <section class="desk-list" aria-labelledby="st"><div class="desk-head"><div class="top"><h1 class="h-page" id="st">信号</h1><span class="sub">${open} 个待判定</span></div>
        <div class="seg" role="group" aria-label="筛选信号">${filt}</div></div>
        ${shown.length ? `<ul class="rows">${rows}</ul>` : '<div class="empty"><b>这里是空的</b>换一个筛选看看。</div>'}
        <p class="note" style="padding:14px 20px">J / K 上下切换，1 / 2 / 3 判定。<button type="button" class="link-btn" data-act="copy">复制判定 JSON</button></p></section>
      <section class="desk-detail" aria-label="信号详情">${cur ? signalDetail(cur) : ""}</section></div>`;
  }
  function signalDetail(s) {
    const v = verdictOf(s.id);
    const vb = [["tp", "真信号", 1], ["fp", "误报", 2], ["unsure", "待核实", 3]]
      .map(([k, l, n]) => `<button type="button" class="vbtn" data-act="verdict" data-v="${k}" aria-pressed="${v === k}">${l}<kbd>${n}</kbd></button>`).join("");
    const gates = s.gates.map((g) => `<li><span class="g ${g[2] === true ? "p" : g[2] === null ? "n" : "f"}" aria-hidden="true">${g[2] === true ? "✓" : g[2] === null ? "–" : "×"}</span><b>${esc(g[1])}</b><span class="why">${g[2] === null ? "没数据：" : g[2] ? "" : "没过："}${esc(g[3])}</span></li>`).join("");
    const figs = s.figs.length ? `<dl class="figs">${s.figs.map(([l, x]) => `<div><dt>${l}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>` : "";
    const ev = s.evRaw.map((e) => {
      const who = RI[e.researcher] !== undefined ? R[RI[e.researcher]].name : e.researcher;
      const full = lazyState === "ready" ? (ITEMS.find((it) => it.url === e.url) || null) : null;
      const text = clean(full ? full.text : e.snippet);
      return `<li class="quote"><div class="m"><span class="src">${KIND[e.kind] || e.kind || "原文"} ›</span><span class="who">${esc(who)}</span><span>${esc(e.date || s.date)}</span>
        ${e.url ? `<a class="open" href="${esc(e.url)}" target="_blank" rel="noopener">原文 ↗</a>` : ""}</div><div class="x">${highlight(text, s.hl)}</div></li>`;
    }).join("");
    const endD = addDays(s.date, 90);
    const links = [s.ri !== undefined ? `<a href="${hR(s.ri)}">${esc(R[s.ri].name)} 的注意力持仓 ›</a>` : "", s.ti !== undefined ? `<a href="${hT(s.ti)}">主题：${esc(TZ[s.ti])} ›</a>` : "",
      `<a href="${hashFor("map", null, { s: s.id })}">在图谱里回放形成过程 ›</a>`].join("");
    return `<div class="detail">
      <a class="back" href="${hashFor("signals")}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>信号</a>
      <div class="d-head"><div class="meta"><span class="chip type">${esc(s.type)}</span><span>${s.date}</span><span>${esc(s.who)}</span><span class="fam-label">${famDot(TF[s.ti])}${esc(TZ[s.ti])}</span></div>
        <h2>${esc(s.object)}</h2><p class="orig">规则原标题：${esc(s.title)}</p>
        <div class="meta">${stanceHtml(s.stance)}<span class="chip">Claude 初判：${esc(VIEW[s.view] || "待核")}</span>${s.viewNote ? `<span>${esc(s.viewNote)}</span>` : ""}</div>
        <p class="links d-head" style="flex-direction:row">${links}</p></div>
      <section class="sec" aria-labelledby="h-read"><h3 class="sec-h" id="h-read">这条在说什么</h3><p class="reading">${esc(s.reading)}</p><p class="reading-by">关注对象、立场和这段解读由 Claude 读证据原文后写成，是草稿。</p></section>
      <section class="sec" aria-labelledby="h-gate"><h3 class="sec-h" id="h-gate">五道门 <small>五道全过才算信号（门槛是建议值）</small></h3><ul class="gates">${gates}<li class="sum">通过 ${s.pass} 道，${5 - s.pass - s.nodata} 道没过${s.nodata ? `，${s.nodata} 道没数据` : ""}。${s.pass === 5 ? "五道全过。" : "按严格定义，这条还不是信号，是值得看的变化。"}</li></ul></section>
      ${figs}
      <section class="sec" aria-labelledby="h-form"><h3 class="sec-h" id="h-form">形成过程 <small>触发前 20 天到触发后 5 天，每个点是一条内容</small></h3>${formation(s)}</section>
      <section class="sec" aria-labelledby="h-ev"><h3 class="sec-h" id="h-ev">证据 <small>${s.evRaw.length} 条一手原文，黄色是和关注对象相关的原话</small></h3><ol class="quotes">${ev}</ol></section>
      <section class="sec" aria-labelledby="h-fu"><h3 class="sec-h" id="h-fu">值得跟进吗 <small>观察期 ${s.date} 到 ${endD}（90 天，建议值）</small></h3>
        <div class="follow"><div><b>技术扩散</b>论文、代码、开源模型跟进</div><div><b>资本</b>融资、招聘、人员流动</div><div><b>市场</b>相关公司股价异动</div></div>
        <p class="note">观察期没结束，结果待定。到期后按命中、误报、漏报、正确沉默记账；立场是质疑的信号反向计。</p></section>
      <section class="sec" aria-labelledby="h-v"><h3 class="sec-h" id="h-v">你的判断</h3><div class="verdicts">${vb}<span class="note">存在这台设备上，可以复制成 JSON 交回 tracker。</span></div></section>
    </div>`;
  }

  // ---------- views: 研究者 ----------
  function vPeople() {
    if (S.id && RI[S.id] !== undefined) return personPage(RI[S.id]);
    const rows = R.map((r, ri) => ({ r, ri, n: recent7(ri), tot: total(r) })).filter((x) => x.tot).sort((a, b) => b.n - a.n || b.tot - a.tot).map(({ r, ri, n }) => {
      const tops = byR[ri].filter((p) => p.p[LAST] >= HOLD).sort((a, b) => b.p[LAST] - a.p[LAST]).slice(0, 2);
      const mv = byR[ri].filter((p) => ["新进", "加仓"].includes(actOf(p.rec[LAST], p.base[LAST])) && p.n[LAST] >= 2).sort((a, b) => (b.rec[LAST] - b.base[LAST]) - (a.rec[LAST] - a.base[LAST]))[0];
      const sg = SIG.filter((s) => s.ri === ri || s.whoIds.includes(r.id)).length;
      return `<tr class="click" data-href="${hR(ri)}"><th scope="row"><a href="${hR(ri)}">${esc(r.name)}</a><span class="t2">${esc(r.grp || "")}</span></th>
        <td>${esc(r.area || "")}</td><td class="r b">${n}</td>
        <td>${tops.length ? tops.map((p) => `<span class="fam-label" style="margin-right:10px">${famDot(TF[p.t])}${esc(TS[p.t])} ${Math.round(p.p[LAST] / 100)}%</span>`).join("") : '<span class="muted">—</span>'}</td>
        <td>${mv ? `<span class="up">${actOf(mv.rec[LAST], mv.base[LAST])}</span> ${esc(TS[mv.t])}` : '<span class="muted">—</span>'}</td><td class="r">${sg || ""}</td></tr>`;
    }).join("");
    const silent = R.filter((r) => !total(r)).length;
    return `<div class="page single"><div class="main">
      <div class="title-row"><div class="l"><h1 class="h-page">研究者</h1><p class="sub">一手技术判断的生产者：做研究的人（论文、核心开源）和写原创拆解的人。创始人、高管的发言另记为官方表态，不算在这里。</p></div></div>
      <div class="scroll-x"><table class="tbl" style="min-width:760px"><thead><tr><th scope="col" style="width:24%">研究者</th><th scope="col">方向</th><th scope="col" class="r">近 7 天条数</th><th scope="col">主要持仓（注意力份额）</th><th scope="col">最近加码</th><th scope="col" class="r">信号</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">名单 v0 共 ${R.length} 人，${silent} 人这段时间没有抓到内容。名单缺中国实验室、硬件与推理系统方向的人，正在另外维护和扩充。</p>
    </div></div>`;
  }
  function personPage(ri) {
    const r = R[ri], c = r.counts || {}, pc = (v) => Math.round(v / 10);
    const rows = byR[ri].filter((p) => Math.max(p.rec[LAST], p.base[LAST]) >= 50 || p.p[LAST] >= 600).sort((a, b) => b.p[LAST] - a.p[LAST]);
    const chip = { 新进: '<span class="chip up">新进</span>', 退出: '<span class="chip down">退出</span>', 加仓: '<span class="up">加仓</span>', 减仓: '<span class="down">减仓</span>', 持平: '<span class="muted">持平</span>' };
    const body = rows.map((p) => {
      const d = pc(p.rec[LAST]) - pc(p.base[LAST]);
      return `<tr class="click" data-href="${hT(p.t)}"><th scope="row"><a href="${hT(p.t)}" class="fam-label">${famDot(TF[p.t])}${esc(TZ[p.t])}</a></th><td class="r b">${Math.round(p.p[LAST] / 100)}%</td>
        <td class="r">${pc(p.rec[LAST])}%</td><td class="r muted">${pc(p.base[LAST])}%</td><td class="r">${delta(d, 0)}</td><td>${chip[actOf(p.rec[LAST], p.base[LAST])]}</td><td>${spark(p.p, 110, 22, { min: 0 })}</td></tr>`;
    }).join("");
    const sigs = SIG.filter((s) => s.ri === ri || s.whoIds.includes(r.id));
    const feed = lazyState === "ready"
      ? ((IT.byR[r.id] || []).length ? `<ul class="feed">${IT.byR[r.id].slice(0, 6).map(feedLi).join("")}</ul>` : '<p class="note">没有内容。</p>')
      : (loadLazy(), lazyNote("原文"));
    const watched = watching("r", r.id);
    const xN = (c.reply || 0) + (c.retweet || 0) + (c.tweet || 0) + (c.quote || 0);
    return `<div class="page"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("people")}">研究者</a><span>/</span><span>${esc(r.name)}</span></nav>
      <div class="title-row"><div class="l"><h1 class="h-title">${esc(r.name)}</h1><p class="sub">${esc([r.grp, r.area].filter(Boolean).join(" · "))}${r.x_handle ? ` · <a href="https://x.com/${esc(r.x_handle)}" target="_blank" rel="noopener">X @${esc(r.x_handle)}</a>` : ""}${r.arxiv_name ? " · arXiv 作者名 " + esc(r.arxiv_name) : ""}</p></div>
        <button type="button" class="btn" data-act="watch" data-k="r" data-id="${esc(r.id)}" aria-pressed="${watched}">${watched ? "★ 已关注" : "☆ 关注"}</button></div>
      <dl class="figs"><div><dt>全部内容</dt><dd>${total(r)} 条</dd></div><div><dt>X（回复 ${c.reply || 0} · 转发 ${c.retweet || 0}）</dt><dd>${xN} 条</dd></div><div><dt>论文</dt><dd>${c.paper || 0} 篇</dd></div><div><dt>近 7 天</dt><dd>${recent7(ri)} 条</dd></div></dl>
      <section class="sec" aria-labelledby="h-h"><div class="sec-head"><h2 class="sec-h" id="h-h">注意力持仓 <small>截至 ${D[LAST]}</small></h2></div>
        ${rows.length ? `<div class="scroll-x"><table class="tbl" style="min-width:640px"><thead><tr><th scope="col" style="width:32%">主题</th><th scope="col" class="r">份额</th><th scope="col" class="r">近 7 天</th><th scope="col" class="r">56 天基线</th><th scope="col" class="r">变化（点）</th><th scope="col">动作</th><th scope="col">${md(D[0])} 至 ${md(D[LAST])}</th></tr></thead><tbody>${body}</tbody></table></div>
        <p class="note">份额是衰减加权的注意力份额；近 7 天和 56 天基线是内容权重的占比。动作的规则和主题页一样。</p>` : '<p class="note">这段时间没有主题数据。</p>'}</section>
      <section class="sec" aria-labelledby="h-pm"><div class="sec-head"><h2 class="sec-h" id="h-pm">他的内容在图谱上 <small>不以人为中心：同一个人的内容散在不同主题里</small></h2><a class="more" href="${hashFor("map", null, { r: r.id })}">在图谱中打开 ›</a></div>
        <div class="mini-map" data-mini="person" data-rid="${esc(r.id)}">${lazyState === "ready" ? "" : lazyNote("图谱")}</div></section>
    </div><aside class="aside">
      <div class="card"><h3>相关信号</h3>${sigs.length ? `<ul class="movers">${sigs.map((s) => `<li><a href="${hS(s)}"><span>${s.md} ${esc(s.short)}</span></a>${gDots(s)}</li>`).join("")}</ul>` : '<p class="note">这段时间没有和他有关的信号。</p>'}</div>
      <div class="card"><h3>最新内容</h3>${feed}</div>
    </aside></div>`;
  }

  // ---------- views: 图谱 ----------
  let mapApi = null;
  function vMap() {
    const fCounts = FAM.map(() => 0);
    if (lazyState === "ready") for (const i of MAP.ix) fCounts[TF[IT.tp[i]]]++;
    const fam = FAM.map((f, fi) => `<li><button type="button" data-act="mfam" data-fi="${fi}" aria-pressed="false"><i class="fam" style="background:var(--f${fi})"></i><span>${esc(f.label)}</span><span class="c">${lazyState === "ready" ? fCounts[fi] : ""}</span></button></li>`).join("");
    const sigs = [...SIG].sort((a, b) => a.date.localeCompare(b.date)).map((s) => `<li><button type="button" data-act="msig" data-id="${esc(s.id)}" aria-pressed="false"><span class="ring" data-ring="${esc(s.id)}"></span><span>${esc(s.short)}<small>${s.md} · ${esc(s.who)} · ${esc(TS[s.ti])}</small></span></button></li>`).join("");
    const people = R.map((r, ri) => ({ r, ri })).filter((x) => total(x.r)).sort((a, b) => a.r.name.localeCompare(b.r.name))
      .map(({ r }) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join("");
    return `<div class="map-page">
      <div class="map-stage" id="mapStage">${lazyState === "ready" ? "" : `<div class="empty" style="position:absolute;inset:0;display:grid;place-items:center">${lazyNote("图谱")}</div>`}
        <div class="map-top"><p class="map-title" id="mapTitle"><b>语义图谱</b></p>
          <div class="zoom"><button type="button" class="icon-btn" data-act="zin" aria-label="放大">+</button><button type="button" class="icon-btn" data-act="zout" aria-label="缩小">−</button><button type="button" class="icon-btn" data-act="zfit" aria-label="复位">⟲</button></div></div>
        <div class="replay"><button type="button" class="play" data-act="mplay" aria-label="回放"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" id="playIcon"><path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor"/></svg></button>
          <span class="day" id="mapDay" aria-live="polite"></span><input type="range" id="mapRange" min="0" max="0" value="0" aria-label="回放日期"><span class="hint">最近 28 天的内容是实心，更早的变淡</span></div>
      </div>
      <aside class="map-rail" aria-label="图例和信号">
        <section class="sec"><h2 class="sec-h">怎么读这张图</h2><p class="note">每个点是一条内容：论文最大，原创、引用、回复、转发依次变小。颜色是主题族。位置由主题之间的语义关系决定：常一起出现、被同一批人一起关注的主题挨得近（主题共现 + 研究者共同关注 + 主题族先验，SMACOF 排布，位置固定）。黑圈是信号，连线连到组成它的内容，圈里的弧是形成进度。</p></section>
        <section class="sec"><h2 class="sec-h">主题族</h2><ul class="fam-list">${fam}</ul></section>
        <section class="sec"><h2 class="sec-h">信号 <small>点一下回放它的形成</small></h2><ul class="rail-sigs">${sigs}</ul></section>
        <section class="sec"><h2 class="sec-h">只看一个人</h2><select id="mapPerson" class="btn" style="width:100%"><option value="">全部研究者</option>${people}</select></section>
        <div id="mapPick"></div>
        <p class="note">${fmt(ITEMS_TOTAL - NT.placed)} 条内容没有归入任何主题（关键词规则没匹配上），不在图上。研究 agent 读过之后再上图。</p>
      </aside></div>`;
  }

  // ---------- the map renderer (canvas, frozen positions, replay by day) ----------
  function MapView(host, opts) {
    const cv = document.createElement("canvas");
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", "语义图谱：每个点是一条内容，按主题语义排布");
    host.insertBefore(cv, host.firstChild);
    const ctx = cv.getContext("2d");
    const mini = opts.mode === "mini";
    let W = 0, H = 0, dpr = 1, raf = 0, colors = null;
    const cam = { x: 0, y: 0, k: 1 };
    const st = { day: NDAYS - 1, sel: opts.signal || null, fam: null, person: opts.person || null, focusT: opts.topic ?? null, hover: null, pick: null, playing: 0, pulse: {} };
    const RAD = { paper: 5.2, tweet: 3.4, quote: 3.2, reply: 2.6, retweet: 2.2 };
    const pts = MAP.ix.map((i, k) => ({ i, x: MAP.xy[2 * k], y: MAP.xy[2 * k + 1], r: RAD[ITEMS[i].kind] || 2.6, f: TF[MAP.tp[k]], t: MAP.tp[k], d: IT.day[i], rid: ITEMS[i].r }));
    const ptOf = {}; pts.forEach((p) => { ptOf[p.i] = p; });
    const sigs = SIG.map((s) => ({ s, x: MAP.sig[s.id][0], y: MAP.sig[s.id][1], d: Math.round((Date.parse(s.date) - Date.parse(DAY0)) / DAY), items: [...s.ev, ...s.con].filter((i) => ptOf[i]) }));
    const GC = 24, grid = new Map();
    for (const p of pts) { const k = Math.floor(p.x / GC) + "," + Math.floor(p.y / GC); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const g = (n) => cs.getPropertyValue(n).trim();
      colors = { f: FAM.map((_, fi) => g("--f" + fi)), bg: g("--map-bg"), ink: g("--map-ink"), halo: g("--map-halo"), trig: g("--trigger"), dim: parseFloat(g("--map-dim")) || 0.16, ink3: g("--ink-3") };
    };
    const toS = (x, y) => [(x - cam.x) * cam.k + W / 2, (y - cam.y) * cam.k + H / 2];
    const toW = (sx, sy) => [(sx - W / 2) / cam.k + cam.x, (sy - H / 2) / cam.k + cam.y];
    function fit(box, pad = 40) {
      const [x0, y0, x1, y1] = box;
      const bottom = mini ? 0 : 64;
      cam.k = Math.min((W - pad * 2) / Math.max(40, x1 - x0), (H - pad * 2 - bottom) / Math.max(40, y1 - y0));
      cam.k = Math.max(0.35, Math.min(6, cam.k));
      cam.x = (x0 + x1) / 2; cam.y = (y0 + y1) / 2 + (bottom / 2) / cam.k;
    }
    const bboxOf = (list, extra = []) => {
      const xs = list.map((p) => p.x).concat(extra.map((e) => e[0])), ys = list.map((p) => p.y).concat(extra.map((e) => e[1]));
      return xs.length ? [Math.min(...xs) - 20, Math.min(...ys) - 20, Math.max(...xs) + 20, Math.max(...ys) + 20] : MAP.bounds;
    };
    function home() {
      if (st.sel) { const g = sigs.find((x) => x.s.id === st.sel); if (g) return fit(bboxOf(g.items.map((i) => ptOf[i]), [[g.x, g.y]]), 70); }
      if (st.focusT !== null) {
        const ti = st.focusT, h = MAP.hubs[ti];
        const list = pts.filter((p) => p.t === ti);
        return fit(bboxOf(list, [[h[0] - 60, h[1] - 60], [h[0] + 60, h[1] + 60], ...sigs.filter((g) => g.s.ti === ti).map((g) => [g.x, g.y])]), 30);
      }
      fit(MAP.bounds, mini ? 12 : 24);
    }
    function resize() {
      const r = host.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(10, r.width); H = Math.max(10, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    const draw = () => { if (!raf) raf = requestAnimationFrame(paint); };
    function alphaOf(p) {
      const age = st.day - p.d;
      if (age < 0) return 0;
      let a = mini ? 1 : age <= 28 ? 1 : 0.32;
      if (st.sel) { const g = sigs.find((x) => x.s.id === st.sel); if (!g || !g.items.includes(p.i)) a *= colors.dim; }
      else if (st.focusT !== null && p.t !== st.focusT) a *= 0.22;
      if (st.fam !== null && p.f !== st.fam) a *= colors.dim;
      if (st.person && p.rid !== st.person) a *= colors.dim;
      return a;
    }
    function label(text, x, y, boxes, opt = {}) {
      ctx.font = `${opt.bold ? 600 : 500} ${opt.size || 12}px ${getComputedStyle(document.body).fontFamily}`;
      const w = ctx.measureText(text).width, h = (opt.size || 12) + 4;
      const cands = opt.cands || [[0, 0, "center"]];
      for (const [dx, dy, al] of cands) {
        const lx = al === "left" ? x + dx : al === "right" ? x + dx - w : x + dx - w / 2, ly = y + dy - h / 2;
        const b = [lx - 3, ly - 1, lx + w + 3, ly + h + 1];
        if (b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2) continue;
        if (boxes.some((q) => !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]))) continue;
        boxes.push(b);
        ctx.lineWidth = 3.5; ctx.strokeStyle = colors.halo; ctx.lineJoin = "round"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
        ctx.strokeText(text, lx, ly + h / 2); ctx.fillStyle = opt.color || colors.ink; ctx.fillText(text, lx, ly + h / 2);
        return true;
      }
      return false;
    }
    function paint() {
      raf = 0;
      if (!colors) readColors();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = colors.bg; ctx.fillRect(0, 0, W, H);
      const ks = Math.sqrt(cam.k);
      // community halos (Augur): a soft disc per topic in its family colour
      for (let ti = 0; ti < MAP.hubs.length; ti++) {
        const h = MAP.hubs[ti], any = pts.some((p) => p.t === ti && p.d <= st.day);
        if (!any) continue;
        const [sx, sy] = toS(h[0], h[1]), rr = (h[2] + 26) * cam.k;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr);
        const dimT = (st.focusT !== null && ti !== st.focusT) || (st.fam !== null && TF[ti] !== st.fam) ? 0.35 : 1;
        ctx.globalAlpha = 0.13 * dimT; g.addColorStop(0, colors.f[TF[ti]]); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // evidence lines: content -> signal. Only for the selected or hovered signal, or, while replaying, for a signal
      // in the two weeks before it fires: that is when its content nodes are gathering
      const hov = st.hover && st.hover.sig ? st.hover.sig.s.id : null;
      for (const g of sigs) {
        const on = st.sel === g.s.id || hov === g.s.id;
        const forming = st.playing && st.day >= g.d - 14 && st.day <= g.d + 4;
        const show = on || (!st.sel && (forming || (mini && st.focusT === g.s.ti)));
        if (!show) continue;
        const [gx, gy] = toS(g.x, g.y);
        for (const i of g.items) {
          const p = ptOf[i]; if (p.d > st.day) continue;
          const [px, py] = toS(p.x, p.y), ev = g.s.ev.includes(i);
          ctx.globalAlpha = on ? (ev ? 0.75 : 0.4) : ev ? 0.32 : 0.14;
          ctx.strokeStyle = colors.ink; ctx.lineWidth = on ? (ev ? 1.4 : 0.9) : 0.8;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(gx, gy); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      // content nodes, older first so new ones sit on top
      for (const p of pts) {
        const a = alphaOf(p); if (a <= 0) continue;
        const [sx, sy] = toS(p.x, p.y); if (sx < -10 || sy < -10 || sx > W + 10 || sy > H + 10) continue;
        const r = Math.max(1.4, p.r * ks);
        ctx.globalAlpha = a; ctx.fillStyle = colors.f[p.f];
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
        if (!mini && st.playing && st.day - p.d <= 1) { ctx.strokeStyle = colors.f[p.f]; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, r + 3.5, 0, Math.PI * 2); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      if (st.hover && st.hover.i !== undefined) { const [sx, sy] = toS(st.hover.x, st.hover.y); ctx.strokeStyle = colors.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, st.hover.r * ks + 3, 0, Math.PI * 2); ctx.stroke(); }
      if (st.pick !== null && ptOf[st.pick]) { const p = ptOf[st.pick], [sx, sy] = toS(p.x, p.y); ctx.strokeStyle = colors.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, p.r * ks + 4, 0, Math.PI * 2); ctx.stroke(); }
      // signals: ring, formation arc, filled once fired
      const boxes = [];
      for (const g of sigs) {
        if (mini && st.focusT !== null && g.s.ti !== st.focusT && !st.person) continue;
        if (st.person && !g.s.whoIds.includes(st.person) && !(g.s.ri !== undefined && R[g.s.ri].id === st.person)) continue;
        const [sx, sy] = toS(g.x, g.y); const on = st.sel === g.s.id, faded = st.sel && !on;
        const seen = g.items.filter((i) => ptOf[i].d <= st.day).length, frac = g.items.length ? seen / g.items.length : 1;
        const fired = st.day >= g.d;
        ctx.globalAlpha = faded ? 0.3 : 1;
        if (st.pulse[g.s.id]) {
          const t = (performance.now() - st.pulse[g.s.id]) / 900;
          if (t < 1) { ctx.strokeStyle = colors.trig; ctx.lineWidth = 2; ctx.globalAlpha = 1 - t; ctx.beginPath(); ctx.arc(sx, sy, 9 + t * 22, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; draw(); }
          else delete st.pulse[g.s.id];
        }
        ctx.fillStyle = colors.bg; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = colors.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.stroke();
        if (fired) { ctx.fillStyle = colors.ink; ctx.beginPath(); ctx.arc(sx, sy, 5.5, 0, Math.PI * 2); ctx.fill(); }
        else if (frac > 0) { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy, 5, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke(); }
        if (on) { ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, 13, 0, Math.PI * 2); ctx.stroke(); }
        ctx.globalAlpha = faded ? 0.45 : 1;
        if (!mini || st.focusT === g.s.ti || st.person) label((fired ? "" : "形成中 · ") + g.s.short, sx, sy, boxes, { bold: fired || on, cands: [[14, 0, "left"], [-14, 0, "right"], [0, -18, "center"], [0, 18, "center"]] });
        ctx.globalAlpha = 1;
      }
      // topic labels at the hubs, biggest topics first
      const order = MAP.hubs.map((h, ti) => ti).sort((a, b) => IT.byT[b].length - IT.byT[a].length);
      for (const ti of order) {
        const h = MAP.hubs[ti]; if (!pts.some((p) => p.t === ti && p.d <= st.day)) continue;
        const [sx, sy] = toS(h[0], h[1]);
        const dimT = (st.focusT !== null && ti !== st.focusT) || (st.fam !== null && TF[ti] !== st.fam);
        ctx.globalAlpha = dimT ? 0.55 : 1;
        label(TS[ti], sx, sy, boxes, { bold: st.focusT === ti, size: st.focusT === ti ? 13 : 12, cands: [[0, 0, "center"], [0, -16, "center"], [0, 16, "center"]] });
        ctx.globalAlpha = 1;
      }
      if (opts.onPaint) opts.onPaint(st);
    }
    // hit testing
    function hit(sx, sy) {
      for (const g of sigs) {
        if (mini && st.focusT !== null && g.s.ti !== st.focusT) continue;
        const [gx, gy] = toS(g.x, g.y); if (Math.hypot(gx - sx, gy - sy) <= 11) return { sig: g };
      }
      const [wx, wy] = toW(sx, sy), ks = Math.sqrt(cam.k);
      let best = null, bd = Infinity;
      const cx = Math.floor(wx / GC), cy = Math.floor(wy / GC);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const p of grid.get(cx + dx + "," + (cy + dy)) || []) {
        if (alphaOf(p) < 0.3) continue;
        const [px, py] = toS(p.x, p.y), d = Math.hypot(px - sx, py - sy);
        if (d < Math.max(7, p.r * ks + 3) && d < bd) { bd = d; best = p; }
      }
      return best;
    }
    // pointer: drag to pan, wheel or pinch to zoom
    const ptrs = new Map(); let drag = null, moved = false, pinch = null;
    cv.addEventListener("pointerdown", (e) => {
      cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); moved = false;
      if (ptrs.size === 1) drag = { x: e.offsetX, y: e.offsetY, cx: cam.x, cy: cam.y };
      else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: cam.k }; drag = null; }
    });
    cv.addEventListener("pointermove", (e) => {
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; cam.k = Math.max(0.35, Math.min(8, pinch.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d)); moved = true; draw(); return; }
      if (drag) {
        const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) { moved = true; cv.classList.add("dragging"); hideTip(); }
        if (moved) { cam.x = drag.cx - dx / cam.k; cam.y = drag.cy - dy / cam.k; draw(); }
        return;
      }
      const h = hit(e.offsetX, e.offsetY);
      const same = h && st.hover && (h.sig ? h.sig === st.hover.sig : h === st.hover);
      if (!same) { st.hover = h; draw(); }
      cv.classList.toggle("pointing", !!h);
      if (!h) hideTip();
      else if (h.sig) { const s = h.sig.s; showTip(`<b>${esc(s.short)}</b><br>${esc(s.type)} · ${s.md} · ${esc(s.who)}<br><span class="tm">五道门过了 ${s.pass} 道 · ${h.sig.items.length} 条内容连到这里</span>`, e.clientX, e.clientY); }
      else showTip(itemTip(h.i), e.clientX, e.clientY);
    });
    const end = (e) => {
      ptrs.delete(e.pointerId); cv.classList.remove("dragging");
      if (ptrs.size < 2) pinch = null;
      if (drag && !moved && e.type === "pointerup") { const h = hit(e.offsetX, e.offsetY); if (opts.onClick) opts.onClick(h); }
      drag = null;
    };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    cv.addEventListener("pointerleave", () => { if (!drag) { st.hover = null; hideTip(); draw(); } });
    cv.addEventListener("wheel", (e) => {
      if (mini && !e.ctrlKey && !e.metaKey) return; // let the page scroll past a small map
      e.preventDefault();
      const [wx, wy] = toW(e.offsetX, e.offsetY);
      cam.k = Math.max(0.35, Math.min(8, cam.k * Math.exp(-e.deltaY * 0.0015)));
      cam.x = wx - (e.offsetX - W / 2) / cam.k; cam.y = wy - (e.offsetY - H / 2) / cam.k; draw();
    }, { passive: false });
    const ro = new ResizeObserver(() => { resize(); home(); draw(); });
    ro.observe(host);
    resize(); readColors(); home(); draw();
    return {
      st, draw, home, sigs,
      setDay(d) {
        const prev = st.day; st.day = Math.max(0, Math.min(NDAYS - 1, d));
        if (st.playing) for (const g of sigs) if (prev < g.d && st.day >= g.d) st.pulse[g.s.id] = performance.now();
        draw();
      },
      zoom(f) { cam.k = Math.max(0.35, Math.min(8, cam.k * f)); draw(); },
      recolor() { colors = null; draw(); },
      destroy() { ro.disconnect(); cancelAnimationFrame(raf); },
    };
  }

  // full-page map wiring: replay, selection, rail
  let playTimer = 0;
  function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = 0; } if (mapApi) mapApi.st.playing = 0; const ic = $("#playIcon"); if (ic) ic.innerHTML = '<path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor"/>'; }
  function play(from, to) {
    stopPlay();
    if (!mapApi) return;
    mapApi.st.playing = 1;
    if (from !== undefined) setMapDay(from);
    const ic = $("#playIcon"); if (ic) ic.innerHTML = '<path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor"/>';
    const stop = to ?? NDAYS - 1;
    playTimer = setInterval(() => {
      if (!mapApi || mapApi.st.day >= stop) { stopPlay(); return; }
      setMapDay(mapApi.st.day + 1);
    }, 140);
  }
  function setMapDay(d) {
    if (!mapApi) return;
    mapApi.setDay(d);
    const day = addDays(DAY0, mapApi.st.day);
    const rg = $("#mapRange"); if (rg && +rg.value !== mapApi.st.day) rg.value = mapApi.st.day;
    if (rg) rg.setAttribute("aria-valuetext", day);
    const lab = $("#mapDay"); if (lab) lab.textContent = day;
    updateMapChrome();
  }
  function updateMapChrome() {
    if (!mapApi) return;
    const st = mapApi.st, visible = mapApi.sigs;
    const n = MAP.ix.filter((i) => IT.day[i] <= st.day).length;
    const sel = st.sel ? SIGI[st.sel] : null;
    let t = `<b>语义图谱</b> · ${fmt(n)} 条内容 · 截至 ${addDays(DAY0, st.day)}`;
    if (sel) {
      const g = visible.find((x) => x.s.id === sel.id), seen = g.items.filter((i) => IT.day[i] <= st.day).length;
      t = `<b>${esc(sel.short)}</b> · ${st.day >= g.d ? "已触发" : "形成中"} · ${seen}/${g.items.length} 条内容`;
    }
    $("#mapTitle").innerHTML = t;
    document.querySelectorAll("[data-ring]").forEach((el) => { const g = visible.find((x) => x.s.id === el.dataset.ring); el.classList.toggle("on", st.day >= g.d); });
    document.querySelectorAll('[data-act="msig"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === st.sel)));
    document.querySelectorAll('[data-act="mfam"]').forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.fi === st.fam)));
  }
  function selectSignal(id, replay) {
    if (!mapApi) return;
    mapApi.st.sel = mapApi.st.sel === id && !replay ? null : id;
    mapApi.home(); mapApi.draw();
    const s = SIGI[mapApi.st.sel];
    $("#mapPick").innerHTML = s ? `<div class="card"><h3>${esc(s.short)}</h3><p class="note">${esc(s.object)}</p><p class="note" style="margin-top:6px">${esc(s.type)} · ${s.date} · ${esc(s.who)} · ${stanceHtml(s.stance)}</p>
      <p style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-act="mreplay">回放形成过程</button><a class="btn" href="${hS(s)}">看信号详情</a></p></div>` : "";
    if (s && replay) { const g = mapApi.sigs.find((x) => x.s.id === s.id); play(Math.max(0, g.d - 14), Math.min(NDAYS - 1, g.d + 3)); }
    updateMapChrome();
  }
  function mountMap() {
    const stage = $("#mapStage");
    if (!stage || lazyState !== "ready") { if (lazyState !== "ready") loadLazy(); return; }
    const rg = $("#mapRange"); rg.max = NDAYS - 1;
    const topic = S.t && TI[S.t] !== undefined ? TI[S.t] : null;
    mapApi = MapView(stage, {
      mode: "full", topic, person: null,
      onClick: (h) => {
        if (!h) { if (mapApi.st.pick !== null) { mapApi.st.pick = null; $("#mapPick").innerHTML = ""; mapApi.draw(); } return; }
        if (h.sig) { selectSignal(h.sig.s.id, false); return; }
        mapApi.st.pick = h.i; mapApi.draw();
        $("#mapPick").innerHTML = `<div class="card"><h3>选中的内容</h3>${pickedHtml(h.i)}</div>`;
      },
    });
    const p = new URLSearchParams(location.hash.slice(1));
    if (p.get("r") && RI[p.get("r")] !== undefined) { mapApi.st.person = p.get("r"); $("#mapPerson").value = p.get("r"); mapApi.home(); }
    setMapDay(NDAYS - 1);
    if (S.s && SIGI[S.s]) selectSignal(S.s, true);
  }
  const minis = [];
  function mountMinis() {
    while (minis.length) minis.pop().destroy();
    if (lazyState !== "ready" || !MAP) return;
    document.querySelectorAll(".mini-map").forEach((el) => {
      el.innerHTML = "";
      const ti = el.dataset.ti !== undefined ? +el.dataset.ti : null, rid = el.dataset.rid || null;
      const api = MapView(el, {
        mode: "mini", topic: ti, person: rid,
        onClick: (h) => { if (h && h.sig) go("signals", h.sig.s.id); else if (h) window.open(ITEMS[h.i].url, "_blank", "noopener"); },
      });
      minis.push(api);
    });
  }

  // ---------- render ----------
  function renderChrome() {
    document.querySelectorAll(".nav a").forEach((a) => { if (a.dataset.tab === S.v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const open = SIG.filter(isOpen).length;
    $("#openCount").textContent = open ? String(open) : "";
    $("#status").textContent = `数据截至 ${D[LAST]} · ${R.length} 位研究者 · ${fmt(ITEMS_TOTAL)} 条内容 · ${SIG.length} 个信号 · 份额目前按关键词规则计算，研究 agent 接入后改为模型阅读判断`;
  }
  function render(soft) {
    renderChrome();
    stopPlay();
    if (mapApi) { mapApi.destroy(); mapApi = null; }
    const keep = soft ? { v: view.scrollTop, l: $(".desk-list") ? $(".desk-list").scrollTop : 0, d: $(".desk-detail") ? $(".desk-detail").scrollTop : 0 } : null;
    view.innerHTML = S.v === "overview" ? vOverview() : S.v === "topics" ? vTopics() : S.v === "signals" ? vSignals() : S.v === "people" ? vPeople() : vMap();
    view.classList.toggle("full", S.v === "map" || S.v === "signals");
    if (keep) { view.scrollTop = keep.v; if ($(".desk-list")) $(".desk-list").scrollTop = keep.l; if ($(".desk-detail")) $(".desk-detail").scrollTop = keep.d; }
    else view.scrollTop = 0;
    if (S.v === "map") mountMap();
    mountMinis();
    hideTip();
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
      else if (act === "retry") { lazyState = "idle"; lazyP = null; loadLazy(); render(true); }
      else if (act === "range") { S.range = b.dataset.r; render(true); }
      else if (act === "watch") { toggleWatch(b.dataset.k, b.dataset.id); render(true); }
      else if (act === "fam") { location.hash = hashFor("topics", null, { f: b.dataset.f }); }
      else if (act === "mplay" && mapApi) { if (playTimer) stopPlay(); else play(mapApi.st.day >= NDAYS - 1 ? Math.max(0, Math.min(...mapApi.sigs.map((g) => g.d)) - 21) : undefined); }
      else if (act === "msig") selectSignal(b.dataset.id, true);
      else if (act === "mreplay" && mapApi && mapApi.st.sel) selectSignal(mapApi.st.sel, true);
      else if (act === "mfam" && mapApi) { const fi = +b.dataset.fi; mapApi.st.fam = mapApi.st.fam === fi ? null : fi; mapApi.draw(); updateMapChrome(); }
      else if (act === "zin" && mapApi) mapApi.zoom(1.35);
      else if (act === "zout" && mapApi) mapApi.zoom(1 / 1.35);
      else if (act === "zfit" && mapApi) { mapApi.st.sel = null; mapApi.st.fam = null; $("#mapPick").innerHTML = ""; mapApi.home(); mapApi.draw(); updateMapChrome(); }
      return;
    }
    const sig = e.target.closest(".ch-sig");
    if (sig) { go("signals", sig.dataset.sig); return; }
    const dot = e.target.closest(".strip circle[data-item]");
    if (dot) { const box = $("#picked"); if (box) box.innerHTML = pickedHtml(+dot.dataset.item); return; }
    const jump = e.target.closest("[data-jump]");
    if (jump) { e.preventDefault(); const el = document.getElementById(jump.dataset.jump); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.hash = tr.dataset.href;
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "mapRange") { stopPlay(); setMapDay(+e.target.value); }
    else if (e.target.id === "q") renderResults();
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "mapPerson" && mapApi) { mapApi.st.person = e.target.value || null; mapApi.st.sel = null; mapApi.home(); mapApi.draw(); updateMapChrome(); }
  });
  view.addEventListener("pointermove", (e) => {
    const box = e.target.closest(".chart-box[data-chart]");
    if (box) { chartHover(box, e); return; }
    const dot = e.target.closest(".strip circle[data-item]");
    if (dot && ITEMS) { showTip(itemTip(+dot.dataset.item), e.clientX, e.clientY); return; }
    const cell = e.target.closest("[data-tip]");
    if (cell) { showTip(cell.dataset.tip, e.clientX, e.clientY); return; }
    if (!e.target.closest("canvas")) hideTip();
  });
  view.addEventListener("pointerleave", hideTip);
  view.addEventListener("pointerout", (e) => {
    const box = e.target.closest(".chart-box[data-chart]");
    if (box && !box.contains(e.relatedTarget)) { const g = box.querySelector(".hov"); if (g) g.setAttribute("visibility", "hidden"); hideTip(); }
  });
  $("#themeBtn").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("atlas-theme", t); } catch (e) { /* ignore */ }
    if (mapApi) mapApi.recolor();
    minis.forEach((m) => m.recolor());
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

  // search: ⌘K or /
  const sw = $("#switcher"), qi = $("#q"), res = $("#results");
  let swSel = 0, swItems = [];
  function openSwitcher() { sw.hidden = false; qi.value = ""; renderResults(); qi.focus(); }
  function closeSwitcher() { sw.hidden = true; }
  function renderResults() {
    const q = qi.value.trim().toLowerCase();
    const all = [
      ...T.map((t, ti) => ({ label: TZ[ti], kind: "主题 · " + FAM[TF[ti]].label, h: hT(ti), k: (TZ[ti] + " " + TS[ti] + " " + t.label + " " + t.id).toLowerCase() })),
      ...SIG.map((s) => ({ label: s.short, kind: "信号 · " + s.md, h: hS(s), k: (s.short + " " + s.object + " " + s.who + " " + TZ[s.ti]).toLowerCase() })),
      ...R.filter((r) => total(r)).map((r) => ({ label: r.name, kind: "研究者", h: hashFor("people", r.id), k: (r.name + " " + (r.x_handle || "") + " " + (r.grp || "")).toLowerCase() })),
    ];
    swItems = (q ? all.filter((x) => x.k.includes(q)) : all.filter((x) => x.kind.startsWith("信号"))).slice(0, 12);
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
    if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button" || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "/") { e.preventDefault(); openSwitcher(); }
    else if (S.v === "map" && e.key === " " && mapApi) { e.preventDefault(); $('[data-act="mplay"]').click(); }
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
  window.__atlas = { S, ready: performance.now() - t0, signals: SIG.length, lazy: () => lazyState, map: () => mapApi };
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => loadLazy(), { timeout: 4000 });
})();
