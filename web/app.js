/* Atlas · 观 — Obsidian-style shell over the researcher-attention tracker.
 * One state snapshot (window.ATLAS, produced by scripts/export_atlas.py) projected as:
 *   graph (global, time-scrubbable) · notes (one per researcher / topic / signal)
 *   · local graph · properties · backlinks · quick switcher.
 */
(() => {
  "use strict";
  const A = window.ATLAS;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const unesc = (s) => String(s ?? "").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&");

  // ---------- indexes ----------
  const R = new Map(A.researchers.map((r) => [r.id, r]));
  const T = new Map(A.topics.map((t) => [t.id, t]));
  const SIG = new Map(A.signals.map((s) => [s.signal_id, s]));
  const DATES = A.dates;
  const SIGNAL_TYPE = {
    focus_shift: "注意力转向", new_direction_paper: "新方向论文", topic_convergence: "主题汇聚",
    new_term: "新术语", term_burst: "新术语爆发",
  };
  const KIND = { tweet: "原创", reply: "回复", quote: "引用", retweet: "转推", paper: "论文" };

  const LAB = /google|deepmind|openai|anthropic|meta|frontier|xai|microsoft|nvidia|databricks|aws|amazon|apple/;
  const ACAD = /berkeley|cmu|stanford|mit|cornell|nyu|princeton|academia|biu|uw|harvard|mila|oxford|cais|eth|tsinghua/;
  function category(grp) {
    const g = (grp || "").toLowerCase();
    if (g.includes("independent")) return "indie";
    if (LAB.test(g)) return "lab";
    if (ACAD.test(g)) return "acad";
    return "other";
  }
  const CAT_LABEL = { lab: "大厂 / 前沿实验室", acad: "学术", indie: "独立研究者", other: "创业公司 / 其他" };

  const itemsByR = new Map();
  const itemsByTopic = new Map();
  for (const it of A.items) {
    if (!itemsByR.has(it.r)) itemsByR.set(it.r, []);
    itemsByR.get(it.r).push(it);
    for (const [tp] of it.topics) {
      if (!itemsByTopic.has(tp)) itemsByTopic.set(tp, []);
      itemsByTopic.get(tp).push(it);
    }
  }
  const ITEM = new Map(A.items.map((it) => [it.id, it]));

  // attention[date][rid][topic] = {s, sr, sb, n}
  const ATT = {};
  for (const d of DATES) {
    const m = {};
    for (const [rid, tp, s, sr, sb, n] of A.attention[d]) {
      (m[rid] ||= {})[tp] = { s, sr, sb, n };
    }
    // p = share of this researcher's attention on the topic (sums to 1 per researcher), so prolific
    // posters don't connect to every topic; edges and thresholds use p, not the raw decayed score.
    for (const rid in m) {
      const tot = Object.values(m[rid]).reduce((a, v) => a + v.s, 0) || 1;
      for (const tp in m[rid]) m[rid][tp].p = m[rid][tp].s / tot;
    }
    ATT[d] = m;
  }

  // ---------- state ----------
  const S = {
    dateIdx: DATES.length - 1,
    tabs: [],           // note ids open as tabs
    active: "inbox",    // "inbox" | "graph" | a note id
    back: [], fwd: [],  // exploration trail (like a browser / ResearchRabbit's rabbit-hole)
    selected: null,     // node id highlighted in graph / right pane
    hover: null,
    thr: 0.12,
    orphans: false,
    playing: null,
  };
  const date = () => DATES[S.dateIdx];
  const dateEnd = () => date() + "T23:59:59Z";

  // ---------- node identity ----------
  // note ids: r:<rid>  t:<topic>  s:<signal_id>
  function nodeInfo(id) {
    const [k, ...rest] = id.split(":");
    const key = rest.join(":");
    if (k === "r") { const r = R.get(key); return r && { type: "r", id, key, title: r.name, obj: r }; }
    if (k === "t") { const t = T.get(key); return t && { type: "t", id, key, title: t.label, obj: t }; }
    if (k === "s") { const s = SIG.get(key); return s && { type: "s", id, key, title: s.title, obj: s }; }
    return null;
  }
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function colorOf(info) {
    if (!info) return css("--muted");
    if (info.type === "t") return css("--topic");
    if (info.type === "s") return css("--amber");
    return css("--c-" + category(info.obj.grp));
  }
  const link = (id, label) => `<a class="wikilink" data-open="${esc(id)}">${esc(label ?? nodeInfo(id)?.title ?? id)}</a>`;

  // ---------- graph model for the current date ----------
  const nodeCache = new Map();
  let G = { nodes: [], links: [], adj: new Map() };

  function itemsUpTo(rid) {
    const arr = itemsByR.get(rid) || [];
    const end = dateEnd();
    let n = 0;
    for (const it of arr) if (it.t <= end) n++;
    return n;
  }

  function buildGraph() {
    const d = date();
    const show = {
      r: $("#fResearchers").checked, t: $("#fTopics").checked, s: $("#fSignals").checked,
      m: $("#fMentions").checked,
    };
    const nodes = [], links = [];
    const want = (id, extra) => {
      let n = nodeCache.get(id);
      if (!n) {
        n = { id, info: nodeInfo(id) };
        // seed new nodes near the centre, topics on a ring, so first layout is stable
        const a = Math.random() * Math.PI * 2, rr = id.startsWith("t:") ? 140 : 260 * Math.random();
        n.x = Math.cos(a) * rr; n.y = Math.sin(a) * rr;
        nodeCache.set(id, n);
      }
      Object.assign(n, extra);
      nodes.push(n);
      return n;
    };

    const topicMass = {};
    for (const rid in ATT[d]) for (const tp in ATT[d][rid]) {
      const v = ATT[d][rid][tp];
      if (v.p >= S.thr) topicMass[tp] = (topicMass[tp] || 0) + v.p;
    }
    if (show.t) for (const t of A.topics) want("t:" + t.id, { r: 4 + Math.sqrt(topicMass[t.id] || 0) * 6, mass: topicMass[t.id] || 0 });
    if (show.r) for (const r of A.researchers) {
      const n = itemsUpTo(r.id);
      want("r:" + r.id, { r: 3 + Math.min(9, Math.sqrt(n) * 0.45), items: n });
    }
    const present = new Set(nodes.map((n) => n.id));

    if (show.r && show.t) for (const rid in ATT[d]) for (const tp in ATT[d][rid]) {
      const v = ATT[d][rid][tp];
      if (v.p < S.thr) continue;
      links.push({ source: "r:" + rid, target: "t:" + tp, w: v.p, delta: v.sr - v.sb, kind: "att" });
    }
    if (show.r && show.m) {
      const end = dateEnd();
      for (const l of A.links) {
        const n = l.items.filter((iid) => (ITEM.get(iid)?.t || "") <= end).length;
        if (n > 0) links.push({ source: "r:" + l.a, target: "r:" + l.b, w: n, kind: "mention" });
      }
    }
    if (show.s) for (const s of A.signals) {
      if (s.as_of > d) continue;
      const sid = "s:" + s.signal_id;
      want(sid, { r: 7 });
      present.add(sid);
      const targets = new Set();
      if (s.researcher_id) targets.add("r:" + s.researcher_id);
      if (s.topic) targets.add("t:" + s.topic);
      if (s.type === "topic_convergence") for (const e of s.evidence) targets.add("r:" + e.researcher);
      for (const t of targets) links.push({ source: sid, target: t, w: 1, kind: "sig", fresh: s.as_of === d });
    }

    const ok = links.filter((l) => present.has(l.source) && present.has(l.target));
    let adj = new Map(nodes.map((n) => [n.id, new Set()]));
    for (const l of ok) { adj.get(l.source).add(l.target); adj.get(l.target).add(l.source); }
    let keep = nodes;
    if (!$("#fOrphans").checked) keep = nodes.filter((n) => adj.get(n.id).size > 0 || n.id === S.selected);
    G = { nodes: keep, links: ok, adj };
  }

  // ---------- force simulation ----------
  const canvas = $("#graph");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, DPR = window.devicePixelRatio || 1;
  let zoomT = d3.zoomIdentity;
  const sim = d3.forceSimulation()
    .force("charge", d3.forceManyBody().strength((n) => (n.id.startsWith("t:") ? -420 : -60)).distanceMax(700))
    .force("link", d3.forceLink().id((n) => n.id)
      .distance((l) => (l.kind === "att" ? 110 - Math.min(60, l.w * 100) : l.kind === "sig" ? 40 : 90))
      .strength((l) => (l.kind === "att" ? Math.min(0.9, 0.1 + l.w * 1.2) : l.kind === "sig" ? 0.6 : 0.05)))
    .force("collide", d3.forceCollide((n) => n.r + (n.id.startsWith("t:") ? 14 : 4)).strength(0.9))
    .force("x", d3.forceX(0).strength(0.035))
    .force("y", d3.forceY(0).strength(0.035))
    .alphaDecay(0.03)
    .on("tick", draw);

  function applyGraph(alpha = 0.35) {
    buildGraph();
    sim.nodes(G.nodes);
    sim.force("link").links(G.links.map((l) => ({ ...l })));
    // keep our own link list (with string ids) for drawing; d3 mutates copies
    G.simLinks = sim.force("link").links();
    sim.alpha(alpha).restart();
    renderLegend();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    W = rect.width; H = rect.height; DPR = window.devicePixelRatio || 1;
    canvas.width = W * DPR; canvas.height = H * DPR;
    draw();
  }

  function focusSet() {
    const f = S.hover || S.selected;
    if (!f || !G.adj.has(f)) return null;
    const s = new Set(G.adj.get(f)); s.add(f);
    return s;
  }

  function draw() {
    if (!W) return;
    const col = {
      edge: css("--edge"), hi: css("--edge-hi"), amber: css("--amber"), up: css("--up"),
      text: css("--text"), muted: css("--muted"), bg: css("--bg"),
    };
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.translate(W / 2 + zoomT.x, H / 2 + zoomT.y);
    ctx.scale(zoomT.k, zoomT.k);
    const fs = focusSet();
    const deltaMode = $("#fDelta").checked;

    for (const l of G.simLinks || []) {
      const a = l.source, b = l.target;
      const on = fs && fs.has(a.id) && fs.has(b.id) && (a.id === (S.hover || S.selected) || b.id === (S.hover || S.selected));
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      let stroke = col.edge, width = 0.6;
      if (l.kind === "att") width = 0.5 + l.w * 3.5;
      if (l.kind === "mention") { width = 0.5 + Math.min(3, l.w * 0.4); ctx.setLineDash([2, 3]); }
      if (l.kind === "sig") { stroke = col.amber; ctx.globalAlpha = 0.5; ctx.setLineDash([4, 3]); }
      if (deltaMode && l.kind === "att" && l.delta > 0.08) { stroke = col.up; ctx.globalAlpha = Math.min(1, 0.3 + l.delta * 2); }
      if (fs) ctx.globalAlpha = on ? 1 : 0.06;
      if (on && l.kind !== "sig") stroke = col.hi;
      ctx.strokeStyle = stroke; ctx.lineWidth = width / Math.sqrt(zoomT.k);
      ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }

    const showLabels = $("#fLabels").checked;
    for (const n of G.nodes) {
      const dim = fs && !fs.has(n.id);
      ctx.globalAlpha = dim ? 0.12 : 1;
      ctx.fillStyle = colorOf(n.info);
      ctx.beginPath();
      if (n.id.startsWith("s:")) {
        const r = n.r; ctx.moveTo(n.x, n.y - r); ctx.lineTo(n.x + r, n.y); ctx.lineTo(n.x, n.y + r); ctx.lineTo(n.x - r, n.y); ctx.closePath();
      } else ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      if (n.id === S.selected) { ctx.lineWidth = 2 / zoomT.k; ctx.strokeStyle = col.text; ctx.stroke(); }
      if (n.id.startsWith("s:") && n.info.obj.as_of === date()) {
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = col.amber; ctx.lineWidth = 1.5 / zoomT.k; ctx.stroke();
      }
    }
    // labels last so they sit above everything
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (const n of G.nodes) {
      const isT = n.id.startsWith("t:"), isS = n.id.startsWith("s:");
      const focus = fs && fs.has(n.id);
      const auto = showLabels && (isT ? n.mass > 0 : isS ? zoomT.k > 1.1 : (n.r > 7 || zoomT.k > 1.5));
      if (!(focus || (!fs && auto))) continue;
      const fsz = (isT ? 12 : 11) / Math.max(0.8, Math.sqrt(zoomT.k));
      ctx.font = `${isT ? 600 : 400} ${fsz}px ${css("--font")}`;
      let label = n.info.title;
      if (isS) label = SIGNAL_TYPE[n.info.obj.type] || n.info.obj.type;
      ctx.globalAlpha = fs && !focus ? 0.1 : isT || focus ? 0.95 : 0.7;
      ctx.lineWidth = 3 / zoomT.k; ctx.strokeStyle = col.bg; ctx.strokeText(label, n.x, n.y + n.r + 3);
      ctx.fillStyle = isT ? col.text : col.muted;
      if (focus) ctx.fillStyle = col.text;
      ctx.fillText(label, n.x, n.y + n.r + 3);
    }
    ctx.globalAlpha = 1;
  }

  function toGraph(ev) {
    const rect = canvas.getBoundingClientRect();
    const [x, y] = zoomT.invert([ev.clientX - rect.left - W / 2, ev.clientY - rect.top - H / 2]);
    return { x, y };
  }
  function hit(ev) {
    const p = toGraph(ev);
    let best = null, bd = Infinity;
    for (const n of G.nodes) {
      const d = Math.hypot(n.x - p.x, n.y - p.y);
      if (d < n.r + 5 / zoomT.k && d < bd) { best = n; bd = d; }
    }
    return best;
  }

  const zoom = d3.zoom().scaleExtent([0.2, 6]).on("zoom", (e) => { zoomT = e.transform; draw(); });
  const drag = d3.drag()
    .subject((ev) => hit(ev.sourceEvent))
    .on("start", (ev) => { canvas.classList.add("dragging"); if (!ev.active) sim.alphaTarget(0.2).restart(); ev.subject.fx = ev.subject.x; ev.subject.fy = ev.subject.y; })
    .on("drag", (ev) => { const p = toGraph(ev.sourceEvent); ev.subject.fx = p.x; ev.subject.fy = p.y; })
    .on("end", (ev) => { canvas.classList.remove("dragging"); if (!ev.active) sim.alphaTarget(0); ev.subject.fx = null; ev.subject.fy = null; });
  d3.select(canvas).call(drag).call(zoom).on("dblclick.zoom", null);

  canvas.addEventListener("mousemove", (ev) => {
    const n = hit(ev);
    const id = n ? n.id : null;
    if (id !== S.hover) { S.hover = id; canvas.style.cursor = id ? "pointer" : "grab"; draw(); }
  });
  canvas.addEventListener("mouseleave", () => { S.hover = null; draw(); });
  canvas.addEventListener("click", (ev) => {
    const n = hit(ev);
    if (!n) { S.selected = null; renderSide(); draw(); return; }
    select(n.id);
  });
  canvas.addEventListener("dblclick", (ev) => { const n = hit(ev); if (n) openNote(n.id); });

  function select(id) {
    S.selected = id;
    renderSide();
    renderTree();
    draw();
    writeHash();
  }

  function renderLegend() {
    const cats = ["lab", "acad", "indie", "other"];
    $("#legend").innerHTML =
      cats.map((c) => `<div><span class="dot" style="background:${css("--c-" + c)}"></span>${CAT_LABEL[c]}</div>`).join("") +
      `<div><span class="dot" style="background:${css("--topic")}"></span>主题（大小 = 当天关注强度）</div>` +
      `<div><span class="dot diamond" style="background:${css("--amber")}"></span>信号</div>` +
      `<div class="muted">${G.nodes.length} 节点 · ${G.links.length} 连线</div>`;
  }

  // ---------- notes ----------
  function attOf(rid, d = date()) { return (ATT[d] && ATT[d][rid]) || {}; }
  function deltaCell(now, base) {
    const dlt = now - base;
    const cls = dlt > 0.05 ? "delta-up" : dlt < -0.05 ? "delta-down" : "delta-flat";
    return `<span class="${cls}">${dlt >= 0 ? "+" : ""}${Math.round(dlt * 100)}pt</span>`;
  }

  function feedHTML(items, limit = 30) {
    const end = dateEnd();
    const past = items.filter((it) => it.t <= end).slice().reverse();
    const shown = past.slice(0, limit);
    const rows = shown.map((it) => `
      <div class="feed-item">
        <div class="feed-meta">
          <span>${it.t.slice(0, 10)}</span>
          <span class="kind ${it.kind}">${KIND[it.kind] || it.kind}</span>
          ${link("r:" + it.r)}
          ${it.topics.map(([tp]) => `<span class="tagchip" data-open="t:${tp}">${esc(T.get(tp)?.label || tp)}</span>`).join(" ")}
          ${it.likes ? `<span>♥ ${it.likes}</span>` : ""}
          <a href="${esc(it.url)}" target="_blank" rel="noopener">原文 ↗</a>
        </div>
        <div class="feed-text">${esc(unesc(it.text))}</div>
      </div>`).join("");
    const more = past.length > limit ? `<div class="more" data-more="${limit + 50}">再显示 ${Math.min(50, past.length - limit)} 条（共 ${past.length}）</div>` : "";
    return `<div class="feed">${rows || '<p class="muted">截至这一天还没有内容。</p>'}${more}</div>`;
  }

  function lineChart(series, opts = {}) {
    // series: [{label, color, values:[...] aligned to DATES}]
    const w = 680, h = 170, m = { l: 34, r: 22, t: 8, b: 20 };
    const x = d3.scalePoint().domain(DATES).range([m.l, w - m.r]);
    const ymax = opts.ymax ?? (d3.max(series, (s) => d3.max(s.values)) || 1);
    const y = d3.scaleLinear().domain([0, ymax]).nice().range([h - m.b, m.t]);
    const line = d3.line().x((_, i) => x(DATES[i])).y((v) => y(v)).curve(d3.curveMonotoneX);
    const ticks = DATES.filter((_, i) => i % 7 === 0);
    const cx = x(date());
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      ${y.ticks(4).map((t) => `<g><line x1="${m.l}" x2="${w - m.r}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${m.l - 6}" y="${y(t) + 3}" text-anchor="end">${opts.pct ? Math.round(t * 100) + "%" : t}</text></g>`).join("")}
      ${ticks.map((d) => `<text x="${x(d)}" y="${h - 5}" text-anchor="middle">${d.slice(5)}</text>`).join("")}
      <line x1="${cx}" x2="${cx}" y1="${m.t}" y2="${h - m.b}" stroke="var(--amber)" stroke-dasharray="3 3"/>
      ${series.map((s) => `<path d="${line(s.values)}" fill="none" stroke="${s.color}" stroke-width="1.8" opacity=".9"/>`).join("")}
    </svg>
    <div class="chart-legend">${series.map((s) => `<span><i class="dot" style="background:${s.color}"></i>${s.label}</span>`).join("")}</div>`;
  }
  const PALETTE = () => [css("--accent"), css("--c-lab"), css("--c-acad"), css("--amber"), css("--c-indie"), css("--c-other")];

  function signalsFor(pred) {
    return A.signals.filter(pred).map((s) => `
      <div class="callout ${s.as_of > date() ? "future" : ""}">
        <div class="c-title">◆ ${SIGNAL_TYPE[s.type] || s.type} · ${s.as_of}</div>
        ${link("s:" + s.signal_id, s.title)}
        <p class="muted">${esc(s.why)}</p>
      </div>`).join("") || '<p class="muted">暂无信号。</p>';
  }

  function noteResearcher(r) {
    const att = attOf(r.id);
    const rows = Object.entries(att).sort((a, b) => b[1].s - a[1].s).slice(0, 8);
    const maxS = Math.max(0.0001, ...rows.map(([, v]) => Math.max(v.sr, v.sb)));
    const bars = rows.map(([tp, v]) => `
      <div>${link("t:" + tp, T.get(tp)?.label)}</div>
      <div class="bar" title="近 7 天占比 ${Math.round(v.sr * 100)}%，56 天基线 ${Math.round(v.sb * 100)}%">
        <div class="now" style="width:${(v.sr / maxS) * 100}%"></div>
        <div class="base" style="left:${(v.sb / maxS) * 100}%"></div>
      </div>
      <div>${deltaCell(v.sr, v.sb)}</div>`).join("");

    // evolution of the researcher's top topics across all snapshots
    const tot = {};
    for (const d of DATES) for (const [tp, v] of Object.entries(attOf(r.id, d))) tot[tp] = (tot[tp] || 0) + v.s;
    const top = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([tp]) => tp);
    const pal = PALETTE();
    const series = top.map((tp, i) => ({ label: T.get(tp)?.label || tp, color: pal[i % pal.length], values: DATES.map((d) => attOf(r.id, d)[tp]?.p || 0) }));

    const peers = A.links.filter((l) => l.a === r.id || l.b === r.id).sort((a, b) => b.n - a.n)
      .map((l) => `${link("r:" + (l.a === r.id ? l.b : l.a))} <span class="count">${l.n}</span>`).join(" · ");
    const c = r.counts || {};
    return `
      <h1>${esc(r.name)}</h1>
      <div class="subtitle">${esc(CAT_LABEL[category(r.grp)])} · ${esc(r.grp)} · ${esc(r.area)}</div>
      <div class="prop-table">
        <div class="k">X</div><div>${r.x_handle ? `<a class="wikilink" href="https://x.com/${esc(r.x_handle)}" target="_blank">@${esc(r.x_handle)}</a>` : "—"}</div>
        <div class="k">arXiv 署名</div><div>${esc(r.arxiv_name || "—")}</div>
        <div class="k">已采集</div><div>${Object.entries(c).map(([k, v]) => `${KIND[k] || k} ${v}`).join(" · ") || "无"}</div>
      </div>
      <h2>${date()} 的注意力分布 <span class="muted">（条 = 近 7 天，竖线 = 56 天基线）</span></h2>
      ${rows.length ? `<div class="bars">${bars}</div>` : '<p class="muted">这一天没有足够内容计算注意力。</p>'}
      <h2>注意力演变 <span class="muted">（各主题占其注意力的比例）</span></h2>
      ${series.length ? lineChart(series, { pct: true }) : '<p class="muted">无数据。</p>'}
      <h2>信号</h2>
      ${signalsFor((s) => s.researcher_id === r.id || (s.type === "topic_convergence" && s.evidence.some((e) => e.researcher === r.id)))}
      <h2>互动的研究者</h2>
      <p>${peers || '<span class="muted">没有和其他被追踪研究者的 @ 互动。</span>'}</p>
      <h2>动态 <span class="muted">（截至 ${date()}）</span></h2>
      <div data-feed="r:${esc(r.id)}">${feedHTML(itemsByR.get(r.id) || [])}</div>`;
  }

  function noteTopic(t) {
    const d = date();
    const rows = [];
    for (const rid in ATT[d]) { const v = ATT[d][rid][t.id]; if (v && v.p >= 0.05) rows.push([rid, v]); }
    rows.sort((a, b) => b[1].p - a[1].p);
    const maxS = Math.max(0.0001, ...rows.map(([, v]) => Math.max(v.sr, v.sb)));
    const bars = rows.slice(0, 15).map(([rid, v]) => `
      <div>${link("r:" + rid)}</div>
      <div class="bar"><div class="now" style="width:${(v.sr / maxS) * 100}%"></div><div class="base" style="left:${(v.sb / maxS) * 100}%"></div></div>
      <div>${deltaCell(v.sr, v.sb)}</div>`).join("");
    const count = DATES.map((dd) => Object.values(ATT[dd]).filter((m) => (m[t.id]?.p || 0) >= S.thr).length);
    return `
      <h1>${esc(t.label)}</h1>
      <div class="subtitle">主题 · <code>${esc(t.id)}</code></div>
      <h2>${d} 谁在关注 <span class="muted">（近 7 天占比 vs 56 天基线）</span></h2>
      ${rows.length ? `<div class="bars">${bars}</div>` : '<p class="muted">这一天没有人显著关注这个主题。</p>'}
      <h2>关注人数演变 <span class="muted">（该主题占其注意力 ≥ ${Math.round(S.thr * 100)}%）</span></h2>
      ${lineChart([{ label: "关注人数", color: css("--accent"), values: count }])}
      <h2>信号</h2>
      ${signalsFor((s) => s.topic === t.id)}
      <h2>相关内容 <span class="muted">（截至 ${d}）</span></h2>
      <div data-feed="t:${esc(t.id)}">${feedHTML(itemsByTopic.get(t.id) || [])}</div>`;
  }

  function noteSignal(s) {
    const ev = s.evidence.map((e) => `
      <div class="feed-item">
        <div class="feed-meta"><span>${esc(e.date)}</span><span class="kind ${e.kind}">${KIND[e.kind] || e.kind}</span>${link("r:" + e.researcher)}<a href="${esc(e.url)}" target="_blank" rel="noopener">原文 ↗</a></div>
        <div class="feed-text">${esc(unesc(e.snippet))}</div>
      </div>`).join("");
    return `
      <h1>${esc(s.title)}</h1>
      <div class="subtitle">◆ ${SIGNAL_TYPE[s.type] || s.type} · ${s.as_of} · 分数 ${s.score}</div>
      <div class="prop-table">
        <div class="k">类型</div><div>${SIGNAL_TYPE[s.type] || s.type}</div>
        <div class="k">研究者</div><div>${s.researcher_id ? link("r:" + s.researcher_id) : "多人"}</div>
        <div class="k">主题</div><div>${s.topic ? link("t:" + s.topic) : "—"}</div>
        <div class="k">触发日期</div><div><a class="wikilink" data-date="${s.as_of}">${s.as_of}</a></div>
      </div>
      <div class="callout"><div class="c-title">为什么值得注意</div>${esc(s.why)}</div>
      ${s.next_action ? `<div class="callout ok"><div class="c-title">下一步核实</div>${esc(s.next_action)}</div>` : ""}
      <h2>证据 <span class="muted">${s.evidence.length} 条</span></h2>
      <div class="feed">${ev}</div>`;
  }

  function renderNote() {
    const el = $("#noteView");
    const info = nodeInfo(S.active);
    if (!info) { el.innerHTML = ""; return; }
    const body = info.type === "r" ? noteResearcher(info.obj) : info.type === "t" ? noteTopic(info.obj) : noteSignal(info.obj);
    el.innerHTML = `<article class="note">${body}</article>`;
  }

  // ---------- right sidebar: local graph, properties, backlinks ----------
  const isNote = (id) => id !== "graph" && id !== "inbox";
  function focusId() { return isNote(S.active) ? S.active : S.selected; }

  function backlinksOf(id) {
    const info = nodeInfo(id);
    if (!info) return [];
    const out = [];
    const d = date();
    if (info.type === "r") {
      for (const s of A.signals) if (s.as_of <= d && (s.researcher_id === info.key || s.evidence.some((e) => e.researcher === info.key)))
        out.push({ id: "s:" + s.signal_id, ctx: s.why });
      for (const l of A.links) if (l.a === info.key || l.b === info.key) {
        const other = l.a === info.key ? l.b : l.a;
        const sample = l.items.map((i) => ITEM.get(i)).find((it) => it && it.r === other) || ITEM.get(l.items[0]);
        out.push({ id: "r:" + other, ctx: `${l.n} 次 @ 互动 · ${unesc(sample?.text || "").slice(0, 90)}` });
      }
    } else if (info.type === "t") {
      for (const s of A.signals) if (s.as_of <= d && s.topic === info.key) out.push({ id: "s:" + s.signal_id, ctx: s.why });
      const rows = [];
      for (const rid in ATT[d]) { const v = ATT[d][rid][info.key]; if (v && v.p >= S.thr) rows.push([rid, v]); }
      rows.sort((a, b) => b[1].p - a[1].p);
      for (const [rid, v] of rows) out.push({ id: "r:" + rid, ctx: `占其注意力 ${Math.round(v.p * 100)}% · 近 7 天 ${Math.round(v.sr * 100)}%（基线 ${Math.round(v.sb * 100)}%）` });
    } else {
      const s = info.obj;
      for (const o of A.signals) if (o !== s && ((s.topic && o.topic === s.topic) || (s.researcher_id && o.researcher_id === s.researcher_id)))
        out.push({ id: "s:" + o.signal_id, ctx: `${o.as_of} · ${o.title}` });
    }
    return out;
  }

  function renderSide() {
    const id = focusId();
    const info = id && nodeInfo(id);
    const props = $("#props"), bl = $("#backlinks");
    if (!info) {
      props.innerHTML = `<div class="muted">点选图上的节点，或用 ⌘K 打开一条笔记。</div>`;
      bl.innerHTML = ""; $("#blCount").textContent = "";
      drawLocal(null);
      return;
    }
    const row = (k, v) => `<div class="row"><span class="k">${k}</span><span>${v}</span></div>`;
    let p = row("类型", { r: "研究者", t: "主题", s: "信号" }[info.type]) + row("名称", link(id));
    if (info.type === "r") {
      const r = info.obj, att = attOf(r.id);
      const topTp = Object.entries(att).sort((a, b) => b[1].s - a[1].s)[0];
      p += row("机构", esc(r.grp)) + row("截至当天内容", itemsUpTo(r.id)) + row("当天主关注", topTp ? link("t:" + topTp[0]) : "—");
    } else if (info.type === "t") {
      const n = Object.values(ATT[date()]).filter((m) => (m[info.key]?.p || 0) >= S.thr).length;
      p += row("当天关注人数", n) + row("历史内容", (itemsByTopic.get(info.key) || []).length);
    } else {
      p += row("日期", info.obj.as_of) + row("分数", info.obj.score) + row("证据", info.obj.evidence.length + " 条");
    }
    if (!isNote(S.active)) p += `<div class="row"><span></span><a class="wikilink" data-open="${esc(id)}">打开笔记</a></div>`;
    props.innerHTML = p;
    const links = backlinksOf(id);
    $("#blCount").textContent = links.length || "";
    bl.innerHTML = links.map((l) => `<div class="bl" data-open="${esc(l.id)}"><div class="bl-title">${esc(nodeInfo(l.id)?.title || l.id)}</div><div class="bl-ctx">${esc(l.ctx)}</div></div>`).join("")
      || '<div class="muted" style="padding:0 6px">没有反向链接。</div>';
    drawLocal(id);
  }

  const lc = $("#localGraph"), lctx = lc.getContext("2d");
  let localNodes = [];
  function drawLocal(id) {
    const w = lc.clientWidth, h = lc.clientHeight, dpr = window.devicePixelRatio || 1;
    lc.width = w * dpr; lc.height = h * dpr;
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.clearRect(0, 0, w, h);
    localNodes = [];
    if (!id || !G.adj.has(id)) {
      lctx.fillStyle = css("--faint"); lctx.font = `11px ${css("--font")}`; lctx.textAlign = "center";
      lctx.fillText(id ? "当前图谱设置下该节点不可见" : "", w / 2, h / 2);
      return;
    }
    const nb = [...G.adj.get(id)];
    const cx = w / 2, cy = h / 2, rad = Math.min(w, h) / 2 - 26;
    localNodes.push({ id, x: cx, y: cy, r: 7 });
    nb.forEach((nid, i) => {
      const a = (i / nb.length) * Math.PI * 2 - Math.PI / 2;
      localNodes.push({ id: nid, x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad, r: 4.5 });
    });
    lctx.strokeStyle = css("--edge-hi"); lctx.lineWidth = 0.8; lctx.globalAlpha = 0.5;
    for (const n of localNodes.slice(1)) { lctx.beginPath(); lctx.moveTo(cx, cy); lctx.lineTo(n.x, n.y); lctx.stroke(); }
    lctx.globalAlpha = 1;
    lctx.font = `10px ${css("--font")}`; lctx.textAlign = "center"; lctx.textBaseline = "top";
    for (const n of localNodes) {
      const info = nodeInfo(n.id);
      lctx.fillStyle = colorOf(info);
      lctx.beginPath(); lctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); lctx.fill();
      lctx.fillStyle = n.id === id ? css("--text") : css("--muted");
      let label = info.type === "s" ? SIGNAL_TYPE[info.obj.type] : info.title;
      if (nb.length > 14 && n.id !== id) label = label.length > 8 ? label.slice(0, 8) + "…" : label;
      lctx.fillText(label, n.x, n.y + n.r + 2);
    }
  }
  lc.addEventListener("click", (ev) => {
    const r = lc.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    const n = localNodes.find((n) => Math.hypot(n.x - x, n.y - y) < n.r + 6);
    if (n) (!isNote(S.active) ? select(n.id) : openNote(n.id));
  });

  // ---------- vault tree ----------
  function renderTree() {
    const cur = focusId();
    const leaf = (id, label, color, extra = "", diamond = false) =>
      `<div class="leaf ${id === cur ? "active" : ""}" data-open="${esc(id)}"><span class="dot ${diamond ? "diamond" : ""}" style="background:${color}"></span><span>${esc(label)}</span>${extra}</div>`;
    const open = (k) => ($("#tree").dataset.init ? ($(`#tree details[data-k="${k}"]`)?.open ? "open" : "") : (k === "sig" || k === "topics" ? "open" : ""));
    const d = date();
    const sigs = A.signals.slice().reverse().map((s) =>
      leaf("s:" + s.signal_id, `${s.as_of.slice(5)} ${s.title}`, css("--amber"), "", true).replace('class="leaf', `class="leaf${s.as_of > d ? " muted" : ""}`)).join("");
    const mass = {};
    for (const rid in ATT[d]) for (const tp in ATT[d][rid]) if (ATT[d][rid][tp].p >= S.thr) mass[tp] = (mass[tp] || 0) + 1;
    const topics = A.topics.slice().sort((a, b) => (mass[b.id] || 0) - (mass[a.id] || 0))
      .map((t) => leaf("t:" + t.id, t.label, css("--topic"), `<span class="count" style="margin-left:auto">${mass[t.id] || ""}</span>`)).join("");
    const groups = {};
    for (const r of A.researchers) (groups[category(r.grp)] ||= []).push(r);
    const people = ["lab", "acad", "indie", "other"].filter((c) => groups[c]).map((c) => `
      <details data-k="cat-${c}" ${open("cat-" + c)}><summary><span>${CAT_LABEL[c]}</span><span class="count">${groups[c].length}</span></summary>
        ${groups[c].sort((a, b) => a.name.localeCompare(b.name)).map((r) => leaf("r:" + r.id, r.name, css("--c-" + c), `<span class="count" style="margin-left:auto">${(r.counts?.tweet || 0) + (r.counts?.reply || 0) + (r.counts?.quote || 0) + (r.counts?.retweet || 0) + (r.counts?.paper || 0) || ""}</span>`)).join("")}
      </details>`).join("");
    $("#tree").innerHTML = `
      <details data-k="sig" ${open("sig")}><summary><span>信号</span><span class="count">${A.signals.length}</span></summary>${sigs}</details>
      <details data-k="topics" ${open("topics")}><summary><span>主题</span><span class="count">${A.topics.length}</span></summary>${topics}</details>
      <details data-k="people" ${open("people") || (!$("#tree").dataset.init ? "open" : "")}><summary><span>研究者</span><span class="count">${A.researchers.length}</span></summary>${people}</details>`;
    $("#tree").dataset.init = "1";
  }


  // ---------- inbox: signals as a triage queue + topic radar ----------
  // Pattern borrowed from Feedly's Emerging Trends table (growth / size labels, sparkline,
  // evidence on demand) and from alert triage tools: each signal gets a verdict, which is
  // exactly the labelled set the tracker needs for its false-positive / false-negative review.
  const JKEY = "atlas-judgements-v1";
  let JUDGE = {};
  try { JUDGE = JSON.parse(localStorage.getItem(JKEY) || "{}"); } catch { JUDGE = {}; }
  const VERDICT = { tp: "真信号", fp: "误报", unsure: "待核实" };
  function judge(sid, v) {
    if (JUDGE[sid]?.v === v) delete JUDGE[sid];
    else JUDGE[sid] = { v, at: new Date().toISOString() };
    try { localStorage.setItem(JKEY, JSON.stringify(JUDGE)); } catch {}
    renderTabs();
    const st = $("#inboxView").scrollTop; renderInbox(); $("#inboxView").scrollTop = st;
  }
  async function copyJudgements() {
    const out = A.signals.filter((s) => JUDGE[s.signal_id]).map((s) => ({ signal_id: s.signal_id, verdict: JUDGE[s.signal_id].v, judged_at: JUDGE[s.signal_id].at }));
    try { await navigator.clipboard.writeText(JSON.stringify(out, null, 2)); $("#copyJudge").textContent = `已复制 ${out.length} 条`; }
    catch { $("#copyJudge").textContent = "复制失败"; }
  }

  function spark(values, mark, w = 120, h = 26) {
    const max = Math.max(...values, 1e-9);
    const x = (i) => (i / (values.length - 1)) * (w - 2) + 1;
    const y = (v) => h - 2 - (v / max) * (h - 4);
    const pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    const m = mark >= 0 ? `<line x1="${x(mark)}" x2="${x(mark)}" y1="0" y2="${h}" stroke="var(--amber)" stroke-dasharray="2 2"/>` : "";
    const c = S.dateIdx;
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${m}<line x1="${x(c)}" x2="${x(c)}" y1="0" y2="${h}" stroke="var(--faint)"/><polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="1.5"/></svg>`;
  }
  // how many researchers have this topic as >= thr of their attention, per snapshot
  const topicSeries = (tp) => DATES.map((d) => Object.values(ATT[d]).filter((m) => (m[tp]?.p || 0) >= S.thr).length);
  const shareSeries = (rid, tp) => DATES.map((d) => ATT[d][rid]?.[tp]?.p || 0);

  function growthLabel(series, i) {
    // last 7 snapshots vs the 21 before them (both ending at the current date)
    const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
    const recent = avg(series.slice(Math.max(0, i - 6), i + 1));
    const base = avg(series.slice(Math.max(0, i - 27), Math.max(0, i - 6)));
    const g = base > 0 ? recent / base - 1 : recent > 0 ? Infinity : 0;
    if (g === Infinity || g >= 1) return ["爆发", "g-hot", g];
    if (g >= 0.25) return ["上升", "g-up", g];
    if (g <= -0.25) return ["降温", "g-down", g];
    return ["平稳", "g-flat", g];
  }
  const sizeLabel = (n) => (n >= 7 ? "主流" : n >= 3 ? "成形" : n >= 1 ? "小众" : "—");
  const pct = (g) => (g === Infinity ? "新出现" : `${g >= 0 ? "+" : ""}${Math.round(g * 100)}%`);

  function renderInbox() {
    const d = date();
    const sigs = A.signals.slice().sort((a, b) => b.as_of.localeCompare(a.as_of) || b.score - a.score);
    const counts = { tp: 0, fp: 0, unsure: 0 };
    for (const s of sigs) if (JUDGE[s.signal_id]) counts[JUDGE[s.signal_id].v]++;
    const open = sigs.length - counts.tp - counts.fp - counts.unsure;
    const maxScore = Math.max(...sigs.map((s) => s.score));
    const rows = sigs.map((s) => {
      const j = JUDGE[s.signal_id]?.v;
      const series = s.researcher_id ? shareSeries(s.researcher_id, s.topic) : topicSeries(s.topic);
      const future = s.as_of > d;
      const btn = (v, label) => `<button class="vbtn ${j === v ? "on " + v : ""}" data-judge="${v}" data-sid="${esc(s.signal_id)}">${label}</button>`;
      const ev = s.evidence.map((e) => `<div class="ev"><span class="muted">${esc(e.date)} · ${KIND[e.kind] || e.kind} ·</span> ${link("r:" + e.researcher)} <a href="${esc(e.url)}" target="_blank" rel="noopener">原文 ↗</a><div>${esc(unesc(e.snippet))}</div></div>`).join("");
      return `
        <div class="sig-row ${j ? "judged" : ""} ${future ? "future" : ""}" data-expand="${esc(s.signal_id)}">
          <div class="sig-date">${s.as_of.slice(5)}</div>
          <div class="sig-main">
            <div class="sig-type">◆ ${SIGNAL_TYPE[s.type] || s.type}${future ? ' <span class="muted">· 晚于当前日期</span>' : ""}</div>
            ${link("s:" + s.signal_id, s.title)}
            <div class="sig-why">${esc(s.why)}</div>
          </div>
          <div class="sig-spark" title="${s.researcher_id ? "该主题占其注意力比例" : "关注该主题的人数"}；琥珀线 = 触发日">${spark(series, DATES.indexOf(s.as_of))}</div>
          <div class="sig-score"><div class="bar"><div class="now" style="width:${(s.score / maxScore) * 100}%"></div></div><span class="muted">${s.score} · 证据 ${s.evidence.length}</span></div>
          <div class="sig-verdict">${btn("tp", "真")}${btn("fp", "误报")}${btn("unsure", "?")}</div>
        </div>
        <div class="sig-ev hidden" id="ev-${esc(s.signal_id)}">${ev}${s.next_action ? `<div class="callout ok"><div class="c-title">下一步核实</div>${esc(s.next_action)}</div>` : ""}</div>`;
    }).join("");

    const radar = A.topics.map((t) => {
      const ser = topicSeries(t.id);
      const [label, cls, g] = growthLabel(ser, S.dateIdx);
      return { t, ser, label, cls, g, n: ser[S.dateIdx] };
    }).sort((a, b) => (b.g === a.g ? b.n - a.n : (b.g === Infinity ? 1e9 : b.g) - (a.g === Infinity ? 1e9 : a.g)));
    const radarRows = radar.map((r) => `
      <div class="rd-row">
        <div>${link("t:" + r.t.id, r.t.label)}</div>
        <div>${spark(r.ser, -1, 140, 24)}</div>
        <div><span class="glabel ${r.cls}">${r.label}</span> <span class="muted mono">${pct(r.g)}</span></div>
        <div><span class="mono">${r.n}</span> <span class="muted">人 · ${sizeLabel(r.n)}</span></div>
      </div>`).join("");

    $("#inboxView").innerHTML = `
      <article class="note wide">
        <h1>信号收件箱</h1>
        <div class="subtitle">截至 ${d} · ${sigs.length} 个信号 · 待判定 ${open} · 真信号 ${counts.tp} · 误报 ${counts.fp} · 待核实 ${counts.unsure}
          <button class="icon-btn" id="copyJudge" title="复制判定结果（JSON），可回写 tracker 做误报分析">复制判定 JSON</button></div>
        <div class="sig-list">${rows}</div>
        <p class="muted small">点一行展开证据原文。判定只保存在这台浏览器里，用「复制判定 JSON」带走。</p>
        <h2>主题雷达 <span class="muted">（最近 7 天 vs 之前 21 天的关注人数；人数 = 该主题占其注意力 ≥ ${Math.round(S.thr * 100)}%）</span></h2>
        <div class="rd-head"><span>主题</span><span>关注人数走势</span><span>变化</span><span>当前规模</span></div>
        <div class="radar">${radarRows}</div>
      </article>`;
  }

  // ---------- tabs ----------
  function openNote(id) {
    if (!nodeInfo(id)) return;
    if (!S.tabs.includes(id)) { S.tabs.push(id); if (S.tabs.length > 8) S.tabs.shift(); }
    go(id);
  }
  // every view change goes through go() so ← / → can retrace the path
  function go(id, { record = true } = {}) {
    if (record && id !== S.active) { S.back.push(S.active); S.fwd = []; }
    if (isNote(id) && !S.tabs.includes(id)) { S.tabs.push(id); if (S.tabs.length > 8) S.tabs.shift(); }
    S.active = id;
    if (isNote(id)) S.selected = id;
    renderAll();
    $("#noteView").scrollTop = 0;
  }
  function step(dir) {
    const from = dir < 0 ? S.back : S.fwd, to = dir < 0 ? S.fwd : S.back;
    while (from.length) {
      const id = from.pop();
      if (!isNote(id) || nodeInfo(id)) { to.push(S.active); go(id, { record: false }); return; }
    }
  }
  function closeTab(id) {
    const i = S.tabs.indexOf(id);
    S.tabs.splice(i, 1);
    if (S.active === id) S.active = S.tabs[Math.max(0, i - 1)] || "graph";
    S.back = S.back.filter((x) => x !== id); S.fwd = S.fwd.filter((x) => x !== id);
    renderAll();
  }
  function renderTabs() {
    const tab = (id, title, closable) =>
      `<div class="tab ${S.active === id ? "active" : ""}" data-tab="${esc(id)}"><span class="t-title">${esc(title)}</span>${closable ? `<span class="x" data-close="${esc(id)}">✕</span>` : ""}</div>`;
    const nav = `<span class="tab-nav"><button class="icon-btn" data-step="-1" ${S.back.length ? "" : "disabled"} title="后退 (⌥[)">←</button><button class="icon-btn" data-step="1" ${S.fwd.length ? "" : "disabled"} title="前进 (⌥])">→</button></span>`;
    const open = A.signals.filter((x) => !JUDGE[x.signal_id]).length;
    $("#tabs").innerHTML = nav + tab("inbox", `◆ 信号收件箱${open ? " · " + open : ""}`, false) + tab("graph", "◎ 图谱", false) + S.tabs.map((id) => tab(id, nodeInfo(id)?.title || id, true)).join("");
  }

  function renderAll() {
    renderTabs();
    const g = S.active === "graph", ib = S.active === "inbox";
    $("#graphView").classList.toggle("hidden", !g);
    $("#inboxView").classList.toggle("hidden", !ib);
    $("#noteView").classList.toggle("hidden", g || ib);
    if (g) resize(); else if (ib) renderInbox(); else renderNote();
    renderSide();
    renderTree();
    writeHash();
  }

  // ---------- timeline ----------
  const slider = $("#dateSlider");
  slider.max = DATES.length - 1;
  function setDate(i, { relayout = true } = {}) {
    S.dateIdx = Math.max(0, Math.min(DATES.length - 1, i));
    slider.value = S.dateIdx;
    const d = date();
    const fired = A.signals.filter((s) => s.as_of === d);
    $("#dateLabel").textContent = d + (fired.length ? ` ◆${fired.length}` : "");
    if (relayout) applyGraph(0.25);
    if (isNote(S.active)) {
      const st = $("#noteView").scrollTop; renderNote(); $("#noteView").scrollTop = st;
    } else if (S.active === "inbox") {
      const st = $("#inboxView").scrollTop; renderInbox(); $("#inboxView").scrollTop = st;
    }
    renderSide();
    renderTree();
    writeHash();
  }
  slider.addEventListener("input", () => setDate(+slider.value));
  function renderTrackSignals() {
    $("#trackSignals").innerHTML = A.signals.map((s) => {
      const i = DATES.indexOf(s.as_of);
      if (i < 0) return "";
      return `<i style="left:${(i / (DATES.length - 1)) * 100}%" title="${esc(s.as_of + " " + s.title)}" data-sig="${esc(s.signal_id)}"></i>`;
    }).join("");
  }
  $("#play").addEventListener("click", () => {
    if (S.playing) { clearInterval(S.playing); S.playing = null; $("#play").textContent = "▶"; return; }
    if (S.dateIdx >= DATES.length - 1) setDate(0);
    $("#play").textContent = "❚❚";
    S.playing = setInterval(() => {
      if (S.dateIdx >= DATES.length - 1) { clearInterval(S.playing); S.playing = null; $("#play").textContent = "▶"; return; }
      setDate(S.dateIdx + 1);
    }, 700);
  });

  // ---------- quick switcher ----------
  const ALL = [
    ...A.researchers.map((r) => ({ id: "r:" + r.id, title: r.name, sub: "研究者 · " + r.grp, hay: (r.name + " " + r.x_handle + " " + r.grp + " " + r.area).toLowerCase() })),
    ...A.topics.map((t) => ({ id: "t:" + t.id, title: t.label, sub: "主题", hay: (t.label + " " + t.id).toLowerCase() })),
    ...A.signals.map((s) => ({ id: "s:" + s.signal_id, title: s.title, sub: "信号 · " + s.as_of, hay: (s.title + " " + s.type + " " + SIGNAL_TYPE[s.type]).toLowerCase() })),
  ];
  let swSel = 0, swList = [];
  function fuzzy(hay, q) {
    let i = 0;
    for (const ch of q) { i = hay.indexOf(ch, i); if (i < 0) return false; i++; }
    return true;
  }
  function renderSwitcher() {
    const q = $("#switcherInput").value.trim().toLowerCase();
    swList = (q ? ALL.filter((x) => x.hay.includes(q)).concat(ALL.filter((x) => !x.hay.includes(q) && fuzzy(x.hay, q))) : ALL).slice(0, 40);
    swSel = Math.min(swSel, Math.max(0, swList.length - 1));
    $("#switcherList").innerHTML = swList.map((x, i) =>
      `<li class="${i === swSel ? "sel" : ""}" data-i="${i}"><span class="dot ${x.id.startsWith("s:") ? "diamond" : ""}" style="background:${colorOf(nodeInfo(x.id))}"></span>${esc(x.title)}<span class="s-sub">${esc(x.sub)}</span></li>`).join("");
    $("#switcherList .sel")?.scrollIntoView({ block: "nearest" });
  }
  function openSwitcher() { $("#switcher").classList.remove("hidden"); $("#switcherInput").value = ""; swSel = 0; renderSwitcher(); $("#switcherInput").focus(); }
  function closeSwitcher() { $("#switcher").classList.add("hidden"); }
  $("#openSwitcher").addEventListener("click", openSwitcher);
  $("#switcherInput").addEventListener("input", () => { swSel = 0; renderSwitcher(); });
  $("#switcherInput").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { swSel = Math.min(swList.length - 1, swSel + 1); renderSwitcher(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { swSel = Math.max(0, swSel - 1); renderSwitcher(); e.preventDefault(); }
    else if (e.key === "Enter" && swList[swSel]) { closeSwitcher(); openNote(swList[swSel].id); }
    else if (e.key === "Escape") closeSwitcher();
  });
  $("#switcher").addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (li) { closeSwitcher(); openNote(swList[+li.dataset.i].id); }
    else if (e.target.id === "switcher") closeSwitcher();
  });
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "o")) { e.preventDefault(); openSwitcher(); }
    if (e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight" && e.altKey) setDate(S.dateIdx + 1);
    if (e.key === "ArrowLeft" && e.altKey) setDate(S.dateIdx - 1);
    if (e.key === "g" && !e.metaKey && !e.ctrlKey) go("graph");
    if (e.key === "i" && !e.metaKey && !e.ctrlKey) go("inbox");
    if (e.altKey && (e.code === "BracketLeft" || e.key === "[")) step(-1);
    if (e.altKey && (e.code === "BracketRight" || e.key === "]")) step(1);
    if (e.key === "f" && !e.metaKey && !e.ctrlKey && S.active === "graph") fit();
  });

  // ---------- global delegated clicks ----------
  document.addEventListener("click", (e) => {
    const close = e.target.closest("[data-close]");
    if (close) { e.stopPropagation(); closeTab(close.dataset.close); return; }
    const tab = e.target.closest("[data-tab]");
    if (tab) { go(tab.dataset.tab); return; }
    const st = e.target.closest("[data-step]");
    if (st) { step(+st.dataset.step); return; }
    const jb = e.target.closest("[data-judge]");
    if (jb) { judge(jb.dataset.sid, jb.dataset.judge); return; }
    const ex = e.target.closest("[data-expand]");
    if (ex && !e.target.closest("a,button")) { const r = $(`#ev-${CSS.escape(ex.dataset.expand)}`); if (r) r.classList.toggle("hidden"); return; }
    if (e.target.closest("#copyJudge")) { copyJudgements(); return; }
    const sig = e.target.closest("[data-sig]");
    if (sig) { const s = SIG.get(sig.dataset.sig); setDate(DATES.indexOf(s.as_of)); openNote("s:" + s.signal_id); return; }
    const dt = e.target.closest("[data-date]");
    if (dt) { setDate(DATES.indexOf(dt.dataset.date)); return; }
    const more = e.target.closest("[data-more]");
    if (more) {
      const host = more.closest("[data-feed]"); const fid = host.dataset.feed; const k = fid.slice(2);
      host.innerHTML = feedHTML(fid.startsWith("r:") ? itemsByR.get(k) || [] : itemsByTopic.get(k) || [], +more.dataset.more);
      return;
    }
    const op = e.target.closest("[data-open]");
    if (op) {
      e.preventDefault();
      // inside the tree while on the graph tab: select + highlight; elsewhere: open the note
      if (!isNote(S.active) && op.closest("#tree")) select(op.dataset.open);
      else openNote(op.dataset.open);
    }
  });
  document.addEventListener("dblclick", (e) => {
    const leaf = e.target.closest("#tree [data-open]");
    if (leaf) openNote(leaf.dataset.open);
  });

  // ---------- settings ----------
  $("#thrVal").textContent = Math.round(S.thr * 100) + "%";
  $("#threshold").addEventListener("input", (e) => { S.thr = +e.target.value; $("#thrVal").textContent = Math.round(S.thr * 100) + "%"; applyGraph(0.3); renderSide(); });
  for (const id of ["fResearchers", "fTopics", "fSignals", "fMentions", "fOrphans"]) $("#" + id).addEventListener("change", () => { applyGraph(0.5); renderSide(); });
  for (const id of ["fLabels", "fDelta"]) $("#" + id).addEventListener("change", draw);

  // ---------- theme + splitters ----------
  const savedTheme = localStorage.getItem("atlas-theme");
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;
  $("#themeToggle").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t; localStorage.setItem("atlas-theme", t);
    renderAll(); renderLegend(); draw();
  });
  for (const sp of document.querySelectorAll(".splitter")) {
    sp.addEventListener("pointerdown", (e) => {
      sp.setPointerCapture(e.pointerId);
      const side = sp.dataset.side;
      const move = (ev) => {
        const w = side === "left" ? ev.clientX : window.innerWidth - ev.clientX;
        document.documentElement.style.setProperty(side === "left" ? "--left-w" : "--right-w", Math.max(180, Math.min(520, w)) + "px");
        resize(); drawLocal(focusId());
      };
      const up = () => { sp.removeEventListener("pointermove", move); sp.removeEventListener("pointerup", up); };
      sp.addEventListener("pointermove", move); sp.addEventListener("pointerup", up);
    });
  }
  window.addEventListener("resize", () => { resize(); drawLocal(focusId()); });
  new ResizeObserver(() => { if (S.active === "graph") resize(); }).observe($("#graphView"));

  function fit(ms = 600) {
    if (!G.nodes.length || !W) return;
    const xs = G.nodes.map((n) => n.x), ys = G.nodes.map((n) => n.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.min(2.5, 0.9 * Math.min(W / (x1 - x0 + 60), H / (y1 - y0 + 60)));
    const t = d3.zoomIdentity.translate(-k * (x0 + x1) / 2, -k * (y0 + y1) / 2).scale(k);
    d3.select(canvas).transition().duration(ms).call(zoom.transform, t);
  }

  // ---------- URL hash (shareable state) ----------
  function writeHash() {
    const p = new URLSearchParams();
    p.set("d", date());
    if (S.active !== "graph") p.set("n", S.active);
    else if (S.selected) p.set("sel", S.selected);
    history.replaceState(null, "", "#" + p.toString());
  }
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    const d = p.get("d");
    if (d && DATES.includes(d)) S.dateIdx = DATES.indexOf(d);
    if (p.get("sel") && nodeInfo(p.get("sel"))) S.selected = p.get("sel");
    return p.get("n");
  }

  // ---------- boot ----------
  $("#snapshotLabel").textContent = `${A.items.length} 条内容 · ${A.researchers.length} 人 · ${DATES[0]} → ${DATES[DATES.length - 1]}`;
  const startNote = readHash();
  slider.value = S.dateIdx;
  renderTrackSignals();
  setDate(S.dateIdx, { relayout: false });
  applyGraph(1);
  // settle the first layout before showing it, so the page doesn't open on a jumble
  sim.stop(); for (let i = 0; i < 260; i++) sim.tick(); sim.alpha(0.05).restart();
  if (startNote && nodeInfo(startNote)) openNote(startNote);
  else { if (startNote === "graph" || (!startNote && S.selected)) S.active = "graph"; renderAll(); }
  requestAnimationFrame(() => { resize(); fit(0); });
  window.__atlas = { S, G: () => G, setDate, openNote, select, fit, go };
})();
