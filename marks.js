/* التلوين والكتابة على القصة: قلم تظليل، قلم حرّ، ملاحظات، ممحاة، تراجع.
   يُحفظ في المتصفح: hikaya.marks = {<القصة>: {h:{رقم الكلمة: لون}, n:{رقم الكلمة: نص}, d:[{k,c,p}]}}
   كل خط مرسوم مربوط بأقرب كلمة، وإحداثياته بنسبة ارتفاعها، فيبقى عندها إذا تغيّر حجم النص. */
window.hkMarks = api => {
const {$, esc, toast, openSheet, closeSheet, stopRead} = api;
const KEY = 'hikaya.zh.marks';
let DB = {}; try { DB = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
const HL = [['y', 'أصفر', '#ffe25e'], ['g', 'أخضر', '#a6ecb4'], ['b', 'أزرق', '#a5dcff'], ['p', 'وردي', '#ffbfdd'], ['o', 'برتقالي', '#ffc98a']];
const PEN = [['#e0402a', 'أحمر'], ['#1f7fe0', 'أزرق'], ['#17945a', 'أخضر'], ['#8a4fd0', 'بنفسجي']];
const ic = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TOOLS = [
  ['', 'قراءة', '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>', 'اقرأ والمس الكلمات كالمعتاد.'],
  ['hl', 'تلوين', '<path d="M9 14l-3 5h6l1-2M9 14l8-10 4 3-8 10zM3 22h18"/>', 'المس كلمة، أو اسحب على عدة كلمات لتلوينها.'],
  ['pen', 'قلم', '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>', 'اكتب أو ارسم بإصبعك أو بالفأرة. لتحريك الصفحة اختر «قراءة».'],
  ['note', 'ملاحظة', '<path d="M4 4h16v12H11l-5 4v-4H4zM8 8h8M8 12h5"/>', 'المس الكلمة التي تريد الكتابة عندها.'],
  ['er', 'ممحاة', '<path d="M8 20l-5-5L14 4l7 7-9 9zM9 9l7 7M8 20h13"/>', 'المس تلويناً أو خطاً لمسحه.']
];
let key = '', W = [], G = [], box = null, svg = null, mode = '', hc = 'y', pc = PEN[0][0], undo = [], live = null, ro = null;
const cur = () => DB[key] || (DB[key] = {h: {}, n: {}, d: []});
const snap = () => { undo.push(JSON.stringify(cur())); if (undo.length > 40) undo.shift(); };
function store() {
  const c = DB[key];
  if (c && !Object.keys(c.h).length && !Object.keys(c.n).length && !c.d.length) delete DB[key];
  try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast('مساحة المتصفح ممتلئة، لم يُحفظ آخر تغيير'); }
}

/* ---------- الرسم ---------- */
function paintWords() {
  const c = cur();
  W.forEach((w, i) => { if (c.h[i]) { w.dataset.m = c.h[i]; } else delete w.dataset.m; });
  // المسافات وعلامات الترقيم بين كلمتين بلون واحد تُلوَّن معهما
  G.forEach(g => { const i = g.i, p = g.el.closest('p'); if (c.h[i] && c.h[i] === c.h[i + 1] && W[i].closest('p') === p && W[i + 1].closest('p') === p) g.el.dataset.m = c.h[i]; else delete g.el.dataset.m; });
}
function paintNotes() {
  box.querySelectorAll('.nt').forEach(x => x.remove());
  const c = cur(), ids = Object.keys(c.n).map(Number).filter(i => W[i]).sort((a, b) => a - b);
  ids.forEach((i, n) => W[i].insertAdjacentHTML('afterend', `<button type="button" class="nt" data-nt="${i}" aria-label="ملاحظة">${n + 1}</button>`));
  const l = $('#myNotes');
  l.innerHTML = ids.length ? `<h3>ملاحظاتي</h3>${ids.map((i, n) => `<button type="button" class="mynote" data-nt="${i}"><span class="nt">${n + 1}</span><span data-raw><b class="en">${esc(W[i].textContent)}</b> <span dir="auto">${esc(c.n[i])}</span></span></button>`).join('')}` : '';
}
const path = pts => pts.length === 1 ? `M${pts[0]}l.1 .1` : 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
function frame() { const r = box.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); return r; }
const abs = (s, r) => { const w = W[s.k]; if (!w) return []; const a = w.getBoundingClientRect(), o = []; for (let i = 0; i < s.p.length; i += 2) o.push([a.left - r.left + s.p[i] * a.height, a.top - r.top + s.p[i + 1] * a.height]); return o; };
function paintInk() {
  if (!box || !box.isConnected) return;
  const r = frame(); if (!r.width) return;
  const u = W[0] ? W[0].getBoundingClientRect().height : 24;
  svg.innerHTML = cur().d.map(s => { const p = abs(s, r); return p.length ? `<path d="${path(p)}" stroke="${PEN.some(x => x[0] === s.c) ? s.c : PEN[0][0]}" stroke-width="${(u * .09).toFixed(1)}"/>` : ''; }).join('');
}
const paint = () => { paintWords(); paintNotes(); paintInk(); };

