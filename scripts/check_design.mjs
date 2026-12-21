#!/usr/bin/env node
/* Checks the stylesheets against docs/DESIGN.md. No dependencies.
   usage: node scripts/check_design.mjs [--root DIR]     exit 0 clean, 1 with one line per problem
   A rule that must break one says why, in a comment inside its braces that starts with 「ds-ok:」. */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SIZES = ["h1", "h2", "h3", "body", "label"];
const LINE_FOR = { h1: ["h1"], h2: ["h2"], h3: ["h3"], body: ["body", "read"], label: ["label"] };
// headings get size, weight and line height in the 「type roles」 block only
const ROLES = /\.(h-page|h-item|h-sec|h-desk|h-sub|pick-t|it-t|sig-t|t-n|res-n|rail-h|rd-h|rdr-h|grp-h|fct-h)$/;
const SPACING_OK = new Set([0, 1, 2, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64]);
// a button gets its box, colour and type in the 「buttons:」 block only; elsewhere it may be placed
const BUTTON = /\.(btn|icon-btn|ask-go|map-full|map-q|play|compare-add)(?![\w-])[^\s>+~]*$/;
const BUTTON_BOX = /^(width|height|min-width|min-height|padding.*|border.*|background.*|color|box-shadow|font.*|line-height|gap)$/;
// the same for tags: one height, no border
const TAG = /\.(tag|pill|pri-p|ex-tier|v3-tag)(?![\w-])[^\s>+~]*$/;
const TAG_BOX = /^(height|min-height|padding.*|border.*|box-shadow)$/;
const RADIUS_OK = new Set(["0", "2px", "4px", "8px", "12px", "16px", "20px", "999px", "50%", "inherit"]);
// off-scale spacing left over from before the rules, per file. It may only go down: lower the number when it does.
export const SPACING_DEBT = { "web/style.css": 369, "web/signal-v3.css": 27, "plugin/ui/panel.css": 8 };

