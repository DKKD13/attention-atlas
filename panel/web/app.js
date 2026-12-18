'use strict';
/* 运行后台：研究 agent 每一次试跑的状态、分工、检查和完整轨迹。
   Every number here is counted by scripts/build_panel.py from the run records; the only
   prose shown is the agents' own (conclusions, briefs, reports, reasoning), never rewritten.
   All text from the data goes in as text nodes; nothing is parsed as HTML. */
(function () {
  const DATA = 'data/';
  const LAYER = { researchers: '研究者层', field: '研究圈层', outside: '外部层' };
  const STATE = { done: '跑完', running: '在跑', stopped: '停了', aborted: '中止', unfinished: '没跑完' };
  const END = {
    finish: '交回了', failed: '连不上模型，中断了', turn_cap: '用满了轮数上限，没有交回',
    record_cut: '页面上的记录停在中途', running: '还在跑', no_finish: '结束时没有交回',
  };
  const END_BAD = new Set(['failed', 'turn_cap', 'record_cut', 'no_finish']);
  let IDX = null;
  const RUN = new Map();

  // ---------- DOM ----------
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) {
      for (const k of Object.keys(attrs)) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'style') n.setAttribute('style', v);
        else n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    add(n, kids);
    return n;
  }
  function add(n, kids) {
    for (const k of kids) {
      if (k == null || k === false) continue;
      if (Array.isArray(k)) add(n, k);
      else n.append(k instanceof Node ? k : document.createTextNode(String(k)));
    }
    return n;
  }
  const on = (n, ev, fn) => (n.addEventListener(ev, fn), n);

  // ---------- data ----------
  const cache = new Map();
  function getJSON(path) {
    let p = cache.get(path);
    if (!p) {
      p = (async () => {
        let err;
        for (let k = 0; k < 3; k++) {
          try {
            const r = await fetch(path);
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return await r.json();
          } catch (e) {
            err = e;
            await new Promise(res => setTimeout(res, 400 * (k + 1)));
          }
        }
        throw err;
      })();
      p.catch(() => cache.delete(path));
      cache.set(path, p);
    }
    return p;
  }
  const runPath = label => DATA + 'run/' + encodeURI(label) + '.json';
  const rawRunPath = label => DATA + 'raw/run-' + encodeURI(label) + '.json';
  const tracePath = trace => DATA + 'raw/' + encodeURI(String(trace).replace(/^data\//, ''));
  const runHref = label => '#/run/' + label;
  const agentHref = (label, i, e) => '#/run/' + label + '/a/' + i + (e ? '/' + e : '');

  // ---------- formatting ----------
  const mmdd = d => (d ? d.slice(5) : '');
  const isBoot = r => /^boot-/.test(r.label);
  const trackOf = id => (IDX.tracks.find(t => t.id === id) || { id, name: id, note: '', runs: [] });
  function dayName(r) {
    if (r.track === 'sample') return '样例 ' + mmdd(r.date);
    return mmdd(r.date) + (isBoot(r) ? ' 冷启动' : '');
  }
  const runName = r => dayName(r) + ' · ' + trackOf(r.track).name;
  const whyText = r => (r.why || '没有跑完').replace(/^停线[:：]\s*/, '');
  function minutes(m) {
    if (m == null) return '';
    return m < 1 ? '不到 1 分钟' : Math.round(m) + ' 分钟';
  }
  function wan(n) {
    if (n == null) return '—';
    if (n >= 1e6) return Math.round(n / 1e4).toLocaleString('en-US') + ' 万';
    if (n >= 1e4) return (n / 1e4).toFixed(1).replace(/\.0$/, '') + ' 万';
    return n.toLocaleString('en-US');
  }
  const bjTime = s => (s || '').replace(/\s*北京时间\s*$/, '');
  function span(s, e) {
    s = bjTime(s); e = bjTime(e);
    if (!s) return '';
    if (!e) return s + ' 开始';
    return s + '–' + (e.slice(0, 5) === s.slice(0, 5) ? e.slice(6) : e);
  }
  function durSec(sec) {
    if (sec == null) return '';
    if (sec < 60) return Math.round(sec) + ' 秒';
    return Math.round(sec / 60) + ' 分钟';
  }
  function cut(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  // ---------- markdown (DOM only) ----------
  const INL = /`([^`\n]+)`|\*\*(.+?)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g;
  function inline(node, s) {
    s = String(s == null ? '' : s);
    const re = new RegExp(INL.source, 'g');
    let last = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > last) node.append(s.slice(last, m.index));
      if (m[1] != null) node.append(el('code', null, m[1]));
      else if (m[2] != null) node.append(inline(el('strong'), m[2]));
      else if (/^https:\/\//i.test(m[4])) node.append(el('a', { href: m[4], target: '_blank', rel: 'noopener noreferrer' }, m[3]));
      else node.append(m[3]);
      last = re.lastIndex;
    }
    if (last < s.length) node.append(s.slice(last));
    return node;
  }
  const FENCE = /^\s*```/, HEAD = /^(#{1,6})\s+(.*)$/, HR = /^\s*([-*_])(\s*\1){2,}\s*$/,
    QUOTE = /^\s*>/, ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/, TROW = /^\s*\|/, TSEP = /^\s*\|?\s*:?-{2,}/;
  function blockStart(lines, i) {
    const l = lines[i];
    return FENCE.test(l) || HEAD.test(l) || HR.test(l) || QUOTE.test(l) || ITEM.test(l) ||
      (TROW.test(l) && i + 1 < lines.length && TSEP.test(lines[i + 1]));
  }
  function cells(row) {
    return row.trim().replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim());
  }
  function md(src) {
    const root = el('div', { class: 'md' });
    const lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
    let i = 0;
    while (i < lines.length) {
      const start = i, line = lines[i];
      let m;
      if (!line.trim()) { i++; continue; }
      if (FENCE.test(line)) {
        const buf = [];
        i++;
        while (i < lines.length && !FENCE.test(lines[i])) buf.push(lines[i++]);
        i++;
        root.append(el('pre', null, buf.join('\n')));
      } else if ((m = HEAD.exec(line))) {
        root.append(inline(el('h' + Math.min(5, m[1].length + 2)), m[2]));
        i++;
      } else if (HR.test(line)) {
        root.append(el('hr'));
        i++;
      } else if (TROW.test(line) && i + 1 < lines.length && TSEP.test(lines[i + 1])) {
        const head = cells(line);
        const body = [];
        i += 2;
        while (i < lines.length && TROW.test(lines[i])) body.push(cells(lines[i++]));
        root.append(el('div', { class: 'tbl' }, el('table', null,
          el('thead', null, el('tr', null, head.map(h => inline(el('th'), h)))),
          el('tbody', null, body.map(r => el('tr', null, r.map(c => inline(el('td'), c))))))));
      } else if (QUOTE.test(line)) {
        const bq = el('blockquote');
        let first = true;
        while (i < lines.length && QUOTE.test(lines[i])) {
          if (!first) bq.append(el('br'));
          inline(bq, lines[i++].replace(/^\s*>\s?/, ''));
          first = false;
        }
        root.append(bq);
      } else if ((m = ITEM.exec(line))) {
        const ordered = /\d/.test(m[2]);
        const list = el(ordered ? 'ol' : 'ul', ordered && parseInt(m[2], 10) > 1 ? { start: parseInt(m[2], 10) } : null);
        while (i < lines.length) {
          const mm = ITEM.exec(lines[i]);
          if (mm) {
            const lvl = Math.min(2, Math.floor(mm[1].replace(/\t/g, '  ').length / 2));
            list.append(inline(el('li', lvl ? { class: 'l' + lvl } : null), mm[3]));
            i++;
          } else if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && list.lastChild) {
            list.lastChild.append(el('br'));
            inline(list.lastChild, lines[i].trim());
            i++;
          } else break;
        }
        root.append(list);
      } else {
        const p = el('p');
        let first = true;
        while (i < lines.length && lines[i].trim() && (first || !blockStart(lines, i))) {
          if (!first) p.append(el('br'));
          inline(p, lines[i++]);
          first = false;
        }
        root.append(p);
      }
      if (i <= start) i = start + 1; // never stall on a line no rule consumed
    }
    return root;
  }

  // long text: cut at about 198px, with a toggle
  function clamp(node, px) {
    const box = el('div', { class: 'clamp' }, node);
    const wrap = el('div', null, box);
    requestAnimationFrame(() => {
      if (box.scrollHeight > (px || 198) + 40) {
        box.classList.add('shut');
        const b = el('button', { class: 'more', type: 'button' }, '展开全部');
        on(b, 'click', () => {
          const shut = box.classList.toggle('shut');
          b.textContent = shut ? '展开全部' : '收起';
        });
        wrap.append(b);
      }
    });
    return wrap;
  }
  // a details block whose body is built the first time it opens
  function lazy(cls, summary, build) {
    const d = el('details', { class: cls }, el('summary', null, summary));
    on(d, 'toggle', () => {
      if (!d.open || d.dataset.built) return;
      d.dataset.built = '1';
      const holder = el('div', { class: 'lazy-body' }, el('p', { class: 'loading' }, '正在读取…'));
      d.append(holder);
      Promise.resolve().then(build).then(node => holder.replaceChildren(node || ''))
        .catch(e => holder.replaceChildren(el('p', { class: 'warn-t' }, '读取失败：' + e.message)));
    });
    return d;
  }

  // ---------- rail ----------
  function renderRail(cur) {
    const rail = document.getElementById('rail');
    const kids = [el('a', { class: 'ri home' + (cur.view === 'home' ? ' on' : ''), href: '#/' }, '总览')];
    for (const t of IDX.tracks) {
      kids.push(el('h3', null, t.name));
      for (const label of t.runs) {
        const r = RUN.get(label);
        if (!r) continue;
        const live = r.state === 'running', bad = r.state === 'stopped' || r.state === 'aborted' || r.state === 'unfinished';
        const st = r.state === 'done' ? (isBoot(r) ? '冷启动 ✓' : '✓') : STATE[r.state] || r.state;
        kids.push(el('a', { class: 'ri' + (cur.label === label ? ' on' : ''), href: runHref(label) },
          el('span', { class: 'd' }, r.track === 'sample' ? '样例' : mmdd(r.date)),
          el('span', { class: 's' + (live ? ' live' : bad ? ' warn' : '') }, st, r.warn && r.warn.length ? el('span', { class: 'dot', title: '有要看的检查' }) : null),
          el('span', { class: 'm' }, r.state === 'done' && r.minutes != null ? Math.round(r.minutes) + ' 分' : '')));
      }
    }
    rail.replaceChildren(...kids);
  }

  // ---------- overview ----------
  function renderHome(main) {
    const real = IDX.runs.filter(r => r.track !== 'sample');
    const cnt = s => real.filter(r => s.includes(r.state)).length;
    const sig = real.reduce((n, r) => n + (r.state === 'done' ? r.signals || 0 : 0), 0);
    const col = el('div', { class: 'col' });
    col.append(el('h1', null, '运行情况'), el('p', { class: 'lede' }, homeLede(sig)));
    col.append(el('div', { class: 'stats' },
      stat(cnt(['done']), '跑完的运行'), stat(cnt(['running']), '正在跑'),
      stat(cnt(['stopped', 'unfinished']), '停下的'), stat(sig, '发出的信号')));

    const att = attention(real);
    col.append(el('h2', null, '需要你看的'),
      el('p', { class: 'hint' }, '停下的线和停的原因，以及按规则检查出问题的运行。点开看细节。'));
    col.append(att.length ? el('ul', { class: 'att' }, att) : el('p', { class: 'empty' }, '没有。'));

    col.append(el('h2', null, '各条线每天的运行'),
      el('p', { class: 'hint' }, '每一格是一天的运行，数字是用时。琥珀色是停下或有要看的检查。'));
    col.append(board());
    const sample = IDX.runs.find(r => r.track === 'sample');
    if (sample) {
      col.append(el('p', { class: 'meta', style: 'margin-top:10px' }, '另有一次设计定稿前中止的运行，留作故障样本：',
        el('a', { href: runHref(sample.label) }, runName(sample))));
    }
    col.append(el('ul', { class: 'legend' }, IDX.tracks.filter(t => t.id !== 'sample').map(t => el('li', null, el('b', null, t.name + '：'), t.note))));
    col.append(el('p', { class: 'foot' },
      '这里的数字和检查结果都是程序按运行记录数出来的，没有经过模型。标着“原话”的文字是 agent 自己写的，原样显示。数据来自研究 agent 的透明展示页，截至 ' + (IDX.generated || '—') + '。'));
    main.replaceChildren(col);
  }
  function stat(v, k) {
    return el('div', { class: 'stat' }, el('div', { class: 'v' }, v), el('div', { class: 'k' }, k));
  }
  function homeLede(sig) {
    const parts = [];
    const main = IDX.tracks.find(t => t.id === 'main');
    if (main) {
      const rs = main.runs.map(l => RUN.get(l)).filter(Boolean);
      const done = rs.filter(r => r.state === 'done');
      const live = rs.find(r => r.state === 'running');
      let s = '主线跑完 ' + done.length + ' 天';
      if (done.length) s += '（' + mmdd(done[0].date) + ' 到 ' + mmdd(done[done.length - 1].date) + '）';
      if (live) s += '，' + mmdd(live.date) + ' 正在跑';
      parts.push(s + '。');
    }
    const others = IDX.tracks.filter(t => t.id !== 'main' && t.id !== 'sample');
    const stopped = others.filter(t => {
      const rs = t.runs.map(l => RUN.get(l)).filter(Boolean);
      return !rs.some(r => r.state === 'running') && rs.some(r => r.state === 'stopped' || r.state === 'unfinished');
    });
    if (others.length) {
      parts.push(stopped.length === others.length
        ? others.length + ' 条对照线都停了，原因在下面。'
        : '对照线 ' + others.length + ' 条，其中 ' + stopped.length + ' 条停了。');
    }
    parts.push(sig ? '跑完的运行一共发出 ' + sig + ' 条信号。' : '到目前为止，跑完的运行都没有发出信号。');
    return parts.join('');
  }
  function attention(real) {
    const out = [];
    const items = [];
    for (const r of real) {
      const stop = r.state === 'stopped' || r.state === 'unfinished';
      if (stop || (r.warn && r.warn.length)) items.push({ r, stop });
    }
    items.sort((a, b) => (b.stop - a.stop) || (b.r.date || '').localeCompare(a.r.date || ''));
    for (const { r, stop } of items) {
      out.push(el('li', null,
        el('a', { class: 't', href: runHref(r.label) }, runName(r)),
        stop ? el('div', { class: 'why' }, '停了：' + whyText(r)) : null,
        stop && r.why_review ? el('div', { class: 'review' }, r.why_review) : null,
        r.warn && r.warn.length ? el('ul', null, r.warn.map(w => el('li', null, w))) : null));
    }
    return out;
  }
  function board() {
    const tracks = IDX.tracks.filter(t => t.id !== 'sample');
    const dates = [...new Set(tracks.flatMap(t => t.runs.map(l => (RUN.get(l) || {}).date)).filter(Boolean))].sort();
    const head = el('tr', null, el('th', { class: 'tn' }, '线'), dates.map(d => el('th', null, mmdd(d))));
    const rows = tracks.map(t => {
      const rs = t.runs.map(l => RUN.get(l)).filter(Boolean);
      const models = [...new Set(rs.map(r => r.model).filter(Boolean))];
      return el('tr', null,
        el('th', { class: 'tn' }, el('b', null, t.name), el('span', null, models.join(' → '))),
        dates.map(d => {
          const r = rs.find(x => x.date === d);
          return el('td', null, r ? cell(r) : null);
        }));
    });
    return el('div', { class: 'board-wrap' }, el('table', { class: 'board' }, el('thead', null, head), el('tbody', null, rows)));
  }
  function cell(r) {
    const warn = r.warn && r.warn.length;
    let cls = 'cell', top;
    if (r.state === 'done') top = ['✓ ', el('span', { class: 'num' }, Math.round(r.minutes || 0) + ' 分')];
    else if (r.state === 'running') { cls += ' live'; top = '● 在跑'; }
    else { cls += ' stop'; top = (STATE[r.state] || r.state); }
    if (warn) cls += ' flag';
    return el('a', { class: cls, href: runHref(r.label), title: runName(r) + (r.why ? '：' + r.why : '') },
      el('span', { class: 'g' }, top),
      isBoot(r) ? el('span', { class: 'g', style: 'display:block' }, '冷启动') : null,
      warn ? el('span', { class: 'g', style: 'display:block' }, warn + ' 处要看') : null);
  }

  // ---------- one run ----------
  function crumb(...kids) {
    return el('div', { class: 'crumb' }, kids);
  }
  function stateLine(r) {
    const bits = [STATE[r.state] || r.state];
    if (r.minutes != null) bits.push('用时 ' + minutes(r.minutes));
    if (r.started_bj) bits.push('实际运行 ' + span(r.started_bj, r.ended_bj) + '（北京时间）');
    if (r.model) bits.push(r.model);
    return el('p', { class: 'meta' }, bits.join(' · '));
  }
  async function renderRun(main, label) {
    const r = RUN.get(label);
    const col = el('div', { class: 'col' });
    if (!r) {
      col.append(el('h1', null, '没有这次运行'), el('p', null, el('a', { href: '#/' }, '回到总览')));
      return main.replaceChildren(col);
    }
    const t = trackOf(r.track);
    col.append(crumb(el('a', { href: '#/' }, '‹ 总览'), '·', t.name));
    col.append(el('h1', null, runName(r)), stateLine(r));
    if (r.state === 'stopped' || r.state === 'unfinished') col.append(el('div', { class: 'warnbox' }, el('b', null, '停了：'), whyText(r),
      r.why_review ? el('div', { class: 'review' }, r.why_review) : null));
    if (r.state === 'running') col.append(el('p', { class: 'meta' }, '还在跑。这里的数据截至 ' + (IDX.generated || '—') + '，跑完后刷新这一页才会有记录。'));
    if (!r.has_record) {
      col.append(el('p', { class: 'empty' }, '这次运行还没有记录文件。'), pager(r));
      return main.replaceChildren(col);
    }
    main.replaceChildren(col);
    const loading = el('p', { class: 'loading' }, '正在读取这次运行…');
    col.append(loading);
    const d = await getJSON(runPath(label));
    loading.remove();
    if (r.headline) {
      col.append(el('div', { class: 'says' }, el('span', { class: 'lab' }, 'agent 写的结论（原话）'), inline(el('div'), r.headline)));
    }
    col.append(runChips(d));
    const warn = d.checks.filter(c => c.status === 'warn');
    if (warn.length) {
      col.append(el('div', { class: 'warnbox' }, el('b', null, '要看的 ' + warn.length + ' 处：'),
        el('ul', { style: 'margin:4px 0 0;padding-left:18px' }, warn.map(c => el('li', null, c.label + '：' + c.value))),
        el('a', { href: '#checks', 'data-scroll': 'checks' }, '看检查细节 ›')));
    }
    const order = agentOrder(d);
    const lead = d.agents.find(a => a.lead);
    if (d.process && d.process.length && lead) {
      col.append(el('h2', null, '过程'),
        el('p', { class: 'hint' }, '主 agent 每一段做了什么。灰底是它当时写下的说明（原话）；没有说明的地方摘思考原文的开头。'),
        processView(d, label, lead.i));
    }
    col.append(el('h2', null, '分工和用时'),
      el('p', { class: 'hint' }, '每一行是一个 agent，横条是它从开始到交回的时间。点一行看它的完整轨迹。琥珀色是中断或没有结束时间的。'),
      gantt(d, order, label));
    col.append(el('h2', { id: 'checks' }, '检查'),
      el('p', { class: 'hint' }, '程序按运行记录数出来的，没有经过模型。'),
      checksView(d, label),
      el('ul', { class: 'bounds' },
        el('li', null, '原话核对只能说明这句话在档案里找得到，不能说明 agent 的判断对不对。'),
        el('li', null, '思考是模型自己输出的思考内容，原样显示，没有翻译或改写。'),
        el('li', null, '收件核对只认收件编号，笔记里只写了标题的条目会算成没记进。')));
    if (d.graph && d.graph.length) {
      col.append(el('h2', null, '图谱改了什么'),
        el('p', { class: 'hint' }, '这次运行新建或修改的图谱页面，点开看改动。'),
        graphView(d, label));
    }
    const s = d.summary || {};
    if (s.lead_report) col.append(el('h2', null, '主 agent 交回的报告（原话）'), clamp(md(s.lead_report)));
    if (s.conclusion) col.append(el('h2', null, '当天结论全文（原话）'), clamp(md(s.conclusion)));
    if (d.files && d.files.length) {
      col.append(el('h2', null, '当天的文件'),
        el('p', { class: 'hint' }, '计划、任务说明和读书笔记，都是 agent 写的原文。'),
        filesView(d, label));
    }
    col.append(pager(r));
  }
  function runChips(d) {
    const ib = d.inbox || {};
    const layers = Object.keys(ib.by_layer || {}).sort((x, y) => Object.keys(LAYER).indexOf(x) - Object.keys(LAYER).indexOf(y)).map(k => (LAYER[k] || k) + ' ' + ib.by_layer[k]).join('、');
    const nq = d.checks.find(c => c.key === 'quotes');
    const chips = [
      d.agents_n != null ? d.agents.length + ' 个 agent' : null,
      d.calls != null ? d.calls + ' 次工具调用' : null,
      ib.n != null ? '收件 ' + ib.n + ' 条' + (layers ? '（' + layers + '）' : '') : null,
      d.graph && d.graph.length ? '图谱新建 ' + d.graph.filter(g => g.status === '新建').length + '、修改 ' + d.graph.filter(g => g.status !== '新建').length : null,
      nq ? '原话核对 ' + nq.value : null,
      d.prompt_tokens != null ? '模型读入 ' + wan(d.prompt_tokens) + ' token，写出 ' + wan(d.completion_tokens) : null,
    ];
    return el('div', { class: 'chips' }, chips.filter(Boolean).map(c => el('span', { class: 'chip' }, c)));
  }
  function agentOrder(d) {
    return d.agents.slice().sort((a, b) => (b.lead - a.lead) || ((a.t0 || 0) - (b.t0 || 0)) || (a.i - b.i));
  }
  function agentLink(d, label, i, e) {
    const a = d.agents[i];
    if (!a) return '—';
    return el('a', { href: agentHref(label, i, e) }, a.stage + ' · ' + a.name + (e ? ' · E' + e : ''));
  }
  function processView(d, label, leadI) {
    return el('ol', { class: 'proc' }, d.process.map(p => {
      const turns = p.turns[0] === p.turns[1] ? '第 ' + (p.turns[0] + 1) + ' 轮' : '第 ' + (p.turns[0] + 1) + '–' + (p.turns[1] + 1) + ' 轮';
      return el('li', null,
        el('div', { class: 'pm' }, 'E' + p.E0 + '–E' + p.E1 + ' · ' + turns),
        el('div', { class: 'pt' }, p.title),
        p.say ? el('div', { class: 'say' }, el('span', { class: 'lab' }, '说明（原话）'), clamp(document.createTextNode(p.say))) : null,
        !p.say && p.think ? el('div', { class: 'excerpt' }, el('span', { class: 'lab' }, '思考原文（节选）'), p.think + (p.think.length >= 220 ? '…' : '')) : null,
        p.agents.length ? el('div', { class: 'chips' }, p.agents.map(i => {
          const a = d.agents[i];
          return a ? el('a', { class: 'chip' + (a.failed ? ' warn' : ''), href: agentHref(label, i) }, a.stage + ' · ' + a.name) : null;
        })) : null,
        p.writes.length ? writesView(p.writes) : null,
        el('a', { href: agentHref(label, leadI, p.E0), style: 'font-size:12px' }, '看这段轨迹 ›'));
    }));
  }
  function writesView(paths) {
    const names = paths.map(p => p.replace(/^runs\/[^/]+\//, ''));
    if (names.length <= 3) return el('div', { class: 'files' }, '写了 ' + names.join('、'));
    const d = el('details', { class: 'tw' }, el('summary', null, '写了 ' + names.length + ' 个文件'));
    d.append(el('div', { class: 'files' }, names.join('\n').split('\n').map(n => el('div', null, n))));
    return d;
  }
  function gantt(d, order, label) {
    const T = Math.max(1, (d.minutes || 0) * 60, ...d.agents.map(a => a.t1 || a.t0 || 0));
    const mins = T / 60;
    const step = [1, 2, 5, 10, 15, 20, 30, 60, 120, 240].find(s => mins / s <= 6) || 480;
    const ticks = [];
    for (let m = 0; m < mins; m += step) ticks.push(el('span', { style: 'left:' + (m / mins * 100).toFixed(2) + '%' }, m ? m + ' 分' : '0'));
    const rows = order.map(a => {
      const t0 = a.t0 || 0;
      let width, cls = 'g-row';
      if (a.lead) cls += ' lead';
      if (a.t1 != null) width = (a.t1 - t0) / T * 100;
      else if (a.end === 'failed') { width = 1.2; cls += ' bad'; }
      else { width = (T - t0) / T * 100; cls += ' open'; }
      const tip = a.stage + ' · ' + a.name + '\n' + (a.at || '?') + '–' + (a.ended || '?') +
        (a.t1 != null ? '（' + durSec(a.t1 - t0) + '）' : '') + '\n' +
        Object.values(a.tools || {}).reduce((x, y) => x + y, 0) + ' 次工具调用 · ' + (END[a.end] || '');
      return el('a', { class: cls, href: agentHref(label, a.i), title: tip },
        el('span', { class: 'lab' }, el('i', null, a.stage), a.name),
        el('span', { class: 'track' }, el('span', {
          class: 'bar', style: 'left:' + (t0 / T * 100).toFixed(2) + '%;width:' + Math.max(0.5, Math.min(100 - t0 / T * 100, width)).toFixed(2) + '%',
        })));
    });
    return el('div', { class: 'gantt' }, el('div', { class: 'g-axis' }, el('span'), el('span', { class: 'ticks' }, ticks)), rows);
  }
  function checksView(d, label) {
    return el('ul', { class: 'checks' }, d.checks.map(c => {
      const mk = c.status === 'warn' ? '!' : c.status === 'ok' ? '✓' : '·';
      const items = c.items || [];
      return el('li', null,
        el('div', { class: 'ck ' + c.status },
          el('span', { class: 'mk' }, mk),
          el('div', null, c.label + '：', el('span', { class: 'val' }, c.value),
            c.note ? el('div', { class: 'note' }, c.note) : null,
            c.review ? el('div', { class: 'review' }, c.review) : null,
            items.length ? lazy('tw', '看 ' + items.length + ' 条' + (items.length >= 40 && c.key !== 'inbox' ? '（最多列 40 条）' : ''), () => checkItems(c, d, label)) : null)));
    }));
  }
  function checkItems(c, d, label) {
    if (c.key === 'inbox') return el('div', { class: 'ids' }, c.items.map(x => x.id).join('  '));
    return el('ul', { class: 'items' }, c.items.map(x => {
      switch (c.key) {
        case 'quotes':
        case 'quotes_notes':
          return el('li', null, agentLink(d, label, x.agent, x.E), ' · ', el('span', { class: 'mono' }, x.doc || ''),
            el('div', null, '“' + x.quote + '”'),
            x.short ? el('span', { class: 'chip' }, '只是一个数字或词') : null,
            c.key === 'quotes' && x.in_notes ? el('span', { class: 'chip' }, '笔记里出现了') : null);
        case 'cutoff':
          return el('li', null, agentLink(d, label, x.agent, x.E), ' · ', IDX.tool_label[x.tool] || x.tool, ' · 碰到 ', (x.days || []).join('、'));
        case 'failures': {
          const a = d.agents[x.agent];
          let after = '没有别的 agent 接手。';
          if (x.taken_over_by != null) after = ['后来由 ', agentLink(d, label, x.taken_over_by), ' 重做。'];
          else if (x.covered_by) after = ['后来 ', agentLink(d, label, x.covered_by.agent), ' 写了它任务里点名的 ', el('span', { class: 'mono' }, x.covered_by.path), '。'];
          return el('li', null, a ? agentLink(d, label, x.agent) : '—', el('div', { class: 'note' }, x.msg), el('div', null, after));
        }
        case 'tool_errors':
          return el('li', null, agentLink(d, label, x.agent, x.E), ' · ', IDX.tool_label[x.tool] || x.tool, ' · ', x.kind, el('div', { class: 'note' }, x.msg));
        default:
          return el('li', null, agentLink(d, label, x.agent), x.why ? ' · ' + x.why : '');
      }
    }));
  }
  function graphView(d, label) {
    const groups = [['人物页', /^graph\/people\//], ['对象页', /^graph\/objects\//], ['日志', /^graph\/journal\//], ['其他', /./]];
    const used = new Set();
    const out = [];
    for (const [name, re] of groups) {
      const gs = d.graph.filter(g => !used.has(g.path) && re.test(g.path));
      gs.forEach(g => used.add(g.path));
      if (!gs.length) continue;
      out.push(el('div', { class: 'sub-h' }, name + ' ' + gs.length));
      out.push(el('ul', { class: 'flist' }, gs.map(g => el('li', null,
        lazy('', [el('span', { class: 'tag' }, g.status), el('span', { class: 'p' }, g.path.replace(/^graph\//, ''))], async () => {
          const raw = await getJSON(rawRunPath(label));
          const x = (raw.graph_diff || []).find(y => y.path === g.path);
          if (!x) return el('p', { class: 'empty' }, '记录里没有这一页的改动。');
          return el('div', { class: 'fbody' }, g.status === '新建' && x.after ? clamp(md(x.after)) : diffView(x.diff || ''));
        })))));
    }
    return el('div', null, out);
  }
  function diffView(text) {
    const lines = String(text).split('\n');
    const box = el('div', { class: 'diff' });
    const max = 1500;
    lines.slice(0, max).forEach((ln, k) => {
      if (k < 2 && (/^--- /.test(ln + ' ') || /^\+\+\+ /.test(ln + ' '))) return;
      const cls = /^@@/.test(ln) ? 'hunk' : ln[0] === '+' ? 'add' : ln[0] === '-' ? 'del' : null;
      box.append(el('div', cls ? { class: cls } : null, ln || ' '));
    });
    if (lines.length > max) box.append(el('div', { class: 'hunk' }, '…还有 ' + (lines.length - max) + ' 行'));
    return box;
  }
  function filesView(d, label) {
    const groups = [['计划', /^plan/], ['任务说明', /^briefs\//], ['笔记', /^notes\//], ['其他', /./]];
    const used = new Set();
    const out = [];
    for (const [name, re] of groups) {
      const fs = d.files.filter(f => !used.has(f) && re.test(f));
      fs.forEach(f => used.add(f));
      if (!fs.length) continue;
      out.push(el('div', { class: 'sub-h' }, name + ' ' + fs.length));
      out.push(el('ul', { class: 'flist' }, fs.map(f => el('li', null,
        lazy('', el('span', { class: 'p' }, f), async () => {
          const raw = await getJSON(rawRunPath(label));
          const text = (raw.files || {})[f];
          return el('div', { class: 'fbody' }, text ? clamp(md(text)) : el('p', { class: 'empty' }, '记录里没有这个文件的内容。'));
        })))));
    }
    return el('div', null, out);
  }
  function pager(r) {
    const t = trackOf(r.track);
    const k = t.runs.indexOf(r.label);
    const prev = k > 0 ? RUN.get(t.runs[k - 1]) : null, next = k >= 0 && k + 1 < t.runs.length ? RUN.get(t.runs[k + 1]) : null;
    return el('div', { class: 'pager' },
      prev ? el('a', { href: runHref(prev.label) }, '‹ ' + runName(prev)) : el('span'),
      next ? el('a', { href: runHref(next.label) }, runName(next) + ' ›') : el('span'));
  }

  // ---------- one agent's trace ----------
  function flatten(events) { // same order and E numbers as scripts/build_panel.py
    const rows = [];
    let queue = [];
    for (const ev of events || []) {
      if (ev.k === 'think') {
        rows.push({ kind: 'turn', ev });
        queue = [];
        for (const c of ev.calls || []) {
          const row = { kind: 'call', call: c, turn: ev.turn, result: null };
          rows.push(row);
          queue.push(row);
        }
      } else if (ev.k === 'result') {
        const j = queue.findIndex(x => x.call.name === ev.name);
        if (j < 0) continue;
        queue[j].result = ev.result;
        queue.splice(j, 1);
      }
    }
    rows.forEach((x, k) => { x.E = k + 1; });
    return rows;
  }
  function parseObj(s) {
    if (s == null) return null;
    try {
      const o = JSON.parse(s);
      return o && typeof o === 'object' ? o : null;
    } catch (e) {
      return null;
    }
  }
  function args(call) {
    const a = parseObj(call.args) || {};
    if (typeof a._raw === 'string') {
      const m = /"path"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(a._raw);
      if (m) a.path = m[1];
    }
    return a;
  }
  const field = (s, k) => {
    const m = new RegExp('"' + k + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"').exec(s || '');
    if (!m) return null;
    try { return JSON.parse('"' + m[1] + '"'); } catch (e) { return m[1]; }
  };
  function resError(row) {
    if (row.result == null) return null;
    const o = parseObj(row.result);
    if (o && o.error != null) return String(o.error);
    return /^\s*\{\s*"error"/.test(row.result) ? field(row.result, 'error') : null;
  }
  function quoteFound(row) {
    const o = parseObj(row.result);
    if (o && typeof o.found === 'boolean') return o.found;
    if (row.result == null) return null;
    return !/"found":\s*false/.test(row.result);
  }
  const TOOL_GROUP = {
    search_archive: 'search_archive', read_doc: 'read_doc', read_file: 'read_file', list_dir: 'read_file',
    check_quote: 'check_quote', write_file: 'write', append_file: 'write', delegate: 'delegate',
  };
  function rowClass(row) {
    if (row.kind === 'turn') {
      const c = [];
      if (row.ev.reasoning) c.push('think');
      if ((row.ev.content || '').trim()) c.push('say');
      return c;
    }
    const c = [TOOL_GROUP[row.call.name] || 'other'];
    if (resError(row) != null) c.push('err');
    if (row.call.name === 'check_quote' && quoteFound(row) === false) c.push('miss');
    return c;
  }
  function callSummary(row, d, label) {
    const name = row.call.name;
    const a = args(row.call);
    const res = row.result;
    const o = parseObj(res);
    const s = el('div', { class: 'csum' });
    const x = (...k) => el('span', { class: 'x' }, ...k);
    const put = (...k) => add(s, k); // skips null, unlike Node.append
    switch (name) {
      case 'search_archive': {
        const bits = [];
        if (a.who) bits.push('作者 ' + a.who);
        if (a.layer) bits.push(LAYER[a.layer] || a.layer);
        if (a.source) bits.push('来源 ' + a.source);
        if (a.since || a.until) bits.push((a.since || '') + '–' + (a.until || ''));
        const n = o && o.n != null ? o.n : (/"n":\s*(\d+)/.exec(res || '') || [])[1];
        put(el('span', { class: 'q' }, a.query ? '「' + a.query + '」' : '（没写检索词）'), ' ',
          x(bits.join(' · '), n != null ? (bits.length ? ' · ' : '') + '命中 ' + n + ' 条' : ''));
        break;
      }
      case 'read_doc': {
        const title = (o && o.title) || field(res, 'title');
        const day = (o && o.day) || field(res, 'day');
        const src = (o && o.source) || field(res, 'source');
        const who = (o && o.who) || field(res, 'who');
        put(el('span', { class: 'q' }, title ? cut(title, 140) : a.doc_id || ''), ' ',
          x([a.doc_id, day, src, who].filter(Boolean).join(' · ')));
        break;
      }
      case 'read_file':
      case 'list_dir':
        put(el('span', { class: 'q mono', style: 'font-size:12.5px' }, a.path || ''), a.start_line ? x(' 从第 ' + a.start_line + ' 行') : null);
        break;
      case 'check_quote': {
        const found = quoteFound(row);
        put(el('span', { class: 'q' }, '“' + cut(a.quote, 160) + '”'), ' ', x(a.doc_id || ''), ' ',
          found === false ? el('span', { class: 'bad' }, '✕ 没核上') : found ? x('✓ 核上了') : null);
        break;
      }
      case 'write_file':
      case 'append_file':
        put(el('span', { class: 'q mono', style: 'font-size:12.5px' }, a.path || ''),
          typeof a.content === 'string' ? x('（' + a.content.length.toLocaleString('en-US') + ' 字）') : null);
        break;
      case 'delegate': {
        const i = d.agents.findIndex(y => y.name === a.name);
        put(i >= 0 ? el('a', { href: agentHref(label, i) }, (IDX.stage[a.skill] || a.skill || '') + ' · ' + a.name) : (a.name || ''),
          ' ', x(cut(a.brief, 80)));
        break;
      }
      case 'finish':
        put(x(cut(a.report, 120)));
        break;
      case 'rough_counts':
        put(el('span', { class: 'q' }, '「' + (a.query || '') + '」'), ' ', x([a.who, LAYER[a.layer] || a.layer, a.since].filter(Boolean).join(' · ')));
        break;
      default:
        put(x(cut(row.call.args, 120)));
    }
    const err = resError(row);
    if (err != null) put(el('div', { class: 'bad' }, '出错：' + cut(err, 200)));
    else if (res == null) put(el('div', { class: 'x' }, '记录里没有这次调用的返回'));
    return s;
  }
  function kv(o) {
    if (!o || typeof o !== 'object') return String(o);
    const out = [];
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (k === 'hits' && Array.isArray(v)) {
        out.push('hits:');
        v.forEach(h => out.push('  · ' + [h.day, h.source, h.who, h.id].filter(Boolean).join(' · ') + '\n    ' + (h.title || '') + (h.snippet ? '\n    ' + String(h.snippet).replace(/\s+/g, ' ') : '')));
      } else if (typeof v === 'string' && (v.length > 80 || v.indexOf('\n') >= 0)) out.push(k + ':\n' + v);
      else if (v && typeof v === 'object') out.push(k + ': ' + JSON.stringify(v, null, 1));
      else out.push(k + ': ' + v);
    }
    return out.join('\n');
  }
  function ioBlock(row) {
    const d = el('details', { class: 'io' }, el('summary', null, '参数 / 返回'));
    on(d, 'toggle', () => {
      if (!d.open || d.dataset.built) return;
      d.dataset.built = '1';
      const a = parseObj(row.call.args);
      const r = parseObj(row.result);
      d.append(el('div', { class: 'lab' }, '参数'), el('pre', null, a ? kv(a) : String(row.call.args || '')));
      if (row.result != null) {
        d.append(el('div', { class: 'lab' }, '返回' + (row.result.length >= 3990 ? '（页面只存了每次返回的前 4,000 字）' : '')),
          el('pre', null, r ? kv(r) : row.result));
      }
    });
    return d;
  }
  function turnRow(row, only) {
    const ev = row.ev;
    const body = el('div', null);
    if (!only) body.append(el('div', { class: 'turnh' }, '第 ' + ((ev.turn || 0) + 1) + ' 轮'));
    if (ev.reasoning && (!only || only === 'think')) {
      const th = el('details', { class: 'think' }, el('summary', null, el('span', { class: 'lab' }, '思考'),
        cut(ev.reasoning, 90), el('span', { class: 'x' }, ' ' + ev.reasoning.length.toLocaleString('en-US') + ' 字')));
      on(th, 'toggle', () => {
        if (th.open && !th.dataset.built) {
          th.dataset.built = '1';
          th.append(el('pre', null, ev.reasoning));
        }
      });
      body.append(th);
    }
    const say = (ev.content || '').trim();
    if (say && (!only || only === 'say')) body.append(el('div', { class: 'say' }, el('span', { class: 'lab' }, '说明'), say));
    if (only) body.prepend(el('div', { class: 'turnh' }, '第 ' + ((ev.turn || 0) + 1) + ' 轮'));
    return el('div', { class: 'row', id: 'E' + row.E }, el('div', { class: 'eno' }, 'E' + row.E), body);
  }
  function callRow(row, d, label) {
    return el('div', { class: 'row', id: 'E' + row.E }, el('div', { class: 'eno' }, 'E' + row.E),
      el('div', null, el('div', { class: 'call' }, el('span', { class: 'badge' }, IDX.tool_label[row.call.name] || row.call.name),
        callSummary(row, d, label)), ioBlock(row)));
  }
  function groupSummary(rows) {
    const name = rows[0].call.name;
    const err = rows.filter(r => resError(r) != null).length;
    const bits = [];
    if (name === 'check_quote') {
      const miss = rows.filter(r => quoteFound(r) === false).length;
      bits.push('核上 ' + (rows.length - miss - err));
      if (miss) bits.push(el('span', { class: 'bad' }, '没核上 ' + miss));
    }
    if (err) bits.push(el('span', { class: 'bad' }, '出错 ' + err));
    return bits.length ? el('span', { class: 'x' }, bits.map((b, k) => [k ? '，' : '', b])) : null;
  }
  function traceView(rows, d, label, filter) {
    const out = [];
    if (filter !== 'all') {
      for (const row of rows) {
        if (!rowClass(row).includes(filter)) continue;
        out.push(row.kind === 'turn' ? turnRow(row, filter) : callRow(row, d, label));
      }
      return out.length ? out : [el('p', { class: 'empty' }, '没有。')];
    }
    let k = 0;
    while (k < rows.length) {
      const row = rows[k];
      if (row.kind === 'turn') { out.push(turnRow(row)); k++; continue; }
      let j = k;
      while (j + 1 < rows.length && rows[j + 1].kind === 'call' && rows[j + 1].call.name === row.call.name) j++;
      const run = rows.slice(k, j + 1);
      if (run.length >= 4) {
        const g = el('details', { class: 'grp' });
        const sum = el('summary', null, el('span', { class: 'eno' }, 'E' + run[0].E),
          el('span', { class: 'badge' }, IDX.tool_label[row.call.name] || row.call.name),
          el('span', null, '连续 ' + run.length + ' 次'), el('span', { class: 'x' }, '到 E' + run[run.length - 1].E), groupSummary(run));
        g.append(sum);
        g.dataset.e0 = run[0].E;
        g.dataset.e1 = run[run.length - 1].E;
        on(g, 'toggle', () => {
          if (g.open && !g.dataset.built) {
            g.dataset.built = '1';
            run.forEach(r => g.append(callRow(r, d, label)));
          }
        });
        out.push(g);
      } else run.forEach(r => out.push(callRow(r, d, label)));
      k = j + 1;
    }
    return out;
  }
  async function renderAgent(main, label, i, e) {
    const r = RUN.get(label);
    const col = el('div', { class: 'col' });
    if (!r || !r.has_record) {
      col.append(el('h1', null, '没有这份记录'), el('p', null, el('a', { href: '#/' }, '回到总览')));
      return main.replaceChildren(col);
    }
    main.replaceChildren(col);
    const loading = el('p', { class: 'loading' }, '正在读取轨迹…');
    col.append(loading);
    const d = await getJSON(runPath(label));
    const a = d.agents[i];
    if (!a) {
      loading.replaceWith(el('p', null, '这次运行里没有这个 agent。', el('a', { href: runHref(label) }, '回到这次运行')));
      return;
    }
    const events = a.trace ? await getJSON(tracePath(a.trace)) : [];
    loading.remove();
    const rows = flatten(events);
    const ncalls = rows.filter(x => x.kind === 'call').length;
    col.append(crumb(el('a', { href: runHref(label) }, '‹ ' + runName(r))));
    col.append(el('h1', null, a.stage + ' · ' + a.name));
    const meta = [a.model, a.at ? (a.at + '–' + (a.ended || '?') + '（北京时间' + (a.t1 != null ? '，' + durSec(a.t1 - (a.t0 || 0)) : '') + '）') : null,
      a.turns + ' 轮', ncalls + ' 次工具调用'];
    col.append(el('p', { class: 'meta' }, meta.filter(Boolean).join(' · ')));
    const order = Object.keys(IDX.tool_label);
    const tools = Object.entries(a.tools || {}).sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0]));
    col.append(el('div', { class: 'chips' },
      el('span', { class: 'chip' + (END_BAD.has(a.end) ? ' warn' : '') }, END[a.end] || a.end),
      tools.map(([k, v]) => el('span', { class: 'chip' }, (IDX.tool_label[k] || k) + ' ' + v))));
    if (a.failed) {
      const f = (d.failures || []).find(x => x.name === a.name);
      const c = (d.checks.find(x => x.key === 'failures') || { items: [] }).items.find(x => x.agent === a.i) || {};
      let after = '没有别的 agent 接手。';
      if (c.taken_over_by != null) after = ['后来由 ', agentLink(d, label, c.taken_over_by), ' 重做。'];
      else if (c.covered_by) after = ['后来 ', agentLink(d, label, c.covered_by.agent), ' 写了它任务里点名的 ', el('span', { class: 'mono' }, c.covered_by.path), '。'];
      col.append(el('div', { class: 'warnbox' }, el('b', null, '连不上模型，中断了。'), f ? ' ' + f.error : '', el('div', null, after)));
    }
    if (a.quotes_bad && a.quotes_bad.length) {
      col.append(el('p', { class: 'meta' }, '没核上的原话 ' + a.quotes_bad.length + ' 条：',
        a.quotes_bad.map((q, k) => [k ? '、' : '', el('a', { href: agentHref(label, i, q.E) }, 'E' + q.E)])));
    }
    if (a.brief) {
      col.append(el('h2', null, a.lead ? '收到的任务' : '收到的任务说明'), clamp(md(a.brief)));
      if (a.brief_lead) {
        col.append(el('div', { class: 'warnbox' }, el('b', null, '主 agent 写的版本和它收到的不一样，'), '下面是主 agent 写的版本：', clamp(md(a.brief_lead))));
      }
    }
    // trace
    col.append(el('h2', null, '完整轨迹'),
      el('p', { class: 'hint' }, '按顺序列出每一轮的思考、说明和工具调用。E 编号是这份记录里的顺序号。思考是模型自己输出的内容，原样显示。'));
    const counts = {};
    rows.forEach(x => rowClass(x).forEach(c => { counts[c] = (counts[c] || 0) + 1; }));
    const FILTERS = [['all', '全部'], ['think', '思考'], ['say', '说明'], ['search_archive', '搜档案'], ['read_doc', '读原文'],
      ['read_file', '读文件'], ['check_quote', '核对引文'], ['write', '写入'], ['delegate', '派任务'], ['miss', '没核上'], ['err', '出错']];
    const list = el('div', { class: 'trace' });
    const bar = el('div', { class: 'filters', role: 'toolbar', 'aria-label': '筛选' });
    let cur = 'all';
    for (const [key, name] of FILTERS) {
      if (key !== 'all' && !counts[key]) continue;
      const b = el('button', { type: 'button', class: 'pill' + (key === 'miss' || key === 'err' ? ' warn' : '') + (key === cur ? ' on' : ''), 'aria-pressed': key === cur ? 'true' : 'false' },
        name, key !== 'all' ? el('span', { class: 'n' }, counts[key]) : null);
      on(b, 'click', () => {
        cur = key;
        bar.querySelectorAll('.pill').forEach(p => { p.classList.remove('on'); p.setAttribute('aria-pressed', 'false'); });
        b.classList.add('on');
        b.setAttribute('aria-pressed', 'true');
        list.replaceChildren(...traceView(rows, d, label, key));
        const top = list.getBoundingClientRect().top + window.scrollY - 110;
        if (window.scrollY > top) window.scrollTo(0, top);
      });
      bar.append(b);
    }
    col.append(bar, list);
    list.replaceChildren(...(rows.length ? traceView(rows, d, label, 'all') : [el('p', { class: 'empty' }, '这份轨迹是空的。')]));
    if (a.report) col.append(el('h2', null, '交回的报告（原话）'), clamp(md(a.report)));
    const ord = agentOrder(d);
    const k = ord.findIndex(x => x.i === a.i);
    const prev = ord[k - 1], next = ord[k + 1];
    col.append(el('div', { class: 'pager' },
      prev ? el('a', { href: agentHref(label, prev.i) }, '‹ ' + prev.stage + ' · ' + prev.name) : el('span'),
      next ? el('a', { href: agentHref(label, next.i) }, next.stage + ' · ' + next.name + ' ›') : el('span')));
    if (e) jumpTo(list, e);
  }
  function jumpTo(list, e) {
    let target = list.querySelector('#E' + e);
    if (!target) {
      const g = [...list.querySelectorAll('details.grp')].find(x => +x.dataset.e0 <= e && e <= +x.dataset.e1);
      if (g) {
        g.open = true;
        g.dispatchEvent(new Event('toggle'));
        target = list.querySelector('#E' + e);
      }
    }
    if (!target) return;
    requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'start' });
      target.classList.add('hit');
      setTimeout(() => target.classList.remove('hit'), 2400);
    });
  }

  // ---------- routing ----------
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const p = h.split('/');
    if (p[0] === 'run' && p[1]) {
      if (p[2] === 'a' && /^\d+$/.test(p[3] || '')) return { view: 'agent', label: p[1], i: +p[3], e: /^\d+$/.test(p[4] || '') ? +p[4] : null };
      return { view: 'run', label: p[1] };
    }
    return { view: 'home' };
  }
  let seq = 0;
  async function render() {
    const r = route();
    const main = document.getElementById('main');
    const my = ++seq;
    renderRail(r);
    try {
      if (r.view === 'home') renderHome(main);
      else if (r.view === 'run') await renderRun(main, r.label);
      else await renderAgent(main, r.label, r.i, r.e);
      if (my === seq && !(r.view === 'agent' && r.e)) window.scrollTo(0, 0);
      const name = r.view === 'home' ? '' : (RUN.get(r.label) ? runName(RUN.get(r.label)) : '');
      document.title = (name ? name + ' · ' : '') + '研究 agent · 运行后台';
    } catch (e) {
      if (my !== seq) return;
      main.replaceChildren(el('div', { class: 'col' }, el('h1', null, '读取失败'),
        el('p', null, String(e && e.message || e)),
        on(el('button', { class: 'btn', type: 'button' }, '再试一次'), 'click', render)));
    }
  }
  document.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('a[data-scroll]');
    if (!a) return;
    ev.preventDefault();
    const t = document.getElementById(a.getAttribute('data-scroll'));
    if (t) t.scrollIntoView({ block: 'start' });
  });
  async function boot() {
    try {
      IDX = await getJSON(DATA + 'runs.json');
    } catch (e) {
      document.getElementById('main').replaceChildren(el('div', { class: 'col' }, el('h1', null, '读不到运行记录'),
        el('p', null, String(e && e.message || e)), on(el('button', { class: 'btn', type: 'button' }, '再试一次'), 'click', boot)));
      return;
    }
    IDX.runs.forEach(r => RUN.set(r.label, r));
    document.getElementById('asof').textContent = '数据截至 ' + (IDX.generated || '—');
    window.addEventListener('hashchange', render);
    render();
  }
  boot();
})();