/* ---------- الإيماءات ---------- */
const at = ev => { const e = document.elementFromPoint(ev.clientX, ev.clientY), w = e && e.closest('#story .w'); return w ? W.indexOf(w) : -1; };
function nearest(x, y) { let b = 0, bd = 1e9; W.forEach((w, i) => { const a = w.getBoundingClientRect(), dx = Math.max(a.left - x, 0, x - a.right), dy = Math.max(a.top - y, 0, y - a.bottom), d = dx * dx + dy * dy * 4; if (d < bd) { bd = d; b = i; } }); return b; }
function down(ev) {
  if (!mode || ev.button || live || ev.target.closest('.nt')) return;
  if (mode === 'note') return;
  ev.preventDefault();
  if (mode === 'pen') {
    const r = frame(); live = {id: ev.pointerId, pts: [[ev.clientX, ev.clientY]], r};
    live.el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    live.el.setAttribute('stroke', pc); live.el.setAttribute('stroke-width', (W[0].getBoundingClientRect().height * .09).toFixed(1)); svg.append(live.el);
  } else {
    const i = at(ev); live = {id: ev.pointerId, a: i, before: JSON.stringify(cur())};
    if (mode === 'er') rub(ev); else if (i >= 0) range(i);
  }
  try { box.setPointerCapture(ev.pointerId); } catch (e) {}
}
function range(i) {
  const c = cur(); c.h = JSON.parse(live.before).h;
  // لمس كلمة ملوّنة باللون نفسه يزيل تلوينها
  if (i === live.a && c.h[i] === hc) delete c.h[i];
  else for (let k = Math.min(live.a, i); k <= Math.max(live.a, i); k++) c.h[k] = hc;
  paintWords();
}
function rub(ev) {
  const i = at(ev), c = cur(); let ch = false;
  if (i >= 0 && c.h[i]) { delete c.h[i]; ch = true; }
  const r = box.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  const keep = c.d.filter(s => { const p = abs(s, r); return !p.some((a, k) => { const b = p[k + 1] || a, vx = b[0] - a[0], vy = b[1] - a[1], L = vx * vx + vy * vy, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / L)) : 0; return Math.hypot(x - a[0] - t * vx, y - a[1] - t * vy) < 12; }); });
  if (keep.length !== c.d.length) { c.d = keep; paintInk(); }
  if (ch) paintWords();
}
function move(ev) {
  if (!live || ev.pointerId !== live.id) return;
  if (mode === 'pen') {
    (ev.getCoalescedEvents && ev.getCoalescedEvents().length ? ev.getCoalescedEvents() : [ev]).forEach(e => { const l = live.pts[live.pts.length - 1]; if (Math.hypot(e.clientX - l[0], e.clientY - l[1]) > 1.8) live.pts.push([e.clientX, e.clientY]); });
    live.el.setAttribute('d', path(live.pts.map(p => [p[0] - live.r.left, p[1] - live.r.top])));
  } else if (mode === 'er') rub(ev);
  else { const i = at(ev); if (i >= 0) { if (live.a < 0) live.a = i; range(i); } }
}
function up(ev) {
  if (!live || ev.pointerId !== live.id) return;
  const l = live; live = null;
  if (l.pts) {
    if (ev.type === 'pointercancel') { paintInk(); return; }
    snap();
    const k = nearest(...l.pts[0]), a = W[k].getBoundingClientRect(), n = v => Math.round(v * 100) / 100;
    cur().d.push({k, c: pc, p: l.pts.flatMap(p => [n((p[0] - a.left) / a.height), n((p[1] - a.top) / a.height)])});
    paintInk(); store(); return;
  }
  if (ev.type === 'pointercancel') { DB[key] = JSON.parse(l.before); paintWords(); paintInk(); return; }
  if (JSON.stringify(cur()) !== l.before) { undo.push(l.before); store(); }
}

/* ---------- الملاحظات ---------- */
function note(i) {
  if (!W[i]) return;
  const t = cur().n[i] || '';
  openSheet(`<form class="fm" id="noteF" data-i="${i}"><h3 id="sheetTitle" style="margin:0;padding-right:44px"><span>ملاحظتك عند</span> <span class="en">“${esc(W[i].textContent)}”</span></h3>
    <textarea name="t" rows="4" maxlength="600" dir="auto" aria-label="اكتب ملاحظتك هنا" placeholder="اكتب ملاحظتك هنا">${esc(t)}</textarea>
    <div class="acts" style="margin:0"><button class="btn pri">احفظ</button>${t ? '<button type="button" class="btn" data-ntdel>احذف</button>' : ''}</div></form>`);
  $('#noteF').t.focus();
}
function setNote(i, t) { snap(); if (t) cur().n[i] = t; else delete cur().n[i]; store(); paintNotes(); paintInk(); closeSheet(); }

