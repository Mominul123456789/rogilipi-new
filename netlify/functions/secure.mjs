import * as history from './history-crypto.mjs';
import {createHmac,randomUUID,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
const env=()=>({url:process.env.SUPABASE_URL,key:process.env.SUPABASE_ANON_KEY,service:process.env.SUPABASE_SERVICE_ROLE_KEY,uid:process.env.ADMIN_UID,salt:process.env.INTAKE_RATE_SECRET});
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}});
const cookie=(req,name)=>(req.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||'';
const setCookie=(name,value,age)=>`${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
async function call(c,path,{token=c.key,method='GET',body,key=c.key,prefer='return=representation'}={}){const r=await fetch(c.url+path,{method,headers:{apikey:key,...((token===key&&/^sb_(secret|publishable)_/.test(key))?{}:{Authorization:'Bearer '+token}),'Content-Type':'application/json',Prefer:prefer},...(body===undefined?{}:{body:JSON.stringify(body)})});let data;try{data=await r.json()}catch{data=null}return {ok:r.ok,status:r.status,data,headers:r.headers};}
async function auth(c,token){if(!token||!c.uid)return null;try{const r=await call(c,'/auth/v1/user',{token});if(!r.ok||r.data.id!==c.uid)return null;const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());return claims.sub===c.uid&&claims.exp>Date.now()/1000&&['aal1','aal2'].includes(claims.aal)?r.data:null;}catch{return null;}}
async function body(req){const b=await req.text();if(Buffer.byteLength(b)>60000)throw Error('too large');return JSON.parse(b);}
const WEEK=7*24*60*60;
const rememberKey=c=>c.salt?createHmac('sha256',c.salt).update('rogilipi-admin-refresh-v4').digest():null;
function sealRemember(c,refresh,until){const key=rememberKey(c);if(!key||typeof refresh!=='string'||!refresh||refresh.length>2048)return '';const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);const ct=Buffer.concat([cipher.update(JSON.stringify({refresh,until,uid:c.uid}),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),ct]).toString('base64url');}
function readRemember(c,req){try{const key=rememberKey(c),raw=cookie(req,'__Host-rl-remember');if(!key||!raw||raw.length>4000)return null;const b=Buffer.from(raw,'base64url'),dec=createDecipheriv('aes-256-gcm',key,b.subarray(0,12));dec.setAuthTag(b.subarray(12,28));const data=JSON.parse(Buffer.concat([dec.update(b.subarray(28)),dec.final()]).toString());return data.uid===c.uid&&Number.isSafeInteger(data.until)&&data.until>Date.now()/1000&&typeof data.refresh==='string'?data:null;}catch{return null;}}
function sessionResponse(token,age,remember='',rememberAge=0){const h=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});h.append('Set-Cookie',setCookie('__Host-rl-admin',token,age));h.append('Set-Cookie',setCookie('__Host-rl-temp','',0));h.append('Set-Cookie',setCookie('__Host-rl-remember',remember,rememberAge));return new Response(JSON.stringify({ok:true,remembered:!!remember}),{headers:h});}
function tokenAge(token){const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());return Math.max(0,Math.min(3600,claims.exp-Math.floor(Date.now()/1000)));}
function sessionFrom(c,data,until){const now=Math.floor(Date.now()/1000),left=Math.max(0,until-now);if(until&&left<=0)return sessionResponse('',0);const remember=left?sealRemember(c,data.refresh_token,until):'';return sessionResponse(data.access_token,Math.min(tokenAge(data.access_token),left||3600),remember,remember?left:0);}
const str=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
function cleanCase(x){if(!x||typeof x!=='object')return null;const patient={name:str(x.name,150),age:str(x.age,30),gender:str(x.gender,40),phone:str(x.phone,80),address:str(x.address,300)};const complaint=str(x.complaint,250);const fields={};for(const k of ['duration','location','sensation','extension','aggravation','amelioration','concomitant','general','mental','history','other'])fields[k]=str(x[k],3000);const answers=Array.isArray(x.answers)?x.answers.slice(0,40).map(a=>({question:str(a?.question,400),answer:str(a?.answer,2000)})).filter(a=>a.question&&a.answer):[];return patient.name&&complaint&&Object.values(fields).some(Boolean)||patient.name&&complaint&&answers.length?{patient,complaint,fields,answers}:null;}
// Keep original case schema, not a flattened replacement intake. Reject invalid or excessive values rather than silently truncate answers.
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
const safeKey=k=>typeof k==='string'&&k.length>0&&k.length<=240&&!/[\x00-\x1f]/.test(k)&&!k.split(':').some(v=>['__proto__','prototype','constructor'].includes(v));
function textValue(x,max=12000){if(typeof x!=='string'||x.length>max)throw Error('Invalid text');return x;}
function answerMap(x){if(x===undefined)return {};if(!plain(x)||Object.keys(x).length>700)throw Error('Invalid answers');return Object.fromEntries(Object.entries(x).map(([k,v])=>{if(!safeKey(k))throw Error('Invalid key');return [k,Array.isArray(v)?(v.length<=200?v.map(a=>textValue(a)):(()=>{throw Error('Too many options')})()):textValue(v)];}));}
const idPattern=/^(?:[0-9]{1,2}:[0-9]{1,2}|custom-[a-z0-9-]{1,80})$/i;
function cleanSharedCase(b){try{
 const s=b.snapshot,l=b.labels;if(!plain(s)||!plain(l)||!plain(s.patient)||!Array.isArray(s.selected)||s.selected.length>190||!plain(s.complaints)||!Array.isArray(l.selected)||l.selected.length!==s.selected.length)return null;
 const selected=s.selected;if(new Set(selected).size!==selected.length||selected.some(id=>typeof id!=='string'||!idPattern.test(id)))return null;
 const patient=Object.fromEntries(['name','age','gender','phone','address','heightFeet','heightInches','weight','opening','visitDate'].map(k=>[k,textValue(s.patient[k]??'',k==='opening'?12000:500)]));
 const complaints=Object.fromEntries(selected.map(id=>[id,answerMap(s.complaints[id])])),physical=answerMap(s.physical),menstrual=answerMap(s.menstrual),mental=answerMap(s.mental);
 const customConditions=Object.fromEntries(selected.filter(id=>id.startsWith('custom-')).map(id=>[id,textValue(s.customConditions?.[id],160)]));
 const names=l.selected.map(x=>textValue(x,250));if(names.some(x=>!x.trim()))return null;
 const questions=answerMap(l.questions);if(Object.values(questions).some(v=>typeof v!=='string'))return null;
 const answers=answerMap(s.hybrid?.answers);const conversation=s.hybrid?.conversation;
 if(Array.isArray(conversation?.messages)){if(conversation.messages.length>400)return null;for(const [i,m] of conversation.messages.entries()){if(!['assistant','user'].includes(m?.role))continue;answers['conversation:'+i]=textValue(m.text);questions['hybrid:conversation:'+i]=m.role==='assistant'?'কথোপকথনের প্রশ্ন':'কথোপকথনের উত্তর';}}
 const filled=v=>Object.values(v).some(x=>Array.isArray(x)?x.some(a=>a.trim()):x.trim());
 if(!patient.name.trim()||(!selected.length&&!patient.opening.trim())||!(patient.opening.trim()||[...Object.values(complaints),physical,menstrual,mental,answers].some(filled)))return null;
 const generalModules=Array.isArray(s.generalModules)?s.generalModules.map(x=>textValue(x,100)):[];if(generalModules.length>100)return null;
 return {version:'shared-case-v1',patient,complaint:[names.join(', '),patient.opening].filter(Boolean).join(' — '),fields:{},answers:[],snapshot:{patient,selected,customConditions,complaints,physical,menstrual,mental,hybrid:{answers},generalModules,mode:'ai',files:[],fileTrash:[],fileConsent:false,step:0},labels:{selected:names,questions}};
 }catch{return null;}}
  function normalizePublicDigits(value){
    return String(value??'').replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  }
  function validPublicPhone(value){
    const raw=normalizePublicDigits(value).trim();
    if(!raw||raw.length>80||!/^[+\d\s()-]+$/.test(raw))return false;
    let phone=raw.replace(/[\s()-]/g,'');
    if(phone.startsWith('00'))phone='+'+phone.slice(2);
    if(/^8801\d{9}$/.test(phone))phone='+'+phone;
    if(phone.startsWith('+880'))return /^\+8801[3-9]\d{8}$/.test(phone);
    if(phone.startsWith('+'))return /^\+[1-9]\d{6,14}$/.test(phone);
    return /^01[3-9]\d{8}$/.test(phone);
  }
  function validPublicAge(value){
    const age=normalizePublicDigits(value).trim();
    if(age.length>80)return false;
    return /^(?:নবজাতক|newborn)$/i.test(age)||/^(?:(?:প্রায়|প্রায়|about)\s*)?(?:\d+(?:[.,]\d+)?\s*(?:বছর|মাস|দিন|সপ্তাহ|ঘণ্টা|hours?|years?|yrs?|months?|mos?|days?|weeks?|wks?)?\s*){1,3}$/i.test(age);
  }
  function publicRequiredKeys(patient,selectedCount,clinicalCount,consent){
    const p=patient||{}, issues=[];
    if(!/\p{L}/u.test(String(p.name??'').trim()))issues.push('name');
    if(!validPublicAge(p.age))issues.push('age');
    if(!['নারী','পুরুষ','অন্যান্য','উল্লেখ করতে চাই না'].includes(p.gender))issues.push('gender');
    if(!validPublicPhone(p.phone))issues.push('phone');
    if(!/[\p{L}\p{N}]/u.test(String(p.opening??''))&&!(selectedCount>0&&clinicalCount>0))issues.push('chief');
    if(consent!==true)issues.push('consent');
    return issues;
  }
function publicPayloadClinicalCount(s){
  const maps=[...Object.values(s?.complaints||{}),s?.physical,s?.menstrual,s?.mental,s?.hybrid?.answers];
  return maps.reduce((n,m)=>n+(m?Object.values(m).filter(v=>Array.isArray(v)?v.some(a=>String(a).trim()):String(v??'').trim()).length:0),0);
}
export default async(req,context)=>{const c=env();if(!c.url||!c.key||!c.uid)return json({error:'সার্ভার সেটআপ সম্পন্ন হয়নি।'},503);const url=new URL(req.url),action=url.pathname.split('/').filter(Boolean).at(-1);const method=req.method;const admin=cookie(req,'__Host-rl-admin');
 // All mutations require same-origin browser request; no cross-origin CORS.
 if(method==='POST'&&req.headers.get('origin')!==url.origin)return json({error:'Invalid origin'},403);
 try{
 if(action==='login'&&method==='POST'){const b=await body(req);const r=await call(c,'/auth/v1/token?grant_type=password',{method:'POST',body:{email:str(b.email,254),password:typeof b.password==='string'?b.password.slice(0,1024):''}});const token=r.data?.access_token;if(!r.ok||r.data?.user?.id!==c.uid||!await auth(c,token))return json({error:'লগইন ব্যর্থ'},401);return sessionFrom(c,r.data,b.remember===false?0:Math.floor(Date.now()/1000)+WEEK);}
 if(action==='session'&&method==='POST'){const saved=readRemember(c,req);if(admin&&await auth(c,admin)&&tokenAge(admin)>300)return json({ok:true});if(!saved)return json({error:'আবার লগইন করুন'},401);const r=await call(c,'/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:saved.refresh}});if(!r.ok||r.data?.user?.id!==c.uid||!await auth(c,r.data?.access_token))return json({error:'আবার লগইন করুন'},401);return sessionFrom(c,r.data,saved.until);}
 if(action==='recover'&&method==='POST'){const b=await body(req);const email=str(b.email,254);if(!email||!email.includes('@'))return json({error:'সঠিক ইমেইল দিন'},400);const redirect=new URL('/login/',url.origin).href;const r=await call(c,'/auth/v1/recover?redirect_to='+encodeURIComponent(redirect),{method:'POST',body:{email}});if(r.status===429)return json({error:'কিছুক্ষণ পরে আবার চেষ্টা করুন'},429);if(!r.ok)return json({error:'রিকভারি অনুরোধ সম্পন্ন হয়নি'},503);return json({ok:true});}
 if(action==='reset-password'&&method==='POST'){const b=await body(req);const hash=str(b.tokenHash,2048),password=typeof b.password==='string'?b.password:'';if(!hash||password.length<12||password.length>1024)return json({error:'রিকভারি লিংক ও অন্তত ১২ অক্ষরের পাসওয়ার্ড প্রয়োজন'},400);const r=await call(c,'/auth/v1/verify',{method:'POST',body:{token_hash:hash,type:'recovery'}});const token=r.data?.access_token;if(!r.ok||!await auth(c,token))return json({error:'রিকভারি লিংক বৈধ নয়'},401);const updated=await call(c,'/auth/v1/user',{method:'PUT',token,body:{password}});if(!updated.ok)return json({error:'পাসওয়ার্ড পরিবর্তন হয়নি'},400);await call(c,'/auth/v1/logout',{method:'POST',token,body:{}});return sessionResponse('',0);}
 if(action==='logout'&&method==='POST'){try{let token=admin;if(!await auth(c,token)){const saved=readRemember(c,req);if(saved){const refreshed=await call(c,'/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:saved.refresh}});token=refreshed.ok&&refreshed.data?.user?.id===c.uid?refreshed.data.access_token:'';}}if(token&&await auth(c,token))await call(c,'/auth/v1/logout',{method:'POST',token,body:{}});}catch{}return sessionResponse('',0);}
 if(action==='submit'&&method==='POST'){if(!c.service||!c.salt||!context.ip)return json({error:'কেস গ্রহণের সেটআপ বাকি'},503);const b=await body(req),payload=b.version==='shared-case-v1'?cleanSharedCase(b):cleanCase(b);if(!payload)return json({error:'নাম, রোগ ও লক্ষণ লিখুন'},400);if(b.consent!==true)return json({error:'তথ্য পাঠানোর সম্মতি প্রয়োজন'},400);if(b.formPolicy==='required-identity-v2'){if(b.version!=='shared-case-v1'||publicRequiredKeys(payload.patient,payload.snapshot?.selected?.length||0,publicPayloadClinicalCount(payload.snapshot),b.consent).length)return json({error:'আবশ্যক রোগীর তথ্য সম্পূর্ণ করুন।'},400);}if(Buffer.byteLength(JSON.stringify(payload))>55000)return json({error:'কেসের তথ্য জমার সীমা অতিক্রম করেছে; কোনো উত্তর কাটা হয়নি।'},413);const id=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.requestId||'')?b.requestId:randomUUID();const ip=createHmac('sha256',c.salt).update(context.ip).digest('hex');const r=await call(c,'/rest/v1/rpc/rl_submit_case',{method:'POST',token:c.service,key:c.service,body:{p_id:id,p_ip:ip,p_payload:payload}});if(r.ok&&r.data===true)return json({ok:true,id});
 if(r.ok&&r.data===false)return json({error:'জমার সীমা অতিক্রম হয়েছে। পরে আবার চেষ্টা করুন।'},429);
 console.warn('RL_SUBMIT_DIAG',JSON.stringify({status:r.status,result:typeof r.data,code:/^(PGRST[0-9]{3}|[A-Z0-9]{5})$/.test(r.data?.code||'')?r.data.code:'none',keyType:c.service.startsWith('sb_secret_')?'secret':'legacy-or-other'}));
 return json({error:'সার্ভারে কেস সংরক্ষণ করা যায়নি। পরে আবার চেষ্টা করুন।'},503);}
 if(action==='permanent-delete'&&method==='POST'){
  const owner=await auth(c,admin);if(!owner)return json({error:'চিকিৎসকের লগইন প্রয়োজন।'},403);
  const b=await body(req),uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if(!Array.isArray(b.ids)||b.ids.length>150||b.ids.some(id=>typeof id!=='string'||!uuid.test(id))||typeof b.password!=='string'||!b.password||b.password.length>1024)return json({error:'সঠিক রেকর্ড ও পাসওয়ার্ড প্রয়োজন।'},400);
  if(!owner.email||!c.service)return json({error:'সার্ভার সেটআপ প্রয়োজন।'},503);
  const check=await call(c,'/auth/v1/token?grant_type=password',{method:'POST',body:{email:owner.email,password:b.password}});
  if(!check.ok||check.data?.user?.id!==c.uid||!await auth(c,check.data?.access_token))return json({error:'পাসওয়ার্ড যাচাই ব্যর্থ।'},401);
  const keys=history.config(process.env.RL_HISTORY_KEY);if(!keys)return json({error:'Cloud History key required before permanent deletion'},503);if(!history.groupId('p:'+String(b.patientId||'')))return json({error:'Patient ID required'},400);
  if(b.mode!==undefined&&!['case','patient'].includes(b.mode))return json({error:'Invalid delete mode'},400);
  if(b.mode==='patient'){
   // Full deletion is deliberately a separate RPC. Old clients and case-only deletes retain their guard.
   const ids=[...new Set(b.ids.map(id=>id.toLowerCase()))],pid=b.patientId;
   if(typeof pid!=='string'||(pid.startsWith('ONLINE-')&&!ids.includes(pid.slice(7).toLowerCase())))return json({error:'Patient/case identity mismatch'},400);
   const groups=[...new Set([history.indexKey(keys,c.uid,'p:'+pid),...ids.map(id=>history.indexKey(keys,c.uid,'p:ONLINE-'+id))])];
   const rows=await call(c,'/rest/v1/rl_patient_history?owner_id=eq.'+c.uid+'&group_key=in.('+groups.join(',')+')&select=group_key,revision,cipher',{token:c.service,key:c.service});
   if(!rows.ok||!Array.isArray(rows.data))return json({error:'Cloud history যাচাই হয়নি; কিছু মুছিনি।'},503);
   const expected=Object.fromEntries(groups.map(k=>[k,null]));
   try{for(const row of rows.data){if(!groups.includes(row.group_key)||!history.UUID.test(row.revision)||expected[row.group_key]!==null)throw Error('Invalid revision');const g=history.open(keys,c.uid,row);expected[row.group_key]=row.revision;const m=g.master;const snapshots=[m?.current,...(m?.visits||[]).map(v=>v.snapshot),...(m?.removedVisits||[]).map(v=>v.snapshot),...(m?.edits||[]).map(v=>v.previousSnapshot)];const linked=snapshots.map(x=>x?.id).filter(x=>typeof x==='string'&&history.UUID.test(x)).map(x=>x.toLowerCase());if(linked.some(id=>!ids.includes(id)))return json({error:'ক্লাউডে আরও কেস আছে; আগে History Sync / Restore করে পুনরায় চেষ্টা করুন।'},409);}}catch{return json({error:'Cloud history identity যাচাই হয়নি; কিছু মুছিনি।'},409);}
   const result=await call(c,'/rest/v1/rpc/rl_history_purge_patient_v2',{method:'POST',token:c.service,key:c.service,body:{p_owner:c.uid,p_ids:ids,p_expected:expected}});
   if(result.ok&&result.data===true)return json({ok:true});
   if(result.ok&&result.data===false)return json({error:'রেকর্ড পরিবর্তিত হয়েছে বা অন্য মালিকের রেকর্ড যুক্ত আছে; কিছু মুছিনি।'},409);
   return json({error:'স্থায়ী ডিলেট নিশ্চিত হয়নি; নতুন SQL migration প্রয়োজন।'},503);
  }
  const r=await call(c,'/rest/v1/rpc/rl_history_guard_delete',{method:'POST',token:c.service,key:c.service,body:{p_owner:c.uid,p_group:history.indexKey(keys,c.uid,'p:'+b.patientId),p_ids:[...new Set(b.ids)],p_related:[...new Set(b.ids)].map(id=>history.indexKey(keys,c.uid,'p:ONLINE-'+id))}});
  if(r.ok&&r.data===true)return json({ok:true});
  if(r.ok&&r.data===false)return json({error:'সংরক্ষিত এনক্রিপ্টেড চিকিৎসা রেকর্ড আছে; ডিলেট বন্ধ।'},409);
  return json({error:'স্থায়ী ডিলেট নিশ্চিত হয়নি; SQL migration পরীক্ষা করুন।'},503);
 }
 if(action==='offline-grant'&&method==='GET'){if(!await auth(c,admin))return json({error:'Admin login required'},403);return json({uid:c.uid,until:Date.now()+WEEK*1000});}
 if(action==='offline-record'&&method==='GET'){if(!await auth(c,admin))return json({error:'Admin login required'},403);const r=await call(c,'/rest/v1/rl_offline_records?select=id,record_id,salt,iv,cipher,created_at&order=created_at.desc&limit=50',{token:admin});return r.ok?json(r.data):json({error:'Encrypted backups unavailable; check V5 SQL setup'},503);}
 if(action==='offline-record'&&method==='POST'){
  if(!await auth(c,admin))return json({error:'Admin login required'},403);
  const raw=await req.text();if(Buffer.byteLength(raw)>250000)return json({error:'Record too large'},413);const b=JSON.parse(raw);
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const base64=(s,n)=>typeof s==='string'&&s.length<=n&&/^[A-Za-z0-9+/]+={0,2}$/.test(s)&&Buffer.from(s,'base64').toString('base64')===s;
  if(!uuid.test(b.id||'')||!uuid.test(b.recordId||'')||!base64(b.salt,24)||Buffer.from(b.salt,'base64').length!==16||!base64(b.iv,16)||Buffer.from(b.iv,'base64').length!==12||!base64(b.cipher,240024)||Buffer.from(b.cipher,'base64').length<17)return json({error:'Invalid encrypted record'},400);
  const row={id:b.id,record_id:b.recordId,owner_id:c.uid,salt:b.salt,iv:b.iv,cipher:b.cipher};
  const r=await call(c,'/rest/v1/rl_offline_records',{token:admin,method:'POST',body:row});
  if(r.ok)return json({ok:true,id:b.id});
  if(r.status===409){const existing=await call(c,'/rest/v1/rl_offline_records?select=id,record_id,salt&id=eq.'+b.id,{token:admin});if(existing.ok&&existing.data?.[0]?.id===b.id&&existing.data[0].record_id===b.recordId&&existing.data[0].salt===b.salt)return json({ok:true,id:b.id});}
  return json({error:'Encrypted backup not saved; check V5 SQL setup'},503);
 }
 if(action==='patient-history'&&(method==='GET'||method==='POST')){
  if(!await auth(c,admin))return json({error:'Admin login required'},403);
  const keys=history.config(process.env.RL_HISTORY_KEY);if(!keys||!c.service)return json({error:'Cloud History setup required'},503);
  const service={token:c.service,key:c.service};
  if(method==='GET'){
   const key=url.searchParams.get('key'),after=url.searchParams.get('after');
   if(key!==null){if(!history.HASH.test(key))return json({error:'Invalid history ID'},400);
    const r=await call(c,'/rest/v1/rl_patient_history?owner_id=eq.'+c.uid+'&group_key=eq.'+key+'&select=group_key,revision,cipher,completed',{...service});
    if(!r.ok)return json({error:'Cloud History unavailable'},503);if(!r.data?.length)return json({error:'Not found'},404);
    try{const row=r.data[0];return json({key:row.group_key,rev:row.revision,group:history.open(keys,c.uid,row)});}catch{return json({error:'History decryption failed; check original server key'},503);}
   }
   if(after!==null&&!history.HASH.test(after))return json({error:'Invalid cursor'},400);
   const r=await call(c,'/rest/v1/rl_patient_history?owner_id=eq.'+c.uid+'&select=group_key,revision&order=group_key.asc&limit=201'+(after?'&group_key=gt.'+after:''),service);
   if(!r.ok||!Array.isArray(r.data))return json({error:'Cloud History unavailable'},503);
   return json({rows:r.data.slice(0,200).map(x=>({key:x.group_key,rev:x.revision})),next:r.data.length>200?r.data[199].group_key:null});
  }
  if(Number(req.headers.get('content-length')||0)>750000)return json({error:'History too large'},413);
  const raw=await req.text();if(Buffer.byteLength(raw)>750000)return json({error:'History too large'},413);
  const b=JSON.parse(raw);if(b.expected!==null&&!history.UUID.test(b.expected||''))return json({error:'Invalid revision'},400);
  let group,done;try{group=history.validateGroup(b.group);done=history.completion(group);}catch{return json({error:'Invalid or oversized history; local copy retained'},400);}
  const key=history.indexKey(keys,c.uid,group.id),rev=randomUUID(),cipher=history.seal(keys,c.uid,key,rev,group);
  const r=await call(c,'/rest/v1/rpc/rl_history_write',{...service,method:'POST',body:{p_owner:c.uid,p_group:key,p_expected:b.expected,p_revision:rev,p_cipher:cipher,p_completed:done.completed,p_online:done.online}});
  if(r.ok&&r.data===true)return json({ok:true,key,rev});
  if(r.ok&&r.data===false)return json({error:'History conflict or protected record; local copy retained'},409);
  return json({error:'Cloud History not saved; check SQL setup'},503);
 }
 if(action==='complete-case'&&method==='POST'){
  if(!await auth(c,admin))return json({error:'Admin login required'},403);
  if(!c.service)return json({error:'Completion setup unavailable'},503);
  if(history.config(process.env.RL_HISTORY_KEY))return json({error:'Use atomic Cloud History save'},409);
  const b=await body(req);if(typeof b.id!=='string'||!/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(b.id))return json({error:'Invalid case ID'},400);
  const r=await call(c,'/rest/v1/rl_cases?id=eq.'+b.id+'&completed_at=is.null&select=id',{method:'PATCH',token:c.service,key:c.service,body:{completed_at:new Date().toISOString()}});
  if(!r.ok)return json({error:'Completion not saved; check SQL setup'},503);
  if(r.data?.length)return json({ok:true});
  const existing=await call(c,'/rest/v1/rl_cases?id=eq.'+b.id+'&completed_at=not.is.null&select=id',{token:admin});
  return existing.ok&&existing.data?.length?json({ok:true}):json({error:'Case not found'},404);
 }
 if(action==='cases-page'&&method==='GET'){
  if(!await auth(c,admin))return json({error:'Admin login required'},403);
  const raw=url.searchParams.get('page')||'0',page=Number(raw),q=(url.searchParams.get('q')||'').trim(),rawSize=url.searchParams.get('size')||'5',size=Number(rawSize);
  if(!/^\d{1,5}$/.test(raw)||!Number.isSafeInteger(page)||page>5000||!/^\d{1,3}$/.test(rawSize)||!Number.isSafeInteger(size)||size<1||size>100||q.length>100||! /^[\p{L}\p{M}\p{N} .+\-]*$/u.test(q))return json({error:'Invalid search'},400);
  const params=new URLSearchParams({select:'id,created_at,payload',order:'created_at.desc,id.desc',limit:String(size+1),offset:String(page*size),completed_at:'is.null'});
  if(q){ // Search identity, complaint/disease labels and structured case answers.
   const pattern='"*'+q.replace(/[\\%_*"(),]/g,m=>'\\'+m)+'*"';
   const fields=['payload->patient->>name','payload->patient->>phone','payload->patient->>address','payload->>complaint','payload->snapshot->>selected','payload->labels->>selected','payload->snapshot->patient->>name','payload->snapshot->patient->>phone','payload->snapshot->patient->>address','payload->snapshot->>complaints','payload->snapshot->>physical','payload->snapshot->>mental','payload->snapshot->>menstrual','payload->snapshot->>customConditions','payload->snapshot->patient->>opening'];
   params.set('or','('+fields.map(k=>k+'.ilike.'+pattern).join(',')+')');
  }
  const r=await call(c,'/rest/v1/rl_cases?'+params.toString(),{token:admin,prefer:'count=exact,return=representation'});
  const range=r.headers?.get?.('content-range')||'';const totalText=range.split('/').at(-1);const total=/^\d+$/.test(totalText||'')?Number(totalText):null;
  return r.ok&&Array.isArray(r.data)?json({rows:r.data.slice(0,size),hasNext:r.data.length>size,page,size,total}):json({error:'কেস লোড হয়নি'},503);
 }
 if(action==='cases'&&method==='GET'){if(!await auth(c,admin))return json({error:'Admin login required'},403);const r=await call(c,'/rest/v1/rl_cases?select=id,created_at,payload&completed_at=is.null&order=created_at.desc&limit=100',{token:admin});return r.ok?json(r.data):json({error:'কেস লোড হয়নি'},503);}
 return json({error:'Not found'},404);
 }catch{return json({error:'অনুরোধ সম্পন্ন হয়নি'},400);}
};
export {cleanCase,cleanSharedCase,auth,publicRequiredKeys};
