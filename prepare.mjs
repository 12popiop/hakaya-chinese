import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
if(process.argv[2]!=='publish'){
 fs.mkdirSync('pages',{recursive:true});
 fs.copyFileSync('account.jsx','pages/account.jsx');
 process.exit(0);
}
const read=p=>fs.readFileSync(p,'utf8');
const copy=p=>fs.cpSync(p,'out/'+p,{recursive:true});
let html=read('index.html');
for(const p of ['audio','data/ar','data/parallel-ar.json','app.css']) if(fs.existsSync(p)) copy(p);
let group=[],count=0;
function emit(){
 if(!group.length)return '';
 const src=group.join('\n;\n');
 new vm.Script(src);
 const path='part-'+createHash('sha256').update(src).digest('hex').slice(0,16)+'.js';
 fs.writeFileSync('out/'+path,src);
 group=[];count++;
 return '<script defer src="'+path+'"></script>';
}
html=html.replace(/<script src="([^"]+)"[^>]*><\/script>/g,(tag,url)=>{
 if(url.startsWith('https://'))return tag.replace('<script ','<script defer ');
 const p=url.split('?')[0];
 if(!/^[\w/-]+\.js$/.test(p))throw Error(p);
 if(p.startsWith('data/')){
 group.push(read(p));
 return group.length>=12?emit():'';
 }
 copy(p);
 return emit()+tag.replace('<script ','<script defer ');
});
if(group.length||!count||!html.includes('app.js'))throw Error('Unexpected script order');
// Process Supabase redirects before the reader interprets its hash routes.
fs.writeFileSync('out/auth-return.js',`(() => {
 const params=new URLSearchParams(location.hash.slice(1))
 if((params.has('access_token') && params.has('refresh_token')) || params.has('error_description')){
   const fragment=location.hash
   history.replaceState(null,'',location.pathname)
   location.replace('/account/'+fragment)
 }
})()`)
html=html.replace('<head>','<head><script src="/auth-return.js"></script>')
 .replace('</style>',`
 .top nav{min-width:0;overflow-x:auto}
 .account-link{background:var(--sun,#ffb31a);color:#36210e;display:inline-flex;gap:6px;align-items:center;flex:none;font-size:16px;font-weight:700;padding:7px 13px;border-radius:12px;text-decoration:none}
 .account-link:focus-visible{outline:3px solid white}
 .account-link .english,html[lang=en] .account-link .arabic{display:none}
 html[lang=en] .account-link .english{display:inline}
 @media(min-width:700.02px) and (max-width:1270px){#nav a[href="#tones"],#nav a[href="#skills"],#nav a[href="#plan"]{display:none}.more>div a.mob[href="#tones"],.more>div a.mob[href="#skills"],.more>div a.mob[href="#plan"]{display:block!important}}
 @media(min-width:700.02px) and (max-width:960px){#nav a[href="#practice"],#nav a[href="#notebook"]{display:none}.more>div a.mob[href="#practice"],.more>div a.mob[href="#notebook"]{display:block!important}}
 @media(max-width:540px){.top .brand span{display:none}.account-link{padding:6px 9px;font-size:15px}.top{gap:5px;padding-inline:8px}}
 @media(max-width:365px){.account-link svg{display:none}.top{flex-wrap:wrap}}
 </style>`)
 .replace('</nav>',`</nav><a class="account-link" href="/account/"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></svg><span class="arabic">حسابي</span><span class="english">Account</span></a>`)
fs.writeFileSync('out/index.html',html);
console.log('Content packs:',count);

