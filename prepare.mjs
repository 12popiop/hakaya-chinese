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

