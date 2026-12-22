/* قصص الطلاب، التعليقات، لوحة المشرف، المواهب، المقالات، الفيديوهات، الدعم.
   يستدعيه app.js قبل أول عرض للصفحة.
   البيانات المشتركة:
     inbox/<uid>    {items:{sid:{title,ar,lvl,text,words,pen,at,status,note}}}  يراها صاحبها والمشرف فقط
     stories/<sid>  قصة منشورة: يكتبها المشرف وحده
     comments/<uid> {items:{cid:{s,t,at}}}  يقرؤها الجميع، ويكتب كل شخص تعليقاته، والمشرف يحذف
     videos/<vid>   فيديو أضافه المشرف */
window.hkExtras = api => {
const {V, views, esc, bidi, $, LEVELS, STORIES, R, S, CONFIG, lvTag, parseStory, toast, storyCard, addMine, WORDS, setStatus, st, isEn, mark} = api;
const art = a => isEn() && window.ARTICLES_EN && window.ARTICLES_EN[a.id] ? Object.assign({}, a, window.ARTICLES_EN[a.id]) : a;
const vNote = v => { if (!isEn()) return v.d; const k = Object.keys(window.VIDEO_EN || {}).find(k => v.u.includes(k)); return k ? window.VIDEO_EN[k] : ''; };

/* ---------- الاتصال ---------- */
const D = {state: 'wait', me: null, admin: false, write: false, stories: null, comments: null, inbox: null, videos: [], names: {}};
let db = null, user = null;
const toMap = snap => { const o = {}; snap.docs.forEach(d => { o[d.id] = d.data() || {}; }); return o; };
async function connect() {
  const c = window.claude;
  if (!c || !c.use) { D.state = 'off'; paint(); return; }
  try { [user, db] = await Promise.all([c.use('user'), c.use('db')]); } catch (e) { db = null; }
  if (!db) { D.state = 'off'; paint(); return; }
  const me = user ? await user.me() : {id: null, canEdit: false};
  const w = user ? await user.can('data.write') : null;
  D.me = me.id; D.admin = !!(me.canEdit && me.id); D.write = !!me.id && w !== false; D.state = 'on';
  const slow = setTimeout(() => { if (!D.stories || !D.comments) { D.state = 'slow'; paint(); } }, 10000);
  const fail = k => () => { clearTimeout(slow); D[k] = D[k] || {}; D.state = 'slow'; paint(); };
  const got = (k, v) => { D[k] = v; if (D.stories && D.comments) { clearTimeout(slow); if (D.state === 'slow') D.state = 'on'; } paint(); };
  db.collection('stories').onSnapshot(s => got('stories', toMap(s)), fail('stories'));
  db.collection('comments').onSnapshot(s => got('comments', toMap(s)), fail('comments'));
  db.collection('videos').onSnapshot(s => got('videos', s.docs.map(d => Object.assign({id: d.id}, d.data()))), () => {});
  if (D.admin) db.collection('inbox').onSnapshot(s => got('inbox', toMap(s)), () => {});
  else if (D.write) db.doc('inbox/' + D.me).onSnapshot(s => got('inbox', s.exists ? {[D.me]: s.data()} : {}), () => {});
  paint();
}
// يقرأ المستند ثم يعدّل نسخة منه ويحفظها كاملة
async function edit(path, fn) {
  const ref = db.doc(path), s = await ref.get();
  if (!s.exists && s.metadata && s.metadata.fromCache) throw {code: 'unavailable'};
  const d = s.exists ? JSON.parse(JSON.stringify(s.data())) : {items: {}};
  d.items = d.items || {}; fn(d.items);
  await ref.set(d);
}
const why = e => e && e.code === 'invalid_argument' ? 'حسابك لا يملك صلاحية الكتابة هنا' : e && e.code === 'quota_exceeded' ? 'امتلأت مساحة الحفظ، أخبر المشرف' : 'تعذّر الحفظ، حاول مرة أخرى';
async function run(btn, job, okMsg) {
  if (btn) btn.disabled = true;
  try { await job(); if (okMsg) toast(okMsg); return true; }
  catch (e) { toast(why(e)); return false; }
  finally { if (btn) btn.disabled = false; }
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const when = at => { const d = new Date(+at); return isNaN(d) ? '' : d.toLocaleDateString(isEn() ? 'en-GB' : 'ar', {day: 'numeric', month: 'long', year: 'numeric'}); };
const str = (v, n) => String(v ?? '').slice(0, n);
const stateMsg = what => D.state === 'wait' ? `جارٍ تحميل ${what}…` : D.state === 'off' ? `${what}: متاحة عند فتح الموقع من رابطه على claude.ai بعد تسجيل الدخول.` : D.state === 'slow' ? `تعذّر الوصول إلى ${what} الآن. سنحاول تلقائياً.` : '';

/* ---------- الرسم المتجدّد ---------- */
let painters = [];
const live = (id, fn) => { painters = painters.filter(p => p[0] !== id); painters.push([id, fn]); };
function paint() {
  $('#adminNav').hidden = !D.admin;
  if (D.admin) { const n = waiting().length; $('#adminCount').textContent = $('#moreCount').textContent = n || ''; }
  painters = painters.filter(([id, fn]) => { const el = document.getElementById(id); if (!el) return false; fn(el); return true; });
}
const show = () => paint();
const waiting = () => Object.entries(D.inbox || {}).flatMap(([uid, d]) => Object.entries(d.items || {}).filter(([, x]) => x.status === 'wait').map(([sid, x]) => ({uid, sid, x}))).sort((a, b) => a.x.at - b.x.at);
const published = () => Object.entries(D.stories || {}).map(([id, x]) => Object.assign({}, x, {id})).sort((a, b) => b.at - a.at);
const penOf = x => str(x.pen, 40) || 'كاتب من طلابنا';
const okLvl = l => LEVELS.some(x => x.k === l) ? l : 'HSK1';
const csCard = x => `<a class="sc" href="#cs-${esc(x.id)}"><div class="book" style="background:${LEVELS.find(l => l.k === okLvl(x.lvl)).c}"><span class="en">${esc(str(x.title, 80))}</span></div><div class="b">${lvTag(okLvl(x.lvl))} ${x.star ? '<span class="lt" style="background:var(--sun);color:#1d1400;font-family:inherit">موهبة مميّزة</span>' : ''}<p style="margin-top:6px"><b>${esc(str(x.ar, 80))}</b></p><p>بقلم: ${esc(penOf(x))}</p></div></a>`;

/* ---------- قصص الطلاب ---------- */
const DK = 'hikaya.zh.draft';
const readDraft = () => { try { return JSON.parse(localStorage.getItem(DK) || '{}') || {}; } catch (e) { return {}; } };
const parseWords = t => String(t || '').split('\n').map(l => l.match(/^\s*([㐀-鿿]{1,12})\s*[=:：]\s*(.{1,60}?)\s*$/)).filter(Boolean).slice(0, 48).map(m => ({w: m[1], ar: m[2]}));
views.community = () => {
  const d = readDraft();
  V.innerHTML = `<section class="band"><div class="wrap">
    <h1>قصص الطلاب</h1>
    <p>قصص كتبها زوّار الموقع بأنفسهم. اكتب قصتك بالكلمات التي تعلّمتها، ويقرؤها المشرف قبل أن يراها أحد.</p>
    <p class="acts"><a class="btn pri" href="#write" data-go="write">اكتب قصتك</a><a class="btn" href="#talent">ركن المواهب</a></p>
    <div id="csList" style="margin-top:22px"></div>
  </div></section>
  <section class="band" style="background:var(--card)" id="write"><div class="read">
    <h2>اكتب قصتك</h2>
    <ol class="steps"><li>تكتب القصة وترسلها.</li><li>يقرؤها المشرف: يوافق، أو يعيدها مع ملاحظة.</li><li>بعد الموافقة تظهر للجميع باسمك المستعار. ويحقّ للمشرف إزالتها لاحقاً.</li></ol>
    <form id="storyF" class="fm">
      <label>عنوان القصة بالصينية<input name="title" class="en" maxlength="80" required value="${esc(d.title)}" placeholder="会说话的雨伞"></label>
      <label>العنوان بالعربية<input name="ar" maxlength="80" required value="${esc(d.ar)}"></label>
      <div class="two"><label>المستوى<select name="lvl">${LEVELS.map(l => `<option ${l.k === (d.lvl || 'HSK2') ? 'selected' : ''}>${l.k}</option>`).join('')}</select></label>
      <label>اسمك المستعار (اختياري)<input name="pen" maxlength="40" value="${esc(d.pen)}"></label></div>
      <label>نص القصة بالصينية<textarea name="text" class="en" rows="10" maxlength="6000" required placeholder="从前，有一个没有窗户的城市……">${esc(d.text)}</textarea></label>
      <span class="small" id="wc"></span>
      <label>كلمات القصة ومعانيها (اختياري)، كلمة في كل سطر<textarea name="words" rows="4" dir="ltr" placeholder="回声 = صدى">${esc(d.words)}</textarea></label>
      <label class="ck"><input type="checkbox" name="own" required> القصة من كتابتي، ولا تحوي معلومات شخصية عني أو عن غيري.</label>
      <button class="btn pri">أرسلها إلى المشرف</button>
      <p class="fb" id="storyMsg" role="status"></p>
    </form>
    <div id="sendBox"></div>
    <div id="mySubs"></div>
  </div></section>`;
  const f = $('#storyF');
  const count = () => { const n = (f.text.value.match(/[㐀-鿿]/g) || []).length; $('#wc').textContent = `${n} حرف صيني. المطلوب من 40 حرفاً إلى 6000 حرف. تُحفظ المسودة في متصفحك.`; return n; };
  count();
  f.oninput = () => { count(); const o = {}; ['title', 'ar', 'lvl', 'pen', 'text', 'words'].forEach(k => o[k] = f[k].value); try { localStorage.setItem(DK, JSON.stringify(o)); } catch (e) {} };
  f.onsubmit = async ev => {
    ev.preventDefault();
    const msg = $('#storyMsg'), bad = t => { msg.className = 'fb no'; msg.textContent = t; };
    const text = f.text.value.trim(), latin = (text.match(/[㐀-鿿]/g) || []).length, arab = (text.match(/[؀-ۿ]/g) || []).length;
    if (arab > latin) return bad('نص القصة يجب أن يكون بالصينية.');
    if (count() < 40) return bad('القصة قصيرة جداً. اكتب 40 حرفاً صينياً على الأقل.');
    const x = {title: f.title.value.trim(), ar: f.ar.value.trim(), lvl: f.lvl.value, pen: f.pen.value.trim(), text, words: parseWords(f.words.value), at: Date.now(), status: 'wait', note: ''};
    if (!D.write) { sendBox(x); return bad('حسابك لا يستطيع الإرسال من هنا مباشرة. انسخ القصة من الصندوق أدناه وأرسلها إلى المشرف.'); }
    const mine = Object.values(((D.inbox || {})[D.me] || {}).items || {});
    if (mine.filter(i => i.status === 'wait').length >= 5) return bad('لديك خمس قصص تنتظر المراجعة. انتظر الرد عليها أولاً.');
    const ok = await run(f.querySelector('button'), () => edit('inbox/' + D.me, it => { it[newId()] = x; }));
    if (!ok) return bad('لم تُرسل القصة. مسودتك محفوظة، حاول مرة أخرى.');
    try { localStorage.removeItem(DK); } catch (e) {}
    f.reset(); ['title', 'ar', 'pen', 'text', 'words'].forEach(k => f[k].value = ''); count();
    msg.className = 'fb ok'; msg.textContent = 'وصلت قصتك إلى المشرف. ستجد حالتها أدناه.';
  };
  live('csList', el => {
    const l = published();
    el.innerHTML = l.length ? `<div class="shelf">${l.map(csCard).join('')}</div>` : `<div class="empty"><h3>${D.stories ? 'كن أول كاتب هنا' : 'قصص الطلاب'}</h3><p>${D.stories ? 'لم تُنشر أي قصة بعد.' : esc(stateMsg('قصص الطلاب'))}</p></div>`;
  });
  live('mySubs', el => {
    const it = Object.entries(((D.inbox || {})[D.me] || {}).items || {}).sort((a, b) => b[1].at - a[1].at);
    el.innerHTML = it.length ? `<h3 style="margin-top:26px">قصصي المرسلة</h3><div class="nb-list">${it.map(([id, x]) => `<div class="nr" style="background:var(--bg)"><div><span class="en">${esc(x.title)}</span><br><small>${when(x.at)}${x.note ? ' · ملاحظة المشرف: ' + esc(x.note) : ''}</small></div><span class="st ${x.status === 'ok' ? 'k' : x.status === 'no' ? 'no' : 'n'}">${x.status === 'ok' ? 'منشورة' : x.status === 'no' ? 'أعيدت إليك' : 'تنتظر المراجعة'}</span>${x.status === 'ok' ? '<span></span>' : `<button class="btn" data-x="unsend" data-id="${esc(id)}">احذف</button>`}</div>`).join('')}</div>` : '';
  });
  show();
};
function sendBox(x) {
  $('#sendBox').innerHTML = `<div class="card"><h3>نسخة للإرسال</h3><p>انسخها وأرسلها إلى المشرف، وهو يلصقها في لوحته.</p><textarea id="pack" rows="5" dir="ltr" readonly></textarea><p class="acts"><button class="btn dark" data-x="copy">انسخ</button></p></div>`;
  $('#pack').value = JSON.stringify(x);
}

let csDrawn = '';
views.cs = id => {
  csDrawn = '';
  V.innerHTML = `<div id="csPage"><p class="loading">جارٍ تحميل القصة…</p></div>`;
  live('csPage', el => {
    const x = (D.stories || {})[id];
    if (!x) { csDrawn = ''; if (D.stories || D.state !== 'wait') { R.sents = []; el.innerHTML = `<section class="band"><div class="empty"><h3>القصة غير متاحة</h3><p>${D.stories ? 'ربما أزالها المشرف.' : esc(stateMsg('القصص'))}</p><a class="btn pri" href="#community">قصص الطلاب</a></div></section>`; } return; }
    const key = JSON.stringify(x); if (key === csDrawn) return; csDrawn = key;
    R.on && api.A.stopRead(); const P = parseStory({text: str(x.text, 6000).replace(/[\[\]|]/g, '')});
    R.sents = P.sents; R.i = 0;
    const ws = Array.isArray(x.words) ? x.words.slice(0, 48).filter(w => w && w.w && w.ar) : [];
    el.innerHTML = `<section class="cs-h" style="background:${LEVELS.find(l => l.k === okLvl(x.lvl)).c}"><div class="wrap">${lvTag(okLvl(x.lvl))}<h1 class="en">${esc(x.title)}</h1><p>${esc(x.ar)} · بقلم ${esc(penOf(x))}</p></div></section>
    ${api.A.player()}
    <section class="band"><div class="read"><p class="small">المس أي كلمة لسماعها.</p><div class="story" id="story">${P.html}</div>
      ${ws.length ? `<h2 style="margin-top:30px">كلمات اختارها الكاتب</h2><div class="nb-list">${ws.map(w => `<div class="nr"><div><span class="en">${esc(str(w.w, 40))}</span><br><small>${esc(str(w.ar, 60))}</small></div><button class="btn" data-say="${esc(str(w.w, 40))}" aria-label="استمع">▶</button><button class="btn" data-x="take" data-w="${esc(str(w.w, 40))}" data-ar="${esc(str(w.ar, 60))}">أضفها لدفتري</button></div>`).join('')}</div>` : ''}
      <div id="cmt"></div></div></section>`;
    R.sents.forEach(s => s.words.forEach(w => { w.el = el.querySelector(`#story .w[data-s="${w.si}"][data-k="${w.k}"]`); }));
    api.A.mount('c-' + id, okLvl(x.lvl));
    mark('c-' + id);
    setTimeout(() => comments('c-' + id), 0);
  });
  show();
};

/* ---------- التعليقات ---------- */
function comments(key) {
  const box = $('#cmt'); if (!box) return;
  box.innerHTML = `<h2 style="margin-top:34px">التعليقات</h2><div id="cmtForm"></div><div id="cmtList" class="nb-list"></div>`;
  live('cmtForm', el => {
    const m = D.state === 'on' || D.state === 'slow' ? (D.write ? 'yes' : 'ro') : D.state;
    if (el.dataset.m === m) return; el.dataset.m = m;
    el.innerHTML = m === 'yes' ? `<form class="fm" data-cmt="${esc(key)}"><label>ما رأيك في القصة؟ جرّب أن تكتب بالصينية<textarea name="t" dir="auto" rows="3" maxlength="500" required></textarea></label><div class="acts" style="margin:0 0 16px"><button class="btn dark">أرسل التعليق</button><span class="small">يظهر للجميع مع اسم حسابك، ويستطيع المشرف حذفه.</span></div></form>`
      : `<p class="sum">${m === 'ro' ? 'يمكنك قراءة التعليقات. حسابك لا يملك صلاحية الكتابة حالياً.' : esc(stateMsg('التعليقات'))}</p>`;
  });
  let turn = 0;
  live('cmtList', async el => {
    const me = ++turn;
    const l = Object.entries(D.comments || {}).flatMap(([uid, d]) => Object.entries(d.items || {}).filter(([, c]) => c && c.s === key).map(([id, c]) => ({uid, id, t: str(c.t, 500), at: +c.at}))).sort((a, b) => b.at - a.at);
    const ids = [...new Set(l.map(c => c.uid))];
    const ps = user && ids.length ? await user.profiles(ids) : {};
    if (!el.isConnected || me !== turn) return;
    el.innerHTML = l.length ? l.map(c => `<div class="cm"><b>${esc((ps[c.uid] || {}).name || 'قارئ')}</b> <span class="small">${when(c.at)}</span><p dir="auto">${esc(c.t)}</p>${c.uid === D.me || D.admin ? `<button class="btn" data-x="delc" data-u="${esc(c.uid)}" data-id="${esc(c.id)}">احذف</button>` : ''}</div>`).join('') : D.comments && D.state === 'on' ? '<p class="small">لا تعليقات بعد.</p>' : '';
  });
  show();
}

/* ---------- لوحة المشرف ---------- */
views.admin = () => {
  V.innerHTML = `<section class="band"><div class="read"><h1>لوحة المشرف</h1><div id="admIn"></div>
    <div id="admMore" hidden>
    <h2 style="margin-top:34px">استيراد قصة وصلتك</h2><form class="fm" id="impF"><label>ألصق النسخة التي أرسلها الطالب<textarea name="t" rows="4" dir="ltr" required></textarea></label><button class="btn dark">أضفها للمراجعة</button><p class="fb" id="impMsg" role="status"></p></form>
    <h2 style="margin-top:34px">أضف فيديو من يوتيوب</h2><form class="fm" id="vidF"><label>الرابط<input name="u" dir="ltr" required placeholder="https://www.youtube.com/watch?v=…"></label><label>العنوان<input name="t" maxlength="120" required></label><div class="two"><label>القناة<input name="ch" maxlength="60" required></label><label>القسم<select name="c">${window.VIDEO_CATS.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('')}</select></label></div><button class="btn dark">أضف الفيديو</button><p class="fb" id="vidMsg" role="status"></p></form>
    <div id="admPub"></div></div></div></section>`;
  live('admIn', el => {
    $('#admMore').hidden = !D.admin;
    if (!D.admin) { el.innerHTML = `<p class="sum">${D.state === 'on' ? 'هذه الصفحة للمشرف فقط.' : esc(stateMsg('لوحة المشرف'))}</p>`; return; }
    const l = waiting();
    const notes = {}; el.querySelectorAll('[data-note]').forEach(n => notes[n.dataset.note] = n.value);
    const foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.note : '';
    el.innerHTML = `<h2>تنتظر موافقتك (${l.length})</h2>${l.length ? l.map(({uid, sid, x}) => `<article class="card">${lvTag(okLvl(x.lvl))}<h3 class="en" style="text-align:left">${esc(x.title)}</h3><p>${esc(x.ar)} · بقلم ${esc(penOf(x))} · ${when(x.at)}</p><div class="en rv">${esc(str(x.text, 6000))}</div>${(x.words || []).length ? `<p class="small">${x.words.map(w => esc(w.w) + ' = ' + esc(w.ar)).join(' · ')}</p>` : ''}
      <div class="fm"><label>ملاحظة للكاتب (اختيارية)<input data-note="${esc(sid)}" maxlength="300" value="${esc(notes[sid] || '')}"></label></div>
      <div class="acts"><button class="btn pri" data-x="approve" data-u="${esc(uid)}" data-id="${esc(sid)}">وافق وانشر</button><button class="btn" data-x="reject" data-u="${esc(uid)}" data-id="${esc(sid)}">أعدها للكاتب</button></div></article>`).join('') : '<p class="small">لا قصص جديدة.</p>'}`;
    if (foc) { const n = el.querySelector(`[data-note="${foc}"]`); if (n) n.focus(); }
  });
  live('admPub', el => {
    if (!D.admin) { el.innerHTML = ''; return; }
    const l = published(), v = D.videos;
    el.innerHTML = `<h2 style="margin-top:34px">القصص المنشورة (${l.length})</h2><div class="nb-list">${l.map(x => `<div class="nr"><div><a class="en" href="#cs-${esc(x.id)}">${esc(x.title)}</a><br><small>${esc(penOf(x))}</small></div><button class="btn" data-x="star" data-id="${esc(x.id)}">${x.star ? 'أزل التمييز' : 'ميّزها كموهبة'}</button><button class="btn" data-x="unpub" data-id="${esc(x.id)}">أزلها</button></div>`).join('') || '<p class="small">لا شيء بعد.</p>'}</div>
      ${v.length ? `<h2 style="margin-top:34px">فيديوهات أضفتها</h2><div class="nb-list">${v.map(x => `<div class="nr"><div>${esc(x.t)}</div><span></span><button class="btn" data-x="delv" data-id="${esc(x.id)}">احذف</button></div>`).join('')}</div>` : ''}`;
  });
  $('#impF').onsubmit = async ev => {
    ev.preventDefault(); const f = ev.target, m = $('#impMsg'); let x;
    try { x = JSON.parse(f.t.value.trim()); if (!x || typeof x.title !== 'string' || typeof x.text !== 'string' || !x.title.trim() || !x.text.trim()) throw 0; }
    catch (e) { m.className = 'fb no'; m.textContent = 'النص غير مكتمل. اطلب من الطالب نسخه مرة أخرى.'; return; }
    const c = {title: str(x.title, 80), ar: str(x.ar, 80), lvl: okLvl(x.lvl), pen: str(x.pen, 40), text: str(x.text, 6000), words: (Array.isArray(x.words) ? x.words : []).slice(0, 48).filter(w => w && w.w && w.ar).map(w => ({w: str(w.w, 40), ar: str(w.ar, 60)})), at: Date.now(), status: 'wait', note: ''};
    if (await run(f.querySelector('button'), () => edit('inbox/' + D.me, it => { it[newId()] = c; }), 'أُضيفت إلى قائمة المراجعة')) { f.reset(); m.textContent = ''; }
  };
  $('#vidF').onsubmit = async ev => {
    ev.preventDefault(); const f = ev.target, m = $('#vidMsg'), u = f.u.value.trim();
    if (!okYT(u)) { m.className = 'fb no'; m.textContent = 'ضع رابطاً من youtube.com أو youtu.be يبدأ بـ https://'; return; }
    if (await run(f.querySelector('button'), () => db.doc('videos/' + newId()).set({u, t: f.t.value.trim(), ch: f.ch.value.trim(), c: f.c.value, at: Date.now()}), 'أُضيف الفيديو')) { f.reset(); m.textContent = ''; }
  };
  show();
};
const okYT = u => /^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\/[^\s"'<>]+$/.test(String(u || ''));

/* ---------- المواهب ---------- */
const CHALLENGES = [
  ['只有说真话才能打开的门', 'باب لا يُفتح إلا بالصدق', ['门', '钥匙', '怕']],
  ['手表放假的那一天', 'يوم ذهبت الساعات في إجازة', ['迟到', '安静', '等']],
  ['未来的我写来的信', 'رسالة من نفسك في المستقبل', ['建议', '后悔', '骄傲']],
  ['城市里最小的英雄', 'أصغر بطل في المدينة', ['敢', '帮助', '城市']],
  ['卖回忆的商店', 'سوق تُباع فيه الذكريات', ['卖', '忘', '便宜']],
  ['怕书的老师', 'المعلّم الذي يخاف من الكتب', ['老师', '书', '奇怪']],
  ['长满问题的树', 'شجرة تثمر أسئلة', ['问', '知道', '春天']],
  ['喜欢帮助别人的邻居', 'الجار الذي يحب مساعدة الناس', ['帮助', '关心', '谢谢']]
];
views.talent = () => {
  const wk = Math.floor((Date.now() / 864e5 + 3) / 7), [en, ar, ws] = CHALLENGES[wk % CHALLENGES.length];
  V.innerHTML = `<section class="tal"><div class="wrap"><h1>ركن المواهب</h1><p>الموهبة التي لا يراها أحد تذبل. هنا نقرأ ما تكتبه، ونقول لك كيف يصير أفضل، ونضع الجيّد منه أمام الناس.</p></div></section>
  <section class="band"><div class="wrap">
    <h2>تحدّي هذا الأسبوع</h2>
    <div class="card" style="text-align:start"><p class="en chal">${esc(en)}</p><p>${esc(ar)}</p><p>اكتب بين 50 و300 حرف صيني، واستعمل: ${ws.map(w => `<b class="en">${w}</b>`).join('، ')}.</p><a class="btn pri" href="#community" data-go="write">اكتب مشاركتك</a></div>
    <h2 style="margin-top:34px">مواهب مميّزة</h2><div id="stars"></div>
    <h2 style="margin-top:34px">من فكرة إلى قارئ</h2>
    <ol class="steps"><li><b>اكتب.</b> قصة قصيرة بكلمات تعلّمتها هنا.</li><li><b>استقبل الملاحظات.</b> المشرف يوافق أو يعيد القصة مع ما يحسّنها.</li><li><b>انشر.</b> يقرؤها الطلاب ويعلّقون عليها.</li><li><b>تميّز.</b> يختار المشرف أجمل القصص لتظهر في هذه الصفحة.</li></ol>
    <h2 style="margin-top:34px">موهبتك تنفع غيرك</h2>
    <p>المجتمع يتحسّن قليلاً كلما علّم شخص شخصاً. اختر واحدة هذا الأسبوع:</p>
    <div class="grid2">${[['اقرأ لطفل', 'اختر قصة HSK1 واقرأها لأخ صغير أو ابن جار، ومثّل الشخصيات.'], ['علّم زميلاً', 'اشرح خمس كلمات لزميل يجد الصينية صعبة. الشرح يثبّتها عندك أيضاً.'], ['شجّع كاتباً', 'اكتب تعليقاً لطيفاً ومحدّداً: ما الجملة التي أعجبتك ولماذا؟'], ['اكتب عن مكانك', 'قصة من مدينتك بالصينية تعرّف العالم بشيء لا يعرفه.']].map(([h, p]) => `<div class="pvc"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
  </div></section>`;
  live('stars', el => { const l = published().filter(x => x.star); el.innerHTML = l.length ? `<div class="shelf">${l.map(csCard).join('')}</div>` : `<p class="sum">${D.stories ? 'لم تُختر قصص مميّزة بعد. قد تكون قصتك الأولى.' : esc(stateMsg('القصص المميّزة'))}</p>`; });
  show();
};

/* ---------- المقالات والمؤقّت ---------- */
const T = {left: 1500, len: 1500, end: 0, id: 0};
const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function tick() {
  if (T.end) { T.left = Math.max(0, Math.round((T.end - Date.now()) / 1000)); if (!T.left) { clearInterval(T.id); T.end = 0; T.left = T.len; toast('انتهت الجلسة. قُم وتحرّك خمس دقائق.'); } }
  const c = $('#tmr'); if (c) { c.textContent = mmss(T.left); $('#tmrGo').textContent = T.end ? 'أوقف مؤقتاً' : T.left < T.len ? 'أكمل' : 'ابدأ'; document.querySelectorAll('[data-x=tlen]').forEach(b => b.classList.toggle('on', +b.dataset.n * 60 === T.len)); }
}
views.articles = () => {
  V.innerHTML = `<section class="band foc"><div class="wrap"><div><h1>تعلّم كيف تتعلّم</h1><p>مقالات قصيرة عن التركيز والحفظ، وفي آخر كل مقالة شيء تجرّبه فوراً.</p></div>
    <div class="timer"><b>جلسة تركيز</b><span id="tmr" class="en" role="timer">25:00</span><div class="chips">${[10, 25, 45].map(n => `<button data-x="tlen" data-n="${n}">${n} دقيقة</button>`).join('')}</div><div class="two"><button class="btn pri" id="tmrGo" data-x="tgo">ابدأ</button><button class="btn" data-x="treset">أعد الضبط</button></div></div></div></section>
  <section class="band"><div class="wrap"><div class="shelf">${window.ARTICLES.map(art).map(a => `<a class="sc" href="#art-${a.id}"><div class="book" style="background:${a.c}"><span>${esc(a.t)}</span></div><div class="b"><p>${esc(a.s)}</p><span class="small">${a.tag} · ${isEn() ? a.min + ' min read' : (a.min === 2 ? 'دقيقتا' : a.min + ' دقائق') + ' قراءة'}</span></div></a>`).join('')}</div></div></section>`;
  tick();
};
views.art = id => {
  const i = window.ARTICLES.findIndex(a => a.id === id), a = window.ARTICLES[i] && art(window.ARTICLES[i]);
  if (!a) { location.hash = '#articles'; return; }
  const n = art(window.ARTICLES[(i + 1) % window.ARTICLES.length]), bidi = isEn() ? esc : api.bidi;
  V.innerHTML = `<section class="cs-h" style="background:${a.c}"><div class="wrap"><h1>${esc(a.t)}</h1><p>${esc(a.s)}</p></div></section>
  <section class="band"><article class="read art">${a.b.map(x => typeof x === 'string' ? `<p>${bidi(x)}</p>` : x.h ? `<h2>${esc(x.h)}</h2>` : x.l ? `<ol class="steps">${x.l.map(t => `<li>${bidi(t)}</li>`).join('')}</ol>` : `<div class="card" style="text-align:start"><h3>جرّبها الآن</h3><p>${bidi(x.do)}</p><a class="btn pri" href="${x.a}">${esc(x.b)}</a></div>`).join('')}
  <p><a class="btn" href="#articles">كل المقالات</a> <a class="btn dark" href="#art-${n.id}">${isEn() ? 'Next' : 'التالية'}: ${esc(n.t)}</a></p></article></section>`;
};

/* ---------- الفيديوهات ---------- */
let vCat = '';
views.videos = () => {
  V.innerHTML = `<section class="band"><div class="wrap"><h1>فيديوهات تساعدك</h1><p>مختارات من يوتيوب، وتُفتح هناك. شاهد فيديو واحداً وطبّق ما فيه، خير من عشرة بلا تطبيق.</p>
    <div class="chips">${[['', 'الكل'], ...window.VIDEO_CATS].map(c => `<button data-x="vcat" data-c="${c[0]}">${c[1]}</button>`).join('')}</div><div id="vList"></div></div></section>`;
  live('vList', el => {
    document.querySelectorAll('[data-x=vcat]').forEach(b => b.classList.toggle('on', b.dataset.c === vCat));
    const all = [...window.VIDEOS, ...D.videos.filter(v => okYT(v.u))].filter(v => !vCat || v.c === vCat);
    el.innerHTML = all.length ? `<div class="shelf">${all.map(v => { const c = window.VIDEO_CATS.find(x => x[0] === v.c) || window.VIDEO_CATS[0]; return `<a class="sc" href="${esc(v.u)}" target="_blank" rel="noopener"><div class="book vid" style="background:${c[2]}"><svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#fff"/><path d="M19 14l16 10-16 10z" fill="${c[2]}"/></svg></div><div class="b"><b dir="auto" style="display:block">${esc(str(v.t, 120))}</b><p><bdi>${esc(str(v.ch, 60))}</bdi>${v.l ? ` · <bdi dir="ltr">${esc(v.l)}</bdi>` : ''}</p>${vNote(v) ? `<p>${isEn() ? esc(vNote(v)) : bidi(v.d)}</p>` : ''}</div></a>`; }).join('')}</div>` : '<p class="sum">لا فيديوهات في هذا القسم بعد.</p>';
  });
  show();
};

/* ---------- الدعم ---------- */
views.support = () => {
  const ok = /^https:\/\//.test(CONFIG.donate || '');
  V.innerHTML = `<section class="tal"><div class="wrap"><h1>الموقع مجاني، وبدعمك يتحسّن</h1><p>${ok ? 'كل القصص والتدريبات مفتوحة للجميع. التبرّع اختياري تماماً، ولا يغيّر شيئاً مما يراه الطالب.' : 'كل القصص والتدريبات مفتوحة للجميع. أنفع دعم الآن أن تخبرنا بالأخطاء وتشارك الموقع.'}</p>
    <p>${ok ? `<a class="btn pri" href="${esc(CONFIG.donate)}" target="_blank" rel="noopener">تبرّع للموقع</a>` : '<button type="button" class="btn pri" data-report>أبلغ عن خطأ أو اقترح تحسيناً</button>'}</p></div></section>
  <section class="band"><div class="wrap"><h2>أين نريد أن يذهب الدعم؟</h2><div class="grid2">${[['تسجيلات صوتية احترافية', 'أصوات بشرية للقصص والكلمات، بدل الأصوات المولّدة آلياً.'], ['مراجعة لغوية', 'مدرّس متخصّص يراجع القصص والتعريفات والترجمة.'], ['حسابات واستضافة', 'حفظ تقدّم الطالب على كل أجهزته.']].map(([h, p]) => `<div class="pvc"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
  <h2 style="margin-top:34px">ادعمنا بلا مال</h2><div class="grid2">${[['اكتب قصة', '#community', 'قصص الطلاب'], ['علّق على قصة أعجبتك', '#stories', 'القصص'], ['شجّع موهبة', '#talent', 'ركن المواهب'], ...(HK.claude ? [] : [['اقرأ قصة وأخبر صديقاً عنها', '#stories', 'القصص'], ['تابع تقدّمك بخطة', '#plan', 'خطتي']])].filter(x => HK.claude || (!HK.off.includes(x[1].slice(1)) && !x[0].startsWith('علّق'))).map(([h, a, b]) => `<div class="pvc"><h3>${h}</h3><a class="btn" href="${a}">${b}</a></div>`).join('')}</div></div></section>`;
};

/* ---------- الأزرار ---------- */
const sure = b => { if (b.dataset.sure) return true; b.dataset.sure = 1; const t = b.textContent; b.textContent = 'اضغط للتأكيد'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t; } }, 3500); return false; };
document.addEventListener('click', async ev => {
  const go = ev.target.closest('[data-go]');
  if (go) { ev.preventDefault(); const j = () => { const w = $('#write'); if (w) w.scrollIntoView(); }; if (location.hash === '#community') j(); else { location.hash = '#community'; setTimeout(j, 80); } return; }
  const b = ev.target.closest('[data-x]'); if (!b) return;
  const x = b.dataset.x, id = b.dataset.id, u = b.dataset.u;
  if (x === 'copy') { const p = $('#pack'); try { await navigator.clipboard.writeText(p.value); toast('نُسخت'); } catch (e) { p.select(); toast('حدّد النص وانسخه يدوياً'); } }
  if (x === 'take') { const r = addMine({w: b.dataset.w, ar: b.dataset.ar, p: 'word', ex: ''}); if (r) { if (st(r.id) !== 'n') setStatus(r.id, 'n'); toast('أُضيفت إلى دفترك'); } else toast('تعذّرت إضافة هذه الكلمة'); }
  if (x === 'vcat') { vCat = b.dataset.c; paint(); }
  if (x === 'tlen') { clearInterval(T.id); T.end = 0; T.len = T.left = +b.dataset.n * 60; tick(); }
  if (x === 'treset') { clearInterval(T.id); T.end = 0; T.left = T.len; tick(); }
  if (x === 'tgo') { clearInterval(T.id); if (T.end) { tick(); T.end = 0; } else { T.end = Date.now() + T.left * 1000; T.id = setInterval(tick, 500); } tick(); }
  if (x === 'unsend' && sure(b)) run(b, () => edit('inbox/' + D.me, it => { delete it[id]; }), 'حُذفت');
  if (x === 'delc' && sure(b)) run(b, () => edit('comments/' + u, it => { delete it[id]; }), 'حُذف التعليق');
  if (!D.admin) return;
  if (x === 'approve' || x === 'reject') {
    const it = (((D.inbox || {})[u] || {}).items || {})[id]; if (!it) return;
    const n = document.querySelector(`[data-note="${id}"]`), note = n ? n.value.trim() : '';
    if (x === 'reject' && !note && !sure(b)) return;
    run(b, async () => {
      if (x === 'approve') await db.doc('stories/' + id).set({title: it.title, ar: it.ar, lvl: okLvl(it.lvl), text: it.text, words: it.words || [], pen: it.pen || '', by: u, at: Date.now(), star: false});
      await edit('inbox/' + u, m => { if (m[id]) { m[id].status = x === 'approve' ? 'ok' : 'no'; m[id].note = note; } });
    }, x === 'approve' ? 'نُشرت القصة' : 'أُعيدت إلى الكاتب');
  }
  if (x === 'star') { const s = D.stories[id]; run(b, () => db.doc('stories/' + id).update({star: !s.star}), s.star ? 'أُزيل التمييز' : 'ظهرت في ركن المواهب'); }
  if (x === 'unpub' && sure(b)) { const by = (D.stories[id] || {}).by; run(b, async () => { await db.doc('stories/' + id).delete(); if (by) await edit('inbox/' + by, m => { if (m[id]) { m[id].status = 'no'; m[id].note = m[id].note || 'أزالها المشرف.'; } }); }, 'أُزيلت القصة'); }
  if (x === 'delv' && sure(b)) run(b, () => db.doc('videos/' + id).delete(), 'حُذف الفيديو');
});
document.addEventListener('submit', async ev => {
  const key = ev.target.dataset && ev.target.dataset.cmt; if (!key) return;
  ev.preventDefault(); const f = ev.target, t = f.t.value.trim(); if (!t) return;
  if (Object.keys(((D.comments || {})[D.me] || {}).items || {}).length >= 300) { toast('وصلت إلى الحد الأقصى من التعليقات'); return; }
  if (await run(f.querySelector('button'), () => edit('comments/' + D.me, it => { it[newId()] = {s: key, t: t.slice(0, 500), at: Date.now()}; }), 'أُضيف تعليقك')) f.reset();
});

connect();
return {comments, D, paint};
};