/* every rule as {selectors, decls, line, ok}; nested at-rules are walked through */
export function rules(css) {
  const out = [], text = css.replace(/\/\*[\s\S]*?\*\//g, (c) => (/ds-ok:\s*\S/.test(c) ? "\u0001" : "") + c.replace(/[^\n]/g, ""));
  const rx = /([^{};]+)\{([^{}]*)\}/g;
  for (let m; (m = rx.exec(text)); ) {
    const line = text.slice(0, m.index + m[1].search(/\S/)).split("\n").length;
    const decls = m[2].replace(/\u0001/g, "").split(/;(?![^(]*\))/).map((d) => d.match(/^\s*([\w-]+)\s*:\s*([\s\S]+?)\s*$/)).filter(Boolean)
      .map(([, prop, value]) => ({ prop, value: value.replace(/\s*!important$/, "") }));
    out.push({ selectors: m[1].replace(/\u0001/g, "").trim().split(/,(?![^(]*\))/).map((s) => s.trim()), decls, line, ok: m[0].includes("\u0001") });
  }
  return out;
}

export function check(name, css, debt = SPACING_DEBT[name] ?? 0) {
  const bad = [], panel = name.endsWith("panel.css");
  const roles = css.indexOf("type roles:"), rolesEnd = roles < 0 ? -1 : css.indexOf("/* ----------", roles);
  const buttons = css.indexOf("- buttons:"), buttonsEnd = buttons < 0 ? -1 : css.indexOf("/* ----------", buttons);
  const tags = css.indexOf("- tags: the only"), tagsEnd = tags < 0 ? -1 : css.indexOf("/* ----------", tags);
  const lineOf = (i) => css.slice(0, i).split("\n").length;
  let off = 0;
  for (const r of rules(css)) {
    const say = (msg) => bad.push(`${name}:${r.line} ${r.selectors[0].slice(0, 60)}: ${msg}`);
    const get = (p) => r.decls.filter((d) => d.prop === p).at(-1)?.value;
    for (const d of r.decls) if (/^(margin|padding|gap|row-gap|column-gap)/.test(d.prop))
      for (const [, n] of d.value.matchAll(/(?<![\w.])-?(\d+(?:\.\d+)?)px/g)) if (!SPACING_OK.has(+n)) off++;
    if (r.ok) continue;
    for (const d of r.decls) if (/^border-(.*-)?radius$/.test(d.prop) && !d.value.split(/[\s/]+/).every((v) => RADIUS_OK.has(v))) say(`${d.prop} ${d.value} is not one of the corner sizes`);
    if (!panel && !(buttons >= 0 && r.line >= lineOf(buttons) && r.line < lineOf(buttonsEnd))) {
      const again = r.selectors.find((s) => BUTTON.test(s.replace(/:(not|has|is)\([^)]*\)/g, ""))), box = r.decls.find((d) => BUTTON_BOX.test(d.prop));
      if (again && box) say(`${again} sets ${box.prop}: a button's look belongs in the 「buttons」 block`);
    }
    if (!panel && !(tags >= 0 && r.line >= lineOf(tags) && r.line < lineOf(tagsEnd))) {
      const again = r.selectors.find((s) => TAG.test(s.replace(/:(not|has|is)\([^)]*\)/g, ""))), box = r.decls.find((d) => TAG_BOX.test(d.prop));
      if (again && box) say(`${again} sets ${box.prop}: a tag's box belongs in the 「tags」 block`);
    }
    const size = get("font-size"), weight = get("font-weight"), lh = get("line-height"), font = get("font");
    const key = size?.match(/^var\(--fs-(\w+)\)$/)?.[1];
    const fixed = lh === "1" || lh === "0";
    if (size && !["inherit", "0"].includes(size) && !/^var\(--dsh-/.test(size) && !(panel ? size === "var(--atlas-fs)" : SIZES.includes(key)))
      say(`font-size ${size} is not one of the five sizes`);
    if (weight && weight !== "inherit" && !(panel ? ["400", "600"].includes(weight) : /^var\(--fw-(normal|strong)\)$/.test(weight))) say(`font-weight ${weight}: only 400 and 600`);
    if (lh && !fixed && !(panel ? lh === "var(--atlas-lh)" : /^var\(--lh-\w+\)$/.test(lh))) say(`line-height ${lh} is written by hand`);
    if (font && font !== "inherit" && /\d(px|em|rem|%)|\/\s*[\d.]+[^\d\s]*\s/.test(font.replace(/\/\s*1\s/, " "))) say(`font: ${font} is written by hand`);
    if (!panel && key && !lh) say(`font-size ${key} without its line height`);
    if (!panel && key && lh && !fixed && LINE_FOR[key] && !LINE_FOR[key].includes(lh.match(/--lh-(\w+)/)?.[1])) say(`font-size ${key} with ${lh}`);
    if (!panel && name.endsWith("web/style.css") && (size || weight || lh) && !(r.line >= lineOf(roles) && r.line < lineOf(rolesEnd))) {
      const again = r.selectors.find((s) => ROLES.test(s));
      if (again) say(`${again} is a heading role: its type belongs in the 「type roles」 block`);
    }
  }
  if (off > debt) bad.push(`${name}: ${off} spacing values are off the 4px scale, ${debt} allowed; bring the new ones onto it`);
  return { bad, off };
}

const here = dirname(fileURLToPath(import.meta.url));
export function checkAll(root = join(here, "..")) {
  return Object.keys(SPACING_DEBT).map((f) => ({ file: f, ...check(f, readFileSync(join(root, f), "utf8")) }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf("--root"), all = checkAll(i > 0 ? process.argv[i + 1] : undefined);
  all.flatMap((x) => x.bad).forEach((b) => console.log(b));
  console.log(all.map((x) => `${x.file}: off-scale spacing ${x.off}/${SPACING_DEBT[x.file]}`).join("\n"));
  process.exitCode = all.some((x) => x.bad.length) ? 1 : 0;
}
