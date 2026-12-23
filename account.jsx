import {useState,useEffect} from 'react'
import Head from 'next/head'
import {createClient} from '@supabase/supabase-js'
const keys=['hikaya.zh.v1','hikaya.zh.plus','hikaya.zh.marks']
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
function local(){
 const data=Object.fromEntries(keys.map(k=>[k,JSON.parse(localStorage.getItem(k)||'{}')]))
 if(!keys.every(k=>object(data[k]))||!keys.some(k=>Object.keys(data[k]).length))throw Error('لا يوجد تقدم صالح للحفظ')
 return data
}
export default function Account(){
 const [db,setDb]=useState(),[email,setEmail]=useState(''),[user,setUser]=useState(),[row,setRow]=useState(),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
 useEffect(()=>{
 const params=new URLSearchParams(location.hash.slice(1))
 if(params.has('error_description')){setMsg('رابط الدخول غير صالح أو انتهت مدته. اطلب رابطًا جديدًا واستخدم آخر رسالة فقط.');history.replaceState(null,'',location.pathname)}
 const client=createClient('https://rrjavfeopqbuinbgwoka.supabase.co','sb_publishable_2AVBg4WoOm1g4pilIhHh0Q_SJIVqtQb',{auth:{persistSession:true,storage:window.sessionStorage,detectSessionInUrl:true}})
 setDb(client)
 const {data}=client.auth.onAuthStateChange((event,s)=>{setUser(s?.user);if(s?.user)setMsg("");if(!s)setRow(undefined)})
 return ()=>data.subscription.unsubscribe()
 },[])
 async function run(fn){
 setBusy(true);setMsg('')
 try{await fn()}catch(e){setMsg(e.status===429?'وصلت الخدمة إلى حد الإرسال. انتظر قبل المحاولة مجددًا.':/not authorized|not allowed|authorized addresses/i.test(e.message)?'إرسال الروابط محدود حاليًا بعناوين فريق الموقع. يمكنك متابعة الدراسة دون تسجيل.':e.message||'تعذر الاتصال. حاول مجددًا')}finally{setBusy(false)}
 }
 function checked(r){if(r.error)throw r.error;return r.data}
 const table=()=>db.from('hakaya_progress')
 async function load(){
 const data=checked(await table().select('*').eq('language','zh').maybeSingle())
 setRow(data);setMsg(data?'تم جلب النسخة السحابية':'لا توجد نسخة سحابية بعد')
 }
 async function save(){
 const snapshot=local()
 if(row&&!confirm('استبدال نسختك السحابية بنسخة هذا الجهاز؟'))return
 const query=row?table().update({snapshot}).eq('language','zh').eq('revision',row.revision):table().insert({language:'zh',snapshot})
 const r=await query.select().maybeSingle()
 if(!r.data){setRow(undefined);throw Error('تعذّر الحفظ. أعد جلب النسخة وتحقق من حجم البيانات والاتصال.')}
 setRow(r.data);setMsg('حُفظت النسخة السحابية')
 }
 function download(){
 if(!keys.every(k=>object(row.snapshot[k])))throw Error('نسخة غير صالحة')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'hakaya-chinese',v:1,at:row.saved_at,data:row.snapshot})],{type:'application/json'}))
 a.download='hakaya-chinese-cloud.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 setMsg('ارجع إلى صفحة التقدم واستورد الملف لاستعادة النسخة. احتفظ بنسخة محلية أولًا.')
 }
 function restore(){
 if(!keys.every(k=>object(row.snapshot[k])))throw Error('نسخة غير صالحة')
 if(!confirm('ستحلّ النسخة السحابية محلّ التقدم الموجود على هذا الجهاز. هل تتابع؟'))return
 const old=keys.map(k=>localStorage.getItem(k))
 try{keys.forEach(k=>localStorage.setItem(k,JSON.stringify(row.snapshot[k])))}
 catch{
 keys.forEach((k,i)=>{try{old[i]===null?localStorage.removeItem(k):localStorage.setItem(k,old[i])}catch{}})
 throw Error('لم تُستعد النسخة، لأن المتصفح رفض حفظها. تقدّمك الحالي كما هو.')
 }
 setMsg('استُعيد تقدّمك على هذا الجهاز. افتح الصفحة الرئيسية لتكمل. إذا كان الموقع مفتوحًا في تبويب آخر فأعد تحميله أولًا.')
 }
 return <main dir="rtl" lang="ar">
 <Head><title>حسابي | حكايا الصينية</title></Head>
 <style dangerouslySetInnerHTML={{__html:'body{background:#fbf6ec;color:#173f39;font:18px/1.8 Tahoma,Arial;margin:0}main{max-width:560px;margin:5vh auto;padding:24px}section{border-top:2px solid #d9c6a3;margin-top:24px;padding-top:16px}button,input{font:inherit;border-radius:12px;padding:10px 16px;margin:5px 0 5px 8px;border:1px solid #236055}input{box-sizing:border-box;width:100%}button{background:#174d45;color:white;cursor:pointer}button:disabled{opacity:.55}a{color:#884024}small{display:block}'}}/>
 <a href="/">حكايا 中文 · الرئيسية</a><h1>{user?"حسابي":"تسجيل الدخول"}</h1>
 <p>{user?'تُحفظ النسخة السحابية يدويًا.':'تقدر تتعلم دون حساب، أو تدخل لحفظ نسخة من تقدّمك.'}</p>
 {!user?<form onSubmit={e=>{e.preventDefault();run(async()=>{checked(await db.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:'https://hakaya-chinese.vercel.app/account/'}}));setMsg('استلمنا طلبك. افتح أحدث رابط في بريدك على جهاز الدراسة. تحقق من البريد المزعج إذا لم تجده.')})}}>
 <label>البريد الإلكتروني<input dir="ltr" type="email" autoComplete="email" placeholder="name@example.com" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <button disabled={!db||busy}>أرسل رابط دخول</button></form>:
 <section><b>{user.email}</b> <button disabled={busy} onClick={()=>run(async()=>{checked(await db.auth.signOut({scope:'local'}));setEmail('')})}>خروج</button>
 <p>احفظ فقط من جهازك الشخصي. تأكد أن التقدم الموجود على الجهاز يخصك.</p>
 <button disabled={busy} onClick={()=>run(load)}>جلب النسخة السحابية</button>
 {row!==undefined&&<button disabled={busy} onClick={()=>run(save)}>حفظ تقدم هذا الجهاز</button>}
 {row&&<><p>آخر حفظ {new Date(row.saved_at).toLocaleString('ar')}</p><button disabled={busy} onClick={()=>run(restore)}>استعادة على هذا الجهاز</button><button disabled={busy} onClick={()=>run(download)}>تنزيل ملف</button><button disabled={busy} onClick={()=>run(async()=>{if(confirm('حذف نسختك السحابية فقط؟')){checked(await table().delete().eq('language','zh').eq('revision',row.revision).select().single());setRow(null);setMsg('حُذفت النسخة السحابية')}})}>حذف النسخة السحابية</button></>}
 </section>}
 <p role="status" style={{fontWeight:700,color:"#81401b"}}>{busy?'لحظة من فضلك…':msg}</p>
 <small>تبقى الجلسة عند تحديث التبويب وتنتهي عند إغلاقه أو تسجيل الخروج. تُحفظ بياناتك محليًا حتى تختار نسخ تقدّمك ودفترك وكتاباتك وملاحظاتك إلى Supabase في ألمانيا.</small><section><a href="/#progress">النسخ والاستعادة على هذا الجهاز</a><small>تستطيع مواصلة التعلّم دون حساب.</small></section></main>
}

