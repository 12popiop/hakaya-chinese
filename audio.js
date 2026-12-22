/* الصوت: اختيار الصوت، مشغّل القصة، تظليل الجملة والكلمة، ونطق الكلمات.
   ثلاثة مصادر بالترتيب: تسجيلات جاهزة (audio/index.js) ← صوت طبيعي في الجهاز ← أصوات Claude ← صوت الجهاز العادي.
   التسجيلات يصنعها tools/make_audio.py مرة واحدة على جهاز صاحب الموقع، فلا يوجد مفتاح في هذا الملف. */
window.hkAudio = api => {
const {$, esc, S, save, toast, WORDS, ALL} = api;
const SP = window.speechSynthesis, FILES = window.HK_AUDIO || {voices: {}};
const RATES = [0.65, 0.75, 0.85, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
const BEST = Object.fromEntries(['HSK1','HSK2','HSK3','HSK4','HSK5','HSK6','HSK7-9'].map(l => [l, 1]));
const CV = ['buttery', 'airy', 'glassy', 'rounded'];
if (!S.rates || typeof S.rates !== 'object') {
  S.rates = {};
  // من غيّر السرعة سابقاً يبقى اختياره لكل المستويات
  if (S.rate && S.rate !== 0.9) { const r = RATES.reduce((a, b) => Math.abs(b - S.rate) < Math.abs(a - S.rate) ? b : a); Object.keys(BEST).forEach(k => { S.rates[k] = r; }); }
}
if (!['f', 'm'].includes(S.gen)) S.gen = 'f';
if (!['CN', 'TW'].includes(S.acc)) S.acc = 'CN';
if (!['auto', 'claude', 'device'].includes(S.eng)) S.eng = 'auto';
if (!CV.includes(S.cv)) S.cv = CV[0];
const rateFor = l => RATES.includes(S.rates[l]) ? S.rates[l] : BEST[l] || 1;

/* ---------- أصوات الجهاز ---------- */
let voices = [];
const loadVoices = () => { try { voices = SP ? SP.getVoices() : []; } catch (e) { voices = []; } if ($('#plV')) panel(); };
const FEM = /\b(xiaoxiao|xiaoyi|huihui|yaoyao|tingting|hanhan|female|zira|aria|jenny|sonia|libby|maisie|hazel|susan|ava|emma|michelle|ana|samantha|karen|kate|serena|martha|allison|victoria|fiona|moira|tessa|catherine|stephanie|nicky|zoe|heera|neerja|clara|natasha|molly|emily|leah|luna|joelle|noelle)/i;
const MAL = /\b(yunxi|yunjian|yunyang|kangkang|zhiwei|male|david|mark|guy|ryan|thomas|george|daniel|oliver|arthur|alex|aaron|tom|brian|andrew|eric|roger|steffan|christopher|evan|nathan|gordon|rishi|lee|james|liam|william|connor|sean|ravi|prabhat)\b/i;
const ODD = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak/i;
const NAT = /natural|neural|premium|enhanced|siri|wavenet|-network/i;
const genOf = v => FEM.test(v.name) ? 'f' : MAL.test(v.name) ? 'm' : '';
const langOf = v => v.lang.replace(/_/g, '-').toLowerCase().replace('cmn', 'zh').replace(/-han[st]/, '');
// أصوات فشلت في هذه الزيارة (مثل صوت يحتاج إنترنت وهو مقطوع): يُجرَّب غيرها مرتين على الأكثر
const badV = new Set();
function retry(v) { if (!v || badV.size >= 2) return false; badV.add(v.name); const p = pick(S.acc, S.gen); return !!p.v; }
const NOZH = 'لا يوجد صوت صيني في هذا الجهاز. أضف اللغة الصينية من إعدادات الجهاز، أو افتح الموقع في Edge.';
const NOSND = 'تعذّر تشغيل الصوت في هذا المتصفح. جرّب Chrome أو Edge.';
const voiceKey = v => v.voiceURI || v.name;
const matches = (v, acc) => langOf(v).startsWith(acc === 'TW' ? 'zh-tw' : 'zh-cn') && !/cantonese|粤|粵|sin-?ji/i.test(v.name) && !badV.has(v.name);
function pick(acc, gen) {
  const want = acc === 'TW' ? 'zh-tw' : 'zh-cn';
  let best = null, top = -1e9;
  voices.forEach(v => {
    const l = langOf(v); if (!l.startsWith('zh') || /zh-(hk|mo)|yue/.test(l) || /cantonese|粤|粵|sin-?ji/i.test(v.name) || badV.has(v.name)) return;
    const n = (S.eng === 'device' && matches(v, acc) && voiceKey(v) === S.narrator ? 1000 : 0) + (l.startsWith(want) ? 200 : 0) + (genOf(v) === gen ? 45 : genOf(v) ? 0 : 10) + (NAT.test(v.name) ? 40 : /google/i.test(v.name) ? 20 : 0) - (ODD.test(v.name) ? 120 : 0) + (v.default ? 1 : 0);
    if (n > top) { top = n; best = v; }
  });
  return {v: best, acc: !!best && langOf(best).startsWith(want), gen: !!best && genOf(best) === gen, nat: !!best && NAT.test(best.name)};
}
if (SP) { loadVoices(); try { SP.onvoiceschanged = loadVoices; } catch (e) {} }

/* ---------- تهيئة النص: الطول لا يتغيّر حتى يبقى التظليل في مكانه ---------- */
const CAPS = /^(OK|TV|UK|USA|EU|CD|DVD|DNA|WC|ID|PC|AI|GPS|VIP|FAQ|IT|MP|CEO|PIN|SOS)$/;
const norm = s => s.replace(/[A-Z]{2,}/g, w => CAPS.test(w) ? w : w[0] + w.slice(1).toLowerCase()).replace(/[“”《》()]/g, ' ').replace(/ [—–] /g, ' , ');

/* ---------- أصوات Claude ---------- */
let T = null, tOff = false, tWait = 0, tSeq = 0;
(async () => {
  try { T = window.claude && window.claude.use ? await window.claude.use('tts') : null; } catch (e) { T = null; }
  if (!T) return;
  T.onLine(({id}) => { const [k, i] = String(id || '').split(':'); if (R.on && R.eng === 'claude' && +k === R.tok) onLine(+i); });
  T.onPosition(({ms, id}) => { const [k, i] = String(id || '').split(':'); if (R.on && R.eng === 'claude' && +k === R.tok && +i === R.i) { R.ms = ms; light(); } });
  T.onState(({state}) => { if (R.eng === 'claude' && R.on && state === 'speaking' && R.wait) { R.wait = false; ui(); } });
  if ($('#plV')) panel();
})();
const canT = () => !!T && !tOff && Date.now() > tWait;
const tStop = () => { if (T) { try { T.stop().catch(() => {}); } catch (e) {} } };
// يعيد true إذا جاز إكمال القراءة بصوت الجهاز
function tFail(e) {
  const c = e && e.code;
  if (c === 'not_granted') { tOff = true; toast('أوقفتَ القراءة بصوت Claude لهذه الصفحة. يمكنك اختيار صوت الجهاز.'); if ($('#plV')) panel(); return false; }
  if (c === 'stopped' || c === 'no_gesture') return false;
  if (c === 'busy') { toast('الصوت مشغول الآن. جرّب بعد قليل.'); return false; }
  tWait = Date.now() + Math.max(6e4, (e && e.retryAfterMs) || 3e5);
  toast('صوت Claude غير متاح الآن، فأكملنا بصوت الجهاز.');
  return true;
}

/* ---------- نطق كلمة أو جملة ---------- */
let one = 0, keep = null, clip = null;
function utter(text, acc, rate, h = {}) {
  const u = keep = new SpeechSynthesisUtterance(text), p = pick(acc, S.gen);
  u.lang = p.v ? p.v.lang.replace('_', '-') : acc === 'TW' ? 'zh-TW' : 'zh-CN';
  if (p.v) u.voice = p.v;
  u.rate = rate;
  let end = false, on = false; const at = performance.now();
  const fin = e => {
    if (end) return; end = true;
    const c = e && e.error, dead = c ? !/cancel|interrupt|not-allowed/.test(c) : !on && performance.now() - at < 120;
    if (h.end) h.end(e, dead, p.v);
  };
  u.onstart = () => { on = true; if (h.start) h.start(); };
  if (h.word) u.onboundary = h.word;
  u.onend = () => fin(); u.onerror = e => fin(e);
  SP.speak(u);
}
// ترتيب التسجيلات: اللهجة المطلوبة أولاً. وإن لم يوجد صوت تايواني في الجهاز فالتسجيل الصيني أفضل من الصمت
const voicesFor = acc => [...new Set([acc + '-' + S.gen, acc + '-f', acc + '-m', ...(acc === 'TW' && !pick('TW', S.gen).acc ? ['CN-' + S.gen, 'CN-f', 'CN-m'] : [])])].filter(k => FILES.voices[k]);
// مقطع جاهز لأي نص مسجَّل: كلمة، أو مثال، أو تركيب
async function clipOf(text, acc) {
  for (const v of voicesFor(acc)) {
    if (!FILES.voices[v].clips) continue;
    const m = await meta(`audio/${v}/idx.json`), c = m && Object.prototype.hasOwnProperty.call(m.t, text) && m.t[text];
    if (c) return {url: `audio/${v}/${m.p[c[0]]}.mp3`, at: c[1], to: c[2]};
  }
  return null;
}
const metas = {};
const meta = url => metas[url] || (metas[url] = fetch(url).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete metas[url]; return null; }));
// يُحمَّل الملف كاملاً حتى يعمل التنقل والتكرار على أي استضافة، وتبقى آخر 6 ملفات فقط في الذاكرة
const blobs = new Map();
async function blob(url) {
  if (blobs.has(url)) { const u = blobs.get(url); blobs.delete(url); blobs.set(url, u); return u; }
  const r = await fetch(url); if (!r.ok) throw 0;
  const u = URL.createObjectURL(await r.blob()); blobs.set(url, u);
  if (blobs.size > 6) { const [k, o] = blobs.entries().next().value; blobs.delete(k); if (!F || F.src !== o) URL.revokeObjectURL(o); }
  return u;
}
function quiet() { one++; if (SP) SP.cancel(); if (clip) { clip.pause(); clip = null; } }
async function say(text, o = {}) {
  const acc = o.acc || S.acc, my = ++one, rate = o.rate || (R.lvl ? Math.min(1, rateFor(R.lvl)) : 1), times = o.times || 1;
  const again = n => { if (my === one && n > 1) setTimeout(() => { if (my === one) go(n - 1); }, 650); };
  let seg = null, src = '';
  if (S.eng === 'auto' && voicesFor(acc).length) { try { seg = await clipOf(text, acc); if (seg) src = await blob(seg.url); } catch (e) { seg = null; } if (my !== one) return; }
  const dev = n => {
    if (!SP) { toast('المتصفح لا يدعم النطق الصوتي'); return; }
    if (voices.length && !pick(acc, S.gen).v) { toast(NOZH); return; }
    utter(norm(text), acc, rate, {end: (e, dead, v) => { if (my !== one) return; if (!dead) again(n); else if (retry(v)) dev(n); else toast(NOSND); }});
  };
  // أصوات Claude للجمل فقط، ولا تُستخدم حين يطلب الطالب لهجة بعينها
  const useT = text.length <= 1900 && canT() && (S.eng === 'claude' || text.length > 5 || !pick(acc, S.gen).v) && (S.eng === 'claude' || (S.eng === 'auto' && !pick(acc, S.gen).nat));
  const go = n => {
    if (seg) {
      const a = clip = new Audio(src); a.preservesPitch = true; a.playbackRate = rate;
      // الفحص كل 20 مللي ثانية حتى لا يُسمع أول المقطع التالي
      const end = seg.to, iv = setInterval(() => { if (a.currentTime >= end || a.ended) { clearInterval(iv); a.pause(); again(n); } else if (my !== one) clearInterval(iv); }, 20);
      a.onerror = () => { seg = null; if (my === one) dev(n); };
      a.currentTime = seg.at; a.play().catch(() => { if (my === one && seg) { seg = null; dev(n); } });
    } else if (useT) { tSeq++; T.speak(norm(text), {voice: S.cv, rate: Math.max(.7, rate), language: 'zh-CN'}).then(() => again(n), e => { if (my === one && tFail(e)) dev(n); }); }
    else dev(n);
  };
  go(times);
}
function speakNow(text, acc, times, rate) { const was = R.on; stopRead(); quiet(); if (!was && tSeq) tStop(); say(text, {acc, times, rate}); }