/* ---------- شريط الأدوات ---------- */
const bar = document.createElement('div');
bar.className = 'mbar'; bar.hidden = true; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'أدوات الكتابة على القصة');
document.body.append(bar);
function drawBar() {
  const t = TOOLS.find(x => x[0] === mode);
  const extra = mode === 'hl' ? HL.map(([k, n, c]) => `<button type="button" class="dot${k === hc ? ' on' : ''}" data-hc="${k}" style="background:${c}" aria-label="${n}" aria-pressed="${k === hc}"></button>`).join('')
    : mode === 'pen' ? PEN.map(([c, n]) => `<button type="button" class="dot${c === pc ? ' on' : ''}" data-pc="${c}" style="background:${c}" aria-label="${n}" aria-pressed="${c === pc}"></button>`).join('')
    : mode === 'er' ? '<button type="button" class="btn" data-clr="h">امسح كل التلوين</button><button type="button" class="btn" data-clr="d">امسح كل الرسم</button>' : '';
  bar.innerHTML = `<p class="small">${t[3]}</p>${extra ? `<div class="mrow">${extra}</div>` : ''}<div class="mtools">${TOOLS.map(([k, n, d]) => `<button type="button" data-tool="${k}" class="${k === mode ? 'on' : ''}" aria-pressed="${k === mode}">${ic(d)}<span>${n}</span></button>`).join('')}
    <button type="button" data-undo>${ic('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>')}<span>تراجع</span></button><button type="button" data-mclose aria-label="أغلق الأدوات">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}<span>إغلاق</span></button></div>`;
}
function setMode(m) { mode = m; if (box) box.dataset.mode = m; if (m) stopRead(); drawBar(); }
function show(on) { bar.hidden = !on; document.body.classList.toggle('marking', on); setMode(on ? 'hl' : ''); const b = $('#markBtn'); if (b) b.setAttribute('aria-expanded', on); }
bar.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.tool !== undefined) setMode(b.dataset.tool);
  else if (b.dataset.hc) { hc = b.dataset.hc; drawBar(); }
  else if (b.dataset.pc) { pc = b.dataset.pc; drawBar(); }
  else if ('mclose' in b.dataset) show(false);
  else if ('undo' in b.dataset) { const s = undo.pop(); if (!s) { toast('لا شيء للتراجع عنه'); return; } DB[key] = JSON.parse(s); paint(); store(); }
  else if (b.dataset.clr) { const c = cur(); if (b.dataset.clr === 'h' ? !Object.keys(c.h).length : !c.d.length) return; snap(); if (b.dataset.clr === 'h') c.h = {}; else c.d = []; paint(); store(); }
});
// يسبق أحداث الموقع: أثناء التلوين لا تُفتح بطاقة الكلمة ولا تُنطق
document.addEventListener('click', ev => {
  const n = ev.target.closest('[data-nt]');
  if (n) { ev.stopPropagation(); note(+n.dataset.nt); return; }
  if (ev.target.closest('#markBtn')) { show(bar.hidden); return; }
  if (ev.target.closest('[data-ntdel]')) { ev.stopPropagation(); setNote(+$('#noteF').dataset.i, ''); toast('حُذفت الملاحظة'); return; }
  if (!mode || !ev.target.closest('#story')) return;
  ev.stopPropagation();
  if (mode === 'note') { const i = at(ev); if (i >= 0) note(i); }
}, true);
document.addEventListener('submit', ev => { if (ev.target.id !== 'noteF') return; ev.preventDefault(); const t = ev.target.t.value.trim(); setNote(+ev.target.dataset.i, t); toast(t ? 'حُفظت الملاحظة' : 'حُذفت الملاحظة'); });

if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => setTimeout(() => { if (!live) paintInk(); }, 30));
window.addEventListener('hk:look', () => { if (!live) paintInk(); });
function off() { if (key) { const c = DB[key]; if (c && !Object.keys(c.h).length && !Object.keys(c.n).length && !c.d.length) delete DB[key]; } if (!bar.hidden) show(false); mode = ''; live = null; box = null; if (ro) ro.disconnect(); }
function attach(k) {
  const open = !bar.hidden && key === k, m = mode;
  if (!open) off();
  key = k; undo = open ? undo : []; box = $('#story'); if (!box) return;
  W = [...box.querySelectorAll('.w')]; if (!W.length) { box = null; return; }
  G = []; let wi = -1; const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), ns = []; while (tw.nextNode()) ns.push(tw.currentNode);
  ns.forEach(n => { const p = n.parentElement; if (p.classList.contains('w')) { wi++; return; } if (p === box) return; let el = p; if (!p.classList.contains('gp')) { el = document.createElement('span'); el.className = 'gp'; n.replaceWith(el); el.append(n); } G.push({el, i: wi}); });
  svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'ink'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true'); box.append(svg);
  if (!$('#myNotes')) box.insertAdjacentHTML('afterend', '<div id="myNotes"></div>');
  const p = $('#player .pl-o'); if (p && !$('#markBtn')) p.insertAdjacentHTML('beforeend', '<button type="button" class="btn" id="markBtn" aria-expanded="false">لوّن واكتب</button>');
  box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  if (ro) ro.disconnect(); ro = new ResizeObserver(() => { if (!live) paintInk(); }); ro.observe(box);
  
  box.dataset.mode = open ? m : ''; paint();
}
return {attach, off};
};
