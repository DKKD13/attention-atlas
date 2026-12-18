/* Atlas v0.6: reads the research agent's own graph (people pages, object pages, watchlist, signals, journal).
   Field names and fixed words follow the agent's 「概念和字段」 (v1, tentative); see docs/FIELDS.md.
   Atlas judges nothing itself: every state, depth and stance shown here is a word the agent wrote. */
(() => {
  "use strict";
  const view = document.getElementById("view");
  const G = window.ATLAS_GRAPH, M = window.ATLAS_GMAP;
  if (!G || !M) { view.innerHTML = '<p class="empty"><b>数据没有载入</b>请刷新页面再试一次。</p>'; return; }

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

  // ---------- the agent's fixed words (概念和字段, v1) ----------
  const DEPTHS = ["顺口一提", "给出看法", "亲自测过", "正在做", "发了论文或代码"];
  const STATES = ["刚出现", "扩散中", "已成默认", "退潮"];
  const OUTSIDE = ["未见", "刚开始", "已广泛"];
  const STC = { 支持: "sup", 质疑: "dbt", 否定: "neg", 探索: "neu", 告知: "neu", 跑题: "off" };
  const STANCE_KEYS = [["sup", "支持"], ["neu", "探索 / 告知"], ["dbt", "质疑"], ["neg", "否定"], ["none", "没写立场"]];
  const stCls = (w) => STC[w] || "none";
  // a small pie per level word: how far along it is (退潮 = dashed empty ring, 未见 = empty ring)
  const PIE = { 刚出现: 0.25, 扩散中: 0.5, 已成默认: 1, 退潮: 0, 未见: 0, 刚开始: 0.25, 已广泛: 1 };
  function pie(word) {
    const f = PIE[word], r = 4.2;
    if (f === undefined) return "";
    let fill = "";
    if (f >= 1) fill = `<circle cx="5" cy="5" r="${r}" fill="currentColor"/>`;
    else if (f > 0) { const a = f * 2 * Math.PI - Math.PI / 2; fill = `<path d="M5 5L5 ${5 - r}A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${(5 + r * Math.cos(a)).toFixed(2)} ${(5 + r * Math.sin(a)).toFixed(2)}Z" fill="currentColor"/>`; }
    return `<svg class="pie" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="${r}" fill="none" stroke="currentColor" stroke-width="1.1"${word === "退潮" ? ' stroke-dasharray="1.6 1.4"' : ""}/>${fill}</svg>`;
  }
  const PREFIX = { x: "X 帖子", bsky: "Bluesky 帖子", arxiv: "研究者署名的论文", gh: "研究者的 GitHub 仓库", blog: "研究者个人博客", hf: "HF 每日论文榜（只有题名）", lab: "实验室论文（只有题名）", rel: "开源仓库发版", a: "文章：媒体、通讯、实验室博客或分析师", t: "技术博主的拆解文章", h: "研究者的历史帖子（档案）" };
  const ROLE_TIP = { 做的人: "亲手做技术的人", 拆的人: "亲手把别人的技术拆开看的人", 官方表态: "创始人和高管：只当事件标记，不算研究判断" };
  const GLOSS = {
    圈内状态: "整个研究圈对这个方向到了哪一步：刚出现 / 扩散中 / 已成默认 / 退潮。agent 看完全圈的材料后判。",
    外部世界: "媒体、分析师和市场讲到哪一步：未见 / 刚开始 / 已广泛。只限当前覆盖的来源。",
    深度: "一个人在这件事上花了多少真实精力：顺口一提 / 给出看法 / 亲自测过 / 正在做 / 发了论文或代码。",
    立场: "支持 / 质疑 / 否定 / 探索 / 告知 / 跑题。关注不等于看好。",
    观察清单: "信号按优先级分三档：高（已有一手工作，缺独立验证）、中（方向明确，证据多在同一圈子里）、其他（人员事件和近几天加入的）。agent 正式发出的信号排在最前。",
    信号: "读者现在就该去跟进的变化。agent 要写清六件事：是什么、为什么值得看、证据（至少两条一手，原话已核）、全局位置、把握和怎么会错、接下来盯什么。",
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
        : { in: null, out: null, inq: "", outq: "", read: false, why: w.objects.length ? "方向页里还没写阶段" : "没有对应的技术方向页" };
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
  const RUNS = ((window.ATLAS_RUNS || {}).runs || []).filter((r) => r.done && typeof r.read === "number");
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
  // #overview #signals #signal-13 #topics #topic-jepa #library #person-lucas-beyer #map #runs #help
  const VIEWS = ["overview", "objects", "watch", "people", "map", "log", "help"];
  const PLAIN = { overview: "overview", watch: "signals", objects: "topics", people: "library", map: "map", log: "runs", help: "help" };
  const VIEW_OF = Object.fromEntries(Object.entries(PLAIN).map(([v, n]) => [n, v]));
  const ITEM = { watch: "signal-", objects: "topic-", people: "person-" };
  const plainId = (id) => /^[A-Za-z0-9][A-Za-z0-9-]*$/.test(String(id));
  function parseHash(h) {
    const raw = String(h || "").replace(/^#/, "");
    if (raw.includes("=")) return new URLSearchParams(raw);
    const q = new URLSearchParams(), m = raw.match(/^(signal|topic|person)-(.+)$/);
    if (m && m[1] === "signal") { q.set("v", "watch"); q.set(/^\d+$/.test(m[2]) ? "n" : "id", m[2]); }
    else if (m) { q.set("v", m[1] === "topic" ? "objects" : "people"); q.set("id", m[2]); }
    else if (/^library-(field|outside|cited)$/.test(raw)) { q.set("v", "people"); q.set("f", raw.slice(8)); }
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
    if (v === "people" && !id && keys.length === 1 && keys[0] === "f" && plainId(extra.f)) return "#library-" + extra.f;
    return "#" + new URLSearchParams(Object.assign({ v }, id ? { id } : {}, extra)).toString();
  };
  const hO = (o) => hashFor("objects", o.id), hP = (p) => hashFor("people", p.id);
  // a signal is addressed by the number the agent gave it, which stays the same from run to run; the list index does not
  const hW = (w, extra = {}) => hashFor("watch", null, Object.assign({ n: w.num }, extra));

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
      : `<span class="srcmark" tabindex="0" data-tip="${esc(idTip(id))}">${label}</span>`;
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
        html += `<div class="scroll-x"><table class="tbl md-tbl"><thead><tr>${head.map((c) => `<th>${inline(c, base)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c, base)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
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
  const tipAttr = (t) => ` data-tip="${esc(t)}"`;
  const levelChip = (word, text, kind) => word
    ? `<span class="chip lv"${tipAttr(kind + "：" + (text || word))}>${pie(word)}${esc(word)}</span>`
    : `<span class="muted small"${tipAttr(kind + "：" + (text || "没写"))}>—</span>`;
  const stateChip = (o) => levelChip(o.state, o.state_text, "圈内状态");
  const outChip = (o) => levelChip(o.outside, o.outside_text, "外部世界");
  const stanceChip = (words, raw) => {
    const w = (words || [])[0];
    if (!w) return raw ? `<span class="chip ghost"${tipAttr("立场：" + raw)}>${esc(cut(raw, 10))}</span>` : "";
    return `<span class="chip stc s-${stCls(w)}"${tipAttr("立场：" + (raw || w))}><i aria-hidden="true"></i>${esc(w)}</span>`;
  };
  function ladder(level, raw) {
    const k = DEPTHS.indexOf(level);
    if (k < 0) return raw ? `<span class="muted small"${tipAttr("深度：" + raw)}>${esc(cut(raw, 12))}</span>` : `<span class="muted small">—</span>`;
    return `<span class="ladder"${tipAttr(`深度：${raw || level}（五级里的第 ${k + 1} 级）`)}><span class="steps" aria-hidden="true">${DEPTHS.map((_, j) => `<i class="${j <= k ? "on" : ""}"></i>`).join("")}</span>${esc(level)}</span>`;
  }
  const roleChips = (p) => p.roles.map((r) => `<span class="chip type"${tipAttr(ROLE_TIP[r] || r)}>${esc(r)}</span>`).join(" ");
  const objLink = (o) => `<a href="${hO(o)}" class="olink">${famDot(o.fam)}<span>${esc(short(o))}</span></a>`;
  // 「交给 agent」: hand the host harness (or the clipboard) a stable reference to what is on screen
  const citeBtn = (kind, id, title, hash) => `<button type="button" class="cite" data-act="cite" data-kind="${esc(kind)}" data-id="${esc(id)}" data-title="${esc(title)}" data-hash="${esc(hash)}"${tipAttr("在 Claude 里会打开批注框，写下问题发给 Claude。别的环境里会复制一条带编号的引用，贴给 agent。")}>问 agent</button>`;
  // the strip above an item: its handle (the same number or name the agent uses) and the way to ask about it
  const itemBar = (handle, btn) => `<div class="item-bar"><span class="handle">${handle}</span>${btn}</div>`;
  const empty = (title, text) => `<div class="empty"><b>${esc(title)}</b>${esc(text)}</div>`;
  function stanceBar(c, opt = {}) {
    const total = STANCE_KEYS.reduce((n, [k]) => n + (c[k] || 0), 0) || 1;
    const seg = STANCE_KEYS.filter(([k]) => c[k]).map(([k, l]) => `<i class="s-${k}" style="flex:${c[k]}"${tipAttr(`${l}：${c[k]} 条`)}></i>`).join("");
    const leg = STANCE_KEYS.filter(([k]) => c[k]).map(([k, l]) => `<span><i class="sw s-${k}"></i>${esc(l)} <b class="num">${c[k]}</b></span>`).join("");
    return `<div class="sbar${opt.thin ? " thin" : ""}" role="img" aria-label="立场分布：${STANCE_KEYS.filter(([k]) => c[k]).map(([k, l]) => `${l} ${c[k]} 条`).join("，")}，共 ${total} 条">${seg}</div>${opt.thin ? "" : `<div class="legend">${leg}</div>`}`;
  }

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
  const MATRIX_ROWS = [...STATES, null], MATRIX_COLS = [...OUTSIDE, null];
  const hot = (s, x) => (s === "刚出现" || s === "扩散中") && (x === "未见" || x === "刚开始");
  // 消化到哪一步: every signal placed by how far the research circle has taken it and how much the outside has covered it.
  // The window worth watching is where the circle is already moving and the outside has said little.
  const IN_NAME = { 刚出现: "研究圈刚出现", 扩散中: "研究圈在扩散", 已成默认: "研究圈已成默认", 退潮: "研究圈在退潮" };
  const OUT_NAME = { 未见: "外界没人讲", 刚开始: "外界刚开始讲", 已广泛: "外界已讲开" };
  const IN_SHORT = { 刚出现: "刚出现", 扩散中: "在扩散", 已成默认: "已成默认", 退潮: "在退潮" };
  const OUT_SHORT = { 未见: "没人讲", 刚开始: "刚开始讲", 已广泛: "已讲开" };
  // a signal whose place differs from the older graph's carries an arrow: the direction it moved on the board
  const BOARD_ROWS = ["已成默认", "扩散中", "刚出现", "退潮"];
  const wasDay = (w) => (w.st.was.label || "").slice(5);
  const wasText = (w) => `${wasDay(w)} 那次：${IN_NAME[w.st.was.inside] || w.st.was.inside}、${OUT_NAME[w.st.was.outside] || w.st.was.outside}`;
  const moveDeg = (w) => {
    if (!w.st.was || !w.st.in || !w.st.out) return null;
    const dx = OUTSIDE.indexOf(w.st.out) - OUTSIDE.indexOf(w.st.was.outside), dy = BOARD_ROWS.indexOf(w.st.in) - BOARD_ROWS.indexOf(w.st.was.inside);
    return dx || dy ? Math.round(Math.atan2(dy, dx) * 180 / Math.PI) : null;
  };
  const MOVE_SVG = (deg) => `<svg class="mv-i" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" style="transform:rotate(${deg}deg)"><path d="M1.5 6h8M6.5 2.8 9.7 6l-3.2 3.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const PRI_ORDER = { high: 0, mid: 1, other: 2 };
  const byPri = (a, b) => PRI_ORDER[a.pri] - PRI_ORDER[b.pri] || (+a.num || 0) - (+b.num || 0);
  // one signal as a line: its number, its title, and an arrow when it moved since the compared graph
  const sLine = (w) => {
    const deg = moveDeg(w), was = deg === null ? "" : `（${wasText(w)}）`;
    return `<li class="p-${w.pri}"><a href="${hW(w)}" aria-label="信号 ${esc(w.num)}：${esc(wTitle(w))}，${esc(priOf(w))}${esc(was)}"${tipAttr(`${priOf(w)} · ${wTitle(w)}${wSum(w) && wSum(w) !== wTitle(w) ? " — " + wSum(w) : ""}${was}`)}><span class="sn num">${esc(w.num)}</span><span class="stt">${esc(wTitle(w))}</span>${deg === null ? "" : MOVE_SVG(deg)}</a></li>`;
  };
  // a list that shows the high and mid signals by title and folds the rest, so a crowded cell still reads
  const sList = (list, fold = 5) => {
    const s = [...list].sort(byPri), lead = s.filter((w) => w.pri !== "other"), rest = s.filter((w) => w.pri === "other");
    if (s.length <= fold || !lead.length) return `<ul class="slist">${s.map(sLine).join("")}</ul>`;
    return `<ul class="slist">${lead.map(sLine).join("")}</ul><details class="sfold"><summary>其他 ${rest.length} 条</summary><ul class="slist">${rest.map(sLine).join("")}</ul></details>`;
  };
  const stChips = (w) => (w.st && (w.st.in || w.st.out) ? `<span class="stg">${w.st.in ? `<span${tipAttr(w.st.inq)}>${esc(IN_NAME[w.st.in] || w.st.in)}</span>` : ""}${w.st.out ? `<span${tipAttr(w.st.outq)}>${esc(OUT_NAME[w.st.out] || w.st.out)}</span>` : ""}</span>` : "");
  function stageBoard() {
    const placed = ACTIVE.filter((w) => w.st.in && w.st.out), half = ACTIVE.filter((w) => !!w.st.in !== !!w.st.out), none = ACTIVE.filter((w) => !w.st.in && !w.st.out);
    const head = `<div class="sec-head"><h2 class="sec-h">消化到哪一步</h2><div class="seg mini" role="group" aria-label="只看某一级信号"><button type="button" data-act="bpri" data-p="all" aria-pressed="true">全部</button><button type="button" data-act="bpri" data-p="high" aria-pressed="false">高优先</button><button type="button" data-act="bpri" data-p="mid" aria-pressed="false">中优先</button></div></div>`;
    if (!placed.length) return `<section class="sec board-sec">${head}<p class="empty-note">这次运行还没有信号写了阶段，所以格子是空的。每条信号的原文在「信号」里。</p></section>`;
    const inWin = placed.filter((w) => hot(w.st.in, w.st.out));
    const moved = placed.filter((w) => moveDeg(w) !== null);
    const cellOf = (r, c) => {
      const list = placed.filter((w) => w.st.in === r && w.st.out === c);
      return `<div class="b-cell${hot(r, c) ? " win" : ""}${c === "已广泛" ? " late" : ""}${list.length ? "" : " nil"}" role="cell" data-where="${esc(IN_SHORT[r])} · 外界${esc(OUT_SHORT[c])}">${list.length ? `<span class="b-n num">${list.length}</span>${sList(list)}` : ""}</div>`;
    };
    const tray = [...uniq(none.map((w) => w.st.why || "还没判断阶段")).map((y) => [y === "没有对应的技术方向页" || y === "方向页里还没写阶段" ? "还没判断阶段" : y, none.filter((w) => (w.st.why || "还没判断阶段") === y)]), ...(half.length ? [["只判断了一边", half]] : [])]
      .reduce((acc, [y, list]) => { const hit = acc.find((x) => x[0] === y); if (hit) hit[1].push(...list); else acc.push([y, [...list]]); return acc; }, []);
    return `<section class="sec board-sec" id="board">${head}
      <p class="board-lead"><b class="num">${inWin.length}</b> 条在前瞻窗口里：研究圈已经在动，外界还很少讲。${moved.length ? `和 ${esc(CMP_DAY || wasDay(moved[0]))} 那次比，${moved.length} 条换了位置（带 ${MOVE_SVG(0)} 的那几条）。` : ""}</p>
      <div class="board" role="table" aria-label="信号在研究圈和外界各走到哪一步" style="--cols:${OUTSIDE.length}">
        <div role="row" class="b-hrow"><div class="b-corner" role="columnheader"><span>研究圈</span><span>外界报道</span></div>${OUTSIDE.map((c) => `<div class="b-col${c === "已广泛" ? " late" : ""}" role="columnheader"${tipAttr(GLOSS.外部世界)}>${esc(OUT_SHORT[c])}</div>`).join("")}</div>
        ${BOARD_ROWS.map((r) => `<div role="row" class="b-brow${placed.some((w) => w.st.in === r) ? "" : " nil"}"><div class="b-row" role="rowheader"${tipAttr(GLOSS.圈内状态)}>${esc(IN_SHORT[r])}</div>${OUTSIDE.map((c) => cellOf(r, c)).join("")}</div>`).join("")}
      </div>
      <p class="note">底色是前瞻窗口。最右一列外界已经讲开，不算领先。位置按 agent 写的阶段放，原句在每条信号里。</p>
      ${tray.length ? `<div class="b-tray">${tray.map(([y, list]) => `<div><h3>${esc(y)} <span class="num">${list.length}</span></h3>${sList(list, 99)}</div>`).join("")}</div>` : ""}</section>`;
  }
  const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)} 小时 ${Math.round(m % 60)} 分` : `${Math.round(m)} 分钟`);
  function vOverview() {
    const high = ACTIVE.filter((w) => w.pri === "high");
    const fresh = ACTIVE.filter((w) => w.added && w.added === RUN_DATE);
    const wRow = (w) => `<li><a href="${hW(w)}" class="t"><span class="sn num">${esc(w.num)}</span>${esc(wTitle(w))}</a>${wSum(w) && wSum(w) !== wTitle(w) ? `<p class="x">${esc(wSum(w))}</p>` : ""}${stChips(w)}</li>`;
    const day = RD ? RD.day[shownWriters()[0]] || Object.values(RD.day)[0] : null;
    const mineO = MINE.o.filter((id) => OI[id] !== undefined).map((id) => O[OI[id]]), mineP = MINE.p.filter((id) => PI[id] !== undefined).map((id) => P[PI[id]]);
    const sigRow = (x) => `<li><a href="${hashFor("watch", x.id)}" class="t">${esc(x.title)}</a><p class="x"><span class="pri p-sig">信号</span>${esc(x.date || "")}</p></li>`;
    const top = [...SG.map(sigRow), ...(high.length ? [...high].sort(byPri) : ACTIVE.slice(0, 6)).map(wRow)];
    const nPri = (k) => ACTIVE.filter((w) => w.pri === k).length;
    const layerText = (r) => (r.layers ? LAYERS.map(([k, l]) => `${l} ${r.layers[k] || 0}`).join(" · ") : "");
    const daily = RUNS.filter((r) => !r.boot).slice(-10), top1 = Math.max(1, ...daily.map((r) => r.read));
    const facts = [
      RUN ? `<div><dt>读入</dt><dd><b class="num">${RUN.read}</b> 条<span>${esc(layerText(RUN))}</span></dd></div>` : "",
      `<div><dt>在观察</dt><dd><b class="num">${ACTIVE.length}</b> 条<span>${PRI.filter(([k]) => nPri(k)).map(([k, l]) => `${l} ${nPri(k)}`).join(" · ")}</span></dd></div>`,
      `<div><dt${tipAttr(GLOSS.信号)}>正式发出</dt><dd><b class="num${SG.length ? " on" : ""}">${SG.length}</b> 条<span>${SG.length ? "agent 认为证据够了" : "证据还不够，都在观察"}</span></dd></div>`,
      `<div><dt>这次新加</dt><dd><b class="num">${fresh.length}</b> 条${fresh.length ? `<span>${fresh.map((w) => `<a href="${hW(w)}">${esc(w.rd ? wTitle(w) : w.title.split(/[：:]/)[0])}</a>`).join("、")}</span>` : ""}</dd></div>`,
    ].join("");
    const meta = RUN ? [`第 ${RUNS.indexOf(RUN) + 1} 次运行`, RUN.minutes ? `用时 ${fmtMin(RUN.minutes)}` : "", RUN.model ? `模型 ${RUN.model}` : ""].filter(Boolean).join(" · ") : "";
    const recent = daily.length > 1 ? `<section class="sec reads"><div class="sec-head"><h2 class="sec-h">每次读入多少</h2><span class="note">最近 ${daily.length} 次运行，悬停看三层各多少</span></div>
      <ol class="rchart" style="--n:${daily.length}">${daily.map((r) => `<li${r === RUN ? ' class="cur" aria-current="true"' : ""}${tipAttr(`${r.date} · 读入 ${r.read} 条（${layerText(r)}）· 用时 ${fmtMin(r.minutes)}`)}><b class="num">${r.read}</b><span class="bar" style="--h:${Math.max(4, Math.round(100 * r.read / top1))}%"></span><em class="num">${esc(r.date.slice(5))}</em></li>`).join("")}</ol></section>` : "";
    return `<div class="page${mineO.length || mineP.length ? "" : " single"}">
      <div class="main">
        <section class="sec run">
          <div class="run-head"><h1 class="h-page">${esc((RUN_DATE || AS_OF).slice(5))} 这次运行</h1><a class="more" href="${hashFor("log", "records")}">运行记录</a></div>
          ${meta ? `<p class="run-meta">${esc(meta)}</p>` : ""}
          ${day ? `<p class="verdict">${esc(str(day.title))}</p>${str(day.summary) ? `<p class="verdict-sum">${esc(str(day.summary))}</p>` : ""}${str(day.next) ? `<p class="verdict-next"><span>接下来看</span>${esc(day.next)}</p>` : ""}` : ""}
          <dl class="facts">${facts}</dl>
        </section>
        ${stageBoard()}
        <section class="sec"><div class="sec-head"><h2 class="sec-h">高优先信号</h2><a class="more" href="${hashFor("watch")}">全部 ${SG.length + ACTIVE.length} 条</a></div>
          <ul class="wlist">${top.join("")}</ul>
        </section>
        ${recent}
        <p class="foot-link"><a class="more" href="${hashFor("help")}">这些词是什么意思，哪些是 agent 写的</a></p>
      </div>
      ${mineO.length || mineP.length ? `<aside class="aside"><section class="card"><h3>我的自选</h3><ul class="plain">${mineO.map((o) => `<li>${objLink(o)}</li>`).join("")}${mineP.map((p) => `<li><a href="${hP(p)}">${esc(p.name)}</a></li>`).join("")}</ul></section></aside>` : ""}</div>`;
  }

  // ---------- 对象 ----------
  const stateKey = (o) => (o.state ? STATES.indexOf(o.state) : STATES.length);
  function vObjects() {
    if (S.id && OI[S.id] !== undefined) return objectPage(O[OI[S.id]]);
    const counts = { all: O.length }; MATRIX_ROWS.forEach((s) => { counts[s || "原文"] = O.filter((o) => (o.state || null) === s).length; });
    const f = S.f in counts ? S.f : "all";
    const list = O.filter((o) => f === "all" || (o.state || null) === (f === "原文" ? null : f))
      .sort((a, b) => stateKey(a) - stateKey(b) || b.last.localeCompare(a.last));
    const seg = ["all", ...STATES, "原文"].filter((k) => k === "all" || counts[k]).map((k) => `<button type="button" data-act="ofilter" data-f="${k}" aria-pressed="${f === k}">${k === "all" ? "全部" : k === "原文" ? "未归类" : k} <span>${counts[k]}</span></button>`).join("");
    const rows = list.map((o) => `<tr class="click" data-href="${hO(o)}"><th scope="row"><a href="${hO(o)}" class="olink">${famDot(o.fam)}<span>${esc(short(o))}</span></a>${oLine(o) ? `<span class="t2 clamp">${inline(plain(oLine(o)))}</span>` : ""}</th>
      <td>${stateChip(o)}</td><td class="hide-n">${outChip(o)}</td><td class="r num">${o.timeline.length}</td><td class="num hide-n">${esc(o.last || "—")}</td><td class="r num hide-n">${o.people.length || ""}</td></tr>`).join("");
    return `<div class="page single"><div class="main">
      <section class="sec"><div class="title-row"><div class="l"><h1 class="h-page">技术方向</h1><p class="sub">研究 agent 在跟的 ${O.length} 个技术方向，每个都具体到工程做法。按在研究圈里走到哪一步排。</p></div><div class="seg" role="group" aria-label="按圈内状态筛选">${seg}</div></div>
      <div class="scroll-x"><table class="tbl"><thead><tr><th scope="col">技术方向</th><th scope="col"${tipAttr(GLOSS.圈内状态)}>圈内</th><th scope="col" class="hide-n"${tipAttr(GLOSS.外部世界)}>外部</th><th scope="col" class="r">时间线</th><th scope="col" class="hide-n">最近一条</th><th scope="col" class="r hide-n">名单内研究者</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">颜色点是图谱上的主题分组：${FAMS.map((f, fi) => `${famDot(fi)}${esc(f.label)}`).join("、")}。</p></section></div></div>`;
  }
  const OBJ_SECTIONS = [["工程上是什么", "工程上是什么"], ["值得盯的参数", "值得盯的参数"], ["涉及机构", "涉及机构"], ["上位 / 相关对象", "上位 / 相关方向"], ["证据限制", "证据限制"]];
  function objectPage(o) {
    const f = o.fields;
    const tl = o.timeline.map((t) => `<li class="${t.title_only ? "to" : ""}">
        <div class="m"><span class="d num">${esc(t.date || "日期不明")}</span><span class="who">${esc(t.who || "")}</span>${ladder(t.depth, t.depth_raw)}${stanceChip(t.stances, t.stance_raw)}${t.title_only ? `<span class="chip ghost"${tipAttr("只有题名或空正文，agent 不据此判断")}>只有题名</span>` : ""}</div>
        <p class="x">${itx(t.text)}</p>${t.links.length ? `<p class="links">${t.links.map((l) => linkHtml(l.text, l.url, "objects")).join(" ")}</p>` : ""}${t.more.length ? `<ul class="more-l">${t.more.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</li>`).join("");
    const extra = Object.entries(o.sections || {}).filter(([, body]) => body.trim()).map(([k, body]) => `<details class="sec-d" open><summary>${esc(k)}</summary>${md(body, "objects")}</details>`).join("");
    const people = o.people.map((pid) => P[PI[pid]]).map((p) => {
      const a = p.attention.find((x) => (x.objects || []).includes(o.id));
      return `<li><a href="${hP(p)}">${esc(p.name)}</a>${a ? `<span class="m">${ladder(a.depth, a.depth_raw)}${stanceChip(a.stances, a.stance_raw)}</span>` : `<span class="m muted small">出现在时间线上</span>`}</li>`;
    }).join("");
    const watch = o.watch.map((k) => WL[k]).filter((w) => w.active).map((w) => `<li><a href="${hW(w)}">${esc(wTitle(w))}</a>${wSum(w) ? `<p class="note">${esc(wSum(w))}</p>` : ""}</li>`).join("");
    const rel = o.related.filter((id) => OI[id] !== undefined).map((id) => `<li>${objLink(O[OI[id]])}</li>`).join("");
    const nSt = o.timeline.length - o.counts.none;
    return `<div class="page"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("objects")}">技术方向</a><span>/</span><span>${esc(short(o))}</span></nav>
      <section class="sec">
        ${itemBar(`${famDot(o.fam)}技术方向<span class="num">${esc(o.id)}</span>`, citeBtn("direction", o.id, short(o), hO(o)))}
        <div class="title-row"><div class="l"><h1 class="h-title">${esc(o.title)}</h1></div>
          <button type="button" class="btn" data-act="mine" data-k="o" data-id="${esc(o.id)}" aria-pressed="${mine("o", o.id)}">${mine("o", o.id) ? "★ 已加自选" : "☆ 加入我的自选"}</button></div>
        <div class="meta">${o.state ? stateChip(o) : ""}${o.outside ? outChip(o) : ""}<a class="small" href="${hashFor("map", null, { o: o.id })}">在图谱里看</a></div>
        ${oLine(o) ? `<p class="lead">${inline(oLine(o), "objects")}</p>` : ""}
        <dl class="kv2"><div><dt${tipAttr(GLOSS.圈内状态)}>圈内状态</dt><dd>${md(f["圈内状态"] || "未写", "objects")}</dd></div><div><dt${tipAttr(GLOSS.外部世界)}>外部世界</dt><dd>${md(f["外部世界"] || "未写", "objects")}</dd></div></dl>
      </section>
      ${nSt || f["立场分布"] ? `<section class="sec"><h2 class="sec-h">立场分布${nSt ? ` <small>时间线 ${o.timeline.length} 条里写了立场的 ${nSt} 条</small>` : ""}</h2>${nSt ? stanceBar(o.counts) : ""}${f["立场分布"] ? md(f["立场分布"], "objects") : ""}</section>` : ""}
      ${OBJ_SECTIONS.filter(([k]) => f[k]).map(([k, label]) => `<section class="sec"><h2 class="sec-h">${esc(label)}</h2>${md(f[k], "objects")}</section>`).join("")}
      <section class="sec"><h2 class="sec-h">时间线 <small>日期 · 谁 · 做了或说了什么 · 深度 · 立场 · 链接，按 agent 写的顺序</small></h2><ol class="tl">${tl || "<li class='muted'>没有时间线</li>"}</ol></section>
      ${extra}
      </div>
      <aside class="aside">
        <div class="mini-map" data-o="${o.i}"><p class="map-title"><b>${esc(short(o))}</b> 在图谱上</p></div>
        ${watch ? `<section class="card"><h3>挂在这个方向上的信号</h3><ul class="plain wl-mini">${watch}</ul></section>` : ""}
        ${o.sigs.length ? `<section class="card"><h3>信号</h3><ul class="plain">${o.sigs.map((s) => `<li><a href="${hashFor("watch", s.id)}">${esc(s.title)}</a></li>`).join("")}</ul></section>` : ""}
        <section class="card"><h3>名单内研究者 <small class="muted">${o.people.length} 位</small></h3>${people ? `<ul class="plist">${people}</ul>` : `<p class="note">时间线上没有名单内的研究者。</p>`}</section>
        ${rel ? `<section class="card"><h3>相关方向</h3><ul class="plain">${rel}</ul></section>` : ""}
      </aside></div>`;
  }

  // ---------- 研究者 ----------
  const stable = (t) => String(t || "").split(/今日|今天/)[0].replace(/[；;，,。\s]+$/, "") || String(t || "");
  // ---------- 资料库: what the agent reads, by who is speaking (data/library.js), and what it cited ----------
  const LIB = window.ATLAS_LIBRARY && window.ATLAS_LIBRARY.graph_label === G.label ? window.ATLAS_LIBRARY : null;
  const LIB_SEGS = ["people", "field", "outside", "cited"];
  const VIA = { x: "X", bsky: "Bluesky", arxiv: "arXiv", github: "GitHub", hfpapers: "HF 论文榜", blog: "博客" };
  const SRC_ROLE = { 一手研究: "做的人自己发的东西，判断谁在做、做什么的主材料", 深度拆解: "技术博主和深度通讯，用来判断圈内扩散到哪一步、补工程细节", 投资分析: "懂行的外部人，用来判断他们是否已经看到", 传话层: "科技媒体、快讯和新闻稿，只用来判断外面是否已经在说" };
  const RANK_TIP = "这个来源平时的分量，S 最高。按一手程度、是否领先市场、细节密度定；agent 读每一条时可以改判。";
  const fmt = (n) => Number(n).toLocaleString("en-US");
  function vPeople() {
    if (S.id && PI[S.id] !== undefined) return personPage(P[PI[S.id]]);
    const scope = libScope();
    const tot = LIB ? LIB.totals : {};
    const sum = LIB ? tot.researchers + tot.field + tot.outside : 0;
    const tabs = [["items", "全部条目", ITEMS.length], ["sources", "来源", LIB ? LIB.sources.length : 0], ["people", "名单内研究者", P.length], ["cited", "agent 引用的", SRC.length]]
      .filter(([k, , n]) => n || k === "people").map(([k, l, n]) => `<a class="segl" href="${hashFor("people", null, k === "items" ? {} : { f: k })}" aria-current="${scope === k}">${l} <span>${fmt(n)}</span></a>`).join("");
    const searchable = scope === "items" || scope === "sources" || scope === "cited";
    return `<div class="page single wide"><div class="main"><section class="sec lib-page">
      <div class="title-row"><div class="l"><h1 class="h-page">资料库</h1><p class="sub">研究 agent 读过的每一条材料、它们来自哪里，以及 agent 引用过的原始链接。${LIB ? `${LIB.runs.length} 次运行一共读入 ${fmt(sum)} 条：研究者 ${fmt(tot.researchers)}、研究圈 ${fmt(tot.field)}、外部 ${fmt(tot.outside)}。` : ""}</p></div></div>
      <div class="lib-bar"><div class="seg tabs" role="group" aria-label="看什么">${tabs}</div>
        ${searchable ? `<label class="lib-q"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 11l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span class="sr">在资料库里搜索</span><input id="libq" type="search" autocomplete="off" placeholder="${scope === "sources" ? "搜来源名" : "搜标题、来源、作者"}" value="${esc(S.q.get("q") || "")}"></label>` : ""}</div>
      <div id="libInner">${libInner(scope)}</div></section></div></div>`;
  }
  const libScope = () => { const f = S.f; return f === "sources" || f === "cited" || f === "people" ? (f === "people" && !S.q.get("f") ? "items" : f) : "items"; };
  function libInner(scope) {
    if (scope === "people") return peopleTable();
    if (scope === "cited") return cited();
    if (scope === "sources") return sourcesView();
    return itemsView();
  }
  // ---- every row the agent read, filtered by facets: the AlphaSense way, filters on the left, rows on the right
  const LAYER_KEYS = ["researchers", "field", "outside"];
  const LAYER_NAME = { researchers: "研究者", field: "研究圈", outside: "外部" };
  const LAYER_TIP = { researchers: "名单内研究者自己发的帖子、论文和代码", field: "名单外的一手和深度材料：实验室博客、技术拆解、各实验室的论文和榜单、开源发版", outside: "研究圈以外的人怎么说：分析师、投资机构、科技媒体" };
  const KIND_NAME = { article: "文章", reply: "回复", release: "开源发版", "paper-title": "论文（只有题名）", retweet: "转发", tweet: "帖子", paper: "论文", quote: "引用帖", repo: "代码仓库", blog: "博客" };
  const itemUrl = (id) => {
    let m;
    if ((m = id.match(/^x:(\d+)$/))) return `https://x.com/i/web/status/${m[1]}`;
    if ((m = id.match(/^(?:lab:)?arxiv:(\d{4}\.\d{4,5})/))) return `https://arxiv.org/abs/${m[1]}`;
    if ((m = id.match(/^hf:(\d{4}\.\d{4,5})/))) return `https://huggingface.co/papers/${m[1]}`;
    if ((m = id.match(/^rel:([^@\s]+\/[^@\s]+)@(.+)$/))) return `https://github.com/${m[1]}/releases/tag/${m[2]}`;
    if ((m = id.match(/^gh:repo:(\S+\/\S+)$/))) return `https://github.com/${m[1]}`;
    if ((m = id.match(/^gh:rel:([^:\s]+\/[^:\s]+):(.+)$/))) return `https://github.com/${m[1]}/releases/tag/${m[2]}`;
    if ((m = id.match(/^blog:(https?:\/\/.+)$/))) return m[1];
    if ((m = id.match(/^lab:(W\d+)$/))) return `https://openalex.org/${m[1]}`;
    return "";
  };
  // the same material written two ways (a cited link, an inbox row) gets the same key
  const citeKey = (url) => {
    const u = String(url || "").toLowerCase().replace(/[?#].*$/, "").replace(/\/+$/, "");
    let m;
    if ((m = u.match(/(?:x|twitter)\.com\/.*status\/(\d+)/))) return "x:" + m[1];
    if ((m = u.match(/(?:arxiv\.org\/(?:abs|pdf)|huggingface\.co\/papers)\/(\d{4}\.\d{4,5})/))) return "ax:" + m[1];
    if ((m = u.match(/github\.com\/([^/]+\/[^/]+)\/releases\/tag\/(.+)$/))) return "rel:" + m[1] + "@" + m[2];
    if ((m = u.match(/github\.com\/([^/]+\/[^/]+)$/))) return "repo:" + m[1];
    return u.replace(/^https?:\/\/(www\.)?/, "");
  };
  const ITEMS = LIB && LIB.items ? LIB.items.map((r, i) => ({ i, run: LIB.runs[r[0]] || "", t: r[1] || "", layer: LAYER_KEYS[r[2]], src: r[3] || "", author: r[4] || "", role: r[5] || "", rank: r[6] || "", kind: r[7] || "", title: r[8] || "", id: r[9] || "" })) : [];
  const CITED_BY_KEY = new Map();
  const itemCite = new Map();
  const lazyCite = () => {
    if (CITED_BY_KEY.size || !SRC.length) return;
    SRC.forEach((x) => CITED_BY_KEY.set(citeKey(x.url), x));
    ITEMS.forEach((it) => { const u = itemUrl(it.id); it.url = u; const hit = u ? CITED_BY_KEY.get(citeKey(u)) : null; if (hit) itemCite.set(it.i, hit); });
  };
  const runDay = (r) => (r.match(/\d{4}-\d{2}-\d{2}$/) || [r])[0];
  const srcName = (it) => (it.layer === "researchers" ? it.author : it.src.replace(/（[^）]*仅标题[^）]*）$/, ""));
  const FACETS = [
    ["ly", "层", (it) => it.layer, (v) => LAYER_NAME[v] || v, (v) => LAYER_TIP[v]],
    ["ro", "来源角色", (it) => it.role, (v) => v, (v) => SRC_ROLE[v]],
    ["rk", "地位", (it) => it.rank, (v) => v, () => RANK_TIP],
    ["ki", "类型", (it) => it.kind, (v) => KIND_NAME[v] || v, null],
    ["so", "来源", srcName, (v) => v, null],
    ["ru", "哪次运行读的", (it) => runDay(it.run), (v) => (v === runDay(G.label) ? `${v.slice(5)} 这次` : v.slice(5)), null],
    ["ci", "agent 引用过", (it) => (itemCite.has(it.i) ? "yes" : "no"), (v) => (v === "yes" ? "引用过" : "没引用"), null],
  ];
  const ORDER = { ly: LAYER_KEYS, ro: ["一手研究", "深度拆解", "投资分析", "传话层"], rk: ["S", "A", "B", "C", "按人定"], ci: ["yes", "no"] };
  const picked = (k) => (S.q.get(k) || "").split(",").filter(Boolean);
  let LIB_LIMIT = 80;
  function itemsView() {
    lazyCite();
    if (!ITEMS.length) return `<p class="empty-note">这一版数据里没有逐条的读入记录。重新运行 <code>scripts/build_library.py</code> 会生成。</p>`;
    const q = (S.q.get("q") || "").trim().toLowerCase();
    const sel = Object.fromEntries(FACETS.map(([k]) => [k, picked(k)]));
    const passQ = (it) => !q || (it.title + " " + it.src + " " + it.author).toLowerCase().includes(q);
    const pass = (it, skip) => FACETS.every(([k, , get]) => k === skip || !sel[k].length || sel[k].includes(get(it)));
    const list = ITEMS.filter((it) => passQ(it) && pass(it));
    const facet = ([k, label, get, name, tip]) => {
      const counts = new Map();
      ITEMS.forEach((it) => { if (passQ(it) && pass(it, k)) { const v = get(it); counts.set(v, (counts.get(v) || 0) + 1); } });
      sel[k].forEach((v) => { if (!counts.has(v)) counts.set(v, 0); });
      let vals = [...counts.keys()];
      const ord = ORDER[k];
      if (ord) vals.sort((a, b) => (ord.indexOf(a) + 1 || 99) - (ord.indexOf(b) + 1 || 99));
      else if (k === "ru") vals.sort((a, b) => b.localeCompare(a));
      else vals.sort((a, b) => counts.get(b) - counts.get(a) || String(a).localeCompare(String(b)));
      const many = vals.length > 8 && !sel[k].length;
      const row = (v) => `<li><button type="button" class="fv" data-act="libf" data-k="${k}" data-v="${esc(v)}" aria-pressed="${sel[k].includes(v)}"${tip && tip(v) ? tipAttr(tip(v)) : ""}><span class="box" aria-hidden="true"></span><span class="fl">${esc(name(v))}</span><span class="fc num">${fmt(counts.get(v))}</span></button></li>`;
      return `<section class="facet"><h3>${label}${sel[k].length ? ` <button type="button" class="fclear" data-act="libclear" data-k="${k}">清除</button>` : ""}</h3><ul>${(many ? vals.slice(0, 6) : vals).map(row).join("")}</ul>${many ? `<details class="fmore"><summary>还有 ${vals.length - 6} 个</summary><ul>${vals.slice(6).map(row).join("")}</ul></details>` : ""}</section>`;
    };
    const chips = FACETS.flatMap(([k, label, , name]) => sel[k].map((v) => `<button type="button" class="chip-x" data-act="libf" data-k="${k}" data-v="${esc(v)}" aria-label="去掉筛选 ${esc(label)}：${esc(name(v))}">${esc(label)}：${esc(name(v))}<span aria-hidden="true">×</span></button>`));
    const hl = (t) => { const s = esc(t); if (!q) return s; const i = t.toLowerCase().indexOf(q); return i < 0 ? s : esc(t.slice(0, i)) + `<mark>${esc(t.slice(i, i + q.length))}</mark>` + esc(t.slice(i + q.length)); };
    const row = (it) => {
      const c = itemCite.get(it.i), u = it.url;
      const used = c ? [...c.o].slice(0, 3).map((oi) => objLink(O[oi])).join(" ") : "";
      return `<li class="it">
        <div class="it-t">${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${hl(it.title)}</a>` : `<span>${hl(it.title)}</span>`}</div>
        <div class="it-m"><span class="num">${esc(it.t.slice(5, 16).replace("T", " "))}</span><span class="it-src">${esc(srcName(it))}</span>${it.layer !== "researchers" && it.author && it.author !== it.src ? `<span>${esc(it.author)}</span>` : ""}<span>${esc(KIND_NAME[it.kind] || it.kind)}</span><span class="tier"${tipAttr(SRC_ROLE[it.role] || "")}>${esc(it.role)}${it.rank && it.rank !== "按人定" ? ` · ${esc(it.rank)}` : ""}</span><span class="ly ly-${it.layer}">${esc(LAYER_NAME[it.layer])}</span>${c ? `<span class="cited">agent 引用过${used ? `：${used}` : ""}</span>` : ""}</div></li>`;
    };
    return `<div class="lib2">
      <aside class="facets" aria-label="筛选">${FACETS.map(facet).join("")}</aside>
      <div class="results">
        <div class="res-head"><p><b class="num">${fmt(list.length)}</b> 条${list.length !== ITEMS.length ? `，共 ${fmt(ITEMS.length)}` : ""} · 按时间从新到旧</p>${chips.length || q ? `<div class="chips">${chips.join("")}<a class="more" href="${hashFor("people")}">全部清除</a></div>` : ""}</div>
        ${list.length ? `<ol class="items">${list.slice(0, LIB_LIMIT).map(row).join("")}</ol>${list.length > LIB_LIMIT ? `<button type="button" class="btn more-btn" data-act="libmore">再显示 ${Math.min(80, list.length - LIB_LIMIT)} 条（还有 ${fmt(list.length - LIB_LIMIT)}）</button>` : ""}` : `<p class="empty-note">没有符合这些筛选的条目。去掉一个筛选试试。</p>`}
      </div></div>`;
  }
  // ---- the sources themselves: who the agent reads, how much, and how it weighs them
  function sourcesView() {
    const q = (S.q.get("q") || "").trim().toLowerCase();
    const sel = { ly: picked("ly"), ro: picked("ro"), rk: picked("rk") };
    const all = LIB ? LIB.sources : [];
    const F = [["ly", "层", (x) => x.layer, (v) => LAYER_NAME[v]], ["ro", "来源角色", (x) => x.role, (v) => v], ["rk", "地位", (x) => x.rank, (v) => v]];
    const pass = (x, skip) => (!q || x.name.toLowerCase().includes(q)) && F.every(([k, , get]) => k === skip || !sel[k].length || sel[k].includes(get(x)));
    const list = all.filter((x) => pass(x));
    const facet = ([k, label, get, name]) => {
      const counts = new Map(); all.forEach((x) => { if (pass(x, k)) counts.set(get(x), (counts.get(get(x)) || 0) + 1); });
      const vals = [...counts.keys()].sort((a, b) => ((ORDER[k] || []).indexOf(a) + 1 || 99) - ((ORDER[k] || []).indexOf(b) + 1 || 99));
      return `<section class="facet"><h3>${label}</h3><ul>${vals.map((v) => `<li><button type="button" class="fv" data-act="libf" data-k="${k}" data-v="${esc(v)}" aria-pressed="${sel[k].includes(v)}"><span class="box" aria-hidden="true"></span><span class="fl">${esc(name(v))}</span><span class="fc num">${counts.get(v)}</span></button></li>`).join("")}</ul></section>`;
    };
    const go = (x) => hashFor("people", null, { so: x.layer === "researchers" ? x.name : x.name.replace(/（[^）]*仅标题[^）]*）$/, "") });
    const rows = list.map((x) => { const r = x.recent[0]; return `<tr class="click" data-href="${go(x)}"><th scope="row"><a href="${go(x)}">${esc(x.name)}</a><span class="t2">${esc(LAYER_NAME[x.layer])}${x.via ? ` · ${esc(Object.keys(x.via).map((k) => VIA[k] || k).join("、"))}` : ""}</span></th>
      <td${tipAttr(SRC_ROLE[x.role] || "")}>${esc(x.role)}</td><td class="num"${tipAttr(RANK_TIP)}>${esc(x.rank)}</td><td class="r num">${fmt(x.n)}</td><td class="r num">${x.cur || `<span class="muted">0</span>`}</td>
      <td class="hide-n trunc small">${r ? `<span class="num muted">${esc(r.d.slice(5))}</span> ${esc(r.t)}` : ""}</td></tr>`; }).join("");
    return `<div class="lib2"><aside class="facets" aria-label="筛选">${F.map(facet).join("")}</aside><div class="results">
      <div class="res-head"><p><b class="num">${list.length}</b> 个来源 · 点一行看它的全部条目</p></div>
      <div class="scroll-x"><table class="tbl lib-src"><thead><tr><th scope="col">来源</th><th scope="col">角色</th><th scope="col"${tipAttr(RANK_TIP)}>地位</th><th scope="col" class="r"${tipAttr(`${LIB ? LIB.runs.length : 0} 次运行一共读入的条数`)}>读入</th><th scope="col" class="r"${tipAttr(`${RUN_DATE} 这次运行读入的条数`)}>这次</th><th scope="col" class="hide-n">最近读到的一条</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
  }
  function peopleTable() {
    const byName = Object.fromEntries((LIB ? LIB.sources : []).filter((x) => x.layer === "researchers").map((x) => [x.name, x]));
    const rows = [...P].sort((a, b) => ((byName[b.name] || {}).n || 0) - ((byName[a.name] || {}).n || 0) || b.attention.length - a.attention.length || a.name.localeCompare(b.name))
      .map((p) => { const x = byName[p.name]; return `<tr class="click" data-href="${hP(p)}"><th scope="row"><a href="${hP(p)}">${esc(p.name)}</a><span class="t2">${esc(p.handle)}</span></th>
        <td class="hide-n">${roleChips(p)}</td><td class="hide-n"><span class="clamp small">${p.index ? inline(plain(stable(p.index.line))) : ""}</span></td>
        <td class="r num">${p.attention.length}</td><td class="r num">${x ? fmt(x.n) : "—"}</td><td class="r num">${x ? x.cur || `<span class="muted">0</span>` : "—"}</td></tr>`; }).join("");
    return `<p class="note">名单内的研究者：亲手做技术、或亲手把别人的技术拆开看，并公开说出判断的人。读的是他们自己发的帖子、论文、代码和博客。agent 发现、还不在名单里的人，在 <a href="${hashFor("log", "candidates")}">运行 · 研究者候选</a>。</p>
      <div class="scroll-x"><table class="tbl"><thead><tr><th scope="col">研究者</th><th scope="col" class="hide-n">角色</th><th scope="col" class="hide-n">在做什么</th><th scope="col" class="r"${tipAttr("人物页「现在在关注」里的技术方向数")}>在关注</th><th scope="col" class="r">读入</th><th scope="col" class="r">这次</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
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
  function cited() {
    const t = S.q.get("t"), f = SRC_TYPES.some(([k]) => k === t) ? t : "all";
    const n = (k) => SRC.filter((x) => k === "all" || x.type === k).length;
    const seg = [["all", "全部"], ...SRC_TYPES.map(([k, l]) => [k, l])].filter(([k]) => n(k)).map(([k, l]) => `<a class="segl" href="${hashFor("people", null, k === "all" ? { f: "cited" } : { f: "cited", t: k })}" aria-current="${f === k}">${l} <span>${n(k)}</span></a>`).join("");
    const list = SRC.filter((x) => f === "all" || x.type === f);
    const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
    const row = (x) => `<tr><th scope="row"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.text.replace(/^[a-z]+:/, ""))}</a> <span class="muted small">${esc(host(x.url))}</span>${x.ctx ? `<span class="t2 clamp">${esc(cut(plain(x.ctx).replace(/^\s*\d{4}(-\d{2}){0,2}\s*[·:：]?\s*/, ""), 120))}</span>` : ""}</th>
      <td class="num hide-n">${esc(x.date || "—")}</td><td>${[...x.o].map((oi) => objLink(O[oi])).join(" ")}${[...x.p].filter((id) => PI[id] !== undefined).map((id) => `<a class="small" href="${hP(P[PI[id]])}">${esc(P[PI[id]].name)}</a>`).join("、")}</td></tr>`;
    return `<p class="note">agent 在技术方向和人物页里引用过的原始链接，每行下面是引用它的那句话。</p>
      <div class="seg sub" role="group" aria-label="按材料类型筛选">${seg}</div>
      <div class="scroll-x lib"><table class="tbl"><thead><tr><th scope="col">材料 · ${list.length}</th><th scope="col" class="hide-n">日期</th><th scope="col">用在哪个方向 / 谁</th></tr></thead><tbody>${list.slice(0, 200).map(row).join("")}</tbody></table></div>
      ${list.length > 200 ? `<p class="note">只列最近的 200 条，按类型筛选可以看其余的。</p>` : ""}`;
  }
  function personPage(p) {
    const f = p.fields;
    const att = p.attention.map((a) => `<tr><th scope="row">${(a.objects || []).length ? a.objects.filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join(" ") + `<span class="t2">${esc(a.object)}</span>` : `<span>${esc(a.object)}</span>`}${a.note ? `<span class="t2">${esc(cut(a.note, 220))}</span>` : ""}</th>
      <td>${ladder(a.depth, a.depth_raw)}</td><td>${stanceChip(a.stances, a.stance_raw)}</td><td class="num nowrap hide-n">${esc(a.first_seen || "—")}</td><td class="hide-n">${a.links.map((l) => linkHtml(l.text, l.url, "people")).join(" ")}</td></tr>`).join("");
    const dated = (list) => list.length ? `<ol class="tl">${list.map((x) => `<li><div class="m"><span class="d num">${esc(x.date || "")}</span></div><p class="x">${itx(x.text.replace(/^\s*\d{4}(-\d{2}){0,2}\s*[·:：]?\s*/, ""))}</p>${x.links.length ? `<p class="links">${x.links.map((l) => linkHtml(l.text, l.url, "people")).join(" ")}</p>` : ""}${x.more.length ? `<ul class="more-l">${x.more.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>` : `<p class="note">没有。</p>`;
    const onObjs = uniq(p.onTimeline.map(([oi]) => oi)).map((oi) => O[oi]);
    return `<div class="page"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("people")}">资料库 · 研究者</a><span>/</span><span>${esc(p.name)}</span></nav>
      <section class="sec">
        <div class="title-row"><div class="l"><h1 class="h-title">${esc(p.name)} <span class="muted h-handle">${esc(p.handle)}</span></h1><div class="meta">${roleChips(p)}</div></div>
          <button type="button" class="btn" data-act="mine" data-k="p" data-id="${esc(p.id)}" aria-pressed="${mine("p", p.id)}">${mine("p", p.id) ? "★ 已加自选" : "☆ 加入我的自选"}</button></div>
        ${p.index ? `<p class="lead">${inline(stable(p.index.line), "people")}</p>` : ""}
        <dl class="kv2">${["为什么算研究者、从什么时候起", "实际在哪里发表"].filter((k) => f[k]).map((k) => `<div><dt>${esc(k)}</dt><dd>${md(f[k], "people")}</dd></div>`).join("")}</dl>
        ${f["可靠性备注"] ? `<details class="orig"><summary>agent 的核实备注</summary>${md(f["可靠性备注"], "people")}</details>` : ""}
      </section>
      <section class="sec"><h2 class="sec-h">现在在关注 <small>${p.attention.length} 个技术方向 · 关注不等于看好</small></h2>
        ${att ? `<div class="scroll-x"><table class="tbl"><thead><tr><th scope="col">技术方向</th><th scope="col"${tipAttr(GLOSS.深度)}>深度</th><th scope="col"${tipAttr(GLOSS.立场)}>立场</th><th scope="col" class="hide-n">首次</th><th scope="col" class="hide-n">证据</th></tr></thead><tbody>${att}</tbody></table></div>` : `<p class="note">没有。</p>`}</section>
      <section class="sec"><h2 class="sec-h">在评价 / 争论 <small>对别人工作的反应，不算关注</small></h2>${dated(p.reacting)}</section>
      <section class="sec"><h2 class="sec-h">淡出</h2>${dated(p.fading)}</section>
      <section class="sec"><h2 class="sec-h">历史 <small>按日期</small></h2>${dated(p.history)}</section>
      </div>
      <aside class="aside">
        <div class="mini-map" data-p="${esc(p.id)}"><p class="map-title"><b>${esc(p.name)}</b> 出现在哪些技术方向上</p></div>
        <section class="card"><h3>出现在这些方向的时间线上</h3>${onObjs.length ? `<ul class="plain">${onObjs.map((o) => `<li>${objLink(o)} <span class="muted small num">${p.onTimeline.filter(([oi]) => oi === o.i).length} 条</span></li>`).join("")}</ul>` : `<p class="note">技术方向页的时间线上没有写到这个名字。</p>`}</section>
      </aside></div>`;
  }

  // ---------- 值得关注 (the agent's active watch items) and signals ----------
  const groupName = (g) => (/详录/.test(g) ? "近几天加入" : String(g).split(/[：:（(]/)[0].trim() || "其他");
  function readerCard(c, wid) {
    const wr = WRITERS.find((x) => x.id === wid) || {}, name = wr.name || wid;
    const base = wr.base ? (WRITERS.find((x) => x.id === wr.base) || {}).name : "";  // a polish pass rewords another writer's draft
    if (!c) return `<div class="rd">${empty(name + " 没有这一项", "")}</div>`;
    const p = (label, text) => (str(text) ? `<h3 class="rd-h">${label}</h3><p>${esc(text)}</p>` : "");
    return `<div class="rd">
      <p class="rd-by">Atlas 改写 · ${base ? `${esc(base)} 写初稿，${esc(name)}` : esc(name)}</p>
      <h2 class="h-title">${esc(str(c.title))}</h2>
      ${str(c.summary) ? `<p class="lead">${esc(c.summary)}</p>` : ""}
      ${arr(c.terms).length ? `<h3 class="rd-h">关键名词</h3><dl class="terms">${arr(c.terms).map((t) => `<div><dt>${esc(str(t && t.term))}</dt><dd>${esc(str(t && t.explain))}</dd></div>`).join("")}</dl>` : ""}
      ${p("背景", c.background)}${p("为什么值得关注", c.why)}
      ${arr(c.evidence).length ? `<h3 class="rd-h">依据</h3><ul class="ev">${arr(c.evidence).map((e) => `<li>${esc(str(e && e.text))}<span class="src">${esc(str(e && e.source))}${str(e && e.date) ? ` · ${esc(e.date)}` : ""}</span></li>`).join("")}</ul>` : ""}
      ${arr(c.could_be_wrong).length ? `<h3 class="rd-h">可能看错的地方</h3><ul class="cbw">${arr(c.could_be_wrong).map((x) => `<li>${esc(str(x))}</li>`).join("")}</ul>` : ""}
      ${p("接下来看什么", c.next)}</div>`;
  }
  function watchDetail(w) {
    const objs = w.objects.filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join(" ");
    const meta = `<div class="meta"><span class="pri p-${w.pri}">${esc(priOf(w))}</span>${w.added ? `<span class="muted small">${w.added === RUN_DATE ? "这次新加" : "加入于 " + esc(w.added)}</span>` : ""}${objs}</div>`;
    const stage = w.st.in || w.st.out
      ? `<section class="stage-box"><h3 class="rd-h">消化到哪一步</h3><dl class="kv1">${w.st.in ? `<div><dt>${pie(w.st.in)}${esc(IN_NAME[w.st.in] || w.st.in)}</dt><dd>${inline(w.st.inq, "objects")}</dd></div>` : ""}${w.st.out ? `<div><dt>${pie(w.st.out)}${esc(OUT_NAME[w.st.out] || w.st.out)}</dt><dd>${inline(w.st.outq, "objects")}</dd></div>` : ""}</dl>
        ${w.st.was ? `<p class="was">${esc(wasText(w))}。</p>` : ""}
        <p class="note">${w.st.fromItem ? "右边是 agent 在这条观察项里写的原句，它的技术方向页没有单独写阶段" : `右边是 agent 在技术方向页里写的阶段判断原句${w.st.read ? "。它同时讲了上位方向和这条本身，Atlas 按讲这条本身的那半句归档" : ""}`}。</p></section>`
      : `<p class="note">这条还没放进「消化到哪一步」：${esc(w.st.why || "还没有阶段判断")}。</p>`;
    const bar = itemBar(`<span class="smark p-${w.pri}">${esc(w.num)}</span>信号 ${esc(w.num)}`, citeBtn("signal", w.num, wTitle(w), hW(w)));
    if (!w.rd) return `<article class="detail">${bar}<p class="rd-by">agent 原文 · 这一项还没改写</p><h2 class="h-title">${inline(w.title)}</h2>${meta}${stage}${md(w.raw, "")}</article>`;
    const have = WRITERS.filter((x) => w.rd[x.id]);  // the switch shows only where this item has two rewrites
    const seg = have.length > 1 ? `<div class="seg" role="group" aria-label="看哪一版改写">${[...have.map((x) => [x.id, x.name]), ["both", "并排比较"]].map(([id, l]) => `<button type="button" data-act="writer" data-w="${id}" aria-pressed="${id === (shownWriters().length > 1 ? "both" : shownWriters()[0])}">${esc(l)}</button>`).join("")}</div>` : "";
    let ids = shownWriters().filter((id) => w.rd[id]);
    if (!ids.length) ids = WRITERS.map((x) => x.id).filter((id) => w.rd[id]).slice(0, 1);
    return `<article class="detail">${bar}${seg}<div class="rd-cols n${ids.length}">${ids.map((id) => readerCard(w.rd[id], id)).join("")}</div>${meta}${stage}
      <details class="orig"><summary>agent 原文</summary>${md(w.raw, "")}</details></article>`;
  }
  const SIG_FIELDS = ["是什么", "为什么值得看", "证据", "全局位置", "把握", "什么情况说明我错了", "接下来盯什么", "粗略旁证", "复核结论"];
  function signalPage(s) {
    const v = (VERD[s.id] || {}).v || "";
    return `<div class="page"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("watch")}">信号</a><span>/</span><span>agent 正式发出</span></nav>
      <section class="sec">${itemBar("正式信号", citeBtn("signal", s.id, s.title, hashFor("watch", s.id)))}<h1 class="h-title">${esc(s.title)}</h1><div class="meta"><span class="num">${esc(s.date || "")}</span>${s.confidence ? `<span class="chip type">把握 ${esc(s.confidence)}</span>` : ""}${(s.objects || []).filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join(" ")}</div></section>
      ${SIG_FIELDS.filter((k) => s.fields[k]).map((k) => `<section class="sec"><h2 class="sec-h">${esc(k)}</h2>${md(s.fields[k], "")}</section>`).join("")}
      <details class="sec-d"><summary>原文</summary>${md(s.raw, "")}</details></div>
      <aside class="aside"><section class="card"><h3>你的判定 <small class="muted">只存在这个浏览器里</small></h3><div class="verdicts">${Object.entries(VL).map(([k, l]) => `<button type="button" class="vbtn" data-act="verdict" data-id="${esc(s.id)}" data-v="${k}" aria-pressed="${v === k}">${esc(l)}</button>`).join("")}</div>
        <p class="note" style="margin-top:8px">agent 的复核结论在左边「复核结论」里，和你的判定分开记。</p></section></aside></div>`;
  }
  const sigPage = () => S.v === "watch" && S.id && SG.find((x) => x.id === S.id);
  function vWatch() {
    const s = sigPage();
    if (s) return signalPage(s);
    const hq = S.q, q = hq.get("w");
    const sel = ACTIVE.find((w) => w.num === hq.get("n")) || (q !== null && WL[+q] && WL[+q].active ? WL[+q] : null);  // w=<index> is the old address
    const cur = sel || ACTIVE[0];
    const pf = hq.get("pr") || "all";
    const row = (w) => `<li><a class="row" href="${hW(w, pf !== "all" ? { pr: pf } : {})}" aria-current="${w === cur}"><span class="t">${esc(wTitle(w))}</span>${wSum(w) ? `<span class="m">${esc(wSum(w))}</span>` : ""}<span class="m2"><span class="pri p-${w.pri}">${esc(priOf(w))}</span>${stChips(w)}${w.added === RUN_DATE ? `<span class="chip new">这次新加</span>` : ""}</span></a></li>`;
    const shown = ACTIVE.filter((w) => pf === "all" || w.pri === pf);
    const list = PRI.filter(([k]) => shown.some((w) => w.pri === k)).map(([k, l]) => `<li class="grp">${l}</li>${shown.filter((w) => w.pri === k).map(row).join("")}`).join("");
    const sigs = SG.length && pf === "all" ? `<li class="grp">agent 正式发出的信号</li>${[...SG].sort((a, b) => String(b.date).localeCompare(String(a.date))).map((x) => `<li><a class="row" href="${hashFor("watch", x.id)}"><span class="t">${esc(x.title)}</span><span class="m">${esc(x.date || "")}${VERD[x.id] ? " · " + esc(VL[VERD[x.id].v]) : ""}</span></a></li>`).join("")}` : "";
    const filt = [["all", "全部", SG.length + ACTIVE.length], ...PRI.map(([k, l]) => [k, l, ACTIVE.filter((w) => w.pri === k).length])].filter(([, , n]) => n).map(([k, l, n]) => `<a class="segl" href="${hashFor("watch", null, k === "all" ? {} : { pr: k })}" aria-current="${pf === k}">${l} <span>${n}</span></a>`).join("");
    return `<div class="desk" data-open="${sel ? "true" : "false"}">
      <div class="desk-list"><div class="desk-head"><div class="top"><h1 class="h-page">信号 <span class="muted num h-count">${SG.length + ACTIVE.length}</span></h1></div>
        <div class="seg" role="group" aria-label="按优先级筛选">${filt}</div>
        <p class="note">${SG.length ? `agent 正式发出 ${SG.length} 条，其余按它写的优先级排。` : "这次运行 agent 没有正式发出信号，下面按它写的优先级排。"}</p></div>
        <ul class="rows">${sigs}${list}</ul>
        <p class="note pad">agent 的完整清单（阅读队列、已放下的项、它的规则）在<a href="${hashFor("log", "watchlist")}">运行</a>页里。</p></div>
      <div class="desk-detail"><a class="back" href="${hashFor("watch")}">‹ 全部</a>${cur ? watchDetail(cur) : empty("还没有信号", "")}</div></div>`;
  }

  // ---------- 日志 ----------
  const watchlistDoc = () => [G.watch_intro || "", ...(G.watch_groups || []).map((g) => `## ${g.title}\n\n${g.body}\n\n${WL.filter((w) => w.group === g.title).map((w) => `${w.solo ? "" : `### ${w.num ? w.num + ". " : ""}${w.title}\n\n`}${w.raw}`).join("\n\n")}`)].join("\n\n");  // solo: the agent wrote the item as a whole ## section
  const PANEL_URL = "https://claude.ai/artifact/LNkbCzofhkttmgMVyXyVWs";  // the run back-office: every step and thinking trace of a run
  function runsDoc() {
    if (!RUNS.length) return `<article class="detail">${empty("还没有运行记录", "data/runs.js 没有带上")}</article>`;
    const bar = (r) => (r.layers ? `<span class="lbar" aria-hidden="true">${LAYERS.map(([k], i) => (r.layers[k] ? `<i class="l${i}" style="flex:${r.layers[k]}"></i>` : "")).join("")}</span>` : "");
    const rows = [...RUNS].reverse().map((r) => `<tr${r === RUN ? ' class="cur"' : ""}><th scope="row"><span class="num">${esc(r.date)}</span>${r.boot ? `<span class="t2">冷启动，读前一周</span>` : r === RUN ? `<span class="t2">页面现在显示的这次</span>` : ""}</th>
      <td class="r num">${r.read}</td><td class="hide-n lay">${bar(r)}<span class="t2">${LAYERS.map(([k, l]) => `${l} ${(r.layers || {})[k] || 0}`).join(" · ")}</span></td>
      <td class="r num hide-n">${r.search ?? "—"}</td><td class="r num hide-n">${r.read_doc ?? "—"}</td><td class="r num hide-n">${r.quote ?? "—"}</td>
      <td class="r num">${r.signals}</td><td class="r num">${r.minutes ?? "—"}</td><td class="hide-n small muted">${esc(r.model)}</td></tr>`).join("");
    return `<article class="detail wide"><h2 class="h-title">运行记录</h2>
      <p class="lead">主线一共跑完 ${RUNS.length} 次，最近一次读的是 ${esc(RUNS[RUNS.length - 1].date)} 的内容。</p>
      <div class="scroll-x"><table class="tbl runs"><thead><tr><th scope="col">读的是哪天</th><th scope="col" class="r">读入（条）</th><th scope="col" class="hide-n"${tipAttr(LAYERS.map(([, l, t]) => l + "：" + t).join("；"))}>分三层</th><th scope="col" class="r hide-n"${tipAttr("agent 在档案里检索了多少次")}>检索</th><th scope="col" class="r hide-n"${tipAttr("打开全文读了多少次")}>读原文</th><th scope="col" class="r hide-n"${tipAttr("把引用的原话拿回原文核对了多少次")}>核对引文</th><th scope="col" class="r"${tipAttr(GLOSS.信号)}>正式信号</th><th scope="col" class="r">用时（分）</th><th scope="col" class="hide-n">模型</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">数字照抄 agent 的运行记录。每一步的思考过程和原文在<a href="${PANEL_URL}" target="_blank" rel="noopener">运行后台</a>里看。</p></article>`;
  }
  // ---------- 说明: what the words mean and who wrote what ----------
  function vHelp() {
    const sec = (h, body) => `<section class="sec"><h2 class="sec-h">${h}</h2>${body}</section>`;
    const dl = (rows) => `<dl class="gloss">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
    const writers = WRITERS.length ? `这一版卡片由 ${WRITERS.map((x) => esc(x.name)).join("、")} 写。` : "";
    return `<div class="page single help"><div class="main">
      <section class="sec"><h1 class="h-page">说明</h1>
        <p class="lead">一个研究 agent 每天读 AI 研究者发的帖子、论文和代码，把读到的东西记成一张图谱。Atlas 把这张图谱整理成能直接读的页面。页面上的事实都来自 agent 的记录，Atlas 只做排版、归类和改写。</p></section>
      ${sec("信号", `<p>agent 认为值得继续跟的变化。每条都写了在看什么、有哪些证据、还差什么。优先级是 agent 写的词：早期的条目看它归在哪一组，后来加入的条目看它在条目里写的词，Atlas 不重新排。</p>${dl([
        ["正式发出", "agent 认为证据已经够了：至少两条一手证据，原话核对过。"],
        ["高优先", "已经有实质的一手工作，但缺独立验证或关键协议。"],
        ["中优先", "方向明确，但证据主要来自同一个圈子、公告，或者还没核对的外部材料。"],
        ["其他", "人员和机构事件，以及 agent 没有写优先级或者写了低优先的观察。"]])}`)}
      ${sec("消化到哪一步", `<p>同一条信息通常先在研究者之间出现，再在研究圈里扩散，最后被圈外的人讲开。看到得越早越有用。</p>${dl([
        ["圈内", `${STATES.map((x) => pie(x) + esc(x)).join(" → ")}。刚出现通常只有一个团队，扩散中是多个团队在做。`],
        ["外部", `${OUTSIDE.map((x) => pie(x) + esc(x)).join(" → ")}。只看 agent 当前覆盖的来源，「未见」是说这些来源里没有。`],
        ["前瞻窗口", "研究圈已经在动，外面还很少讲。概览的格子里用橙色底标出。"],
        ["位置变了", `圆圈右上角带箭头的信号，位置和${CMP_DAY ? " " + esc(CMP_DAY) + " " : "之前"}那次不一样，箭头指它在格子里移动的方向。点进去能看到之前在哪。`]])}`)}
      ${sec("技术方向", `<p>具体到工程做法的一个技术点，比如一种训练方法或一类评测。每个方向有自己的页面：它是什么、谁在做、各方立场、时间线。一条信号通常挂在一个技术方向上。</p>`)}
      ${sec("资料库和三层来源", `<p>agent 读过并引用的材料。来源按谁在说话分三层：</p>${dl(LAYERS.map(([, l, t]) => [l, esc(t) + "。"]))}`)}
      ${sec("深度和立场", dl([["深度", esc(GLOSS.深度)], ["立场", esc(GLOSS.立场)]]))}
      ${sec("哪些是 agent 写的", `<p>阶段、深度、立场和优先级都是 agent 写的词。标着「Atlas 改写」的卡片是模型把 agent 的原文改成好读的说法，只用原文里的事实，每张卡下面都能展开原文。${writers}</p>`)}
      ${sec("怎么和 agent 说话", `<p>每条信号和每个技术方向上都有「问 agent」。在 Claude 里点它会打开批注框，写下问题发给 Claude。别的环境里它会复制一条带编号的引用，贴给 agent 就行。</p><p>每条信号和每个方向都有固定链接，agent 可以直接打开，例如 <code>#signal-13</code>、<code>#topic-jepa</code>、<code>#person-lucas-beyer</code>。</p>`)}
    </div></div>`;
  }
  function vLog() {
    const days = Object.keys(G.journal || {}).sort().reverse();
    const runOf = (d) => RUNS.find((r) => r.date === d);
    const docs = [...days.map((d) => ({ id: d, t: `日志 ${d}`, m: runOf(d) ? `读了 ${runOf(d).read} 条${runOf(d).minutes ? `，用时 ${runOf(d).minutes} 分钟` : ""}` : "进来了什么、怎么读、改了什么", src: G.journal[d] })),
      { id: "watchlist", t: "信号 · agent 的完整观察清单", m: "含阅读队列、已放下的项和它的规则", src: WL.length ? watchlistDoc() : "" }, { id: "index", t: "图谱总览页", m: "agent 每次开工先读它", src: G.index }, { id: "candidates", t: "研究者候选", m: "名单外、持续产出一手判断的人", src: G.candidates }].filter((d) => d.src);
    const cur = docs.find((d) => d.id === S.id) || null;  // none picked, or "records": the run records
    const row = (d) => `<li><a class="row" href="${hashFor("log", d.id)}" aria-current="${d === cur}"><span class="t">${esc(d.t)}</span><span class="m">${esc(d.m)}</span></a></li>`;
    const list = `<li><a class="row" href="${hashFor("log", "records")}" aria-current="${!cur}"><span class="t">运行记录</span><span class="m">每次运行读了多少、查了多少、发没发信号</span></a></li><li class="grp">agent 自己写的原始记录</li>${docs.map(row).join("")}`;
    const body = cur ? String(cur.src).replace(/^#\s+.*\n/, "") : "";
    const title = cur ? ((String(cur.src).match(/^#\s+(.*)$/m) || [])[1] || cur.t) : "";
    return `<div class="desk" data-open="${S.id ? "true" : "false"}">
      <div class="desk-list"><div class="desk-head"><div class="top"><h1 class="h-page">运行</h1></div><p class="note">研究 agent 每跑一次读一天的新内容，再更新图谱。</p></div><ul class="rows">${list}</ul></div>
      <div class="desk-detail"><a class="back" href="${hashFor("log")}">‹ 运行</a>${cur ? `<article class="detail"><p class="rd-by">agent 原文，原样显示</p><h2 class="h-title">${inline(title)}</h2>${md(body, "")}</article>` : runsDoc()}</div></div>`;
  }

  // ---------- 图谱: replay steps ----------
  const LASTD = maxDate([AS_OF, ...O.map((o) => o.last)]).slice(0, 10) || AS_OF;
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
    const st = { step: LAST_STEP, sel: opts.object ?? null, anchor: null, person: opts.person || null, fam: null, hover: null, pick: null, playing: 0, color: opts.color || "group" };
    const hubs = M.hubs.map(([x, y, r], oi) => ({ oi, x, y, r, s0: Math.min(LAST_STEP, ...PTS.filter((p) => p.oi === oi).map((p) => p.s)) }));
    const anchors = M.anchors.map(([kind, key, oi, x, y]) => {
      const sig = kind === "signal" ? SG.find((s) => s.id === key) : null;
      return { kind, key, oi, x, y, s: sig ? stepOfDate(sig.date) : RUN_STEP, title: sig ? sig.title : WL[+key] ? wTitle(WL[+key]) : "" };
    });
    const GC = 24, grid = new Map();
    for (const p of PTS) { const g = Math.floor(p.x / GC) + "," + Math.floor(p.y / GC); if (!grid.has(g)) grid.set(g, []); grid.get(g).push(p); }
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement), g = (n) => cs.getPropertyValue(n).trim();
      colors = { f: FAMS.map((_, fi) => g("--f" + fi)), none: g("--fam-none"), st: Object.fromEntries(["sup", "neu", "dbt", "neg", "off", "none"].map((k) => [k, g("--st-" + k)])),
        bg: g("--map-bg"), ink: g("--map-ink"), halo: g("--map-halo"), edge: g("--map-edge"), dim: parseFloat(g("--map-dim")) || 0.16, font: getComputedStyle(document.body).fontFamily };
    };
    const famColor = (fi) => (fi >= 0 ? colors.f[fi] : colors.none);
    const ptColor = (p) => (st.color === "stance" ? colors.st[p.sc] : famColor(p.f));
    const toS = (x, y) => [(x - cam.x) * cam.k + W / 2, (y - cam.y) * cam.k + H / 2];
    const toW = (sx, sy) => [(sx - W / 2) / cam.k + cam.x, (sy - H / 2) / cam.k + cam.y];
    function fit(box, pad = 40) {
      const [x0, y0, x1, y1] = box, bottom = mini ? 0 : 84;
      cam.k = Math.max(0.3, Math.min(6, Math.min((W - pad * 2) / Math.max(40, x1 - x0), (H - pad * 2 - bottom) / Math.max(40, y1 - y0))));
      cam.x = (x0 + x1) / 2; cam.y = (y0 + y1) / 2 + bottom / 2 / cam.k;
    }
    const bboxOf = (list) => list.length ? [Math.min(...list.map((p) => p[0])) - 24, Math.min(...list.map((p) => p[1])) - 24, Math.max(...list.map((p) => p[0])) + 24, Math.max(...list.map((p) => p[1])) + 24] : M.bounds;
    function home() {
      if (st.sel !== null) { const h = hubs[st.sel]; return fit([h.x - h.r - 70, h.y - h.r - 50, h.x + h.r + 70, h.y + h.r + 50], 16); }
      if (st.person) { const list = PTS.filter((p) => p.ppl.includes(st.person)); if (list.length) return fit(bboxOf(list.flatMap((p) => { const h = hubs[p.oi]; return [[h.x - h.r, h.y - h.r], [h.x + h.r, h.y + h.r]]; })), mini ? 14 : 40); }
      fit(M.bounds, mini ? 10 : 24);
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
      let a = mini || p.s === st.step || p.at >= addDays(STEPS[st.step].at, -28) ? 1 : 0.3;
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
        const b = [lx - 3, ly - 1, lx + w + 3, ly + h + 1];
        if (b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2) continue;
        if (boxes.some((q) => !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]))) continue;
        boxes.push(b);
        ctx.lineWidth = 3.5; ctx.strokeStyle = colors.halo; ctx.lineJoin = "round"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
        ctx.strokeText(text, lx, ly + h / 2); ctx.fillStyle = o.color || colors.ink; ctx.fillText(text, lx, ly + h / 2);
        return true;
      }
      return false;
    }
    const hubDim = (h) => (st.sel !== null && h.oi !== st.sel) || (st.fam !== null && FAM_OF[h.oi] !== st.fam) || (st.person && !O[h.oi].people.includes(st.person));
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
        ctx.globalAlpha = (st.color === "stance" ? 0.07 : 0.14) * (hubDim(h) ? 0.35 : 1);
        g.addColorStop(0, st.color === "stance" ? colors.none : famColor(FAM_OF[h.oi])); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.fill();
      }
      // the agent's own links between object pages (上位 / 相关)
      ctx.globalAlpha = 1; ctx.strokeStyle = colors.edge; ctx.lineWidth = 1;
      for (const [i, j] of M.edges || []) {
        if (hubs[i].s0 > st.step || hubs[j].s0 > st.step) continue;
        const on = st.sel === i || st.sel === j;
        ctx.globalAlpha = st.sel !== null && !on ? 0.25 : on ? 1 : 0.7;
        const [ax, ay] = toS(hubs[i].x, hubs[i].y), [bx, by] = toS(hubs[j].x, hubs[j].y);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }
      // timeline entries: older first so new ones sit on top; hollow = title only
      for (const p of PTS) {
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
      // anchors: dashed ring = watchlist item (观察中), solid ring = signal, filled once its date is reached
      const boxes = [];
      for (const an of anchors) {
        if (an.s > st.step) continue;
        if (mini && st.sel !== null && an.oi !== st.sel) continue;
        const [sx, sy] = toS(an.x, an.y), on = st.anchor === an.kind + an.key, faded = (st.sel !== null && an.oi !== st.sel) || (st.anchor && !on);
        ctx.globalAlpha = faded ? 0.35 : 1;
        if (on || (st.hover && st.hover.an === an)) { const [hx, hy] = toS(hubs[an.oi].x, hubs[an.oi].y); ctx.strokeStyle = colors.ink; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = colors.bg; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = colors.ink; ctx.lineWidth = 1.6;
        if (an.kind === "watch") ctx.setLineDash([3, 2.5]);
        ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        if (an.kind === "signal") { ctx.fillStyle = colors.ink; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.fillStyle = colors.ink; ctx.font = `600 10px ${colors.font}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", sx, sy + 0.5); }
        if (on) { ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, 12.5, 0, Math.PI * 2); ctx.stroke(); }
        if (on && !mini) label(cut(an.title, 26), sx, sy, boxes, { bold: true, cands: [[14, 0, "left"], [-14, 0, "right"], [0, -18, "center"], [0, 18, "center"]] });
        ctx.globalAlpha = 1;
      }
      for (const an of anchors) { if (an.s > st.step) continue; const [sx, sy] = toS(an.x, an.y); boxes.push([sx - 10, sy - 10, sx + 10, sy + 10]); }
      // object labels at the hubs; the selected one first, then the larger ones
      const order = hubs.filter((h) => h.s0 <= st.step).sort((a, b) => (b.oi === st.sel) - (a.oi === st.sel) || O[b.oi].timeline.length - O[a.oi].timeline.length);
      for (const h of order) {
        if (mini && st.sel !== null && h.oi !== st.sel && Math.hypot(h.x - hubs[st.sel].x, h.y - hubs[st.sel].y) > 260) continue;
        const [sx, sy] = toS(h.x, h.y);
        ctx.globalAlpha = hubDim(h) ? 0.5 : 1;
        label(short(O[h.oi]), sx, sy, boxes, { bold: st.sel === h.oi, size: st.sel === h.oi ? 13 : 12, cands: [[0, 0, "center"], [0, -(h.r * cam.k) - 8, "center"], [0, h.r * cam.k + 8, "center"]] });
        ctx.globalAlpha = 1;
      }
      if (opts.onPaint) opts.onPaint(st);
    }
    function hit(sx, sy) {
      for (const an of anchors) { if (an.s > st.step) continue; const [ax, ay] = toS(an.x, an.y); if (Math.hypot(ax - sx, ay - sy) <= 11) return { an }; }
      const [wx, wy] = toW(sx, sy), ks = Math.sqrt(cam.k);
      let best = null, bd = Infinity;
      const cx = Math.floor(wx / GC), cy = Math.floor(wy / GC);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const p of grid.get(cx + dx + "," + (cy + dy)) || []) {
        if (alphaOf(p) < 0.2) continue;
        const [px, py] = toS(p.x, p.y), d = Math.hypot(px - sx, py - sy);
        if (d < Math.max(7, p.r * ks + 3) && d < bd) { bd = d; best = p; }
      }
      if (best) return { p: best };
      const h = hubs.find((q) => q.s0 <= st.step && Math.hypot(q.x - wx, q.y - wy) <= q.r + 6);
      return h ? { h } : null;
    }
    function tipFor(h) {
      if (h.an) { const w = h.an.kind === "watch" ? WL[+h.an.key] : null; return `<b>${esc(w ? "信号 " + w.num : "正式信号")}：${esc(cut(w ? wTitle(w) : h.an.title, 60))}</b>${w && wSum(w) ? `<br><span class="tm">${esc(cut(wSum(w), 110))}</span>` : ""}`; }
      if (h.p) { const e = h.p.e; return `<b>${esc(e.date || "")} · ${esc(cut(e.who, 40))}</b><br>${esc(cut(noIt(e.text), 150))}<br><span class="tm">${esc(short(O[h.p.oi]))}${e.depth ? " · " + esc(e.depth) : ""}${e.stances[0] ? " · " + esc(e.stances[0]) : ""}${e.title_only ? " · 只有题名" : ""}</span>`; }
      const o = O[h.h.oi]; return `<b>${esc(short(o))}</b><br><span class="tm">${o.state ? "圈内 " + esc(o.state) + " · " : ""}${o.outside ? "外部世界 " + esc(o.outside) + " · " : ""}时间线 ${o.timeline.length} 条</span>`;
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
      destroy() { ro.disconnect(); cancelAnimationFrame(raf); },
    };
  }

  // ---------- 图谱 page ----------
  let mapApi = null, playTimer = 0;
  function vMap() {
    const famCounts = FAMS.map((_, fi) => O.filter((o) => o.fam === fi).length);
    const fam = FAMS.map((f, fi) => famCounts[fi] ? `<li><button type="button" data-act="mfam" data-fi="${fi}" aria-pressed="false"${tipAttr(f.desc)}>${famDot(fi)}<span>${esc(f.label)}</span><span class="c">${famCounts[fi]}</span></button></li>` : "").join("");
    const stanceLeg = STANCE_KEYS.map(([k, l]) => `<li><span class="sw-dot s-${k}"></span>${esc(l)}</li>`).join("");
    const watch = M.anchors.map(([kind, key]) => `<li><button type="button" data-act="manchor" data-key="${esc(kind + key)}" aria-pressed="false"><span class="ring${kind === "watch" ? " dash" : ""}"></span><span>${esc(kind === "watch" ? (WL[+key] ? wTitle(WL[+key]) : "") : (SG.find((s) => s.id === key) || {}).title)}</span></button></li>`).join("");
    const people = [...P].sort((a, b) => a.name.localeCompare(b.name)).filter((p) => p.onTimeline.length).map((p) => `<option value="${esc(p.id)}">${esc(p.name)}（${p.onTimeline.length}）</option>`).join("");
    const bars = STEP_COUNTS.map((n, i) => `<rect x="${i}" y="${20 - Math.min(20, 3 + n * 1.4)}" width="0.72" height="${Math.min(20, 3 + n * 1.4)}" class="${i <= RUN_STEP && i >= STEP_OF[keyOf(DAYCUT)] ? "rec" : ""}"></rect>`).join("");
    return `<div class="map-page"><div class="map-col">
      <div class="map-stage" id="mapStage">
        <div class="map-top"><p class="map-title" id="mapTitle"><b>语义图谱</b></p>
          <div class="zoom"><button type="button" class="icon-btn" data-act="zin" aria-label="放大">+</button><button type="button" class="icon-btn" data-act="zout" aria-label="缩小">−</button><button type="button" class="icon-btn" data-act="zfit" aria-label="复位">⟲</button></div></div>
        <div class="replay"><button type="button" class="play" data-act="mplay" aria-label="回放"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" id="playIcon"><path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor"/></svg></button>
          <span class="day" id="mapDay" aria-live="polite"></span>
          <div class="track"><svg class="hist" viewBox="0 0 ${STEPS.length} 20" preserveAspectRatio="none" aria-hidden="true">${bars}</svg><input type="range" id="mapRange" min="0" max="${LAST_STEP}" value="${LAST_STEP}" aria-label="回放到哪一步"></div>
          <span class="hint">远处按年，近两年按月，最近 45 天按天</span></div>
      </div>
      ${progress()}</div>
      <aside class="map-rail" aria-label="选中的内容和图例">
        <div id="mapPick"></div>
        <section class="sec" id="mapIntro"><p class="note">点一个圆盘，这里显示这个技术方向写了什么，下面的进展会跳到它那一行。虚线圈是信号，点它看是哪一条。</p></section>
        <section class="sec"><h2 class="sec-h">颜色</h2><div class="seg" role="group" aria-label="颜色表示什么"><button type="button" data-act="mcolor" data-c="group" aria-pressed="true">分组</button><button type="button" data-act="mcolor" data-c="stance" aria-pressed="false">立场</button></div>
          <ul class="fam-list" id="legGroup">${fam}</ul><ul class="st-leg" id="legStance" hidden>${stanceLeg}</ul>
          <p class="note" id="legNote">按主题分组上色。</p></section>
        <section class="sec"><h2 class="sec-h">信号 <small>点一下看它挂在哪个方向上</small></h2><ul class="rail-sigs">${watch}</ul></section>
        <section class="sec"><h2 class="sec-h">只看一个人</h2><select id="mapPerson" class="btn" style="width:100%"><option value="">全部研究者</option>${people}</select></section>
        <details class="sec-d"><summary>这张图怎么画的</summary><p class="note">每个圆盘是研究 agent 的一个技术方向页。圆盘里的每个点是这个方向时间线上的一条：大小是深度，空心是只有题名。灰线是 agent 在技术方向页里写的上位 / 相关链接。虚线圈是 agent 还在观察的信号，实心圈是它正式发出的信号。研究者不是节点。</p>
          <p class="note">位置由 agent 写的链接、同一批研究者、共同证据、名称和定义的用词决定，再加同一颜色分组的轻微吸引，用 SMACOF 排一次，回放时不动。颜色分组是 Atlas 定的，不是 agent 的判断。</p></details>
      </aside></div>`;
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
  function progress() {
    const recent = (o) => o.timeline.filter((t) => t.date && PT(t.date) >= P_MID).length;
    const rows = [...O].sort((a, b) => recent(b) - recent(a) || b.last.localeCompare(a.last));
    const ticks = [["2024", "2024-01-01"], ["2025", "2025-01-01"], ["2026", "2026-01-01"]].filter(([, d]) => PT(d) < P_MID)
      .concat([0, 1, 2, 3].map((k) => { const t = new Date(P_MID + k * 30 * DAY); return [`${t.getMonth() + 1} 月`, t.toISOString().slice(0, 10)]; }));
    const dot = (o, t, ti) => {
      const di = DEPTHS.indexOf(t.depth), r = 6 + Math.max(0, di) * 1.5;
      return `<button type="button" class="pd${t.title_only ? " hollow" : ""}" data-act="mdot" data-oi="${o.i}" data-ti="${ti}" data-s="${stepOfDate(t.date)}" aria-label="${esc(t.date)} ${esc(cut(plain(t.who), 40))}" style="left:${PX(t.date).toFixed(2)}%;width:${r}px;height:${r}px"${tipAttr(`${t.date} · ${plain(t.who)}${t.depth ? " · " + t.depth : ""} — ${plain(t.text).slice(0, 90)}`)}></button>`;
    };
    const row = (o) => `<li data-oi="${o.i}"><button type="button" class="pl" data-act="mrow" data-oi="${o.i}">${famDot(o.fam)}<span>${esc(short(o))}</span></button>
      <div class="pt" style="--c:${o.fam >= 0 ? `var(--f${o.fam})` : "var(--fam-none)"}">${hot(o.state, o.outside) ? `<span class="pw" style="left:60%"></span>` : ""}${o.timeline.map((t, ti) => (t.date ? dot(o, t, ti) : "")).join("")}</div>
      <span class="pn num">${recent(o) || ""}</span></li>`;
    return `<section class="prog" aria-label="各技术方向的进展">
      <div class="prog-head"><h2 class="sec-h">进展 <small>每行一个技术方向，每个点是它时间线上的一条，点越大投入越深；按近 90 天的动静排</small></h2></div>
      <div class="prog-axis"><span></span><div class="pt">${ticks.map(([l, d]) => `<span class="tk${l === "2024" ? " old" : ""}" style="left:${PX(d).toFixed(2)}%">${l}</span>`).join("")}<span class="tk old" style="left:0">更早</span><i class="pnow" id="progNow"></i></div><span class="pn">近 90 天</span></div>
      <ul class="prog-rows">${rows.map(row).join("")}</ul>
      <p class="note">点一行，上面的图会转到这个方向；点一个点，右边显示这一条写了什么。橙色底的那段：这个方向在前瞻窗口里，研究圈已经在动、外面还很少讲。竖线跟着上面的回放走。</p></section>`;
  }
  function stopPlay() {
    if (playTimer) { clearInterval(playTimer); playTimer = 0; }
    if (mapApi) mapApi.st.playing = 0;
    const ic = $("#playIcon"); if (ic) ic.innerHTML = '<path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor"/>';
  }
  function play(from) {
    stopPlay();
    if (!mapApi) return;
    mapApi.st.playing = 1;
    setMapStep(from);
    const ic = $("#playIcon"); if (ic) ic.innerHTML = '<path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor"/>';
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
      const li = st.sel !== null ? document.querySelector(`.prog-rows li[data-oi="${st.sel}"]`) : null, box = $(".prog");
      if (li && box && box.scrollHeight > box.clientHeight + 1) { const a = li.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.top < b.top + 44 || a.bottom > b.bottom) box.scrollTop += a.top - b.top - 64; }
    }
    let t = `<b>语义图谱</b> · ${O.length} 个技术方向 · ${n} 条时间线 · 到 ${esc(STEPS[st.step].label)}`;
    if (st.sel !== null) t = `<b>${esc(short(O[st.sel]))}</b> · ${PTS.filter((p) => p.oi === st.sel && p.s <= st.step).length} 条时间线`;
    $("#mapTitle").innerHTML = t;
    document.querySelectorAll('[data-act="mfam"]').forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.fi === st.fam)));
    document.querySelectorAll('[data-act="manchor"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.key === st.anchor)));
    document.querySelectorAll('[data-act="mcolor"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === st.color)));
    const lg = $("#legGroup"), ls = $("#legStance"), ln = $("#legNote");
    if (lg) { lg.hidden = st.color !== "group"; ls.hidden = st.color !== "stance"; ln.textContent = st.color === "group" ? "按主题分组上色。" : "立场是 agent 在每一条上写的词，没写的是浅灰。"; }
  }
  function pickCard(h, quiet) {
    const box = $("#mapPick"); if (!box) return;
    const intro = $("#mapIntro");
    if (!h) { box.innerHTML = ""; if (intro) intro.hidden = false; return; }
    if (intro) intro.hidden = true;
    let body = "";
    if (h.p) {
      const e = h.p.e, o = O[h.p.oi];
      body = `<p class="rd-by">时间线上的一条 · ${esc(e.date || "日期不明")}</p><h3 class="pick-t">${esc(cut(e.who, 60))}</h3><div class="meta">${objLink(o)}${ladder(e.depth, e.depth_raw)}${stanceChip(e.stances, e.stance_raw)}</div><p class="x">${itx(e.text)}</p>${e.links.length ? `<p class="links">${e.links.map((l) => linkHtml(l.text, l.url, "objects")).join(" ")}</p>` : ""}`;
    } else if (h.an) {
      const w = h.an.kind === "watch" ? WL[+h.an.key] : null, s = h.an.kind === "signal" ? SG.find((x) => x.id === h.an.key) : null;
      const c = w && rdOf(w);
      body = w ? `<p class="rd-by">信号 ${esc(w.num)} · ${esc(priOf(w))}</p><h3 class="pick-t">${esc(wTitle(w))}</h3>${c ? `<p class="x">${esc(str(c.summary))}</p>${str(c.why) ? `<h4 class="rd-h">为什么值得关注</h4><p class="x">${esc(c.why)}</p>` : ""}` : w.fields["当前"] ? md(w.fields["当前"], "") : ""}<p><a class="btn primary" href="${hW(w)}">看全文</a></p>`
        : `<p class="rd-by">信号</p><h3 class="pick-t">${esc(s.title)}</h3><p><a class="btn primary" href="${hashFor("watch", s.id)}">看信号</a></p>`;
    } else {
      const o = O[h.h.oi];
      const ws = o.watch.map((k) => WL[k]).filter((w) => w.active);
      const recent = o.timeline.filter((t) => t.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
      body = `<p class="rd-by">技术方向</p><h3 class="pick-t">${esc(short(o))}</h3>${short(o) !== o.title ? `<p class="note">${esc(o.title)}</p>` : ""}
        ${o.state || o.outside ? `<div class="meta">${o.state ? stateChip(o) : ""}${o.outside ? outChip(o) : ""}</div>` : ""}
        ${oLine(o) ? `<p class="x">${inline(oLine(o), "objects")}</p>` : ""}
        <dl class="kv1">${o.state_text ? `<div><dt>研究圈内</dt><dd>${inline(o.state_text, "objects")}</dd></div>` : ""}${o.outside_text ? `<div><dt>外部世界</dt><dd>${inline(o.outside_text, "objects")}</dd></div>` : ""}</dl>
        ${ws.length ? `<h4 class="rd-h">挂在这里的信号</h4><ul class="plain">${ws.map((w) => `<li><a href="${hW(w)}">${esc(wTitle(w))}</a></li>`).join("")}</ul>` : ""}
        ${recent.length ? `<h4 class="rd-h">最近几条</h4><ul class="plain recent">${recent.map((t) => `<li><span class="num muted">${esc(t.date)}</span> ${esc(cut(t.who, 40))}：${esc(cut(noIt(t.text), 90))}</li>`).join("")}</ul>` : ""}
        <p><a class="btn primary" href="${hO(o)}">打开方向页</a></p>`;
    }
    box.innerHTML = `<div class="card pick"><button type="button" class="icon-btn close" data-act="mclose" aria-label="关闭">×</button>${body}</div>`;
    const rail = $(".map-rail");
    if (rail) rail.scrollTop = 0;
    if (!quiet && matchMedia("(max-width: 900px)").matches) {  // one column: bring the card up, keep a strip of the map above it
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
  function renderChrome() {
    document.querySelectorAll(".nav a").forEach((a) => { if (a.dataset.tab === S.v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const help = document.querySelector(".hd-help"); if (help) { if (S.v === "help") help.setAttribute("aria-current", "page"); else help.removeAttribute("aria-current"); }
    $("#sigCount").textContent = SG.length ? String(SG.length) : "";
    const asOf = $("#asOf"); if (asOf) asOf.textContent = "截至 " + AS_OF;
  }
  let lastV = null;
  function render(soft) {
    renderChrome();
    stopPlay();
    if (mapApi) { mapApi.destroy(); mapApi = null; }
    const keep = soft ? view.scrollTop : 0;
    const oldList = view.querySelector(".desk-list"), listTop = oldList && lastV === S.v ? oldList.scrollTop : 0;
    view.innerHTML = S.v === "overview" ? vOverview() : S.v === "objects" ? vObjects() : S.v === "watch" ? vWatch() : S.v === "people" ? vPeople() : S.v === "log" ? vLog() : S.v === "help" ? vHelp() : vMap();
    view.classList.toggle("full", S.v === "map" || S.v === "log" || (S.v === "watch" && !sigPage()));
    view.scrollTop = keep;
    const list = view.querySelector(".desk-list");
    if (list) {  // a desk keeps its list where it was, and shows the open row
      list.scrollTop = listTop;
      const cur = list.querySelector('.row[aria-current="true"]');
      const head = list.querySelector(".desk-head"), off = (head ? head.offsetHeight : 0) + 12;
      if (cur) { const a = cur.getBoundingClientRect(), b = list.getBoundingClientRect(); if (a.top < b.top + off || a.bottom > b.bottom) list.scrollTop += a.top - b.top - off; }
    }
    lastV = S.v;
    if (S.v === "map") mountMap();
    mountMinis();
    hideTip();
  }

  // ---------- 问 agent: inside claude.ai the page can open Claude's own comment composer on an item ----------
  let COMMENTS = null;
  try { if (window.claude && typeof window.claude.use === "function") window.claude.use("comments").then((c) => { COMMENTS = c && typeof c.openComposer === "function" ? c : null; }, () => {}); } catch (e) { /* not in Claude: the button copies a reference */ }

  // ---------- events ----------
  window.addEventListener("hashchange", () => { readHash(); render(); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b) {
      const act = b.dataset.act, st = mapApi && mapApi.st;
      if (act === "bpri") { const box = $("#board"); if (box) box.dataset.pri = b.dataset.p; b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); return; }
      if (act === "ofilter") location.hash = hashFor("objects", null, b.dataset.f === "all" ? {} : { f: b.dataset.f });
      else if (act === "cite") {
        const ref = { kind: b.dataset.kind, id: b.dataset.id, title: b.dataset.title, run: G.label, hash: b.dataset.hash };
        const text = `[Atlas ${G.label} · ${ref.kind === "signal" ? "信号" : "技术方向"} ${ref.id}] ${ref.title}`;
        const say = (t) => { b.textContent = t; setTimeout(() => { b.textContent = "问 agent"; }, 2200); };
        const copy = () => {  // no composer here: hand the host harness, and the clipboard, a reference the agent can resolve
          if (window.parent !== window) window.parent.postMessage({ type: "atlas.cite", ref, text }, "*");
          const done = () => say("已复制引用，贴给 agent");
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
        };
        // in Claude: the shell's own composer, anchored on the item's handle ("信号 13") so the agent knows which item is meant
        if (COMMENTS) COMMENTS.openComposer({ element: b.parentElement.querySelector(".handle") || b }).then((r) => { if (!r || !r.opened) copy(); }, () => { COMMENTS = null; copy(); });
        else copy();
      }
      else if (act === "mine") { toggleMine(b.dataset.k, b.dataset.id); render(true); }
      else if (act === "verdict") { const cur = (VERD[b.dataset.id] || {}).v; if (cur === b.dataset.v) delete VERD[b.dataset.id]; else VERD[b.dataset.id] = { v: b.dataset.v, at: new Date().toISOString() }; store("atlas-verdicts-v2", VERD); render(true); }
      else if (act === "writer") { WRITER = b.dataset.w; store("atlas-writer", WRITER); render(true); }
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
        if (an && st.anchor) { st.sel = null; mapApi.home(); setMapStep(LAST_STEP); }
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
  document.addEventListener("input", (e) => {
    if (e.target.id === "mapRange") { stopPlay(); setMapStep(+e.target.value); }
    else if (e.target.id === "q") renderResults();
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "mapPerson" && mapApi) { mapApi.st.person = e.target.value || null; mapApi.st.sel = null; mapApi.home(); mapApi.draw(); updateMapChrome(); }
  });
  view.addEventListener("pointermove", (e) => {
    const el = e.target.closest("[data-tip]");
    if (el) { showTip(esc(el.dataset.tip), e.clientX, e.clientY); return; }
    if (!e.target.closest("canvas")) hideTip();
  });
  view.addEventListener("pointerleave", hideTip);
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
  // What a host (a harness panel, or an agent driving the page) can do: open any plain address, ask where the reader is,
  // and list the signals with the level and stage shown on the page. Addresses are the plain names of the routing table.
  window.Atlas = {
    run: G.label,
    open: (a, id, extra) => {
      if (VIEWS.includes(a)) location.hash = hashFor(a, id, extra || {});
      else if (typeof a === "string" && parseHash(a).get("v")) location.hash = "#" + a.replace(/^#/, "");
    },
    state: () => {
      const w = S.v === "watch" ? ACTIVE.find((x) => x.num === S.q.get("n")) || (S.q.get("w") && WL[+S.q.get("w")] && WL[+S.q.get("w")].active ? WL[+S.q.get("w")] : null) : null;
      const id = w ? w.num : S.v === "watch" ? (SG.find((x) => x.id === S.id) || {}).id : S.v === "objects" ? (OI[S.id] !== undefined ? S.id : null) : S.v === "people" ? (PI[S.id] !== undefined ? S.id : null) : null;
      return { view: PLAIN[S.v], item: id ? ITEM[S.v] + id : null, run: G.label };
    },
    signals: () => [...SG.map((x) => ({ address: "signal-" + x.id, title: x.title, level: "formal" })),
      ...ACTIVE.map((w) => ({ address: "signal-" + w.num, title: wTitle(w), level: w.pri, inside: w.st.in, outside: w.st.out, window: hot(w.st.in, w.st.out) }))],
  };
  window.addEventListener("message", (e) => { const d = e.data || {}; if (d.type === "atlas.open") window.Atlas.open(d.v, d.id, d.extra); });
  const tell = () => { if (window.parent !== window) window.parent.postMessage({ type: "atlas.view", state: window.Atlas.state() }, "*"); };
  window.addEventListener("hashchange", tell); tell();

  // ---------- search: ⌘K or / ----------
  const sw = $("#switcher"), qi = $("#q"), res = $("#results");
  let swSel = 0, swItems = [];
  function openSwitcher() { sw.hidden = false; qi.value = ""; renderResults(); qi.focus(); }
  function closeSwitcher() { sw.hidden = true; }
  const ALL = [
    ...O.map((o) => ({ label: short(o), kind: "技术方向" + (o.state ? " · " + o.state : ""), h: hO(o), k: (short(o) + " " + o.title + " " + o.id + " " + (o.index ? o.index.line : "")).toLowerCase() })),
    ...P.map((p) => ({ label: p.name, kind: "研究者 · " + p.roles.join(" / "), h: hP(p), k: (p.name + " " + p.handle + " " + p.id + " " + (p.aka || []).join(" ")).toLowerCase() })),
    ...ACTIVE.map((w) => ({ label: wTitle(w), kind: "信号 · " + priOf(w), h: hW(w), k: (wTitle(w) + " " + w.title + " " + wSum(w) + " " + w.objects.join(" ")).toLowerCase() })),
    ...SG.map((s) => ({ label: s.title, kind: "信号 · " + (s.date || ""), h: hashFor("watch", s.id), k: (s.title + " " + (s.objects || []).join(" ")).toLowerCase() })),
  ];
  function renderResults() {
    const q = qi.value.trim().toLowerCase();
    swItems = (q ? ALL.filter((x) => x.k.includes(q)) : ALL.filter((x) => x.kind.startsWith("技术方向"))).slice(0, 12);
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
      } else if (e.key === "Enter" && swItems[swSel]) { location.hash = swItems[swSel].h; closeSwitcher(); }
      return;
    }
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSwitcher(); }
    if (S.v === "map" && mapApi && e.key === " " && document.activeElement.tagName !== "INPUT") { e.preventDefault(); if (playTimer) stopPlay(); else play(mapApi.st.step >= LAST_STEP ? 0 : mapApi.st.step); }
  });

  readHash();
  render();
})();
