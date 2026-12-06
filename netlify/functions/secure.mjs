import {createHmac,randomUUID} from 'node:crypto';
const env=()=>({url:process.env.SUPABASE_URL,key:process.env.SUPABASE_ANON_KEY,service:process.env.SUPABASE_SERVICE_ROLE_KEY,uid:process.env.ADMIN_UID,salt:process.env.INTAKE_RATE_SECRET});
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}});
const cookie=(req,name)=>(req.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||'';
const setCookie=(name,value,age)=>`${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
async function call(c,path,{token=c.key,method='GET',body,key=c.key}={}){const r=await fetch(c.url+path,{method,headers:{apikey:key,...((token===key&&/^sb_(secret|publishable)_/.test(key))?{}:{Authorization:'Bearer '+token}),'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)})});let data;try{data=await r.json()}catch{data=null}return {ok:r.ok,status:r.status,data};}
async function auth(c,token){if(!token||!c.uid)return null;try{const r=await call(c,'/auth/v1/user',{token});if(!r.ok||r.data.id!==c.uid)return null;const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());return claims.sub===c.uid&&claims.exp>Date.now()/1000&&['aal1','aal2'].includes(claims.aal)?r.data:null;}catch{return null;}}
async function body(req){const b=await req.text();if(Buffer.byteLength(b)>60000)throw Error('too large');return JSON.parse(b);}
function sessionResponse(token,age){const h=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});h.append('Set-Cookie',setCookie('__Host-rl-admin',token,age));h.append('Set-Cookie',setCookie('__Host-rl-temp','',0));return new Response(JSON.stringify({ok:true}),{headers:h});}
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
export default async(req,context)=>{const c=env();if(!c.url||!c.key||!c.uid)return json({error:'সার্ভার সেটআপ সম্পন্ন হয়নি।'},503);const url=new URL(req.url),action=url.pathname.split('/').filter(Boolean).at(-1);const method=req.method;const admin=cookie(req,'__Host-rl-admin');
 // All mutations require same-origin browser request; no cross-origin CORS.
 if(method==='POST'&&req.headers.get('origin')!==url.origin)return json({error:'Invalid origin'},403);
 try{
 if(action==='login'&&method==='POST'){const b=await body(req);const r=await call(c,'/auth/v1/token?grant_type=password',{method:'POST',body:{email:str(b.email,254),password:typeof b.password==='string'?b.password.slice(0,1024):''}});const token=r.data?.access_token;if(!r.ok||r.data?.user?.id!==c.uid||!await auth(c,token))return json({error:'লগইন ব্যর্থ'},401);const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());return sessionResponse(token,Math.min(3600,Math.max(0,claims.exp-Math.floor(Date.now()/1000))));}
 if(action==='logout'&&method==='POST'){if(admin)await call(c,'/auth/v1/logout',{method:'POST',token:admin,body:{}});return sessionResponse('',0);}
 if(action==='submit'&&method==='POST'){if(!c.service||!c.salt||!context.ip)return json({error:'কেস গ্রহণের সেটআপ বাকি'},503);const b=await body(req),payload=b.version==='shared-case-v1'?cleanSharedCase(b):cleanCase(b);if(!payload)return json({error:'নাম, রোগ ও লক্ষণ লিখুন'},400);if(b.consent!==true)return json({error:'তথ্য পাঠানোর সম্মতি প্রয়োজন'},400);if(Buffer.byteLength(JSON.stringify(payload))>55000)return json({error:'কেসের তথ্য জমার সীমা অতিক্রম করেছে; কোনো উত্তর কাটা হয়নি।'},413);const id=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.requestId||'')?b.requestId:randomUUID();const ip=createHmac('sha256',c.salt).update(context.ip).digest('hex');const r=await call(c,'/rest/v1/rpc/rl_submit_case',{method:'POST',token:c.service,key:c.service,body:{p_id:id,p_ip:ip,p_payload:payload}});if(r.ok&&r.data===true)return json({ok:true,id});
 if(r.ok&&r.data===false)return json({error:'জমার সীমা অতিক্রম হয়েছে। পরে আবার চেষ্টা করুন।'},429);
 console.warn('RL_SUBMIT_DIAG',JSON.stringify({status:r.status,result:typeof r.data,code:/^(PGRST[0-9]{3}|[A-Z0-9]{5})$/.test(r.data?.code||'')?r.data.code:'none',keyType:c.service.startsWith('sb_secret_')?'secret':'legacy-or-other'}));
 return json({error:'সার্ভারে কেস সংরক্ষণ করা যায়নি। পরে আবার চেষ্টা করুন।'},503);}
 if(action==='cases'&&method==='GET'){if(!await auth(c,admin))return json({error:'Admin login required'},403);const r=await call(c,'/rest/v1/rl_cases?select=id,created_at,payload&order=created_at.desc&limit=100',{token:admin});return r.ok?json(r.data):json({error:'কেস লোড হয়নি'},503);}
 return json({error:'Not found'},404);
 }catch{return json({error:'অনুরোধ সম্পন্ন হয়নি'},400);}
};
export {cleanCase,cleanSharedCase,auth};
