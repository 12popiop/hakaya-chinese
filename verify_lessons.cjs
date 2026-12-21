const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;
require('./data/rows.js');
const html=fs.readFileSync('index.html','utf8');
for(const [,p] of html.matchAll(/src="(data\/(?:hsk|more)[^"]+\.js)"/g)) require('./'+p);
const words=new Set(STORIES.flatMap(s=>s.items.map(e=>e.w.toLowerCase())));
if(process.argv[2]==='list'){
 fs.writeFileSync('existing.json',JSON.stringify([...words]));
 process.exit(0);
}
require('./audio/index.js');
require('./advanced-scenes.js');
const data=JSON.parse(fs.readFileSync('data/parallel-ar.json','utf8'));
const batch=STORIES.filter(s=>s.id.startsWith('reader-'));
assert.equal(batch.length,233);
assert.equal(STORIES.length,new Set(STORIES.map(s=>s.id)).size);
let assigned=0,more=0;
const art=new Set(),seen=new Set(JSON.parse(fs.readFileSync('existing.json','utf8')));
for(const s of batch){
  assert.equal(s.quiz.length,3);
  assert.equal(s.text.trim().split(/\n\s*\n/).length,data[s.id].length);
  assert(data[s.id].every(x=>x.trim()));
  for(const q of s.quiz)assert(q.q&&q.o.length===4&&q.o[q.a]);
  const scene=HK_SCENES[s.id]('preview');
  assert(!/NaN|undefined/.test(scene));art.add(scene);
  for (const w of s.items){
    assert(!seen.has(w.w),w.w); seen.add(w.w);
    assert(w.ipa && w.ar && w.ex.includes(w.w) && w.exAr && w.c.length,w.w);
    if(w.note)more++;else assigned++;
  }
  for(const v of ['CN-m','CN-f']){
    assert(HK_AUDIO.voices[v].stories.includes(s.id));
    assert(fs.statSync('audio/'+v+'/'+s.id+'.mp3').size>4000);
  }
}
assert.equal(assigned,5604);
assert.equal(art.size,233);
console.log({stories:STORIES.length,assigned,more,art:art.size,unique:words.size});