// Original audio stays in out/audio. Only the migration branch seeds R2.
const host='https://hakaya-audio.12popiop1231.workers.dev';
const tracks={},sizes={};
let total=0;
for(const v of ['CN-f','CN-m']){
 for(const file of fs.readdirSync('audio/'+v)){
  if(!/^[\w-]+\.mp3$/.test(file))continue;
  const path='audio/'+v+'/'+file, bytes=fs.readFileSync(path);
  tracks[path]=createHash('sha256').update(bytes).digest('hex');
  sizes[path]=bytes.length; total+=bytes.length;
 }
}
const paths=Object.keys(tracks);
console.log('MP3 inventory',paths.length,total,'bytes');
if(process.env.VERCEL_GIT_COMMIT_REF==='audio-r2'){
 if(!paths.length||total>8e9)throw Error('Check inventory');
 async function check(path){
  const url=host+'/'+tracks[path]+'/'+path;
  for(const method of ['HEAD','GET']){
   const r=await fetch(url,{method,signal:AbortSignal.timeout(30000)});
   if(!r.ok||Number(r.headers.get('x-audio-bytes'))!==sizes[path])throw Error(path+' '+method+' status '+r.status);
   if(method==='GET'&&(r.headers.get('x-audio-source')!=='R2'||createHash('sha256').update(new Uint8Array(await r.arrayBuffer())).digest('hex')!==tracks[path]))throw Error('Mismatch '+path);
  }
 }
 const sample='audio/CN-f/cat-tea.mp3';
 console.log('Sample',tracks[sample]);
 await check(sample);
 let next=0,passed=0,failed=0;
 await Promise.all(Array.from({length:8},async()=>{
  while(next<paths.length&&failed<12){
   const path=paths[next++];
   for(let i=0;i<3;i++){
    try{await check(path);passed++;if(passed%100===0)console.log('R2 verified',passed);break}
    catch(e){if(i===2){failed++;console.log('R2 failure',path,e.message)}else await new Promise(r=>setTimeout(r,900))}
   }
  }
 }));
 console.log('R2 verification',passed,paths.length);
 if(passed!==paths.length)throw Error('Incomplete audio copy');
}
const player=read('audio.js');
const target='const r = await fetch(url); if (!r.ok) throw 0;';
if(!player.includes(target))throw Error('Update audio adapter');
const adapter="const catalog="+JSON.stringify(tracks)+";\n"+`
 let r;
 const hash=catalog[url];
 if(hash&&location.origin==='https://hakaya-chinese.vercel.app'){
 try{
 const edge=await fetch('https://hakaya-audio.12popiop1231.workers.dev/'+hash+'/'+url,{signal:AbortSignal.timeout(6000),credentials:'omit',referrerPolicy:'no-referrer'});
 if(edge.ok&&edge.headers.get('X-Audio-Source')==='R2'){
 const data=await edge.blob();
 if(data.size&&data.size===Number(edge.headers.get('X-Audio-Bytes')))r=new Response(data);
 }
 }catch{}
 }
 if(!r)r=await fetch(url);
 if(!r.ok)throw 0;
`;
const enhanced=player.replace(target,()=>adapter);
new vm.Script(enhanced);
fs.writeFileSync('out/audio.js',enhanced);
fs.writeFileSync('out/index.html',html.replace("connect-src 'self';","connect-src 'self' "+host+";").replace('src="audio.js?v=p1"', 'src="audio.js?v=r2-'+createHash('sha256').update(enhanced).digest('hex').slice(0,12)+'"'));



