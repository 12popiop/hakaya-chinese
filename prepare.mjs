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
html=html.replace('<a class="btn" href="#progress">','<a class="btn" href="/account/">حسابي · Account</a> <a class="btn" href="#progress">');
fs.writeFileSync('out/index.html',html);
console.log('Content packs:',count);
