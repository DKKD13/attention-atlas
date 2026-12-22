// node internal-codes.test.js     exits 1 on any failure
'use strict';
const { findInternalCodes } = require('./internal-codes.js');
const OLD = /\bobs-\d|(?<!DeepSeek )\bR[0-5]\b|\bE[0-5]\b/;

// [text, tokens the new rule must report, note]
const CASES = [
  // the four lines from the release thread
  ['DeepSeek-R1 130 天', [], '连字符型号，旧版误判'],
  ['DeepSeek R1 130 天', [], '空格，已知产品'],
  ['R1 130 天', ['R1'], '单独出现，是内部编号'],
  ['obs-7', ['obs-7'], '观察编号'],
  // product names that must pass
  ['Qwen-R1 发布', [], '连字符，首字母大写'], ['Qwen R1 发布', [], '空格，在名单里'],
  ['用 deepseek/R1 跑', [], '斜杠，小写但在名单里'], ['deepseek-R1', [], '小写但在名单里'],
  ['DeepSeek‑R1（不换行连字符）', [], ''], ['Xeon E5-2690 服务器', [], '左边是已知产品'],
  ['Xeon E5 服务器', [], ''], ['Radeon R5 显卡', [], ''], ['Ryzen R5 5600', [], ''],
  ['Unitree R1 人形机器人', [], ''], ['Rabbit R1', [], ''], ['Zhipu-E3', [], '不在名单，连字符加首字母大写'],
  ['R10 和 E50 不是编号', [], '多位数'], ['TR1 和 4R1', [], '粘连'], ['E5b', [], '粘连'],
  // the coordinator's tightening: English word + space is NOT enough
  ['see R1 for details', ['R1'], '普通英文词加空格'], ['signal R2', ['R2'], ''], ['candidate E3', ['E3'], ''],
  ['Signal R2', ['R2'], '大写也不行'], ['Acme R3 is new', ['R3'], '不在名单的词加空格，拿不准就拦'],
  ['signal-R2', ['R2'], '连字符但是内部词'], ['obs-E1', ['E1'], ''], ['Level-R3', ['R3'], '大写的内部词'],
  ['Signal-R2', ['R2'], ''], ['foo-R2', ['R2'], '小写且不在名单'],
  ['蒸馏版 R1-distill 的分数', ['R1'], '只有右侧连字符，左边没有产品名，拦下由人看'],
  ['E5-2690 服务器', ['E5'], '同上'],
  // real internal codes
  ['复测 R3，外部 E2', ['R3', 'E2'], ''], ['复测走到 R3。', ['R3'], ''], ['（R4/E1）', ['R4', 'E1'], '斜杠连接两个编号'],
  ['R3 及以上或两家独立来源', ['R3'], ''], ['R0–R2，或外部已 E3 以上', ['R0', 'R2', 'E3'], '范围'],
  ['R3-R5', ['R3', 'R5'], '范围用连字符'], ['E0-E2', ['E0', 'E2'], ''],
  ['replication R3, outside E2', ['R3', 'E2'], ''], ['level R2', ['R2'], ''],
  ['Level E4 以上', ['E4'], ''], ['stage R1', ['R1'], ''], ['从 R1 升到 R3', ['R1', 'R3'], ''],
  ['外部级别E2。', ['E2'], '紧跟中文'], ['R5\n', ['R5'], '行尾'], ['**R2**', ['R2'], '加粗'],
  ['见 obs-27 和 obs-3', ['obs-27', 'obs-3'], ''], ['R1 是 DeepSeek-R1 的简称', [], '同页写了全名，简称放行'],
  ['DeepSeek R1 的复测是 R3', ['R3'], '同句里型号放行、编号照拦'],
  // page-level shorthand: full name once, then bare
  ['DeepSeek-R1 在 1 月发布。用 R1 跑的那组结果更好，R1 的那套做法后来被沿用。', [], '同页写过全名，后面的简称放行'],
  ['用 R1 跑的那组结果更好', ['R1'], '同页没有全名，拦下'],
  ['DeepSeek-R1 在 1 月发布。这条的复测走到 R1。', ['R1'], '同页有全名，但带我们自己的标记词，照拦'],
  ['DeepSeek-R1 发布。外部级别 E2，复测 R1/E2。', ['E2', 'R1', 'E2'], '编号成对出现，照拦'],
  ['DeepSeek-R1 发布。R3 的说法没有来源。', ['R3'], '全名是 R1，简称放行不延伸到 R3'],
  ['Qwen-R1 和 Xeon E5。R1 更便宜，E5 是老平台。', [], '两个产品各自的简称'],
];

let fail = 0, oldWrong = 0;
for (const [text, want, note] of CASES) {
  const got = findInternalCodes(text).map(h => h.token);
  const ok = JSON.stringify(got) === JSON.stringify(want);
  const oldHit = OLD.test(text), shouldHit = want.length > 0;
  if (oldHit !== shouldHit) oldWrong++;
  if (!ok) fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  new=${JSON.stringify(got)} want=${JSON.stringify(want)}  old=${oldHit ? 'hit' : 'miss'}${oldHit !== shouldHit ? ' (old wrong)' : ''}  ${JSON.stringify(text)} ${note}`);
}
console.log(`\n${CASES.length - fail}/${CASES.length} pass; old regex page-level verdict wrong on ${oldWrong}`);
const { formatHit } = require('./internal-codes.js');
const h = findInternalCodes('第一行\n复测走到 R3 之后')[0];
const msg = formatHit(h, 'rsi.html');
const msgOk = h.line === 2 && msg.includes('rsi.html:2') && msg.includes('R3') && msg.includes('PRODUCTS');
console.log((msgOk ? 'PASS' : 'FAIL') + '  message: ' + msg);
process.exit(fail || !msgOk ? 1 : 0);