/* ---------- قارئ القصة ---------- */
const R = {on: false, paused: false, wait: false, i: 0, at: 0, sents: [], tok: 0, lvl: '', id: '', loop: '', eng: '', ms: 0, cal: 1, wk: -1};
let timer = 0, gapT = 0, F = null, Q = null, t0 = 0;
// الوقت التقديري للكلمة عند السرعة 1، ويُصحّح (cal) من مدة الجمل التي سُمعت فعلاً
const wordMs = w => 60 + w.len * 210 + (w.pause ? 260 : 0);
function weigh() {
  let t = 0;
  R.sents.forEach((s, i) => { s.t = t; s.ms = s.words.reduce((a, w) => a + wordMs(w), 0); t += s.ms + (next(i, true) < 0 ? 0 : para(i) ? 520 : 170); });
  R.total = t;
}
const para = i => R.sents[i + 1] && R.sents[i + 1].p !== R.sents[i].p;
function next(i, plain) {
  const s = R.sents[i];
  if (!plain && R.loop === 's') return i;
  if (!plain && R.loop === 'p' && (!R.sents[i + 1] || para(i))) return R.sents.findIndex(x => x.p === s.p);
  return i + 1 < R.sents.length ? i + 1 : -1;
}
const rate = () => rateFor(R.lvl);

