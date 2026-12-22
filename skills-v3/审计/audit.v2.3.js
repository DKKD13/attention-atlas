// audit.v2.3.js = audit.v2.2.js plus: the three report-only upper limits follow 信号页规范 v1.1 (引用块 28, 原理 3,400 字,
// 正文 16,000 字; were 8 / 1,800 / 6,500), and a report-only count of title patterns is printed at the end.
// Pass/fail rules are untouched: the limits were report-only in v2.1 and stay report-only.
// audit.v2.2.js = audit.v2.1.js with ONE change: the 内部编号 check in block h uses internal-codes.js (same folder)
// instead of the regex /\bobs-\d|(?<!DeepSeek )\bR[0-5]\b|\bE[0-5]\b/. Nothing else differs; every other rule, threshold and
// output line is byte-for-byte v2.1. Each page's JSON gains `codes` = what the old regex and the new rule each found.
const IC=require(require('path').join(__dirname,'internal-codes.js'));
const OLD_CODE_RX=/\bobs-\d+|(?<!DeepSeek )\bR[0-5]\b|\bE[0-5]\b/g;
const root=process.argv[2]; global.window={}; global.document={addEventListener(){}};
require(root+'/web/data/signal-v3.js'); require(root+'/web/data/obs-v2.js'); require(root+'/web/signal-v3.js');
const S=window.AtlasSignalV3, D=window.ATLAS_SIGNAL_V3, O=window.ATLAS_OBS_V2;
const h={itemBar:(a,b)=>`<div class="item-bar">${a}${b}</div>`,citeBtn:()=>'',hW:()=>''};
const ids=[...Object.keys(O).filter(k=>/^\d+$/.test(k)).sort((a,b)=>a-b), ...Object.keys(D).filter(k=>!/^\d+$/.test(k))];
const strip=s=>s.replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,' ');
const secOf=(html,rx)=>{const m=html.match(new RegExp(`<section class="v3-sec" id="[^"]+" data-cite="${rx}[^"]*">([\\s\\S]*?)</section>`));return m?m[1]:''};
// v2: dates are not numbers; derivation-looking = author-set math
const noDate=s=>s.replace(/(19|20)\d{2}\s*-\s*\d{1,2}\s*-\s*\d{1,2}/g,'').replace(/(19|20)\d{2}\s*年(\s*\d{1,2}\s*月(\s*\d{1,2}\s*[日号])?)?/g,'').replace(/\d{1,2}(\s*(、|到|至|-|–|—)\s*\d{1,2})*\s*月(\s*\d{1,2}\s*[日号])?/g,'').replace(/(?<![\d.])(0?[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])(?![\d.])/g,'').replace(/(?<![\d.])(19|20)\d{2}(?![\d.,%])(?!\s*(个|份|美元|元|万|亿|倍|次|条|篇|名|行|台|块|张|项|分|字|人|家|小时|天|周))/g,'');
const isDeriv=s=>/(^|[，。；：])设[^计置立备施想]|[=×÷]|除以|乘以|等于|(^|[^A-Za-z])[a-zA-Z]\s*[−+/]\s*[a-zA-Z0-9]|[0-9]\s*[−+/]\s*[a-zA-Z](?![A-Za-z])|\d\s*\/\s*\d|公式|按[^。；]{0,20}(计算|来算|推算)/.test(s);
// v2.1 rule 1: 表号/图号/组数这类指代不算数字
const UNIT='个|份|家|倍|次|条|篇|名|行|台|块|张|项|分|字|人|种|组|款|道|段|美元|元|万|亿|月|日|年|天|周|小时|%|％';
const noRef=s=>s.replace(/(附表|附图)\s*[A-Za-z]?\s*\d+/g,'').replace(/[表图]\s*\d+/g,'').replace(/第\s*\d+\s*(节|章|页|步|行|条|题)/g,'').replace(/[一二三四五六七八九十两]+(组|类|种|条|段|行|个|道|款|项)/g,'');
// v2.1 rule 2: 数字只出现在型号名里不算（含「字母词 + 空格 + 纯数字版本」如 Opus 5.5）
const noModel=s=>s.replace(/[A-Za-z][A-Za-z0-9.\-]*\d[A-Za-z0-9.\-]*/g,'#').replace(new RegExp(`(?:^|[^A-Za-z0-9])[A-Z][A-Za-z]*\\s+\\d{1,2}(?:\\.\\d{1,2})*(?![\\d.])(?!\\s*(?:${UNIT}))`,'g'),m=>m.replace(/\d[\d.]*/,''));
// v2.1: all three strippers, applied in order (dates → refs → model names)
const clean=s=>noModel(noRef(noDate(s)));
// v2.1 rule 3: ### 小标题（渲染后 h3–h5）不算段落、不计入原理字数
const noHead=s=>s.replace(/<h[3-5][^>]*>[\s\S]*?<\/h[3-5]>/g,'');
// v2.1: 段末单独一句「（推断）」覆盖整段（house style）；否则按句级 —— 段中的（推断）只豁免它自己那一句
const sents=s=>s.split(/(?<=[。！？!?])/).filter(x=>x.trim());
const tailInf=p=>/(?:^|[。！？!?])\s*[（(]\s*推断\s*[。．]?\s*[）)]\s*[。．]?\s*$/.test(String(p).trim());
const allInferred=p=>{if(tailInf(p))return true;const ns=sents(p).filter(x=>/\d/.test(clean(x)));return ns.length>0&&ns.every(x=>/推断/.test(x))};
const out=[];
for(const id of ids){
  const isNum=/^\d+$/.test(id); const r=isNum?(D[id]||S.fromV2(O[id])):D[id]; const src=isNum?(D[id]?'v3':'obs-v2'):'by-id';
  const html=S.render({num:id,v3:r},h); const miss=[]; const R={};
  // a 要点
  const keys=[...(secOf(html,'要点').matchAll(/<li><strong>[^<]*<\/strong>([^<]*)<\/li>/g))].map(m=>m[1].trim());
  R.a=keys.length>=3&&keys.every(x=>x.length>=10); if(!R.a)miss.push(`要点 ${keys.length} 条，${keys.filter(x=>x.length<10).length} 条没有凭什么`);
  // b 变了多少
  const ch=secOf(html,'变了多少'); R.b=/class="v3-ft">图 ?1/.test(ch)&&/v3-fs/.test(ch)&&/v3-fsrc|来源：/.test(ch); if(!R.b)miss.push(ch?'图 1 缺编号/副题/来源':'没有「变了多少」图');
  // c 原理
  const pr=secOf(html,'原理'); const hs=[...pr.matchAll(/<h[3-5][^>]*>([\s\S]*?)<\/h[3-5]>/g)].map(m=>strip(m[1]));
  R.c=!!pr&&hs.length>=3&&hs.every(x=>!/[？?]$/.test(x)&&x.length>=8); if(!R.c)miss.push(pr?`原理小标题不是答案句(${hs.length})`:'没有原理');
  // d 材料
  const mt=(html.match(/<div class="v3-matx">[\s\S]*?<\/table><\/div><\/div>/)||[''])[0];
  const rows=[...(mt.split('<tbody>')[1]||'').matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m=>[...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x=>x[1]));
  const quotes=[...mt.matchAll(/<div class="v3-mq">([\s\S]*?)<\/div>/g)].map(m=>m[1]);
  const qBad=quotes.filter(q=>{const o=strip((q.match(/v3-orig">([\s\S]*?)<\/p>/)||['',''])[1]);const zhNeeded=o&&!/[\u4e00-\u9fff]/.test(o);const ps=(q.match(/<p/g)||[]).length;return !/v3-by/.test(q)||(zhNeeded&&ps<3)||!o});
  global.QB=global.QB||{};QB[id]={qBad:qBad.map(strip),em:rows.filter(c=>!strip(c[3]||'').trim()).map(c=>strip(c[0]+' | '+c[1]).slice(0,80))};
  const emptyMeans=rows.filter(c=>!strip(c[3]||'').trim()).length;
  const tt=/<p class="v3-tt">表 ?\d/.test(mt), fourCol=/<th>这说明什么<\/th>/.test(mt);
  const heads=new Set(rows.map(c=>strip((c[1]||'').match(/<strong>([\s\S]*?)<\/strong>/)?.[1]||'').slice(0,6)));
  const voices=heads.size;
  R.d=!!mt&&tt&&fourCol&&qBad.length===0&&emptyMeans===0&&voices>=3&&!rows.some(c=>!strip(c[2]||'').trim());
  if(!mt)miss.push('没有材料表'); else{ if(!tt)miss.push('表题不合规（无「表 N」结论句）'); if(qBad.length)miss.push(`${qBad.length}/${quotes.length} 条原文缺中文意思或出处行`); if(emptyMeans)miss.push(`${emptyMeans}/${rows.length} 行没有「这说明什么」`); if(voices<3)miss.push(`一手声音只有 ${voices} 个`); }
  // e every figure/table numbered + titled (main column, not folds)
  const main=html.split('<details')[0];
  const figs=[...main.matchAll(/<figure[\s\S]*?<\/figure>/g)].map(m=>m[0]); const figBad=figs.filter(f=>!/v3-ft">图 ?\d/.test(f)).length;
  const tBad=[...main.matchAll(/<div class="v3-tw/g)].filter(m=>!/<p class="v3-tt">表 ?\d[^]*$/.test(main.slice(Math.max(0,m.index-400),m.index).split('</table>').pop())).length;
  R.e=figBad===0&&tBad===0; if(!R.e)miss.push(`${figBad} 张图、${tBad} 张表没有编号标题`);
  // f grey text: renderer/CSS-level
  R.f=true;
  // g rail
  const side=(html.match(/<aside class="v3-side">[\s\S]*?<\/aside>/)||[''])[0]; const dts=[...side.matchAll(/<dt>([^<]*)<\/dt>/g)].map(m=>m[1]);
  R.g=dts.every(x=>['信号日','最早可见','截至'].includes(x))&&!/关键数字|作者|复核/.test(side); if(!R.g)miss.push('右栏有多余项');
  // h
  const txt=strip(main); const icHits=IC.findInternalCodes(txt); const ctx=m=>(txt.slice(Math.max(0,m.index-20),m.index)+'['+m[0]+']'+txt.slice(m.index+m[0].length,m.index+m[0].length+20)).replace(/\s+/g,' ');
  const codes={old:[...txt.matchAll(OLD_CODE_RX)].map(m=>({token:m[0],context:ctx(m)})),new:icHits.map(x=>({token:x.token,context:x.context,marked:!!x.marked})),shorthand:icHits.shorthand.map(x=>({token:x.token,context:x.context}))};
  const bad=[/v3-eyebrow/.test(html)&&'eyebrow',/class="tag v3-tag/.test(html)&&'状态标签',icHits.length>0&&('内部编号（'+icHits.map(x=>x.token).join('、')+'）'),/(^|[^\u4e00-\u9fff])(起点|支持|限定|反对)[：:]/.test(txt)&&'归类词',/(升级|降级)[：:]/.test(txt)&&'步骤标签'].filter(Boolean);
  R.h=!bad.length; if(bad.length)miss.push('出现：'+bad.join('、'));
  // i §八 4-7
  const nQ=(main.match(/class="v3-quote v3-cq"/g)||[]).length+quotes.length;
  const body=(pr+mt).replace(/<div class="v3-mq">[\s\S]*?<\/div>/g,'').replace(/(<\/h[3-5]>\s*<p>)([\s\S]*?)(<\/p>)/g,(m0,a,p,c)=>{const t=p.match(/^(?:<[^>]+>|[^。！？!?<])*[。！？!?](?:\s*<\/strong>)?(?:\s*<sup[\s\S]*?<\/sup>)*/);return a+(t?p.slice(t[0].length):'')+c}).replace(/<p class="v3-(orig|tt|by)">[\s\S]*?<\/p>/g,'').replace(/<sup[\s\S]*?<\/sup>/g,'§'); const paras=[...noHead(body).matchAll(/<(p|li)[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>strip(m[2])).filter(x=>/\d/.test(clean(x))&&x.length>20);
  global.OFF=global.OFF||{};const offP=paras.filter(x=>!x.includes('§')&&!allInferred(x)&&!(isDeriv(x)&&/推算/.test(x)));OFF[id]=offP;global.DERIV=global.DERIV||{};DERIV[id]=offP.filter(isDeriv);const noSup=offP.length;
  R.i=voices>=3&&noSup<=2&&nQ>=4; if(!R.i)miss.push(`§八：引用块 ${nQ}（要 4+），带数字但无角标的段 ${noSup}`);
  const neon=r.neon===true?'Neon 已润色':r.neon===false?'Neon 未润色':'Neon 无记录';
  // j depth
  const prLen=strip(noHead(pr)).length; R.j=prLen>=1200&&voices>=3&&noSup<=2&&/\d/.test(strip(pr)); if(!R.j)miss.push(`深度：原理 ${prLen} 字`);
  // 2026-12-22 只报数不判成败：规范 v1.1 的三条上限（引用块 4-28、原理 1200-3400 字、正文 5000-16000 字）
  // 审计一直只判下限。先让数字可见，执不执行是另一个决定，所以 pass/fail 的判据一个字没动。
  const caps={nQ,prLen,bodyLen:strip(main).length};
  caps.over=[nQ>28&&`引用块 ${nQ}>28`, prLen>3400&&`原理 ${prLen}>3400`, caps.bodyLen>16000&&`正文 ${caps.bodyLen}>16000`].filter(Boolean);
  caps.under=[caps.bodyLen<5000&&`正文 ${caps.bodyLen}<5000`].filter(Boolean);
  const content=!R.a||!R.b||!R.c||!R.d||!R.e||!R.i||!R.j;
  out.push({id,src,title:r.title,R,miss,caps,codes,neon,kind:Object.values(R).every(Boolean)?'pass':content?'content-missing → HIDE':'render-fixable'});
}
require('fs').writeFileSync('audit/qb.json',JSON.stringify(QB,null,1));require('fs').writeFileSync('audit/deriv.json',JSON.stringify(DERIV,null,1));require('fs').writeFileSync('audit/off.json',JSON.stringify(OFF,null,1));require('fs').writeFileSync(process.argv[3],JSON.stringify(out,null,1));
for(const o of out) console.log(o.id.padEnd(30),o.src.padEnd(7),'abcdefghij'.split('').map(k=>o.R[k]?'.':'X').join(''),o.kind,'|',o.miss.join('; ').slice(0,150))
console.log('\n上限只报数，不参与成败判定（规范 v1.1：引用块≤28、原理≤3400、正文 5000 到 16000）：');
for(const o of out) console.log(o.id.padEnd(30),String(o.caps.nQ).padStart(3),String(o.caps.prLen).padStart(6),String(o.caps.bodyLen).padStart(7),o.caps.over.length?'  超：'+o.caps.over.join('、'):'',o.caps.under.length?'  不足：'+o.caps.under.join('、'):'');
console.log('超上限条数：引用块 '+out.filter(o=>o.caps.nQ>28).length+'，原理 '+out.filter(o=>o.caps.prLen>3400).length+'，正文 '+out.filter(o=>o.caps.bodyLen>16000).length+'，正文不足 5000 的 '+out.filter(o=>o.caps.bodyLen<5000).length+'，共 '+out.length+' 条');
// 标题句式只报数（规范 v1.1 第二节第 1 条：同一批里同一种句式不超过三分之一）
{const T=out.filter(o=>o.kind==='pass').map(o=>String(o.title||'')).filter(Boolean),n=T.length||1,c=rx=>T.filter(x=>rx.test(x)).length,pc=k=>k+'/'+T.length+'（'+Math.round(k*100/n)+'%）';
console.log('\n标题句式只报数（只数判定为 pass 的页）：含「开始」'+pc(c(/开始/))+'，冒号分两段 '+pc(c(/[：:]/))+'，后半句转折 '+pc(c(/却|未必|不一定|，但|还没/))+'，超过 40 字 '+pc(T.filter(x=>x.length>40).length)+'。超过三分之一的句式要改写。');}
