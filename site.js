/* أدوات عامة للموقع: الحفظ مع التنبيه عند الفشل، والنسخة الاحتياطية، والإبلاغ عن الأخطاء.
   يُحمَّل قبل بقية الملفات. لا يرسل أي بيانات من تلقاء نفسه. */
(() => {
const VERSION = '2026-12-22', KEYS = ['hikaya.zh.v1', 'hikaya.zh.plus', 'hikaya.zh.marks'], mem = {};
const en = () => document.documentElement.lang === 'en', T = (a, e) => en() ? e : a;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);

/* ---------- الحفظ ---------- */
let state = '', hushed = '';
const MSG = {
  blocked: () => T('متصفحك يمنع الحفظ، فسيضيع تقدّمك عند إغلاق الصفحة. قد يكون السبب التصفّح الخفي أو منع بيانات المواقع.', 'Your browser is blocking storage, so your progress will be lost when you close this page. Private browsing or blocked site data may be the cause.'),
  full: () => T('لم يُحفظ آخر تغيير، لأن مساحة الحفظ في المتصفح ممتلئة. نزّل نسخة من تقدّمك، ثم احذف بعض الرسوم أو الملاحظات.', 'Your last change was not saved because browser storage is full. Download a copy of your progress, then delete some drawings or notes.'),
  damaged: () => T('تعذّرت قراءة جزء من تقدّمك المحفوظ. احتفظنا بنسخة منه في المتصفح. بلّغنا لنساعدك في استعادته.', 'Part of your saved progress could not be read. We kept a copy of it in this browser. Contact us and we will help you recover it.')
};
function warn(why) {
  state = why;
  if (hushed === why) return;
  const draw = () => {
    let b = document.getElementById('saveWarn');
    if (!b) { b = document.createElement('div'); b.id = 'saveWarn'; b.className = 'save-warn'; b.setAttribute('role', 'alert'); b.dataset.raw = ''; document.body.append(b); }
    b.innerHTML = `<p>${esc(MSG[why]())}</p><div class="acts"><button type="button" class="btn pri" data-hk="export">${T('نزّل نسخة من تقدّمي', 'Download my progress')}</button>${why === 'damaged' ? `<button type="button" class="btn" data-report>${T('بلّغنا', 'Contact us')}</button>` : ''}<button type="button" class="btn" data-hk="hush">${T('إغلاق التنبيه', 'Dismiss')}</button></div>`;
  };
  if (document.body) draw(); else document.addEventListener('DOMContentLoaded', draw);
}
function clear() { state = hushed = ''; const b = document.getElementById('saveWarn'); if (b) b.remove(); }
const works = () => { try { localStorage.setItem('hikaya.zh.test', '1'); localStorage.removeItem('hikaya.zh.test'); return true; } catch (e) { return false; } };
function read(key) {
  let raw = null, v = {};
  try { raw = localStorage.getItem(key); } catch (e) { warn('blocked'); }
  if (raw) {
    try { v = JSON.parse(raw); if (!isObj(v)) throw 0; }
    catch (e) { v = {}; try { localStorage.setItem(key + '.damaged', raw); } catch (x) {} warn('damaged'); }
  }
  return mem[key] = v;
}
function write(key, v) {
  mem[key] = v;
  try { localStorage.setItem(key, JSON.stringify(v)); if (state === 'full' || state === 'blocked') clear(); return true; }
  catch (e) { warn(works() ? 'full' : 'blocked'); return false; }
}
if (!works()) { let any = false; try { any = localStorage.length > 0; } catch (e) {} warn(any ? 'full' : 'blocked'); }

/* ---------- نسخة احتياطية ---------- */
function exportAll() {
  const data = {}; KEYS.forEach(k => { data[k] = mem[k] || {}; });
  const u = URL.createObjectURL(new Blob([JSON.stringify({app: 'hakaya-chinese', v: 1, at: new Date().toISOString(), data})], {type: 'application/json'}));
  const a = document.createElement('a'); a.href = u; a.download = `hakaya-chinese-${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 3e4);
}
async function importAll(file, out) {
  const say = (t, c) => { out.className = 'fb ' + c; out.textContent = t; };
  let x; try { if (file.size > 2e7) throw 0; x = JSON.parse(await file.text()); if (x.app !== 'hakaya-chinese' || !isObj(x.data) || !KEYS.some(k => isObj(x.data[k]))) throw 0; }
  catch (e) { return say(T('هذا الملف ليس نسخة من تقدّمك في حكايا الصينية.', 'This file is not a copy of your Hakaya Chinese progress.'), 'no'); }
  if (!confirm(T('ستحلّ النسخة محلّ تقدّمك الحالي في هذا المتصفح. هل تتابع؟', 'This copy will replace your current progress in this browser. Continue?'))) return;
  const old = {}; KEYS.forEach(k => { try { old[k] = localStorage.getItem(k); } catch (e) {} });
  try { KEYS.forEach(k => { if (isObj(x.data[k])) localStorage.setItem(k, JSON.stringify(x.data[k])); }); }
  catch (e) { KEYS.forEach(k => { try { if (old[k] === null) localStorage.removeItem(k); else if (old[k] !== undefined) localStorage.setItem(k, old[k]); } catch (z) {} }); return say(T('لم تُستعد النسخة، لأن المتصفح رفض حفظها. تقدّمك الحالي كما هو.', 'The copy was not restored because the browser refused to save it. Your current progress is unchanged.'), 'no'); }
  location.reload();
}
const backupUI = () => `<h2 style="margin-top:34px">${T('نسخة من تقدّمك', 'A copy of your progress')}</h2><p>${T('تقدّمك محفوظ في هذا المتصفح وحده، ويضيع إذا مُسحت بياناته. نزّل نسخة من وقت لآخر، واستعدها هنا أو على جهاز آخر.', 'Your progress is kept only in this browser and is lost if its data is cleared. Download a copy now and then, and restore it here or on another device.')}</p>
  <div class="acts"><button type="button" class="btn dark" data-hk="export">${T('نزّل نسخة', 'Download a copy')}</button><button type="button" class="btn" data-hk="pick">${T('استعد نسخة', 'Restore a copy')}</button><input type="file" id="hkFile" accept="application/json,.json" hidden></div><p class="fb" id="hkMsg" role="status"></p>`;

/* ---------- الإبلاغ عن خطأ ---------- */
const KINDS = [['النطق أو الصوت', 'Pronunciation or audio'], ['الترجمة أو المعنى', 'Translation or meaning'], ['خطأ في النص الصيني', 'Mistake in the Chinese text'], ['عطل في الموقع', 'Something is broken'], ['اقتراح', 'Suggestion']];
let about = '';
function reportText(f) {
  const s = (window.STORIES || []).find(x => location.hash === '#story-' + x.id);
  return [`${T('بلاغ من موقع حكايا الصينية', 'Hakaya Chinese report')}: ${KINDS[+f.kind.value][en() ? 1 : 0]}`, f.t.value.trim().slice(0, 900), '—', s ? `${T('القصة', 'Story')}: ${s.title} (${s.id})` : `${T('الصفحة', 'Page')}: ${location.hash || '#home'}`, about ? `${T('الكلمة', 'Word')}: ${about}` : '', `${T('الجهاز', 'Device')}: ${navigator.userAgent.slice(0, 180)} · ${innerWidth}×${innerHeight}`, `${T('النسخة', 'Version')}: ${VERSION}`].filter(Boolean).join('\n');
}
function report(word) {
  about = word || '';
  const b = document.getElementById('sheetBody'); b.dataset.id = '';
  b.innerHTML = `<div data-raw><h2 id="sheetTitle" style="padding-inline-start:40px">${T('أبلغ عن خطأ', 'Report a problem')}</h2>${about ? `<p>${T('الكلمة', 'Word')}: <b class="en">${esc(about)}</b></p>` : ''}
    <form class="fm" id="repF"><label>${T('ما نوع الخطأ؟', 'What kind of problem?')}<select name="kind">${KINDS.map((k, i) => `<option value="${i}">${k[en() ? 1 : 0]}</option>`).join('')}</select></label>
    <label>${T('ماذا حدث؟', 'What happened?')}<textarea name="t" rows="4" maxlength="900" dir="auto" required></textarea></label>
    <p class="small">${T('نضيف إلى رسالتك اسم الصفحة ونوع المتصفح وحجم الشاشة فقط. لا يُرسل شيء قبل أن ترسله أنت في تيليجرام.', 'We add only the page name, browser type and screen size. Nothing is sent until you send it in Telegram.')}</p>
    <div class="acts"><button class="btn pri">${T('افتح تيليجرام للإرسال', 'Open Telegram to send')}</button><button type="button" class="btn" data-hk="copyrep">${T('انسخ البلاغ', 'Copy the report')}</button></div><p class="fb" id="repMsg" role="status"></p></form></div>`;
  document.getElementById('sheet').hidden = false; document.querySelector('#repF select').focus();
}
document.addEventListener('submit', ev => {
  if (ev.target.id !== 'repF') return; ev.preventDefault();
  open('https://t.me/ABDUL_ALI9?text=' + encodeURIComponent(reportText(ev.target)), '_blank', 'noopener');
  const m = document.getElementById('repMsg'); m.className = 'fb ok'; m.textContent = T('إن لم يفتح تيليجرام، فانسخ البلاغ وأرسله إلى ABDUL_ALI9@', 'If Telegram did not open, copy the report and send it to @ABDUL_ALI9');
});
document.addEventListener('click', async ev => {
  const r = ev.target.closest('[data-report]'); if (r) { ev.preventDefault(); const m = document.getElementById('more'); if (m) m.open = false; return report(r.dataset.report); }
  const b = ev.target.closest('[data-hk]'); if (!b) return;
  const k = b.dataset.hk;
  if (k === 'export') exportAll();
  if (k === 'hush') { hushed = state; b.closest('.save-warn').remove(); }
  if (k === 'pick') document.getElementById('hkFile').click();
  if (k === 'copyrep') {
    const f = document.getElementById('repF'), m = document.getElementById('repMsg'); if (!f.reportValidity()) return;
    try { await navigator.clipboard.writeText(reportText(f)); m.className = 'fb ok'; m.textContent = T('نُسخ البلاغ', 'Report copied'); }
    catch (e) { m.className = 'fb no'; m.textContent = T('تعذّر النسخ. استعمل زر تيليجرام.', 'Copying failed. Use the Telegram button.'); }
  }
});
document.addEventListener('change', ev => { if (ev.target.id === 'hkFile' && ev.target.files[0]) { importAll(ev.target.files[0], document.getElementById('hkMsg')); ev.target.value = ''; } });

// الأقسام التي تحتاج إلى الموقع داخل Claude: قصص الطلاب والتعليقات وتحليل الكتابة. تُخفى في الموقع العام
const claude = !!(window.claude && window.claude.use);
window.HK = {claude, read, write, backupUI, off: claude ? [] : ['community', 'cs', 'talent', 'admin', 'writing', 'smart']};
if (!claude) document.querySelectorAll('[data-hc]').forEach(e => e.remove());
})();
