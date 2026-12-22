// Finds internal working codes that must not appear on a signal page: obs-N, R0..R5, E0..E5.
// Replaces the single regex  /\bobs-\d|(?<!DeepSeek )\bR[0-5]\b|\bE[0-5]\b/  in audit.v2.1.js.
//
// Default: an R0..R5 / E0..E5 token IS an internal code and is reported. A wrong report costs one look by a
// person; a miss prints an internal code on a live page. So anything uncertain is reported.
//
// It is let through only as part of a product name, in exactly two shapes:
//   1. Latin word + hyphen or slash + code:   DeepSeek-R1, Qwen-R1, deepseek/R1
//      the word must be in PRODUCTS, or start with a capital letter and not be in INTERNAL_WORDS.
//      (signal-R2, obs-E1, Level-R3 stay reported.)
//   2. known product + one space + code:      DeepSeek R1, Xeon E5
//      the word must be in PRODUCTS. No other word qualifies: "see R1", "signal R2", "candidate E3" are reported.
// A code followed by "-something" (E5-2690, R1-distill) is judged by its left side only, same two shapes.
// Two codes joined by a hyphen or slash (R3-R5, R4/E1) are a range or a pair: both reported.
// 3. a bare code (R1) on a page that also writes the full product name with the same code (DeepSeek-R1), as long
//    as the bare one has none of our own marker words (复测, 外部, 级别, 档 ...) within 12 characters and no other
//    code beside it. These are returned in hits.shorthand so they can be listed without blocking.
// obs-N is unchanged.
//
// To allow a new product name written with a space, add it to PRODUCTS below (lower case). Nothing else to edit.
'use strict';

const PRODUCTS = new Set([
  // models
  'deepseek', 'qwen', 'kimi', 'glm', 'doubao', 'hunyuan', 'ernie', 'minimax', 'yi', 'baichuan',
  // hardware and devices
  'xeon', 'ryzen', 'radeon', 'core', 'kirin', 'unitree', 'rabbit', 'canon', 'eos',
]);
const INTERNAL_WORDS = new Set(['signal', 'signals', 'obs', 'observation', 'level', 'levels', 'stage', 'step', 'tier',
  'grade', 'rung', 'replication', 'outside', 'external', 'candidate', 'card', 'code', 'note', 'see', 'at', 'to',
  'from', 'and', 'or', 'vs', 'is', 'the', 'a']);
const CODE = /^[RE][0-5]$/;

function isProductPrefix(word, joint) {
  const w = word.toLowerCase();
  if (CODE.test(word) || INTERNAL_WORDS.has(w)) return false;
  if (PRODUCTS.has(w)) return true;
  if (joint === ' ') return false;                 // space: known products only
  return /^[A-Z]/.test(word);                      // hyphen or slash: a capitalised name
}

// Words that mark our own ladders. A bare code next to one of these is always reported.
const MARKERS = /复测|外部|级别|档|阶梯|尺子|证据|把握|走到|升到|降到|replication|outside|level|stage|ladder/i;

function lineOf(text, i) { return text.slice(0, i).split('\n').length; }

function findInternalCodes(text) {
  const hits = [], bare = [], productCodes = new Set();
  const re = /obs-\d+|[RE][0-5]/g;
  let m;
  while ((m = re.exec(text))) {
    const tok = m[0], i = m.index, j = i + tok.length;
    const before = text.slice(Math.max(0, i - 40), i), after = text.slice(j, j + 40);
    const hit = { token: tok, index: i, line: lineOf(text, i),
      context: (before.slice(-20) + '[' + tok + ']' + after.slice(0, 20)).replace(/\s+/g, ' ') };
    if (tok.startsWith('obs-')) {
      if (!/[A-Za-z0-9_]$/.test(before)) hits.push(hit);
      continue;
    }
    // must be a whole token: R10, E5b, TR1, 4R1 are not codes
    if (/[A-Za-z0-9_]$/.test(before) || /^[A-Za-z0-9_]/.test(after)) continue;
    const l = /([A-Za-z][A-Za-z0-9.]*)([-‑–\/]| )$/.exec(before);
    if (l && isProductPrefix(l[1], l[2])) { productCodes.add(tok); continue; }
    // our own usage: a marker word within 12 characters on either side, or another code right next to it
    hit.marked = MARKERS.test(before.slice(-12)) || MARKERS.test(after.slice(0, 12)) ||
      /[RE][0-5]\s*[-‑–\/、，, ]\s*$/.test(before) || /^\s*[-‑–\/、，, ]\s*[RE][0-5](?![A-Za-z0-9])/.test(after);
    bare.push(hit);
  }
  // A bare code is short for a product only when the same page names that product in full (DeepSeek-R1 ... R1)
  // and the bare one carries none of our own markers. Otherwise it is reported.
  const shorthand = [];
  for (const h of bare) {
    if (productCodes.has(h.token) && !h.marked) shorthand.push(h); else hits.push(h);
  }
  hits.sort((x, y) => x.index - y.index);
  hits.shorthand = shorthand;                      // let through, listed so a person can still glance at them
  return hits;
}

// One line a blocked author can act on without reading this file.
function formatHit(h, file) {
  return `${file || 'page'}:${h.line} 内部编号「${h.token}」 …${h.context}… ` +
    `如果这是产品型号：把全名写出来（如 DeepSeek-R1），或把品牌加进 internal-codes.js 顶部的 PRODUCTS。` +
    `如果是工作笔记里的阶梯编号：改写成白话。`;
}

module.exports = { findInternalCodes, formatHit, PRODUCTS, INTERNAL_WORDS, MARKERS };
