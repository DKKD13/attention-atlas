/* Atlas v0.9: reads the research agent's own graph (people pages, direction pages, watchlist, signals, journal).
   Field names and fixed words follow the agent's 「概念和字段」 (v1, tentative); see docs/FIELDS.md.
   Atlas judges nothing itself: every stage, depth, stance and priority shown here is a word the agent wrote.
   The look is written down in .interface-design/system.md. Blocks a host may restyle carry a data-block name (docs/PLUGIN.md). */
(() => {
  "use strict";
  const view = document.getElementById("view");
  const G = window.ATLAS_GRAPH, NO_MAP = !window.ATLAS_GMAP;  // 图谱那一份数据没载入：其余页面照常，只有图谱页说明一句
  const M = window.ATLAS_GMAP || { points: [], hubs: [], anchors: [], edges: [], families: [], fam: [], bounds: [0, 0, 100, 100] };
  if (!G) { view.innerHTML = '<p class="empty"><b>数据没有载入</b>请刷新页面再试一次。</p>'; return; }

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const DAY = 864e5;
  const addDays = (d, n) => new Date(Date.parse(d.slice(0, 10)) + n * DAY).toISOString().slice(0, 10);
  const cut = (t, n) => { t = String(t || ""); return t.length > n ? t.slice(0, n) + "…" : t; };
  const uniq = (a) => [...new Set(a)];
  const plain = (t) => String(t || "").replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*|`/g, "");
  // timeline lines mark paper titles as *italic*: render them, or drop the marks where the text is cut short
  const itx = (t) => esc(t).replace(/\*([^*\n]+)\*/g, "<i>$1</i>");
  const noIt = (t) => String(t || "").replace(/\*([^*\n]+)\*/g, "$1");
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const mins = (m) => (typeof m !== "number" ? "" : m >= 60 ? `${Math.floor(m / 60)} 小时 ${Math.round(m % 60)} 分` : `${Math.round(m)} 分`);
  // icons are drawn, not typed: a glyph from a font looks different on every system
  const svg = (d, s = 12) => `<svg width="${s}" height="${s}" viewBox="0 0 12 12" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ICON = { x: svg("M2.5 2.5l7 7m0-7l-7 7"), check: svg("M2.5 6.2l2.2 2.2 4.8-5", 10), back: svg("M7.5 2L3.5 6l4 4"), ask: svg("M3 9l6-6M4.5 3H9v4.5"), moved: svg("M2 6h8M7 3l3 3-3 3"), plus: svg("M6 2v8M2 6h8", 14), minus: svg("M2 6h8", 14), fit: svg("M2 4.5V2h2.5M7.5 2H10v2.5M10 7.5V10H7.5M4.5 10H2V7.5", 14), up: svg("M6 10V2M2.5 5.5L6 2l3.5 3.5", 14), doc: svg("M3 1.5h4l2 2v7H3zM4.5 6h3M4.5 8h3") };

  // ---------- the agent's fixed words (概念和字段, v1) ----------
  const DEPTHS = ["顺口一提", "给出看法", "亲自测过", "正在做", "发了论文或代码"];
  const STATES = ["刚出现", "扩散中", "已成默认", "退潮"];
  const OUTSIDE = ["未见", "刚开始", "已广泛"];
  // the same stages in the page's plain words; the agent's own words stay in its sentences and in 说明
  const IN_NAME = { 刚出现: "刚出现", 扩散中: "在扩散", 已成默认: "已成默认", 退潮: "在退潮" };
  const OUT_NAME = { 未见: "没人讲", 刚开始: "刚开始讲", 已广泛: "已讲开" };
  const inText = (w) => "研究圈" + (IN_NAME[w] || w), outText = (w) => "外部" + (OUT_NAME[w] || w);
  const STC = { 支持: "sup", 质疑: "dbt", 否定: "neg", 探索: "neu", 告知: "neu", 跑题: "off" };
  const STANCE_KEYS = [["sup", "支持"], ["neu", "探索 / 告知"], ["dbt", "质疑"], ["neg", "否定"], ["none", "没写立场"]];
  const stCls = (w) => STC[w] || "none";
  const PREFIX = { x: "X 帖子", bsky: "Bluesky 帖子", arxiv: "研究者署名的论文", gh: "研究者的 GitHub 仓库", blog: "研究者个人博客", hf: "Hugging Face 每日论文榜（只有题名）", lab: "实验室论文（只有题名）", rel: "开源仓库发版", a: "文章：媒体、通讯、实验室博客或分析师", t: "技术博主的拆解文章", h: "研究者的历史帖子（档案）" };
  const ROLE_TIP = { 做的人: "亲手做技术的人", 拆的人: "亲手把别人的技术拆开看的人", 官方表态: "创始人和高管：只作为事件标记，不计入研究判断" };
  const GLOSS = {
    圈内状态: "研究圈走到哪一步：刚出现、在扩散、已成默认、在退潮。agent 看完全圈的材料后判。",
    外部世界: "外部讲到哪一步：没人讲、刚开始讲、已讲开。外部指分析师、投资机构和科技媒体，只限当前覆盖的来源。",
    深度: "一个人在这件事上花了多少真实精力：顺口一提 / 给出看法 / 亲自测过 / 正在做 / 发了论文或代码。",
    立场: "支持 / 质疑 / 否定 / 探索 / 告知 / 跑题。关注不等于看好。",
    信号: "agent 正式发出的结论：它认为证据已经够了。它自己的门槛是至少两条相互独立的一手技术出处、工程协议可以核对，而且比外部覆盖更早。",
    观察: "agent 觉得可能在变、还在跟的事，写了现在有什么证据、还差什么。证据够了才会升格成信号。",
  };
  const ID_RX = /^(x|bsky|arxiv|gh|blog|hf|lab|rel|a|t|h):/;
  const idTip = (id) => (PREFIX[id.split(":")[0]] || "来源") + "。编号 " + id + "，和档案里的相同";

  // ---------- data ----------
  const O = G.objects, P = G.people, WL = G.watchlist || [], SG = G.signals || [];
  const OI = Object.fromEntries(O.map((o, i) => [o.id, i])), PI = Object.fromEntries(P.map((p, i) => [p.id, i]));
  const FAMS = M.families || [], FAM_OF = O.map((o, i) => (M.fam && M.fam[i] !== undefined ? M.fam[i] : -1));
  const short = (o) => (o.index && o.index.short) || o.title;
  // the agent's one-line state of an object is the bold head of its index line; the rest is that day's bookkeeping
  // (what it did not count), which stays in 日志 → 图谱总览页
  const oLine = (o) => {
    const l = (o.index && o.index.line) || "", m = l.match(/^\*\*(.+?)\*\*/);
    const t = m ? m[1].replace(/[。.\s]+$/, "") : l.split(/今日|今天/)[0].replace(/[；;，,。\s]+$/, "");
    return t === o.state ? "" : t;
  };
  const RUN_DATE = ((G.label || "").match(/\d{4}-\d{2}-\d{2}/) || [""])[0];
  const maxDate = (a) => a.filter(Boolean).reduce((m, d) => (d > m ? d : m), "");
  // ---------- plain-language rewrites by Atlas (web/data/reader.js), shown above the agent's own text ----------
  const RD = window.ATLAS_READER && window.ATLAS_READER.label === G.label ? window.ATLAS_READER : null;
  const WRITERS = RD ? RD.writers : [];
  const arr = (x) => (Array.isArray(x) ? x : []), str = (x) => (typeof x === "string" ? x : "");
  WL.forEach((w, k) => {
    w.k = k;
    w.active = /^\d+$/.test(w.num || "") && !/基线/.test(w.group);  // 1. 2. … are the agent's active items; A. B. … its reading queue; its baselines (基线) are numbered apart
    const c = RD && RD.cards[w.num];
    w.rd = c && c.src_title === w.title ? c : null;  // a rewrite made for another title is never shown
    if (w.rd) w.objects = uniq([...w.objects, ...arr(w.rd.objects).filter((id) => OI[id] !== undefined)]);
    w.added = ((w.fields["加入"] || "").match(/\d{4}-\d{2}-\d{2}/) || [""])[0];
  });
  const ACTIVE = WL.filter((w) => w.active);
  // where each signal stands: how far the research circle has taken it (圈内) and how much the outside has covered it (外部).
  // reader.js carries Atlas's reading of the agent's stage sentences for this graph; without it, the fixed word that
  // starts the linked direction's stage fields is used and everything else stays unplaced.
  const STAGE = RD && RD.stage ? RD.stage : null;
  const CMP_DAY = ((STAGE && STAGE.compared_with) || "").slice(5);  // the older graph the placements were compared with, as "12-02"
  ACTIVE.forEach((w) => {
    const s = STAGE && STAGE.items[w.num];
    const o = w.objects.map((id) => O[OI[id]]).find((x) => x && (x.state || x.outside));
    w.st = s ? { in: s.inside || null, out: s.outside || null, inq: str(s.inside_quote), outq: str(s.outside_quote), read: s.how === "read", why: str(s.why), fromItem: s.from === "item", was: s.was || null }
      : o ? { in: o.state || null, out: o.outside || null, inq: o.state_text || "", outq: o.outside_text || "", read: false, why: "" }
        : { in: null, out: null, inq: "", outq: "", read: false, why: w.objects.length ? "它所属的技术方向页还没写阶段" : "它还没有归到哪个技术方向上" };
  });
  // priority is the agent's own word, and Atlas does not re-rank. The agent wrote it in the heading of the group it filed the
  // item under ("高优先：…", "…（中优先，2026-12-27）"), or in the bracket that ends the item's title ("…（低优先）"), or as a
  // clause of the item's 加入 line ("…；高优先。"). An item without such a word stays in 其他.
  const PRI = [["high", "高优先"], ["mid", "中优先"], ["other", "其他"]];
  const PRI_AT = [[(w) => w.group, /(?:^|（)((?:中高|高|中|低)优先)/], [(w) => w.title, /（((?:中高|高|中|低)优先)）\s*$/], [(w) => w.fields["加入"], /[；;]\s*((?:中高|高|中|低)优先)\s*[。；;]/]];
  WL.forEach((w) => {
    w.priText = PRI_AT.reduce((got, [from, rx]) => got || ((from(w) || "").match(rx) || [])[1] || "", "");
    w.pri = w.priText === "高优先" ? "high" : /^中/.test(w.priText) ? "mid" : "other";
  });
  const priName = (k) => (PRI.find((x) => x[0] === k) || PRI[2])[1];
  const priOf = (w) => w.priText || priName(w.pri);  // the chip shows the agent's word where it wrote one ("中高优先", "低优先")
  O.forEach((o, i) => {
    o.i = i; o.fam = FAM_OF[i];
    o.last = maxDate(o.timeline.map((t) => t.date));
    o.watch = WL.map((w, k) => (w.objects.includes(o.id) ? k : -1)).filter((k) => k >= 0);
    o.sigs = SG.filter((s) => (s.objects || []).includes(o.id));
    o.counts = { sup: 0, neu: 0, dbt: 0, neg: 0, off: 0, none: 0 };
    o.timeline.forEach((t) => { o.counts[stCls(t.stances[0])]++; });
    o.people = [];
  });
  P.forEach((p) => {
    p.objs = uniq(p.attention.flatMap((a) => a.objects || [])).filter((id) => OI[id] !== undefined);
    p.onTimeline = [];
  });
  O.forEach((o) => o.timeline.forEach((t, ti) => (t.people || []).forEach((pid) => { if (PI[pid] !== undefined) P[PI[pid]].onTimeline.push([o.i, ti]); })));
  P.forEach((p) => uniq([...p.objs, ...p.onTimeline.map(([oi]) => O[oi].id)]).forEach((id) => O[OI[id]].people.push(p.id)));
  O.forEach((o) => { o.people = uniq(o.people); });
  const AS_OF = RUN_DATE || maxDate(O.map((o) => o.last));
  // run records from the goal-agent page (data/runs.js): how much each finished run read, split by who is speaking
  const RUNS = ((window.ATLAS_RUNS || {}).runs || []).filter((r) => r.done && typeof r.read === "number" && typeof r.date === "string");  // 没写日期的一次运行不能当记录用
  const RUN = RUNS.find((r) => r.label === G.label) || null;
  const LAYERS = [["researchers", "研究者", "名单内研究者自己发的帖子、论文和代码"], ["field", "研究圈", "名单外的一手和深度材料：实验室博客、技术拆解、各实验室的论文和榜单"], ["outside", "外部", "研究圈以外的人怎么说：分析师、投资机构、科技媒体"]];

  // what the user marks in this browser: my picks (我的自选) and verdicts on the agent's signals
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep in memory */ } };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const MINE = Object.assign({ o: [], p: [] }, load("atlas-mine-v1", {}));
  const VERD = load("atlas-verdicts-v2", {});
  const VL = { tp: "真信号", fp: "误报", unsure: "待核实" };
  const mine = (k, id) => MINE[k].includes(id);
  function toggleMine(k, id) { MINE[k] = mine(k, id) ? MINE[k].filter((x) => x !== id) : [...MINE[k], id]; store("atlas-mine-v1", MINE); }
  let WRITER = load("atlas-writer", "");
  const shownWriters = () => {
    const ids = WRITERS.map((x) => x.id);
    if (WRITER === "both" && ids.length > 1) return ids;
    return [ids.includes(WRITER) ? WRITER : ids[0]].filter(Boolean);
  };
  const rdOf = (w) => {
    if (!w.rd) return null;
    for (const id of [...shownWriters(), ...WRITERS.map((x) => x.id)]) if (w.rd[id]) return w.rd[id];
    return null;
  };
  const wTitle = (w) => str((rdOf(w) || {}).title) || plain(w.title);
  const wSum = (w) => str((rdOf(w) || {}).summary);


  // ---------- routing ----------
  // Inside the page any state can ride in the hash, but only a plain #name survives in the artifact's own URL. So every
  // view, and every item worth sending to someone or handing to the agent, has a plain name:
  // #overview #signals #signal-13 #topics #topic-jepa #library #library-outside #person-lucas-beyer #map #runs #help
  const VIEWS = ["overview", "objects", "watch", "people", "map", "log", "help"];
  const PLAIN = { overview: "overview", watch: "signals", objects: "topics", people: "library", map: "map", log: "runs", help: "help" };
  const VIEW_OF = Object.fromEntries(Object.entries(PLAIN).map(([v, n]) => [n, v]));
  const ITEM = { watch: "signal-", objects: "topic-", people: "person-" };
  // the library's plain addresses: one of its views, or one layer of who is speaking
  const LIB_PLAIN = { sources: { view: "sources" }, cited: { view: "cited" }, researchers: { ly: "researchers" }, field: { ly: "field" }, outside: { ly: "outside" } };
  // a host may write a filter with its full name (layer, role, …); inside the page the short keys are used
  const LONG = { layer: "ly", role: "ro", rank: "rk", tier: "rk", kind: "ki", source: "so", run: "ru", cited: "ci", length: "ln", priority: "pr" };
  const SHORT = Object.fromEntries(Object.entries(LONG).filter(([k]) => k !== "tier").map(([k, v]) => [v, k]));
  const plainId = (id) => /^[A-Za-z0-9][A-Za-z0-9-]*$/.test(String(id));
  function parseHash(h) {
    const raw = String(h || "").replace(/^#/, "");
    if (raw.includes("=")) {
      const q = new URLSearchParams(raw);
      if (VIEW_OF[q.get("v")]) q.set("v", VIEW_OF[q.get("v")]);
      Object.keys(LONG).forEach((k) => { if (q.has(k)) { q.set(LONG[k], q.get(k)); q.delete(k); } });
      return q;
    }
    const q = new URLSearchParams(), m = raw.match(/^(signal|topic|person)-(.+)$/), lib = raw.match(/^library-(\w+)$/);
    if (m && m[1] === "signal") { q.set("v", "watch"); q.set(/^\d+$/.test(m[2]) ? "n" : "id", m[2]); }
    else if (m) { q.set("v", m[1] === "topic" ? "objects" : "people"); q.set("id", m[2]); }
    else if (lib && LIB_PLAIN[lib[1]]) { q.set("v", "people"); Object.entries(LIB_PLAIN[lib[1]]).forEach(([k, v]) => q.set(k, v)); }
    else if (VIEW_OF[raw]) q.set("v", VIEW_OF[raw]);
    return q;
  }
  const S = { v: "overview", id: null, f: "all", o: null, p: null, q: new URLSearchParams() };
  function readHash() {
    const q = parseHash(location.hash);
    S.q = q;
    S.v = VIEWS.includes(q.get("v")) ? q.get("v") : "overview";
    S.id = q.get("id"); S.f = q.get("f") || "all"; S.o = q.get("o"); S.p = q.get("p");
  }
  const hashFor = (v, id, extra = {}) => {
    const keys = Object.keys(extra);
    if (!keys.length && !id && PLAIN[v]) return "#" + PLAIN[v];
    if (!keys.length && id && ITEM[v] && plainId(id)) return "#" + ITEM[v] + id;
    if (v === "watch" && !id && keys.length === 1 && keys[0] === "n" && plainId(extra.n)) return "#signal-" + extra.n;
    if (v === "people" && !id && keys.length === 1) { const hit = Object.entries(LIB_PLAIN).find(([, o]) => o[keys[0]] === extra[keys[0]]); if (hit) return "#library-" + hit[0]; }
    // written out with the plain view name and the full filter names, the way a host or a person would write it
    const out = new URLSearchParams(Object.assign({ v: PLAIN[v] || v }, id ? { id } : {}));
    keys.forEach((k) => out.set(SHORT[k] || k, extra[k]));
    return "#" + out.toString();
  };
  const hO = (o) => hashFor("objects", o.id), hP = (p) => hashFor("people", p.id);
  // a signal is addressed by the number the agent gave it, which stays the same from run to run; the list index does not
  const hW = (w, extra = {}) => hashFor("watch", null, Object.assign({ n: w.num }, extra));
  // the same view with some of its filters changed; an empty value drops the filter
  const withQ = (v, change, keep) => {
    const out = {};
    keep.forEach((k) => { const val = k in change ? change[k] : S.v === v ? S.q.get(k) : null; if (val) out[k] = val; });
    return hashFor(v, null, out);
  };

  // ---------- markdown written by the agent: escaped first, only a few tags, only http(s) links ----------
  function routeFor(path, base) {
    const clean = path.split("#")[0], name = clean.split("/").pop().replace(/\.md$/, ""), bare = !clean.includes("/");
    if (/(^|\/)people\//.test(clean) || (base === "people" && bare && PI[name] !== undefined)) return PI[name] !== undefined ? hashFor("people", name) : null;
    if (/(^|\/)objects\//.test(clean) || (base === "objects" && bare && OI[name] !== undefined)) return OI[name] !== undefined ? hashFor("objects", name) : null;
    if (/(^|\/)journal\//.test(clean)) return hashFor("log", name);
    if (/(^|\/)signals\//.test(clean)) return hashFor("watch", name);
    if (name === "watchlist") return hashFor("watch");
    if (name === "roster-candidates") return hashFor("log", "candidates");
    if (name === "index") return hashFor("log", "index");
    return null;
  }
  function linkHtml(label, url, base) {
    const text = label.replace(/\*\*|`/g, "");
    if (/^https?:\/\//i.test(url)) {
      const id = ID_RX.test(text);
      const shown = id ? (text.startsWith("x:") ? "X 帖" : /^(hf|arxiv|lab):/.test(text) ? "论文" : "原文") : text;
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"${id ? ` class="srcmark" data-tip="${esc(idTip(text))}"` : ""}>${esc(shown)}</a>`;
    }
    const r = /\.md(#.*)?$/.test(url) ? routeFor(url, base) : null;
    return r ? `<a href="${r}">${esc(text)}</a>` : esc(text);
  }
  // an evidence id the agent wrote (x:…, hf:…, a:…): a short marker that keeps the id in its tooltip
  function srcMark(id) {
    const kind = id.split(":")[0], v = id.slice(kind.length + 1);
    const ax = (kind === "hf" || kind === "arxiv" || /^arxiv:/.test(v)) && (v.match(/\d{4}\.\d{4,5}/) || [])[0];
    const url = kind === "x" && /^\d+$/.test(v) ? "https://x.com/i/status/" + v : ax ? "https://arxiv.org/abs/" + ax : "";
    const label = kind === "x" ? "X 帖" : ax ? "论文" : "来源";
    return url ? `<a class="srcmark" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-tip="${esc(idTip(id))}">${label}</a>`
      : `<span class="srcmark" tabindex="0" role="note" aria-label="${esc(idTip(id))}" data-tip="${esc(idTip(id))}">${label}</span>`;
  }
  const ID_ONE = "`(?:x|bsky|arxiv|gh|blog|hf|lab|rel|a|t|h):[^`]+`";
  const ID_PAREN = new RegExp(`(\\]\\([^)\\s]+\\))?\\s*[（(]\\s*(${ID_ONE}(?:\\s*[、,，;；]\\s*${ID_ONE})*)\\s*[）)]`, "g");
  const INL = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+?)\*\*|\*([^*\s][^*\n]*?)\*/g;
  function inline(src, base) {
    src = String(src ?? "").replace(ID_PAREN, (all, link, ids) => (link ? link : " " + ids.split(/\s*[、,，;；]\s*/).join(" ")));
    const rx = new RegExp(INL.source, "g");
    let out = "", last = 0, m;
    while ((m = rx.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1] !== undefined) out += linkHtml(m[1], m[2], base);
      else if (m[3] !== undefined) out += ID_RX.test(m[3]) ? srcMark(m[3]) : `<code>${esc(m[3])}</code>`;
      else if (m[4] !== undefined) out += `<b>${inline(m[4], base)}</b>`;
      else out += `<i>${esc(m[5])}</i>`;
      last = rx.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  function md(src, base = "") {
    const lines = String(src || "").replace(/\r/g, "").split("\n");
    let html = "", para = [];
    const stack = [];
    const flushP = () => { if (para.length) { html += `<p>${inline(para.join(" "), base)}</p>`; para = []; } };
    const closeLists = (lvl = -1) => { while (stack.length && stack[stack.length - 1].lvl > lvl) html += `</li></${stack.pop().tag}>`; };
    const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let m;
      if (!line.trim()) { flushP(); closeLists(); continue; }
      if ((m = line.match(/^(#{1,6})\s+(.*)$/))) { flushP(); closeLists(); const n = Math.min(5, m[1].length + 2); html += `<h${n} class="md-h">${inline(m[2], base)}</h${n}>`; continue; }
      if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
        flushP(); closeLists();
        const head = cells(line), rows = [];
        i += 2;
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
        i--;
        html += `<div class="scroll-x"><table class="tbl"><thead><tr>${head.map((c) => `<th scope="col">${inline(c, base)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c, base)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        continue;
      }
      if ((m = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/))) {
        flushP();
        const lvl = Math.min(3, Math.floor(m[1].replace(/\t/g, "  ").length / 2)), tag = /\d/.test(m[2]) ? "ol" : "ul";
        closeLists(lvl);
        const top = stack[stack.length - 1];
        if (top && top.lvl === lvl) html += "</li><li>";
        else { html += `<${tag}><li>`; stack.push({ tag, lvl }); }
        html += inline(m[3], base);
        continue;
      }
      if (stack.length && /^\s+\S/.test(line)) { html += " " + inline(line.trim(), base); continue; }
      closeLists(); para.push(line.trim());
    }
    flushP(); closeLists();
    return `<div class="md">${html}</div>`;
  }
  const sectionOf = (src, name) => {  // name: the heading's start, or a pattern for headings the agent rewords between runs
    const parts = String(src || "").split(/^##\s+/m);
    const hit = parts.find((p) => (name instanceof RegExp ? name.test(p.slice(0, p.indexOf("\n"))) : p.startsWith(name)));
    return hit ? hit.slice(hit.indexOf("\n") + 1) : "";
  };


  // ---------- small pieces ----------
  const famDot = (fi) => `<i class="fam" style="background:${fi >= 0 ? `var(--f${fi})` : "var(--fam-none)"}"></i>`;
  const tipAttr = (t) => (t ? ` data-tip="${esc(t)}"` : "");
  // a stage word in the page's plain name; the agent's sentence rides in the tooltip
  const stageWord = (word, text, names) => (word ? `<span class="stw"${tipAttr(text)}>${esc(names[word] || word)}</span>` : `<span class="none"${tipAttr(text || "agent 没写")}>没写</span>`);
  const stanceChip = (words, raw) => {
    const w = (words || [])[0];
    if (!w) return raw ? `<span class="tag quiet"${tipAttr("立场：" + raw)}>${esc(cut(raw, 10))}</span>` : "";
    return `<span class="stance s-${stCls(w)}"${tipAttr("立场：" + (raw || w))}><i aria-hidden="true"></i>${esc(w)}</span>`;
  };
  function ladder(level, raw) {
    const k = DEPTHS.indexOf(level);
    if (k < 0) return raw ? `<span class="muted small"${tipAttr("深度：" + raw)}>${esc(cut(raw, 12))}</span>` : `<span class="none small">没写</span>`;
    return `<span class="ladder"${tipAttr(`深度：${raw || level}（五级里的第 ${k + 1} 级）`)}><span class="steps" aria-hidden="true">${DEPTHS.map((_, j) => `<i class="${j <= k ? "on" : ""}"></i>`).join("")}</span>${esc(level)}</span>`;
  }
  const roleChips = (p) => p.roles.map((r) => `<span class="tag"${tipAttr(ROLE_TIP[r] || r)}>${esc(r)}</span>`).join(" ");
  const objLink = (o) => `<a href="${hO(o)}" class="olink">${famDot(o.fam)}<span>${esc(short(o))}</span></a>`;
  // priority is the agent's word: a filled mark for 高优先, a ring for 中优先, nothing for the rest
  const priMark = (w) => `<i class="pri ${w.pri}" aria-hidden="true"></i>`;
  const priLabel = (w) => `<span class="pri-l ${w.pri}">${w.pri === "other" ? "" : priMark(w)}${esc(priOf(w))}</span>`;
  // 「问 agent」: hand the host harness (or the clipboard) a stable reference to what is on screen
  const citeBtn = (kind, id, title, hash) => `<button type="button" class="btn cite" data-act="cite" data-kind="${esc(kind)}" data-id="${esc(id)}" data-title="${esc(title)}" data-hash="${esc(hash)}"${tipAttr("在 Claude 里会打开批注框，写下问题发给 Claude。别的环境里会复制一条带编号的引用，贴给 agent。")}>${ICON.ask}<span>问 agent</span></button>`;
  // the strip above an item: its handle (the same number or name the agent uses) and what can be done with it
  const itemBar = (handle, acts) => `<div class="item-bar"><span class="handle">${handle}</span><span class="acts">${acts}</span></div>`;
  const mineBtn = (k, id) => `<button type="button" class="btn" data-act="mine" data-k="${k}" data-id="${esc(id)}">${mine(k, id) ? "已加自选" : "加入自选"}</button>`;
  const empty = (title, text) => `<div class="empty"><b>${esc(title)}</b>${esc(text)}</div>`;
  const tabs = (label, list, cls = "") => `<div class="tabs${cls ? " " + cls : ""}" role="group" aria-label="${esc(label)}">${list.map(([href, text, n, on]) => `<a href="${href}" data-fk="${esc(label + ":" + text)}" aria-current="${!!on}">${esc(text)}${n === null || n === undefined ? "" : ` <span class="n">${fmt(n)}</span>`}</a>`).join("")}</div>`;
  function stanceBar(c) {
    const total = STANCE_KEYS.reduce((n, [k]) => n + (c[k] || 0), 0) || 1;
    const seg = STANCE_KEYS.filter(([k]) => c[k]).map(([k, l]) => `<i class="s-${k}" style="flex:${c[k]}"${tipAttr(`${l}：${c[k]} 条`)}></i>`).join("");
    const leg = STANCE_KEYS.filter(([k]) => c[k]).map(([k, l]) => `<span><i class="sw s-${k}"></i>${esc(l)} <b class="num">${c[k]}</b></span>`).join("");
    return `<div class="sbar" role="img" aria-label="立场分布：${STANCE_KEYS.filter(([k]) => c[k]).map(([k, l]) => `${l} ${c[k]} 条`).join("，")}，共 ${total} 条">${seg}</div><div class="legend">${leg}</div>`;
  }
  // how much a run read, split by who is speaking: one bar in three shades of ink
  const layerBar = (r, scale) => (r.layers ? `<span class="lbar" aria-hidden="true"${scale ? ` style="width:${Math.max(4, Math.round(100 * r.read / scale))}%"` : ""}>${LAYERS.map(([k], i) => (r.layers[k] ? `<i class="l${i}" style="flex:${r.layers[k]}"></i>` : "")).join("")}</span>` : "");
  const layerText = (r) => (r.layers ? LAYERS.map(([k, l]) => `${l} ${r.layers[k] || 0}`).join(" · ") : "");
  const layerKey = () => `<p class="lkey">${LAYERS.map(([, l, t], i) => `<span${tipAttr(t)}><i class="l${i}"></i>${l}</span>`).join("")}</p>`;

  // ---------- tooltip ----------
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

  // ---------- 概览 ----------
  // 消化到哪一步: every signal stands somewhere on two ladders the agent writes about, how far the research circle has
  // taken it and how much the outside has covered it. The look-ahead window is where the circle is already moving and
  // the outside has said little. The table counts the signals at every pair of stages and filters the list beside it.
  const hot = (s, x) => (s === "刚出现" || s === "扩散中") && (x === "未见" || x === "刚开始");
  const cellOf = (w) => (w.st.in && w.st.out ? w.st.in + "|" + w.st.out : "none");
  const cellName = (id) => { if (id === "none") return "还没判断阶段"; if (id === "moved") return "位置变了"; const [r, c] = id.split("|"); return `${inText(r)}，${outText(c)}`; };
  const cellHot = (id) => id.includes("|") && hot(...id.split("|"));
  // the window's cells first, then the rest of the table row by row, then the signals without a stage
  const CELLS = [...STATES.flatMap((r) => OUTSIDE.map((c) => r + "|" + c)).sort((a, b) => cellHot(b) - cellHot(a)), "none"];
  const wasText = (w) => `${(w.st.was.label || "").slice(5)} 那次是${inText(w.st.was.inside)}、${outText(w.st.was.outside)}`;
  const moved = (w) => !!(w.st.was && w.st.was.inside && w.st.was.outside && w.st.in && w.st.out && (w.st.was.inside !== w.st.in || w.st.was.outside !== w.st.out));  // 上一次两边都写了，才谈得上换了格子
  const stageText = (w) => [w.st.in ? inText(w.st.in) : "", w.st.out ? outText(w.st.out) : ""].filter(Boolean).join("，");
  const byPri = (a, b) => PRI.findIndex(([k]) => k === a.pri) - PRI.findIndex(([k]) => k === b.pri);
  // one signal as a row: the mark is the agent's priority, the line under the summary says what else is known
  const sigRow = (w, opt = {}) => `<li class="sig"><a class="sig-a" href="${hW(w)}"><span class="sig-k"><span class="pri-p ${w.pri}">${esc(priOf(w))}</span>${opt.stage && stageText(w) ? `<span>${esc(stageText(w))}</span>` : ""}${w.added && w.added === RUN_DATE ? "<span>这次新加</span>" : w.added ? `<span class="num">${esc(w.added.slice(5))} 加入</span>` : ""}</span><span class="sig-t">${esc(wTitle(w))}</span>${wSum(w) ? `<span class="sig-x">${esc(wSum(w))}</span>` : ""}${moved(w) ? `<span class="sig-m"><span class="mv">${ICON.moved}位置变了，${esc(wasText(w))}</span></span>` : ""}</a></li>`;
  // one sentence first, then only the pairs of stages that hold something; the whole grid waits behind a disclosure
  function pivot(list, cell, href) {
    const cells = STATES.flatMap((r) => OUTSIDE.map((c) => { const ws = list.filter((w) => w.st.in === r && w.st.out === c); return { id: r + "|" + c, r, c, n: ws.length, hi: ws.filter((w) => w.pri === "high").length, win: hot(r, c) }; }));
    const nz = cells.filter((x) => x.n), inWin = nz.filter((x) => x.win).reduce((a, x) => a + x.n, 0);
    const none = list.filter((w) => cellOf(w) === "none").length, mv = list.filter(moved).length;
    const extra = (id, n) => (n ? `<a data-fk="cell:${id}" href="${href({ cell: cell === id ? "" : id })}" aria-current="${cell === id}">${cellName(id)} ${n} 条</a>` : "");
    const item = (x) => { const say = `${cellName(x.id)}：${x.n} 条${x.hi ? `，其中高优先 ${x.hi} 条` : ""}`;
      return `<li><a class="pv-b${x.win ? " win" : ""}" data-fk="cell:${x.id}" href="${href({ cell: cell === x.id ? "" : x.id })}" aria-current="${cell === x.id}" aria-label="${esc(say)}"><b class="num">${x.n}</b><span class="pv-n"><span>${esc(inText(x.r))}</span><span>${esc(outText(x.c))}</span></span>${x.hi ? `<span class="pri-p high num">高优先 ${x.hi}</span>` : ""}</a></li>`; };
    const grid = `<table class="pvt"><caption class="sr">观察项按研究圈走到哪一步和外部讲到哪一步的完整分布</caption>
      <thead><tr><th scope="col">研究圈 ＼ 外部</th>${OUTSIDE.map((c) => `<th scope="col">${OUT_NAME[c]}</th>`).join("")}</tr></thead>
      <tbody>${STATES.map((r) => `<tr><th scope="row">${IN_NAME[r]}</th>${OUTSIDE.map((c) => { const x = cells.find((y) => y.id === r + "|" + c); return `<td class="${x.win ? "win" : ""}${x.n ? "" : " zero"}">${x.n || "·"}</td>`; }).join("")}</tr>`).join("")}</tbody></table>`;
    return `<div class="pv"><p class="pv-say">${list.length ? `<b class="num">${inWin}</b> 条还在前瞻窗口：研究圈已经在动，外部还很少讲。` : "这一档没有观察项。"}</p>
      <ul class="pv-l">${nz.map(item).join("")}</ul></div>
      ${none || mv ? `<p class="pv-more">${extra("none", none)}${extra("moved", mv)}</p>` : ""}
      <details class="pv-full"><summary>完整分布和说明</summary>${grid}
      <p class="note">蓝底的格子是前瞻窗口，其余已经过了这个窗口。位置按 agent 写的阶段放${CMP_DAY ? `，和 ${esc(CMP_DAY)} 那次比，${mv ? `${mv} 条换了位置` : "没有信号换位置"}` : ""}。</p>
      <p class="note">${esc(GLOSS.圈内状态)}</p><p class="note">${esc(GLOSS.外部世界)}</p></details>`;
  }
  function vOverview() {
    const q = S.v === "overview" ? S.q : new URLSearchParams();
    const pr = PRI.some(([k]) => k === q.get("pr")) ? q.get("pr") : "all", cell = q.get("cell") || "";
    const href = (change) => withQ("overview", change, ["pr", "cell"]);
    const nPri = (k) => ACTIVE.filter((w) => w.pri === k).length;
    const inPr = ACTIVE.filter((w) => pr === "all" || w.pri === pr);
    const fresh = ACTIVE.filter((w) => w.added && w.added === RUN_DATE);
    const day = RD ? RD.day[shownWriters()[0]] || Object.values(RD.day)[0] : null;
    const nth = RUN ? RUNS.indexOf(RUN) + 1 : 0;
    const sents = day && str(day.summary) ? day.summary.match(/[^。！？]+[。！？]?/g).map((x) => x.trim()).filter(Boolean) : [];
    const KEEP = 3, rest = sents.slice(KEEP).join("");
    const head = `<header class="ov-head" data-block="overview.lead">
      <h1 class="h-page">${esc(day && str(day.title) ? day.title : `${RUN_DATE || AS_OF} 这次运行`)}</h1>
      <form class="card ask" data-form="ask-home" role="search"><label class="sr" for="askQ">问 Atlas</label>
        <textarea id="askQ" name="q" rows="2" placeholder="${DSH_AGENT ? "问 Atlas，比如：最近谁在讲 KV cache" : "问一句，或者搜资料库，比如：KV cache"}"></textarea>
        ${DSH_AGENT ? `<div class="ask-s">${ASK_HOME.map((x) => `<button type="button" data-act="ask-home">${esc(x)}</button>`).join("")}</div>` : ""}
        <div class="ask-b"><span class="pill">${ICON.doc || ""}${DSH_AGENT ? "发到左边的对话 · 全部资料库" : "全部资料库"}</span><button type="submit" class="ask-go" aria-label="${DSH_AGENT ? "放进对话" : "搜索"}">${ICON.up || "↑"}</button></div></form>
      ${sents.length ? `<section class="card ov-say"><div class="sec-head"><h2 class="h-sec">这次的结论</h2><span class="more num">${esc(RUN_DATE || AS_OF)}</span></div><ul class="pts lead">${sents.slice(0, KEEP).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      ${day && (rest || str(day.next)) ? `<details class="ov-more"><summary>展开全文和接下来看什么</summary>${rest ? `<p>${esc(rest)}</p>` : ""}${str(day.next) ? `<p class="next"><b>接下来看</b>${esc(day.next)}</p>` : ""}
      <p class="by">这段结论是 Atlas（这个页面）根据 agent 这次的日志改写的${G.journal && G.journal[RUN_DATE] ? `，<a href="${hashFor("log", RUN_DATE)}">看日志原文</a>` : ""}。</p></details>` : ""}</section>` : ""}
    </header>`;
    const groups = cell === "moved" ? [["moved", inPr.filter(moved)]] : CELLS.filter((id) => !cell || id === cell).map((id) => [id, inPr.filter((w) => cellOf(w) === id)]);
    const CAP = 6;
    const body = groups.filter(([, l]) => l.length).map(([id, l]) => {
      const list = [...l].sort(byPri), cap = cell ? list.length : CAP;
      return `${cell ? "" : `<h3 class="grp-h">${esc(cellName(id))}<span class="n">${l.length} 条</span>${cellHot(id) ? `<span class="tag">前瞻窗口</span>` : ""}</h3>`}
        <ul class="sigs">${list.slice(0, cap).map((w) => sigRow(w, { stage: id === "moved" })).join("")}</ul>
        ${list.length > cap ? `<a class="grp-more" href="${href({ cell: id })}">这一组还有 ${list.length - cap} 条，全部显示</a>` : ""}`;
    }).join("");
    const formal = SG.length && !cell && pr === "all" ? `<h3 class="grp-h">agent 正式发出<span class="n">${SG.length} 条</span></h3>
      <ul class="sigs">${SG.map((x) => `<li class="sig"><a class="sig-a" href="${hashFor("watch", x.id)}"><span class="sig-k"><span class="pri-p high">正式信号</span><span class="num">${esc(x.date || "")}</span></span><span class="sig-t">${esc(x.title)}</span></a></li>`).join("")}</ul>` : "";
    const prTabs = tabs("按 agent 写的优先级筛选", [[href({ pr: "" }), "全部", SG.length + ACTIVE.length, pr === "all"], ...PRI.filter(([k]) => nPri(k) || pr === k).map(([k, l]) => [href({ pr: k }), l, nPri(k), pr === k])]);
    const list = `<section class="card ov-list" data-block="overview.list">
      <div class="sec-head"><h2 class="h-sec">最近的信号和观察<span class="pill num">${SG.length + ACTIVE.length} 条</span></h2><a class="more" href="${hashFor("watch")}">全部</a></div>
      ${prTabs}
      ${cell ? `<p class="filter-on">只看<a class="chip-x" data-fk="cell-off" href="${href({ cell: "" })}" aria-label="取消筛选：${esc(cellName(cell))}">${esc(cellName(cell))}${ICON.x}</a><span class="num">${inPr.filter((w) => (cell === "moved" ? moved(w) : cellOf(w) === cell)).length} 条</span>${cellHot(cell) ? `<span class="tag">前瞻窗口</span>` : ""}</p>` : ""}
      ${formal}${body || (formal ? "" : empty("这里没有观察项", pr === "all" && !cell ? "agent 这次没有记下要跟的变化。" : "换一档，或者取消上面的筛选。"))}
    </section>`;
    const piv = `<section class="card ov-pivot" data-block="overview.pivot"><div class="sec-head"><h2 class="h-sec">消化到哪一步</h2><span class="more">${pr === "all" ? "" : esc(priName(pr)) + " · "}${inPr.length} 条观察</span></div>${pivot(inPr, cell, href)}</section>`;
    // 没记的那一项就不写，不能把 undefined 算成数字
    const checkSub = (r) => [typeof r.read_doc === "number" ? `打开原文 ${fmt(r.read_doc)} 次` : "", typeof r.quote === "number" ? `核对引文 ${fmt(r.quote)} 次` : ""].filter(Boolean).join(" · ");
    const facts = `<section class="card ov-facts" data-block="overview.facts"><div class="sec-head"><h2 class="h-sec">这次运行</h2><a class="more" href="${hashFor("log", "records")}">运行记录</a></div>
      <p class="ov-run"><span class="num">${esc((RUN_DATE || AS_OF).slice(5))}</span>${RUN ? `<span>读入 <b class="num">${fmt(RUN.read)}</b> 条</span>` : ""}<span${tipAttr(GLOSS.信号)}><b class="num">${SG.length}</b> 条正式信号</span><span>新增 <b class="num">${fresh.length}</b> 条观察</span><span${tipAttr(GLOSS.观察)}>在观察 <b class="num">${ACTIVE.length}</b> 条</span>${RUN && typeof RUN.search === "number" ? `<span>检索 <span class="num">${fmt(RUN.search)}</span> 次</span>` : ""}${RUN && checkSub(RUN) ? `<span>${checkSub(RUN)}</span>` : ""}${RUN && typeof RUN.minutes === "number" ? `<span>${mins(RUN.minutes)}</span><span>${esc(RUN.model)}</span>` : ""}</p>
      ${fresh.length ? `<p class="ov-new">这次新加：${fresh.slice(0, 4).map((w) => `<a href="${hW(w)}">${esc(wTitle(w))}</a>`).join("、")}${fresh.length > 4 ? ` 等 ${fresh.length} 条` : ""}</p>` : ""}</section>`;
    const daily = RUNS.filter((r) => !r.boot).slice(-6).reverse(), top1 = Math.max(1, ...daily.map((r) => r.read));
    const runs = daily.length > 1 ? `<section class="card ov-runs" data-block="overview.runs"><div class="sec-head"><h2 class="h-sec">最近几次运行</h2><a class="more" href="${hashFor("log", "records")}">全部 ${RUNS.length} 次</a></div>
      <table class="tbl mini"><caption class="sr">最近几次运行读入了多少、分三层各多少、用了多久</caption><thead><tr><th scope="col">材料日期</th><th scope="col" class="r">读入</th><th scope="col" class="barc">分三层</th><th scope="col" class="r">用时</th></tr></thead><tbody>
      ${daily.map((r) => `<tr${r === RUN ? ' class="cur"' : ""}><th scope="row" class="num">${esc(r.date.slice(5))}${r === RUN ? '<span class="sr">，页面现在显示的这次</span>' : ""}</th><td class="r num">${fmt(r.read)}</td><td class="barc"${tipAttr(layerText(r))}>${layerBar(r, top1)}<span class="sr">${esc(layerText(r))}</span></td><td class="r num nowrap">${mins(r.minutes)}</td></tr>`).join("")}
      </tbody></table>${layerKey()}</section>` : "";
    const mineO = MINE.o.filter((id) => OI[id] !== undefined).map((id) => O[OI[id]]), mineP = MINE.p.filter((id) => PI[id] !== undefined).map((id) => P[PI[id]]);
    const mineSec = `<section class="card ov-mine" data-block="overview.mine"><div class="sec-head"><h2 class="h-sec">我的自选</h2><a class="more" href="${hashFor("objects")}">去挑方向</a></div>${mineO.length || mineP.length ? `<ul class="plain">${mineO.map((o) => `<li>${objLink(o)}</li>`).join("")}${mineP.map((p) => `<li><a href="${hP(p)}">${esc(p.name)}</a></li>`).join("")}</ul>` : `<div class="nil"><p><b>还没有自选</b></p><p>在技术方向或研究者的页面点「加入自选」，它们会出现在这里。</p></div>`}</section>`;
    // directions with the most new timeline entries in the fortnight before this run
    const since = new Date(Date.parse(RUN_DATE || AS_OF) - 14 * 864e5).toISOString().slice(0, 10);
    const moving = O.map((o) => [o, o.timeline.filter((t) => t.date && t.date >= since).length]).filter(([, n]) => n).sort((x, y) => y[1] - x[1] || y[0].last.localeCompare(x[0].last)).slice(0, 6);
    const mov = moving.length ? `<section class="card ov-mov" data-block="overview.moving"><div class="sec-head"><h2 class="h-sec">近两周最有动静的方向</h2><a class="more" href="${hashFor("objects")}">全部 ${O.length} 个</a></div>
      <ul class="mov">${moving.map(([o, n]) => `<li><a href="${hO(o)}"><span class="mov-n"><span>${esc(short(o))}</span></span><span class="mov-c"><b class="num">${n}</b> 条新进展${o.state ? ` · ${esc(IN_NAME[o.state] || o.state)}` : ""}</span></a></li>`).join("")}</ul></section>` : "";
    const nLib = HUB.on && HUB.meta && HUB.meta.n_items ? HUB.meta.n_items : LIB && LIB.totals ? ["researchers", "field", "outside"].reduce((a, k) => a + (+LIB.totals[k] || 0), 0) : 0;
    const browse = `<section class="card ov-browse" data-block="overview.browse"><h2 class="h-sec">浏览全部资料${nLib ? `<span class="pill num">${fmt(nLib)} 条</span>` : ""}</h2><a class="btn pill-btn" href="${hashFor("library")}">浏览全部</a></section>`;
    return `<div class="page ov" data-block="overview"><div class="ov-main">${head}${list}${browse}${facts}</div><div class="ov-side">${piv}${mov}${mineSec}${runs}</div></div>`;
  }

  // 资料库下面的四个查看方式：材料、信息源、技术方向、agent 引用过的链接。技术方向是给材料和观察归类的名词，不单独占导航
  const libTabs = (cur, nItems, nSrc) => tabs("资料库的查看方式", [[hashFor("people"), "逐条看", nItems, cur === "items"], [hashFor("people", null, { view: "sources" }), "信息源", nSrc, cur === "sources"], [hashFor("objects"), "技术方向", O.length, cur === "topics"], [hashFor("people", null, { view: "cited" }), "agent 引用过的链接", SRC.length, cur === "cited"]]);
  // ---------- 技术方向 ----------
  const stateKey = (o) => (o.state ? STATES.indexOf(o.state) : STATES.length);
  function vObjects() {
    if (S.id && OI[S.id] !== undefined) return objectPage(O[OI[S.id]]);
    const counts = { all: O.length }; [...STATES, null].forEach((s) => { counts[s || "原文"] = O.filter((o) => (o.state || null) === s).length; });
    const f = S.f in counts ? S.f : "all";
    const list = O.filter((o) => f === "all" || (o.state || null) === (f === "原文" ? null : f))
      .sort((a, b) => stateKey(a) - stateKey(b) || b.last.localeCompare(a.last));
    const seg = tabs("按研究圈走到哪一步筛选", ["all", ...STATES, "原文"].filter((k) => k === "all" || counts[k] || k === f).map((k) => [hashFor("objects", null, k === "all" ? {} : { f: k }), k === "all" ? "全部" : k === "原文" ? "没写阶段" : IN_NAME[k], counts[k], f === k]));
    // a list in groups, one per stage: the name has the whole line, the facts sit under it in one fixed order
    const row = (o) => `<li><a class="trow" href="${hO(o)}"${tipAttr(oLine(o) ? plain(oLine(o)) : "")}><span class="t-n">${famDot(o.fam)}<span>${esc(short(o))}</span></span>
      <span class="t-m"><span${o.outside === "未见" ? ' class="hot"' : ""}>${o.outside ? "外部" + esc(OUT_NAME[o.outside] || o.outside) : "外部没写"}</span><span class="num">${o.timeline.length} 条时间线</span>${o.last ? `<span class="num">最近 ${esc(o.last.slice(5))}</span>` : ""}${o.people.length ? `<span class="num">${o.people.length} 位名单内研究者</span>` : ""}</span></a></li>`;
    const groups = [...STATES, null].map((st) => [st, list.filter((o) => (o.state || null) === st)]).filter(([, xs]) => xs.length)
      .map(([st, xs]) => `<section class="tgrp"><h2 class="h-sec">${st ? esc(IN_NAME[st] || st) : "没写阶段"}<small>${xs.length} 个</small></h2><ul class="tlist">${xs.map(row).join("")}</ul></section>`).join("");
    return `<div class="page" data-block="topics"><header class="pg-head"><h1 class="h-page">资料库</h1><p class="sub">技术方向是给材料和观察归类用的名词，本身不带判断。研究 agent 在跟的 ${O.length} 个技术方向，每个都具体到工程做法。按研究圈走到哪一步分组，组里新的在前。</p></header>
      ${libTabs("topics", HUB.on && HUB.meta ? HUB.meta.n_items : null, null)}
      <div class="sec">${seg}
      <div data-block="topics.table">${groups}</div>
      <p class="note">名字前的颜色点是图谱上的主题分组：${FAMS.map((fm, fi) => `${famDot(fi)} ${esc(fm.label)}`).join("、")}。分组是 Atlas 定的。鼠标停在一个方向上能看到 agent 对它的一句速记。</p></div></div>`;
  }
  const OBJ_SECTIONS = [["工程上是什么", "工程上是什么"], ["值得盯的参数", "值得盯的参数"], ["涉及机构", "涉及机构"], ["上位 / 相关对象", "上位 / 相关方向"], ["证据限制", "证据限制"]];
  function objectPage(o) {
    const f = o.fields;
    const tl = o.timeline.map((t) => `<li class="${t.title_only ? "to" : ""}">
        <div class="m"><span class="d num">${esc(t.date || "日期不明")}</span><span class="who">${esc(t.who || "")}</span>${ladder(t.depth, t.depth_raw)}${stanceChip(t.stances, t.stance_raw)}${t.title_only ? `<span class="tag quiet"${tipAttr("只有题名或空正文，agent 不据此判断")}>只有题名</span>` : ""}</div>
        <p class="x">${itx(t.text)}</p>${(t.links || []).length ? `<p class="links">${t.links.map((l) => linkHtml(l.text, l.url, "objects")).join(" ")}</p>` : ""}${(t.more || []).length ? `<ul class="more-l">${t.more.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</li>`).join("");
    const extra = Object.entries(o.sections || {}).filter(([, body]) => body.trim()).map(([k, body]) => `<details class="sec-d" open><summary>${esc(k)}</summary>${md(body, "objects")}</details>`).join("");
    const people = o.people.map((pid) => P[PI[pid]]).map((p) => {
      const a = p.attention.find((x) => (x.objects || []).includes(o.id));
      return `<li><a href="${hP(p)}">${esc(p.name)}</a>${a ? `<span class="m">${ladder(a.depth, a.depth_raw)}${stanceChip(a.stances, a.stance_raw)}</span>` : `<span class="m muted small">出现在时间线上</span>`}</li>`;
    }).join("");
    const watch = o.watch.map((k) => WL[k]).filter((w) => w.active).map((w) => `<li><a href="${hW(w)}">${esc(wTitle(w))}</a>${wSum(w) ? `<p class="note">${esc(wSum(w))}</p>` : ""}</li>`).join("");
    const rel = o.related.filter((id) => OI[id] !== undefined).map((id) => `<li>${objLink(O[OI[id]])}</li>`).join("");
    const nSt = o.timeline.length - o.counts.none;
    return `<div class="page item-page" data-block="topic"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("people")}">资料库</a><span aria-hidden="true">/</span><a href="${hashFor("objects")}">技术方向</a><span aria-hidden="true">/</span><span aria-current="page">${esc(short(o))}</span></nav>
      <header class="sec">
        ${itemBar(`${famDot(o.fam)}技术方向<span class="num">${esc(o.id)}</span>`, mineBtn("o", o.id) + citeBtn("direction", o.id, short(o), hO(o)))}
        <h1 class="h-page">${esc(o.title)}</h1>
        ${oLine(o) ? `<p class="lead">${inline(oLine(o), "objects")}</p>` : ""}
        <dl class="kv"><div><dt${tipAttr(GLOSS.圈内状态)}>研究圈</dt><dd>${md(f["圈内状态"] || "还没写", "objects")}</dd></div><div><dt${tipAttr(GLOSS.外部世界)}>外部</dt><dd>${md(f["外部世界"] || "还没写", "objects")}</dd></div></dl>
        <p class="meta"><a href="${hashFor("map", null, { o: o.id })}">在图谱里看这个方向</a></p>
      </header>
      ${nSt || f["立场分布"] ? `<section class="sec"><h2 class="h-sec">立场分布${nSt ? `<small>时间线 ${o.timeline.length} 条里写了立场的 ${nSt} 条</small>` : ""}</h2>${nSt ? stanceBar(o.counts) : ""}${f["立场分布"] ? md(f["立场分布"], "objects") : ""}</section>` : ""}
      ${OBJ_SECTIONS.filter(([k]) => f[k]).map(([k, label]) => `<section class="sec"><h2 class="h-sec">${esc(label)}</h2>${md(f[k], "objects")}</section>`).join("")}
      <section class="sec"><h2 class="h-sec">时间线<small>日期、谁、做了或说了什么、深度、立场、链接，按 agent 写的顺序</small></h2><ol class="tl">${tl || "<li class='muted'>没有时间线</li>"}</ol></section>
      ${extra}
      </div>
      <aside class="aside" aria-label="这个方向的周边">
        ${NO_MAP ? "" : `<div class="mini-map" data-o="${o.i}"><p class="map-title"><b>${esc(short(o))}</b> 在图谱上</p></div>`}
        ${watch ? `<section><h2 class="h-sec">这个方向上在观察的</h2><ul class="plain wl-mini">${watch}</ul></section>` : ""}
        ${o.sigs.length ? `<section><h2 class="h-sec">正式信号</h2><ul class="plain">${o.sigs.map((s) => `<li><a href="${hashFor("watch", s.id)}">${esc(s.title)}</a></li>`).join("")}</ul></section>` : ""}
        <section><h2 class="h-sec">名单内研究者<small>${o.people.length} 位</small></h2>${people ? `<ul class="plist">${people}</ul>` : `<p class="note">时间线上没有名单内的研究者。</p>`}</section>
        ${rel ? `<section><h2 class="h-sec">相关方向</h2><ul class="plain">${rel}</ul></section>` : ""}
      </aside></div>`;
  }

  // ---------- 研究者 ----------
  // the lasting part of a person's index line: what comes before that day's bookkeeping ("今日…", "12-07 无新条目…")
  const stable = (t) => String(t || "").split(/今日|今天|[。；;]\s*\d{1,2}-\d{1,2}\s/)[0].replace(/[；;，,。\s]+$/, "") || String(t || "");
  function personPage(p) {
    const f = p.fields;
    const att = p.attention.map((a) => `<tr><th scope="row">${(a.objects || []).length ? a.objects.filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join(" ") + `<span class="t2">${esc(a.object)}</span>` : `<span>${esc(a.object)}</span>`}${a.note ? `<span class="t2">${esc(cut(a.note, 220))}</span>` : ""}</th>
      <td>${ladder(a.depth, a.depth_raw)}</td><td>${stanceChip(a.stances, a.stance_raw)}</td><td class="num nowrap hide-n">${esc(a.first_seen || "")}</td><td class="hide-n">${(a.links || []).map((l) => linkHtml(l.text, l.url, "people")).join(" ")}</td></tr>`).join("");
    const dated = (list) => list.length ? `<ol class="tl">${list.map((x) => `<li><div class="m"><span class="d num">${esc(x.date || "")}</span></div><p class="x">${itx(String(x.text || "").replace(/^\s*\d{4}(-\d{2}){0,2}\s*[·:：]?\s*/, ""))}</p>${(x.links || []).length ? `<p class="links">${x.links.map((l) => linkHtml(l.text, l.url, "people")).join(" ")}</p>` : ""}${(x.more || []).length ? `<ul class="more-l">${x.more.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>` : `<p class="note">没有。</p>`;
    const onObjs = uniq(p.onTimeline.map(([oi]) => oi)).map((oi) => O[oi]);
    const read = LIB ? LIB.sources.find((x) => x.layer === "researchers" && x.name === p.name) : null;
    const hp = HUB.on ? hubPerson(p) : null;  // with the whole store at hand: the person's own posts and what is written about them
    return `<div class="page item-page" data-block="person"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("people")}">资料库</a><span aria-hidden="true">/</span><a href="${hashFor("people", null, { view: "sources" })}">研究者</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
      <header class="sec">
        ${itemBar(`研究者<span class="num">${esc(p.handle)}</span>`, mineBtn("p", p.id))}
        <h1 class="h-page">${esc(p.name)}</h1>
        <div class="meta">${roleChips(p)}${read ? `<a href="${hp ? hashFor("people", null, { person: hp.id, agent: "read" }) : hashFor("people", null, { so: p.name })}">agent 读入了 ${fmt(read.n)} 条，逐条看</a>` : ""}</div>
        ${p.index ? `<p class="lead">${inline(stable(p.index.line), "people")}</p>` : ""}
        <dl class="kv">${["为什么算研究者、从什么时候起", "实际在哪里发表"].filter((k) => f[k]).map((k) => `<div><dt>${esc(k === "为什么算研究者、从什么时候起" ? "为什么算研究者" : "在哪里发表")}</dt><dd>${md(f[k], "people")}</dd></div>`).join("")}</dl>
        ${f["可靠性备注"] ? `<details class="orig"><summary>agent 的核实备注</summary>${md(f["可靠性备注"], "people")}</details>` : ""}
        ${hp ? hubPersonTabs(hp, p, "atlas") : ""}
      </header>
      <section class="sec"><h2 class="h-sec">现在在关注<small>${p.attention.length} 个技术方向，关注不等于看好；带色点的是图谱在跟的方向，可以点开</small></h2>
        ${att ? `<div class="scroll-x"><table class="tbl"><caption class="sr">这个人现在关注的技术方向</caption><thead><tr><th scope="col">技术方向</th><th scope="col"${tipAttr(GLOSS.深度)}>深度</th><th scope="col"${tipAttr(GLOSS.立场)}>立场</th><th scope="col" class="hide-n">首次</th><th scope="col" class="hide-n">证据</th></tr></thead><tbody>${att}</tbody></table></div>` : `<p class="note">没有。</p>`}</section>
      <section class="sec"><h2 class="h-sec">在评价和争论<small>对别人工作的反应，不算关注</small></h2>${dated(p.reacting)}</section>
      <section class="sec"><h2 class="h-sec">淡出</h2>${dated(p.fading)}</section>
      <section class="sec"><h2 class="h-sec">历史<small>按日期</small></h2>${dated(p.history)}</section>
      </div>
      <aside class="aside" aria-label="这个人的周边">
        ${NO_MAP ? "" : `<div class="mini-map" data-p="${esc(p.id)}"><p class="map-title"><b>${esc(p.name)}</b> 出现在哪些技术方向上</p></div>`}
        <section><h2 class="h-sec">出现在这些方向的时间线上</h2>${onObjs.length ? `<ul class="plain">${onObjs.map((o) => `<li>${objLink(o)} <span class="muted small num">${p.onTimeline.filter(([oi]) => oi === o.i).length} 条</span></li>`).join("")}</ul>` : `<p class="note">技术方向页的时间线上没有写到这个名字。</p>`}</section>
      </aside></div>`;
  }

  // ---------- 资料库: every row the agent read, with filters beside it; the sources; the links it cited ----------
  const LIB = window.ATLAS_LIBRARY && window.ATLAS_LIBRARY.graph_label === G.label ? window.ATLAS_LIBRARY : null;
  const LAYER_KEYS = LAYERS.map(([k]) => k), LAYER_NAME = Object.fromEntries(LAYERS.map(([k, l]) => [k, l])), LAYER_TIP = Object.fromEntries(LAYERS.map(([k, , t]) => [k, t]));
  const VIA = { x: "X", bsky: "Bluesky", arxiv: "arXiv", github: "GitHub", hfpapers: "HF 论文榜", blog: "博客" };
  const SRC_ROLE = { 一手研究: "研究者本人发布的内容，是判断谁在做、做什么的主要材料", 深度拆解: "技术博主和深度通讯，用来判断研究圈扩散到哪一步、补工程细节", 投资分析: "熟悉这个领域的外部人，用来判断他们是否已经看到", 传话层: "科技媒体、快讯和新闻稿，只用来判断外部是否已经在讲", 官方表态: "创始人和高管的表态，只作为事件标记" };
  const RANK_TIP = "这个来源的默认分级，S 最高。按一手程度、是否领先市场、细节密度定；agent 读每一条时可以改判。研究者本人不分级，按人定。";
  const KIND_NAME = { tweet: "帖子", reply: "回复", quote: "引用帖", retweet: "转发", paper: "论文", repo: "代码仓库", blog: "博客", release: "开源发版", "paper-title": "论文（只有题名）", article: "文章" };
  // every link the agent cited, de-duplicated by URL, with the sentence it was cited in and the directions and people it was cited for
  const SRC_TYPES = [["paper", "论文", /arxiv\.org|openreview|aclanthology|huggingface\.co\/papers|\.pdf($|\?)/], ["code", "代码与模型", /github\.com|huggingface\.co/], ["post", "帖子", /(^|\.)x\.com|twitter\.com|bsky\.app/], ["web", "博客与网页", /./]];
  const SRC = (() => {
    const m = new Map();
    const add = (l, date, oi, pid, ctx) => {
      if (!l || !/^https?:/.test(l.url || "")) return;
      let e = m.get(l.url);
      if (!e) { e = { url: l.url, text: l.text || l.url, ctx: ctx || "", date: "", o: new Set(), p: new Set(), type: (SRC_TYPES.find(([, , rx]) => rx.test(l.url)) || SRC_TYPES[3])[0] }; m.set(l.url, e); }
      if (date && /^\d{4}/.test(date) && date > e.date) e.date = date;
      if (oi !== null) e.o.add(oi); if (pid) e.p.add(pid);
    };
    O.forEach((o) => o.timeline.forEach((t) => (t.links || []).forEach((l) => add(l, t.date, o.i, null, t.text))));
    P.forEach((p) => [...p.attention.map((a) => [a, a.first_seen, a.note || a.object]), ...p.reacting.map((a) => [a, a.date, a.text]), ...p.history.map((a) => [a, a.date, a.text])].forEach(([a, d, ctx]) => (a.links || []).forEach((l) => add(l, d, null, p.id, ctx))));
    return [...m.values()].sort((a, b) => b.date.localeCompare(a.date));
  })();
  // where a row of the inbox can be read: the address is worked out from its id, or taken from a link the agent cited
  const itemUrl = (id) => {
    let m;
    if ((m = id.match(/^x:(\d+)$/))) return `https://x.com/i/status/${m[1]}`;
    if ((m = id.match(/^(?:lab:)?arxiv:(\d{4}\.\d{4,5})/))) return `https://arxiv.org/abs/${m[1]}`;
    if ((m = id.match(/^hf:(\d{4}\.\d{4,5})/))) return `https://huggingface.co/papers/${m[1]}`;
    if ((m = id.match(/^lab:(W\d+)$/))) return `https://openalex.org/${m[1]}`;  // a lab paper known only by its OpenAlex record
    if ((m = id.match(/^rel:([^@\s]+\/[^@\s]+)@(.+)$/))) return `https://github.com/${m[1]}/releases/tag/${encodeURIComponent(m[2])}`;
    if ((m = id.match(/^gh:repo:([^\s/]+\/[^\s/]+)$/))) return `https://github.com/${m[1]}`;
    if ((m = id.match(/^gh:rel:([^:\s]+\/[^:\s]+):(.+)$/))) return `https://github.com/${m[1]}/releases/tag/${encodeURIComponent(m[2])}`;
    if ((m = id.match(/^blog:(https?:\/\/\S+)$/))) return m[1];
    return "";
  };
  // the same material written two ways (a link the agent cited, a row of its inbox) gets the same key
  const citeKey = (url) => {
    const u = String(url || "").replace(/[?#].*$/, "").replace(/\/+$/, "");
    let m;
    if ((m = u.match(/(?:x|twitter)\.com\/.*status\/(\d+)/i))) return "x:" + m[1];
    if ((m = u.match(/(?:arxiv\.org\/(?:abs|pdf)|huggingface\.co\/papers)\/(\d{4}\.\d{4,5})/i))) return "ax:" + m[1];
    return u.replace(/^https?:\/\/(www\.)?/i, "").toLowerCase();
  };
  const cleanSrc = (name) => String(name || "").replace(/[，,]\s*仅标题）/, "）").replace(/（仅标题）/, "");
  const LEN = [["s", "200 字以内", 200], ["m", "200 到 2,000 字", 2000], ["l", "2,000 到 20,000 字", 20000], ["xl", "20,000 字以上", Infinity]];
  const lenOf = (n) => (typeof n === "number" ? LEN.find(([, , top]) => n <= top)[0] : "");
  const runDay = (r) => (String(r).match(/\d{4}-\d{2}-\d{2}$/) || [r])[0];
  let ITEMS = null;
  function items() {
    const L = window.ATLAS_LIBRARY_ITEMS;
    if (ITEMS || !L || L.graph_label !== G.label) return ITEMS;
    const byKey = new Map(), byId = new Map(), shown = new Map();
    SRC.forEach((x) => { byKey.set(citeKey(x.url), x); if (ID_RX.test(x.text)) byId.set(x.text, x); });
    if (LIB) LIB.sources.forEach((s) => { if (s.layer !== "researchers") shown.set(s.name.toLowerCase(), cleanSrc(s.name)); });  // names that differ only in letter case are one source
    const person = Object.fromEntries(P.map((p) => [p.name, p]));
    // agent 把「标题或开头」砍在一个固定长度上，不留记号：很多条正好停在同一个长度，就是砍过的，补一个省略号
    const tlen = (t) => [...String(t || "")].length;  // 按字符数，不按 UTF-16 单元：带 emoji 的标题会多算
    const TCUT = (() => { const n = {}; let top = 0; L.rows.forEach((r) => { const k = tlen(r[8]); n[k] = (n[k] || 0) + 1; if (k > top) top = k; }); return n[top] > 5 ? top : Infinity; })();
    ITEMS = L.rows.map((r, i) => {
      const layer = LAYER_KEYS[r[2]], id = r[9] || "", url = itemUrl(id), author = r[4] || "";
      const cite = byId.get(id) || (url ? byKey.get(citeKey(url)) : null) || null;
      const src = layer === "researchers" ? author : shown.get(String(r[3] || "").toLowerCase()) || cleanSrc(r[3]);
      return { i, run: L.runs[r[0]] || "", t: r[1] || "", layer, via: r[3] || "", src, author, role: r[5] || "", rank: r[6] || "", kind: r[7] || "", title: (r[8] || "") + (tlen(r[8]) >= TCUT ? "…" : ""), id, chars: r[10], len: lenOf(r[10]),
        url: url || (cite ? cite.url : ""), cite, person: layer === "researchers" ? person[author] || null : null, hay: `${r[8] || ""} ${author} ${src}`.toLowerCase() };
    });
    return ITEMS;
  }
  // one group of filters: which value a row has, how a value is shown, and the order of the values where it is fixed
  const FACETS = [
    { k: "ly", label: "谁在说话", get: (it) => it.layer, name: (v) => LAYER_NAME[v] || v, order: LAYER_KEYS, tip: (v) => LAYER_TIP[v] },
    { k: "ro", label: "来源角色", get: (it) => it.role, order: Object.keys(SRC_ROLE), tip: (v) => SRC_ROLE[v] },
    { k: "rk", label: "来源分级", get: (it) => it.rank, order: ["S", "A", "B", "C", "按人定"], note: RANK_TIP },
    { k: "ki", label: "类型", get: (it) => it.kind, name: (v) => KIND_NAME[v] || v, order: Object.keys(KIND_NAME) },
    { k: "so", label: "来源或研究者", get: (it) => it.src, top: 8, find: true },
    { k: "ru", label: "哪次运行读入", get: (it) => it.run, name: (v) => runDay(v) + (String(v).startsWith("boot-") ? "，冷启动" : ""), top: 4, newest: true },
    { k: "ln", label: "篇幅", get: (it) => it.len, name: (v) => (LEN.find(([k]) => k === v) || ["", v])[1], order: LEN.map(([k]) => k) },
    { k: "ci", label: "agent 是否引用过", get: (it) => (it.cite ? "y" : "n"), name: (v) => (v === "y" ? "引用过" : "没引用过"), order: ["y", "n"] },
  ];
  const LIB_KEEP = ["view", ...FACETS.map((f) => f.k), "q", "sort", "more"];
  const libHref = (change) => withQ("people", change, LIB_KEEP);
  function libState() {
    const q = S.v === "people" ? S.q : new URLSearchParams();
    return { view: ["sources", "cited"].includes(q.get("view")) ? q.get("view") : "items", sel: Object.fromEntries(FACETS.map((f) => [f.k, (q.get(f.k) || "").split(",").filter(Boolean)])),
      text: (q.get("q") || "").trim(), sort: ["old", "long"].includes(q.get("sort")) ? q.get("sort") : "new", shown: Math.max(60, +q.get("n") || 0), more: (q.get("more") || "").split(",").filter(Boolean) };
  }
  // the words of a search marked in a text; the text is escaped piece by piece, so a word can never match inside an entity
  function hl(text, words) {
    text = String(text || "");
    const low = text.toLowerCase();
    if (!words.length || low.length !== text.length) return esc(text);
    const on = new Array(text.length).fill(false);
    words.forEach((w) => { for (let at = low.indexOf(w); at >= 0; at = low.indexOf(w, at + w.length)) on.fill(true, at, at + w.length); });
    let out = "";
    for (let i = 0, j; i < text.length; i = j) { j = i; while (j < text.length && on[j] === on[i]) j++; out += on[i] ? `<mark>${esc(text.slice(i, j))}</mark>` : esc(text.slice(i, j)); }
    return out;
  }
  let facetsOpen = false;  // one column: the filters fold away behind a button and stay as the reader left them
  function libParts(st) {
    const all = items(), words = st.text.toLowerCase().split(/\s+/).filter(Boolean);
    const textOk = (it) => words.every((w) => it.hay.includes(w));
    const pass = (it, skip) => FACETS.every((f) => f.k === skip || !st.sel[f.k].length || st.sel[f.k].includes(f.get(it)));
    const base = all.filter(textOk);
    const rows = base.filter((it) => pass(it, null));
    if (st.sort === "old") rows.sort((a, b) => a.t.localeCompare(b.t)); else if (st.sort === "long") rows.sort((a, b) => (b.chars || 0) - (a.chars || 0));
    const toggle = (k, v) => { const cur = st.sel[k]; return libHref({ [k]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(",") }); };
    const facet = (f) => {
      // a group's counts ignore its own picks, so several values of one group can be picked one after another
      const c = {}; base.forEach((it) => { if (pass(it, f.k)) { const v = f.get(it); if (v) c[v] = (c[v] || 0) + 1; } });
      const picked = st.sel[f.k], open = st.more.includes(f.k);
      let vals = f.order ? f.order.filter((v) => c[v] || picked.includes(v)) : Object.keys(c).sort((a, b) => (f.newest ? b.localeCompare(a) : c[b] - c[a] || a.localeCompare(b)));
      if (!f.order) vals = uniq([...vals, ...picked]);
      const head = f.top && !open ? uniq([...vals.slice(0, f.top), ...picked]) : vals, rest = vals.length - head.length;
      const row = (v) => `<li><a href="${toggle(f.k, v)}" data-fk="${esc(f.k + ":" + v)}"${c[v] ? "" : ' class="zero"'}${tipAttr(f.tip ? f.tip(v) : "")}><span class="box">${picked.includes(v) ? ICON.check : ""}</span>${picked.includes(v) ? '<span class="sr">已选</span>' : ""}<span class="lb">${esc(f.name ? f.name(v) : v)}</span><span class="n">${fmt(c[v] || 0)}</span></a></li>`;
      return `<section class="fct" data-facet="${f.k}"><h3 class="fct-h"><span${tipAttr(f.note)}>${f.label}</span></h3>${picked.length ? `<p class="fct-clear"><a href="${libHref({ [f.k]: "" })}">清除</a></p>` : ""}
        ${open && f.find ? `<input class="field" type="search" data-find="${f.k}" placeholder="按名字找" aria-label="在${f.label}里按名字找">` : ""}
        <ul>${head.map(row).join("")}</ul>
        ${rest > 0 ? `<a class="more" data-fk="more:${f.k}" href="${libHref({ more: [...st.more, f.k].join(",") })}">再列出 ${rest} 个</a>` : open && f.top && vals.length > f.top ? `<a class="more" data-fk="more:${f.k}" href="${libHref({ more: st.more.filter((x) => x !== f.k).join(",") })}">收起</a>` : ""}
      </section>`;
    };
    const chips = FACETS.flatMap((f) => st.sel[f.k].map((v) => `<a class="chip-x" href="${toggle(f.k, v)}" aria-label="取消筛选：${esc(f.name ? f.name(v) : v)}">${esc(f.name ? f.name(v) : v)}${ICON.x}</a>`));
    const nPicked = chips.length;
    const cited = (it) => {
      const os = [...it.cite.o].map((oi) => O[oi]), ps = [...it.cite.p].filter((id) => PI[id] !== undefined).map((id) => P[PI[id]]);
      const links = [...os.map((o) => `<a href="${hO(o)}">${esc(short(o))}</a>`), ...ps.map((p) => `<a href="${hP(p)}">${esc(p.name)}</a>`)];
      return `<span>agent 引用过${links.length ? "，用在 " + links.slice(0, 3).join("、") + (links.length > 3 ? ` 等 ${links.length} 处` : "") : ""}</span>`;
    };
    const row = (it) => {
      const who = it.layer === "researchers" ? (it.person ? `<a class="it-src" href="${hP(it.person)}">${hl(it.author, words)}</a>` : `<span class="it-src">${hl(it.author, words)}</span>`) : `<span class="it-src">${hl(it.src, words)}</span>`;
      const tags = it.layer === "researchers" ? [VIA[it.via] || it.via] : [it.role, it.rank ? it.rank + " 级" : ""];
      const title = hl(it.title, words);
      return `<li class="it has-t"><div class="it-k"><span class="k">${esc(KIND_NAME[it.kind] || it.kind)}</span><time datetime="${esc(it.t)}">${esc(it.t.slice(0, 16).replace("T", " "))}</time></div>${it.url ? `<a class="it-t" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${title}</a>` : `<span class="it-t">${title}</span>`}
        <div class="it-top">${who}${tags.filter(Boolean).map((t) => `<span class="dim">${esc(t)}</span>`).join("")}</div>
        <div class="it-m">${it.layer !== "researchers" && it.author && it.author.toLowerCase() !== it.src.toLowerCase() ? `<span>${hl(it.author, words)}</span>` : ""}${typeof it.chars === "number" ? `<span class="num">${fmt(it.chars)} 字</span>` : ""}<span>${esc(runDay(it.run).slice(5))} 那次读入</span>${it.cite ? cited(it) : ""}</div></li>`;
    };
    const list = rows.length ? `<ul class="its">${rows.slice(0, st.shown).map(row).join("")}</ul>${rows.length > st.shown ? `<a class="grp-more" data-fk="more-rows" href="${withQ("people", { n: String(st.shown + 60) }, [...LIB_KEEP, "n"])}">已显示 ${fmt(st.shown)} 条，再显示 60 条</a>` : ""}`
      : empty("没有符合的条目", "去掉一个筛选条件，或者换个搜索词。");
    return { facets: FACETS.map(facet).join(""), n: `${fmt(rows.length)} 条<small>${rows.length < all.length ? `共 ${fmt(all.length)} 条` : "读入的全部"}</small>`,
      list: `${nPicked ? `<p class="chips">${chips.join("")}<a class="more" href="${libHref(Object.fromEntries(FACETS.map((f) => [f.k, ""])))}">全部清除</a></p>` : ""}${list}`, nPicked };
  }
  function libItems(st) {
    if (!items()) return empty("条目没有载入", "这一版数据里没有逐条的清单，可以先信息源。");
    const p = libParts(st);
    const sorts = [["new", "新的在前"], ["old", "旧的在前"], ["long", "长的在前"]];
    return `<div class="lib${facetsOpen ? " f-open" : ""}">
      <div class="lib-side"><button type="button" class="btn facets-toggle" data-act="facets" aria-expanded="${facetsOpen}" aria-controls="libFacets">筛选${p.nPicked ? `，已选 ${p.nPicked} 项` : ""}</button>
        <section class="facets" id="libFacets" data-block="library.facets" aria-labelledby="facetsH"><h2 class="sr" id="facetsH">筛选</h2>${p.facets}</section></div>
      <section class="res" data-block="library.results" aria-labelledby="resH">
        <h2 class="sr" id="resH">筛出来的条目</h2>
        <div class="res-head"><span class="res-n num" id="libN" role="status">${p.n}</span><span class="res-tools"><input class="field" type="search" id="libq" value="${esc(st.text)}" placeholder="搜标题、作者、来源" aria-label="在条目里搜标题、作者或来源">
          <select class="sel" id="libSort" aria-label="排序">${sorts.map(([k, l]) => `<option value="${k}"${st.sort === k ? " selected" : ""}>${l}</option>`).join("")}</select></span></div>
        <div id="libList">${p.list}</div>
      </section></div>`;
  }
  function libSources() {
    const srcOf = (layer) => (LIB ? LIB.sources.filter((x) => x.layer === layer) : []);
    const read = (x) => (x ? `<td class="r num"${x.via ? tipAttr(Object.entries(x.via).map(([k, n]) => `${VIA[k] || k} ${n}`).join(" · ")) : ""}>${fmt(x.n)}</td><td class="r num">${x.cur || `<span class="none">0</span>`}</td>` : `<td class="r none">0</td><td class="r none">0</td>`);
    const readHead = LIB ? `<th scope="col" class="r"${tipAttr(`${LIB.runs.length} 次运行一共读入的条数`)}>读入</th><th scope="col" class="r"${tipAttr(`${RUN_DATE} 这次运行读入的条数`)}>这次</th>` : "";
    const byName = Object.fromEntries(srcOf("researchers").map((x) => [x.name, x]));
    const people = [...P].sort((a, b) => ((byName[b.name] || {}).n || 0) - ((byName[a.name] || {}).n || 0) || b.attention.length - a.attention.length || a.name.localeCompare(b.name))
      .map((p) => `<tr class="click" data-href="${hP(p)}"><th scope="row"><a href="${hP(p)}">${esc(p.name)}</a><span class="t2">${esc(p.handle)}</span></th>
        <td class="hide-n nowrap">${roleChips(p)}</td><td class="hide-n"><span class="clamp small muted">${p.index ? inline(plain(stable(p.index.line))) : ""}</span></td>
        <td class="r num">${p.attention.length}</td>${LIB ? read(byName[p.name]) : ""}</tr>`).join("");
    const table = (layer) => `<div class="scroll-x"><table class="tbl"><caption class="sr">${LAYER_NAME[layer]}这一层的来源</caption><thead><tr><th scope="col">来源</th><th scope="col">角色</th><th scope="col"${tipAttr(RANK_TIP)}>分级</th>${readHead}<th scope="col" class="hide-n">最近读到的一条</th></tr></thead><tbody>${srcOf(layer).map((x) => { const r = x.recent[0]; return `<tr><th scope="row"><a href="${hashFor("people", null, { so: cleanSrc(x.name) })}">${esc(cleanSrc(x.name))}</a></th>
      <td class="nowrap"${tipAttr(SRC_ROLE[x.role] || "")}>${esc(x.role)}</td><td class="num">${esc(x.rank)}</td>${read(x)}
      <td class="hide-n trunc">${r ? `${r.d ? `<span class="num">${esc(String(r.d).slice(5))}</span> ` : ""}${esc(r.t)}` : ""}</td></tr>`; }).join("")}</tbody></table></div>`;
    const sec = (k, n, body) => `<section class="sec lib-sec" data-block="library.sources.${k}"><div class="sec-head"><h2 class="h-sec">${LAYER_NAME[k]}<small>${n}</small></h2><a class="more" href="${hashFor("people", null, { ly: k })}">逐条看这一层</a></div><p class="note">${esc(LAYER_TIP[k])}。</p>${body}</section>`;
    return `${sec("researchers", `${fmt(P.length)} 位`, `<div class="scroll-x"><table class="tbl"><caption class="sr">名单内的研究者</caption><thead><tr><th scope="col">研究者</th><th scope="col" class="hide-n">角色</th><th scope="col" class="hide-n">在做什么</th><th scope="col" class="r"${tipAttr("人物页「现在在关注」里的技术方向数")}>在关注</th>${readHead}</tr></thead><tbody>${people}</tbody></table></div>
        <p class="note">agent 读材料时发现、还不在名单里的人，在<a href="${hashFor("log", "candidates")}">运行页的研究者候选</a>里。</p>`)}
      ${srcOf("field").length ? sec("field", `${srcOf("field").length} 个来源`, table("field")) : ""}
      ${srcOf("outside").length ? sec("outside", `${srcOf("outside").length} 个来源`, table("outside")) : ""}
      ${LIB ? "" : `<p class="note">来源统计那一份数据没有载入，这里只有名单里的研究者，研究圈和外部两层看不到。刷新页面再试一次。</p>`}`;
  }
  let citedShown = 200;  // 「再显示 200 条」加上去的
  function libCited() {
    const t = S.q.get("t"), f = SRC_TYPES.some(([k]) => k === t) ? t : "all";
    const n = (k) => SRC.filter((x) => k === "all" || x.type === k).length;
    const seg = tabs("按材料类型筛选", [["all", "全部"], ...SRC_TYPES.map(([k, l]) => [k, l])].filter(([k]) => n(k)).map(([k, l]) => [hashFor("people", null, k === "all" ? { view: "cited" } : { view: "cited", t: k }), l, n(k), f === k]), "sub");
    const list = SRC.filter((x) => f === "all" || x.type === f);
    // 「论文」「HF」这样的标注被几十条链接共用，光看标注分不出是哪一条：把地址也写出来
    const where = (u) => { try { const p = new URL(u), s = p.hostname.replace(/^www\./, "") + decodeURIComponent(p.pathname).replace(/\/+$/, ""); return s.length > 46 ? s.slice(0, 20) + "…" + s.slice(-24) : s; } catch (e) { return ""; } };
    const row = (x) => `<tr><th scope="row"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(ID_RX.test(x.text) ? where(x.url) : x.text)}</a>${ID_RX.test(x.text) ? "" : ` <span class="muted small">${esc(where(x.url))}</span>`}${x.ctx ? `<span class="t2 clamp">${esc(cut(noIt(plain(x.ctx)).replace(/^\s*\d{4}(-\d{2}){0,2}\s*[·:：]?\s*/, ""), 120))}</span>` : ""}</th>
      <td class="num nowrap hide-n">${esc(x.date || "")}</td><td>${[...x.o].map((oi) => objLink(O[oi])).join(" ")} ${[...x.p].filter((id) => PI[id] !== undefined).map((id) => `<a class="small" href="${hP(P[PI[id]])}">${esc(P[PI[id]].name)}</a>`).join("、")}</td></tr>`;
    return `<section class="sec lib-sec" data-block="library.cited"><h2 class="h-sec">agent 引用过的链接</h2><p class="note">agent 在技术方向和人物页里引用过的原始链接，每行下面是引用它的那句话。</p>${seg}
      <div class="scroll-x"><table class="tbl"><caption class="sr">agent 引用过的原始链接</caption><thead><tr><th scope="col">材料</th><th scope="col" class="hide-n">日期</th><th scope="col">用在哪个方向，或者谁的页面</th></tr></thead><tbody>${list.slice(0, citedShown).map(row).join("")}</tbody></table></div>
      ${list.length > citedShown ? `<p class="acts"><button type="button" class="btn" data-act="cited-more">已显示 ${fmt(citedShown)} 条，再显示 200 条</button></p>` : ""}</section>`;
  }
  function vPeople() {
    if (S.id && PI[S.id] !== undefined) return personPage(P[PI[S.id]]);
    if (HUB.wait) return `<div class="page" data-block="library"><header class="pg-head"><h1 class="h-page">资料库</h1><p class="sub">正在读取这台电脑上的资料库。</p></header></div>`;
    if (HUB.on) return hubLibrary();
    const st = libState(), tot = LIB ? LIB.totals : {}, n3 = (k) => (typeof tot[k] === "number" ? tot[k] : 0), sum = LIB ? n3("researchers") + n3("field") + n3("outside") : 0;
    const nSrc = P.length + (LIB ? LIB.sources.filter((x) => x.layer !== "researchers").length : 0);
    return `<div class="page" data-block="library"><header class="pg-head"><h1 class="h-page">资料库</h1>
      <p class="sub">研究 agent 读过的全部材料。${LIB ? `${LIB.runs.length} 次运行一共读入 ${fmt(sum)} 条：研究者 ${fmt(n3("researchers"))}、研究圈 ${fmt(n3("field"))}、外部 ${fmt(n3("outside"))}。` : ""}</p>
      ${HUB.off || HUB.gone ? `<p class="note">${HUB.off ? "现在显示的是 agent 读过的静态条目。" : "连不上这台电脑上的资料库，现在只显示 agent 读过的静态条目。地址里只有本机资料库才有的筛选没有生效。"}</p><p class="acts"><button type="button" class="btn" data-act="hub-again">重新连接</button></p>` : ""}</header>
      ${libTabs(st.view, sum || null, nSrc)}
      ${st.view === "sources" ? `<div class="lib-secs">${libSources()}</div>` : st.view === "cited" ? `<div class="lib-secs">${libCited()}</div>` : libItems(st)}</div>`;
  }

  // ---------- 本机全量: the same library over the researcher hub's /api, when that service hosts the page ----------
  // The hub (researcher-hub/server/hub.py, on the reader's own machine) serves this page at / and its store at /api.
  // The page asks /api/meta once: `atlas: true` there means the library shows the hub's whole store, every post and
  // report it holds, in place of the rows of library-items.js. Hub content is fetched as it is read: none of it is in
  // this repo or in the published artifact. The page asks only the server it came from, and only when it is opened on
  // its own: inside a host's frame (the published artifact, the DSH panel) it asks nothing unless the host says so
  // with ?hub=1 (the page's own server) or ?hub=<the address of a hub on this machine>.
  const LOOPBACK = /^(127\.0\.0\.1|localhost|\[::1\])$/;
  const HUB = { on: false, off: false, gone: false, wait: false, base: null, meta: null, people: [], sources: [], personBy: new Map(), sourceBy: new Map() };  // off: 读者自己选了先看静态条目
  HUB.base = (() => {
    const q = new URLSearchParams(location.search), want = q.get("hub"), web = /^https?:$/.test(location.protocol);
    if (want === "1") return web ? "" : null;
    // a path on the page's own server: a host that forwards the hub behind its own login (the DSH plugin, /api/atlas/hub)
    if (want && /^\/[A-Za-z0-9_\-\/]*$/.test(want) && !want.startsWith("//")) return web ? want.replace(/\/+$/, "") : null;
    if (want) { try { const u = new URL(want); return /^https?:$/.test(u.protocol) && LOOPBACK.test(u.hostname) ? u.origin : null; } catch (e) { return null; } }
    let framed = true;
    try { framed = window.parent !== window; } catch (e) { /* a frame that cannot see its parent is still a frame */ }
    return web && !framed && q.get("embed") !== "1" ? "" : null;
  })();
  HUB.asked = new URLSearchParams(location.search).has("hub") && HUB.base !== null;  // 宿主明确说了这台机器上有资料库
  HUB.wait = HUB.base !== null;
  const normName = (s) => String(s || "").toLowerCase().replace(/[\s\-_.]/g, "");  // the hub matches names the same way
  const hubMemo = new Map();
  function hubGet(path, params) {
    const q = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, v]) => { if (v !== "" && v !== null && v !== undefined) q.set(k, String(v)); });
    const qs = q.toString(), url = `${HUB.base}/api/${path}${qs ? "?" + qs : ""}`, hit = hubMemo.get(url);
    if (hit && Date.now() - hit.at < 60000) return hit.p;  // the hub takes in new material every few minutes
    // 400 means the address carries a value the store does not know; it answers with a sentence worth showing
    const p = fetch(url, { signal: AbortSignal.timeout(15000) }).then(async (r) => {  // 服务挂住不答时，等 15 秒就算失败
      if (r.ok) return r.json();
      const said = r.status === 400 ? await r.json().then((x) => x && x.error, () => "") : "";
      const e = new Error("hub " + r.status); e.said = said || ""; e.status = r.status; throw e;
    });
    hubMemo.set(url, { at: Date.now(), p });
    p.catch(() => hubMemo.delete(url));
    if (hubMemo.size > 80) hubMemo.delete(hubMemo.keys().next().value);
    return p;
  }
  function hubStart() {
    if (HUB.base === null) return;
    // The page waits 6 s, then goes on with the agent's rows. A hub that answers after that (one that has just been
    // started is busy importing) still switches the library over, and the page says so.
    let shown = false, answered = false;  // answered: 这台服务器答了话，只是它不是资料库（线上的页面就是这样）
    const show = (on) => {
      if (shown && !on) return;
      const late = shown;
      shown = true; HUB.wait = false;
      if (!on) HUB.gone = HUB.asked || !answered;  // 说好了有资料库，或者根本连不上，才算连不上
      if (on) { HUB.on = true; hubSwitcher(); asStart(); }
      renderChrome();
      if (S.v === "people") render(true);
      if (on && late) toast("读到这台电脑上的资料库了，资料库改为显示它的全部内容。");
    };
    setTimeout(() => show(false), 6000);
    fetch(`${HUB.base}/api/meta`).then((r) => { answered = true; return r.ok ? r.json() : null; }).then((m) => {
      if (!m || m.atlas !== true) return show(false);
      // the names behind the ids: people and sources are few, and every page of the library needs them
      return Promise.all([hubGet("people", { sort: "items" }), hubGet("sources", { sort: "layer" })]).then(([people, sources]) => {
        ["status_labels", "kind_labels", "channel_labels", "content_labels", "substance_labels"].forEach((k) => { if (!m[k] || typeof m[k] !== "object") m[k] = {}; });  // 旧版本的资料库可能没写某一组名字
        HUB.meta = m; HUB.people = people; HUB.sources = sources;
        people.forEach((p) => [p.id, p.name, p.name_zh].filter(Boolean).forEach((n) => HUB.personBy.set(normName(n), p)));
        sources.forEach((s) => [s.id, s.name, ...(s.aliases || [])].filter(Boolean).forEach((n) => HUB.sourceBy.set(String(n).toLowerCase(), s)));
        show(true);
      });
    }).catch(() => show(false));
  }
  // the search panel (⌘K) also finds the people and the sources that only the hub knows
  function hubSwitcher() {
    const have = new Set(ALL.map((x) => x.label.toLowerCase()));
    HUB.people.forEach((p) => { if (!atlasPerson(p.id, p.name)) ALL.push({ label: hubName(p), kind: "研究者 · " + (HUB.meta.status_labels[p.status] || "资料库"), h: hashFor("people", null, { person: p.id }), k: [p.id, p.name, p.name_zh, p.org].filter(Boolean).join(" ").toLowerCase() }); });
    HUB.sources.forEach((s) => { if (s.layer !== "researchers" && !have.has(s.name.toLowerCase())) ALL.push({ label: s.name, kind: `来源 · ${LAYER_NAME[s.layer] || ""} · 库里 ${fmt(s.n_items)} 条`, h: hashFor("people", null, { so: s.id }), k: [s.id, s.name, ...(s.aliases || [])].join(" ").toLowerCase() }); });
  }
  // the same person in Atlas (a page the agent keeps) and in the hub (everything collected from and about them)
  const ATLAS_P = new Map();
  P.forEach((p) => [p.id, p.handle, ...String(p.name).split(" / "), ...(p.aka || [])].filter(Boolean).forEach((n) => ATLAS_P.set(normName(n), p)));
  const atlasPerson = (id, name) => ATLAS_P.get(normName(name)) || ATLAS_P.get(normName(id)) || null;
  const hubPerson = (p) => [p.id, ...String(p.name).split(" / "), p.handle].map((n) => HUB.personBy.get(normName(n))).find(Boolean) || null;
  const hubName = (p) => (p.name_zh ? `${p.name_zh} ${p.name}` : p.name);
  const personLabel = (id) => { const p = HUB.personBy.get(normName(id)); return p ? hubName(p) : id; };

  // 「signal 12 引用的」: the name the page itself uses for an address the agent cited
  function refName(ref) {
    const m = String(ref || "").match(/^(signal|topic|person)-([A-Za-z0-9][A-Za-z0-9-]*)$/);
    if (!m) return ref;
    const w = m[1] === "signal" ? ACTIVE.find((x) => x.num === m[2]) || SG.find((x) => x.id === m[2]) : null;
    const o = m[1] === "topic" && OI[m[2]] !== undefined ? O[OI[m[2]]] : null, p = m[1] === "person" && PI[m[2]] !== undefined ? P[PI[m[2]]] : null;
    return w ? `观察 ${w.num || w.id}` : o ? short(o) : p ? p.name : ref;
  }
  // the groups of filters; `k` is the key in the page's address, `api` the hub's name for it
  const AGENT_NAME = { read: "agent 读过", unread: "agent 没读过", cited: "agent 引用过" };
  const KIND_ALIAS = { tweet: "post", retweet: "repost", blog: "article", "paper-title": "paper" };  // the artifact's words for the same kinds
  // one word per kind in both libraries: the page's own where it has one, the hub's for the kinds only the hub holds
  const HKIND = { post: KIND_NAME.tweet, reply: KIND_NAME.reply, quote: KIND_NAME.quote, repost: KIND_NAME.retweet, paper: KIND_NAME.paper, repo: KIND_NAME.repo, release: KIND_NAME.release, article: KIND_NAME.article };
  const kindName = (k) => HKIND[k] || HUB.meta.kind_labels[k] || k;
  const HFACETS = [
    { k: "ly", api: "layer", label: "谁在说话", order: LAYER_KEYS, name: (v) => LAYER_NAME[v] || v, tip: (v) => LAYER_TIP[v] },
    { k: "person", api: "person", label: "研究者", top: 6, find: true, hide: ["none"] },
    { k: "so", api: "source", label: "来源", top: 6, find: true, hide: ["none"] },
    { k: "ro", api: "role", label: "来源角色", order: Object.keys(SRC_ROLE), tip: (v) => SRC_ROLE[v] },
    { k: "rk", api: "tier", label: "来源分级", order: ["S", "A", "B", "C", "none"], name: (v, l) => (v === "none" ? "没有分级" : l), note: RANK_TIP },
    { k: "ki", api: "kind", label: "类型", top: 6, name: (v) => kindName(v) },
    { k: "channel", api: "channel", label: "发在哪里", top: 6 },
    // 知识归类: the store labels each item by what it carries. Items not labelled yet fall in none of these.
    { k: "content", api: "content", label: "内容类型", top: 6, note: "这一条是一手工作、拆解分析、观点判断，还是转述和宣传。还在逐条归类，没归到的条目不在这几项里。" },
    { k: "substance", api: "substance", label: "信息量", order: ["2", "1", "0"], note: "这一条有没有可以核对的一手细节。" },
    { k: "agent", api: "agent", label: "研究 agent", order: ["read", "unread", "cited"], name: (v) => AGENT_NAME[v] || v },
    { k: "group", api: "group", label: "方向", fold: true, hide: ["none"] },
    { k: "direction", api: "direction", label: "这条讲的方向", fold: true, note: "这一条本身讲的方向，和上面的「方向」（人或信息源登记的方向）不是一回事。" },
    { k: "topic", api: "topic", label: "话题", fold: true, top: 8, find: true, note: "归类时记下的话题标签，这里列条数最多的那些。" },
    { k: "region", api: "region", label: "地区", fold: true, hide: ["none"] },
    { k: "status", api: "status", label: "名单状态", fold: true, hide: ["none"], note: "研究者在名单里的状态，由你在资料库里决定。来源没有这一项。" },
    { k: "ru", api: "run", label: "哪次运行读入", fold: true, newest: true, name: (v) => runDay(v) + (String(v).startsWith("boot-") ? "，冷启动" : "") },
  ];
  const HSPLIT = 9;  // the groups above the two dates in the column; the rest go under them
  // what an address of the library keeps when one filter changes. `cited_by` (material a signal or a direction cites),
  // `no_reposts` and `labeled` have no group in the column: a link or the assistant sets them, and a chip takes them off.
  // `pin` (one item shown on top of the list) is left out on purpose: it belongs to one address and goes when the list changes.
  const HKEEP = ["view", ...HFACETS.map((f) => f.k), "about", "cited_by", "no_reposts", "labeled", "since", "until", "q", "sort", "more"];
  // the orders the hub offers; the address carries one only when it is not the first
  const HSORT = [["new", "新的在前"], ["old", "旧的在前"], ["fetched", "最近抓到的在前"], ["cited", "agent 引用多的在前"], ["agent", "agent 读到次数多的在前"]];
  const hubHref = (change) => withQ("people", change, HKEEP);
  const pinHref = (uid) => withQ("people", { pin: uid }, [...HKEEP, "pin"]);  // the same filters, with one item open in the reading view
  const hubLabel = (f, v) => {
    const m = HUB.meta;
    if (f.k === "person") return personLabel(v);
    if (f.k === "so") return (HUB.sourceBy.get(String(v).toLowerCase()) || { name: v }).name;
    return ({ ly: LAYER_NAME, channel: m.channel_labels, status: m.status_labels, content: m.content_labels, substance: m.substance_labels }[f.k] || {})[v] || v;
  };
  function hubState() {
    const q = S.v === "people" ? S.q : new URLSearchParams(), list = (k) => (q.get(k) || "").split(",").filter(Boolean);
    const day = (k) => (/^\d{4}-\d{2}-\d{2}$/.test(q.get(k) || "") ? q.get(k) : "");
    const st = { view: ["sources", "cited", "portrait"].includes(q.get("view")) ? q.get("view") : "items", sel: Object.fromEntries(HFACETS.map((f) => [f.k, list(f.k)])),
      about: list("about"), citedBy: list("cited_by"), noRe: q.get("no_reposts") === "1", pin: (q.get("pin") || "").trim(),
      labeled: ["1", "0"].includes(q.get("labeled")) ? q.get("labeled") : "",
      since: day("since"), until: day("until"), text: (q.get("q") || "").trim(), sort: HSORT.some(([k]) => k === q.get("sort")) ? q.get("sort") : "new", shown: Math.min(600, Math.max(60, +q.get("n") || 0)), more: list("more"), moved: false };
    // a source or a person may arrive by name, and a kind or 「引用过」 in the artifact's words: the hub wants its own
    const so = [], person = [...st.sel.person];
    // #person-<id> of someone the agent keeps no page for is that person's own list
    if (S.v === "people" && S.id && !person.length && !st.about.length && HUB.personBy.has(normName(S.id))) person.push(S.id);
    st.sel.so.forEach((v) => {
      const s = HUB.sourceBy.get(v.toLowerCase()), p = s ? null : HUB.personBy.get(normName(v));
      if (s) so.push(s.id); else if (p) person.push(p.id); else so.push(v);
    });
    const own = (v) => (v === "none" || v === "any" ? v : (HUB.personBy.get(normName(v)) || { id: v }).id);
    const next = { so: uniq(so), person: uniq(person.map(own)), ki: uniq(st.sel.ki.map((v) => KIND_ALIAS[v] || v)), rk: uniq(st.sel.rk.map((v) => (v === "按人定" ? "none" : v))), agent: q.get("ci") === "y" ? uniq([...st.sel.agent, "cited"]) : st.sel.agent };
    Object.keys(next).forEach((k) => { if (next[k].join(",") !== st.sel[k].join(",")) st.moved = true; st.sel[k] = next[k]; });
    const about = uniq(st.about.map(own));
    if (about.join(",") !== st.about.join(",") || q.get("ci")) st.moved = true;
    st.about = about;
    // a portrait is one person's: any other address with view=portrait is the list
    if (st.view === "portrait" && !(st.sel.person.length === 1 && HUB.personBy.has(normName(st.sel.person[0])) && !st.about.length)) st.view = "items";
    return st;
  }
  // the reader's filters in the hub's own words; where a name came in, the address is rewritten to match
  function hubSync() {
    const st = hubState();
    if (st.moved || S.id) {
      const to = Object.assign(Object.fromEntries(HFACETS.map((f) => [f.k, st.sel[f.k].join(",")])), { about: st.about.join(",") });
      history.replaceState(null, "", withQ("people", to, [...HKEEP, "n", "pin"]));
      readHash();
    }
    return st;
  }
  const hubQuery = (st) => Object.assign(Object.fromEntries(HFACETS.map((f) => [f.api, st.sel[f.k].join(",")])), { about: st.about.join(","), cited_by: st.citedBy.join(","), no_reposts: st.noRe ? "1" : "", labeled: st.labeled, since: st.since, until: st.until, q: st.text });
  // the list also depends on the order; the counts beside it do not, so they keep their own key
  const hubListQuery = (st) => Object.assign({ sort: st.sort === "new" ? "" : st.sort }, hubQuery(st));
  const hubKey = (st) => JSON.stringify(hubListQuery(st));
  const hubFKey = (st) => JSON.stringify(hubQuery(st));

  let HV = null;                 // what is on screen: the list { key, total, items }, the counts beside it { fkey, facets }, error
                                 // (key or fkey null: that answer has not come in yet)
  let hubSeq = 0;                // a newer request makes an older answer stale
  let hubAsk = null;             // the filters that were asked for last
  const hubOpen = new Set();     // folded groups of filters the reader opened
  const hubFull = new Map();     // uid → the whole item, for the rows the reader opened
  const hubWho = new Map();      // person id → { at, d, err }: the hub's page of that person, asked again after a minute
  let hubPinned = null;          // the item the address pins on top of the list: { uid, it, err }
  const PAGE = 60;
  // a person's page is in: the head of their list, or their portrait, is drawn with it
  const hubPersonIn = () => { if (!HUB.on || S.v !== "people") return; if (hubState().view === "portrait") render(true); else hubPaint("list"); };
  function hubWhoGet(id) {
    const hit = hubWho.get(id);
    if (!hit || Date.now() - hit.at > 60000) {
      hubWho.set(id, { at: Date.now(), d: hit ? hit.d : null, err: false });
      hubGet("person", { id }).then((d) => { hubWho.set(id, { at: Date.now(), d, err: false }); hubPersonIn(); },
        () => { hubWho.set(id, { at: Date.now(), d: (hubWho.get(id) || {}).d || null, err: true }); hubPersonIn(); });
    }
    return hubWho.get(id);
  }
  // the pinned item is asked for by itself: it need not be in the list under it
  function hubPin(st) {
    if (!st.pin) { hubPinned = null; return null; }
    if (!hubPinned || hubPinned.uid !== st.pin) {
      const uid = st.pin, mine = hubPinned = { uid, it: null, err: false };
      hubGet("item", { uid }).then((it) => {
        if (hubPinned !== mine) return;
        const hp = it.person_id ? HUB.personBy.get(normName(it.person_id)) : null;
        mine.it = Object.assign({ person_name_zh: hp ? hp.name_zh : "" }, it); hubFull.set(uid, it); hubPaint("pin");
      }, (e) => { if (hubPinned === mine) { mine.err = e && e.status === 404 ? "gone" : "down"; hubPaint("pin"); } });
    }
    return hubPinned;
  }
  // The list comes back at once; counting every group of filters takes the hub about a second on a large store. Each
  // is put on screen as it arrives, and until then what was there stays, dimmed.
  function hubLoad(st, key) {
    const seq = ++hubSeq, fkey = hubFKey(st), lq = hubListQuery(st), page = (limit, offset) => hubGet("items", Object.assign({ limit, offset: offset || "", snippet: 600 }, lq));
    const have = () => (HV && !HV.error ? HV : { key: null, total: 0, items: [], fkey: null, facets: null, error: false });
    let dead = false;
    const fail = (e) => { if (seq !== hubSeq || dead) return; dead = true; HV = { key, total: 0, items: [], fkey, facets: null, error: true, said: (e && e.said) || "" }; hubAsk = null; hubPaint(); };  // hubAsk 清掉：同一组筛选还能再问一次
    if (HV && HV.error) HV = null;  // 上一次是错误态，重来的时候先回到「正在读取」
    hubAsk = key;
    page(Math.min(st.shown, 200)).then(async (first) => {
      const items = first.items.slice();
      while (items.length < Math.min(st.shown, first.total)) {  // a reader who comes back to a long list gets all of it back
        const more = await page(Math.min(200, st.shown - items.length), items.length);
        if (!more.items.length) break;
        items.push(...more.items);
      }
      if (seq !== hubSeq || dead) return;
      HV = Object.assign({}, have(), { key, total: first.total, items });
      hubPaint("list");
    }).catch(fail);
    if (have().fkey !== fkey) hubGet("facets", hubQuery(st)).then((facets) => { if (seq !== hubSeq || dead) return; HV = Object.assign({}, have(), { fkey, facets }); hubPaint("facets"); }, fail);
  }
  // text as the hub holds it: links made clickable, the words of a search marked, line breaks kept
  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
  function hubText(text, words) {
    return String(text || "").split(/(https?:\/\/[^\s<>"'，。；、）】]+)/).map((part, i) => {
      if (i % 2 === 0) return hl(part, words).replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");
      const tail = (part.match(/[.,;:!?)\]]+$/) || [""])[0], url = tail ? part.slice(0, -tail.length) : part;  // the sentence's own full stop or bracket is not part of the link
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(cut(url.replace(/^https?:\/\/(www\.)?/, ""), 48))}</a>${esc(tail)}`;
    }).join("");
  }
  // where the agent used an item: the address of a signal, a direction or a person page, under the name the page uses
  function citeLink(c) {
    const m = String(c.ref || "").match(/^(signal|topic|person)-([A-Za-z0-9][A-Za-z0-9-]*)$/);
    if (!m) return "";
    const w = m[1] === "signal" ? ACTIVE.find((x) => x.num === m[2]) : null, o = m[1] === "topic" && OI[m[2]] !== undefined ? O[OI[m[2]]] : null, p = m[1] === "person" && PI[m[2]] !== undefined ? P[PI[m[2]]] : null;
    const text = w ? `观察 ${w.num}` : o ? short(o) : p ? p.name : "";
    return text ? `<a href="#${m[0]}"${tipAttr(w ? wTitle(w) : "")}>${esc(text)}</a>` : "";
  }
  const hubTime = (t) => { const s = String(t || ""); return /T00:00:00Z?$/.test(s) ? s.slice(0, 10) : s.slice(0, 16).replace("T", " "); };
  function hubRow(it, words, st) {
    const m = HUB.meta, ap = it.person_id ? atlasPerson(it.person_id, it.person_name) : null, full = hubFull.get(it.uid);
    const name = it.person_name ? (it.person_name_zh ? `${it.person_name_zh} ${it.person_name}` : it.person_name) : "";
    const who = it.person_id ? `<a class="it-src" href="${ap ? hP(ap) : hashFor("people", null, { person: it.person_id })}">${hl(name || it.person_id, words)}</a>`
      : it.source_id ? `<a class="it-src" href="${hashFor("people", null, { so: it.source_id })}">${hl(it.source_name || it.source_id, words)}</a>` : `<span class="it-src">${esc(it.source || "没写来源")}</span>`;
    const where = m.channel_labels[it.channel] || it.channel;
    // one line under the title, always in the same order: where it was published, what kind of thing it is, then how the source is ranked
    const tags = it.person_id ? [where, it.source_name] : [where, it.role, it.tier ? it.tier + " 级" : ""];
    const kline = `<div class="it-k"><span class="k">${esc(kindName(it.kind))}</span><time datetime="${esc(it.published_at || "")}">${esc(hubTime(it.published_at))}</time></div>`;
    const url = safeUrl(it.url), text = String(it.text || ""), long = it.truncated || (it.length || text.length) > 400;
    const lead = it.title && text && text !== it.title ? text.replace(/\s+/g, " ") : "";  // a titled item: the start of its text under the title
    const parT = it.parent && it.parent.text ? String(it.parent.text) : "";
    // a repost carries the original's own text, so the two would read the same twice: keep the body, leave the line above it as the attribution
    const sameAsPar = !!parT && parT.trim() === text.trim();
    const parWord = it.kind === "quote" ? "引用" : it.kind === "repost" ? "转发" : "回复";
    const par = parT ? `<p class="it-par${sameAsPar ? "" : " clamp"}">${parWord}${it.parent.author ? " @" + esc(it.parent.author) : ""}${sameAsPar ? "" : `：${hl(cut(parT, 280), words)}`}</p>` : "";
    const body = full ? `<div class="it-x full">${hubText(full.text, words)}</div>`
      : it.title ? (lead ? `<p class="it-x pre clamp">${hl(cut(lead, 200), words)}</p>` : "")
        : `<div class="it-x${long ? " clip" : ""}">${hubText(text, words)}</div>`;
    const runs = it.agent_runs || [], cites = (it.agent_cites || []).map(citeLink).filter(Boolean);
    const reading = !!(st && st.pin === it.uid);  // this row is the one open in the reading view
    const meta = [url ? `<span class="act"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">原文</a></span>` : "",
      !reading && !it.title ? `<span class="act"><a href="${pinHref(it.uid)}">单独打开</a></span>` : "",
      it.title && it.length ? `<span class="num">${fmt(it.length)} 字</span>` : "",
      runs.length ? `<span>agent 在${runs.length > 1 ? ` ${runs.length} 次运行里` : ` ${esc(runDay(runs[0]).slice(5))} 那次`}读过</span>` : "",
      cites.length ? `<span>agent 引用过，用在 ${cites.slice(0, 3).join("、")}${cites.length > 3 ? ` 等 ${cites.length} 处` : ""}</span>` : "",
      reading ? "" : full ? `<span class="act"><button type="button" class="more" data-act="hub-close" data-fk="row:${esc(it.uid)}" aria-expanded="true">收起</button></span>` : (it.title ? lead && (it.truncated || lead.length > 120) : long) ? `<span class="act"><button type="button" class="more" data-act="hub-open" data-fk="row:${esc(it.uid)}" aria-expanded="false">展开全文</button></span>` : "",
      DSH_AGENT ? `<span class="act"><button type="button" class="more" data-act="ask-dsh" data-fk="ask:${esc(it.uid)}"${tipAttr("把这一条放进对话输入框，问 DSH 里的 agent")}>问 agent</button></span>`
        : AS.ok ? `<span class="act"><button type="button" class="more" data-act="as-attach" data-fk="ask:${esc(it.uid)}"${tipAttr("把这一条附给研究助理，就着它提问")}>问助理</button></span>` : ""];
    const top = `<div class="it-top">${who}${tags.filter(Boolean).map((t) => `<span class="dim">${esc(t)}</span>`).join("")}</div>`;
    // a titled item reads title, then who and where, then the start of its text; a post has no title, so who said it leads
    return `<li class="it${it.title ? " has-t" : ""}" data-uid="${esc(it.uid)}">${kline}${it.title ? (reading ? `<h3 class="it-t">${hl(it.title, words)}</h3>` : `<a class="it-t" href="${pinHref(it.uid)}">${hl(it.title, words)}</a>`) : ""}
      ${top}${par}${body}${hubLabels(it, !!full, st)}<div class="it-m">${meta.filter(Boolean).sort((a, b) => a.startsWith('<span class="act"') - b.startsWith('<span class="act"')).join("")}</div></li>`;
  }
  // beside the text in the reading view: what the store knows about this item, and questions to put to the agent
  const ASK_PRESETS = ["这一条的要点是什么？", "这里面哪些说法有一手依据，哪些只是转述？", "资料库里还有谁讲过同一件事？"];
  function hubAside(it) {
    const L = it.labels || {}, runs = it.agent_runs || [], cites = (it.agent_cites || []).map(citeLink).filter(Boolean);
    const facts = [L.content ? ["内容类型", esc(L.content_label || L.content)] : null,
      typeof L.substance === "number" ? ["信息量", esc((HUB.meta.substance_labels || {})[String(L.substance)] || "")] : null,
      (L.topics || []).length ? ["话题", L.topics.map((t) => esc(t)).join("、")] : null,
      it.length ? ["篇幅", `<span class="num">${fmt(it.length)} 字</span>`] : null,
      ["研究 agent", runs.length ? `在 ${runs.length} 次运行里读过${cites.length ? "，用在 " + cites.slice(0, 3).join("、") : ""}` : "没读过"]].filter((x) => x && x[1]);
    const ask = DSH_AGENT ? `<section class="rdr-sec"><h4 class="rdr-h">就这一条提问</h4><ul class="rdr-ask">${ASK_PRESETS.map((q) => `<li><button type="button" data-act="ask-dsh" data-fk="ask:${esc(it.uid)}" data-q="${esc(q)}">${esc(q)}</button></li>`).join("")}</ul><p class="note">点一个问题，它会连同这一条放进对话的输入框，你可以改了再发。</p></section>` : "";
    return `<aside class="rdr-side" aria-label="这一条的要点">
      ${L.note ? `<section class="rdr-sec"><h4 class="rdr-h">要点</h4><p>${esc(L.note)}</p></section>` : ""}
      <section class="rdr-sec"><h4 class="rdr-h">这一条</h4><dl class="kv">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></section>${ask}</aside>`;
  }
  // 知识归类 under a row: what kind of content it is, and its topics. Three things are left off:
  // the middle step of 信息量 ("有具体信息"), which is the common case and says nothing a reader can act on;
  // a value the reader is filtering by, which the chip above the list already says and every row would repeat;
  // and the grader's own note, which shows only on an opened row.
  function hubLabels(it, full, st) {
    const L = it.labels;
    if (!L) return "";
    const only = (k, v) => !(st && st.sel[k].length === 1 && st.sel[k][0] === v);
    const sub = [0, 2].includes(L.substance) && only("substance", String(L.substance)) ? (HUB.meta.substance_labels || {})[String(L.substance)] : "";
    const bits = [L.content && only("content", L.content) ? `<a class="lb-c" href="${hashFor("people", null, { content: L.content })}"${tipAttr("内容类型。点一下只看这一类")}>${esc(L.content_label || L.content)}</a>` : "",
      sub ? `<span class="lb-s"${tipAttr("信息量")}>${esc(sub)}</span>` : "",
      ...(L.topics || []).filter((t) => only("topic", t)).slice(0, 4).map((t) => `<a class="lb-t" href="${hashFor("people", null, { topic: t })}"${tipAttr("话题。点一下只看这个话题")}>${esc(t)}</a>`),
      full && L.note ? `<span class="lb-n">${esc(L.note)}</span>` : ""].filter(Boolean);
    return bits.length ? `<p class="it-lb">${bits.join("")}</p>` : "";
  }
  // the head of the list when it is one person's or one source's: who it is, where they publish, how far the store reaches
  const CHECKED = { likely: "名字和机构对得上，没有直接链接", unverified: "还没核实是不是本人" };
  const COVER = { partial: "只抓到一部分", blocked: "被拦住了", "not-found": "没有账号", private: "不公开，没有抓取" };
  function hubPersonTabs(hp, ap, on) {
    const drawn = hp.portrait || (((hubWho.get(hp.id) || {}).d || {}).portrait ? 1 : 0);  // the list of people says who has a portrait; one written since shows once the person's page is read
    return tabs("这位研究者的内容", [...(ap ? [[hP(ap), "agent 的记录", null, on === "atlas"]] : []),
      ...(drawn || on === "portrait" ? [[hashFor("people", null, { person: hp.id, view: "portrait" }), "画像", null, on === "portrait"]] : []),
      [hashFor("people", null, { person: hp.id }), "本人发的", hp.n_items, on === "own"], [hashFor("people", null, { about: hp.id }), "报道与访谈", hp.n_about, on === "about"]], "sub");
  }
  function hubPersonHead(id, on) {
    const hp = HUB.personBy.get(normName(id));
    if (!hp) return "";
    const m = HUB.meta, ap = atlasPerson(hp.id, hp.name), d = hubWhoGet(hp.id).d;
    const chans = d ? d.channels.map((c) => {
      const n = (d.by_channel[c.channel] || {}).n, cov = d.coverage[c.channel], to = cov && cov.to ? `抓到 ${cov.to.slice(0, 10)}` : "";
      const bits = [n ? `${fmt(n)} 条` : "", cov && COVER[cov.status] ? COVER[cov.status] : to, CHECKED[c.verified] || ""].filter(Boolean).join("，");
      const label = m.channel_labels[c.channel] || c.channel, at = /^https?:/.test(c.handle) ? "" : " " + c.handle;
      return `<li>${safeUrl(c.url) ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(label + at)}</a>` : esc(label + at)}${bits ? `<span class="muted"> ${esc(bits)}</span>` : ""}</li>`;
    }).join("") : "";
    return `<section class="hub-head" data-block="library.person">
      <div class="hub-id"><h2 class="h-item">${esc(hubName(hp))}</h2><span class="tag"${tipAttr("在名单里的状态")}>${esc(m.status_labels[hp.status] || hp.status || "")}</span></div>
      <p class="note">${esc([hp.org, hp.group, hp.region].filter(Boolean).join(" · "))}</p>
      ${hp.summary && on !== "portrait" ? `<p class="sub">${esc(hp.summary)}</p>` : ""}
      ${chans ? `<ul class="hub-ch">${chans}</ul>` : ""}
      ${HUB.base.startsWith("/") ? "" : `<p class="hub-more"><a href="${esc(HUB.base)}/library/#p=${encodeURIComponent(hp.id)}" target="_blank" rel="noopener noreferrer"${tipAttr("名单决定、已读标记和手动导入都在资料库自己的页面上")}>在完整资料库里打开</a></p>`}
      ${hubPersonTabs(hp, ap, on)}</section>`;
  }
  function hubSourceHead(id) {
    const s = HUB.sourceBy.get(String(id).toLowerCase());
    if (!s) return "";
    const day = (t) => String(t || "").slice(0, 10), url = safeUrl(s.url);
    const facts = s.n_items ? `库里 ${fmt(s.n_items)} 条，${day(s.first_at)} 到 ${day(s.last_at)}；研究 agent 读过 ${fmt(s.n_read_by_agent)} 条，引用过 ${fmt(s.n_cited)} 条。` : "登记了，还没有接入，库里没有它的内容。";
    return `<section class="hub-head" data-block="library.source">
      <div class="hub-id"><h2 class="h-item">${esc(s.name)}</h2><span class="tag">${esc(s.kind_label || "")}</span></div>
      <p class="note">${esc([LAYER_NAME[s.layer], s.role, s.tier ? s.tier + " 级" : "", s.region, s.owner_name ? s.owner_name + " 的" : ""].filter(Boolean).join(" · "))}${url ? ` · <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a>` : ""}</p>
      ${s.note ? `<p class="sub">${esc(s.note)}</p>` : ""}
      <p class="note">${facts}${s.access ? `获取方式：${esc(s.access)}。` : ""}</p></section>`;
  }
  function hubParts(st, v) {
    if (v.error) return { facets: "", facets2: "", head: "", chips: "", pin: "", n: "读不到", nPicked: 0,
      list: v.said
        ? `<div class="empty"><b>这个地址里有资料库不认识的值</b>${esc(v.said)}<p class="acts"><a class="btn" href="${hashFor("people", null, {})}">回到资料库</a></p></div>`
        : `<div class="empty"><b>读不到本机资料库</b>资料库服务没有回应。确认它还在运行，再试一次。<p class="acts"><button type="button" class="btn" data-act="hub-retry">重试</button><button type="button" class="btn" data-act="hub-off">${LIB_TOTAL ? `先看 agent 读过的 ${fmt(LIB_TOTAL)} 条` : "先看 agent 读过的条目"}</button></p></div>` };
    const words = st.text.toLowerCase().split(/\s+/).filter(Boolean);
    const toggle = (k, val) => { const cur = st.sel[k]; return hubHref({ [k]: (cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val]).join(",") }); };
    const FA = v.facets || {};
    const nameOf = (f, val, by) => { const l = by && by[val] ? by[val].label : hubLabel(f, val); return f.name ? f.name(val, l) : f.k === "person" ? personLabel(val) : l; };
    const facet = (f) => {
      const got = (FA[f.api] || []).filter((x) => !(f.hide || []).includes(x.value)), by = Object.fromEntries(got.map((x) => [x.value, x]));
      const picked = st.sel[f.k], open = st.more.includes(f.k);
      // a group's counts ignore its own picks (the hub counts them that way), so several values can be picked in turn
      let vals = f.order ? f.order.filter((val) => (by[val] && by[val].n) || picked.includes(val)) : got.filter((x) => x.n).map((x) => x.value);
      if (f.newest) vals.sort((a, b) => runDay(b).localeCompare(runDay(a)));
      if (!f.order) vals = uniq([...vals, ...picked]);
      const head = f.top && !open ? uniq([...vals.slice(0, f.top), ...picked]) : vals, rest = vals.length - head.length;
      const row = (val) => { const n = by[val] ? by[val].n : 0; return `<li><a href="${toggle(f.k, val)}" data-fk="${esc(f.k + ":" + val)}"${n ? "" : ' class="zero"'}${tipAttr(f.tip ? f.tip(val) : "")}><span class="box">${picked.includes(val) ? ICON.check : ""}</span>${picked.includes(val) ? '<span class="sr">已选</span>' : ""}<span class="lb">${esc(nameOf(f, val, by))}</span><span class="n">${fmt(n)}</span></a></li>`; };
      const clear = picked.length ? `<p class="fct-clear"><a href="${hubHref({ [f.k]: "" })}">清除</a></p>` : "";
      const body = `${clear}${open && f.find ? `<input class="field" type="search" data-find="${f.k}" placeholder="按名字找" aria-label="在${f.label}里按名字找">` : ""}
        <ul>${head.map(row).join("")}</ul>
        ${rest > 0 ? `<a class="more" data-fk="more:${f.k}" href="${hubHref({ more: [...st.more, f.k].join(",") })}">再列出 ${rest} 个</a>` : open && f.top && vals.length > f.top ? `<a class="more" data-fk="more:${f.k}" href="${hubHref({ more: st.more.filter((x) => x !== f.k).join(",") })}">收起</a>` : ""}`;
      if (!vals.length) return "";
      return f.fold ? `<details class="fct" data-facet="${f.k}"${hubOpen.has(f.k) || picked.length ? " open" : ""}><summary class="fct-h" data-fk="fold:${f.k}"><h3><span${tipAttr(f.note)}>${f.label}</span></h3></summary>${body}</details>`
        : `<section class="fct" data-facet="${f.k}"><h3 class="fct-h"><span${tipAttr(f.note)}>${f.label}</span></h3>${body}</section>`;
    };
    const chip = (href, text) => `<a class="chip-x" href="${href}" aria-label="取消筛选：${esc(text)}">${esc(text)}${ICON.x}</a>`;
    const chips = [...HFACETS.flatMap((f) => st.sel[f.k].map((val) => chip(toggle(f.k, val), nameOf(f, val, Object.fromEntries((FA[f.api] || []).map((x) => [x.value, x])))))),
      ...st.about.map((id) => chip(hubHref({ about: st.about.filter((x) => x !== id).join(",") }), `写的是 ${personLabel(id)}`)),
      ...st.citedBy.map((ref) => chip(hubHref({ cited_by: st.citedBy.filter((x) => x !== ref).join(",") }), `${refName(ref)} 引用的`)),
      ...(st.noRe ? [chip(hubHref({ no_reposts: "" }), "不看转发")] : []),
      ...(st.labeled ? [chip(hubHref({ labeled: "" }), st.labeled === "1" ? "只看归过类的" : "只看还没归类的")] : []),
      ...(st.since ? [chip(hubHref({ since: "" }), `${st.since} 起`)] : []), ...(st.until ? [chip(hubHref({ until: "" }), `到 ${st.until}`)] : [])];
    const one = (a) => (a.length === 1 && !["none", "any"].includes(a[0]) ? a[0] : "");
    const head = one(st.about) && !st.sel.person.length ? hubPersonHead(one(st.about), "about") : one(st.sel.person) && !st.about.length ? hubPersonHead(one(st.sel.person), "own")
      : one(st.sel.so) && !st.sel.person.length && !st.about.length ? hubSourceHead(one(st.sel.so)) : "";
    // the pinned item stands above the list, whole; the list under it leaves it out
    const pinned = hubPin(st), rows = pinned ? v.items.filter((it) => it.uid !== pinned.uid) : v.items;
    const pin = !pinned ? "" : `<section class="pin" data-block="library.pinned" aria-labelledby="pinH"><h3 class="sr" id="pinH">正在读的一条</h3><p class="grp-act"><a class="more" data-fk="unpin" href="${hubHref({})}">返回列表</a></p>
      ${pinned.it ? `<div class="rdr"><ul class="its">${hubRow(pinned.it, words, st)}</ul>${hubAside(pinned.it)}</div>` : `<p class="note">${pinned.err === "gone" ? "资料库里没有这一条，可能已经被删掉了。" : pinned.err ? "读不到这一条，本机资料库还在运行吗？" : "正在读取"}</p>`}</section>`;
    const list = v.key === null ? "" : rows.length ? `${pinned ? `<h3 class="grp-h">当前筛选的其他条目</h3>` : ""}<ul class="its">${rows.map((it) => hubRow(it, words, st)).join("")}</ul>${v.items.length < v.total ? `<button type="button" class="grp-more" data-act="hub-more" data-fk="more-rows">已显示 ${fmt(v.items.length)} 条，再显示 ${PAGE} 条</button>` : ""}`
      : v.items.length ? "" : empty("没有符合的条目", "去掉一个筛选条件，或者换个搜索词。");  // 只剩置顶那一条时，上面已经显示了它
    return { head, pin, facets: v.facets ? HFACETS.slice(0, HSPLIT).map(facet).join("") : HUB_COUNTING, facets2: v.facets ? HFACETS.slice(HSPLIT).map(facet).join("") : "", nPicked: chips.length,
      n: v.key === null ? "正在读取" : `${fmt(v.total)} 条<small>${v.total < HUB.meta.n_items ? `共 ${fmt(HUB.meta.n_items)} 条` : "本机资料库的全部"}</small>`,
      chips: chips.length ? `<p class="chips">${chips.join("")}<a class="more" href="${hubHref(Object.assign(Object.fromEntries(HFACETS.map((f) => [f.k, ""])), { about: "", cited_by: "", no_reposts: "", labeled: "", since: "", until: "" }))}">全部清除</a></p>` : "", list };
  }
  const HUB_COUNTING = `<p class="note">正在数每一组有多少条</p>`;
  const facetsLabel = (n) => `筛选${n ? `，已选 ${n} 项` : ""}`;
  function hubItemsView(st) {
    const key = hubKey(st), listOk = !!HV && HV.key === key, facOk = !!HV && HV.fkey === hubFKey(st);
    if ((!(listOk && facOk) || (HV && HV.error)) && hubAsk !== key) hubLoad(st, key);  // 错误态不算这一组筛选已经就绪
    const p = HV ? hubParts(st, HV) : null;  // what was on screen stays, dimmed, until the answer is in
    if (!p) hubPin(st);
    // the two dates are drawn here and left alone when an answer is painted, so a date being typed is never replaced
    const dates = `<section class="fct" data-facet="time"><h3 class="fct-h"><span>发布时间</span></h3><p class="fct-clear"><a id="libDatesClear" href="${hubHref({ since: "", until: "" })}"${st.since || st.until ? "" : " hidden"}>清除</a></p>
      <div class="dates"><label><span>从</span><input class="field" type="date" data-date="since" value="${esc(st.since)}"></label><label><span>到</span><input class="field" type="date" data-date="until" value="${esc(st.until)}"></label></div></section>`;
    return `<div class="lib${facetsOpen ? " f-open" : ""}${st.pin ? " reading" : ""}">
      <div class="lib-side"><button type="button" class="btn facets-toggle" data-act="facets" aria-expanded="${facetsOpen}" aria-controls="libSide">${facetsLabel(p ? p.nPicked : 0)}</button>
        <section class="facets" id="libSide" data-block="library.facets" aria-labelledby="facetsH" aria-busy="${!facOk}"><h2 class="sr" id="facetsH">筛选</h2><div id="libFacets">${p ? p.facets : HUB_COUNTING}</div>${dates}<div id="libFacets2">${p ? p.facets2 : ""}</div></section></div>
      <section class="res" id="libRes" data-block="library.results" aria-labelledby="resH" aria-busy="${!listOk}">
        <h2 class="sr" id="resH">筛出来的条目</h2>
        <div id="libHead">${p ? p.head : ""}</div>
        <div class="res-head"><span class="res-n num" id="libN" role="status">${p ? p.n : "正在读取"}</span><span class="res-tools"><input class="field" type="search" id="libq" value="${esc(st.text)}" placeholder="搜全文" aria-label="在资料库里搜全文"><select class="sel" id="libSort" aria-label="排序">${HSORT.map(([k, l]) => `<option value="${k}"${st.sort === k ? " selected" : ""}>${l}</option>`).join("")}</select></span></div>
        <div id="libChips">${p ? p.chips : ""}</div>
        <div id="libPin">${p ? p.pin : ""}</div>
        <div id="libList">${p ? p.list : ""}</div>
      </section></div>`;
  }
  // an answer is in: put it where it belongs, and leave the search box, the dates and the reader's place alone.
  // `part` says which answer ("list", "facets" or "pin"); without it everything that is current is drawn again.
  function hubPaint(part) {
    if (!HUB.on || S.v !== "people" || S.id || !HV) return;
    const st = hubState(), key = hubKey(st), listOk = HV.key === key, facOk = HV.fkey === hubFKey(st);
    if (st.view !== "items" || !(listOk || facOk)) return;
    const p = hubParts(st, HV), put = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
    const act = document.activeElement, fk = act && view.contains(act) ? act.dataset.fk || "" : "";
    if (facOk && part !== "list" && part !== "pin") { put("#libFacets", p.facets); put("#libFacets2", p.facets2); }
    if (listOk && part !== "facets" && part !== "pin") { put("#libHead", p.head); put("#libN", p.n); put("#libList", p.list); }
    if (part !== "facets") put("#libPin", p.pin);
    if (part !== "pin") put("#libChips", p.chips);
    const side = $("#libSide"), res = $("#libRes"), tg = $(".facets-toggle"), dc = $("#libDatesClear");
    if (side) side.setAttribute("aria-busy", String(!facOk));
    if (res) res.setAttribute("aria-busy", String(!listOk));
    if (dc) dc.hidden = !(st.since || st.until);
    if (tg) tg.textContent = facetsLabel(p.nPicked);
    if (fk) { const el = [...view.querySelectorAll("[data-fk]")].find((x) => x.dataset.fk === fk); if (el && el !== document.activeElement) el.focus({ preventScroll: true }); }
  }
  // the reader typed in the search box or a date: ask again, and keep the box as it is
  function hubApply(change) {
    history.replaceState(null, "", hubHref(change));
    readHash();
    const st = hubState();
    ["#libRes", "#libSide"].forEach((id) => { const el = $(id); if (el) el.setAttribute("aria-busy", "true"); });
    hubLoad(st, hubKey(st));
    asSync();
    tell();
  }
  const hubSearch = (text) => hubApply({ q: text.trim() });
  function hubDate(input) {
    const val = /^(19|20)\d{2}-\d{2}-\d{2}$/.test(input.value) ? input.value : "";
    if (input.value && !val) return;  // a year that is still being typed
    hubApply({ [input.dataset.date]: val });
  }
  function hubMore(btn) {
    if (!HV || btn.disabled) return;
    const st = hubState(), key = hubKey(st);
    if (HV.key !== key) return;
    btn.disabled = true; btn.textContent = "正在读取";
    hubGet("items", Object.assign({ limit: PAGE, offset: HV.items.length, snippet: 600 }, hubListQuery(st))).then((more) => {
      if (!HV || HV.key !== key) return;
      HV.items.push(...more.items);
      history.replaceState(null, "", withQ("people", { n: String(HV.items.length) }, [...HKEEP, "n", "pin"]));
      readHash();
      hubPaint("list");
    }).catch(() => { btn.disabled = false; btn.textContent = "没读到，再试一次"; });  // 答复形状不对时按钮也要能再按
  }
  function hubOpenRow(li, open) {
    const uid = li && li.dataset.uid, it = uid ? (hubPinned && hubPinned.uid === uid ? hubPinned.it : null) || (HV ? HV.items.find((x) => x.uid === uid) : null) : null;
    if (!it) return;
    const words = hubState().text.toLowerCase().split(/\s+/).filter(Boolean);
    const swap = () => { const tmp = document.createElement("ul"); tmp.innerHTML = hubRow(it, words, hubState()); const next = tmp.firstElementChild; li.replaceWith(next); const b = next.querySelector("[data-fk]"); if (b) b.focus({ preventScroll: true }); };
    if (!open) { hubFull.delete(uid); swap(); return; }
    hubGet("item", { uid }).then((full) => { hubFull.set(uid, full); if (li.isConnected) swap(); }, () => { const b = li.querySelector('[data-act="hub-open"]'); if (b) b.textContent = "没读到，再试一次"; });
  }
  // ---------- 人物画像: what the library wrote about one person, every claim with its source ----------
  // Written in the library by Kimi (skill person-portrait) and checked when it is taken in: a claim whose source is
  // not in the store is listed as a problem above the portrait. Atlas draws it, and judges nothing in it: every line
  // is the library's text. A source chip opens that person's list with the item pinned on top.
  const PT_ROWS = [
    ["directions", "方向变化", (x) => [x.topic, [x.from, x.to || "至今"].filter(Boolean).join(" 到 ")].filter(Boolean).join("，"), (x) => x.note],
    ["key_works", "代表作", (x) => [x.title, x.year, x.role].filter(Boolean).join("，"), (x) => x.what],
    ["recent", "最近在关注", (x) => [x.topic, [x.from, x.to].filter(Boolean).join(" 到 ")].filter(Boolean).join("，"), (x) => x.summary],
    ["views", "观点", (x) => [x.topic, x.date].filter(Boolean).join("，"), (x) => x.stance, (x) => x.quote],
    ["circle", "合作和交流圈", (x) => x.who, (x) => x.relation],
  ];
  // the store records the command that wrote a portrait ("kimi-code (coding-model-1127)"); a reader wants the model's name
  const writerName = (w) => { const s = String(w || ""); return /codex/i.test(s) ? "Codex" : /kimi/i.test(s) ? "Kimi" : s; };
  function ptRefs(pt, x, person, optional) {
    const refs = uniq([...(Array.isArray(x.refs) ? x.refs : x.refs ? [x.refs] : []), ...(x.ref ? [x.ref] : [])]
      .map((r) => (r && typeof r === "object" ? r.uid || r.url : r)).filter(Boolean).map(String));
    if (!refs.length) return optional ? "" : `<span class="pt-ref none"${tipAttr("资料库自己的检查也会把这里记成问题")}>出处缺失</span>`;
    return refs.map((r) => {
      if (safeUrl(r)) return `<a class="pt-ref" href="${esc(r)}" target="_blank" rel="noopener noreferrer"${tipAttr(r)}>网页</a>`;
      const info = (pt.refs || {})[r];
      if (!info) return `<span class="pt-ref none"${tipAttr("资料库里没有这一条：" + r)}>出处对不上</span>`;
      const day = String(info.published_at || "").slice(0, 10);
      const label = `${HUB.meta.channel_labels[info.channel] || info.channel}${day ? " " + day.slice(5) : ""}`;
      return `<a class="pt-ref" href="${hashFor("people", null, { person, pin: r })}"${tipAttr([info.title, day].filter(Boolean).join(" · ") || r)}>${esc(label)}</a>`;
    }).join("");
  }
  function hubPortrait(st) {
    const id = st.sel.person[0], hp = HUB.personBy.get(normName(id)), got = hubWhoGet(hp.id), d = got.d;
    const head = hubPersonHead(hp.id, "portrait");
    const frame = (body) => `<div class="pt-page">${head}${body}</div>`;
    if (!d) return frame(got.err ? `<div class="empty"><b>读不到这个人的资料</b>资料库服务没有回应这一次请求。<p class="acts"><button type="button" class="btn" data-act="hub-who" data-id="${esc(hp.id)}">重试</button></p></div>` : `<p class="note">正在读取</p>`);
    const pt = d.portrait;
    if (!pt || !pt.data) return frame(empty("还没有画像", "资料库里这个人还没有写画像。可以先看本人发的内容和报道与访谈。"));
    const x = pt.data, rows = [];
    const row = (label, main, sub, quote, src, optional) => {
      const chips = src ? ptRefs(pt, src, hp.id, optional) : "";
      rows.push(`<tr><th scope="row">${esc(label)}</th><td>${main ? `<div>${esc(main)}</div>` : ""}${sub ? `<div class="pt-sub">${esc(sub)}</div>` : ""}
      ${quote ? `<blockquote class="pt-q">${esc(quote)}</blockquote>` : ""}${chips ? `<div class="pt-srcs">${chips}</div>` : ""}</td></tr>`);
    };
    const res = x.resume && typeof x.resume === "object" ? x.resume : {};
    (res.education || []).forEach((e) => row("教育", [e.school, e.degree, e.field].filter(Boolean).join("，"), [[e.from, e.to].filter(Boolean).join(" 到 "), e.advisor ? "导师 " + e.advisor : ""].filter(Boolean).join("，"), "", e));
    (res.career || []).forEach((e) => row("经历", [e.org, e.team, e.title].filter(Boolean).join("，"), [e.from, e.to || "至今"].filter(Boolean).join(" 到 "), "", e));
    (res.honors || []).forEach((e) => row("荣誉", [e.what, e.year].filter(Boolean).join("，"), "", "", e));
    PT_ROWS.forEach(([k, label, main, sub, quote]) => (x[k] || []).forEach((e) => { if (e && typeof e === "object") row(label, main(e), sub ? sub(e) : "", quote ? quote(e) : "", e); }));
    (x.channels || []).forEach((e) => { if (e && typeof e === "object") row("渠道习惯", HUB.meta.channel_labels[e.channel] || e.channel, [e.role, e.share].filter(Boolean).join("，"), "", e, true); });
    const list = (title, items) => (items && items.length ? `<section class="pt-list"><h3 class="h-sec">${title}</h3><ul class="pt-ul">${items.map((t) => `<li>${esc(String(t))}</li>`).join("")}</ul></section>` : "");
    const based = x.based_on && typeof x.based_on === "object" ? x.based_on : null;
    const probs = pt.problems || [];
    const when = String(pt.written_at || pt.imported_at || "").slice(0, 10);
    return frame(`<section class="sec" data-block="library.portrait" aria-labelledby="ptH">
      <h2 class="sr" id="ptH">人物画像</h2>
      <p class="by">资料库写的画像${pt.written_by ? ` · ${esc(writerName(pt.written_by))}` : ""}${when ? ` · ${esc(when)}` : ""}${pt.n_refs ? ` · 引用 ${fmt(pt.n_refs)} 处` : ""}</p>
      ${probs.length ? `<div class="pt-bad"><p class="note"><b>资料库检查出 ${probs.length} 处要改</b>，这几处先别当准：</p><ul class="pt-ul">${probs.slice(0, 8).map((b) => `<li>${esc(b.at)}：${esc(b.why)}</li>`).join("")}${probs.length > 8 ? `<li>还有 ${probs.length - 8} 处</li>` : ""}</ul></div>` : ""}
      ${x.summary ? `<p class="lead">${esc(x.summary)}</p>` : ""}
      ${rows.length ? `<div class="scroll-x"><table class="tbl pt-tbl"><tbody>${rows.join("")}</tbody></table></div>` : `<p class="note">画像里还没有写具体条目。</p>`}
      ${list("读的时候注意", x.reading_tips)}${list("还不确定的", x.unknowns)}
      ${based ? `<p class="note">写的时候看了 ${fmt(based.items || 0)} 条本人发的、${fmt(based.about || 0)} 条报道${based.from ? `，${esc(based.from)} 到 ${esc(based.to || "")}` : ""}。${based.note ? esc(based.note) : ""}</p>` : ""}
      <p class="note"><a href="${hashFor("people", null, { person: hp.id })}">逐条看本人发的 ${fmt(hp.n_items)} 条</a>${hp.n_about ? ` · <a href="${hashFor("people", null, { about: hp.id })}">报道与访谈 ${fmt(hp.n_about)} 条</a>` : ""}</p>
    </section>`);
  }

  // 按来源看: everyone the store follows and every source it takes in, with how much of each it holds
  function hubSourcesView() {
    const m = HUB.meta, day = (t) => String(t || "").slice(0, 10), none = `<span class="none">0</span>`;
    const people = HUB.people.map((p) => {
      const ap = atlasPerson(p.id, p.name), href = ap ? hP(ap) : hashFor("people", null, { person: p.id });
      return `<tr class="click" data-href="${href}"><th scope="row"><a href="${href}">${esc(hubName(p))}</a><span class="t2">${esc([p.org, p.group].filter(Boolean).join(" · "))}</span></th>
        <td class="nowrap hide-n">${esc(m.status_labels[p.status] || p.status || "")}</td>
        <td class="r num">${p.n_items ? `<a href="${hashFor("people", null, { person: p.id })}">${fmt(p.n_items)}</a>` : none}</td>
        <td class="r num">${p.n_about ? `<a href="${hashFor("people", null, { about: p.id })}">${fmt(p.n_about)}</a>` : none}</td>
        <td class="num nowrap hide-n">${esc(day(p.last_at))}</td></tr>`;
    }).join("");
    const srcRow = (s) => `<tr><th scope="row"><a href="${hashFor("people", null, { so: s.id })}">${esc(s.name)}</a><span class="t2">${esc([s.kind_label, s.owner_name ? s.owner_name + " 的" : "", s.region].filter(Boolean).join(" · "))}</span></th>
      <td class="nowrap"${tipAttr(SRC_ROLE[s.role] || "")}>${esc(s.role || "")}</td><td class="num">${esc(s.tier || "")}</td>
      <td class="r num">${s.n_items ? fmt(s.n_items) : `<span class="muted">还没接入</span>`}</td><td class="r num hide-n">${s.n_items ? fmt(s.n_read_by_agent) : ""}</td><td class="num nowrap hide-n">${esc(day(s.last_at))}</td></tr>`;
    const srcTable = (list, what) => `<div class="scroll-x"><table class="tbl"><caption class="sr">${esc(what || "来源")}</caption><thead><tr><th scope="col">来源</th><th scope="col">角色</th><th scope="col"${tipAttr(RANK_TIP)}>分级</th><th scope="col" class="r">库里</th><th scope="col" class="r hide-n"${tipAttr("研究 agent 在运行里读到的条数")}>agent 读过</th><th scope="col" class="hide-n">最近一条</th></tr></thead><tbody>${list.map(srcRow).join("")}</tbody></table></div>`;
    const of = (layer) => HUB.sources.filter((s) => s.layer === layer);
    const sec = (k, n, body, link) => `<section class="sec lib-sec" data-block="library.sources.${k}"><div class="sec-head"><h2 class="h-sec">${LAYER_NAME[k]}<small>${n}</small></h2>${link}</div><p class="note">${esc(LAYER_TIP[k])}。</p>${body}</section>`;
    const layerLink = (k) => `<a class="more" href="${hashFor("people", null, { ly: k })}">逐条看这一层</a>`;
    const mine = of("researchers");
    return `${sec("researchers", `${fmt(HUB.people.length)} 位`, `<input class="field find-rows" type="search" data-rows="hubPeople" placeholder="按名字、机构或方向找" aria-label="在研究者里按名字、机构或方向找">
        <div class="scroll-x"><table class="tbl" id="hubPeople"><caption class="sr">名单内的研究者</caption><thead><tr><th scope="col">研究者</th><th scope="col" class="hide-n">名单</th><th scope="col" class="r"${tipAttr("本人发的帖子、论文、代码和文章")}>本人发的</th><th scope="col" class="r"${tipAttr("别人写的关于这个人的报道、采访、播客和演讲")}>报道与访谈</th><th scope="col" class="hide-n">最近一条</th></tr></thead><tbody>${people}</tbody></table></div>
        ${mine.length ? `<h3 class="h-sub">个人博客和通讯<small>${mine.length} 个</small></h3>${srcTable(mine, "研究者的个人博客和通讯")}` : ""}`, layerLink("researchers"))}
      ${of("field").length ? sec("field", `${of("field").length} 个来源`, srcTable(of("field"), "研究圈这一层的来源"), layerLink("field")) : ""}
      ${of("outside").length ? sec("outside", `${of("outside").length} 个来源`, srcTable(of("outside"), "外部这一层的来源"), layerLink("outside")) : ""}`;
  }
  function hubLibrary() {
    const st = hubSync(), m = HUB.meta;
    return `<div class="page" data-block="library"><header class="pg-head"><div class="pg-row"><h1 class="h-page">资料库</h1>
      ${DSH_AGENT ? `<button type="button" class="btn" data-act="ask-dsh"${tipAttr("把现在的筛选放进对话输入框，问 DSH 里的 agent，它能查整个资料库")}>问 agent</button>` : AS.ok ? `<button type="button" class="btn" data-act="assist" aria-expanded="${AS.open}" aria-controls="assist"${tipAttr("就着现在筛出来的内容提问，助理只读这个资料库")}>问助理</button>` : ""}</div>
      <p class="sub">资料库的全部内容：${fmt(m.n_items)} 条，来自 ${fmt(HUB.people.length)} 位研究者和 ${fmt(HUB.sources.length)} 个来源。研究 agent 在运行里读到过的，条目下面写着「agent 读过」。</p></header>
      ${libTabs(st.view, m.n_items, HUB.people.length + HUB.sources.length)}
      ${st.view === "sources" ? `<div class="lib-secs">${hubSourcesView()}</div>` : st.view === "cited" ? `<div class="lib-secs">${libCited()}</div>` : st.view === "portrait" ? hubPortrait(st) : hubItemsView(st)}</div>`;
  }
  // ---------- 研究助理: the library's own assistant, beside the page ----------
  // It is offered only where the whole store is at hand, where the page is served by that store (an answer is a POST,
  // which the hub does not answer across origins) and where a model is configured. It lives outside #view, so changing
  // the address never takes away what is being typed or an answer on its way. What it knows is what the reader has on
  // screen: the same filters, in the hub's own words. It may pin one item or switch the page to a view; every such
  // move keeps the address it came from, so the reader can go back.
  // Inside DeepSeek Harness (the dsh-atlas panel adds agent=dsh): questions go to the DSH agent of the conversation,
  // which has the library as tools; the hub's own assistant is not started there
  const DSH_AGENT = new URLSearchParams(location.search).get("agent") === "dsh" && window.parent !== window;
  const AS = { ok: false, open: false, busy: false, msgs: [], attach: [], seq: 0, waitFrom: 0, tick: 0, abort: null };
  const asEl = document.getElementById("assist");
  const AS_DOCK = matchMedia("(min-width: 1240px)");
  const AS_MAX = 5;  // items the reader can hand over at once, as the hub's contract allows

  function asStart() {
    if (DSH_AGENT || AS.ok || !asEl || !HUB.on || !(HUB.base === "" || HUB.base.startsWith("/")) || !HUB.meta.assistant_ready) return;
    AS.ok = true;
    AS.msgs = (load("atlas-assist", []) || []).slice(-40);
    AS.open = load("atlas-assist-open", false) === true;
    asRender();
  }
  const asSave = () => store("atlas-assist", AS.msgs.slice(-40));
  function asLayout() {
    const on = AS.ok && AS.open, dock = on && AS_DOCK.matches;
    document.documentElement.classList.toggle("as-dock", dock);
    document.documentElement.classList.toggle("as-over", on && !dock);
    if (asEl) asEl.hidden = !on;
    view.querySelectorAll('[data-act="assist"]').forEach((b) => b.setAttribute("aria-expanded", String(on)));
  }
  function asOpen(on) {
    if (!AS.ok) return;
    AS.open = on;
    store("atlas-assist-open", on);
    asLayout();
    // while it was closed the reader may have moved the page, and asSync leaves a closed panel alone: catch it up here
    if (on) { asSync(); asLog(); const t = $("#asText"); if (t) t.focus({ preventScroll: true }); }
  }
  AS_DOCK.addEventListener("change", asLayout);

  // ---------- what the reader is looking at ----------
  const asOne = (a) => (a.length === 1 && !["none", "any"].includes(a[0]) ? a[0] : "");
  // the filters of the library in the hub's own names; the assistant is told exactly what the list is showing
  function asCtx() {
    const st = hubState(), c = {}, person = asOne(st.sel.person) || asOne(st.about);
    c.view = person ? "person" : st.view === "sources" ? "sources" : "all";
    if (person) c.person = person;
    if (asOne(st.about)) c.about = asOne(st.about);
    const put = (k, v) => { if (v) c[k] = v; };
    put("channel", st.sel.channel.join(","));
    put("source", st.sel.so.join(","));
    put("layer", st.sel.ly.join(","));
    put("role", st.sel.ro.join(","));
    put("tier", st.sel.rk.join(","));
    put("kind", st.sel.ki.join(","));
    put("agent", st.sel.agent.join(","));
    put("cited_by", st.citedBy.join(","));
    put("direction", st.sel.direction.join(","));
    put("topic", st.sel.topic.join(","));
    put("content", st.sel.content.join(","));
    put("substance", st.sel.substance.join(","));
    put("labeled", st.labeled);
    if (!person) { put("status", st.sel.status.join(",")); put("group", st.sel.group.join(",")); put("region", st.sel.region.join(",")); }
    put("q", st.text); put("since", st.since); put("until", st.until);
    if (st.noRe) c.no_reposts = true;
    if (AS.attach.length) c.items = AS.attach.map((a) => a.uid);
    return c;
  }
  // the same thing in the reader's words, shown above the box and kept with the question they asked
  function asWhere() {
    if (S.v !== "people") return { main: "Atlas 的其他页面", extra: [] };
    const st = hubState(), p = asOne(st.sel.person), ab = asOne(st.about);
    const main = ab ? personLabel(ab) + " · 报道与访谈" : p ? personLabel(p) + (st.view === "portrait" ? " · 画像" : " · 本人发的")
      : st.view === "sources" ? "信息源" : st.view === "cited" ? "agent 引用过的链接" : "全部内容";
    const extra = [];
    HFACETS.forEach((f) => { if (f.k !== "person" && st.sel[f.k].length) extra.push(st.sel[f.k].map((v) => hubLabel(f, v)).join("、")); });
    if (st.text) extra.push(`含「${st.text}」`);
    if (st.since || st.until) extra.push(`${st.since || "最早"} 到 ${st.until || "今天"}`);
    if (st.citedBy.length) extra.push(st.citedBy.map(refName).join("、") + " 引用的");
    if (st.noRe) extra.push("不看转发");
    if (st.labeled) extra.push(st.labeled === "1" ? "只看归过类的" : "只看还没归类的");
    return { main, extra };
  }
  const asWhereText = () => { const w = asWhere(); return w.main + (w.extra.length ? " · " + w.extra.join(" · ") : ""); };
  function asSugg() {
    if (AS.attach.length) return ["这几条在说什么？背景和关键名词讲一下", "这个说法和别人的看法一致吗？", "这个人之前在这件事上说过什么？"];
    const p = asOne(hubState().sel.person) || asOne(hubState().about);
    if (p) { const n = personLabel(p); return [`${n} 最近一个月在关注什么？哪几条值得读原文？`, `${n} 有哪些亲手做的工作（代码、论文、实验）？`, `把 ${n} 讲得最具体的几条挑出来`]; }
    return ["最近一周，有没有几个人在说同一件事？", HUB.meta.n_labeled ? "最近一个月，有可核对一手细节的内容有哪些？" : "最近两周谁发了新论文或新代码？", "现在筛出来的这些里，哪几条值得先读？"];
  }

  // ---------- the panel ----------
  function asRender() {
    if (!asEl) return;
    asEl.innerHTML = `<div class="as-head"><span class="as-t">研究助理</span><span class="as-m"${tipAttr("回答由这个模型写，资料只读本机资料库")}>${esc(HUB.meta.assistant_model || "")}</span>
        <button type="button" class="more" data-as="clear">清空</button><button type="button" class="more" data-as="close">收起</button></div>
      <p class="as-ctx" id="asCtx"></p>
      <div class="as-log" id="asLog" aria-live="polite" aria-busy="false"></div>
      <div class="as-foot">
        <div class="as-sugg" id="asSugg"></div>
        <div class="as-att" id="asAtt" hidden></div>
        <div class="as-in"><textarea id="asText" rows="2" placeholder="问正在看的内容，或者整个资料库。回车发送，Shift+回车换行" aria-label="问研究助理"></textarea><button type="button" class="btn ink" data-as="send">发送</button></div>
      </div>`;
    const t = $("#asText");
    t.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); asSend(t.value); } });
    asEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-as]");
      if (!b) return;
      const act = b.dataset.as;
      if (act === "close") asOpen(false);
      else if (act === "clear") { asCancel(); AS.msgs = []; asSave(); asLog(); }
      else if (act === "stop") { asCancel(); asLog(); }
      else if (act === "send") asSend($("#asText").value);
      else if (act === "sugg") asSend(b.textContent);
      else if (act === "drop") { AS.attach = AS.attach.filter((a) => a.uid !== b.dataset.uid); asAtt(); asSugg$(); }
      else if (act === "cite" || act === "att") asGo(b.dataset.uid);
      else if (act === "again") asApply(JSON.parse(b.dataset.view));
      else if (act === "back") { location.hash = b.dataset.back || "#library"; }
    });
    asCtx$();
    asAtt();
    asLog();
    asLayout();
  }
  // the address changed: the panel keeps its log, and only says what is on screen now
  const asSync = () => { if (AS.ok && AS.open) { asCtx$(); asSugg$(); } };
  const asCtx$ = () => { const el = $("#asCtx"); if (!el) return; const w = asWhere(); el.innerHTML = `<span class="lbl">正在看</span> ${esc(w.main)}${w.extra.length ? `<span class="as-x">${esc(w.extra.join(" · "))}</span>` : ""}`; };
  const asSugg$ = () => { const el = $("#asSugg"); if (el) el.innerHTML = AS.busy ? "" : asSugg().map((t) => `<button type="button" data-as="sugg">${esc(t)}</button>`).join(""); };
  function asAtt() {
    const el = $("#asAtt");
    if (!el) return;
    el.hidden = !AS.attach.length;
    el.innerHTML = AS.attach.map((a) => `<span class="as-chip"><button type="button" data-as="att" data-uid="${esc(a.uid)}"${tipAttr("在页面上打开这一条")}>附：${esc(a.label)}</button><button type="button" class="x" data-as="drop" data-uid="${esc(a.uid)}" aria-label="去掉这一条">${ICON.x}</button></span>`).join("");
  }
  // 「问 agent」 inside DSH: a reference the DSH agent can resolve with its library tools goes into the conversation
  // input as a draft (the plugin's atlas.cite path), never sent
  function askDsh(b) {
    const uid = (b.dataset.fk || "").startsWith("ask:") ? b.dataset.fk.slice(4) : "";
    let text;
    if (uid) {
      const it = (hubPinned && hubPinned.uid === uid ? hubPinned.it : null) || (HV ? HV.items.find((x) => x.uid === uid) : null) || {};
      const who = it.person_name || it.source_name || it.source || "";
      text = `[Atlas 资料库 · uid ${uid}] ${[who, hubTime(it.published_at)].filter(Boolean).join(" · ")}${it.title ? "：" + cut(it.title, 80) : ""} ${b.dataset.q || ""}`;
    } else {
      const f = location.hash.replace(/^#/, "");
      text = `[Atlas 资料库 · 当前筛选 ${f || "v=library"}${HV && typeof HV.total === "number" ? `，${fmt(HV.total)} 条` : ""}] `;
    }
    window.parent.postMessage({ type: "atlas.cite", ref: { kind: "library", id: uid || "view", title: text, hash: location.hash }, text }, "*");
    const label = b.querySelector("span") || b, was = label.textContent;
    label.textContent = "已放进对话输入框"; setTimeout(() => { label.textContent = was; }, 2200);
  }
  // 「问助理」 on a row: hand that item over and open the panel
  function asAttach(uid) {
    if (!AS.ok) return;
    const it = (hubPinned && hubPinned.uid === uid ? hubPinned.it : null) || (HV ? HV.items.find((x) => x.uid === uid) : null);
    if (!it) return;
    const who = it.person_name ? (it.person_name_zh ? `${it.person_name_zh} ${it.person_name}` : it.person_name) : it.source_name || it.source || "";
    const label = [who, HUB.meta.channel_labels[it.channel] || it.channel, hubTime(it.published_at)].filter(Boolean).join(" · ");
    if (!AS.attach.some((a) => a.uid === uid)) AS.attach.push({ uid, label });
    while (AS.attach.length > AS_MAX) AS.attach.shift();
    if (!AS.open) asOpen(true);
    asAtt(); asSugg$();
    const t = $("#asText");
    if (t) t.focus({ preventScroll: true });
  }

  // ---------- the log ----------
  const AS_WAIT = (n) => `<p class="as-wait" id="asWait">正在查资料…${n ? ` ${n} 秒` : ""}</p><p class="as-stop"><button type="button" class="btn" data-as="stop">取消</button></p>`;
  function asLog() {
    const el = $("#asLog");
    if (!el) return;
    const hello = `<div class="as-hello"><p>助理只读这台电脑上的资料库：每位研究者的档案，和他们在各个渠道发的每一条。它知道你正在看哪一页、按什么筛的。</p>
      <p>回答里的方块是出处，点一下页面就翻到那一条；每条内容后面的「问助理」可以把那一条附进来问。</p></div>`;
    el.innerHTML = (AS.msgs.length ? AS.msgs.map(asMsg).join("") : hello) + (AS.busy ? AS_WAIT(0) : "");
    el.setAttribute("aria-busy", String(AS.busy));
    el.scrollTop = el.scrollHeight;
    asSugg$();
    AS.msgs.forEach((m) => (m.cited || []).forEach(asFill));  // the titles behind the citation numbers
  }
  function asMsg(m, i) {
    if (m.role === "user") {
      return `<div class="as-msg you"><p class="as-who">你${m.where ? `<span class="as-x">当时在看 ${esc(m.where)}</span>` : ""}</p>
        <div class="as-body">${esc(m.content).replace(/\n/g, "<br>")}</div>
        ${(m.attach || []).length ? `<p class="as-atts">${m.attach.map((a) => `<button type="button" class="as-chip-b" data-as="att" data-uid="${esc(a.uid)}">附：${esc(a.label)}</button>`).join("")}</p>` : ""}</div>`;
    }
    const cites = new Map();
    (m.cited || []).forEach((u) => { if (!cites.has(u)) cites.set(u, cites.size + 1); });
    const bad = new Set(m.unknown || []);
    const acts = (m.actions || []).filter((a) => a.type === "show" && a.view).map((a) => `<p class="as-act"><span>页面已切到：${esc(asViewText(a.view))}</span>
      <button type="button" class="more" data-as="again" data-view="${esc(JSON.stringify(a.view))}">再打开</button>${a.back ? `<button type="button" class="more" data-as="back" data-back="${esc(a.back)}">回到之前</button>` : ""}</p>`).join("");
    // the numbers beside the sources are the same marks as in the answer, so a long title cannot push them out of line
    const refs = cites.size ? `<details class="as-refs" open><summary>出处 ${cites.size} 条，点开在页面上看</summary><ul>${[...cites].map(([u, n]) => `<li><span class="as-n">${n}</span><button type="button" data-as="cite" data-uid="${esc(u)}" id="asref-${esc(u).replace(/[^A-Za-z0-9-]/g, "_")}">${esc(u)}</button></li>`).join("")}</ul></details>` : "";
    const steps = (m.steps || []).length ? `<details class="as-steps"><summary>查了 ${m.steps.length} 次资料</summary><ol>${m.steps.map((s) => `<li>${esc(s.tool)} ${esc(JSON.stringify(s.args))}${s.n !== null && s.n !== undefined ? " → " + fmt(s.n) : ""}</li>`).join("")}</ol></details>` : "";
    return `<div class="as-msg as-a${m.error ? " as-err" : ""}"><p class="as-who">助理</p>${asAnswer(m.content || "", cites, bad, m.people || {})}${acts}${refs}${steps}</div>`;
  }
  // the hub's words for a view it switched the page to
  function asViewText(v) {
    const bits = [v.about ? personLabel(v.about) + " · 报道与访谈" : v.person ? personLabel(v.person) : "全部内容"];
    if (v.channel) bits.push(HUB.meta.channel_labels[v.channel] || v.channel);
    if (v.status) bits.push(HUB.meta.status_labels[v.status] || v.status);
    if (v.group) bits.push(v.group);
    if (v.q) bits.push(`含「${v.q}」`);
    if (v.since || v.until) bits.push(`${v.since || "最早"} 到 ${v.until || "今天"}`);
    if (v.no_reposts) bits.push("不看转发");
    if (v.uid) bits.push("其中一条置顶");
    return bits.join(" · ") + (v.note ? `（${v.note}）` : "");
  }
  // the answer: paragraphs, lists, bold, citation marks and people the hub knows
  function asAnswer(text, cites, bad, people) {
    const out = [];
    let list = "", items = [], para = [];
    const flush = () => { if (para.length) { out.push(`<p>${asInline(para.join("\n"), cites, bad, people)}</p>`); para = []; } };
    const endList = () => { if (items.length) { out.push(`<${list}>${items.join("")}</${list}>`); items = []; list = ""; } };
    String(text).split("\n").forEach((ln) => {
      const li = ln.match(/^\s*([-*•]|\d+[.、)])\s+(.*)$/);
      if (li) {
        flush();
        const tag = /\d/.test(li[1]) ? "ol" : "ul";
        if (list && list !== tag) endList();
        list = tag;
        items.push(`<li>${asInline(li[2], cites, bad, people)}</li>`);
        return;
      }
      endList();
      if (!ln.trim()) { flush(); return; }
      const h = ln.match(/^#{1,4}\s+(.*)$/);
      if (h) { flush(); out.push(`<p class="as-h">${asInline(h[1], cites, bad, people)}</p>`); return; }
      para.push(ln);
    });
    flush(); endList();
    return `<div class="as-body">${out.join("")}</div>`;
  }
  function asInline(s, cites, bad, people) {
    return String(s).split(/(\[\[[^\]\s]+\]\]|\*\*[^*\n]+\*\*)/).map((part) => {
      if (!part) return "";
      const c = part.match(/^\[\[([^\]\s]+)\]\]$/);
      if (c && c[1].startsWith("p:")) {
        const id = c[1].slice(2), hp = HUB.personBy.get(normName(id)), name = people[id] || (hp ? hubName(hp) : "");
        if (!name) return esc(id);
        const ap = hp ? atlasPerson(hp.id, hp.name) : null;
        return `<a class="as-p" href="${ap ? hP(ap) : hashFor("people", null, { person: hp.id })}">${esc(name)}</a>`;
      }
      if (c) {
        const uid = c[1];
        if (bad.has(uid)) return `<span class="as-cite bad" tabindex="0"${tipAttr("资料库里没有这一条，助理可能把编号写错了")}>?</span>`;
        if (!cites.has(uid)) cites.set(uid, cites.size + 1);
        return `<button type="button" class="as-cite" data-as="cite" data-uid="${esc(uid)}"${tipAttr("在页面上打开这一条")}>${cites.get(uid)}</button>`;
      }
      if (/^\*\*[^*]+\*\*$/.test(part)) return `<b>${esc(part.slice(2, -2))}</b>`;
      return hubText(part, []);
    }).join("");
  }
  // what a citation is: asked for once, then written into the button
  function asFill(uid) {
    const btn = $(`#asref-${uid.replace(/[^A-Za-z0-9-]/g, "_")}`);
    if (!btn) return;
    hubGet("item", { uid }).then((it) => {
      const el = $(`#asref-${uid.replace(/[^A-Za-z0-9-]/g, "_")}`);
      if (!el) return;
      const who = it.person_name || it.source_name || it.source || "";
      const first = String(it.title || it.text || "").replace(/\s+/g, " ").slice(0, 60);
      el.textContent = [who, HUB.meta.channel_labels[it.channel] || it.channel, hubTime(it.published_at), first].filter(Boolean).join(" · ");
    }, () => {});
  }

  // ---------- moving the page ----------
  const AS_VIEW = { channel: "channel", status: "status", group: "group", region: "region", q: "q", since: "since", until: "until", source: "so", layer: "ly", role: "ro", tier: "rk", kind: "ki", agent: "agent", cited_by: "cited_by", about: "about",
    direction: "direction", topic: "topic", content: "content", substance: "substance", labeled: "labeled" };
  function asApply(v) {
    const to = {};
    Object.entries(AS_VIEW).forEach(([k, key]) => { if (v[k]) to[key] = String(v[k]); });
    if (v.person && !v.about) to.person = String(v.person);
    if (v.no_reposts) to.no_reposts = "1";
    if (v.uid) to.pin = String(v.uid);
    location.hash = hashFor("people", null, to);
  }
  // a citation or an attached item: that one item, pinned, on the list it belongs to
  function asGo(uid) {
    hubGet("item", { uid }).then((it) => {
      const to = { pin: uid };
      if (it.person_id) to.person = it.person_id; else if (it.source_id) to.so = it.source_id;
      location.hash = hashFor("people", null, to);
      if (!AS_DOCK.matches) asOpen(false);
    }, () => toast("资料库里没有这一条，可能已经被删掉了。"));
  }

  // ---------- asking ----------
  function asSend(text) {
    text = String(text || "").trim();
    if (!text || AS.busy || !AS.ok) return;
    const t = $("#asText");
    if (t) t.value = "";
    const seq = ++AS.seq, context = asCtx(), before = location.hash || "#library";
    AS.abort = new AbortController();
    AS.msgs.push({ role: "user", content: text, attach: AS.attach.slice(), where: asWhereText() });
    AS.attach = [];
    AS.busy = true;
    asAtt(); asLog();
    const t0 = Date.now();
    clearInterval(AS.tick);
    AS.tick = setInterval(() => { const w = $("#asWait"); if (w) w.textContent = `正在查资料… ${Math.round((Date.now() - t0) / 1000)} 秒`; }, 1000);
    const history = AS.msgs.filter((m) => !m.error && m.content).map((m) => ({ role: m.role, content: m.content }));
    fetch(`${HUB.base}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history, context }), signal: AS.abort.signal })
      .then((r) => r.json().then((j) => (r.ok ? j : Promise.reject(new Error(j.error || r.status)))))
      .then((r) => {
        if (seq !== AS.seq) return;
        const msg = { role: "assistant", content: r.answer || (r.error ? String(r.error) : ""), steps: r.steps || [], cited: r.cited || [], unknown: r.unknown_cites || [], people: r.people || {}, actions: [], error: !!r.error };
        (r.actions || []).forEach((a) => { if (a.type === "show" && a.view) { msg.actions.push({ type: "show", view: a.view, back: before }); asApply(a.view); } });
        asDone(msg);
      })
      .catch((e) => { if (seq === AS.seq) asDone({ role: "assistant", content: "没有问成：" + String(e.message || e).slice(0, 160) + "。资料库服务还在运行吗？", error: true }); });
  }
  // 取消这一次提问：答案回来也不再写进记录
  function asCancel() {
    if (!AS.busy) return;
    AS.seq++;
    if (AS.abort) AS.abort.abort();
    AS.busy = false;
    clearInterval(AS.tick);
  }
  function asOff() { asCancel(); AS.ok = false; AS.open = false; asLayout(); }  // 降级到静态条目之后，助理没有资料库可查
  function asDone(msg) {
    AS.busy = false;
    clearInterval(AS.tick);
    AS.msgs.push(msg);
    asSave();
    asLog();
  }
  // ---------- 信号: what the agent is following, by its own priority; a formal signal has a page of its own ----------
  // what is known about a signal beside its text: the agent's priority, where it stands, where it hangs
  function sigFacts(w) {
    const objs = w.objects.filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join("");
    const stage = (word, names, quote) => `${esc(names[word] || word)}${quote ? `<span class="q">${inline(quote, "objects")}</span>` : ""}`;
    const from = w.st.fromItem ? "这条观察本身，它所属的技术方向页没有单独写阶段" : "它所属的技术方向页";
    return `<dl class="kv" data-block="signals.facts">
      <div><dt>优先级</dt><dd>${priLabel(w)}${w.added ? `<span class="sub2">${w.added === RUN_DATE ? "这次运行新加" : "加入于 " + esc(w.added)}</span>` : ""}</dd></div>
      ${w.st.in ? `<div><dt${tipAttr(GLOSS.圈内状态)}>研究圈</dt><dd>${stage(w.st.in, IN_NAME, w.st.inq)}</dd></div>` : ""}
      ${w.st.out ? `<div><dt${tipAttr(GLOSS.外部世界)}>外部</dt><dd>${stage(w.st.out, OUT_NAME, w.st.outq)}</dd></div>` : ""}
      ${w.st.in || w.st.out ? "" : `<div><dt>消化到哪一步</dt><dd><span class="none">还没判断</span><span class="q">${esc(w.st.why || "agent 还没有写阶段")}。</span></dd></div>`}
      ${moved(w) ? `<div><dt>位置变了</dt><dd>${esc(wasText(w))}</dd></div>` : ""}
      ${objs ? `<div><dt>技术方向</dt><dd class="objs">${objs}</dd></div>` : ""}
    </dl>${w.st.inq || w.st.outq ? `<p class="note">小字是 agent 的原句，出自${from}${w.st.read ? "。那句话同时讲了上位方向和这条本身，Atlas 按讲这条本身的那部分归类" : ""}。</p>` : ""}`;
  }
  // one rewrite of a signal. slot: what sits right under the lead; pick: the control that switches between rewrites
  function readerCard(c, wid, slot = "", pick = "", fallbackTitle = "") {
    const wr = WRITERS.find((x) => x.id === wid) || {}, name = wr.name || wid;
    const base = wr.base ? (WRITERS.find((x) => x.id === wr.base) || {}).name : "";  // a polish pass rewords another writer's draft
    if (!c) return `<div class="rd">${empty(name + " 没有改写这一条", "换另一版，或者展开下面的 agent 原文。")}</div>`;
    const p = (label, text) => (str(text) ? `<h3 class="rd-h">${label}</h3><p>${esc(text)}</p>` : "");
    return `<div class="rd">
      <h2 class="h-page">${esc(str(c.title) || fallbackTitle)}</h2>
      ${str(c.summary) ? `<p class="lead">${esc(c.summary)}</p>` : ""}
      ${slot}
      ${arr(c.terms).length ? `<h3 class="rd-h">关键名词</h3><dl class="terms">${arr(c.terms).map((t) => `<div><dt>${esc(str(t && t.term))}</dt><dd>${esc(str(t && t.explain))}</dd></div>`).join("")}</dl>` : ""}
      ${p("背景", c.background)}${p("为什么值得关注", c.why)}
      ${arr(c.evidence).length ? `<h3 class="rd-h">证据</h3><ul class="ev">${arr(c.evidence).map((e) => `<li>${esc(str(e && e.text))}<span class="src">${esc(str(e && e.source))}${str(e && e.date) ? ` · ${esc(e.date)}` : ""}</span></li>`).join("")}</ul>` : ""}
      ${arr(c.could_be_wrong).length ? `<h3 class="rd-h">可能看错的地方</h3><ul class="cbw">${arr(c.could_be_wrong).map((x) => `<li>${esc(str(x))}</li>`).join("")}</ul>` : ""}
      ${p("接下来看什么", c.next)}
      <div class="by"><span>Atlas 改写</span>${pick || `<span>${esc(name)}</span>`}${base ? `<span>初稿是 ${esc(base)} 写的</span>` : ""}</div></div>`;
  }
  function watchDetail(w) {
    const bar = itemBar(`观察 <span class="num">${esc(w.num)}</span>`, citeBtn("signal", w.num, wTitle(w), hW(w)));
    if (!w.rd) return `<article class="detail" data-block="signals.detail">${bar}<h2 class="h-page">${inline(w.title)}</h2><p class="by">${RD ? "agent 原文，这一条还没有改写" : "agent 原文。改写那一份数据没有载入，所有信号都只显示原文"}</p>${sigFacts(w)}${md(w.raw, "")}</article>`;
    const have = WRITERS.filter((x) => w.rd[x.id]);  // the switch shows only where this item has two rewrites
    let ids = shownWriters().filter((id) => w.rd[id]);
    if (!ids.length) ids = have.map((x) => x.id).slice(0, 1);
    const both = ids.length > 1;
    const pick = have.length > 1 ? `<div class="tabs sub" role="radiogroup" aria-label="看哪一版改写">${[...have.map((x) => [x.id, x.name]), ["both", "两版并排"]].map(([id, l]) => { const on = id === (both ? "both" : ids[0]); return `<button type="button" data-act="writer" data-w="${esc(id)}" data-fk="writer:${esc(id)}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}">${esc(l)}</button>`; }).join("")}</div>` : "";
    return `<article class="detail${both ? " wide" : ""}" data-block="signals.detail">${bar}
      ${both ? `<div class="by"><span>Atlas 改写</span>${pick}</div>${sigFacts(w)}` : ""}
      <div class="rd-cols n${ids.length}">${ids.map((id) => readerCard(w.rd[id], id, both ? "" : sigFacts(w), both ? "" : pick, wTitle(w))).join("")}</div>
      <details class="orig"><summary>agent 原文</summary>${md(w.raw, "")}</details></article>`;
  }
  const SIG_FIELDS = ["是什么", "为什么值得看", "证据", "全局位置", "把握", "什么情况说明我错了", "接下来盯什么", "粗略旁证", "复核结论"];
  function signalPage(s) {
    const v = (VERD[s.id] || {}).v || "";
    const objs = (s.objects || []).filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join("");
    return `<div class="page item-page" data-block="signals.detail"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("watch")}">观察与信号</a><span aria-hidden="true">/</span><span aria-current="page">正式信号</span></nav>
      <header class="sec">${itemBar(`<i class="pri sig" aria-hidden="true"></i>正式信号 <span class="num">${esc(s.id)}</span>`, citeBtn("formal", s.id, s.title, hashFor("watch", s.id)))}
        <h1 class="h-page">${esc(s.title)}</h1>
        <dl class="kv">${s.date ? `<div><dt>发出</dt><dd class="num">${esc(s.date)}</dd></div>` : ""}${s.confidence ? `<div><dt>把握</dt><dd>${esc(s.confidence)}</dd></div>` : ""}${objs ? `<div><dt>技术方向</dt><dd class="objs">${objs}</dd></div>` : ""}</dl></header>
      ${SIG_FIELDS.filter((k) => s.fields[k]).map((k) => `<section class="sec"><h2 class="h-sec">${esc(k)}</h2>${md(s.fields[k], "")}</section>`).join("")}
      <details class="sec-d"><summary>agent 原文</summary>${md(s.raw, "")}</details></div>
      <aside class="aside" aria-label="你自己的记录"><section><h2 class="h-sec">你的判定<small>只存在这个浏览器里</small></h2><div class="verdicts" role="radiogroup" aria-label="你对这条信号的判定">${Object.entries(VL).map(([k, l], i) => `<button type="button" class="btn" data-act="verdict" data-id="${esc(s.id)}" data-v="${k}" role="radio" aria-checked="${v === k}" tabindex="${v === k || (!v && i === 0) ? 0 : -1}">${esc(l)}</button>`).join("")}</div>
        <p class="note">agent 的复核结论在左边「复核结论」里，和你的判定分开记。</p></section></aside></div>`;
  }
  const sigPage = () => S.v === "watch" && S.id && SG.find((x) => x.id === S.id);
  function vWatch() {
    const s = sigPage();
    if (s) return signalPage(s);
    const hq = S.q, q = hq.get("w");
    const sel = ACTIVE.find((w) => w.num === hq.get("n")) || (q !== null && WL[+q] && WL[+q].active ? WL[+q] : null);  // w=<index> is the old address
    const pf = PRI.some(([k]) => k === hq.get("pr")) ? hq.get("pr") : "all";
    const shown = ACTIVE.filter((w) => pf === "all" || w.pri === pf);
    const cur = sel || shown[0] || null;
    const nPri = (k) => ACTIVE.filter((w) => w.pri === k).length;
    const row = (w) => `<li><a class="row" href="${hW(w, pf !== "all" ? { pr: pf } : {})}" aria-current="${w === cur}">${priMark(w)}<span class="t">${esc(wTitle(w))}</span>${wSum(w) ? `<span class="x clamp">${esc(wSum(w))}</span>` : ""}<span class="m">${stageText(w) ? `<span>${esc(stageText(w))}</span>` : ""}${w.added && w.added === RUN_DATE ? "<span>这次新加</span>" : ""}${moved(w) ? "<span>位置变了</span>" : ""}<span class="num">信号 ${esc(w.num)}</span></span></a></li>`;
    const list = PRI.filter(([k]) => shown.some((w) => w.pri === k)).map(([k, l]) => `<h2 class="grp">${l}<span class="n num">${shown.filter((w) => w.pri === k).length} 条</span></h2><ul class="rows">${shown.filter((w) => w.pri === k).map(row).join("")}</ul>`).join("");
    const sigs = SG.length && pf === "all" ? `<h2 class="grp">agent 正式发出<span class="n num">${SG.length} 条</span></h2><ul class="rows">${[...SG].sort((a, b) => String(b.date).localeCompare(String(a.date))).map((x) => `<li><a class="row" href="${hashFor("watch", x.id)}"><i class="pri sig" aria-hidden="true"></i><span class="t">${esc(x.title)}</span><span class="m"><span class="num">${esc(x.date || "")}</span>${VERD[x.id] ? `<span>你判定：${esc(VL[VERD[x.id].v])}</span>` : ""}</span></a></li>`).join("")}</ul>` : "";
    const zero = !sigs && !list && SG.length + ACTIVE.length > 0;  // 有信号，只是这一档筛出来是 0 条
    const prTabs = tabs("按 agent 写的优先级筛选", [[hashFor("watch"), "全部", SG.length + ACTIVE.length, pf === "all"], ...PRI.filter(([k]) => nPri(k) || pf === k).map(([k, l]) => [hashFor("watch", null, { pr: k }), l, nPri(k), pf === k])]);
    return `<div class="desk" data-open="${sel ? "true" : "false"}" data-block="signals">
      <div class="desk-list" data-block="signals.list"><div class="desk-head"><h1 class="h-desk">观察与信号</h1>${prTabs}</div>
        <p class="note">${SG.length ? `agent 正式发出信号 ${SG.length} 条。其余是观察项，证据还不够，按它写的优先级排。` : "agent 这次没有正式发出信号。下面都是观察项：它觉得可能在变、证据还不够的事，按它写的优先级排。"}</p>
        ${sigs}${list}${zero ? empty(`${priName(pf)}这一档是 0 条`, `agent 这次没有把观察项写成${priName(pf)}。点上面的「全部」看其余 ${SG.length + ACTIVE.length} 条。`) : ""}
        <p class="note pad">agent 的完整清单（阅读队列、已放下的项、它的规则）在<a href="${hashFor("log", "watchlist")}">运行页</a>里。</p></div>
      <div class="desk-detail"><a class="back" href="${pf === "all" ? hashFor("watch") : hashFor("watch", null, { pr: pf })}">${ICON.back}全部观察</a>${cur ? watchDetail(cur) : zero ? empty("没有选中的观察项", `${priName(pf)}这一档是 0 条。`) : empty("还没有信号", "agent 还没有记下要跟的变化。")}</div></div>`;
  }

  // ---------- 运行: the record of every run, and the agent's own documents as it wrote them ----------
  const watchlistDoc = () => [G.watch_intro || "", ...(G.watch_groups || []).map((g) => `## ${g.title}\n\n${g.body}\n\n${WL.filter((w) => w.group === g.title).map((w) => `${w.solo ? "" : `### ${w.num ? w.num + ". " : ""}${w.title}\n\n`}${w.raw}`).join("\n\n")}`)].join("\n\n");  // solo: the agent wrote the item as a whole ## section
  const PANEL_URL = "https://claude.ai/artifact/LNkbCzofhkttmgMVyXyVWs";  // the run back-office: every step and thinking trace of a run
  function runsDoc() {
    if (!RUNS.length) return `<article class="detail">${empty("还没有运行记录", "这一版数据没有带上运行记录。")}</article>`;
    const n = (v) => (typeof v === "number" ? fmt(v) : `<span class="none">没记</span>`);
    const launched = RUNS.filter((r) => r.launch).length;  // started one by one through the launcher, after the main line
    const rows = [...RUNS].reverse().map((r) => `<tr${r === RUN ? ' class="cur"' : ""}><th scope="row"><span class="num">${esc(r.date)}</span>${r.boot ? `<span class="t2 nowrap">冷启动，读前一周</span>` : ""}${r.launch ? `<span class="t2 nowrap">常规运行之外单独发起</span>` : ""}${!r.boot && r === RUN ? `<span class="t2 nowrap">页面现在显示的这次</span>` : ""}</th>
      <td class="r num">${fmt(r.read)}</td><td class="hide-n hide-m barc"${tipAttr(layerText(r))}>${layerBar(r)}</td>
      <td class="r num hide-n">${n(r.search)}</td><td class="r num hide-n">${n(r.read_doc)}</td><td class="r num hide-n">${n(r.quote)}</td>
      <td class="r num">${n(r.signals)}</td><td class="r num nowrap">${mins(r.minutes) || `<span class="none">没记</span>`}</td><td class="hide-n hide-m small muted nowrap">${esc(r.model || "")}</td></tr>`).join("");
    return `<article class="detail wide" data-block="runs.records"><h2 class="h-page">运行记录</h2>
      <p class="lead">常规运行一共跑完 ${RUNS.length - launched} 次${launched ? `，之后单独发起了 ${launched} 次` : ""}，最近一次读的是 ${esc(RUNS[RUNS.length - 1].date)} 的内容。</p>
      <div class="scroll-x"><table class="tbl"><caption class="sr">每次运行读入多少、检索多少次、发了几条信号、用了多久</caption><thead><tr><th scope="col">材料日期</th><th scope="col" class="r">读入</th><th scope="col" class="hide-n hide-m barc"${tipAttr(LAYERS.map(([, l, t]) => l + "：" + t).join("；"))}>三层各占多少</th><th scope="col" class="r hide-n"${tipAttr("agent 在档案里检索了多少次")}>检索</th><th scope="col" class="r hide-n"${tipAttr("打开全文读了多少次")}>读原文</th><th scope="col" class="r hide-n"${tipAttr("把引用的原话拿回原文核对了多少次")}>核对引文</th><th scope="col" class="r"${tipAttr(GLOSS.信号)}>正式信号</th><th scope="col" class="r">用时</th><th scope="col" class="hide-n hide-m">模型</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${layerKey()}
      <p class="note">数字照抄 agent 的运行记录。每一步的思考过程和原文在<a href="${PANEL_URL}" target="_blank" rel="noopener noreferrer">运行后台</a>里看${launched ? "；单独发起的运行不在运行后台里，它的记录留在跑它的那台机器上" : ""}。</p></article>`;
  }
  function vLog() {
    const days = Object.keys(G.journal || {}).sort().reverse();
    const runOf = (d) => RUNS.find((r) => r.date === d);
    const docs = [...days.map((d) => ({ id: d, t: `${d} 的日志`, m: runOf(d) ? `读入 ${fmt(runOf(d).read)} 条${mins(runOf(d).minutes) ? "，用时 " + mins(runOf(d).minutes) : ""}` : "进来了什么、怎么读、改了什么", src: G.journal[d] })),
      { id: "watchlist", t: "agent 的完整观察清单", m: "含阅读队列、已放下的项和它的规则", src: WL.length ? watchlistDoc() : "" }, { id: "index", t: "图谱总览页", m: "agent 每次运行前都会先读它", src: G.index }, { id: "candidates", t: "研究者候选", m: "名单外、持续产出一手判断的人", src: G.candidates }].filter((d) => d.src);
    const cur = docs.find((d) => d.id === S.id) || null;  // none picked, or "records": the run records
    const row = (id, t, m, on) => `<li><a class="row bare" href="${hashFor("log", id)}" aria-current="${on}"><span class="t">${esc(t)}</span><span class="m"><span>${esc(m)}</span></span></a></li>`;
    const body = cur ? String(cur.src).replace(/^#\s+.*\n/, "") : "";
    const title = cur ? ((String(cur.src).match(/^#\s+(.*)$/m) || [])[1] || cur.t) : "";
    return `<div class="desk" data-open="${S.id ? "true" : "false"}" data-block="runs">
      <div class="desk-list"><div class="desk-head"><h1 class="h-desk">运行</h1><p class="note">研究 agent 每跑一次读一天的新内容，再更新图谱。</p></div>
        <ul class="rows">${row("records", "运行记录", "每次读入多少、检索多少次、有没有发信号", !cur)}</ul>
        <h2 class="grp">agent 自己写的原始记录</h2><ul class="rows">${docs.map((d) => row(d.id, d.t, d.m, d === cur)).join("")}</ul></div>
      <div class="desk-detail"><a class="back" href="${hashFor("log")}">${ICON.back}运行</a>${cur ? `<article class="detail"><h2 class="h-page">${inline(title)}</h2><p class="by">agent 原文，原样显示</p>${md(body, "")}</article>` : runsDoc()}</div></div>`;
  }

  // ---------- 说明: what the words mean and who wrote what ----------
  // the research agent's nine Skills, condensed from their SKILL.md: what each does, what it leaves behind, what it holds itself to
  const SKILLS = [
    ["lead-run", "带着目标跑完一天", "定方向、写当天计划、把环节交出去、整合、收尾，并决定什么时候往深里挖、什么时候停。", "当天计划、日志，以及「今天有没有信号」的明确回答和理由。", "对结果负责，不对流程负责。多数日子没有信号，不为交差造信号。遇到人员变动、两个以上独立的人在同一方向上动作、观察清单有新证据时才往深里挖。"],
    ["read-inbox", "读收件箱", "逐条读当天的材料，先论文、仓库和长文，再原创帖，最后回复和转发。", "每条一段读书笔记：谁、什么类型、一句话内容（具体到工程细节）、关注深度、立场、是否实质。", "先读懂再归类，不看关键词。转发的观点算原作者的。没有一条被悄悄丢掉，某个来源当天为空也要记。"],
    ["digest-to-graph", "消化进图谱", "把当天读到的写进人物页和技术方向页，必要时新建、拆分或合并方向。图谱是 agent 的长期记忆。", "更新后的人物页和方向页（工程上是什么、研究圈状态、外部、立场分布、时间线）。", "方向要具体到工程做法。每条事实带日期和出处。只写变化，不记流水账。"],
    ["field-view", "放进全圈定位", "把今天被触动的方向放进整个研究圈和外部世界里看：还有谁在做、从什么时候、哪些机构、什么立场，外面讲到哪一步。", "方向页上的研究圈状态（刚出现、在扩散、已成默认、退潮）和外部讲到哪一步。这就是「消化到哪一步」两条轴的来源。", "至少换三种说法去搜并读原文。同实验室、互相转发的不算独立。没看到不等于没发生，数据缺口要写明。"],
    ["judge-change", "判断有没有变化", "九种形态：新出现、扩散、投入转向或撤离、立场翻转、严肃分歧、回温、进入默认配置、退潮、人员和机构变动。", "每个方向一段「之前、现在、全圈、外部、独立性、是不是热闹」，结论是值得记、观察中或不算。", "四个问题：独立吗，是不是发布日带来的热闹，外面讲到哪了，够不够具体到能持续盯。写不出「之前」就回去补读。"],
    ["write-signal", "写信号和观察", "把「值得记」写成信号，把「观察中」写进观察清单。读者是没时间看原文但懂行的投资研究员。", "信号：是什么、为什么值得看、至少两条核对过原话的一手证据、把握、什么情况说明看错了、接下来盯什么。观察：为什么在看、还差什么证据、复查日期。", "从证据写，不从数字写。不给买卖建议。观察三周没有进展就放下。"],
    ["review", "换一双眼睛复核", "另起一个没参与写作的 agent 挑战每条拟发的信号，它不知道作者有多自信。", "八项检查的结论：通过、修改后通过、降为观察或撤回。", "原话再核一次、时间有没有穿越、发布噪声、自家产品偏好、外部是否早已讲透、独立性、立场有没有读反、论文同名作者。核不过的原话算硬伤。"],
    ["roster", "谁算研究者", "名单外有人持续产出一手技术判断就记为候选，名单内长期只转发的也记下来。", "候选名单：建议加入、观察或移出，角色，依据。", "看专业度不看名气。agent 只提建议，名单由人确认。"],
    ["bootstrap", "冷启动", "图谱是空的时候，按周读一段历史材料，建出初始的人物页、方向页和观察清单，作为之后判断的「之前」。", "基线图谱和标明第几周的日志。", "冷启动期间不发信号。不确定的写「未知」，不为了填满而猜。"]];
  const skillLi = ([id, name, does, out, bar]) => `<li><h3 class="st-h">${esc(name)}<code>${esc(id)}</code></h3><p>${esc(does)}</p><dl class="st-kv"><div><dt>留下什么</dt><dd>${esc(out)}</dd></div><div><dt>标准</dt><dd>${esc(bar)}</dd></div></dl></li>`;
  function vHelp() {
    const sec = (h, body) => `<section class="sec"><h2 class="h-sec">${h}</h2>${body}</section>`;
    const dl = (rows) => `<dl class="gloss">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
    const writers = WRITERS.length ? `这一版由 ${WRITERS.map((x) => esc(x.name)).join("、")} 写。` : "";
    const names = (list, map) => list.map((w) => esc(map[w])).join("、");
    return `<div class="page read help" data-block="help">
      <header class="pg-head"><h1 class="h-page">说明</h1>
        <p class="lead">一个研究 agent 每天读 AI 研究者发的帖子、论文和代码，把读到的东西记成一张图谱。Atlas 把这张图谱整理成能直接读的页面。页面上的事实都来自 agent 的记录，Atlas 只做排版、归类和改写。</p></header>
      ${sec("技术方向、观察、信号：三个东西", `<p>这三个词不是一回事，页面上分开放。</p>${dl([
        ["技术方向", "被跟踪的对象，是个名词。比如「跨实验室 base-model perplexity 评测协议」。它一直在那里，有时间线、有谁在做、走到哪一步，本身不带判断。"],
        ["观察", "agent 对某个方向提出的一个「可能在变」的判断，还在等证据。每条都写了现在有什么证据、还差什么。一个方向上可以同时有好几条观察，也可以一条都没有。"],
        ["信号", "观察里证据够了、agent 正式发出的那一条。它的门槛见下面「正式信号」。完整的信号还应该写清等什么事情发生就能验证、出现什么情况就算看错；agent 现在的门槛还没有要求这一条，页面照它原样显示。"],
        ["它们怎么连", "方向是底座，观察挂在方向上，信号是观察升格的结果。方向走到哪一步（刚出现、在扩散……）说的是研究圈的状态，不等于有了信号。"]])}`)}
      ${sec("研究 agent 每次运行怎么做", `<p>agent 的方法写在九个 Skill 里。前七个是一次运行从头到尾的顺序，后两个单独用。页面上的观察、信号、阶段，都是这些步骤留下的记录。</p>
        <ol class="steps">${SKILLS.slice(0, 7).map(skillLi).join("")}</ol>
        <h3 class="grp-h">单独用的两个</h3><ol class="steps plain-n">${SKILLS.slice(7).map(skillLi).join("")}</ol>
        <p class="note">这一节是 Atlas 按 Skill 原文压缩的，原文在研究 agent 的 skills 目录里，每个 Skill 一份 SKILL.md。</p>`)}
      ${sec("观察的优先级", `<p>优先级是 agent 写的词：早期的条目看它归在哪一组，后来加入的条目看它在条目里写的词，Atlas 不重新排。</p>
        <p>除了图谱按主题分组的那六种颜色，页面上只有一种橙色，只用来标 agent 自己划的重点：<i class="pri high" aria-hidden="true"></i> 正式发出或者高优先。<i class="pri mid" aria-hidden="true"></i> 空心圆是中优先，其他的不带圆点。</p>${dl([
        ["正式信号", "agent 认为证据已经够了：至少两条相互独立的一手技术出处、工程协议可以核对，而且比外部覆盖更早。"],
        ["高优先", "已经有实质的一手工作，但缺独立验证或关键协议。"],
        ["中优先", "方向明确，但证据主要来自同一个圈子或同一份议程、公告，或者还没核对的外部材料。"],
        ["其他", "人员和机构事件，以及 agent 没有写优先级或者写了低优先的观察。"]])}`)}
      ${sec("消化到哪一步", `<p>同一条信息通常先在研究者之间出现，再在研究圈里扩散，最后被圈外的人讲开。看到得越早越有用。概览里的表把每条观察放在这两条阶梯的交叉处，格子里的数字是有几条，点一格就只看这一格。</p>${dl([
        ["研究圈", `${names(STATES, IN_NAME)}。刚出现通常只有一个团队在做，在扩散是多个团队在做。`],
        ["外部", `${names(OUTSIDE, OUT_NAME)}。只看 agent 当前覆盖的来源，「没人讲」是说这些来源里没有。`],
        ["前瞻窗口", "研究圈刚出现或者在扩散，外部没人讲或者刚开始讲。概览的表和图谱的进展里都用线框出。"],
        ["位置变了", `和${CMP_DAY ? " " + esc(CMP_DAY) + " " : "之前"}那次相比换了格子的观察项，条目下面写着之前在哪。`],
        ["agent 的原词", `agent 自己记的词是${STATES.map(esc).join("、")}，以及${OUTSIDE.map(esc).join("、")}。页面统一用上面的说法，意思相同。引用 agent 原句的地方保留它的写法。`]])}`)}
      ${sec("技术方向页", `<p>具体到工程做法的一个技术点，比如一种训练方法或一类评测。每个方向有自己的页面：它是什么、谁在做、各方立场、时间线，以及挂在它上面的观察和信号。</p>`)}
      ${sec("资料库", `<p>agent 读入的每一条材料都在资料库里，可以按下面这些条件筛选，也可以按来源看，或者只看 agent 引用过的链接。</p>${dl([
        ...LAYERS.map(([, l, t]) => [l, esc(t) + "。"]),
        ["来源角色", Object.entries(SRC_ROLE).map(([k, t]) => `<b>${esc(k)}</b>：${esc(t)}。`).join("<br>")],
        ["来源分级", esc(RANK_TIP)],
        ["标题末尾的省略号", "agent 在清单里把长标题截断，不留记号。页面给这些标题补一个省略号，表示后面还有话；搜索匹配的仍然是完整原文。"]])}`)}
      ${sec("深度和立场", dl([["深度", esc(GLOSS.深度)], ["立场", esc(GLOSS.立场)]]))}
      ${sec("哪些是 agent 写的", `<p>阶段、深度、立场和优先级都是 agent 写的词。观察页的标题和正文、概览最上面那段结论，是模型把 agent 的原文改成好读的说法，只用原文里的事实，每条下面都能展开 agent 原文。${writers}</p>`)}
      ${sec("怎么和 agent 说话", `<p>每条观察、信号和每个技术方向上都有「问 agent」。在 Claude 里点它会打开批注框，写下问题发给 Claude。别的环境里它会复制一条带编号的引用，贴给 agent 就行。</p>
        <p>每条观察、每个方向和资料库的每种筛选都有固定地址，agent 可以直接打开，例如 <code>#signal-13</code>、<code>#topic-jepa</code>、<code>#person-lucas-beyer</code>、<code>#library-outside</code>。</p>`)}
    </div>`;
  }

  // ---------- 图谱: replay steps ----------
  const LASTD = maxDate([AS_OF, ...O.map((o) => o.last)]).slice(0, 10) || AS_OF || new Date().toISOString().slice(0, 10);  // 一个日期都没有的那一版数据，下面的日期计算也不能抛错
  const DAYCUT = addDays(LASTD, -45), MONTHCUT = (+LASTD.slice(0, 4) - 2) + "-01";
  const keyOf = (d) => (d.length >= 10 && d >= DAYCUT ? d.slice(0, 10) : d.length >= 7 && d.slice(0, 7) >= MONTHCUT ? d.slice(0, 7) : d.slice(0, 4));
  const startOf = (k) => (k.length === 4 ? k + "-01-01" : k.length === 7 ? k + "-01" : k);
  const endOf = (k) => { if (k.length === 4) return k + "-12-31"; if (k.length === 7) { const [y, m] = k.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); } return k; };
  const KEYS = uniq([...O.flatMap((o) => o.timeline.map((t) => t.date).filter(Boolean).map(keyOf)), keyOf(LASTD), ...SG.filter((s) => s.date).map((s) => keyOf(s.date))])
    .sort((a, b) => startOf(a).localeCompare(startOf(b)) || a.length - b.length);
  const STEPS = KEYS.map((k) => { const end = endOf(k); return { k, at: end > LASTD ? LASTD : end, label: k.length === 4 ? k + " 年" : k }; });
  const STEP_OF = Object.fromEntries(KEYS.map((k, i) => [k, i]));
  const LAST_STEP = STEPS.length - 1, RUN_STEP = STEP_OF[keyOf(RUN_DATE || LASTD)] ?? LAST_STEP;
  const stepOfDate = (d) => (d ? STEP_OF[keyOf(d)] ?? LAST_STEP : LAST_STEP);
  const PTS = M.points.map(([oi, ti, x, y, r], k) => {
    const e = O[oi].timeline[ti];
    return { k, oi, ti, x, y, r, e, s: stepOfDate(e.date), at: STEPS[stepOfDate(e.date)].at, sc: stCls(e.stances[0]), to: !!e.title_only, f: FAM_OF[oi], ppl: e.people || [] };
  });
  const STEP_COUNTS = STEPS.map((_, i) => PTS.filter((p) => p.s === i).length);

  // ---------- 图谱: heat. The map's first question is 「这段时间注意力往哪里走」: for each direction, how many
  // timeline entries fall in the chosen window up to the replay date, against the window before it.
  const WINS = [7, 14, 30, 90], WIN0 = 14;
  let ET = null;  // entry times, filled on first use (PT is set up further down)
  const heatCache = new Map();
  function heatOf(at, win) {
    const key = at + "|" + win;
    if (heatCache.has(key)) return heatCache.get(key);
    if (!ET) ET = O.map((o) => o.timeline.map((t) => (t.date ? PT(t.date) : NaN)));
    const end = PT(at) + DAY - 1, a = end - win * DAY, b = a - win * DAY;
    const out = O.map((o, oi) => {
      let n = 0, prev = 0, last = null, st = {};
      o.timeline.forEach((t, ti) => {
        const x = ET[oi][ti];
        if (!(x <= end)) return;
        if (x > a) { n++; const k = stCls(t.stances[0]); st[k] = (st[k] || 0) + 1; if (!last || t.date > last.date) last = t; }
        else if (x > b) prev++;
      });
      const dom = Object.entries(st).sort((p, q) => q[1] - p[1])[0];
      return { n, prev, last, stance: dom ? dom[0] : "none" };
    });
    heatCache.set(key, out);
    return out;
  }
  const winName = (w) => `近 ${w} 天`;

  // ---------- 图谱: the canvas (frozen positions, replay by step) ----------
  function MapView(host, opts) {
    const cv = document.createElement("canvas");
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", "语义图谱：每个圆盘是一个技术方向，圈里的点是它时间线上的条目");
    host.insertBefore(cv, host.firstChild);
    const ctx = cv.getContext("2d");
    const mini = opts.mode === "mini";
    let W = 0, H = 0, dpr = 1, raf = 0, colors = null;
    const cam = { x: 0, y: 0, k: 1 };
    let baseK = 1;  // the zoom at which the whole map fits: names come in as the reader zooms past it
    const st = { step: LAST_STEP, sel: opts.object ?? null, anchor: null, person: opts.person || null, fam: opts.fam ?? null, hover: null, pick: null, playing: 0, color: opts.color || "group", win: opts.win || WIN0 };
    const heatNow = () => heatOf(STEPS[st.step].at, st.win);
    const hubs = M.hubs.map(([x, y, r], oi) => ({ oi, x, y, r, s0: Math.min(LAST_STEP, ...PTS.filter((p) => p.oi === oi).map((p) => p.s)) }));
    const anchors = M.anchors.map(([kind, key, oi, x, y]) => {
      const sig = kind === "signal" ? SG.find((s) => s.id === key) : null;
      return { kind, key, oi, x, y, s: sig ? stepOfDate(sig.date) : RUN_STEP, title: sig ? sig.title : WL[+key] ? wTitle(WL[+key]) : "", hi: !!sig || (WL[+key] && WL[+key].pri === "high") };
    });
    const famC = FAMS.map((f, fi) => { const hs = hubs.filter((h) => FAM_OF[h.oi] === fi); return hs.length ? { fi, label: f.label, x: hs.reduce((a, h) => a + h.x, 0) / hs.length, y: hs.reduce((a, h) => a + h.y, 0) / hs.length } : null; }).filter(Boolean);
    const GC = 24, grid = new Map();
    for (const p of PTS) { const g = Math.floor(p.x / GC) + "," + Math.floor(p.y / GC); if (!grid.has(g)) grid.set(g, []); grid.get(g).push(p); }
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement), g = (n) => cs.getPropertyValue(n).trim();
      colors = { f: FAMS.map((_, fi) => g("--f" + fi)), none: g("--fam-none"), st: Object.fromEntries(["sup", "neu", "dbt", "neg", "off", "none"].map((k) => [k, g("--st-" + k)])),
        bg: g("--map-bg"), faint: g("--graphite"), ink: g("--map-ink"), halo: g("--map-halo"), edge: g("--map-edge"), mark: g("--mark"), pill: g("--paper"), pillRule: g("--rule-firm"), brand: g("--brand"), dim: parseFloat(g("--map-dim")) || 0.16, font: getComputedStyle(document.body).fontFamily };
    };
    const famColor = (fi) => (fi >= 0 ? colors.f[fi] : colors.none);
    const ptColor = (p) => (st.color === "stance" ? colors.st[p.sc] : famColor(p.f));
    const toS = (x, y) => [(x - cam.x) * cam.k + W / 2, (y - cam.y) * cam.k + H / 2];
    const toW = (sx, sy) => [(sx - W / 2) / cam.k + cam.x, (sy - H / 2) / cam.k + cam.y];
    function fit(box, pad = 40) {
      const [x0, y0, x1, y1] = box, bottom = 0;
      cam.k = Math.max(0.3, Math.min(6, Math.min((W - pad * 2) / Math.max(40, x1 - x0), (H - pad * 2 - bottom) / Math.max(40, y1 - y0))));
      cam.x = (x0 + x1) / 2; cam.y = (y0 + y1) / 2 + bottom / 2 / cam.k;
    }
    const bboxOf = (list) => list.length ? [Math.min(...list.map((p) => p[0])) - 24, Math.min(...list.map((p) => p[1])) - 24, Math.max(...list.map((p) => p[0])) + 24, Math.max(...list.map((p) => p[1])) + 24] : M.bounds;
    function home() {
      // on the full map a picked direction is brought to the middle at a zoom that still shows its neighbours
      if (st.sel !== null) { const h = hubs[st.sel]; if (mini) return fit([h.x - h.r - 70, h.y - h.r - 50, h.x + h.r + 70, h.y + h.r + 50], 16); const R = Math.max(h.r * 4, 240); return fit([h.x - R, h.y - R, h.x + R, h.y + R], 24); }
      if (st.person) { const list = PTS.filter((p) => p.ppl.includes(st.person)); if (list.length) return fit(bboxOf(list.flatMap((p) => { const h = hubs[p.oi]; return [[h.x - h.r, h.y - h.r], [h.x + h.r, h.y + h.r]]; })), mini ? 14 : 40); }
      fit(M.bounds, mini ? 10 : 24); baseK = cam.k;
    }
    function resize() {
      const r = host.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(10, r.width); H = Math.max(10, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    const draw = () => { if (!raf) raf = requestAnimationFrame(paint); };
    function alphaOf(p) {
      if (p.s > st.step) return 0;
      let a = mini || p.s === st.step || p.at >= addDays(STEPS[st.step].at, -28) ? 1 : st.playing ? 0.3 : 0.6;  // older entries step back only a little, so the map does not read as washed out
      if (st.sel !== null && p.oi !== st.sel) a *= mini ? 0.25 : colors.dim;
      if (st.fam !== null && p.f !== st.fam) a *= colors.dim;
      if (st.person && !p.ppl.includes(st.person)) a *= colors.dim;
      return a;
    }
    function label(text, x, y, boxes, o = {}) {
      ctx.font = `${o.bold ? 600 : 500} ${o.size || 12}px ${colors.font}`;
      const w = ctx.measureText(text).width, h = (o.size || 12) + 4;
      for (const [dx, dy, al] of o.cands || [[0, 0, "center"]]) {
        const lx = al === "left" ? x + dx : al === "right" ? x + dx - w : x + dx - w / 2, ly = y + dy - h / 2;
        const b = o.pill ? [lx - 12, ly - 5, lx + w + 12, ly + h + 5] : [lx - 3, ly - 1, lx + w + 3, ly + h + 1];
        if (b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2) continue;
        if (boxes.some((q) => !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]))) continue;
        boxes.push(b);
        if (o.pill) {
          const px = lx - 8, py = ly - 3, pw = w + 16, ph = h + 6;
          ctx.globalAlpha = Math.max(ctx.globalAlpha, 0.001);
          ctx.fillStyle = colors.pill; ctx.strokeStyle = o.on ? colors.ink : colors.pillRule; ctx.lineWidth = o.on ? 1.5 : 1;
          ctx.beginPath(); ctx.roundRect(px, py, pw, ph, ph / 2); ctx.fill(); ctx.stroke();
          ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillStyle = o.color || colors.ink; ctx.fillText(text, lx, ly + h / 2);
          return true;
        }
        ctx.lineWidth = 3.5; ctx.strokeStyle = colors.halo; ctx.lineJoin = "round"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
        ctx.strokeText(text, lx, ly + h / 2); ctx.fillStyle = o.color || colors.ink; ctx.fillText(text, lx, ly + h / 2);
        return true;
      }
      return false;
    }
    const anchorShown = (an) => an.s <= st.step && (an.hi || st.sel === an.oi || st.anchor === an.kind + an.key || !!(st.hover && st.hover.an === an));
    const hubDim = (h) => (st.sel !== null && h.oi !== st.sel) || (st.fam !== null && FAM_OF[h.oi] !== st.fam) || (st.person && !O[h.oi].people.includes(st.person));
    // one disc per direction: its size is how much it moved in the window, its colour its theme (or the stance it
    // mostly got), grey when nothing came in; a navy ring marks the agent's 前瞻窗口 (研究圈 moving, 外部 quiet)
    const nodeR = (n, zz) => (n ? 5 + 3.6 * Math.sqrt(n) : 3.5) * Math.min(1.5, Math.max(0.85, Math.sqrt(zz)));
    function paintNodes(zz) {
      const H = heatNow();
      const order = hubs.filter((h) => h.s0 <= st.step).sort((a, b) => H[a.oi].n - H[b.oi].n);
      for (const h of order) {
        const hv = H[h.oi], o = O[h.oi], dim = hubDim(h), picked = st.sel === h.oi;
        const [sx, sy] = toS(h.x, h.y), r = nodeR(hv.n, zz);
        ctx.globalAlpha = dim ? 0.2 : picked ? 0.22 : hv.n ? 0.92 : 0.45;
        ctx.fillStyle = hv.n ? (st.color === "stance" ? colors.st[hv.stance] : famColor(FAM_OF[h.oi])) : colors.none;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = dim ? 0.3 : 1;
        ctx.strokeStyle = colors.bg; ctx.lineWidth = 1.5; ctx.stroke();
        if (hv.n && hot(o.state, o.outside)) { ctx.strokeStyle = colors.brand; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, r + 3.5, 0, Math.PI * 2); ctx.stroke(); }
        if (picked || (st.hover && st.hover.h === h)) { ctx.strokeStyle = colors.ink; ctx.lineWidth = picked ? 2 : 1.5; ctx.beginPath(); ctx.arc(sx, sy, r + 7, 0, Math.PI * 2); ctx.stroke(); }
        h.sr = r;
      }
      ctx.globalAlpha = 1;
    }
    function paint() {
      raf = 0;
      if (!colors) readColors();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = colors.bg; ctx.fillRect(0, 0, W, H);
      const ks = Math.sqrt(cam.k);
      // halos: one soft disc per object, in its colour group (Augur's community colours)
      for (const h of hubs) {
        if (h.s0 > st.step) continue;
        const [sx, sy] = toS(h.x, h.y), rr = (h.r + 18) * cam.k;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr);
        ctx.globalAlpha = (st.color === "stance" ? 0.05 : mini ? 0.14 : 0.09) * (hubDim(h) ? 0.35 : 1);
        g.addColorStop(0, st.color === "stance" ? colors.none : famColor(FAM_OF[h.oi])); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.fill();
      }
      // the agent's own links between object pages (上位 / 相关)
      ctx.globalAlpha = 1; ctx.strokeStyle = colors.edge; ctx.lineWidth = 1;
      for (const [i, j] of M.edges || []) {
        if (hubs[i].s0 > st.step || hubs[j].s0 > st.step) continue;
        const on = st.sel === i || st.sel === j;
        ctx.globalAlpha = mini ? (st.sel !== null && !on ? 0.25 : on ? 1 : 0.7) : st.sel !== null ? (on ? 0.55 : 0.1) : 0.45;
        ctx.strokeStyle = on && !mini ? colors.brand : colors.edge; ctx.lineWidth = on && !mini ? 1.4 : 1;
        const [ax, ay] = toS(hubs[i].x, hubs[i].y), [bx, by] = toS(hubs[j].x, hubs[j].y);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }
      // timeline entries: older first so new ones sit on top; hollow = title only
      const zz = cam.k / baseK, ptShown = (p) => mini || p.oi === st.sel || zz > 2.6;
      if (!mini) paintNodes(zz);
      for (const p of PTS) {
        if (!ptShown(p)) continue;
        const a = alphaOf(p); if (a <= 0) continue;
        const [sx, sy] = toS(p.x, p.y); if (sx < -10 || sy < -10 || sx > W + 10 || sy > H + 10) continue;
        const r = Math.max(1.6, p.r * ks), c = ptColor(p);
        ctx.globalAlpha = a;
        if (p.to) { ctx.strokeStyle = c; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.2, r - 0.6), 0, Math.PI * 2); ctx.stroke(); }
        else { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); }
        if (!mini && st.playing && p.s === st.step) { ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, r + 3.5, 0, Math.PI * 2); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      const ring = (p, w, extra) => { const [sx, sy] = toS(p.x, p.y); ctx.strokeStyle = colors.ink; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(sx, sy, p.r * ks + extra, 0, Math.PI * 2); ctx.stroke(); };
      if (st.hover && st.hover.p) ring(st.hover.p, 1.5, 3);
      if (st.pick !== null) ring(PTS[st.pick], 2, 4);
      const boxes = [];
      if (mini) {
        // the small maps on item pages keep their rings: dashed = watchlist item (观察中), solid = signal
        for (const an of anchors) {
          if (an.s > st.step) continue;
          if (st.sel !== null && an.oi !== st.sel) continue;
          const [sx, sy] = toS(an.x, an.y), loud = an.kind === "signal", rr = loud ? 8 : 5;
          ctx.globalAlpha = 1; ctx.fillStyle = colors.bg; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = colors.ink; ctx.lineWidth = loud ? 1.6 : 1.2;
          if (an.kind === "watch") ctx.setLineDash([2, 2]);
          ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          if (loud) { ctx.fillStyle = colors.ink; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill(); }
        }
        for (const an of anchors) { if (an.s > st.step) continue; const [sx, sy] = toS(an.x, an.y); boxes.push([sx - 10, sy - 10, sx + 10, sy + 10]); }
      } else {
        // the agent's own flags (formal signals, 高优先) are the only orange on the map; the rest of the watchlist
        // stays out of sight until its direction is picked, so 41 rings no longer sit on top of the clusters
        for (const an of anchors) {
          if (!anchorShown(an)) continue;
          const [sx, sy] = toS(an.x, an.y), on = st.anchor === an.kind + an.key, hov = !!(st.hover && st.hover.an === an);
          ctx.globalAlpha = st.anchor && !on ? 0.4 : st.sel !== null && an.oi !== st.sel ? 0.35 : 1;
          if (on || hov) { const [hx, hy] = toS(hubs[an.oi].x, hubs[an.oi].y); ctx.strokeStyle = colors.ink; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke(); ctx.setLineDash([]); }
          const rr = on || hov ? 6.5 : 5;
          ctx.fillStyle = colors.bg; ctx.beginPath(); ctx.arc(sx, sy, rr + 2.5, 0, Math.PI * 2); ctx.fill();
          if (an.hi) { ctx.fillStyle = colors.mark; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.fill(); if (an.kind === "signal") { ctx.fillStyle = colors.bg; ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill(); } }
          else { ctx.strokeStyle = colors.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(sx, sy, rr - 0.8, 0, Math.PI * 2); ctx.stroke(); }
          if (on) { ctx.strokeStyle = colors.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, rr + 5, 0, Math.PI * 2); ctx.stroke(); }
          ctx.globalAlpha = 1;
        }
        for (const an of anchors) if (anchorShown(an)) { const [sx, sy] = toS(an.x, an.y); boxes.push([sx - 9, sy - 9, sx + 9, sy + 9]); }
        for (const an of anchors) if (anchorShown(an) && st.anchor === an.kind + an.key) { const [sx, sy] = toS(an.x, an.y); label(cut(an.title, 24), sx, sy, boxes, { pill: true, on: true, size: 13, bold: true, cands: [[20, 0, "left"], [-20, 0, "right"], [0, -24, "center"], [0, 24, "center"]] }); }
      }
      // direction names at the hubs; the selected one first, then the larger ones. On the full map only as many
      // as the zoom leaves room for, as pills, so the names read as names and not as more marks on the dots
      const HN = mini ? null : heatNow();
      const order = hubs.filter((h) => h.s0 <= st.step).sort((a, b) => (b.oi === st.sel) - (a.oi === st.sel) || (st.hover && st.hover.h ? (b === st.hover.h) - (a === st.hover.h) : 0) || (HN ? HN[b.oi].n - HN[a.oi].n : 0) || O[b.oi].timeline.length - O[a.oi].timeline.length);
      // at the whole-map zoom the six theme names are the landmarks, set large over their territory, and only a
      // handful of direction names show; zooming in hands the space over to the direction names
      const z = cam.k / baseK, wide = !mini && z < 1.6 && st.sel === null && !st.person;
      const room = mini ? Infinity : wide ? 9 : Math.round(Math.max(10, Math.min(order.length, 7 * z * z * (W * H) / (900 * 520))));
      let shown = 0;
      for (const h of order) {
        if (mini && st.sel !== null && h.oi !== st.sel && Math.hypot(h.x - hubs[st.sel].x, h.y - hubs[st.sel].y) > 260) continue;
        const pinned = h.oi === st.sel || (st.hover && st.hover.h === h);
        if (!mini && !pinned && (shown >= room || hubDim(h) || !HN[h.oi].n)) continue;
        const [sx, sy] = toS(h.x, h.y);
        ctx.globalAlpha = mini && hubDim(h) ? 0.5 : 1;
        const ok = mini
          ? label(short(O[h.oi]), sx, sy, boxes, { bold: st.sel === h.oi, size: st.sel === h.oi ? 13 : 12, cands: [[0, 0, "center"], [0, -(h.r * cam.k) - 8, "center"], [0, h.r * cam.k + 8, "center"]] })
          : label(cut(short(O[h.oi]), 22) + (HN[h.oi].n ? `  ${HN[h.oi].n}` : ""), sx, sy, boxes, { pill: true, on: h.oi === st.sel, bold: h.oi === st.sel, size: 13, cands: [[0, -(h.sr || 8) - 14, "center"], [0, (h.sr || 8) + 14, "center"], [(h.sr || 8) + 10, 0, "left"], [-(h.sr || 8) - 10, 0, "right"]] });
        if (ok) shown++;
        ctx.globalAlpha = 1;
      }
      // the theme names, quiet and last, only where they still fit: landmarks, not the message
      if (wide && st.color === "group") for (const fc of famC) {
        if (st.fam !== null && st.fam !== fc.fi) continue;
        const [sx, sy] = toS(fc.x, fc.y);
        ctx.globalAlpha = 1; label(fc.label, sx, sy, boxes, { bold: true, size: 14, color: colors.faint, cands: [[0, 0, "center"], [0, -30, "center"], [0, 30, "center"]] });
      }
      if (opts.onPaint) opts.onPaint(st);
    }
    function hit(sx, sy) {
      for (const an of anchors) { if (an.s > st.step || (!mini && !anchorShown(an))) continue; const [ax, ay] = toS(an.x, an.y); if (Math.hypot(ax - sx, ay - sy) <= 11) return { an }; }
      if (!mini) {  // a direction's disc wins over the entries under it, except inside the picked direction
        const zz = cam.k / baseK;
        let hb = null, hd = Infinity;
        for (const q of hubs) { if (q.s0 > st.step || q.oi === st.sel) continue; const [qx, qy] = toS(q.x, q.y), d = Math.hypot(qx - sx, qy - sy); if (d <= Math.max(10, (q.sr || 6) + 4) && d < hd) { hd = d; hb = q; } }
        if (hb) return { h: hb };
        if (!(st.sel !== null || zz > 2.6)) return null;
      }
      const [wx, wy] = toW(sx, sy), ks = Math.sqrt(cam.k);
      let best = null, bd = Infinity;
      const cx = Math.floor(wx / GC), cy = Math.floor(wy / GC);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const p of grid.get(cx + dx + "," + (cy + dy)) || []) {
        if (alphaOf(p) < 0.2 || (!mini && p.oi !== st.sel && cam.k / baseK <= 2.6)) continue;
        const [px, py] = toS(p.x, p.y), d = Math.hypot(px - sx, py - sy);
        if (d < Math.max(7, p.r * ks + 3) && d < bd) { bd = d; best = p; }
      }
      if (best) return { p: best };
      const h = hubs.find((q) => q.s0 <= st.step && Math.hypot(q.x - wx, q.y - wy) <= q.r + 6);
      return h ? { h } : null;
    }
    function tipFor(h) {
      if (h.an) { const w = h.an.kind === "watch" ? WL[+h.an.key] : null; return `<b>${esc(w ? "观察 " + w.num : "正式信号")}：${esc(cut(w ? wTitle(w) : h.an.title, 60))}</b>${w && wSum(w) ? `<br><span class="tm">${esc(cut(wSum(w), 110))}</span>` : ""}`; }
      if (h.p) { const e = h.p.e; return `<b>${esc(e.date || "")} · ${esc(cut(e.who, 40))}</b><br>${esc(cut(noIt(e.text), 150))}<br><span class="tm">${esc(short(O[h.p.oi]))}${e.depth ? " · " + esc(e.depth) : ""}${e.stances[0] ? " · " + esc(e.stances[0]) : ""}${e.title_only ? " · 只有题名" : ""}</span>`; }
      const o = O[h.h.oi], hv = mini ? null : heatNow()[h.h.oi];
      return `<b>${esc(short(o))}</b>${hv ? `<br>${winName(st.win)} ${hv.n} 条${hv.prev !== hv.n ? `（之前 ${st.win} 天 ${hv.prev} 条）` : ""}${hv.last ? `<br><span class="tm">最新：${esc(hv.last.date)} · ${esc(cut(plain(hv.last.who), 30))}</span>` : ""}` : ""}<br><span class="tm">${o.state ? esc(inText(o.state)) + " · " : ""}${o.outside ? esc(outText(o.outside)) + " · " : ""}时间线 ${o.timeline.length} 条</span>`;
    }
    const ptrs = new Map(); let drag = null, moved = false, pinch = null;
    cv.addEventListener("pointerdown", (e) => {
      cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); moved = false;
      if (ptrs.size === 1) drag = { x: e.offsetX, y: e.offsetY, cx: cam.x, cy: cam.y };
      else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: cam.k }; drag = null; }
    });
    cv.addEventListener("pointermove", (e) => {
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; cam.k = Math.max(0.3, Math.min(8, pinch.k * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d)); moved = true; draw(); return; }
      if (drag) {
        const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) { moved = true; cv.classList.add("dragging"); hideTip(); }
        if (moved) { cam.x = drag.cx - dx / cam.k; cam.y = drag.cy - dy / cam.k; draw(); }
        return;
      }
      const h = hit(e.offsetX, e.offsetY);
      const same = h && st.hover && (h.an ? h.an === st.hover.an : h.p ? h.p === st.hover.p : h.h === st.hover.h);
      if (!same) { st.hover = h; draw(); }
      cv.classList.toggle("pointing", !!h);
      if (h) showTip(tipFor(h), e.clientX, e.clientY); else hideTip();
    });
    const end = (e) => {
      ptrs.delete(e.pointerId); cv.classList.remove("dragging");
      if (ptrs.size < 2) pinch = null;
      if (drag && !moved && e.type === "pointerup" && opts.onClick) opts.onClick(hit(e.offsetX, e.offsetY));
      drag = null;
    };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    cv.addEventListener("pointerleave", () => { if (!drag) { st.hover = null; hideTip(); draw(); } });
    cv.addEventListener("wheel", (e) => {
      if (mini && !e.ctrlKey && !e.metaKey) return; // let the page scroll past a small map
      e.preventDefault();
      const [wx, wy] = toW(e.offsetX, e.offsetY);
      cam.k = Math.max(0.3, Math.min(8, cam.k * Math.exp(-e.deltaY * 0.0015)));
      cam.x = wx - (e.offsetX - W / 2) / cam.k; cam.y = wy - (e.offsetY - H / 2) / cam.k; draw();
    }, { passive: false });
    const ro = new ResizeObserver(() => { resize(); home(); draw(); });
    ro.observe(host);
    resize(); readColors(); home(); draw();
    return {
      st, draw, home, anchors,
      setStep(i) { st.step = Math.max(0, Math.min(LAST_STEP, i)); draw(); },
      zoom(f) { cam.k = Math.max(0.3, Math.min(8, cam.k * f)); draw(); },
      recolor() { colors = null; draw(); },
      heat: () => heatNow(),
      destroy() { ro.disconnect(); cancelAnimationFrame(raf); },
    };
  }

  // ---------- 图谱 page ----------
  let mapApi = null, playTimer = 0;
  const PLAY_ICON = '<path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor"/>', PAUSE_ICON = '<path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor"/>';
  function vMap() {
    if (NO_MAP) return `<div class="page" data-block="map"><h1 class="h-page">图谱</h1>${empty("图谱没有载入", "这一版数据里的图谱部分没读到，刷新页面再试一次。其他页面照常看。")}</div>`;
    const famCounts = FAMS.map((_, fi) => O.filter((o) => o.fam === fi).length);
    const fam = FAMS.map((f, fi) => famCounts[fi] ? `<li><button type="button" class="gm-chip" data-act="mfam" data-fi="${fi}" aria-pressed="false"${tipAttr(f.desc)}>${famDot(fi)}<span>${esc(f.label)}</span><span class="c num">${famCounts[fi]}</span></button></li>` : "").join("");
    const stanceLeg = STANCE_KEYS.map(([k, l]) => `<li class="gm-chip still"><span class="sw-dot s-${k}"></span>${esc(l)}</li>`).join("");
    // the agent's own flags first: formal signals, then 高优先, then the rest of what it is watching
    const anchorRows = M.anchors.map(([kind, key]) => {
      const w = kind === "watch" ? WL[+key] : null, s = kind === "signal" ? SG.find((x) => x.id === key) : null;
      if (!w && !s) return null;
      return { kind, key, rank: s ? 0 : w.pri === "high" ? 1 : w.pri === "mid" ? 2 : 3, title: s ? s.title : wTitle(w), tag: s ? `<span class="pri-p high">正式信号</span>` : `<span class="pri-p ${w.pri}">${esc(priOf(w))}</span>`, sub: s ? (s.date || "") : `观察 ${w.num}` };
    }).filter(Boolean).sort((a, b) => a.rank - b.rank);
    const watch = anchorRows.map((r) => `<li><button type="button" data-act="manchor" data-key="${esc(r.kind + r.key)}" aria-pressed="false"><span class="gm-wt"><span class="s">${r.tag}<span class="num">${esc(r.sub)}</span></span><span class="t">${esc(r.title)}</span></span></button></li>`).join("");
    const nHigh = anchorRows.filter((r) => r.rank <= 1).length;
    const people = [...P].sort((a, b) => a.name.localeCompare(b.name)).filter((p) => p.onTimeline.length).map((p) => `<option value="${esc(p.id)}">${esc(p.name)}（${p.onTimeline.length} 条）</option>`).join("");
    const bars = STEP_COUNTS.map((n, i) => `<rect x="${i}" y="${20 - Math.min(20, 3 + n * 1.4)}" width="0.72" height="${Math.min(20, 3 + n * 1.4)}" class="${i <= RUN_STEP && i >= STEP_OF[keyOf(DAYCUT)] ? "rec" : ""}"></rect>`).join("");
    return `<div class="gm map-page" data-block="map">
      <header class="gm-head">
        <div class="gm-hl"><p class="gm-kick">图谱 · 截至 <span class="num">${esc(LASTD)}</span></p><h1 class="h-page">技术方向地图</h1>
          <p class="gm-lead">上面看方向之间离得多近、怎么连在一起；下面看每个方向在时间上走到了哪一步。</p></div>
        <div class="gm-tools">
          <div class="gm-seg" role="radiogroup" aria-label="圆盘上色方式"><button type="button" data-act="mcolor" data-c="group" role="radio" aria-checked="true" tabindex="0">按主题</button><button type="button" data-act="mcolor" data-c="stance" role="radio" aria-checked="false" tabindex="-1">按立场</button></div>
          <select id="mapPerson" class="sel gm-sel" aria-label="只看一位研究者出现的地方"><option value="">全部研究者</option>${people}</select>
        </div>
      </header>
      <div class="gm-body"><div class="map-col">
        <section class="gm-card gm-mapc" aria-labelledby="mapH">
          <div class="gm-ch"><h2 class="gm-ct" id="mapH">概念地图</h2>
            <ul class="gm-chips" id="legGroup" aria-label="主题分组，点一个只看它">${fam}</ul><ul class="gm-chips" id="legStance" hidden aria-label="立场的颜色">${stanceLeg}</ul></div>
          <p class="sr" id="legNote" aria-live="polite"></p>
          <div class="map-stage" id="mapStage">
            <div class="zoom" role="group" aria-label="缩放"><button type="button" class="icon-btn" data-act="zin" aria-label="放大">${ICON.plus}</button><button type="button" class="icon-btn" data-act="zout" aria-label="缩小">${ICON.minus}</button><button type="button" class="icon-btn" data-act="zfit" aria-label="回到全图">${ICON.fit}</button></div>
          </div>
          <div class="replay"><button type="button" class="play" data-act="mplay" aria-label="回放"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" id="playIcon">${PLAY_ICON}</svg></button>
            <span class="day num" id="mapDay" aria-live="polite"></span>
            <div class="track"><svg class="hist" viewBox="0 0 ${STEPS.length} 20" preserveAspectRatio="none" aria-hidden="true">${bars}</svg><input type="range" id="mapRange" min="0" max="${LAST_STEP}" value="${LAST_STEP}" aria-label="回放到哪一步"></div>
            <span class="hint map-title" id="mapTitle"${tipAttr("回放的刻度：远处按年，近两年按月，最近 45 天按天")}></span></div>
        </section>
        ${progress()}</div>
        <aside class="gm-card map-rail" aria-label="选中的内容">
          <section id="mapPick" aria-label="选中的内容"></section>
          <div id="mapIntro">
            <h2 class="gm-ct">怎么读</h2>
            <ul class="gm-key">
              <li><span class="k"><i class="d1"></i><i class="d2"></i><i class="d3"></i></span><span>一个色团是一个技术方向，里面每个点是它时间线上的一条，点越大投入越深</span></li>
              <li><span class="k"><i class="ln"></i></span><span>灰线是 agent 在方向页里写的上位、相关链接</span></li>
              <li><span class="k"><i class="pri sig"></i></span><span>橙点是 agent 自己标的正式信号和高优先观察，其余观察选中方向后才出现</span></li>
            </ul>
            <h2 class="gm-ct gm-wh">图上的观察与信号<span class="pill num">${anchorRows.length}</span></h2>
            <p class="gm-cs">${nHigh ? `${nHigh} 条是 agent 标的高优先或正式信号，排在前面。` : ""}点一条，地图转到它所在的方向。</p>
            <ul class="rail-sigs">${watch || `<li class="note">还没有观察项</li>`}</ul>
            <details class="sec-d gm-how"><summary>这张图怎么画的</summary><p class="note">每个色团是研究 agent 的一个技术方向页，研究者不是节点。位置由 agent 写的链接、同一批研究者、共同证据、名称和定义的用词决定，再加同一主题分组的轻微吸引，用 SMACOF（把相近的东西摆近的算法）排一次，回放时不动。主题分组是 Atlas 定的。</p></details>
          </div>
        </aside></div></div>`;
  }
  // ---------- 图谱: progress lanes under the map. One row per direction, one dot per timeline entry.
  // Three time segments so the busy last 90 days get room: before 2024 / 2024 up to 90 days ago / the last 90 days.
  const PT = (d) => +new Date(d.length === 4 ? d + "-07-01" : d.length === 7 ? d + "-15" : d.slice(0, 10));
  const P_END = PT(LASTD), P_MID = P_END - 90 * DAY, P_START = PT("2024-01-01"), P_OLD = PT("2018-01-01");
  const PX = (d) => {
    const t = PT(d);
    if (t < P_START) return 6 * Math.max(0, t - P_OLD) / (P_START - P_OLD);
    if (t < P_MID) return 8 + 50 * (t - P_START) / (P_MID - P_START);
    return 60 + 40 * Math.min(1, (t - P_MID) / (P_END - P_MID));
  };
  // the dots sit where their date falls, so several can land within a few pixels: the track takes the
  // pointer and the dot nearest the pointer is the one picked, instead of whichever one happens to be on top
  const aimGroup = (lane, x) => {
    const ds = [...lane.querySelectorAll(".pd")].map((d) => { const r = d.getBoundingClientRect(); return { d, c: r.left + r.width / 2 }; });
    if (!ds.length) return null;
    let best = ds[0];
    ds.forEach((o) => { if (Math.abs(o.c - x) < Math.abs(best.c - x)) best = o; });
    if (Math.abs(best.c - x) > 24) return null;
    return ds.filter((o) => Math.abs(o.c - best.c) <= 4).map((o) => o.d);  // the ones drawn on top of each other
  };
  // where several land on the same spot, each click moves on to the next one, so none of them is out of reach
  const aimDot = (lane, x) => {
    const g = aimGroup(lane, x);
    if (!g) return null;
    if (g.length === 1) return g[0];
    return g[(g.findIndex((d) => d.classList.contains("on")) + 1) % g.length];
  };
  const aimTip = (lane, x, d) => {
    const g = aimGroup(lane, x);
    return d.dataset.tip + (g && g.length > 1 ? `（这个位置重叠 ${g.length} 条，再点一次看下一条）` : "");
  };
  const clearAim = () => document.querySelectorAll(".pd.aim").forEach((d) => d.classList.remove("aim"));
  function progress() {
    const recent = (o) => o.timeline.filter((t) => t.date && PT(t.date) >= P_MID).length;
    const rows = [...O].sort((a, b) => recent(b) - recent(a) || b.last.localeCompare(a.last));
    const ticks = [["2024", "2024-01-01"], ["2025", "2025-01-01"], ["2026", "2026-01-01"]].filter(([, d]) => PT(d) < P_MID)
      .concat([0, 1, 2, 3].map((k) => { const t = new Date(P_MID + k * 30 * DAY); return [`${t.getMonth() + 1} 月`, t.toISOString().slice(0, 10)]; }));
    const dot = (o, t, ti) => {
      const di = DEPTHS.indexOf(t.depth), r = 7 + Math.max(0, di) * 1.5;
      return `<button type="button" class="pd${t.title_only ? " hollow" : ""}" data-act="mdot" tabindex="-1" data-oi="${o.i}" data-ti="${ti}" data-s="${stepOfDate(t.date)}" aria-label="${esc(t.date)} ${esc(cut(plain(t.who), 40))}${t.depth ? "，" + esc(t.depth) : "，深度没写"}${t.title_only ? "，只有题名" : ""}" style="left:${PX(t.date).toFixed(2)}%;width:${r}px;height:${r}px"${tipAttr(`${t.date} · ${plain(t.who)}${t.depth ? " · " + t.depth : ""}：${plain(t.text).slice(0, 90)}`)}></button>`;
    };
    const row = (o) => `<li data-oi="${o.i}"${hot(o.state, o.outside) ? ' class="hot"' : ""}><button type="button" class="pl" data-act="mrow" data-oi="${o.i}">${famDot(o.fam)}<span>${esc(short(o))}</span></button>
      <div class="pt" style="--c:${o.fam >= 0 ? `var(--f${o.fam})` : "var(--fam-none)"}">${hot(o.state, o.outside) ? `<span class="pw" style="left:60%"${tipAttr("前瞻窗口：agent 判断研究圈已经在动，外部还很少讲")}></span>` : ""}${o.timeline.map((t, ti) => (t.date ? dot(o, t, ti) : "")).join("")}</div>
      <span class="pn num">${recent(o) || ""}</span></li>`;
    const nHot = O.filter((o) => hot(o.state, o.outside)).length;
    return `<section class="gm-card prog" aria-labelledby="progH" data-block="map.progress">
      <div class="prog-head gm-ch"><h2 class="gm-ct" id="progH">时间进展</h2><p class="gm-cs">每行一个方向，按近 90 天的条数排${nHot ? ` · <span class="gm-pwk"></span>浅蓝底是前瞻窗口（${nHot} 个方向）` : ""}</p></div>
      <div class="prog-scroll">
      <div class="prog-axis"><span></span><div class="pt">${ticks.map(([l, d], i) => `<span class="tk${/^\d{4}$/.test(l) ? " yr" : ""}${l === "2024" ? " old" : ""}${i === ticks.length - 1 ? " end" : i === ticks.length - 2 ? " pen" : ""}" style="left:${PX(d).toFixed(2)}%">${l}</span>`).join("")}<span class="tk old" style="left:0">更早</span><i class="pnow" id="progNow"></i></div><span class="pn">近 90 天</span></div>
      <ul class="prog-rows">${rows.map(row).join("")}</ul></div>
      <p class="sr">点一行，地图会转到这个方向；点那一行上离鼠标最近的点，右边显示这一条写了什么。竖线跟着上面的回放走。</p></section>`;
  }
  function stopPlay() {
    if (playTimer) { clearInterval(playTimer); playTimer = 0; }
    if (mapApi) mapApi.st.playing = 0;
    const ic = $("#playIcon"); if (ic) ic.innerHTML = PLAY_ICON;
  }
  function play(from) {
    stopPlay();
    if (!mapApi) return;
    mapApi.st.playing = 1;
    setMapStep(from);
    const ic = $("#playIcon"); if (ic) ic.innerHTML = PAUSE_ICON;
    playTimer = setInterval(() => { if (!mapApi || mapApi.st.step >= LAST_STEP) { stopPlay(); return; } setMapStep(mapApi.st.step + 1); }, 320);
  }
  function setMapStep(i) {
    if (!mapApi) return;
    mapApi.setStep(i);
    const s = STEPS[mapApi.st.step], rg = $("#mapRange");
    if (rg && +rg.value !== mapApi.st.step) rg.value = mapApi.st.step;
    if (rg) rg.setAttribute("aria-valuetext", s.label);
    const lab = $("#mapDay"); if (lab) lab.textContent = s.label;
    const now = $("#progNow"); if (now) now.style.left = PX(s.at).toFixed(2) + "%";
    document.querySelectorAll(".pd").forEach((d) => d.classList.toggle("later", +d.dataset.s > mapApi.st.step));
    updateMapChrome();
  }
  let progSel = null;  // the lanes follow the map's selection: the selected direction's row is marked and brought into view
  function updateMapChrome() {
    if (!mapApi) return;
    const st = mapApi.st, n = PTS.filter((p) => p.s <= st.step).length;
    const pk = st.pick !== null && PTS[st.pick] ? PTS[st.pick] : null;
    document.querySelectorAll(".prog-rows li").forEach((li) => li.classList.toggle("on", +li.dataset.oi === st.sel));
    document.querySelectorAll(".pd.on").forEach((d) => d.classList.remove("on"));
    if (pk) { const d = document.querySelector(`.pd[data-oi="${pk.oi}"][data-ti="${pk.ti}"]`); if (d) d.classList.add("on"); }
    if (st.sel !== progSel) {
      progSel = st.sel;
      const li = st.sel !== null ? document.querySelector(`.prog-rows li[data-oi="${st.sel}"]`) : null, box = $(".prog-scroll");
      if (li && box && box.scrollHeight > box.clientHeight + 1) { const a = li.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.top < b.top + 44 || a.bottom > b.bottom) box.scrollTop += a.top - b.top - 64; }
    }
    let t = `<b class="num">${O.length}</b> 个方向 · <b class="num">${fmt(n)}</b> 条`;
    if (st.sel !== null) t = `已选 <b>${esc(short(O[st.sel]))}</b> · 时间线 <span class="num">${PTS.filter((p) => p.oi === st.sel && p.s <= st.step).length}</span> 条`;
    $("#mapTitle").innerHTML = t;
    document.querySelectorAll('[data-act="mfam"]').forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.fi === st.fam)));
    document.querySelectorAll('[data-act="manchor"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.key === st.anchor)));
    document.querySelectorAll('[data-act="mcolor"]').forEach((b) => { const on = b.dataset.c === st.color; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
    const lg = $("#legGroup"), ls = $("#legStance"), ln = $("#legNote");
    if (lg) { lg.hidden = st.color !== "group"; ls.hidden = st.color !== "stance"; ln.textContent = st.color === "group" ? "按主题分组上色。点一个分组只看它。" : "按立场上色：立场是 agent 在每一条上写的词，没写的是浅灰。"; }
  }
  function pickCard(h, quiet) {
    const box = $("#mapPick"); if (!box) return;
    const intro = $("#mapIntro");
    if (!h) { box.innerHTML = ""; if (intro) intro.hidden = false; return; }
    if (intro) intro.hidden = true;
    let body = "";
    const kick = (html) => `<p class="gm-pk">${html}</p>`;
    if (h.p) {
      const e = h.p.e, o = O[h.p.oi];
      body = `${kick(`${famDot(o.fam)}<a href="${hO(o)}">${esc(short(o))}</a><span class="num">${esc(e.date || "日期不明")}</span>`)}<h2 class="pick-t">${esc(cut(e.who, 60))}</h2>
        <div class="gm-tags">${ladder(e.depth, e.depth_raw)}${stanceChip(e.stances, e.stance_raw)}${e.title_only ? `<span class="tag quiet">只有题名</span>` : ""}</div>
        <p class="x">${itx(e.text)}</p>${e.links.length ? `<p class="links">${e.links.map((l) => linkHtml(l.text, l.url, "objects")).join(" ")}</p>` : ""}
        <div class="gm-acts"><a class="btn ink" href="${hO(o)}">打开方向页</a></div>`;
    } else if (h.an) {
      const w = h.an.kind === "watch" ? WL[+h.an.key] : null, s = h.an.kind === "signal" ? SG.find((x) => x.id === h.an.key) : null;
      const c = w && rdOf(w), o = O[h.an.oi];
      body = w ? `${kick(`<span class="pri-p ${w.pri}">${esc(priOf(w))}</span><span>观察 <span class="num">${esc(w.num)}</span></span>`)}<h2 class="pick-t">${esc(wTitle(w))}</h2>
          ${o ? `<div class="gm-tags">${objLink(o)}</div>` : ""}
          ${c ? `<p class="x">${esc(str(c.summary))}</p>${str(c.why) ? `<h3 class="rd-h">为什么值得关注</h3><p class="x">${esc(c.why)}</p>` : ""}` : w.fields["当前"] ? md(w.fields["当前"], "") : ""}
          <div class="gm-acts"><a class="btn ink" href="${hW(w)}">读全文</a>${citeBtn("signal", w.num, wTitle(w), hW(w))}</div>`
        : `${kick(`<span class="pri-p high">正式信号</span><span>agent 正式发出</span>${s.date ? `<span class="num">${esc(s.date)}</span>` : ""}`)}<h2 class="pick-t">${esc(s.title)}</h2>${o ? `<div class="gm-tags">${objLink(o)}</div>` : ""}
          <div class="gm-acts"><a class="btn ink" href="${hashFor("watch", s.id)}">读全文</a>${citeBtn("formal", s.id, s.title, hashFor("watch", s.id))}</div>`;
    } else {
      const o = O[h.h.oi];
      const ws = o.watch.map((k) => WL[k]).filter((w) => w.active);
      const recent = o.timeline.filter((t) => t.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
      const stage = (word, names, text) => `<dd><b>${stageWord(word, "", names)}</b>${text ? `<span class="q">${inline(text, "objects")}</span>` : ""}</dd>`;
      body = `${kick(`${famDot(o.fam)}<span>技术方向</span>${o.fam >= 0 && FAMS[o.fam] ? `<span>${esc(FAMS[o.fam].label)}</span>` : ""}<span>时间线 <span class="num">${o.timeline.length}</span> 条</span>`)}<h2 class="pick-t">${esc(short(o))}</h2>${short(o) !== o.title ? `<p class="gm-sub">${esc(o.title)}</p>` : ""}
        ${oLine(o) ? `<p class="x">${inline(oLine(o), "objects")}</p>` : ""}
        ${o.state || o.outside ? `<dl class="gm-st"><div><dt>研究圈</dt>${stage(o.state, IN_NAME, o.state_text)}</div><div><dt>外部</dt>${stage(o.outside, OUT_NAME, o.outside_text)}</div></dl>` : ""}
        ${ws.length ? `<h3 class="rd-h">在观察的</h3><ul class="gm-ws">${ws.map((w) => `<li><a href="${hW(w)}"><span class="pri-p ${w.pri}">${esc(priOf(w))}</span><span>${esc(wTitle(w))}</span></a></li>`).join("")}</ul>` : ""}
        ${recent.length ? `<h3 class="rd-h">最近几条</h3><ol class="gm-rc">${recent.map((t) => `<li><span class="d num">${esc(t.date)}</span><span class="w">${esc(cut(t.who, 40))}</span><span class="t">${esc(cut(noIt(t.text), 90))}</span></li>`).join("")}</ol>` : ""}
        <div class="gm-acts"><a class="btn ink" href="${hO(o)}">打开方向页</a>${citeBtn("direction", o.id, short(o), hO(o))}</div>`;
    }
    box.innerHTML = `<div class="pick"><button type="button" class="icon-btn close" data-act="mclose" aria-label="关闭，回到怎么读">${ICON.x}</button>${body}</div>`;
    const rail = $(".map-rail");
    if (rail) rail.scrollTop = 0;
    if (!quiet && view.clientWidth <= 859) {  // one column: bring the card up, keep a strip of the map above it
      const top = box.getBoundingClientRect().top - view.getBoundingClientRect().top + view.scrollTop;
      view.scrollTo({ top: Math.max(0, top - 140), behavior: "smooth" });
    }
  }
  function mountMap() {
    const stage = $("#mapStage"); if (!stage) return;
    const oi = S.o && OI[S.o] !== undefined ? OI[S.o] : null;
    mapApi = MapView(stage, {
      mode: "full", object: oi, person: S.p && PI[S.p] !== undefined ? S.p : null,
      onClick: (h) => {
        const st = mapApi.st;
        if (!h) { st.pick = null; st.anchor = null; if (st.sel !== null) { st.sel = null; mapApi.home(); } pickCard(null); mapApi.draw(); updateMapChrome(); return; }
        if (h.an) { st.anchor = st.anchor === h.an.kind + h.an.key ? null : h.an.kind + h.an.key; st.pick = null; pickCard(st.anchor ? h : null); }
        else if (h.p) { st.pick = h.p.k; st.anchor = null; pickCard(h); }
        else { st.sel = st.sel === h.h.oi ? null : h.h.oi; st.pick = null; st.anchor = null; pickCard(st.sel !== null ? h : null); mapApi.home(); }
        mapApi.draw(); updateMapChrome();
      },
    });
    if (S.p && PI[S.p] !== undefined) $("#mapPerson").value = S.p;
    if (oi !== null) pickCard({ h: { oi } }, true);
    progSel = null;  // a fresh page: bring the selected direction's lane into view again
    setMapStep(LAST_STEP);
  }
  const minis = [];
  function mountMinis() {
    while (minis.length) minis.pop().destroy();
    document.querySelectorAll(".mini-map").forEach((el) => {
      const oi = el.dataset.o !== undefined ? +el.dataset.o : null, pid = el.dataset.p || null;
      minis.push(MapView(el, { mode: "mini", object: oi, person: pid,
        onClick: (h) => { if (!h) return; if (h.an) location.hash = h.an.kind === "watch" ? hW(WL[+h.an.key]) : hashFor("watch", h.an.key); else location.hash = hO(O[h.p ? h.p.oi : h.h.oi]); } }));
    });
  }

  // ---------- render ----------
  const LIB_TOTAL = LIB ? LIB.totals.researchers + LIB.totals.field + LIB.totals.outside : 0;
  // what the browser tab, the history list and the host's frame list say: the thing being read, then the page it
  // is on. A title that never changed made every entry in the back list look the same.
  const VNAME = { overview: "概览", watch: "观察与信号", objects: "技术方向", people: "资料库", map: "图谱", log: "运行", help: "说明" };
  function pageTitle() {
    const full = "Atlas · AI 研究者注意力图谱";
    let item = "";
    try {
      if (S.v === "objects" && S.id) { const o = O.find((x) => x.id === S.id); if (o) item = short(o); }
      else if (S.v === "people" && S.id) { const p = P.find((x) => x.id === S.id); if (p) item = p.name; }
      else if (S.v === "watch") {
        const s = S.id && SG.find((x) => x.id === S.id);
        if (s) item = s.title;
        else { const w = ACTIVE.find((x) => x.num === S.q.get("n")); if (w) item = wTitle(w); }
      }
    } catch (e) { /* a title is never worth an error */ }
    if (item) return cut(plain(item), 60) + " · " + (VNAME[S.v] || "") + " · Atlas";
    return S.v === "overview" ? full : (VNAME[S.v] || "") + " · " + full;
  }
  function renderChrome() {
    // the link's own address says which page it is, so there is no second set of names to keep in step
    const here = "#" + (S.v === "objects" ? PLAIN.people || "library" : PLAIN[S.v] || S.v);  // 技术方向收在资料库下面
    document.querySelectorAll(".nav a").forEach((a) => { if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.title = pageTitle();
    const set = (id, t) => { const el = $(id); if (el) el.textContent = t; };
    set("#nSignals", fmt(SG.length + ACTIVE.length)); set("#nTopics", fmt(O.length)); set("#nLibrary", HUB.on ? fmt(HUB.meta.n_items) : LIB_TOTAL ? fmt(LIB_TOTAL) : ""); set("#nRuns", RUNS.length ? fmt(RUNS.length) : "");
    set("#asOf", "截至 " + AS_OF);
  }
  // what the reader is looking at, apart from its filters: the page stays where it is while only filters change
  const placeKey = () => [S.v, S.id || "", S.v === "watch" ? S.q.get("n") || S.q.get("w") || "" : "", S.v === "people" ? S.q.get("view") || "" : ""].join("|");
  let lastV = null, lastPlace = null;
  function render(soft) {
    renderChrome();
    stopPlay();
    if (mapApi) { mapApi.destroy(); mapApi = null; }
    const place = placeKey(), stay = soft || place === lastPlace;
    const keep = stay ? view.scrollTop : 0;
    const act = document.activeElement, fk = stay && act && view.contains(act) ? act.dataset.fk || (act.id ? "#" + act.id : "") : "";
    const oldList = view.querySelector(".desk-list"), listTop = oldList && lastV === S.v ? oldList.scrollTop : 0;
    try {
      view.innerHTML = S.v === "overview" ? vOverview() : S.v === "objects" ? vObjects() : S.v === "watch" ? vWatch() : S.v === "people" ? vPeople() : S.v === "log" ? vLog() : S.v === "help" ? vHelp() : vMap();
    } catch (e) {  // 一页画不出来时，至少让读者看见出了事，还能换一页
      view.innerHTML = `<div class="empty"><b>这一页打不开</b>这一版数据里有这一页读不了的地方。换一页看，或者刷新页面再试一次。<p class="acts"><button type="button" class="btn" data-act="reload">刷新页面</button></p></div>`;
      console.error(e);
    }
    view.classList.toggle("full", S.v === "map" || S.v === "log" || (S.v === "watch" && !sigPage()));
    view.scrollTop = keep;
    const list = view.querySelector(".desk-list");
    if (list) {  // a desk keeps its list where it was, and shows the open row
      list.scrollTop = listTop;
      const cur = list.querySelector('.row[aria-current="true"]');
      const head = list.querySelector(".desk-head"), off = (head ? head.offsetHeight : 0) + 12;
      if (cur) { const a = cur.getBoundingClientRect(), b = list.getBoundingClientRect(); if (a.top < b.top + off || a.bottom > b.bottom) list.scrollTop += a.top - b.top - off; }
    }
    if (fk) {  // a filter that was picked with the keyboard keeps the focus after the page is drawn again
      const el = fk[0] === "#" ? view.querySelector(fk) : [...view.querySelectorAll("[data-fk]")].find((x) => x.dataset.fk === fk);
      if (el) el.focus({ preventScroll: true });
    }
    lastV = S.v; lastPlace = place;
    if (S.v === "map") mountMap();
    mountMinis();
    hideTip();
  }

  // ---------- 问 agent: inside claude.ai the page can open Claude's own comment composer on an item ----------
  let COMMENTS = null;
  try { if (window.claude && typeof window.claude.use === "function") window.claude.use("comments").then((c) => { COMMENTS = c && typeof c.openComposer === "function" ? c : null; }, () => {}); } catch (e) { /* not in Claude: the button copies a reference */ }

  // ---------- a note from the host: what the agent just did to the page, and a way back ----------
  let toastTimer = 0;
  function toast(text, backTo) {
    const el = $("#toast");
    if (!el || !text) return;
    el.textContent = "";
    const s = document.createElement("span"); s.textContent = String(text).slice(0, 200); el.appendChild(s);
    if (typeof backTo === "string") {
      const b = document.createElement("button"); b.type = "button"; b.textContent = "回到之前";
      b.addEventListener("click", () => { el.textContent = ""; location.hash = backTo || "#overview"; });
      el.appendChild(b);
    }
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.textContent = ""; }, 8000);
  }

  // ---------- events ----------
  const tell = () => { if (window.parent !== window) window.parent.postMessage({ type: "atlas.view", state: window.Atlas.state() }, "*"); };
  window.addEventListener("hashchange", () => { readHash(); render(); asSync(); tell(); });
  const KIND_WORD = { signal: "观察", formal: "信号", direction: "技术方向" };
  // the question box on the overview: in DSH the words go to the conversation input, elsewhere they search the library
  const ASK_HOME = ["今天这次运行有什么值得看的？", "高优先的观察里哪几条还缺独立验证？", "最近两周谁在讲 KV cache？"];
  const askHome = (f) => {
    const q = (f.elements.q.value || "").trim(); if (!q) return;
    if (DSH_AGENT) { window.parent.postMessage({ type: "atlas.ask", text: q, hash: location.hash }, location.origin); f.elements.q.value = ""; f.elements.q.placeholder = "已发到左边的对话，回答在那里"; }
    else location.hash = "#v=library&q=" + encodeURIComponent(q);
  };
  document.addEventListener("submit", (e) => { const f = e.target.closest('[data-form="ask-home"]'); if (f) { e.preventDefault(); askHome(f); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.target.id === "askQ") { e.preventDefault(); askHome(e.target.form); } });
  document.addEventListener("click", (e) => {
    const lane = e.target.closest(".prog-rows .pt");
    if (lane && !e.target.closest("[data-act]")) { const d = aimDot(lane, e.clientX); if (d) d.click(); return; }
    const b = e.target.closest("[data-act]");
    if (b) {
      const act = b.dataset.act, st = mapApi && mapApi.st;
      if (act === "cite") {
        const ref = { kind: b.dataset.kind, id: b.dataset.id, title: b.dataset.title, run: G.label, hash: b.dataset.hash };
        const text = `[Atlas ${G.label} · ${KIND_WORD[ref.kind] || ref.kind} ${ref.id}] ${ref.title}`;
        const label = b.querySelector("span") || b;
        const say = (t) => { label.textContent = t; setTimeout(() => { label.textContent = "问 agent"; }, 2200); };
        const copy = () => {  // no composer here: hand the host harness, and the clipboard, a reference the agent can resolve
          if (window.parent !== window) window.parent.postMessage({ type: "atlas.cite", ref, text }, "*");
          const done = () => say("已复制引用，贴给 agent");
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
        };
        // in Claude: the shell's own composer, anchored on the item's handle ("信号 13") so the agent knows which item is meant
        const bar = b.closest(".item-bar");
        if (COMMENTS) COMMENTS.openComposer({ element: (bar && bar.querySelector(".handle")) || b }).then((r) => { if (!r || !r.opened) copy(); }, () => { COMMENTS = null; copy(); });
        else copy();
      }
      else if (act === "mine") { toggleMine(b.dataset.k, b.dataset.id); render(true); }
      else if (act === "verdict") { const cur = (VERD[b.dataset.id] || {}).v; if (cur === b.dataset.v) delete VERD[b.dataset.id]; else VERD[b.dataset.id] = { v: b.dataset.v, at: new Date().toISOString() }; store("atlas-verdicts-v2", VERD); render(true); }
      else if (act === "writer") { WRITER = b.dataset.w; store("atlas-writer", WRITER); render(true); }
      else if (act === "hub-more") hubMore(b);
      else if (act === "hub-open" || act === "hub-close") hubOpenRow(b.closest("li"), act === "hub-open");
      else if (act === "hub-off") { HUB.on = false; HUB.off = true; asOff(); renderChrome(); render(true); }
      else if (act === "hub-again") { HUB.off = false; HUB.gone = false; HUB.wait = true; renderChrome(); render(true); hubStart(); }
      else if (act === "reload") location.reload();
      else if (act === "cited-more") { citedShown += 200; render(true); }
      else if (act === "hub-retry") { hubAsk = null; render(true); }
      else if (act === "hub-who") { hubWho.delete(b.dataset.id); render(true); }
      else if (act === "assist") asOpen(!AS.open);
      else if (act === "as-attach") asAttach(b.dataset.fk.slice(4));
      else if (act === "ask-dsh") askDsh(b);
      else if (act === "ask-home") { const f = b.closest("form"); f.elements.q.value = b.textContent; askHome(f); }
      else if (act === "facets") { facetsOpen = !facetsOpen; b.setAttribute("aria-expanded", String(facetsOpen)); const lib = b.closest(".lib"); if (lib) lib.classList.toggle("f-open", facetsOpen); }
      else if (act === "mclose" && st) { st.sel = null; st.pick = null; st.anchor = null; pickCard(null); mapApi.home(); mapApi.draw(); updateMapChrome(); }
      else if (act === "mrow" && st) { const oi = +b.dataset.oi; st.sel = st.sel === oi ? null : oi; st.pick = null; st.anchor = null; pickCard(st.sel !== null ? { h: { oi } } : null, true); mapApi.home(); mapApi.draw(); updateMapChrome(); }
      else if (act === "mdot" && st) {
        const pt = PTS.find((x) => x.oi === +b.dataset.oi && x.ti === +b.dataset.ti);
        if (pt) { stopPlay(); if (pt.s > st.step) setMapStep(pt.s); st.sel = pt.oi; st.pick = pt.k; st.anchor = null; pickCard({ p: pt }); mapApi.home(); mapApi.draw(); updateMapChrome(); }
      }
      else if (act === "mplay" && st) { if (playTimer) stopPlay(); else play(st.step >= LAST_STEP ? 0 : st.step); }
      else if (act === "mcolor" && st) { st.color = b.dataset.c; mapApi.draw(); updateMapChrome(); }
      else if (act === "mfam" && st) { const fi = +b.dataset.fi; st.fam = st.fam === fi ? null : fi; mapApi.draw(); updateMapChrome(); }
      else if (act === "manchor" && st) {
        const an = mapApi.anchors.find((a) => a.kind + a.key === b.dataset.key);
        st.anchor = st.anchor === b.dataset.key ? null : b.dataset.key; st.pick = null;
        if (an && st.anchor) { st.sel = an.oi; mapApi.home(); setMapStep(LAST_STEP); }
        pickCard(st.anchor && an ? { an } : null); mapApi.draw(); updateMapChrome();
      }
      else if (act === "zin" && st) mapApi.zoom(1.35);
      else if (act === "zout" && st) mapApi.zoom(1 / 1.35);
      else if (act === "zfit" && st) { st.sel = null; st.fam = null; st.anchor = null; st.pick = null; pickCard(null); mapApi.home(); mapApi.draw(); updateMapChrome(); }
      return;
    }
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.hash = tr.dataset.href;
  });
  // typing in the library's search box redraws the counts and the rows under it, and leaves the box alone
  let libTimer = 0;
  function libSearch(text) {
    history.replaceState(null, "", libHref({ q: text.trim(), n: "" }));
    readHash();
    const p = libParts(libState()), put = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
    put("#libFacets", p.facets); put("#libN", p.n); put("#libList", p.list);
    tell();
  }
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "mapRange") { stopPlay(); setMapStep(+t.value); }
    else if (t.id === "q") renderResults();
    else if (t.id === "libq") { clearTimeout(libTimer); libTimer = setTimeout(() => (HUB.on ? hubSearch(t.value) : libSearch(t.value)), HUB.on ? 300 : 140); }
    else if (t.dataset.rows) {  // the box above a long table: keep the rows that have every typed word
      const want = t.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const rows = [...document.querySelectorAll(`#${t.dataset.rows} tbody tr`)];
      rows.forEach((tr) => { const s = tr.textContent.toLowerCase(); tr.hidden = !want.every((w) => s.includes(w)); });
      const tb = document.getElementById(t.dataset.rows);
      if (tb) sayNone(tb.closest(".scroll-x") || tb, rows.length > 0 && rows.every((tr) => tr.hidden), "没有匹配的");
    }
    else if (t.dataset.find) {  // the box inside a long group of filters: keep the values whose name has the typed text
      const want = t.value.trim().toLowerCase();
      const box = t.closest(".fct"), lis = [...box.querySelectorAll("li")];
      lis.forEach((li) => { li.hidden = !!want && !li.textContent.toLowerCase().includes(want); });
      const ul = box.querySelector("ul");
      if (ul) sayNone(ul, lis.length > 0 && lis.every((li) => li.hidden), "没有匹配的名字");
    }
  });
  // 找不到任何一条的时候说一句，不然读者只看见一片空白
  function sayNone(after, none, text) {
    let p = after.nextElementSibling;
    if (!p || !p.classList.contains("find-none")) { p = document.createElement("p"); p.className = "note find-none"; after.insertAdjacentElement("afterend", p); }
    p.textContent = text;
    p.hidden = !none;
  }
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "mapPerson" && mapApi) { mapApi.st.person = t.value || null; mapApi.st.sel = null; mapApi.home(); mapApi.draw(); updateMapChrome(); }
    else if (t.id === "libSort") { if (HUB.on) hubApply({ sort: t.value === "new" ? "" : t.value }); else location.hash = libHref({ sort: t.value === "new" ? "" : t.value, n: "" }); }
    else if (t.dataset.date) hubDate(t);
  });
  // a folded group of filters stays the way the reader left it when the column is drawn again
  view.addEventListener("toggle", (e) => { const d = e.target; if (d.dataset && d.dataset.facet) hubOpen[d.open ? "add" : "delete"](d.dataset.facet); }, true);
  view.addEventListener("pointermove", (e) => {
    const lane = e.target.closest(".prog-rows .pt");
    if (lane) {
      const d = aimDot(lane, e.clientX);
      clearAim();
      if (d) { d.classList.add("aim"); showTip(esc(aimTip(lane, e.clientX, d)), e.clientX, e.clientY); return; }
    } else clearAim();
    const el = e.target.closest("[data-tip]");
    if (el) { showTip(esc(el.dataset.tip), e.clientX, e.clientY); return; }
    if (!e.target.closest("canvas")) hideTip();
  });
  view.addEventListener("pointerleave", () => { clearAim(); hideTip(); });
  view.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); if (el) { const r = el.getBoundingClientRect(); showTip(esc(el.dataset.tip), r.left, r.bottom); } });
  view.addEventListener("focusout", hideTip);
  $("#themeBtn").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("atlas-theme", t); } catch (e) { /* ignore */ }
    if (mapApi) mapApi.recolor();
    minis.forEach((m) => m.recolor());
  });

  // ---------- host harness API ----------
  // What a host (a harness panel, or an agent driving the page) can do: open any plain address, set the filters of a view,
  // ask where the reader is and what is filtered, list the signals, list the blocks it may restyle, and leave a note
  // on the page. Addresses are the plain names of the routing table; filters take their full names (layer, role, rank,
  // kind, source, run, length, cited, priority) with one value, or several joined by commas or given as a list.
  // With the whole store at hand (the page served by the researcher hub on this machine) the library also takes person,
  // about, channel, agent (read, unread, cited), group, region, status, since and until (YYYY-MM-DD) and q.
  const FILTER_KEYS = uniq([...FACETS.map((f) => f.k), ...HFACETS.map((f) => f.k), "about", "pr"]);
  window.Atlas = {
    run: G.label,
    open: (a, id, extra) => {
      if (VIEWS.includes(a)) location.hash = hashFor(a, id, extra || {});
      else if (typeof a === "string" && parseHash(a).get("v")) location.hash = "#" + a.replace(/^#/, "");
    },
    filter: (v, filters) => {
      const vv = VIEW_OF[v] || v;
      if (!VIEWS.includes(vv)) return false;
      const out = {};
      Object.entries(filters || {}).forEach(([k, val]) => { const s = Array.isArray(val) ? val.join(",") : String(val ?? ""); if (s) out[LONG[k] || k] = s; });
      location.hash = hashFor(vv, null, out);
      return true;
    },
    state: () => {
      const w = S.v === "watch" ? ACTIVE.find((x) => x.num === S.q.get("n")) || (S.q.get("w") && WL[+S.q.get("w")] && WL[+S.q.get("w")].active ? WL[+S.q.get("w")] : null) : null;
      const id = w ? w.num : S.v === "watch" ? (SG.find((x) => x.id === S.id) || {}).id : S.v === "objects" ? (OI[S.id] !== undefined ? S.id : null) : S.v === "people" ? (PI[S.id] !== undefined ? S.id : null) : null;
      const filters = {};
      S.q.forEach((val, k) => { if (val && !["v", "id", "n", "w", "more", "o", "p"].includes(k)) filters[SHORT[k] || k] = FILTER_KEYS.includes(k) ? val.split(",") : val; });
      return { view: PLAIN[S.v], item: id ? ITEM[S.v] + id : null, run: G.label, filters, library: HUB.on ? "full" : "read" };
    },
    signals: () => [...SG.map((x) => ({ address: "signal-" + x.id, title: x.title, level: "formal" })),
      ...ACTIVE.map((w) => ({ address: "signal-" + w.num, title: wTitle(w), level: w.pri, inside: w.st.in, outside: w.st.out, window: hot(w.st.in, w.st.out) }))],
    blocks: () => uniq([...document.querySelectorAll("[data-block]")].map((el) => el.dataset.block)),
    toast: (text, backTo) => toast(text, backTo),
  };
  window.addEventListener("message", (e) => {
    if (e.origin !== location.origin) return;  // only a host on this page's own origin may move it
    const d = e.data || {}, before = location.hash;
    if (d.type === "atlas.open") window.Atlas.open(d.v, d.id, d.extra);
    else if (d.type === "atlas.filter") window.Atlas.filter(d.v, d.filters);
    else if (d.type === "atlas.toast") { toast(d.text); return; }
    else return;
    if (d.note) toast(d.note, before);
  });

  // ---------- search: ⌘K or / ----------
  const sw = $("#switcher"), qi = $("#q"), res = $("#results");
  let swSel = 0, swItems = [];
  const searchBtn = $("#searchBtn"), shell = document.querySelector(".shell");
  let swBack = null;
  function openSwitcher() {
    swBack = document.activeElement;
    sw.hidden = false; qi.value = ""; renderResults(); qi.focus();
    searchBtn.setAttribute("aria-expanded", "true");
    if (shell) shell.inert = true;   // nothing behind the layer takes a Tab while it is open
  }
  // picked: the reader chose a result, so the focus goes to what they opened, not back to the search button
  function closeSwitcher(picked) {
    sw.hidden = true;
    searchBtn.setAttribute("aria-expanded", "false");
    if (shell) shell.inert = false;
    const back = picked ? $("#view") : swBack;
    if (back && back.isConnected) back.focus();
    swBack = null;
  }
  const swAim = () => {
    const opts = res.querySelectorAll("[role=option]");
    opts.forEach((a, i) => a.setAttribute("aria-selected", String(i === swSel)));
    const on = opts[swSel];
    if (on) { qi.setAttribute("aria-activedescendant", on.id); on.scrollIntoView({ block: "nearest" }); }
    else qi.removeAttribute("aria-activedescendant");
  };
  const ALL = [
    ...O.map((o) => ({ label: short(o), kind: "技术方向" + (o.state ? " · " + (IN_NAME[o.state] || o.state) : ""), h: hO(o), k: (short(o) + " " + o.title + " " + o.id + " " + (o.index ? o.index.line : "")).toLowerCase() })),
    ...P.map((p) => ({ label: p.name, kind: "研究者 · " + p.roles.join(" / "), h: hP(p), k: (p.name + " " + p.handle + " " + p.id + " " + (p.aka || []).join(" ")).toLowerCase() })),
    ...ACTIVE.map((w) => ({ label: wTitle(w), kind: "观察 · " + priOf(w), h: hW(w), k: (wTitle(w) + " " + w.title + " " + wSum(w) + " " + w.objects.join(" ")).toLowerCase() })),
    ...SG.map((s) => ({ label: s.title, kind: "信号 · " + (s.date || ""), h: hashFor("watch", s.id), k: (s.title + " " + (s.objects || []).join(" ")).toLowerCase() })),
    ...(LIB ? LIB.sources.filter((x) => x.layer !== "researchers").map((x) => ({ label: cleanSrc(x.name), kind: `来源 · ${LAYER_NAME[x.layer]} · 读入 ${fmt(x.n)} 条`, h: hashFor("people", null, { so: cleanSrc(x.name) }), k: x.name.toLowerCase() })) : []),
  ];
  function renderResults() {
    const q = qi.value.trim().toLowerCase();
    // a name that has the typed text comes before an item that only mentions it
    const inName = (x) => (x.label.toLowerCase().includes(q) ? 0 : 1);
    swItems = (q ? ALL.filter((x) => x.k.includes(q)).sort((a, b) => inName(a) - inName(b)) : ALL.filter((x) => x.kind.startsWith("技术方向"))).slice(0, 12);
    swSel = 0;
    // role="option" on the link itself: a link does not take aria-selected, and an option that is still an <a>
    // keeps its address, so a result can be opened in a new tab the way every other row on the page can
    res.setAttribute("role", swItems.length ? "listbox" : "presentation");
    qi.setAttribute("aria-expanded", String(swItems.length > 0));
    res.innerHTML = swItems.length ? swItems.map((x, i) => `<li role="none"><a id="sw-${i}" role="option" href="${x.h}" aria-selected="${i === swSel}"><span>${esc(x.label)}</span><span class="k">${esc(x.kind)}</span></a></li>`).join("")
      : '<li class="empty">没有匹配的结果</li>';
    swAim();
  }
  $("#searchBtn").addEventListener("click", openSwitcher);
  sw.addEventListener("click", (e) => { if (e.target === sw) closeSwitcher(); else if (e.target.closest("a")) closeSwitcher(true); });
  // one of a set: the arrow keys walk the choices and pick the one they land on. Picking re-renders the page,
  // so the focus is put back on the same place in the new group.
  document.addEventListener("keydown", (e) => {
    const g = e.target.closest ? e.target.closest('[role="radiogroup"]') : null;
    if (!g || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
    const items = [...g.querySelectorAll('[role="radio"]')];
    const i = items.indexOf(e.target);
    if (i < 0) return;
    e.preventDefault();
    const n = (i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
    const next = items[n], act = next.dataset.act;
    next.focus();
    next.click();
    if (act) { const again = document.querySelectorAll('[role="radio"][data-act="' + act + '"]'); if (again[n]) again[n].focus(); }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (sw.hidden) openSwitcher(); else closeSwitcher(); return; }
    if (!sw.hidden) {
      if (e.key === "Escape") closeSwitcher();
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        swSel = Math.max(0, Math.min(swItems.length - 1, swSel + (e.key === "ArrowDown" ? 1 : -1)));
        swAim();
      } else if (e.key === "Enter" && swItems[swSel]) { e.preventDefault(); location.hash = swItems[swSel].h; closeSwitcher(true); }
      return;
    }
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSwitcher(); }
    if (S.v === "map" && mapApi && e.key === " " && !/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(document.activeElement.tagName)) { e.preventDefault(); if (playTimer) stopPlay(); else play(mapApi.st.step >= LAST_STEP ? 0 : mapApi.st.step); }
  });

  readHash();
  render();
  tell();
  hubStart();
})();