const brandSizes=[16,32,48,180,192,512];
for(const size of brandSizes)fs.copyFileSync('hakaya-gold-'+size+'.png','out/hakaya-gold-'+size+'.png');
fs.copyFileSync('favicon.ico','out/favicon.ico');
for(const file of ['out/index.html','out/account/index.html','out/account.html']){
 if(!fs.existsSync(file))continue;
 let doc=fs.readFileSync(file,'utf8').replace(/<link\b[^>]*rel=["'](?:shortcut icon|icon|apple-touch-icon)["'][^>]*>/gi,'');
 const icons=brandSizes.map(n=>'<link rel="'+(n===180?'apple-touch-icon':'icon')+'" type="image/png" sizes="'+n+'x'+n+'" href="/hakaya-gold-'+n+'.png">').join('');
 fs.writeFileSync(file,doc.replace('</head>',icons+'</head>'));
}


// Public, crawlable reading editions from the active story scripts only.
const origin='https://hakaya-chinese.vercel.app';
const escSEO=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ctx=vm.createContext({},{codeGeneration:{strings:false,wasm:false}});
vm.runInContext('window=globalThis',ctx);
for(const [,src] of read('index.html').replace(/<!--[\s\S]*?-->/g,'').matchAll(/<script src="(data\/(?:rows|hsk\d+|more-\d+)\.js)(?:\?[^"]*)?"/g)){
 vm.runInContext(read(src),ctx,{filename:src,timeout:5000});
}
const catalog=new Map();
for(const s of ctx.STORIES){
 if(!/^[a-z0-9_-]+$/i.test(s.id)||!s.ar||!s.text||catalog.has(s.id))throw Error('Check story '+s.id);
 catalog.set(s.id,s)
}
const meta=(path,title,desc)=>`<title>${escSEO(title)}</title><meta name="description" content="${escSEO(desc)}"><link rel="canonical" href="${origin+path}"><meta property="og:type" content="${path.startsWith('/stories/')&&path!='/stories/'?'article':'website'}"><meta property="og:site_name" content="حكايا الصينية"><meta property="og:title" content="${escSEO(title)}"><meta property="og:description" content="${escSEO(desc)}"><meta property="og:url" content="${origin+path}"><meta property="og:image" content="${origin}/hakaya-gold-512.png"><meta property="og:image:alt" content="حكايا الصينية"><meta name="twitter:card" content="summary">`;
const homeTitle='حكايا الصينية | تعلّم الصينية بالقصص مع شرح بالعربية';
const description='تعلّم اللغة الصينية مجانًا عبر قصص من HSK 1 إلى HSK 7–9 مع الشرح بالعربية والنطق والبينين. احفظ مفرداتك وتدرّب على النغمات وكتابة الحروف.';
const indexFile='out/index.html';
const mainPage=read(indexFile).replace(/<link rel="canonical"[^>]*>\r?\n?/,'').replace(/<title>.*?<\/title>/,()=>meta('/',homeTitle,description)).replace(/<meta name="description" content="موقع لتعلّم[^>]*>/,'').replace('</footer>','<p><a href="/stories/">فهرس القصص الصينية حسب مستوى HSK</a></p></footer>');
fs.writeFileSync(indexFile,mainPage);
const urls=['/'];
function publishPage(path,title,desc,body){
 const folder='out'+path;fs.mkdirSync(folder,{recursive:true});
 fs.writeFileSync(folder+'index.html',`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${meta(path,title,desc)}<link rel="icon" href="/hakaya-gold-48.png"><link rel="apple-touch-icon" href="/hakaya-gold-180.png"><style>body{margin:auto;max-width:780px;padding:24px 6%;background:#fffbef;color:#073b3a;font:18px/1.9 Tahoma,Arial}nav{display:flex;align-items:center;gap:20px;border-bottom:1px solid #d8d4c6;padding-bottom:16px}img{border-radius:10px}a{color:#096058;text-underline-offset:4px}h1{line-height:1.5;font-size:1.7em}h2{color:#a33320}article{font:23px/2 serif;overflow-wrap:anywhere}.go{display:inline-block;background:#9f321e;color:white;padding:9px 18px;border-radius:10px;text-decoration:none}li{padding:9px 0;border-bottom:1px solid #dedace}ul{list-style:none;padding:0}</style></head><body><nav><img alt="" width="44" height="44" src="/hakaya-gold-48.png"><a href="/">حكايا الصينية</a><a href="/stories/">الفهرس</a></nav><main>${body}</main></body></html>`);
 urls.push(path)
}
let list='<h1>القصص الصينية حسب المستوى</h1><p>اختر قصة لقراءتها بالصينية، ثم افتح القارئ التفاعلي للاستماع ومعرفة معاني الكلمات بالعربية.</p>';
for(const level of [...new Set([...catalog.values()].map(s=>s.lvl))].sort()){
 list+='<h2 dir="ltr">'+escSEO(level)+'</h2><ul>';
 for(const s of catalog.values()){
 if(s.lvl!==level)continue;
 const path='/stories/'+s.id+'/',ar=escSEO(s.ar),cn=escSEO(s.title),summary=escSEO(s.sum);
 list+='<li><a href="'+path+'">'+ar+' · <bdi lang="zh-Hans">'+cn+'</bdi></a></li>';
 const action='<a class="go" href="/#story-'+s.id+'">استمع واقرأ مع الشرح بالعربية ←</a>';
 const story=String(s.text).replace(/[\[\]]/g,'').trim().split(/\n+/).map(p=>'<p>'+escSEO(p)+'</p>').join('');
 publishPage(path,s.ar+' | '+s.title+' · '+level+' | حكايا الصينية',(s.sum||s.ar)+' اقرأ القصة بالصينية مع النطق وشرح المفردات بالعربية للمستوى '+level+'.','<h1>'+ar+'</h1><h2 lang="zh-Hans" dir="ltr">'+cn+'</h2><p>'+escSEO(level)+' · '+summary+'</p>'+action+'<article lang="zh-Hans" dir="ltr">'+story+'</article>'+action+' <a href="/stories/">كل القصص</a>');
 }
 list+='</ul>'
}
publishPage('/stories/','قصص صينية حسب مستوى HSK | حكايا الصينية',description,list);
function enrich(){
 const name='حكايا الصينية',home=origin+'/',levels=[...new Set([...catalog.values()].map(x=>x.lvl))].sort(), label=l=>l.replace('HSK','HSK '),lp=l=>'/levels/'+l.toLowerCase()+'/',sp=s=>'/stories/'+s.id+'/',link=(p,t)=>`<a href="${p}">${escSEO(t)}</a>`, levelLinks=levels.map(l=>link(lp(l),label(l))).join(' ');
 const tips=['ابدأ بجملة قصيرة. حدّد من يتكلم، ثم استمع إليها وردّدها قبل كشف المعنى.','ابحث عن كلمات الوقت مثل 今天 و明天. كيف يتغير ترتيب الأحداث إذا بدّلت بينهما؟','تابع أفعال الحركة واتجاهها. ارسم مسار الشخصية من أول القصة إلى نهايتها.','حدّد سبب كل حدث ونتيجته، ثم لخّصهما في جملة تبدأ بـ 因为 وتنتهي بجواب يبدأ بـ 所以.','قارن بين كلام الشخصية وأفعالها. اختر عبارتين من النص تدعمان تفسيرك.','ابحث عن تغيّر نبرة الراوي. أعد صياغة أكثر جملة ساخرة بأسلوب محايد.','اقرأ على مرحلتين. لخّص الحجة أولًا، ثم افحص الاستعارات والإشارات الثقافية التي اختارها الكاتب.'];
 const guides=[
 ['start','تعلّم الصينية من الصفر بالقصص','اقرأ أول حوار لك بين قطة وفتاة، وتعلّم كيف تطلب الشاي بالصينية.','جرّب قراءة الجملة قبل النظر إلى معناها. حرف 我 يعني «أنا»، و想 هنا تعني «أريد»، و喝 تعني «أشرب»، و茶 هي «الشاي».','我想喝茶。','Wǒ xiǎng hē chá.','أريد أن أشرب الشاي.','استبدل 茶 بكلمة 水 (shuǐ) للماء. كيف تطلب شرب الماء؟','我想喝水。 — Wǒ xiǎng hē shuǐ. افتح قصة القطة واستمع إلى الجملة الأصلية ثم قارنها بإجابتك.','cat-tea'],
 ['tones','النغمات الصينية الأربع للمبتدئين','جرّب المقطع ma بأربع نغمات واسمع كيف يغيّر ارتفاع الصوت معنى الكلمة.','الأولى عالية ثابتة mā، والثانية تصعد má، والثالثة تنخفض وقد تعود للصعود عند نطقها منفردة mǎ، والرابعة تهبط بسرعة mà. تدل العلامة فوق الحرف على مسار النغمة.','妈 · 麻 · 马 · 骂','mā · má · mǎ · mà','أمّ، قنّب، حصان، يوبّخ.','أي مقطع يعني حصانًا، má أم mǎ؟ وكيف تختلف حركته عن mà؟','马 تُقرأ mǎ بالنغمة الثالثة المنخفضة. أمّا 骂 فتُقرأ mà بهبوط حاد. درّب أذنك على الفرق في قسم النغمات.','moon-friend'],
 ['pinyin','كيف تقرأ البينين Pinyin مع الحروف الصينية؟','تعلّم قراءة المقاطع الصوتية وعلامات النغمات في تحية صينية قصيرة.','البينين يكتب نطق الصينية المعيارية بحروف لاتينية. في 你好 يمثّل nǐ الحرف 你 ويعني «أنت»، وhǎo يمثّل 好 ويعني «جيّد». الكلمتان معًا تحية شائعة.','你好！','Nǐ hǎo!','مرحبًا!','لماذا يبدو المقطع الأول صاعدًا عندما تسمع التحية، مع أن علامته تشير إلى النغمة الثالثة؟','عندما تتجاور نغمتان ثالثتان هنا تُنطق الأولى كنغمة ثانية، فتسمع ní hǎo. يبقى البينين التعليمي عادةً nǐ hǎo. قارن التحية المكتوبة بنطقها في قصة القطة.','cat-tea'],
 ['time','كلمات الوقت بالصينية في جمل قصيرة','تدرّب على كلمات أمس واليوم وغدًا، وغيّر وقت الجملة دون تغيير شكل الفعل.','昨天 (zuótiān) تعني أمس، و今天 (jīntiān) اليوم، و明天 (míngtiān) غدًا. في الجملة التالية جاءت كلمة الوقت بين الفاعل والفعل. ويمكن أيضًا وضعها أول الجملة.','我今天看书。','Wǒ jīntiān kàn shū.','أقرأ اليوم كتابًا.','قل «غدًا أقرأ كتابًا» وضع كلمة الوقت في بداية الجملة.','明天我看书。 — Míngtiān wǒ kàn shū. ظلّ الفعل 看 كما هو. ابحث في أول قصة عن 今天 وفي نهايتها عن 明天.','cat-tea']
 ];
 const gpath=g=>'/learn/'+g[0]+'/',allGuides=guides.map(g=>`<li>${link(gpath(g),g[1])}</li>`).join('');
 const shortcuts=`<section class="routes"><h2>اختر مستوى القراءة</h2><div>${levelLinks}</div><h2>دروس قصيرة</h2><ul>${allGuides}</ul></section>`;
 const style=`<style>.routes a,.steps a{display:inline-block;padding:7px 12px;margin:4px 1px;background:#f7ebd7;color:#74231b;border-radius:9px;text-decoration:none;font-weight:bold}.routes a:hover,.steps a:hover{text-decoration:underline}.routes ul{padding:0;list-style:none}.routes li{display:inline-block;border:none;padding:0}.steps{margin:30px 0 12px;padding-top:16px;border-top:1px solid #dacfb9}.sample{background:#073b3a;color:#fff6de;padding:24px;text-align:center;border-radius:16px}.sample b{display:block;font:32px/1.6 serif}.sample span{display:block;color:#ffd889;font-size:20px}main>details{padding:16px;background:#f4ecd9;border-radius:12px}main>details>summary{cursor:pointer;font-weight:bold}</style>`;
 const schema=data=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...data}).replace(/</g,'\\u003c')+'</script>';
 const web={'@type':'WebSite','@id':home+'#website',name,alternateName:['حكايا','Hakaya Chinese'],url:home,inLanguage:'ar'};
 function decorate(path,title,type,trail,extra='',language='ar'){
 const file='out'+path+'index.html';
 const crumbs=trail.map(([p,t],i)=>({'@type':'ListItem',position:i+1,name:t,item:origin+p}));
 const data=schema({'@type':type,name:title,url:origin+path,inLanguage:language,isPartOf:{'@id':web['@id'],'@type':'WebSite',name,url:home},breadcrumb:{'@type':'BreadcrumbList',itemListElement:crumbs}});
 const bread='<div class="steps">'+trail.slice(0,-1).map(([p,t])=>link(p,t)).join(' / ')+'</div>';
 fs.writeFileSync(file,read(file).replace('</head>',()=>style+data+'</head>').replace('<main>',()=>'<main>'+bread).replace('</main>',()=>extra+'</main>'));
 }
 const root=['/',name],library=['/stories/','مكتبة القصص'];
 fs.writeFileSync(indexFile,read(indexFile).replace('</head>',()=>style+schema(web)+'</head>').replace('</footer>',()=>shortcuts+'</footer>'));
 decorate('/stories/',library[1],'CollectionPage',[root,library],shortcuts);
 let directory=read('out/stories/index.html');
 for(const [i,l] of levels.entries()){
 const group=[...catalog.values()].filter(s=>s.lvl===l),title='قصص صينية للمستوى '+label(l),path=lp(l);
 const rows=group.map(s=>`<li>${link(sp(s),s.ar)} · <bdi lang="zh-Hans">${escSEO(s.title)}</bdi><br>${escSEO(s.sum)}</li>`).join('');
 publishPage(path,title+' | '+name,`${group.length} قصة صينية للمستوى ${label(l)} مع الملخص العربي والنطق والتدريب على المفردات. ${tips[i]}`,`<h1>${title}</h1><p>${group.length} قصة · ${tips[i]}</p><ul>${rows}</ul>${shortcuts}`);
 decorate(path,title,'CollectionPage',[root,library,[path,title]]);
 directory=directory.replace('<h2 dir="ltr">'+l+'</h2>','<h2>'+link(path,title)+'</h2>');
 group.forEach((s,j)=>{
 const nav='<section class="steps"><h2>تابع القراءة</h2>'+[[-1,'السابقة'],[1,'التالية']].map(([delta,t])=>group[j+delta]?link(sp(group[j+delta]),t+' · '+group[j+delta].ar):'').join(' ')+ '</section>';
 decorate(sp(s),s.ar,'WebPage',[root,library,[path,title],[sp(s),s.ar]],nav,['ar','zh-Hans'])
 })
 }
 fs.writeFileSync('out/stories/index.html',directory);
 for(const g of guides){
 const [id,title,desc,lesson,cn,py,ar,exercise,answer,story]=g;
 publishPage(gpath(g),title+' | '+name,desc,`<h1>${title}</h1><p>${desc}</p><p>${lesson}</p><div class="sample"><b dir="ltr" lang="zh-Hans">${cn}</b><span dir="ltr">${py}</span>${ar}</div><h2>جرّب بنفسك</h2><p>${exercise}</p><details><summary>اعرض الإجابة والشرح</summary><p>${answer}</p></details><p>${id==='tones'?link('/#tones','تدريب النغمات'):link('/#story-'+story,'استمع للقصة في القارئ')} · ${link('/levels/hsk1/','قصص المبتدئين')}</p>${shortcuts}`);
 decorate(gpath(g),title,'WebPage',[root,[gpath(g),title]]);
 }
}
enrich();
fs.writeFileSync('out/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'<url><loc>'+origin+u+'</loc></url>').join('\n')+'\n</urlset>');
fs.writeFileSync('out/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
const proof='googlee4351f5dd7a42fdf.html';
fs.writeFileSync('out/'+proof,'google-site-verification: '+proof);
console.log('Public story pages:',catalog.size);


// Silent home hero. Keep the reader and its audio untouched.
copy('hakaya-light.mp4');copy('hakaya-bg.jpg');
fs.writeFileSync('out/hakaya-bg.js',"(()=>{\nfunction init(){\n const box=document.querySelector('.hero .hero-art:not(.cinema)');\n if(!box)return;\n box.classList.add('cinema');\n const video=document.createElement('video'),button=document.createElement('button');\n video.defaultMuted=true;video.muted=true;video.playsInline=true;video.loop=true;\n video.setAttribute('aria-hidden','true');video.poster='/hakaya-bg.jpg';video.preload='none';\n const english=document.documentElement.lang==='en';\n function label(){\n button.textContent=video.paused?'▶':'Ⅱ';\n button.title=video.paused?(english?'Play background':'تشغيل الخلفية'):(english?'Pause background':'إيقاف الخلفية مؤقتًا');\n button.setAttribute('aria-label',button.title)\n }\n video.onplay=video.onpause=label;label();\n function play(){if(!video.hasAttribute('src'))video.src='/hakaya-light.mp4';video.play().catch(label)}\n button.type='button';button.onclick=()=>video.paused?play():video.pause();\n video.onerror=()=>{button.hidden=true;video.hidden=true};\n box.replaceChildren(video,button);\n if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType||''))play()\n}\nnew MutationObserver(init).observe(document.getElementById('view'),{childList:true,subtree:true});init()\n})();");
fs.writeFileSync(indexFile,read(indexFile).replace('</head>',"<style>.hero:has(.cinema){background:linear-gradient(110deg,#210f0a,#48140f 55%,#822319);padding-block:0}.hero .wrap:has(.cinema){align-items:center}.hero:has(.cinema) .hero-txt{padding-block:32px}.hero .cinema{position:relative;aspect-ratio:864/880;width:100%;margin:0;background:center/cover url(/hakaya-bg.jpg);mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}.cinema video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}.hero .cinema button{position:absolute;bottom:5%;right:11%;width:44px;height:44px;border:1px solid #fff9;border-radius:50%;background:#180b08ce;color:white;cursor:pointer;font:700 18px Arial}.cinema button:focus-visible{outline:3px solid #ffc43a}@media(max-width:820px){.hero .cinema{max-width:460px;justify-self:center}.hero:has(.cinema) .hero-txt{padding-block:0 26px}}</style><script defer src=\"/hakaya-bg.js\"></script></head>"));