/* التظليل */
const HLT = window.CSS && CSS.highlights && window.Highlight;
function paintSent() {
  const s = R.on || R.paused ? R.sents[R.i] : null;
  document.querySelectorAll('.w.cs').forEach(x => x.classList.remove('cs'));
  if (HLT) CSS.highlights.delete('hk-sent');
  if (!s || !s.words[0] || !s.words[0].el) return;
  const a = s.words[0].el, b = s.words[s.words.length - 1].el;
  if (HLT) { const r = document.createRange(); r.setStartBefore(a); r.setEndAfter(b); CSS.highlights.set('hk-sent', new Highlight(r)); }
  else s.words.forEach(w => w.el && w.el.classList.add('cs'));
}
function word(k) {
  if (k === R.wk) return; R.wk = k;
  document.querySelectorAll('.w.now').forEach(x => x.classList.remove('now'));
  const w = k >= 0 && R.sents[R.i] && R.sents[R.i].words[k]; if (HLT) CSS.highlights.delete('hk-word');
  if (w && w.el) {
    w.el.classList.add('now'); R.at = w.off;
    // تظليل الجملة يغطي خلفية الكلمة، فتُلوَّن الكلمة بالطريقة نفسها وبأولوية أعلى
    if (HLT) { const r = document.createRange(); r.selectNodeContents(w.el); const h = new Highlight(r); h.priority = 2; CSS.highlights.set('hk-word', h); }
  }
}
// الكلمة الحالية من الوقت المنقضي في الجملة
function light() {
  const s = R.sents[R.i]; if (!s) return;
  let t = R.ms * rate() / R.cal, k = 0;
  while (k < s.words.length - 1 && t > wordMs(s.words[k])) { t -= wordMs(s.words[k]); k++; }
  word(k); time();
}
/* اللحاق بالجملة: يتوقف قليلاً إذا حرّك القارئ الصفحة بنفسه */
let free = 0;
['wheel', 'touchmove'].forEach(n => addEventListener(n, () => { if (R.on) free = Date.now() + 5000; }, {passive: true}));
function follow() {
  const s = R.sents[R.i], a = s && s.words[0] && s.words[0].el; if (!a || Date.now() < free) return;
  const b = s.words[s.words.length - 1].el.getBoundingClientRect(), y = a.getBoundingClientRect().top, top = $('#player') ? $('#player').getBoundingClientRect().bottom + 16 : 120;
  if (y >= top && b.bottom <= innerHeight - 70) return;
  scrollBy({top: y - top - Math.max(0, (innerHeight - top) * .22), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
}
function enter(i) { R.i = i; R.at = 0; R.ms = 0; word(-1); paintSent(); follow(); time(); }
function onLine(i) {
  // قياس الجملة التي انتهت لضبط التقدير
  const s = R.sents[R.i]; if (R.ms > 900 && s && !R.part && i !== R.i) calib(R.ms * rate() / s.ms);
  R.part = false; enter(i); R.left--; feed();
}
const calib = x => { if (x > .35 && x < 3) R.cal = R.cal * .7 + x * .3; };

function halt() { R.tok++; clearInterval(timer); clearTimeout(gapT); if (SP) SP.cancel(); if (F) F.pause(); if (R.eng === 'claude' && R.on) tStop(); Q = null; }
function start(i, at = 0) {
  if (!R.sents.length) return;
  const t = R.eng === 'claude' && R.on; halt(); one++;
  if (clip) { clip.pause(); clip = null; }
  R.on = true; R.paused = false; R.i = Math.max(0, Math.min(i, R.sents.length - 1));
  R.eng = engine(); if (t && R.eng !== 'claude') tStop();
  R.wait = R.eng === 'claude'; enter(R.i); ui();
  if (R.eng === 'file') fPlay(); else if (R.eng === 'claude') cPlay(); else dPlay(R.i, at);
}
function engine() {
  if (S.eng === 'auto' && fileFor()) return 'file';
  if (S.eng === 'claude' && canT()) return 'claude';
  if (S.eng === 'device') return 'device';
  const p = pick(S.acc, S.gen);
  return !(p.acc && p.nat) && canT() ? 'claude' : 'device';
}
/* صوت الجهاز: جملة بعد جملة */
function dPlay(i, at = 0) {
  if (!SP) { stopRead(); toast('المتصفح لا يدعم النطق الصوتي'); return; }
  if (voices.length && !pick(S.acc, S.gen).v) { stopRead(); toast(NOZH); return; }
  const s = R.sents[i], tok = R.tok; if (!s) return finish();
  enter(i); let real = false; t0 = 0;
  utter(norm(s.text).slice(at), S.acc, rate(), {
    start: () => { if (tok !== R.tok) return; t0 = performance.now(); clearInterval(timer); timer = setInterval(() => { if (tok !== R.tok) return; R.ms = performance.now() - t0 + (at ? s.words.filter(w => w.off < at).reduce((a, w) => a + wordMs(w), 0) * R.cal / rate() : 0); if (real || R.ms < 350) time(); else light(); }, 90); },
    word: e => {
      if (tok !== R.tok || (e.name && e.name !== 'word')) return;
      real = true; let k = 0; s.words.forEach((w, n) => { if (w.off <= e.charIndex + at) k = n; }); word(k);
    },
    end: (e, dead, v) => {
      if (tok !== R.tok) return;
      clearInterval(timer);
      if (dead) { if (retry(v)) start(i, at); else { stopRead(); toast(NOSND); } return; }
      if (e && e.error === 'not-allowed') { stopRead(); return; }
      if (!at && t0) calib((performance.now() - t0) * rate() / s.ms);
      const n = next(i); word(-1);
      if (n < 0) return finish();
      gapT = setTimeout(() => { if (tok === R.tok) dPlay(n); }, (R.loop === 's' ? 600 : para(i) ? 480 : 130) / rate());
    }
  });
}
/* أصوات Claude: تُسلَّم الجمل دفعات صغيرة كقراءة واحدة متصلة */
function lines(n) {
  const out = [];
  while (out.length < n && R.nx >= 0) { out.push({text: norm(R.sents[R.nx].text).trim(), voice: S.cv, id: R.tok + ':' + R.nx}); R.nx = next(R.nx); }
  R.left += out.length; return out;
}
const opt = () => ({voice: S.cv, rate: Math.max(.7, rate()), language: 'zh-CN'});
function cPlay() {
  R.nx = R.i; R.left = 0; R.part = true; watch(T.speak(lines(8), opt()));
}
function feed() { if (R.left < 4 && R.nx >= 0) watch(T.add(lines(8), opt())); }
function watch(p) {
  const tok = R.tok; R.jobs = (R.jobs && R.jobs.tok === tok ? R.jobs : {tok, n: 0}); const j = R.jobs; j.n++;
  p.then(() => { j.n--; if (tok === R.tok && !j.n && R.nx < 0) finish(); }, e => {
    if (tok !== R.tok) return;
    const i = R.i; if (tFail(e)) { R.eng = ''; start(i); } else { R.eng = ''; stopRead(); }
  });
}
/* التسجيلات الجاهزة */
const bad = new Set();
function fileFor() {
  const ok = k => FILES.voices[k] && (FILES.voices[k].stories || []).includes(R.id) && !bad.has(k + R.id);
  return voicesFor(S.acc).find(ok) || '';
}
async function fPlay() {
  const tok = R.tok, v = fileFor(), base = `audio/${v}/${R.id}`, fail = () => { if (tok !== R.tok) return; bad.add(v + R.id); Q = null; start(R.i); };
  // توقيت القصة وحدها أولاً، والملف الكامل احتياطاً للتسجيلات الأحدث
  const want = hash(R.sents.map(s => s.words.map(w => w.s).join('')).join(''));
  let m = await meta(`audio/${v}/t/${R.id}.json`); if (tok !== R.tok) return;
  if (!m || m.h !== want) { const all = await meta(`audio/${v}/stories.json?v=reader2`); m = all && all[R.id]; if (tok !== R.tok) return; }
  // التوقيت محفوظ لكل حرف، لأن تقسيم الكلمات يختلف بين المتصفحات. والتسجيل القديم الذي لا يطابق نص القصة الحالي لا يُستخدم
  if (!m || m.h !== want) return fail();
  let src; try { src = await blob(`${base}.${FILES.voices[v].ext || 'mp3'}`); } catch (e) { return fail(); }
  if (tok !== R.tok) return;
  let n = 0; R.sents.forEach(s => s.words.forEach(w => { w.t = m.c[n]; n += w.s.length; }));
  Q = {m, end: i => R.sents[i + 1] ? R.sents[i + 1].words[0].t : m.d};
  if (!F || F.dataset.k !== base) { F = new Audio(src); F.dataset.k = base; F.preload = 'auto'; }
  F.onerror = fail; F.preservesPitch = true; F.playbackRate = rate();
  const from = R.sents[R.i].words[0].t;
  F.currentTime = R.i ? Math.max(0, from - .04) : 0;
  F.play().catch(e => { if (tok !== R.tok) return; if (e && e.name === 'NotAllowedError') stopRead(); else fail(); });
  fTick(tok); ui();
}
function fTick(tok) {
  clearInterval(timer);
  timer = setInterval(() => {
    if (tok !== R.tok || !Q) return;
    const t = F.currentTime, s = R.sents[R.i];
    if (F.ended || (t >= Q.end(R.i) - .03 && R.loop && next(R.i) !== R.i + 1)) {
      const n = next(R.i); if (n < 0) return finish();
      enter(n); F.currentTime = Math.max(0, R.sents[n].words[0].t - .04); if (F.paused) F.play().catch(() => {}); return;
    }
    if (t >= Q.end(R.i) - .03 && R.sents[R.i + 1]) { let i = R.i + 1; while (R.sents[i + 1] && t >= Q.end(i)) i++; enter(i); }
    let k = -1; R.sents[R.i].words.forEach((w, n) => { if (w.t <= t + .03) k = n; }); if (s === R.sents[R.i] || k >= 0) word(k);
    time();
  }, 50);
}
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };

function finish() { halt(); R.on = false; R.paused = false; R.i = 0; R.eng = ''; word(-1); paintSent(); ui(); time(); }
function stopRead() {
  if (!R.on && !R.paused) return;
  halt(); R.on = false; R.paused = false; R.wait = false; R.eng = ''; word(-1); paintSent(); ui(); time();
}
function pause() {
  if (!R.on) return;
  const at = R.at;
  if (R.eng === 'claude') { T.pause().catch(() => {}); }
  else if (R.eng === 'file') { F.pause(); clearInterval(timer); }
  else { R.tok++; clearInterval(timer); clearTimeout(gapT); SP.cancel(); R.at = at; }
  R.on = false; R.paused = true; ui();
}
function toggle() {
  if (R.on) return pause();
  if (R.paused) {
    if (R.eng === 'claude' && T.active()) { R.on = true; R.paused = false; T.resume().catch(() => { R.eng = ''; start(R.i); }); ui(); return; }
    if (R.eng === 'file' && Q) { R.on = true; R.paused = false; F.play().catch(() => {}); fTick(R.tok); ui(); return; }
    if (R.eng === 'device') { start(R.i, R.at); return; }
  }
  start(R.i);
}
function jump(d) {
  const i = Math.max(0, Math.min(R.sents.length - 1, R.i + d));
  if (R.on) start(i); else { if (R.paused) stopRead(); R.i = i; R.paused = true; paintSent(); follow(); R.paused = false; time(); }
}
// تغيير إعداد أثناء القراءة: تُعاد الجملة الحالية بالإعداد الجديد
const redo = () => { if (R.on) start(R.i); else if (R.paused) { const i = R.i; stopRead(); R.i = i; } };

/* ---------- المشغّل ---------- */
const ic = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${d}</svg>`;
const PLAY = ic('<path d="M7 4.5v15l12-7.5z"/>'), PAUSE = ic('<path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/>');
const clock = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function player() {
  return `<div class="ctrl" id="player"><div class="wrap">
    <div class="pl-m" dir="ltr">
      <button type="button" data-a="prev" aria-label="الجملة السابقة">${ic('<path d="M6 5h2.6v14H6zM19 5v14L9.5 12z"/>')}</button>
      <button type="button" class="pri" id="play" aria-label="استمع للقصة">${PLAY}</button>
      <button type="button" data-a="next" aria-label="الجملة التالية">${ic('<path d="M15.4 5H18v14h-2.6zM5 5v14l9.5-7z"/>')}</button>
      <span class="pl-t" id="plT">0:00</span><input type="range" id="plR" min="0" max="1000" value="0" step="1" aria-label="موضع القراءة"><span class="pl-t" id="plD"></span>
    </div>
    <div class="pl-o">
      <button type="button" class="btn" data-a="normal" dir="ltr" style="background:#09665f;color:white;font-weight:700;grid-column:span 2" aria-label="${S.ui?.lang === 'en' ? 'Reset speed to 1×' : 'إعادة السرعة إلى ⁦1×⁩'}">${S.ui?.lang === 'en' ? 'Normal' : 'عادي'} ⁦1×⁩</button>
      <select style="grid-column:span 2;border:2px solid var(--teal)" id="rate" aria-label="السرعة"></select>
      <button type="button" class="btn" style="grid-column:span 2" data-a="v" aria-expanded="false" aria-controls="plV">الصوت</button>
      <select id="pyS" aria-label="إظهار pinyin"><option value="all">pinyin: الكل</option><option value="new">pinyin: الجديدة فقط</option><option value="off">بلا pinyin</option></select>
      <button type="button" class="btn" data-a="s" aria-pressed="false">كرّر الجملة</button>
      <button type="button" class="btn" data-a="p" aria-pressed="false">كرّر الفقرة</button>
    </div>
    <div id="plV" hidden></div>
  </div></div>`;
}
function mount(id, lvl) {
  R.id = id; R.lvl = BEST[lvl] ? lvl : 'HSK3'; R.i = 0; R.at = 0; R.cal = 1; R.loop = '';
  weigh(); rates(); panel(); ui(); time();
}
function rates() { const r = $('#rate'); if (r) r.innerHTML = RATES.map(x => `<option value="${x}"${x === rate() ? ' selected' : ''}>${S.ui?.lang === 'en' ? 'Speed' : 'السرعة'} ⁦${x}×⁩</option>`).join(''); }
const chips = (n, k, on, list) => `<fieldset><legend>${n}</legend><div class="chips">${list.map(([v, t]) => `<button type="button" data-v="${k}:${v}" class="${v === on ? 'on' : ''}" aria-pressed="${v === on}">${t}</button>`).join('')}</div></fieldset>`;
function panel() {
  const b = $('#plV'); if (!b) return;
  const p = pick(S.acc, S.gen), e = engine(), ar = S.acc === 'TW' ? 'تايوان' : 'الصين';
  const options = voices.filter(v => matches(v, S.acc));
  const en = S.ui?.lang === 'en';
  const custom = e === 'device' && p.v && voiceKey(p.v) === S.narrator;
  const msg = custom ? esc(p.v.name) : e === 'file' ? (en ? 'Kokoro · Standard Mandarin · Approximate word timing' : 'تسجيل Kokoro بالصينية المعيارية. توقيت الكلمات تقريبي.')
    : e === 'claude' ? 'تسمع الآن صوت Claude. لهجته ثابتة ولا تتبع اختيار اللهجة، وتوقيت الكلمات تقريبي.'
    : !p.v ? 'لا يوجد صوت صيني في هذا الجهاز. أضف اللغة الصينية من إعدادات الجهاز، أو افتح الموقع في Edge.'
    : !p.acc ? 'لا يوجد صوت بهذه اللهجة في جهازك، فتسمع أقرب صوت صيني.'
    : !p.gen ? (S.gen === 'f' ? 'لا يوجد صوت نسائي بهذه اللهجة في جهازك، فتسمع الصوت المتاح.' : 'لا يوجد صوت رجالي بهذه اللهجة في جهازك، فتسمع الصوت المتاح.')
    : p.nat ? 'تسمع صوتاً طبيعياً من جهازك.' : 'تسمع الصوت العادي في جهازك.';
  b.innerHTML = chips('اللهجة', 'acc', S.acc, [['CN', 'الصين'], ['TW', 'تايوان']]) + chips('المتحدث', 'gen', S.gen, [['f', 'امرأة'], ['m', 'رجل']])
    + chips('المصدر', 'eng', S.eng, [['auto', fileFor() ? 'Kokoro' : (en ? 'Automatic' : 'تلقائي')], ...(T && !tOff ? [['claude','صوت Claude']] : []), ['device','صوت الجهاز']])
    + (options.length ? `<label class="narrator">${en ? 'Device voice' : 'صوت الجهاز'}<select id="narrator" dir="auto"><option value="">${en ? 'Automatic' : 'اختيار تلقائي'}</option>${options.map(v => `<option value="${esc(voiceKey(v))}"${custom && p.v === v ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>` : '')
    + (e === 'claude' ? chips('نبرة Claude', 'cv', S.cv, CV.map((v, i) => [v, 'نبرة ' + (i + 1)])) : '')
    + `<p class="small">${msg}</p><p class="small">الأصوات مولّدة آلياً وليست تسجيلاً لشخص حقيقي.</p>`;
  const v = $('[data-a="v"]'); if (v) v.textContent = 'الصوت';
}
function ui() {
  const b = $('#play'); if (!b) return;
  b.innerHTML = R.on ? PAUSE : PLAY; b.setAttribute('aria-label', R.on ? 'إيقاف مؤقت' : R.paused ? 'أكمل الاستماع' : 'استمع للقصة'); b.classList.toggle('busy', R.on && R.wait);
  document.querySelectorAll('[data-a="s"],[data-a="p"]').forEach(x => { const on = R.loop === x.dataset.a; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
}
let drag = false;
function time() {
  const r = $('#plR'); if (!r) return;
  const s = R.sents[R.i]; if (!s) return;
  const file = R.eng === 'file' && Q;
  const tot = file ? Q.m.d * 1000 : R.total * R.cal / rate(), cur = file ? F.currentTime * 1000 : Math.min(tot, s.t * R.cal / rate() + Math.min(R.on || R.paused ? R.ms : 0, s.ms * R.cal / rate()));
  if (!drag) { r.value = tot ? cur / tot * 1000 : 0; $('#plT').textContent = clock(cur); }
  r.style.setProperty('--p', r.value / 10 + '%'); r.setAttribute('aria-valuetext', clock(cur) + ' / ' + clock(tot));
  $('#plD').textContent = (file ? '' : '≈') + clock(tot);
}
function seek(v) {
  if (R.eng === 'file' && Q) { const t = v / 1000 * Q.m.d; let i = 0; R.sents.forEach((s, n) => { if (s.words[0].t <= t) i = n; }); F.currentTime = t; enter(i); return; }
  const t = v / 1000 * R.total; let i = 0; R.sents.forEach((s, n) => { if (s.t <= t) i = n; });
  jump(i - R.i);
}
document.addEventListener('input', ev => { if (ev.target.id === 'plR') { drag = true; const r = ev.target; r.style.setProperty('--p', r.value / 10 + '%'); $('#plT').textContent = clock(r.value / 1000 * (R.eng === 'file' && Q ? Q.m.d * 1000 : R.total * R.cal / rate())); } });
document.addEventListener('change', ev => {
  if (ev.target.id === 'narrator') {
    S.narrator = ev.target.value;
    S.eng = S.narrator ? 'device' : 'auto';
    save(); redo(); panel(); $('#narrator')?.focus(); return;
  }
  if (ev.target.id === 'plR') { drag = false; seek(+ev.target.value); }
  if (ev.target.id === 'rate') {
    S.rates[R.lvl] = +ev.target.value; save();
    if (R.eng === 'claude' && (R.on || R.paused) && T.setRate) T.setRate(Math.max(.7, rate())).catch(() => {});
    else if (R.eng === 'file' && F) F.playbackRate = rate(); else redo();
    time();
  }
});

/* ---------- شريط الكلمة: لكل كلمة في القصة حتى لو لم تكن من كلمات الدرس ---------- */
const own = k => Object.prototype.hasOwnProperty.call(WORDS, k) ? WORDS[k] : null;
const find = w => own(w);
// كل حرف مع نغمته، بشرط أن يطابق النطق المكتوب في البطاقة
const pron = e => {
  const a = api.pyArr(e.w), c = [...e.w]; let l = a;
  if (c.length === 1) l = [e.ipa]; else if (!a || api.pyNorm(a.join('')) !== api.pyNorm(e.ipa)) return '';
  return `<div class="syl" dir="ltr">${c.map((x, i) => `<button type="button" data-say="${esc(x)}" class="tn${api.toneOf(l[i])}"><b>${esc(x)}</b><span>${esc(l[i])}</span></button>`).join('')}</div>`;
};
let bar = null;
function wordBar(el) {
  const w = el.textContent, e = find(w), s = R.sents[+el.dataset.s];
  if (!bar) { bar = document.createElement('div'); bar.className = 'wbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'نطق الكلمة'); document.body.append(bar); }
  bar.dataset.s = el.dataset.s; bar.dataset.w = w; bar.hidden = false;
  bar.innerHTML = `<div class="wb-h"><span class="en">${esc(w)}</span><span class="en small">${esc(e ? e.ipa : api.pyOf(w))}</span>${e ? `<span class="ar-m">${esc(e.ar)}</span>` : ''}<button type="button" data-b="x" aria-label="إغلاق">×</button></div>
    <div class="pl-o"><button type="button" class="btn" data-say="${esc(w)}">▶ استمع</button><button type="button" class="btn" data-say="${esc(w)}" data-slow="1">ببطء</button>
    <button type="button" class="btn" data-say="${esc(w)}" data-times="3">كرّرها 3 مرات</button><button type="button" class="btn" data-b="s">شغّل الجملة</button>
    ${e ? `<button type="button" class="btn" data-open="${esc(e.id)}">افتح البطاقة</button>` : '<button type="button" class="btn" data-b="add">أضفها لدفتري</button>'}</div>${e ? '' : '<p class="small">هذه الكلمة ليست من كلمات الموقع بعد. النطق مولّد آلياً.</p>'}`;
  speakNow(w);
  if (!s) bar.querySelector('[data-b="s"]').remove();
}
const hideBar = () => { if (bar) bar.hidden = true; };

/* النقرات: يعيد true إذا عالجها */
function click(t) {
  if (t.closest('#play')) { hideBar(); toggle(); return true; }
  const a = t.closest('[data-a]');
  if (a && a.closest('#player')) {
    const k = a.dataset.a;
    if (k === 'normal') {
      const select = $('#rate');
      select.value = '1';
      select.dispatchEvent(new Event('change', {bubbles: true}));
    } else if (k === 'prev') jump(-1); else if (k === 'next') jump(1);
    else if (k === 'v') { const b = $('#plV'); b.hidden = !b.hidden; a.setAttribute('aria-expanded', !b.hidden); if (!b.hidden) panel(); }
    else { R.loop = R.loop === k ? '' : k; ui(); if (R.on && R.eng === 'claude') start(R.i); else if (!R.on && R.loop) start(R.i); }
    return true;
  }
  const v = t.closest('[data-v]');
  if (v && v.closest('#plV')) { const [k, x] = v.dataset.v.split(':'); if (['acc','gen','eng'].includes(k)) S.narrator = '';
    S[k] = x; save(); if (k === 'eng' && x === 'claude') tWait = 0; redo(); panel(); const f = $(`#plV [data-v="${v.dataset.v}"]`); if (f) f.focus(); return true; }
  const b = t.closest('.wbar [data-b]');
  if (b) {
    const k = b.dataset.b, i = +bar.dataset.s, w = bar.dataset.w;
    hideBar();
    if (k === 's') start(i);
    if (k === 'add') api.openSheet(`<form class="fm" id="wbF"><h3 id="sheetTitle" style="margin:0;padding-inline-end:44px"><span>أضف إلى دفترك:</span> <span class="en">${esc(w)}</span></h3><label><span>معناها بالعربية</span><input name="ar" required maxlength="80" autocomplete="off"></label><div class="acts" style="margin:0"><button class="btn pri">أضفها</button></div></form>`), $('#wbF').dataset.w = w, $('#wbF').dataset.ex = (R.sents[i] || {text: ''}).text.trim().slice(0, 200), $('#wbF').ar.focus();
    return true;
  }
  return false;
}
document.addEventListener('submit', ev => {
  if (ev.target.id !== 'wbF') return; ev.preventDefault();
  const f = ev.target, e = api.addMine({w: f.dataset.w, ar: f.ar.value, p: 'word', ex: f.dataset.ex});
  if (!e) { toast('تعذّرت إضافة هذه الكلمة'); return; }
  api.setStatus(e.id, 'n'); api.closeSheet(); toast('أُضيفت إلى دفترك');
});
addEventListener('pagehide', () => { halt(); });
function leave() { stopRead(); quiet(); hideBar(); R.sents = []; R.lvl = ''; R.id = ''; R.i = 0; }
return {R, ready: () => Object.keys(FILES.voices).length > 0 || canT() || (!!SP && (!voices.length || !!pick(S.acc, S.gen).v)), say, speakNow, start, stopRead, pause, player, mount, click, wordBar, hideBar, leave, pron, pick, engine, RATES, BEST, norm, hash};
};
