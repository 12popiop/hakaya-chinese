/* المهارات الأربع + تدريب النغمات + كتابة الحروف. المحتوى في data/skills.js
   #skills الصفحة الرئيسية، #sk-<id> مقالة، #skills-links و#skills-pictures، #tones، #hanzi */
window.hkSkills = api => {
const {V, views, esc, bidi, $, ALL, STORIES, S, st, shuffle, toneOf, pyOf, addXP, lvTag, isEn} = api, D = window.SKILLS, K = D.kinds;
const T = p => isEn() ? p[1] : p[0];
const rich = p => isEn() ? esc(p[1]) : bidi(p[0]);
const HANZI = /[㐀-鿿]/;
const toneC = ['#c62817', '#a15c00', '#0f7357', '#2456b8'];
const ZF = "'Noto Serif SC','Songti SC',SimSun,serif";

/* ---------- الرسوم ---------- */
const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.z || 14}" font-weight="${o.w || 500}" fill="${o.f || '#2a1512'}" text-anchor="${o.a || 'middle'}" ${o.zh ? `font-family="${ZF}"` : ''}>${esc(s)}</text>`;
const svg = (h, label, body) => `<svg viewBox="0 0 420 ${h}" role="img" aria-label="${esc(label)}" direction="ltr">${body}</svg>`;
const CURVE = ['M10 14H60', 'M10 38C28 34 46 24 60 12', 'M10 34C18 52 34 54 42 44S56 26 60 22', 'M10 12C28 22 46 40 60 54'];
const F = {
  tones() {
    const t = [['妈', 'mā'], ['麻', 'má'], ['马', 'mǎ'], ['骂', 'mà']];
    return svg(230, T(['حركة الصوت في النغمات الأربع', 'How the voice moves in each tone']), t.map(([z, p], i) => { const x = 12 + i * 101; return `<rect x="${x}" y="8" width="94" height="212" rx="12" fill="#faf3f2"/>${tx(x + 47, 58, z, {z: 40, w: 600, zh: 1})}${tx(x + 47, 86, p, {z: 18, f: toneC[i], w: 700})}<g transform="translate(${x + 12} 100)"><path d="M0 8H70M0 33H70M0 58H70" stroke="#ecdad6"/><path d="${CURVE[i]}" fill="none" stroke="${toneC[i]}" stroke-width="6" stroke-linecap="round"/></g>${tx(x + 47, 200, T([['الأولى', 'الثانية', 'الثالثة', 'الرابعة'][i], ['First', 'Second', 'Third', 'Fourth'][i]]))}`; }).join(''));
  },
  parts() {
    const r = [['妈', '女', '马', ['امرأة', 'woman'], 'mǎ', 'mā'], ['湖', '氵', '胡', ['ماء', 'water'], 'hú', 'hú'], ['请', '讠', '青', ['كلام', 'speech'], 'qīng', 'qǐng']];
    return svg(262, T(['حروف مقسّمة إلى جزء للمعنى وجزء للصوت', 'Characters split into a meaning part and a sound part']), tx(168, 22, T(['المعنى', 'Meaning']), {f: '#b3261a', w: 700}) + tx(272, 22, T(['الصوت', 'Sound']), {f: '#2456b8', w: 700}) + r.map(([z, a, b, m, pb, p], i) => { const y = 34 + i * 76; return `<rect x="10" y="${y}" width="400" height="68" rx="12" fill="#faf3f2"/>${tx(58, y + 46, z, {z: 40, w: 600, zh: 1})}${tx(108, y + 42, '=', {z: 22})}${tx(168, y + 36, a, {z: 32, f: '#b3261a', zh: 1})}${tx(168, y + 58, T(m), {f: '#735c57'})}${tx(220, y + 42, '+', {z: 22})}${tx(272, y + 36, b, {z: 32, f: '#2456b8', zh: 1})}${tx(272, y + 58, pb, {f: '#735c57'})}${tx(362, y + 43, p, {z: 22, w: 700})}`; }).join(''));
  },
  strokes() {
    const st = ['M18 46H82', 'M50 12V90'], n = [['1', 10, 42], ['2', 60, 20]];
    const cell = (x, k) => `<g transform="translate(${x} 14)"><rect width="100" height="100" fill="#fffdf9" stroke="#b3261a" stroke-width="2"/><path d="M50 0V100M0 50H100M0 0L100 100M100 0L0 100" stroke="#eccfc9" stroke-dasharray="4 4"/>${st.slice(0, k).map((d, i) => `<path d="${d}" stroke="${i === k - 1 ? '#b3261a' : '#2a1512'}" stroke-width="9" stroke-linecap="round"/>`).join('')}${n.slice(0, k).map(([s, a, b]) => tx(a, b - 8, s, {z: 15, w: 700, f: '#2456b8'})).join('')}</g>`;
    return svg(150, T(['كتابة الحرف 十 في خطين: الأفقي ثم العمودي', 'Writing 十 in two strokes: horizontal, then vertical']), cell(60, 1) + cell(250, 2) + tx(110, 138, T(['1. الأفقي', '1. Horizontal'])) + tx(300, 138, T(['2. العمودي', '2. Vertical'])));
  },
  levels() {
    const r = [['HSK 1', 300], ['HSK 2', 500], ['HSK 3', 1000], ['HSK 4', 2000], ['HSK 5', 3600], ['HSK 6', 5400], ['HSK 7–9', 11000]];
    return svg(262, T(['عدد الكلمات التراكمي لكل مستوى', 'Cumulative words by level']), tx(80, 18, T(['كلمات تراكمية', 'Cumulative words']), {a: 'start', f: '#735c57'}) + r.map(([l, n], i) => { const y = 28 + i * 33, w = 270 * n / 11000; return tx(70, y + 18, l, {a: 'end', w: 600}) + `<rect x="80" y="${y}" width="${w}" height="24" rx="4" fill="#b3261a"/>` + tx(88 + w, y + 18, n.toLocaleString('en'), {a: 'start', w: 600}); }).join(''));
  },
  week() {
    const days = isEn() ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const p = [['L', 'R'], ['R', 'W'], ['L', 'S'], ['R', 'W'], ['S', 'L'], ['R'], ['W', 'S']];
    return svg(250, T(['توزيع المهارات على أيام الأسبوع', 'Skills across the week']), days.map((d, i) => { const y = 8 + i * 34, x = isEn() ? 80 : 10; return tx(isEn() ? 10 : 410, y + 20, d, {a: isEn() ? 'start' : 'end', w: 600}) + p[i].map((k, j) => { const w = 320 / p[i].length - 4, xx = x + (isEn() ? j : p[i].length - 1 - j) * (w + 4); return `<rect x="${xx}" y="${y}" width="${w}" height="28" rx="6" fill="${K[k].c}"/>` + tx(xx + w / 2, y + 20, T(K[k].n), {f: '#fff', w: 600}); }).join(''); }).join(''));
  }
};
const fig = k => `<figure class="ie-fig">${F[k]()}</figure>`;
const zh = s => `<span class="en" lang="zh-CN">${esc(s)}</span>`;
const py = s => { const p = pyOf(s); return p ? `<span class="pyl">${esc(p)}</span>` : ''; };
const cover = (a, big) => `<svg viewBox="0 0 400 220" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="400" height="220" fill="${K[a.k].c}"/><g stroke="rgba(255,255,255,.28)" stroke-width="2" fill="none"><rect x="115" y="25" width="170" height="170"/><path stroke-dasharray="7 7" d="M200 25V195M115 110H285M115 25L285 195M285 25L115 195"/></g><text x="200" y="${big ? 160 : 160}" font-size="140" font-weight="600" text-anchor="middle" fill="#fff" font-family="${ZF}">${({tones: '调', 'listen-twice': '听', characters: '字', 'no-spaces': '读', strokes: '写', 'first-text': '文', 'tone-change': '变', shadowing: '说', hsk: '考', week: '周'})[a.id]}</text></svg>`;
const link = (h, t) => /^https:/.test(h) ? `<a class="btn pri" href="${esc(h)}" target="_blank" rel="noopener">${esc(t)} <span aria-hidden="true">↗</span></a>` : `<a class="btn pri" href="${esc(h)}">${esc(t)}</a>`;
const cell = p => HANZI.test(p[0]) && p[0] === p[1] ? `<span class="en">${esc(p[0])}</span>` : rich(p);
const zhBox = x => `<div class="ie-en"><div class="en" lang="zh-CN" style="font-size:22px"><p>${esc(x.zh)}</p></div>${py(x.zh)}${x.cut ? `<p class="en" style="color:var(--t1)">${esc(x.cut)}</p>` : ''}<p>${esc(isEn() ? x.en : x.ar)}</p><button type="button" class="btn" data-say="${esc(x.zh)}">▶ ${T(['استمع', 'Listen'])}</button></div>`;
function block(x) {
  if (Array.isArray(x)) return `<p>${rich(x)}</p>`;
  if (x.h) return `<h2>${rich(x.h)}</h2>`;
  if (x.l) return `<ol class="steps">${x.l.map(p => `<li>${rich(p)}</li>`).join('')}</ol>`;
  if (x.fig) return fig(x.fig);
  if (x.zh) return zhBox(x);
  if (x.t) return `<div class="scroll ie-t" tabindex="0"><table><thead><tr>${x.t[0].map(c => `<th>${cell(c)}</th>`).join('')}</tr></thead><tbody>${x.t.slice(1).map(r => `<tr>${r.map(c => `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (x.w) return `<div class="ie-w">${x.w.map(([w, ar]) => `<div><button type="button" class="btn" data-say="${esc(w)}" aria-label="${T(['استمع', 'Listen'])}: ${esc(w)}">▶</button><span><b class="en">${esc(w)}</b><small lang="ar" dir="rtl">${bidi(ar)}</small></span><button type="button" class="btn" data-p="take" data-w="${esc(w)}" data-ar="${esc(ar.replace(/ \([^)]*\)/, ''))}" aria-label="${T(['أضف إلى دفتري', 'Add to my notebook'])}: ${esc(w)}">+</button></div>`).join('')}</div>`;
  if (x.n) return `<p class="note">${rich(x.n)}</p>`;
  return `<div class="card" style="text-align:start"><h3>${T(['جرّبها الآن', 'Try it now'])}</h3><p>${rich(x.do)}</p>${link(x.a, T(x.b))}</div>`;
}
const mins = n => isEn() ? n + ' min read' : n + ' دقائق قراءة';
const card = a => `<a class="sc" href="#sk-${a.id}">${cover(a)}<div class="b"><h3 class="ie-h">${esc(T(a.t))}</h3><p>${rich(a.s)}</p><span class="small">${T(K[a.k].n)} · ${mins(a.min)}</span></div></a>`;
const res = x => `<a class="pvc ie-l" href="${esc(x.u)}" target="_blank" rel="noopener"><b class="en">${esc(x.t)} <span aria-hidden="true">↗</span></b><small><span class="fee${x.f ? '' : ' p'}">${x.f ? T(['مجاني', 'Free']) : T(['مدفوع أو مجاني جزئياً', 'Paid or partly free'])}</span>${x.v ? ` <bdi dir="ltr">${esc(x.v)}</bdi>` : ''}</small><span>${rich(x.d)}</span></a>`;
const group = k => { const g = D.links.find(x => x.k === k); return g ? `<div class="grid2">${g.l.map(res).join('')}</div>` : ''; };

views.skills = part => {
  if (K[part]) return one(part);
  const ks = ['L', 'R', 'W', 'S'];
  V.innerHTML = `<div data-raw><section class="tal"><div class="wrap"><h1>${T(['المهارات الأربع', 'The four skills'])}</h1><p>${T(['اختر مهارة لترى مقالاتها وأدواتها ومصادرها.', 'Choose a skill for its articles, tools and resources.'])}</p>
    <div class="sk4">${ks.map(k => `<a href="#skills-${k}" style="background:${K[k].c}"><i aria-hidden="true">${K[k].z}</i><b>${T(K[k].n)}</b><span>${T(K[k].d)}</span></a>`).join('')}</div></div></section>
  <section class="band"><div class="wrap"><h2>${T(['أدوات للتدريب', 'Practice tools'])}</h2><div class="grid3">
    ${[['#tones', ['تدريب النغمات', 'Tone training'], ['اسمع الحرف واختر نغمته.', 'Hear a character and pick its tone.']], ['#hanzi', ['اكتب الحروف', 'Write characters'], ['شاهد ترتيب الخطوط ثم اكتبها.', 'Watch the strokes, then write them.']], ['#writing', ['حلّل كتابتي', 'Writing feedback'], ['اكتب بالصينية واعرف أخطاءك.', 'Write in Chinese and see your mistakes.']]].filter(x => !HK.off.includes(x[0].slice(1))).map(([h, t, d]) => `<a class="pvc ie-l" href="${h}"><b>${T(t)}</b><span>${T(d)}</span></a>`).join('')}</div></div></section>
  <section class="band" style="background:var(--card)"><div class="wrap"><h2>${T(['المقالات', 'Articles'])}</h2><div class="shelf">${D.arts.map(card).join('')}</div></div></section>
  <section class="band" id="skP"><div class="wrap"><h2>${T(['صف الصورة', 'Describe the picture'])} <span class="en">看图说话</span></h2><p>${T(['انظر إلى الصورة وتكلّم دقيقة بصوت مسموع مستعملاً الكلمات، ثم قارن بالنموذج.', 'Look, talk aloud for a minute using the words, then compare with the model.'])}</p>
    <div class="ie-g">${D.pics.map(p => `<article><div style="border-radius:16px;overflow:hidden;margin-bottom:10px">${api.cover(p.c)}</div><p>${lvTag(p.l)} ${zh(p.q)}</p><div class="chips">${p.u.map(u => `<button type="button" class="en" data-say="${esc(u)}">${esc(u)}</button>`).join('')}</div><details><summary>${T(['اعرض وصفاً نموذجياً', 'Show a model description'])}</summary>${zhBox({zh: p.z, ar: p.ar, en: p.en})}</details></article>`).join('')}</div></div></section>
  <section class="band" id="skL" style="background:var(--card)"><div class="wrap"><h2>${T(['كل المصادر', 'All resources'])}</h2><p>${T(['مواقع خارجية تُفتح في صفحاتها. الأسعار قد تتغيّر.', 'External sites that open on their own pages. Prices may change.'])}</p>
    ${[...ks, 'H'].map(k => `<h3 style="margin-top:22px">${T(K[k].n)}</h3>${group(k)}`).join('')}
    <p style="margin-top:26px"><a class="btn" href="#videos">${T(['الفيديوهات', 'Videos'])}</a></p>
    <p class="small">${T(['هذا القسم للتعلّم، ولا علاقة له بالجهة المنظّمة لاختبار HSK.', 'This section is for learning and is not connected with the organisers of HSK.'])}</p></div></section></div>`;
  if (part) setTimeout(() => { const e = document.getElementById(part === 'links' ? 'skL' : 'skP'); if (e) e.scrollIntoView(); }, 0);
};
// صفحة مهارة واحدة
const TOOL = {L: ['#tones', ['تدريب النغمات', 'Tone training']], R: ['#stories', ['اقرأ قصة', 'Read a story']], W: ['#hanzi', ['اكتب الحروف', 'Write characters']], S: ['#skills-pictures', ['صف الصورة', 'Describe a picture']], H: ['#plan', ['خطتي', 'My plan']]};
function one(k) {
  V.innerHTML = `<div data-raw><section class="cs-h" style="background:${K[k].c}"><div class="wrap"><h1>${T(K[k].n)} <span class="en">${K[k].z}</span></h1><p>${T(K[k].d)}</p><a class="btn pri" href="${TOOL[k][0]}">${T(TOOL[k][1])}</a></div></section>
  <section class="band"><div class="wrap"><h2>${T(['المقالات', 'Articles'])}</h2><div class="shelf">${D.arts.filter(a => a.k === k).map(card).join('')}</div>
  <h2 style="margin-top:30px">${T(['المصادر', 'Resources'])}</h2>${group(k)}<p style="margin-top:26px"><a class="btn" href="#skills">${T(['كل المهارات', 'All skills'])}</a></p></div></section></div>`;
}
views.sk = id => {
  const i = D.arts.findIndex(a => a.id === id), a = D.arts[i];
  if (!a) { location.hash = '#skills'; return; }
  const n = D.arts[(i + 1) % D.arts.length];
  V.innerHTML = `<div data-raw><section class="cs-h ie-top" style="background:${K[a.k].c}"><div class="wrap"><div><p class="small" style="color:#fff">${T(K[a.k].n)} · ${mins(a.min)}</p><h1>${esc(T(a.t))}</h1><p>${rich(a.s)}</p></div>${cover(a, 1)}</div></section>
  <section class="band"><article class="read art">${a.b.map(block).join('')}<p><a class="btn" href="#skills">${T(['كل المهارات', 'All skills'])}</a> <a class="btn dark" href="#sk-${n.id}">${T(['التالية', 'Next'])}: ${esc(T(n.t))}</a></p></article></section></div>`;
};

/* ---------- تدريب النغمات ---------- */
const BASE = [['妈', 'mā', 'أم', 'mother'], ['麻', 'má', 'خدر', 'numb'], ['马', 'mǎ', 'حصان', 'horse'], ['骂', 'mà', 'يشتم', 'scold'], ['八', 'bā', 'ثمانية', 'eight'], ['爸', 'bà', 'أب', 'father'], ['三', 'sān', 'ثلاثة', 'three'], ['十', 'shí', 'عشرة', 'ten'], ['五', 'wǔ', 'خمسة', 'five'], ['四', 'sì', 'أربعة', 'four'], ['六', 'liù', 'ستة', 'six'], ['九', 'jiǔ', 'تسعة', 'nine'], ['鱼', 'yú', 'سمكة', 'fish'], ['雨', 'yǔ', 'مطر', 'rain'], ['山', 'shān', 'جبل', 'mountain'], ['门', 'mén', 'باب', 'door'], ['买', 'mǎi', 'يشتري', 'buy'], ['卖', 'mài', 'يبيع', 'sell'], ['汤', 'tāng', 'حساء', 'soup'], ['糖', 'táng', 'سكر', 'sugar'], ['天', 'tiān', 'سماء، يوم', 'sky, day'], ['来', 'lái', 'يأتي', 'come'], ['我', 'wǒ', 'أنا', 'I'], ['去', 'qù', 'يذهب', 'go']];
const pool = () => { const seen = new Set(BASE.map(x => x[0])); return BASE.concat(ALL.filter(e => e.w.length === 1 && e.ipa && !e.mine && ['HSK1', 'HSK2', 'HSK3'].includes(e.lvl) && toneOf(e.ipa) < 5 && !seen.has(e.w)).map(e => [e.w, e.ipa, e.ar, ''])); };
let tn = null;
views.tones = () => { tn = {q: shuffle(pool()).slice(0, 10), i: 0, ok: 0, pick: 0}; drawT(); };
const toneName = i => T([['الأولى', 'الثانية', 'الثالثة', 'الرابعة'][i - 1], ['First', 'Second', 'Third', 'Fourth'][i - 1]]);
function drawT() {
  const q = tn.q[tn.i];
  if (!q) {
    V.innerHTML = `<section class="band" data-raw><div class="wrap" style="max-width:720px"><div class="card" style="text-align:center"><h1>${tn.ok} / ${tn.q.length}</h1><p>${tn.ok >= 8 ? T(['ممتاز. جرّب الآن النغمات داخل الكلمات في التدريب.', 'Excellent. Now try tones inside whole words in Practice.']) : T(['أعد المحاولة غداً. الأذن تتعلّم بالتكرار القصير.', 'Try again tomorrow. Ears learn from short, repeated practice.'])}</p><button type="button" class="btn pri" data-tn="again">${T(['جولة جديدة', 'New round'])}</button> <a class="btn" href="#practice">${T(['التدريب', 'Practice'])}</a> <a class="btn" href="#sk-tones">${T(['شرح النغمات', 'About the tones'])}</a></div></div></section>`; return;
  }
  const right = toneOf(q[1]), done = tn.pick > 0;
  V.innerHTML = `<section class="band" data-raw><div class="wrap" style="max-width:720px"><h1>${T(['تدريب النغمات', 'Tone training'])}</h1><p>${T(['اضغط للاستماع، ثم اختر النغمة.', 'Press to listen, then choose the tone.'])} <b dir="ltr">${tn.i + 1} / ${tn.q.length}</b></p>
    <div class="card" style="text-align:center;margin-bottom:14px"><button type="button" class="btn pri" data-say="${esc(q[0])}" style="font-size:20px">▶ ${T(['استمع', 'Listen'])}</button> <button type="button" class="btn" data-say="${esc(q[0])}" data-slow="1">${T(['ببطء', 'Slowly'])}</button>
      <div style="min-height:116px;display:grid;place-content:center">${done ? `<div class="big en" style="text-align:center">${esc(q[0])}</div><div><b class="tn${right}">${esc(q[1])}</b> <span>${esc(isEn() && q[3] ? q[3] : q[2])}</span></div>` : ''}</div></div>
    <div class="tgrid">${CURVE.map((d, i) => { const n = i + 1; return `<button type="button" data-tn="${n}" ${done ? 'disabled' : ''} class="tn${n} ${done && n === right ? 'ok' : done && n === tn.pick ? 'no' : ''}"><svg viewBox="0 0 70 66" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg><b>${toneName(n)}</b></button>`; }).join('')}</div>
    <p class="fb ${done ? (tn.pick === right ? 'ok' : 'no') : ''}" role="status">${done ? (tn.pick === right ? T(['صحيح!', 'Correct!']) : T(['النغمة الصحيحة: ', 'The right tone: ']) + toneName(right)) : ''}</p>${done ? `<button type="button" class="btn dark" data-tn="next" id="tnNext">${T(['التالي', 'Next'])}</button>` : ''}</div></section>`;
  const nx = $('#tnNext'); if (nx) nx.focus({preventScroll: true});
}

/* ---------- كتابة الحروف: ترتيب الخطوط من Hanzi Writer ---------- */
const LIB = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js', DATA = c => `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(c)}.json/+esm`;
let lib = null, hz = null, W = null;
const loadLib = () => lib || (lib = new Promise((ok, no) => { if (window.HanziWriter) return ok(); const s = document.createElement('script'); s.src = LIB; s.crossOrigin = 'anonymous'; s.integrity = 'sha384-xd6VpwMU5AxPFzG/nyhXrW70SSR2usiUNV8RrA0wlOjYlCrZyzZC6JiR/mT51pm2'; s.onload = ok; s.onerror = () => { lib = null; no(); }; document.head.append(s); }));
const lists = () => {
  const nb = ALL.filter(e => st(e.id) === 'n').map(e => e.w);
  return [['nb', T(['من دفتري', 'From my notebook']), nb], ...STORIES.filter(s => ['HSK1', 'HSK2', 'HSK3'].includes(s.lvl)).map(s => [s.id, s.lvl.replace('HSK', 'HSK ') + ': ' + (isEn() ? s.title : s.ar), s.items.map(e => e.w)])].filter(x => x[2].length);
};
const charsOf = l => [...new Set(l.join('').split('').filter(c => HANZI.test(c)))];
views.hanzi = () => {
  const L = lists(), t = window.HK_TRACE; window.HK_TRACE = null;
  if (t) hz = {src: '', chars: charsOf([t]), i: 0}; else if (!hz) hz = {src: L[0][0], chars: charsOf(L[0][2]), i: 0};
  V.innerHTML = `<section class="band" data-raw><div class="wrap"><h1>${T(['اكتب الحروف', 'Write characters'])}</h1>
    <div class="hz"><div><div class="hzp" id="hzP"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0V100M0 50H100M0 0L100 100M100 0L0 100" stroke="#eccfc9" stroke-width=".6" stroke-dasharray="3 3"/></svg><div id="hzW" style="position:absolute;inset:0"></div></div>
      <div class="chips" style="margin-top:12px"><button type="button" data-hz="show">${T(['شاهد الترتيب', 'Watch'])}</button><button type="button" data-hz="trace">${T(['تتبّع', 'Trace'])}</button><button type="button" data-hz="free">${T(['من الذاكرة', 'From memory'])}</button></div></div>
    <div><div id="hzI"></div><p class="fb" id="hzM" role="status"></p>
      <form class="fm" id="hzF"><label>${T(['اكتب كلمة تتدرّب عليها', 'Type a word to practise'])}<input name="w" lang="zh-CN" dir="ltr" maxlength="12" autocomplete="off" placeholder="你好"></label><button class="btn">${T(['ابدأ', 'Start'])}</button></form>
      <label class="fm" style="display:block;margin:14px 0">${T(['أو اختر قائمة', 'Or choose a list'])}<select id="hzS"><option value="">…</option>${L.map(([k, n]) => `<option value="${esc(k)}" ${k === hz.src ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <div class="hzc" id="hzC" dir="ltr"></div></div></div>
    <p class="small" style="margin-top:20px">${T(['بيانات الخطوط من مشروع', 'Stroke data from'])} <a href="https://hanziwriter.org/" target="_blank" rel="noopener">Hanzi Writer</a> ${T(['وMake Me a Hanzi، وتُحمَّل من الإنترنت.', 'and Make Me a Hanzi, loaded from the internet.'])}</p></div></section>`;
  hzChar('trace');
};
const msg = (t, c = '') => { const m = $('#hzM'); if (m) { m.textContent = t; m.className = 'fb ' + c; } };
async function hzChar(mode) {
  const c = hz.chars[hz.i]; if (!c) return;
  const e = ALL.find(x => x.w === c), own = e ? e.ipa : pyOf(c);
  $('#hzI').innerHTML = `<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="big en">${esc(c)}</span><span><b class="tn${toneOf(own)} en" style="font-size:22px">${esc(own)}</b>${e ? `<br>${esc(e.ar)}` : ''}</span><button type="button" class="btn" data-say="${esc(c)}">▶ ${T(['استمع', 'Listen'])}</button></div>`;
  $('#hzC').innerHTML = hz.chars.map((x, i) => `<button type="button" data-hzi="${i}" class="btn ${i === hz.i ? 'on' : ''}" ${i === hz.i ? 'aria-current="true"' : ''}>${esc(x)}</button>`).join('');
  document.querySelectorAll('[data-hz]').forEach(b => b.classList.toggle('on', b.dataset.hz === mode));
  const box = $('#hzW'), tok = hz.tok = {}; box.innerHTML = ''; msg(T(['جارٍ التحميل…', 'Loading…']));
  let data; try { await loadLib(); data = await import(DATA(c)); } catch (err) { data = null; }
  if (hz.tok !== tok || !box.isConnected) return;
  if (!data || !data.strokes) { pad(box, c, mode); return; }
  const size = box.clientWidth, motion = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  W = window.HanziWriter.create(box, c, {width: size, height: size, padding: size * .07, strokeColor: '#2a1512', outlineColor: '#ecd3cd', drawingColor: '#b3261a', drawingWidth: Math.max(18, size / 14), highlightColor: '#12876a', strokeAnimationSpeed: motion ? 1 : 4, delayBetweenStrokes: 220, showCharacter: false, showOutline: mode !== 'free', charDataLoader: () => ({strokes: data.strokes, medians: data.medians, radStrokes: data.radStrokes})});
  const n = data.strokes.length;
  if (mode === 'show') { msg(T([`عدد الخطوط: ${n}`, `${n} strokes`])); W.animateCharacter(); return; }
  msg(mode === 'free' ? T([`اكتبه من ذاكرتك. عدد الخطوط: ${n}`, `Write it from memory: ${n} strokes`]) : T([`تتبّع الحرف. عدد الخطوط: ${n}`, `Trace the character: ${n} strokes`]));
  W.quiz({showHintAfterMisses: 2, onMistake: () => msg(T(['ليس هذا الخط. حاول مرة أخرى.', 'Not that stroke. Try again.']), 'no'), onCorrectStroke: d => msg(T([`الخط ${d.strokeNum + 1} من ${n}`, `Stroke ${d.strokeNum + 1} of ${n}`]), 'ok'),
    onComplete: d => { addXP(5); msg(d.totalMistakes ? T([`اكتمل الحرف، والأخطاء: ${d.totalMistakes}`, `Done, with ${d.totalMistakes} mistakes`]) : T(['ممتاز، بلا أخطاء!', 'Perfect, no mistakes!']), 'ok'); }});
}
// بديل حين لا تصل بيانات الخطوط: كتابة حرّة فوق نموذج باهت
function pad(box, c, mode) {
  box.innerHTML = `${mode === 'free' ? '' : `<div class="m"><span>${esc(c)}</span></div>`}<canvas></canvas>`;
  const cv = box.querySelector('canvas'), x = cv.getContext('2d'), r = cv.width = cv.height = 800; let on = false;
  x.lineWidth = 42; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#2a1512';
  const at = ev => { const b = cv.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * r, (ev.clientY - b.top) / b.height * r]; };
  cv.onpointerdown = ev => { on = true; cv.setPointerCapture(ev.pointerId); x.beginPath(); x.moveTo(...at(ev)); };
  cv.onpointermove = ev => { if (on) { x.lineTo(...at(ev)); x.stroke(); } };
  cv.onpointerup = cv.onpointercancel = () => { on = false; };
  msg(T(['تعذّر تحميل ترتيب الخطوط، فاكتب بحرية. اضغط «تتبّع» لتمسح.', 'Stroke order could not load, so write freely. Press Trace to clear.']));
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-tn],[data-hz],[data-hzi]'); if (!b) return;
  if (b.dataset.hz) return hzChar(b.dataset.hz);
  if (b.dataset.hzi) { hz.i = +b.dataset.hzi; return hzChar('trace'); }
  const v = b.dataset.tn; if (!tn) return;
  if (v === 'again') return views.tones();
  if (v === 'next') { tn.i++; tn.pick = 0; drawT(); const s = V.querySelector('[data-say]'); if (s) s.click(); return; }
  if (tn.pick) return;
  tn.pick = +v; const ok = tn.pick === toneOf(tn.q[tn.i][1]); if (ok) { tn.ok++; addXP(5); } if (api.ear) api.ear(ok); drawT();
});
document.addEventListener('change', ev => { if (ev.target.id !== 'hzS') return; const l = lists().find(x => x[0] === ev.target.value); if (l) { hz = {src: l[0], chars: charsOf(l[2]), i: 0}; hzChar('trace'); } });
document.addEventListener('submit', ev => { if (ev.target.id !== 'hzF') return; ev.preventDefault(); const c = charsOf([ev.target.w.value]); if (!c.length) return msg(T(['اكتب حروفاً صينية.', 'Type Chinese characters.']), 'no'); hz = {src: '', chars: c, i: 0}; hzChar('trace'); });
};
