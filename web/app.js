/* Atlas v0.5: reads the research agent's own graph (people pages, object pages, watchlist, signals, journal).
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
    圈内状态: "整个研究圈对这个对象到了哪一步：刚出现 / 扩散中 / 已成默认 / 退潮。agent 看完全圈的材料后判。",
    外部世界: "媒体、分析师和市场讲到哪一步：未见 / 刚开始 / 已广泛。只限当前覆盖的来源。",
    深度: "一个人在这件事上花了多少真实精力：顺口一提 / 给出看法 / 亲自测过 / 正在做 / 发了论文或代码。",
    立场: "支持 / 质疑 / 否定 / 探索 / 告知 / 跑题。关注不等于看好。",
    观察清单: "还够不上信号、但值得继续看的事。agent 写明现在到哪、还差什么证据、什么会改变判断。",
    信号: "读者现在就该去跟进的变化。agent 要写清六件事：是什么、为什么值得看、证据（至少两条一手，原话已核）、全局位置、把握和怎么会错、接下来盯什么。",
  };
  const ID_RX = /^(x|bsky|arxiv|gh|blog|hf|lab|rel|a|t|h):/;
  const idTip = (id) => (PREFIX[id.split(":")[0]] || "来源") + "。编号 " + id + "，和档案里的相同";

  // ---------- data ----------
  const O = G.objects, P = G.people, WL = G.watchlist || [], SG = G.signals || [];
  const OI = Object.fromEntries(O.map((o, i) => [o.id, i])), PI = Object.fromEntries(P.map((p, i) => [p.id, i]));
  const FAMS = M.families || [], FAM_OF = O.map((o, i) => (M.fam && M.fam[i] !== undefined ? M.fam[i] : -1));
  const short = (o) => (o.index && o.index.short) || o.title;
  const RUN_DATE = ((G.label || "").match(/\d{4}-\d{2}-\d{2}/) || [""])[0];
  const IS_BOOT = /^boot/.test(G.label || "");
  const RUN_NAME = IS_BOOT ? "冷启动（打底）" : "逐日运行";
  const maxDate = (a) => a.filter(Boolean).reduce((m, d) => (d > m ? d : m), "");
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
  const TL_TOTAL = O.reduce((n, o) => n + o.timeline.length, 0);

  // what the user marks in this browser: my picks (我的自选) and verdicts on the agent's signals
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep in memory */ } };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const MINE = Object.assign({ o: [], p: [] }, load("atlas-mine-v1", {}));
  const VERD = load("atlas-verdicts-v2", {});
  const VL = { tp: "真信号", fp: "误报", unsure: "待核实" };
  const mine = (k, id) => MINE[k].includes(id);
  function toggleMine(k, id) { MINE[k] = mine(k, id) ? MINE[k].filter((x) => x !== id) : [...MINE[k], id]; store("atlas-mine-v1", MINE); }

  // ---------- routing ----------
  const VIEWS = ["overview", "objects", "watch", "people", "map", "log"];
  const S = { v: "overview", id: null, f: "all", o: null, p: null };
  function readHash() {
    const q = new URLSearchParams(location.hash.slice(1));
    S.v = VIEWS.includes(q.get("v")) ? q.get("v") : "overview";
    S.id = q.get("id"); S.f = q.get("f") || "all"; S.o = q.get("o"); S.p = q.get("p");
  }
  const hashFor = (v, id, extra = {}) => "#" + new URLSearchParams(Object.assign({ v }, id ? { id } : {}, extra)).toString();
  const hO = (o) => hashFor("objects", o.id), hP = (p) => hashFor("people", p.id);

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
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"${id ? ` class="cite" data-tip="${esc(idTip(text))}"` : ""}>${esc(text)}</a>`;
    }
    const r = /\.md(#.*)?$/.test(url) ? routeFor(url, base) : null;
    return r ? `<a href="${r}">${esc(text)}</a>` : esc(text);
  }
  const INL = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+?)\*\*|\*([^*\s][^*\n]*?)\*/g;
  function inline(src, base) {
    src = String(src ?? "");
    const rx = new RegExp(INL.source, "g");
    let out = "", last = 0, m;
    while ((m = rx.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1] !== undefined) out += linkHtml(m[1], m[2], base);
      else if (m[3] !== undefined) out += ID_RX.test(m[3]) ? `<code class="id" data-tip="${esc(idTip(m[3]))}">${esc(m[3])}</code>` : `<code>${esc(m[3])}</code>`;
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
  const famName = (fi) => (fi >= 0 && FAMS[fi] ? FAMS[fi].label : "未分组");
  const tipAttr = (t) => ` data-tip="${esc(t)}"`;
  const levelChip = (word, text, kind) => word
    ? `<span class="chip lv"${tipAttr(kind + "：" + (text || word))}>${pie(word)}${esc(word)}</span>`
    : `<span class="chip ghost"${tipAttr(kind + "：" + (text || "没写") + "（不是单个固定词，看原文）")}>见原文</span>`;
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
  function vOverview() {
    const idx = G.index || "";
    const cell = (s, x) => {
      const list = O.filter((o) => (o.state || null) === s && (o.outside || null) === x);
      return `<td class="${hot(s, x) ? (list.length ? "hot" : "hot-empty") : ""}">${list.map((o) => `<a href="${hO(o)}" class="mchip">${famDot(o.fam)}${esc(short(o))}</a>`).join("")}</td>`;
    };
    const matrix = `<div class="scroll-x"><table class="matrix"><thead><tr><th scope="col"><span class="muted">圈内 ↓ · 外部 →</span></th>${MATRIX_COLS.map((x) => `<th scope="col"${tipAttr(GLOSS.外部世界)}>${x ? `${pie(x)}${esc(x)}` : "见原文"}</th>`).join("")}</tr></thead>
      <tbody>${MATRIX_ROWS.map((s) => `<tr><th scope="row"${tipAttr(GLOSS.圈内状态)}>${s ? `${pie(s)}${esc(s)}` : "见原文"}</th>${MATRIX_COLS.map((x) => cell(s, x)).join("")}</tr>`).join("")}</tbody></table></div>`;
    const high = WL.map((w, k) => ({ w, k })).filter(({ w }) => /高优先/.test(w.group)).slice(0, 6);
    const watchRows = (high.length ? high : WL.slice(0, 6).map((w, k) => ({ w, k }))).map(({ w, k }) => `<li><a href="${hashFor("watch", null, { w: k })}" class="t">${esc(w.title)}</a>
      <div class="m">${w.objects.map((id) => OI[id] !== undefined ? objLink(O[OI[id]]) : "").join(" ")}</div>
      ${w.fields["下一触发"] ? `<p class="x"><span class="lab">下一触发</span>${inline(cut(w.fields["下一触发"], 150))}</p>` : ""}</li>`).join("");
    const mineO = MINE.o.filter((id) => OI[id] !== undefined).map((id) => O[OI[id]]), mineP = MINE.p.filter((id) => PI[id] !== undefined).map((id) => P[PI[id]]);
    const cands = (G.candidates || "").match(/^##\s+(.+)$/gm) || [];
    const keyHead = (String(idx || "").match(/^##\s+(.*最重要.*)$/m) || [])[1];
    return `<div class="page">
      <div class="main">
        <section class="sec">
          <div class="title-row"><div class="l"><h1 class="h-page">概览</h1><p class="sub">研究 agent 的图谱 · ${esc(RUN_NAME)} · 截至 ${esc(AS_OF)}${G.generated ? ` · 展示页更新于 ${esc(G.generated)}` : ""}</p></div></div>
          <dl class="figs"><div><dt>对象</dt><dd>${O.length}</dd></div><div><dt>研究者</dt><dd>${P.length}</dd></div><div><dt${tipAttr(GLOSS.观察清单)}>观察清单</dt><dd>${WL.length}</dd></div><div><dt${tipAttr(GLOSS.信号)}>信号</dt><dd>${SG.length}</dd></div><div><dt>时间线条目</dt><dd>${TL_TOTAL}</dd></div></dl>
        </section>
        <section class="sec card lead-card"><h2 class="sec-h">这一次运行的结论 <small>研究 agent 写的</small></h2>${md(sectionOf(idx, /审查结论/), "")}</section>
        ${keyHead ? `<section class="sec card"><h2 class="sec-h">${esc(keyHead)} <small>研究 agent 写的</small></h2>${md(sectionOf(idx, keyHead), "")}</section>` : ""}
        <section class="sec"><div class="sec-head"><h2 class="sec-h">圈内 × 外部 <small>每个对象页开头的两个判断</small></h2></div>
          ${matrix}
          <p class="note">高亮的格子是「圈内已经在动、外面还很少讲」。圈内状态和外部世界都取 agent 在对象页写的第一句；那句写成复合判断（比如分层、分阶段）的，放在「见原文」，点进对象页看全文。</p></section>
        <section class="sec"><div class="sec-head"><h2 class="sec-h">观察清单 · 高优先</h2><a class="more" href="${hashFor("watch")}">全部 ${WL.length} 条</a></div><ul class="wlist">${watchRows}</ul></section>
      </div>
      <aside class="aside">
        ${mineO.length || mineP.length ? `<section class="card"><h3>我的自选</h3><ul class="plain">${mineO.map((o) => `<li>${objLink(o)}</li>`).join("")}${mineP.map((p) => `<li><a href="${hP(p)}">${esc(p.name)}</a></li>`).join("")}</ul></section>` : ""}
        <section class="card"><h3>下一次运行先做 <small class="muted">agent 写给自己的</small></h3>${md(sectionOf(idx, "下一次运行先做"))}</section>
        <section class="card flat"><h3>数据边界 <small class="muted">agent 写的</small></h3>${md(sectionOf(idx, "数据边界"))}</section>
        ${cands.length ? `<section class="card"><h3>研究者候选 <small class="muted">agent 建议，等你确认</small></h3><ul class="plain">${cands.map((h) => `<li>${esc(h.replace(/^##\s+/, ""))}</li>`).join("")}</ul><p style="margin-top:8px"><a class="more" href="${hashFor("log", "candidates")}">看依据</a></p></section>` : ""}
        <section class="card flat"><h3>这些词是什么意思</h3><dl class="gloss">${["圈内状态", "外部世界", "深度", "立场"].map((k) => `<div><dt>${k}</dt><dd>${esc(GLOSS[k])}</dd></div>`).join("")}</dl><p class="note" style="margin-top:8px">全部字段的定义在研究 agent 展示页的「概念和字段」。这里只显示 agent 写下的词，Atlas 自己不判断。</p></section>
      </aside></div>`;
  }

  // ---------- 对象 ----------
  const stateKey = (o) => (o.state ? STATES.indexOf(o.state) : STATES.length);
  function vObjects() {
    if (S.id && OI[S.id] !== undefined) return objectPage(O[OI[S.id]]);
    const counts = { all: O.length }; MATRIX_ROWS.forEach((s) => { counts[s || "原文"] = O.filter((o) => (o.state || null) === s).length; });
    const f = S.f in counts ? S.f : "all";
    const list = O.filter((o) => f === "all" || (o.state || null) === (f === "原文" ? null : f))
      .sort((a, b) => stateKey(a) - stateKey(b) || b.last.localeCompare(a.last));
    const seg = ["all", ...STATES, "原文"].filter((k) => k === "all" || counts[k]).map((k) => `<button type="button" data-act="ofilter" data-f="${k}" aria-pressed="${f === k}">${k === "all" ? "全部" : k === "原文" ? "见原文" : k} <span>${counts[k]}</span></button>`).join("");
    const rows = list.map((o) => `<tr class="click" data-href="${hO(o)}"><th scope="row"><a href="${hO(o)}" class="olink">${famDot(o.fam)}<span>${esc(short(o))}</span></a>${o.index ? `<span class="t2 clamp">${inline(plain(o.index.line))}</span>` : ""}</th>
      <td>${stateChip(o)}</td><td class="hide-n">${outChip(o)}</td><td class="r num">${o.timeline.length}</td><td class="num hide-n">${esc(o.last || "—")}</td><td class="r num hide-n">${o.people.length || ""}</td></tr>`).join("");
    return `<div class="page single"><div class="main">
      <section class="sec"><div class="title-row"><div class="l"><h1 class="h-page">对象</h1><p class="sub">一个对象是一个具体到工程细节的技术做法，是图谱的基本单位。${O.length} 个对象页都由研究 agent 写，按圈内状态排。</p></div><div class="seg" role="group" aria-label="按圈内状态筛选">${seg}</div></div>
      <div class="scroll-x"><table class="tbl"><thead><tr><th scope="col">对象 · agent 的一句话</th><th scope="col"${tipAttr(GLOSS.圈内状态)}>圈内</th><th scope="col" class="hide-n"${tipAttr(GLOSS.外部世界)}>外部</th><th scope="col" class="r">时间线</th><th scope="col" class="hide-n">最近一条</th><th scope="col" class="r hide-n">名单内研究者</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">颜色点是图谱上的颜色分组（${FAMS.map((f, fi) => `${famDot(fi)}${esc(f.label)}`).join("、")}）。分组是 Atlas 暂定的，只为上色，不是 agent 的判断。</p></section></div></div>`;
  }
  const OBJ_SECTIONS = [["工程上是什么", "工程上是什么"], ["值得盯的参数", "值得盯的参数"], ["涉及机构", "涉及机构"], ["上位 / 相关对象", "上位 / 相关对象"], ["证据限制", "证据限制"]];
  function objectPage(o) {
    const f = o.fields;
    const tl = o.timeline.map((t) => `<li class="${t.title_only ? "to" : ""}">
        <div class="m"><span class="d num">${esc(t.date || "日期不明")}</span><span class="who">${esc(t.who || "")}</span>${ladder(t.depth, t.depth_raw)}${stanceChip(t.stances, t.stance_raw)}${t.title_only ? `<span class="chip ghost"${tipAttr("只有题名或空正文，agent 不据此判断")}>只有题名</span>` : ""}</div>
        <p class="x">${esc(t.text)}</p>${t.links.length ? `<p class="links">${t.links.map((l) => linkHtml(l.text, l.url, "objects")).join(" ")}</p>` : ""}${t.more.length ? `<ul class="more-l">${t.more.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</li>`).join("");
    const extra = Object.entries(o.sections || {}).filter(([, body]) => body.trim()).map(([k, body]) => `<details class="sec-d" open><summary>${esc(k)}</summary>${md(body, "objects")}</details>`).join("");
    const people = o.people.map((pid) => P[PI[pid]]).map((p) => {
      const a = p.attention.find((x) => (x.objects || []).includes(o.id));
      return `<li><a href="${hP(p)}">${esc(p.name)}</a>${a ? `<span class="m">${ladder(a.depth, a.depth_raw)}${stanceChip(a.stances, a.stance_raw)}</span>` : `<span class="m muted small">出现在时间线上</span>`}</li>`;
    }).join("");
    const watch = o.watch.map((k) => watchCard(WL[k], k, true)).join("");
    const rel = o.related.filter((id) => OI[id] !== undefined).map((id) => `<li>${objLink(O[OI[id]])}</li>`).join("");
    const nSt = o.timeline.length - o.counts.none;
    return `<div class="page"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("objects")}">对象</a><span>/</span><span>${esc(short(o))}</span></nav>
      <section class="sec">
        <div class="title-row"><div class="l"><h1 class="h-title">${esc(o.title)}</h1></div>
          <button type="button" class="btn" data-act="mine" data-k="o" data-id="${esc(o.id)}" aria-pressed="${mine("o", o.id)}">${mine("o", o.id) ? "★ 已加自选" : "☆ 加入我的自选"}</button></div>
        <div class="meta">${stateChip(o)}${outChip(o)}<span class="muted small">${famDot(o.fam)} 图上分组：${esc(famName(o.fam))}（Atlas 暂定）</span><a class="small" href="${hashFor("map", null, { o: o.id })}">在图谱里看</a></div>
        ${o.index ? `<p class="lead">${inline(o.index.line, "objects")}</p>` : ""}
        <dl class="kv2"><div><dt${tipAttr(GLOSS.圈内状态)}>圈内状态</dt><dd>${md(f["圈内状态"] || "未写", "objects")}</dd></div><div><dt${tipAttr(GLOSS.外部世界)}>外部世界</dt><dd>${md(f["外部世界"] || "未写", "objects")}</dd></div></dl>
      </section>
      <section class="sec"><h2 class="sec-h">立场分布 <small>时间线 ${o.timeline.length} 条里写了立场的 ${nSt} 条</small></h2>${stanceBar(o.counts)}${f["立场分布"] ? md(f["立场分布"], "objects") : ""}</section>
      ${OBJ_SECTIONS.filter(([k]) => f[k]).map(([k, label]) => `<section class="sec"><h2 class="sec-h">${esc(label)}</h2>${md(f[k], "objects")}</section>`).join("")}
      <section class="sec"><h2 class="sec-h">时间线 <small>日期 · 谁 · 做了或说了什么 · 深度 · 立场 · 链接，按 agent 写的顺序</small></h2><ol class="tl">${tl || "<li class='muted'>没有时间线</li>"}</ol></section>
      ${extra}
      </div>
      <aside class="aside">
        <div class="mini-map" data-o="${o.i}"><p class="map-title"><b>${esc(short(o))}</b> 在图谱上</p></div>
        ${watch ? `<section class="card"><h3>在观察清单上</h3>${watch}</section>` : ""}
        ${o.sigs.length ? `<section class="card"><h3>信号</h3><ul class="plain">${o.sigs.map((s) => `<li><a href="${hashFor("watch", s.id)}">${esc(s.title)}</a></li>`).join("")}</ul></section>` : ""}
        <section class="card"><h3>名单内研究者 <small class="muted">${o.people.length} 位</small></h3>${people ? `<ul class="plist">${people}</ul>` : `<p class="note">时间线上没有名单内的研究者。</p>`}<p class="note" style="margin-top:8px">人物页不直接链接对象页（v1），这里按两边引用了同一条证据、或时间线写了这个人来对上，可能漏。</p></section>
        ${rel ? `<section class="card"><h3>agent 写的相关对象</h3><ul class="plain">${rel}</ul></section>` : ""}
      </aside></div>`;
  }

  // ---------- 研究者 ----------
  function vPeople() {
    if (S.id && PI[S.id] !== undefined) return personPage(P[PI[S.id]]);
    const rows = [...P].sort((a, b) => b.attention.length - a.attention.length || a.name.localeCompare(b.name)).map((p) => `<tr class="click" data-href="${hP(p)}"><th scope="row"><a href="${hP(p)}">${esc(p.name)}</a><span class="t2">${esc(p.handle)}</span></th>
      <td class="hide-n">${roleChips(p)}</td><td class="r num">${p.attention.length}</td><td class="hide-n"><span class="clamp small">${p.index ? inline(plain(p.index.line)) : ""}</span></td></tr>`).join("");
    return `<div class="page single"><div class="main"><section class="sec">
      <div class="title-row"><div class="l"><h1 class="h-page">研究者</h1><p class="sub">名单内有人物页的 ${P.length} 位。研究者是一手技术判断的生产者：亲手做技术、或亲手把别人的技术拆开看，并公开说出判断。</p></div></div>
      <div class="scroll-x"><table class="tbl"><thead><tr><th scope="col">研究者</th><th scope="col" class="hide-n">角色</th><th scope="col" class="r"${tipAttr("人物页「现在在关注」里的对象数")}>在关注</th><th scope="col" class="hide-n">agent 的一句话</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">候选人（agent 读材料时发现、不在名单里的人）在 <a href="${hashFor("log", "candidates")}">日志 · 研究者候选</a>。</p></section></div></div>`;
  }
  function personPage(p) {
    const f = p.fields;
    const att = p.attention.map((a) => `<tr><th scope="row">${(a.objects || []).length ? a.objects.filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join(" ") + `<span class="t2">${esc(a.object)}</span>` : `<span>${esc(a.object)}</span>`}${a.note ? `<span class="t2">${esc(cut(a.note, 220))}</span>` : ""}</th>
      <td>${ladder(a.depth, a.depth_raw)}</td><td>${stanceChip(a.stances, a.stance_raw)}</td><td class="num nowrap hide-n">${esc(a.first_seen || "—")}</td><td class="hide-n">${a.links.map((l) => linkHtml(l.text, l.url, "people")).join(" ")}</td></tr>`).join("");
    const dated = (list) => list.length ? `<ol class="tl">${list.map((x) => `<li><div class="m"><span class="d num">${esc(x.date || "")}</span></div><p class="x">${esc(x.text.replace(/^\s*\d{4}(-\d{2}){0,2}\s*[·:：]?\s*/, ""))}</p>${x.links.length ? `<p class="links">${x.links.map((l) => linkHtml(l.text, l.url, "people")).join(" ")}</p>` : ""}${x.more.length ? `<ul class="more-l">${x.more.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>` : `<p class="note">没有。</p>`;
    const onObjs = uniq(p.onTimeline.map(([oi]) => oi)).map((oi) => O[oi]);
    return `<div class="page"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("people")}">研究者</a><span>/</span><span>${esc(p.name)}</span></nav>
      <section class="sec">
        <div class="title-row"><div class="l"><h1 class="h-title">${esc(p.name)} <span class="muted h-handle">${esc(p.handle)}</span></h1><div class="meta">${roleChips(p)}</div></div>
          <button type="button" class="btn" data-act="mine" data-k="p" data-id="${esc(p.id)}" aria-pressed="${mine("p", p.id)}">${mine("p", p.id) ? "★ 已加自选" : "☆ 加入我的自选"}</button></div>
        ${p.index ? `<p class="lead">${inline(p.index.line, "people")}</p>` : ""}
        <dl class="kv2">${["为什么算研究者、从什么时候起", "实际在哪里发表", "可靠性备注"].filter((k) => f[k]).map((k) => `<div><dt>${esc(k)}</dt><dd>${md(f[k], "people")}</dd></div>`).join("")}</dl>
      </section>
      <section class="sec"><h2 class="sec-h">现在在关注 <small>${p.attention.length} 个对象 · 关注不等于看好</small></h2>
        ${att ? `<div class="scroll-x"><table class="tbl"><thead><tr><th scope="col">对象</th><th scope="col"${tipAttr(GLOSS.深度)}>深度</th><th scope="col"${tipAttr(GLOSS.立场)}>立场</th><th scope="col" class="hide-n">首次</th><th scope="col" class="hide-n">证据</th></tr></thead><tbody>${att}</tbody></table></div>` : `<p class="note">没有。</p>`}</section>
      <section class="sec"><h2 class="sec-h">在评价 / 争论 <small>对别人工作的反应，不算关注</small></h2>${dated(p.reacting)}</section>
      <section class="sec"><h2 class="sec-h">淡出</h2>${dated(p.fading)}</section>
      <section class="sec"><h2 class="sec-h">历史 <small>按日期</small></h2>${dated(p.history)}</section>
      </div>
      <aside class="aside">
        <div class="mini-map" data-p="${esc(p.id)}"><p class="map-title"><b>${esc(p.name)}</b> 出现在哪些对象上</p></div>
        <section class="card"><h3>出现在这些对象的时间线上</h3>${onObjs.length ? `<ul class="plain">${onObjs.map((o) => `<li>${objLink(o)} <span class="muted small num">${p.onTimeline.filter(([oi]) => oi === o.i).length} 条</span></li>`).join("")}</ul>` : `<p class="note">对象页的时间线上没有写到这个名字。</p>`}</section>
      </aside></div>`;
  }

  // ---------- 观察与信号 ----------
  const W_FIELDS = [["当前", "现在到哪"], ["本日更新", "这次运行有什么新进展"], ["还差", "还差什么证据"], ["下一触发", "什么会改变判断"]];
  function watchCard(w, k, compact) {
    return `<article class="wcard" id="w-${k}"><h3>${compact ? `<a href="${hashFor("watch", null, { w: k })}">${esc(w.title)}</a>` : esc(w.title)}</h3>
      ${!compact && w.objects.length ? `<div class="m">${w.objects.filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join(" ")}</div>` : ""}
      ${W_FIELDS.filter(([key]) => w.fields[key]).filter(([key]) => !compact || key === "下一触发").map(([key, label]) => `<div class="wf${key === "下一触发" ? " trig" : ""}"><span class="lab">${esc(label)}</span>${md(w.fields[key], "")}</div>`).join("")}
      ${!Object.keys(w.fields).length ? md(w.raw, "") : ""}</article>`;
  }
  const SIG_FIELDS = ["是什么", "为什么值得看", "证据", "全局位置", "把握", "什么情况说明我错了", "接下来盯什么", "粗略旁证", "复核结论"];
  function signalPage(s) {
    const v = (VERD[s.id] || {}).v || "";
    return `<div class="page"><div class="main">
      <nav class="crumbs" aria-label="位置"><a href="${hashFor("watch")}">观察与信号</a><span>/</span><span>信号</span></nav>
      <section class="sec"><h1 class="h-title">${esc(s.title)}</h1><div class="meta"><span class="num">${esc(s.date || "")}</span>${s.confidence ? `<span class="chip type">把握 ${esc(s.confidence)}</span>` : ""}${(s.objects || []).filter((id) => OI[id] !== undefined).map((id) => objLink(O[OI[id]])).join(" ")}</div></section>
      ${SIG_FIELDS.filter((k) => s.fields[k]).map((k) => `<section class="sec"><h2 class="sec-h">${esc(k)}</h2>${md(s.fields[k], "")}</section>`).join("")}
      <details class="sec-d"><summary>原文</summary>${md(s.raw, "")}</details></div>
      <aside class="aside"><section class="card"><h3>你的判定 <small class="muted">只存在这个浏览器里</small></h3><div class="verdicts">${Object.entries(VL).map(([k, l]) => `<button type="button" class="vbtn" data-act="verdict" data-id="${esc(s.id)}" data-v="${k}" aria-pressed="${v === k}">${esc(l)}</button>`).join("")}</div>
        <p class="note" style="margin-top:8px">agent 的复核结论在左边「复核结论」里，和你的判定分开记。</p></section></aside></div>`;
  }
  function vWatch() {
    const s = S.id && SG.find((x) => x.id === S.id);
    if (s) return signalPage(s);
    const sigs = SG.length ? `<ul class="sig-list">${[...SG].sort((a, b) => String(b.date).localeCompare(String(a.date))).map((x) => `<li><a class="sig-row" href="${hashFor("watch", x.id)}"><span class="d">${esc((x.date || "").slice(5))}</span><span class="o">${esc(x.title)}</span><span class="r">${x.confidence ? `<span class="chip type">把握 ${esc(x.confidence)}</span>` : ""}${VERD[x.id] ? `<span class="chip">${esc(VL[VERD[x.id].v])}</span>` : ""}</span></a></li>`).join("")}</ul>`
      : `<div class="card flat">${empty("还没有信号", IS_BOOT ? "冷启动这一次按规则不发信号。从 11-25 起每天跑一次，agent 写出的信号会按六件事显示在这里：是什么、为什么值得看、证据、全局位置、把握和怎么会错、接下来盯什么；旁边是你的判定。" : "这次运行 agent 没有写信号。")}</div>`;
    let k = 0;
    const groups = (G.watch_groups || []).map((g) => {
      const items = WL.map((w, i) => ({ w, i })).filter(({ w }) => w.group === g.title);
      k += items.length;
      return `<section class="sec"><h2 class="sec-h">${inline(g.title)}</h2>${items.length ? `<div class="wgrid">${items.map(({ w, i }) => watchCard(w, i, false)).join("")}</div>` : md(g.body, "")}</section>`;
    }).join("");
    return `<div class="page"><div class="main">
      <section class="sec"><h1 class="h-page">观察与信号</h1>${G.watch_intro ? `<p class="sub">${inline(G.watch_intro)}</p>` : ""}</section>
      <section class="sec"><h2 class="sec-h"${tipAttr(GLOSS.信号)}>信号 <small>${SG.length} 个</small></h2>${sigs}</section>
      ${groups || WL.map((w, i) => watchCard(w, i, false)).join("")}
      </div>
      <aside class="aside"><section class="card flat"><h3>怎么读</h3><p class="note">${esc(GLOSS.观察清单)}</p><p class="note" style="margin-top:8px">清单是研究 agent 自己的，按「下一份能改变判断的证据」排序，不按热度。你自己加的在概览的「我的自选」里。</p></section></aside></div>`;
  }

  // ---------- 日志 ----------
  function vLog() {
    const days = Object.keys(G.journal || {}).sort().reverse();
    const docs = [...days.map((d) => ({ id: d, t: `日志 ${d}`, m: "这次运行进来了什么、怎么读、改了什么", src: G.journal[d] })),
      { id: "index", t: "图谱总览页", m: "agent 每次开工先读它", src: G.index }, { id: "candidates", t: "研究者候选", m: "名单外、持续产出一手判断的人", src: G.candidates }].filter((d) => d.src);
    const cur = docs.find((d) => d.id === S.id) || docs[0];
    const list = docs.map((d) => `<li><a class="row" href="${hashFor("log", d.id)}" aria-current="${d === cur}"><span class="t">${esc(d.t)}</span><span class="m">${esc(d.m)}</span></a></li>`).join("");
    const body = cur ? String(cur.src).replace(/^#\s+.*\n/, "") : "";
    const title = cur ? ((String(cur.src).match(/^#\s+(.*)$/m) || [])[1] || cur.t) : "";
    return `<div class="desk" data-open="${S.id ? "true" : "false"}">
      <div class="desk-list"><div class="desk-head"><div class="top"><h1 class="h-page">日志</h1></div><p class="note">研究 agent 写的运行日志和总览页，原样显示。</p></div><ul class="rows">${list}</ul></div>
      <div class="desk-detail"><a class="back" href="${hashFor("log")}">‹ 全部日志</a>${cur ? `<article class="detail"><h2 class="h-title">${inline(title)}</h2>${md(body, "")}</article>` : empty("没有日志", "")}</div></div>`;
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
    cv.setAttribute("aria-label", "语义图谱：每个圆盘是一个对象，圈里的点是对象时间线上的条目");
    host.insertBefore(cv, host.firstChild);
    const ctx = cv.getContext("2d");
    const mini = opts.mode === "mini";
    let W = 0, H = 0, dpr = 1, raf = 0, colors = null;
    const cam = { x: 0, y: 0, k: 1 };
    const st = { step: LAST_STEP, sel: opts.object ?? null, anchor: null, person: opts.person || null, fam: null, hover: null, pick: null, playing: 0, color: opts.color || "group" };
    const hubs = M.hubs.map(([x, y, r], oi) => ({ oi, x, y, r, s0: Math.min(LAST_STEP, ...PTS.filter((p) => p.oi === oi).map((p) => p.s)) }));
    const anchors = M.anchors.map(([kind, key, oi, x, y]) => {
      const sig = kind === "signal" ? SG.find((s) => s.id === key) : null;
      return { kind, key, oi, x, y, s: sig ? stepOfDate(sig.date) : RUN_STEP, title: sig ? sig.title : (WL[+key] || {}).title || "" };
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
      if (h.an) { const w = h.an.kind === "watch" ? WL[+h.an.key] : null; return `<b>${esc(h.an.kind === "watch" ? "观察清单" : "信号")}：${esc(cut(h.an.title, 60))}</b>${w && w.fields["下一触发"] ? `<br><span class="tm">下一触发：${esc(cut(plain(w.fields["下一触发"]), 110))}</span>` : ""}`; }
      if (h.p) { const e = h.p.e; return `<b>${esc(e.date || "")} · ${esc(cut(e.who, 40))}</b><br>${esc(cut(e.text, 150))}<br><span class="tm">${esc(short(O[h.p.oi]))}${e.depth ? " · " + esc(e.depth) : ""}${e.stances[0] ? " · " + esc(e.stances[0]) : ""}${e.title_only ? " · 只有题名" : ""}</span>`; }
      const o = O[h.h.oi]; return `<b>${esc(short(o))}</b><br><span class="tm">圈内 ${esc(o.state || "见原文")} · 外部 ${esc(o.outside || "见原文")} · 时间线 ${o.timeline.length} 条</span>`;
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
    const watch = M.anchors.map(([kind, key]) => `<li><button type="button" data-act="manchor" data-key="${esc(kind + key)}" aria-pressed="false"><span class="ring${kind === "watch" ? " dash" : ""}"></span><span>${esc(kind === "watch" ? (WL[+key] || {}).title : (SG.find((s) => s.id === key) || {}).title)}</span></button></li>`).join("");
    const people = [...P].sort((a, b) => a.name.localeCompare(b.name)).filter((p) => p.onTimeline.length).map((p) => `<option value="${esc(p.id)}">${esc(p.name)}（${p.onTimeline.length}）</option>`).join("");
    const bars = STEP_COUNTS.map((n, i) => `<rect x="${i}" y="${20 - Math.min(20, 3 + n * 1.4)}" width="0.72" height="${Math.min(20, 3 + n * 1.4)}" class="${i <= RUN_STEP && i >= STEP_OF[keyOf(DAYCUT)] ? "rec" : ""}"></rect>`).join("");
    return `<div class="map-page">
      <div class="map-stage" id="mapStage">
        <div class="map-top"><p class="map-title" id="mapTitle"><b>语义图谱</b></p>
          <div class="zoom"><button type="button" class="icon-btn" data-act="zin" aria-label="放大">+</button><button type="button" class="icon-btn" data-act="zout" aria-label="缩小">−</button><button type="button" class="icon-btn" data-act="zfit" aria-label="复位">⟲</button></div></div>
        <div class="replay"><button type="button" class="play" data-act="mplay" aria-label="回放"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" id="playIcon"><path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor"/></svg></button>
          <span class="day" id="mapDay" aria-live="polite"></span>
          <div class="track"><svg class="hist" viewBox="0 0 ${STEPS.length} 20" preserveAspectRatio="none" aria-hidden="true">${bars}</svg><input type="range" id="mapRange" min="0" max="${LAST_STEP}" value="${LAST_STEP}" aria-label="回放到哪一步"></div>
          <span class="hint">远处按年，近两年按月，最近 45 天按天</span></div>
      </div>
      <aside class="map-rail" aria-label="图例和观察清单">
        <section class="sec"><h2 class="sec-h">怎么读这张图</h2><p class="note">每个圆盘是研究 agent 的一个对象页。圆盘里的每个点是这个对象时间线上的一条：大小是深度，空心是只有题名。灰线是 agent 在对象页里写的上位 / 相关链接。虚线圈「?」是观察清单里的一项，实心圈是信号。研究者不是节点。</p>
          <p class="note">位置是暂定算法：agent 写的链接、同一批研究者、共同证据、名称和定义的用词，再加同一颜色分组的轻微吸引，用 SMACOF 排一次，回放时不动。</p></section>
        <section class="sec"><h2 class="sec-h">颜色</h2><div class="seg" role="group" aria-label="颜色表示什么"><button type="button" data-act="mcolor" data-c="group" aria-pressed="true">分组</button><button type="button" data-act="mcolor" data-c="stance" aria-pressed="false">立场</button></div>
          <ul class="fam-list" id="legGroup">${fam}</ul><ul class="st-leg" id="legStance" hidden>${stanceLeg}</ul>
          <p class="note" id="legNote">分组是 Atlas 暂定的六个主题族，只为上色，不是 agent 的判断。</p></section>
        <section class="sec"><h2 class="sec-h">观察清单 <small>点一下看它挂在哪个对象上</small></h2><ul class="rail-sigs">${watch}</ul></section>
        <section class="sec"><h2 class="sec-h">只看一个人</h2><select id="mapPerson" class="btn" style="width:100%"><option value="">全部研究者</option>${people}</select></section>
        <div id="mapPick"></div>
      </aside></div>`;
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
    updateMapChrome();
  }
  function updateMapChrome() {
    if (!mapApi) return;
    const st = mapApi.st, n = PTS.filter((p) => p.s <= st.step).length;
    let t = `<b>语义图谱</b> · ${O.length} 个对象 · ${n} 条时间线 · 到 ${esc(STEPS[st.step].label)}`;
    if (st.sel !== null) t = `<b>${esc(short(O[st.sel]))}</b> · ${PTS.filter((p) => p.oi === st.sel && p.s <= st.step).length} 条时间线`;
    $("#mapTitle").innerHTML = t;
    document.querySelectorAll('[data-act="mfam"]').forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.fi === st.fam)));
    document.querySelectorAll('[data-act="manchor"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.key === st.anchor)));
    document.querySelectorAll('[data-act="mcolor"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.c === st.color)));
    const lg = $("#legGroup"), ls = $("#legStance"), ln = $("#legNote");
    if (lg) { lg.hidden = st.color !== "group"; ls.hidden = st.color !== "stance"; ln.textContent = st.color === "group" ? "分组是 Atlas 暂定的六个主题族，只为上色，不是 agent 的判断。" : "立场是 agent 在时间线每一条上写的词；没写的是浅灰。"; }
  }
  function pickCard(h) {
    const box = $("#mapPick"); if (!box) return;
    if (!h) { box.innerHTML = ""; return; }
    if (h.p) {
      const e = h.p.e, o = O[h.p.oi];
      box.innerHTML = `<div class="card"><h3>${esc(e.date || "")} · ${esc(cut(e.who, 50))}</h3><div class="meta">${objLink(o)}${ladder(e.depth, e.depth_raw)}${stanceChip(e.stances, e.stance_raw)}</div><p class="x" style="margin-top:8px">${esc(e.text)}</p>${e.links.length ? `<p class="links">${e.links.map((l) => linkHtml(l.text, l.url, "objects")).join(" ")}</p>` : ""}</div>`;
    } else if (h.an) {
      const w = h.an.kind === "watch" ? WL[+h.an.key] : null, s = h.an.kind === "signal" ? SG.find((x) => x.id === h.an.key) : null;
      box.innerHTML = `<div class="card">${w ? watchCard(w, +h.an.key, false) : `<h3>${esc(s.title)}</h3>`}<p style="margin-top:10px"><a class="btn" href="${w ? hashFor("watch", null, { w: h.an.key }) : hashFor("watch", s.id)}">${w ? "在观察清单里看" : "看信号"}</a></p></div>`;
    } else {
      const o = O[h.h.oi];
      box.innerHTML = `<div class="card"><h3>${esc(short(o))}</h3><div class="meta">${stateChip(o)}${outChip(o)}</div>${o.index ? `<p class="note" style="margin-top:8px">${inline(o.index.line, "objects")}</p>` : ""}<p style="margin-top:10px"><a class="btn primary" href="${hO(o)}">打开对象页</a></p></div>`;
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
    if (oi !== null) pickCard({ h: { oi } });
    setMapStep(LAST_STEP);
  }
  const minis = [];
  function mountMinis() {
    while (minis.length) minis.pop().destroy();
    document.querySelectorAll(".mini-map").forEach((el) => {
      const oi = el.dataset.o !== undefined ? +el.dataset.o : null, pid = el.dataset.p || null;
      minis.push(MapView(el, { mode: "mini", object: oi, person: pid,
        onClick: (h) => { if (!h) return; if (h.an) location.hash = h.an.kind === "watch" ? hashFor("watch", null, { w: h.an.key }) : hashFor("watch", h.an.key); else location.hash = hO(O[h.p ? h.p.oi : h.h.oi]); } }));
    });
  }

  // ---------- render ----------
  function renderChrome() {
    document.querySelectorAll(".nav a").forEach((a) => { if (a.dataset.tab === S.v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $("#sigCount").textContent = SG.length ? String(SG.length) : "";
    $("#status").textContent = `数据：研究 agent 的图谱 · ${RUN_NAME} · 截至 ${AS_OF} · ${O.length} 个对象 · ${P.length} 位研究者 · 观察清单 ${WL.length} · 信号 ${SG.length} · 试跑 v1，字段暂定`;
  }
  function render(soft) {
    renderChrome();
    stopPlay();
    if (mapApi) { mapApi.destroy(); mapApi = null; }
    const keep = soft ? view.scrollTop : 0;
    view.innerHTML = S.v === "overview" ? vOverview() : S.v === "objects" ? vObjects() : S.v === "watch" ? vWatch() : S.v === "people" ? vPeople() : S.v === "log" ? vLog() : vMap();
    view.classList.toggle("full", S.v === "map" || S.v === "log");
    view.scrollTop = keep;
    if (S.v === "map") mountMap();
    mountMinis();
    hideTip();
    const w = new URLSearchParams(location.hash.slice(1)).get("w");
    if (S.v === "watch" && w !== null && !soft) { const el = document.getElementById("w-" + w); if (el) { el.scrollIntoView({ block: "start" }); el.classList.add("flash"); } }
  }

  // ---------- events ----------
  window.addEventListener("hashchange", () => { readHash(); render(); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b) {
      const act = b.dataset.act, st = mapApi && mapApi.st;
      if (act === "ofilter") location.hash = hashFor("objects", null, b.dataset.f === "all" ? {} : { f: b.dataset.f });
      else if (act === "mine") { toggleMine(b.dataset.k, b.dataset.id); render(true); }
      else if (act === "verdict") { const cur = (VERD[b.dataset.id] || {}).v; if (cur === b.dataset.v) delete VERD[b.dataset.id]; else VERD[b.dataset.id] = { v: b.dataset.v, at: new Date().toISOString() }; store("atlas-verdicts-v2", VERD); render(true); }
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

  // ---------- search: ⌘K or / ----------
  const sw = $("#switcher"), qi = $("#q"), res = $("#results");
  let swSel = 0, swItems = [];
  function openSwitcher() { sw.hidden = false; qi.value = ""; renderResults(); qi.focus(); }
  function closeSwitcher() { sw.hidden = true; }
  const ALL = [
    ...O.map((o) => ({ label: short(o), kind: "对象 · " + (o.state || "见原文"), h: hO(o), k: (short(o) + " " + o.title + " " + o.id).toLowerCase() })),
    ...P.map((p) => ({ label: p.name, kind: "研究者 · " + p.roles.join(" / "), h: hP(p), k: (p.name + " " + p.handle + " " + p.id + " " + (p.aka || []).join(" ")).toLowerCase() })),
    ...WL.map((w, i) => ({ label: w.title, kind: "观察清单", h: hashFor("watch", null, { w: i }), k: (w.title + " " + w.objects.join(" ")).toLowerCase() })),
    ...SG.map((s) => ({ label: s.title, kind: "信号 · " + (s.date || ""), h: hashFor("watch", s.id), k: (s.title + " " + (s.objects || []).join(" ")).toLowerCase() })),
  ];
  function renderResults() {
    const q = qi.value.trim().toLowerCase();
    swItems = (q ? ALL.filter((x) => x.k.includes(q)) : ALL.filter((x) => x.kind.startsWith("对象"))).slice(0, 12);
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
