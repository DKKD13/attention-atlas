window.__ModuleLoader__.load({
	id: "dsh-atlas",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		const React = require("react");
		const h = React.createElement;
		const { useState, useEffect, useRef } = React;

		// Browser half of dsh-atlas: the Atlas iframe as a left-nav page and as a
		// right-pane tab beside the conversation, one long-poll to the host that
		// carries reload versions, agent commands and run progress, and the
		// iframe's messages back: atlas.view to the host, atlas.cite into the
		// conversation input as a draft (never sent).

		const NS = "dshAtlas";
		const PANEL_ID = "atlas";
		const TAB_ID = "dsh-atlas";
		const TAB_KIND = "atlas";
		const STATE_URL = "/api/atlas/state";
		const ACTION_URL = "/api/atlas/action";
		const APP_URL = "/api/atlas/app/index.html";
		const PANEL_CSS_URL = "/api/atlas/ui/panel.css";
		const ASK_ID = "atlas-ask";
		const zh = { panel: "Atlas", ask: "问 Atlas", tab: "Atlas", guide: "Atlas 研究面板", guideDesc: "信号、技术方向、资料库，边聊边看", opening: "正在打开 Atlas 对话…" };
		const en = { panel: "Atlas", ask: "Ask Atlas", tab: "Atlas", guide: "Atlas research panel", guideDesc: "Signals, directions and sources beside the chat", opening: "Opening the Atlas conversation…" };

		// ------------------------------------------------------------------ shared store
		const store = {
			snap: { rev: -1, version: 0, run: null, view: null, layout: null, lastCommand: 0 },
			frames: new Set(),       // { el, panel, sessionId }
			pending: null,           // a command waiting for a frame to mount
			notice: null,            // { text, at }
			listeners: new Set(),
			emit() { for (const l of [...this.listeners]) l(); },
			subscribe(l) { this.listeners.add(l); return () => this.listeners.delete(l); },
		};
		const post = (body) => fetch(ACTION_URL, { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
		// A failure stays until the person closes it: it says why something did not happen, and six seconds is not
		// long enough to read it. A plain confirmation still goes away by itself.
		let noticeSeq = 0;
		const say = (text, bad) => {
			const id = ++noticeSeq;
			store.notice = { text, at: Date.now(), id, bad: !!bad };
			store.emit();
			if (bad) return;
			setTimeout(() => { if (store.notice && store.notice.id === id) { store.notice = null; store.emit(); } }, 6000);
		};
		const hushNotice = () => { store.notice = null; store.emit(); };

		function frameHash(f) {
			try { return f.el.contentWindow.location.hash || ""; } catch (e) { return ""; }
		}
		function srcFor(address, version) {
			const hash = address ? "#" + String(address).replace(/^#/, "") : "";
			// in a frame the page asks nothing of its own accord; with a library address configured it reads the whole
			// store on this machine instead of the rows the agent read (the host checked that it is a loopback address)
			const lib = store.snap && (store.snap.libraryPath || store.snap.libraryHub);
			return APP_URL + "?embed=1&agent=dsh&v=" + version + (lib ? "&hub=" + encodeURIComponent(lib) : "") + hash;
		}
		function lastAddress() {
			const v = store.snap.view;
			if (v && v.state && v.state.hash) return v.state.hash.replace(/^#/, "");
			return "overview";
		}

		function ensurePanelCss(version) {
			let link = document.querySelector("link[data-dsh-atlas-panel]");
			if (!link) { link = document.createElement("link"); link.rel = "stylesheet"; link.setAttribute("data-dsh-atlas-panel", ""); document.head.appendChild(link); }
			const href = PANEL_CSS_URL + "?v=" + version;
			if (link.getAttribute("href") !== href) link.setAttribute("href", href);
			return () => link.remove();
		}

		// ------------------------------------------------------------------ commands from the host
		let ui = null; // { openSide(), openFull() } set in apply

		// what the page understands: atlas.open {v, note} and atlas.filter {v, filters, note}; a note shows with 「回到之前」
		function pageMessage(cmd) {
			if (cmd.kind === "open") return { type: "atlas.open", v: cmd.address, note: cmd.note || undefined };
			if (cmd.kind === "filter") return { type: "atlas.filter", v: cmd.view, filters: cmd.filters, note: cmd.note || undefined };
			return null;
		}
		function sendTo(f, cmd) {
			// named origin, not "*": the page is served by this host, so a frame that has been navigated somewhere
			// else is not sent the command at all instead of being sent it anyway
			try { f.el.contentWindow.postMessage(pageMessage(cmd), window.location.origin); return true; } catch (e) { return false; }
		}

		function applyCommand(cmd) {
			if (cmd.kind === "open" || cmd.kind === "filter") {
				if (store.frames.size === 0) {
					store.pending = cmd;
					if (ui) ui.openSide();
					return;
				}
				let n = 0;
				for (const f of store.frames) if (sendTo(f, cmd)) n++;
				post({ op: "ack", id: cmd.id, panels: n });
			} else if (cmd.kind === "layout") {
				if (ui) {
					if (cmd.layout === "full") ui.openFull();
					else if (cmd.layout === "wide") { ui.openSide(); setTimeout(() => chatFold.set(true), 300); }
					else { ui.openSide(); chatFold.set(false); }
				}
				setTimeout(() => post({ op: "ack", id: cmd.id, panels: Math.max(1, store.frames.size) }), 800);
			}
		}

		// a change the page fetches by itself (notes, thinking cards, marks): no reload, the reader keeps their place
		function tellFrames(msg) {
			for (const f of store.frames) { try { f.el.contentWindow.postMessage(msg, window.location.origin); } catch (e) { /* ignore */ } }
		}

		// ------------------------------------------------------------------ 收起对话 / 展开对话
		// DSH's right pane has two presentations: beside the conversation ("push") and covering it ("fullscreen", the same
		// switch as the pane's own button and ⌥⌘↵). Collapsing the chat is the fullscreen presentation with Atlas in front;
		// the choice is remembered in this browser and put back when Atlas is opened again. DSH itself is not changed.
		const FOLD_KEY = "dsh-atlas-chat-folded";
		const chatFold = {
			right: null,
			remembered() { try { return localStorage.getItem(FOLD_KEY) === "1"; } catch (e) { return false; } },
			remember(on) { try { localStorage.setItem(FOLD_KEY, on ? "1" : "0"); } catch (e) { /* private mode */ } },
			// below 768px DSH already covers the conversation by itself, so there is nothing to fold
			available() {
				const r = this.right;
				try { return !!(r && typeof r.toggleFullscreen === "function" && typeof r.commandTarget === "function" && !(r.host && typeof r.host.autoFullscreen === "function" && r.host.autoFullscreen())); } catch (e) { return false; }
			},
			folded() {
				const r = this.right;
				try { if (!r || !r.isExpanded()) return false; const surface = r.mountedSurface && r.mountedSurface(); return !!(surface && surface.layout && surface.layout.mode === "fullscreen"); } catch (e) { return false; }
			},
			set(on, keep) {
				if (!keep) this.remember(on);
				if (!this.available() || this.folded() === on) { store.emit(); return this.folded() === on; }
				try {
					const r = this.right;
					if (on && !r.isExpanded()) r.toggleExpanded();
					const target = r.commandTarget(null);
					if (target) r.toggleFullscreen(target);
				} catch (e) { console.warn("dsh-atlas: fold chat", e); }
				store.emit();
				return this.folded() === on;
			},
		};

		// ------------------------------------------------------------------ 右栏宽度 35% / 50% / 65%
		// DSH gives plugins no way to set the right pane's width and no CSS variable for it. Its frame draws a drag handle
		// on the pane's left edge ([data-side="rightbar"], 300 px to 70 % of the window) and keeps the dragged width while
		// DSH is open. A preset moves that same handle by the distance to the preset, the way a drag does: a press and a
		// release on the handle. The handle asks to capture the pointer, which a scripted press cannot have, so capture
		// is a no-op on that element for the two events. Where there is no handle (chat folded away, narrow window, a DSH
		// without it) the switch is not shown. The choice is remembered in this browser and put back when Atlas opens.
		const WIDTH_KEY = "dsh-atlas-pane-width";
		const WIDTHS = [["35", 0.35], ["50", 0.5], ["65", 0.65]];
		const paneWidth = {
			remembered() { try { const v = localStorage.getItem(WIDTH_KEY); return WIDTHS.some((w) => w[0] === v) ? v : null; } catch (e) { return null; } },
			remember(key) { try { localStorage.setItem(WIDTH_KEY, key); } catch (e) { /* private mode */ } },
			handle() { try { return document.querySelector('[data-side="rightbar"]'); } catch (e) { return null; } },
			// the pane's width now and the frame's: the handle sits at frame width minus pane width
			measure() {
				const hd = this.handle(), fr = hd && hd.parentElement;
				if (!hd || !fr) return null;
				const W = fr.getBoundingClientRect().width, left = parseFloat(hd.style.left);
				return W > 0 && Number.isFinite(left) ? { hd, W, now: W - left } : null;
			},
			available() { return !chatFold.folded() && !!this.measure(); },
			// which preset the pane is at now (within 3 % of the window), or null after a hand drag
			current() { const m = this.measure(); if (!m) return null; const hit = WIDTHS.find((w) => Math.abs(m.now / m.W - w[1]) < 0.03); return hit ? hit[0] : null; },
			set(key, keep) {
				const w = WIDTHS.find((x) => x[0] === key);
				if (!w) return false;
				if (!keep) this.remember(key);
				const m = this.measure();
				if (!m) { store.emit(); return false; }
				const target = Math.max(300, Math.min(m.W * 0.7, Math.round(m.W * w[1]))), dx = Math.round(m.now - target);
				if (Math.abs(dx) >= 2) {
					const hd = m.hd, r = hd.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(40, r.height / 2);
					const ev = (type, cx) => new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0, buttons: type === "pointerdown" ? 1 : 0, clientX: cx, clientY: y });
					hd.setPointerCapture = () => {}; hd.releasePointerCapture = () => {}; hd.hasPointerCapture = () => false;
					try { hd.dispatchEvent(ev("pointerdown", x)); hd.dispatchEvent(ev("pointerup", x + dx)); }
					catch (e) { console.warn("dsh-atlas: pane width", e); }
					finally { delete hd.setPointerCapture; delete hd.releasePointerCapture; delete hd.hasPointerCapture; }
				}
				store.emit();
				return true;
			},
		};

		function reloadFrames(version) {
			for (const f of store.frames) {
				const hash = frameHash(f).replace(/^#/, "");
				try { f.el.src = srcFor(hash || lastAddress(), version); } catch (e) { /* ignore */ }
			}
		}

		let polling = false;
		async function pollLoop(signal) {
			if (polling) return;
			polling = true;
			let first = true, cmdSeen = 0;
			while (!signal.aborted) {
				try {
					const q = first ? "since=-1&cmd=0" : "since=" + store.snap.rev + "&wait=1&cmd=" + cmdSeen;
					const res = await fetch(STATE_URL + "?" + q, { credentials: "same-origin", cache: "no-store", signal });
					if (!res.ok) throw new Error("state " + res.status);
					const s = await res.json();
					const prev = store.snap;
					store.snap = s;
					if (first) {
						// a command queued while no browser was here, recently enough to still mean something
						const recent = s.commands.filter((c) => (c.kind === "open" || c.kind === "filter") && Date.now() - c.at < 120000).pop();
						if (recent) applyCommand(recent);
					} else {
						for (const c of s.commands) if (c.id > cmdSeen) applyCommand(c);
						if (s.version !== prev.version) reloadFrames(s.version);
						else if (s.notesRev !== prev.notesRev) tellFrames({ type: "atlas.notes" });
					}
					cmdSeen = Math.max(cmdSeen, s.lastCommand || 0);
					ensurePanelCss(s.version);
					first = false;
					store.emit();
				} catch (e) {
					if (signal.aborted) break;
					await new Promise((r) => setTimeout(r, 3000));
				}
			}
			polling = false;
		}

		// ------------------------------------------------------------------ messages from the iframe
		let cite = null; // (text, sessionId) => Promise, set in apply
		// the panel blocks that are in the document right now, around this frame
		function panelBlocks(el) {
			const wrap = el && el.closest ? el.closest(".atlas-wrap") : null;
			if (!wrap) return [];
			return [...wrap.querySelectorAll("[data-block^='panel.']")].map((n) => n.dataset.block);
		}
		// what a quote from the page reads like in the input: where it is from, its title and the words picked;
		// no ids, no markdown quote marks, no instructions for the agent (the agent finds the record by its title)
		const IDISH = /\b(?:arxiv|x|github|substack|huggingface|hf|rss|youtube|web)(?::[^\s，。、；)）]+)+/gi;
		function cleanCite(d) {
			const text = String(d.text || ""), ref = d.ref || {};
			const first = text.split("\n")[0], head = (first.match(/^\[([^\]]*)\]/) || [])[1] || "";
			const where = head.split("·").map((x) => x.trim().replace(/^Atlas\s*/, "")).filter((x) => x && !/^[\d-]+$/.test(x) && !/^\d{1,2}-\d{2}$/.test(x) && !/^(uid|资料)\s/.test(x)).join(" · ");
			let title = typeof ref.title === "string" && ref.title && ref.title[0] !== "[" ? ref.title : "";
			if (!title) {
				let rest = head ? first.slice(head.length + 2).trim() : first.trim();
				if (rest.indexOf("：") >= 0) rest = rest.slice(rest.indexOf("：") + 1);
				title = rest.split(/\s{2,}| 请| 这条| 回放批次/)[0];
			}
			title = title.replace(IDISH, "").replace(/\s+/g, " ").trim();
			if (title.length > 90) title = title.slice(0, 89) + "…";
			const body = text.split("\n").filter((l) => /^>\s?/.test(l)).map((l) => l.replace(/^>\s?/, "").trim()).filter(Boolean).join(" ").replace(IDISH, "").trim();
			const words = body.length > 600 ? body.slice(0, 599) + "…" : body;
			return "Atlas" + (where ? " · " + where : "") + (title ? "｜" + title : "") + (words ? "\n「" + words + "」" : "");
		}
		function onMessage(e) {
			// A frame's window object survives navigation, so e.source alone does not say that the page in it is
			// still ours: without this check a document navigated into the frame could pass itself off as the page
			// and write a draft into the conversation input through atlas.cite.
			if (e.origin !== window.location.origin) return;
			const d = e.data || {};
			if (typeof d.type !== "string" || !d.type.startsWith("atlas.")) return;
			let frame = null;
			for (const f of store.frames) if (f.el.contentWindow === e.source) frame = f;
			if (!frame) return;
			if (d.type === "atlas.view") {
				// The page's first atlas.view can be sent before it has read its own hash; ask the page again a moment later
				// (same origin) and report what it says then.
				setTimeout(() => {
					let st = d.state;
					let blocks = null;
					try {
						const A = frame.el.contentWindow.Atlas;
						const live = A && A.state(); if (live) st = live;
						if (A && typeof A.blocks === "function") blocks = A.blocks();
					} catch (err) { /* keep the message's state */ }
					// the panel's own strips and sheet are blocks too, so the agent can point at them by the same handle
					const mine = panelBlocks(frame.el);
					if (mine.length) blocks = [...new Set([...(blocks || []), ...mine])];
					post({ op: "view", panel: frame.panel, state: Object.assign({}, st, { hash: frameHash(frame), blocks }) });
				}, 300);
			} else if (d.type === "atlas.ask" && typeof d.text === "string" && d.text.trim()) {
				// the question box on the page: the person pressed send there, so it is sent, into the conversation
				// beside the page; if this DSH cannot send for a plugin it lands as a draft instead
				const text = d.text.trim().slice(0, 4000);
				Promise.resolve().then(() => (chat.send ? chat.send(frame.sessionId, text) : Promise.reject(new Error("no send"))))
					.catch(() => (cite ? cite(text, frame.sessionId).then(() => say("已放进对话输入框，回车发送")) : Promise.reject(new Error("这个 DSH 没有对话输入接口"))))
					.catch((err) => say("没能发到对话：" + (err && err.message ? err.message : err), true));
			} else if (d.type === "atlas.cite" && typeof d.text === "string" && cite) {
				cite(cleanCite(d), frame.sessionId).then(
					(status) => (status === "blocked" ? say("对话正在发送，引用没有放进输入框", true) : say("已放进对话输入框，改好后再发")),
					(err) => say("没能放进输入框：" + (err && err.message ? err.message : err), true),
				);
			}
		}

		// ------------------------------------------------------------------ components
		function useStore() {
			const [, set] = useState(0);
			useEffect(() => store.subscribe(() => set((n) => n + 1)), []);
			return store;
		}

		const click = (body) => fetch(ACTION_URL, { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", "x-atlas-click": "1" }, body: JSON.stringify(body) })
			.then((r) => r.json()).catch((e) => ({ ok: false, detail: String(e) }));
		const bj = (ms) => ms ? new Date(ms + 8 * 3600000).toISOString().slice(11, 16) : "";

		// The plan waiting for the owner: what will run, whose quota, the launcher's warnings, and the only way to start it.
		function PlanStrip(props) {
			const p = props.plan;
			const [busy, setBusy] = useState(false);
			const go = (op) => { if (busy) return; setBusy(true); click({ op, plan: p.id }).then((r) => { setBusy(false); if (r && r.ok === false) say(r.detail || r.error || "没有启动", true); }); };
			// the plan arrives on its own while the person is elsewhere in DSH, so it is a live region: a group is not
			// announced when its content appears
			const notes = (p.warnings || []).slice();
			if (!p.enabled) notes.push("真正启动还没有开放，先在对话里说一声");
			return h("div", { className: "atlas-strip atlas-plan", "data-state": "plan", "data-block": "panel.plan", role: "region", "aria-live": "polite", "aria-label": "启动计划" },
				h("b", null, "待确认"),
				h("span", { className: "atlas-step" }, [p.date, p.model + (p.quota ? "（" + p.quota + "）" : ""), "从 " + ((p.from && p.from.line) || "主线") + ((p.from && p.from.day) ? " " + p.from.day + " 的日终快照" : ""), p.scale].filter(Boolean).join(" · ")),
				h("span", { className: "atlas-actions" },
					// aria-disabled, not disabled: a button that is busy keeps the focus that is on it, and the reason
					// a start is not open is in the strip's own words above instead of in a title nobody can reach
					h("button", { type: "button", className: "atlas-btn atlas-go", "aria-disabled": busy || !p.enabled ? "true" : undefined, "aria-busy": busy ? "true" : undefined, onClick: () => { if (!p.enabled) { say("真正启动还没有开放", true); return; } go("confirm"); } }, busy ? "正在启动…" : "确认启动"),
					h("button", { type: "button", className: "atlas-btn", "aria-disabled": busy ? "true" : undefined, "aria-label": "取消启动计划", onClick: () => go("cancel") }, "取消")),
				notes.length ? h("span", { className: "atlas-warn" }, "提醒：" + notes.join("；")) : null);
		}

		// The last merge of a finished run into the Atlas data: which day, and what is still missing; a refusal verbatim.
		function mergeText(m) {
			if (m.ok) return "已把 " + m.day + " 并进 Atlas（运行 " + m.label + (m.again ? "，重新构建" : "") + "）：" + (m.noCard || []).length + " 条信号还没有改写卡片，" + (m.unread || []).length + " 条还没判断阶段";
			return (m.label || "这次运行") + " 没有并进 Atlas（" + m.error + "）：" + m.detail;
		}
		let mergeSeen = 0;
		function MergeStrip(props) {
			const m = props.merge;
			const [, set] = useState(0);
			if (m.at <= mergeSeen) return null;
			return h("div", { className: "atlas-strip", "data-state": m.ok ? "merged" : "merge-failed", "data-block": "panel.merge", role: "status", "data-merge": m.ok ? "ok" : m.error },
				h("b", null, m.ok ? "已并入" : "没有并入"),
				h("span", { className: "atlas-step" }, mergeText(m)),
				h("span", { className: "atlas-actions" }, h("button", { type: "button", className: "atlas-btn", "aria-label": "知道了，关闭并入结果", onClick: () => { mergeSeen = m.at; set((n) => n + 1); } }, "知道了")));
		}

		let runSeen = 0;
		function Strip() {
			const s = useStore();
			const [, tick] = useState(0);
			const [stopping, setStopping] = useState(false);
			useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 2000); return () => clearInterval(t); }, []);
			const run = s.snap.run;
			const now = Date.now();
			const hostNotice = s.snap.notice && now - s.snap.notice.at < 8000 ? s.snap.notice.text : null;
			const mine = s.notice;
			const notice = mine ? mine.text : hostNotice;
			const noticeEl = notice ? h("div", { className: "atlas-strip", "data-state": "notice", "data-block": "panel.notice", role: "status" },
				h("span", { className: "atlas-step" }, notice),
				mine && mine.bad ? h("span", { className: "atlas-actions" }, h("button", { type: "button", className: "atlas-btn", "aria-label": "知道了，关闭这条提示", onClick: hushNotice }, "知道了")) : null) : null;
			const plan = s.snap.plan && s.snap.plan.expiresAt > now ? h(PlanStrip, { key: s.snap.plan.id, plan: s.snap.plan }) : null;
			let runEl = null;
			if (run) {
				// a run that failed says why, so it stays until the person closes it; a run that finished or was
				// stopped goes away by itself after twenty seconds
				const held = run.state === "failed" && run.endedAt && run.endedAt > runSeen;
				const fresh = run.state !== "running" && run.endedAt && (held || now - run.endedAt < 20000);
				if (run.state === "running" || fresh) {
					const label = run.state === "running" ? "运行中" : run.state === "done" ? "运行完成，面板已刷新" : run.state === "stopped" ? "运行已停止" : "运行失败";
					const mins = run.startedAt ? Math.max(0, Math.round((now - run.startedAt) / 60000)) : null;
					const model = run.model ? run.model + (run.quota ? "（" + run.quota + "）" : "") : null;
					const detail = run.state === "running"
						? [run.id, model, "开始 " + bj(run.startedAt), mins === null ? null : "已跑 " + mins + " 分钟", run.agentsSeen ? "看到 " + run.agentsSeen + " 个 agent" : null, run.step].filter(Boolean).join(" · ")
						: [run.id, model, run.state === "done" && run.agentsDone != null ? run.agentsDone + "/" + run.agentsSeen + " 个 agent" : null, run.step, run.reason].filter(Boolean).join(" · ");
					const stop = () => { if (stopping) return; setStopping(true); click({ op: "stop", label: run.id }).then((r) => { setStopping(false); if (r && r.ok === false) say(r.detail || r.error, true); }); };
					// only the state word is live: the detail carries a minute counter, and a whole strip that
					// re-announced itself every minute would read the run and its buttons out again each time
					runEl = h("div", { className: "atlas-strip", "data-state": run.state, "data-block": "panel.run", role: "region", "aria-label": "运行状态", "data-run": run.id },
						h("b", { role: "status" }, label),
						h("span", { className: "atlas-step", "aria-live": "off" }, detail),
						run.state === "running"
							? h("span", { className: "atlas-actions" }, h("button", { type: "button", className: "atlas-btn atlas-stop", "aria-disabled": stopping ? "true" : undefined, "aria-busy": stopping ? "true" : undefined, "aria-label": "停止运行 " + run.id, onClick: stop }, stopping ? "正在停止…" : "停止"))
							: held ? h("span", { className: "atlas-actions" }, h("button", { type: "button", className: "atlas-btn", "aria-label": "知道了，关闭这次失败的提示", onClick: () => { runSeen = run.endedAt; tick((n) => n + 1); } }, "知道了")) : null);
				}
			}
			const merge = s.snap.merge ? h(MergeStrip, { key: "m" + s.snap.merge.at, merge: s.snap.merge }) : null;
			if (!noticeEl && !plan && !runEl && !merge) return null;
			// the plan is the only strip that asks for something, so it goes on top: once the strips are tall enough
			// to scroll, the one that needs an answer must not be the one below the fold
			return h("div", { className: "atlas-strips", "data-block": "panel.strips" }, plan, noticeEl, runEl, merge);
		}

		const LAYER = { researchers: "研究者", field: "研究圈", outside: "外部" };
		const PHASE = { running: "在跑", done: "已完成", failed: "失败", stopped: "已停止" };
		// The run sheet: what the launcher says it can run (days, flagged when a layer of material is missing), which models
		// on which quota, and the lines. Read-only: starting a run goes through the agent, with the owner's confirmation.
		function RunSheet(props) {
			const [data, setData] = useState(null);
			const box = useRef(null);
			useEffect(() => {
				let live = true;
				fetch("/api/atlas/runs", { credentials: "same-origin", cache: "no-store" }).then((r) => r.json()).then((j) => { if (live) setData(j); }, (e) => { if (live) setData({ ok: false, detail: String(e) }); });
				return () => { live = false; };
			}, []);
			// a layer that floats over the page behaves like one: the focus moves in, Escape closes it, the page
			// under it is inert so Tab cannot walk into the frame it covers, and the focus goes back to the button
			useEffect(() => {
				const el = box.current;
				if (el) el.focus();
				const frame = el && el.closest(".atlas-wrap") ? el.closest(".atlas-wrap").querySelector(".atlas-frame") : null;
				if (frame) frame.inert = true;
				const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); props.onClose(); } };
				if (el) el.addEventListener("keydown", onKey);
				return () => { if (frame) frame.inert = false; if (el) el.removeEventListener("keydown", onKey); if (props.back && props.back.current) props.back.current.focus(); };
			}, []);
			const body = !data ? h("p", { className: "atlas-muted" }, "正在读取…")
				: !data.ok ? h("p", { className: "atlas-muted", "data-error": data.error }, data.detail || data.error)
				: h(React.Fragment, null,
					h("h3", null, "可跑的日期 " + (data.days || []).length + " 天"),
					h("ul", { className: "atlas-days" }, (data.days || []).map((d) => {
						const miss = Object.keys(LAYER).filter((k) => d.layers == null || d.layers[k] == null);
						return h("li", { key: d.date, "data-missing": miss.length ? miss.join(" ") : undefined },
							h("span", { className: "atlas-day" }, d.date.slice(5)), h("span", { className: "atlas-muted" }, (d.total == null ? "?" : d.total) + " 条"),
							miss.length ? h("b", { className: "atlas-flag" }, "缺" + miss.map((k) => LAYER[k]).join("、")) : null);
					})),
					h("h3", null, "模型和额度"),
					h("ul", { className: "atlas-models" }, (data.models || []).map((m) => h("li", { key: m.model }, h("span", null, m.model + (m.default ? "（默认）" : "")), h("span", { className: "atlas-muted" }, m.quota)))),
					h("h3", null, "运行线"),
					h("ul", { className: "atlas-lines" }, (data.lines || []).map((l) => h("li", { key: l.label }, h("span", null, l.label), h("span", { className: "atlas-muted" }, l.running ? "在跑" : l.stopped ? "已停止" : (l.last_day ? "快照到 " + l.last_day : "还没有快照"))))),
					h("p", { className: "atlas-muted" }, "要启动一次运行，在对话里告诉 agent 日期和模型；它会先给出计划，等你确认。"));
			return h("div", { className: "atlas-sheet", id: props.id, "data-block": "panel.runs", role: "dialog", "aria-modal": "true", "aria-labelledby": props.id + "-t", tabIndex: -1, ref: box },
				h("div", { className: "atlas-sheet-head" },
					h("h2", { id: props.id + "-t" }, "运行"),
					h("button", { type: "button", onClick: props.onClose, "aria-label": "关闭运行面板" }, "×")),
				body);
		}

		// the panel's top strip: one switch that folds the conversation away and brings it back; while folded, a slim
		// edge on the left brings it back too
		function FoldBar() {
			useStore();
			const [, tick] = useState(0);
			// the pane's own button can change the presentation too: look again now and then
			useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, []);
			const restored = useRef(false);
			useEffect(() => {
				if (restored.current) return;
				const want = paneWidth.remembered();
				if (!want) { restored.current = true; return; }
				if (paneWidth.available()) { restored.current = true; if (paneWidth.current() !== want) paneWidth.set(want, true); }
			});
			if (!chatFold.available()) return null;
			const folded = chatFold.folded();
			const widthOn = !folded && paneWidth.available(), at = widthOn ? paneWidth.current() : null;
			return h(React.Fragment, null,
				h("div", { className: "atlas-bar", "data-block": "panel.bar" },
					widthOn ? h("div", { className: "atlas-bar-seg", role: "group", "aria-label": "Atlas 占窗口的宽度" },
						h("span", { className: "atlas-bar-k", "aria-hidden": true }, "宽度"),
						WIDTHS.map(([key]) => h("button", { key, type: "button", className: "atlas-bar-btn", "aria-pressed": at === key, title: "Atlas 占窗口约 " + key + "%", onClick: () => { paneWidth.set(key); tick((n) => n + 1); } }, key + "%"))) : null,
					h("button", { type: "button", className: "atlas-bar-btn", "aria-pressed": folded, title: folded ? "把对话放回左边" : "收起左边的对话，Atlas 占满", onClick: () => chatFold.set(!folded) },
						h("svg", { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
							h("rect", { x: 1.5, y: 2, width: 11, height: 10, rx: 1.5 }), h("path", { d: "M5.5 2v10" }), h("path", { d: folded ? "M8 5.5L9.5 7 8 8.5" : "M9.5 5.5L8 7l1.5 1.5" })),
						h("span", null, folded ? "展开对话" : "收起对话"))),
				folded ? h("button", { type: "button", className: "atlas-edge", "aria-label": "展开对话", title: "展开对话", onClick: () => chatFold.set(false) }, h("span", null, "对话")) : null);
		}

		function AtlasFrame(props) {
			const ref = useRef(null);
			const [src] = useState(() => {
				const p = store.pending;
				return srcFor(p && p.kind === "open" ? p.address : lastAddress(), store.snap.version || 0);
			});
			useEffect(() => {
				const f = { el: ref.current, panel: props.panel, sessionId: props.sessionId || null };
				store.frames.add(f);
				const p = store.pending;
				const onLoad = () => {
					// the page reads its own hash on load; a filter or a note still has to be sent
					if (store.pending && store.pending === p) { setTimeout(() => { sendTo(f, p); if (p.id) post({ op: "ack", id: p.id, panels: 1 }); }, 400); store.pending = null; }
				};
				f.el.addEventListener("load", onLoad, { once: true });
				// the panel can mount before the host's first answer; if the library address arrives after it, load the
				// frame once more, so the page reads the whole store on this machine instead of the rows the agent read
				const catchUp = store.subscribe(() => {
					if (!(store.snap.libraryPath || store.snap.libraryHub) || !f.el || f.el.src.indexOf("hub=") >= 0) return;
					try { f.el.src = srcFor(frameHash(f).replace(/^#/, "") || lastAddress(), store.snap.version || 0); } catch (e) { /* ignore */ }
				});
				return () => { catchUp(); store.frames.delete(f); f.el.removeEventListener("load", onLoad); };
			}, [props.panel, props.sessionId]);
			const [sheet, setSheet] = useState(false);
			const runsBtn = useRef(null);
			const sheetId = "atlas-runs-" + props.panel;
			return h("div", { className: "atlas-wrap", "data-atlas-panel": props.panel },
				props.panel === "side" ? h(FoldBar) : null,
				h(Strip),
				h("button", { type: "button", className: "atlas-runs-btn", ref: runsBtn, onClick: () => setSheet(!sheet), "aria-expanded": sheet, "aria-haspopup": "dialog", "aria-controls": sheetId }, "运行"),
				sheet ? h(RunSheet, { id: sheetId, back: runsBtn, onClose: () => setSheet(false) }) : null,
				// The frame is same-origin on purpose (the panel reads the page's own address and Atlas object), so the
				// sandbox is not an origin boundary; what it does take away is everything the page has no use for:
				// navigating the whole DSH window away, forms, downloads and alert-style dialogs. Links to a source
				// open in a new tab, so popups stay, and that tab is not sandboxed with them.
				h("iframe", {
					ref, className: "atlas-frame", src, "data-atlas-frame": props.panel,
					sandbox: "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox",
					title: props.panel === "side" ? "Atlas 研究面板（对话侧栏）" : "Atlas 研究面板",
				}));
		}

		// The one Atlas entry. It has no page of its own: it opens the Atlas conversation (a real DSH session) in the
		// main area and puts the Atlas page in the pane on the right, the way a browser tab sits beside a chat.
		// Only a DSH without conversations (or a failed open) falls back to the page filling the main area.
		function AtlasPage() {
			const [mode, setMode] = useState("opening");
			useEffect(() => { askAtlas("").then(() => setMode("opened"), (e) => { console.warn("dsh-atlas: open chat", e); setMode("full"); }); }, []);
			if (mode === "full") return h(AtlasFrame, { panel: "full" });
			return h("div", { className: "atlas-wrap", style: { padding: 24 } }, chat.t ? chat.t("opening") : "");
		}
		function AtlasTab(props) { return h(AtlasFrame, { panel: "side", sessionId: props.sessionId }); }

		function AtlasIcon({ size }) {
			const s = size || 20;
			return h("svg", { width: s, height: s, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
				h("circle", { cx: 12, cy: 12, r: 8.5 }),
				h("path", { d: "M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5M12 3.5C9.6 5.8 8.4 8.6 8.4 12s1.2 6.2 3.6 8.5" }));
		}

		// ------------------------------------------------------------------ the Atlas conversation
		// Like DSH Projects: the server finds or creates one real DSH session for Atlas, the client opens it in the
		// main area (DSH's own conversation UI, on phones too) and puts the Atlas tab beside it.
		const chat = { open: null, reveal: null, draft: null, send: null, t: null, sessionId: null };
		async function askAtlas(text) {
			if (!chat.open) throw new Error("DSH 无会话界面");
			const r = await fetch(ACTION_URL, { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ op: "openChat" }) }).then((x) => x.json());
			if (!r || !r.ok) throw new Error((r && (r.detail || r.error)) || "没有拿到 Atlas 对话");
			chat.sessionId = r.sessionId;
			chat.open(r.sessionId);
			if (chat.reveal) chat.reveal(r.sessionId);
			if (text && chat.draft) return chat.draft(r.sessionId, text);
			return "opened";
		}

		// ------------------------------------------------------------------ Atlas inside the conversation itself
		// Three places DSH already has, so Atlas does not grow a chat of its own: a card for what the library tools
		// found, the @ menu, and a row of starter questions above the input. Each opens the Atlas tab on the right.
		const MENTION_URL = "/api/atlas/mention";
		// a click in the conversation, not a command from the agent: same path to the page, no acknowledgement owed
		function openAddress(address) {
			const cmd = { kind: "open", address: String(address || "overview").replace(/^#/, "") };
			if (ui) ui.openSide();
			if (store.frames.size === 0) { store.pending = cmd; return; }
			for (const f of store.frames) sendTo(f, cmd);
		}
		const refAddress = (ref) => {
			const r = String(ref || "");
			if (r.startsWith("lib:")) return "v=library&pin=" + encodeURIComponent(r.slice(4));
			return /^(signal|topic)-[\w.:-]+$/.test(r) ? r : null;
		};
		const day = (iso) => String(iso || "").slice(0, 10);
		const clip = (text, n) => { const x = String(text || "").replace(/\s+/g, " ").trim(); return x.length > n ? x.slice(0, n - 1) + "…" : x; };
		const KIND = { post: "帖子", reply: "回复", quote: "引用帖", repost: "转发", article: "文章", paper: "论文", release: "发版", video: "视频", podcast: "播客" };
		const TOOL_WORD = { library_search: "检索资料库", library_list: "列出资料", library_read: "读原文" };
		function toolArgs(props) {
			const b = props.block || {};
			const raw = "kind" in b ? (b.call && b.call.argsRaw) : b.argsRaw;
			try { return typeof raw === "string" && raw ? JSON.parse(raw) : (raw && typeof raw === "object" ? raw : {}); } catch (e) { return {}; }
		}
		function toolResult(props) {
			const b = props.block || {};
			if (!("kind" in b) && props.phase !== "result") return null;
			const text = (b.content || []).filter((c) => c && c.type === "text").map((c) => c.text).join("");
			let data = null;
			try { data = JSON.parse(text); } catch (e) { /* truncated or a sentence: shown as text */ }
			return { text, data, isError: !!b.isError };
		}
		// what library_search / library_list / library_read found, written the way the library writes a row
		function LibraryToolView(props) {
			const args = toolArgs(props), res = toolResult(props), name = props.toolName || "";
			const asked = [args.q ? "「" + args.q + "」" : "", args.person, args.channel, args.uid].filter(Boolean).join(" · ");
			const head = h("div", { className: "atlas-tc-head" }, h(AtlasIcon, { size: 14 }), h("b", null, TOOL_WORD[name] || name), asked ? h("span", null, asked) : null,
				res && res.data && typeof res.data.total === "number" ? h("span", { className: "atlas-tc-n" }, "共 " + res.data.total + " 条") : null);
			if (!res) return h("div", { className: "atlas-tc", "data-state": "running" }, head);
			const items = res.data ? (Array.isArray(res.data.items) ? res.data.items : res.data.uid ? [res.data] : null) : null;
			if (!items) return h("div", { className: "atlas-tc", "data-state": res.isError ? "error" : "text" }, head, h("p", { className: "atlas-tc-text" }, clip(res.text, 600)));
			const more = typeof res.data.total === "number" ? res.data.total - items.length : 0;
			const listAddress = "v=library" + (args.q ? "&q=" + encodeURIComponent(args.q) : "") + (args.person ? "&person=" + encodeURIComponent(args.person) : "") + (args.channel ? "&channel=" + encodeURIComponent(args.channel) : "");
			return h("div", { className: "atlas-tc", "data-state": "result" }, head,
				h("ul", { className: "atlas-tc-list" }, items.slice(0, 8).map((it) => h("li", { key: it.uid },
					h("button", { type: "button", className: "atlas-tc-row", onClick: () => openAddress("v=library&pin=" + encodeURIComponent(it.uid)), title: "在右侧 Atlas 打开这条" },
						h("span", { className: "atlas-tc-k" }, [KIND[it.kind] || it.kind || "", day(it.published_at)].filter(Boolean).join(" · ")),
						h("span", { className: "atlas-tc-t" }, clip(it.title || it.text, 96)),
						h("span", { className: "atlas-tc-w" }, [it.person_name || it.source_name, it.channel, it.role].filter(Boolean).join(" · ")))))),
				items.length > 8 || more > 0 ? h("button", { type: "button", className: "atlas-tc-more", onClick: () => openAddress(listAddress) }, "在 Atlas 里看全部" + (res.data.total ? " " + res.data.total + " 条" : "") + " ›") : null);
		}

		// atlas_open in the conversation: what the agent opened on the right, as a line with a button that opens it again,
		// so a reply that says 「已打开观察 47」 can be followed back to the page after the person has moved elsewhere
		function openAddressOf(args) {
			if (args.address) return String(args.address).replace(/^#/, "");
			if (!args.view) return null;
			let f = {};
			try { f = typeof args.filters === "string" && args.filters ? JSON.parse(args.filters) : (args.filters && typeof args.filters === "object" ? args.filters : {}); } catch (e) { f = {}; }
			const q = new URLSearchParams({ v: args.view });
			for (const [k, v] of Object.entries(f || {})) if (v !== null && v !== undefined && v !== "") q.set(k, Array.isArray(v) ? v.join(",") : String(v));
			return q.toString();
		}
		function addressName(a) {
			const m = String(a || "").match(/^(signal|topic|person|explore)-(.+)$/);
			if (m) return (m[1] === "signal" ? "信号 " : m[1] === "topic" ? "技术方向 " : m[1] === "explore" ? "独立挖掘报告 " : "研究者 ") + m[2];
			const v = (String(a || "").match(/(?:^|&)v=([a-z]+)/) || [])[1] || String(a || "").split("-")[0];
			return { overview: "概览", signals: "信号", topics: "技术方向", library: "资料库", map: "图谱", runs: "运行", explore: "独立挖掘" }[v] || "Atlas";
		}
		function OpenToolView(props) {
			const args = toolArgs(props), res = toolResult(props), address = openAddressOf(args);
			const head = h("div", { className: "atlas-tc-head" }, h(AtlasIcon, { size: 14 }), h("b", null, "在 Atlas 里打开"), address ? h("span", null, addressName(address)) : null);
			if (!res) return h("div", { className: "atlas-tc", "data-state": "running" }, head);
			return h("div", { className: "atlas-tc", "data-state": res.isError ? "error" : "result" }, head,
				args.note ? h("p", { className: "atlas-tc-text" }, clip(args.note, 300)) : null,
				address && !res.isError ? h("button", { type: "button", className: "atlas-tc-more", onClick: () => openAddress(address) }, "在右边看" + addressName(address) + " ›") : h("p", { className: "atlas-tc-text" }, clip(res.text, 300)));
		}

		// starter questions above the input of the Atlas conversation; a click writes the draft, the person sends it
		// plain words, at most 16 characters each; the long two share the second column of the 2x2 grid
		const STARTERS = ["今天有什么值得看？", "哪些信号还缺第二个来源？", "两周内谁在讲 KV cache？", "哪些方向圈内在讲、外面还没人讲？"];
		let startersOff = false;
		function StarterDock(props) {
			const [, set] = useState(0);
			const sid = props.sessionId;
			if (startersOff || !sid || sid !== chat.sessionId || !chat.draft) return null;
			// .atlas-starters is the size container (as wide as the input card); .atlas-starters-in lays out one row or 2x2
			return h("div", { className: "atlas-starters", role: "group", "aria-label": "可以这样问 Atlas" },
				h("div", { className: "atlas-starters-in" },
					STARTERS.map((q) => h("button", { key: q, type: "button", className: "atlas-starter", onClick: () => { chat.draft(sid, q).catch((e) => say("没能放进输入框：" + (e && e.message ? e.message : e), true)); } }, q)),
					h("button", { type: "button", className: "atlas-starter-x", "aria-label": "收起建议问题", title: "收起建议问题", onClick: () => { startersOff = true; set((n) => n + 1); } },
						h("svg", { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", "aria-hidden": "true" }, h("path", { d: "M4 4l8 8M12 4l-8 8" })))));
		}

		// the @ menu: signals, directions and library rows; the chip opens the record on the right, the model reads the record itself
		const mentionSource = {
			trigger: "@", name: "atlas", order: 40,
			async candidates(session, q) {
				const query = (q && q.query) || "";
				try {
					const r = await fetch(MENTION_URL + "?q=" + encodeURIComponent(query), { credentials: "same-origin", cache: "no-store", signal: q && q.signal }).then((x) => x.json());
					return ((r && r.items) || []).map((it) => ({ name: it.ref, label: it.label, description: it.description, section: "Atlas · " + it.section, value: it }));
				} catch (e) { return []; }
			},
			onPick(pick) {
				const it = pick && pick.candidate && pick.candidate.value;
				if (!it || !it.ref) return undefined;
				return { insert: { source: "atlas", ref: it.ref, label: it.label, appearance: "file", clipboardText: "[Atlas " + it.ref + "] " + it.label } };
			},
			openReference(session, o) {
				const address = refAddress(o && o.ref && (o.ref.ref || o.ref));
				if (!address) return false;
				openAddress(address); return true;
			},
			codec: {
				clipboardText: (ref) => "[Atlas " + ((ref && ref.ref) || ref) + "]",
				async serialize(ref, signal) {
					const id = (ref && ref.ref) || ref;
					try { const r = await fetch(MENTION_URL + "?ref=" + encodeURIComponent(id), { credentials: "same-origin", cache: "no-store", signal }).then((x) => x.json()); return (r && r.text) || "[Atlas " + id + "]"; }
					catch (e) { return "[Atlas " + id + "]"; }
				},
			},
		};

		// ------------------------------------------------------------------ plugin
		const inject = ["slots", "locale"];


		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-atlas: dictionaries");
			const t = ctx.locale.bind(NS);
			ctx.effect(() => { window.addEventListener("message", onMessage); return () => window.removeEventListener("message", onMessage); }, "dsh-atlas: iframe messages");
			ctx.effect(() => { const c = new AbortController(); pollLoop(c.signal); return () => c.abort(); }, "dsh-atlas: state poll");
			ctx.effect(() => ensurePanelCss(0), "dsh-atlas: panel css");

			ctx.effect(() => ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: PANEL_ID, locale: NS }, AtlasPage)), "dsh-atlas: page");
			ctx.effect(() => ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
				name: "sidebar.panellist", id: PANEL_ID, order: 30, locale: NS, label: () => t("panel"),
			}, AtlasIcon)), "dsh-atlas: panel entry");
			chat.t = t;

			const layout = { openSide: () => {}, openFull: () => {} };
			ui = layout;
			ctx.inject(["layout"], (lctx) => {
				layout.openFull = () => { try { lctx.layout.selectPanel(PANEL_ID); } catch (e) { console.warn("dsh-atlas: selectPanel", e); } };
				lctx.effect(() => () => { layout.openFull = () => {}; }, "dsh-atlas: layout");
			});

			// Right-pane tab beside the conversation.
			ctx.inject(["sidebarRightTabs", "sidebarRight"], (rctx) => {
				rctx.effect(() => rctx.sidebarRightTabs.register({
					id: TAB_ID, kind: TAB_KIND, keepMounted: true, title: () => t("tab"),
					guide: [{ id: "open", order: 70, title: () => t("guide"), description: () => t("guideDesc"), icon: AtlasIcon }],
				}), "dsh-atlas: right tab type");
				rctx.effect(() => rctx.slots.inject("sidebar.right.pane.tab", () => rctx.slots.register({
					name: "sidebar.right.pane.tab", key: TAB_ID, locale: NS,
					inject: (sessionId) => ({ sessionId }),
				}, AtlasTab)), "dsh-atlas: right tab body");
				// after openSession the right pane belongs to that session only once it is on screen: try for ~4.5 s
				chat.reveal = (sessionId) => {
					const right = rctx.sidebarRight, mounted = right && right.mounted;
					let tries = 0;
					const attempt = () => {
						tries += 1;
						try {
							if (!mounted || mounted.getSnapshot() === sessionId) {
								right.openTab(TAB_KIND, { revealIfOpened: true });
								if (chatFold.remembered()) setTimeout(() => chatFold.set(true, true), 200);
								if (typeof right.isExpanded === "function" && !right.isExpanded()) right.toggleExpanded();
								return;
							}
						} catch (e) { /* not ready yet */ }
						if (tries < 30) setTimeout(attempt, 150);
					};
					attempt();
				};
				rctx.effect(() => () => { chat.reveal = null; }, "dsh-atlas: reveal");
				chatFold.right = rctx.sidebarRight;
				rctx.effect(() => () => { chatFold.right = null; }, "dsh-atlas: fold chat");
				layout.openSide = () => {
					try { rctx.sidebarRight.openTab(TAB_KIND); }
					catch (e) { console.warn("dsh-atlas: openTab", e); layout.openFull(); }
				};
				rctx.effect(() => () => { layout.openSide = () => layout.openFull(); }, "dsh-atlas: right tab opener");
			});

			// Inside the conversation. Every one of these is optional: a DSH without the slot or the service simply
			// does not get that piece, and the panel beside the chat works as before.
			const optional = (what, fn) => { try { fn(); } catch (e) { console.warn("dsh-atlas: " + what, e); } };
			optional("tool cards", () => {
				for (const name of Object.keys(TOOL_WORD)) ctx.effect(() => ctx.slots.inject("tool.call.toolview", () => ctx.slots.register({ name: "tool.call.toolview", key: name, locale: NS }, LibraryToolView)), "dsh-atlas: card for " + name);
				ctx.effect(() => ctx.slots.inject("tool.call.toolview", () => ctx.slots.register({ name: "tool.call.toolview", key: "atlas_open", locale: NS }, OpenToolView)), "dsh-atlas: card for atlas_open");
			});
			optional("starters", () => ctx.effect(() => ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
				name: "conversation.input.dock", id: "atlas-starters", order: 40, locale: NS, inject: (sessionId) => ({ sessionId }),
			}, StarterDock)), "dsh-atlas: starter questions"));
			optional("@ source", () => ctx.inject(["inputTriggers"], (ictx) => {
				ictx.effect(() => ictx.inputTriggers.registerSource(mentionSource), "dsh-atlas: @ source");
			}));

			// 交给 agent: the cite text goes into the conversation input as a draft, never sent.
			cite = () => Promise.reject(new Error("这个 DSH 没有对话输入接口"));
			ctx.inject(["sessions", "conversation", "uiWorkspace"], (cctx) => {
				chat.open = (id) => cctx.uiWorkspace.openSession(id);
				chat.draft = (id, text) => cctx.sessions.using(id, { source: "workspaceOperation" }, async (reference) => {
					const binding = await reference.ready;
					const status = cctx.conversation.input.requestDraftInitialization(binding, { prompt: text, whenDraftExists: "append" });
				try { const sh = typeof cctx.conversation.input.shellFor === "function" && cctx.conversation.input.shellFor(binding); if (status === "applied" && sh && typeof sh.focus === "function") setTimeout(() => sh.focus(), 0); } catch (e) { /* focus is a courtesy */ }
				return status;
				});
				// send as the person: from the page's question box only. Without a conversation beside the page it goes to the Atlas conversation.
				chat.send = async (sessionId, text) => {
					let id = sessionId;
					if (!id) { await askAtlas(""); id = chat.sessionId; }
					return cctx.sessions.using(id, { source: "workspaceOperation" }, async (reference) => {
						const binding = (await reference.ready) || reference.binding;
						return binding.session.prompt([{ type: "text", text }], "queue");
					});
				};
				cctx.effect(() => () => { chat.open = null; chat.draft = null; chat.send = null; }, "dsh-atlas: chat");
				cite = async (text, sessionId) => {
					// from the full Atlas page (no conversation beside it): the Atlas conversation, opened with the panel
					if (!sessionId) return askAtlas(text);
					// from the Atlas tab beside a conversation: that conversation
					return chat.draft(sessionId, text);
				};
				cctx.effect(() => () => { cite = () => Promise.reject(new Error("对话接口已卸载")); }, "dsh-atlas: cite");
			});
		}

		exports.apply = apply;
		exports._paneWidth = paneWidth;  // for the tests only
		exports.inject = inject;
		return module.exports;
	}
});
