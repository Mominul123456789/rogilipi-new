/* Doctor-only, local-first patient history. No auth tokens, attachments or API keys are synced. */
(function(root){'use strict';
const M='rogilipi_v9_patient_master',R='rogilipi_rx_v3_records',T='rogilipi_rx_v3_deleted',C='rogilipi_rx_v3_case_library',A='rogilipi_v10_24_short_patient_ids',D='rogilipi_rx_v3_draft',P='rogilipi_v6_purged_ids',B='rogilipi_history_sync_v1',DONE='rogilipi_history_completed_v1',REPORT='rogilipi_ai_reports_v1:';
const storage=()=>root.localStorage,plain=x=>x&&typeof x==='object'&&!Array.isArray(x),own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const read=(s,k,fallback)=>{const raw=s.getItem(k);return raw===null?fallback:JSON.parse(raw);};
const canonical=v=>JSON.stringify(v,(_k,x)=>plain(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const digest=async g=>Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(g))))).map(x=>x.toString(16).padStart(2,'0')).join('');
const pid=(r,isCase=false)=>isCase?r.data?.patientId:r.caseWorking?.patientId;
const groupFor=(r,isCase=false)=>pid(r,isCase)?'p:'+pid(r,isCase):(isCase?'c:':'r:')+r.id;
const aliasFor=k=>k.startsWith('rx:')?'r:'+k.slice(3):'p:'+k;
const aliasKey=g=>g.id.startsWith('r:')?'rx:'+g.id.slice(2):g.id.slice(2);
const empty=id=>({id,master:null,records:[],trash:[],cases:[],alias:'',reports:{}});
const sorted=a=>a.slice().sort((x,y)=>String(x.id).localeCompare(String(y.id)));
function collect(s){
 const master=read(s,M,{version:9,patients:{}}),records=read(s,R,[]),trash=read(s,T,[]),cases=read(s,C,[]),aliases=read(s,A,{}),purged=read(s,P,{});
 if(master.version!==9||!plain(master.patients)||![records,trash,cases].every(Array.isArray)||!plain(aliases)||!plain(purged))throw Error('Local History format invalid; no sync');
 const groups=new Map();const get=id=>{if(!groups.has(id))groups.set(id,empty(id));return groups.get(id);};
 for(const [id,r] of Object.entries(master.patients)){if(!plain(r)||r.id!==id)throw Error('Invalid patient ID');if(!own(purged,id))get('p:'+id).master=r;}
 for(const [name,rows] of [['records',records],['trash',trash],['cases',cases]])for(const r of rows){if(!plain(r)||typeof r.id!=='string'||!r.id)throw Error('Invalid local record');const id=groupFor(r,name==='cases');if(id.startsWith('p:')&&own(purged,id.slice(2)))continue;get(id)[name].push(r);}
 for(const [key,value] of Object.entries(aliases)){const id=aliasFor(key);if(groups.has(id))get(id).alias=value;}
 for(let i=0;i<s.length;i++){const k=s.key(i);if(!k?.startsWith(REPORT))continue;const encoded=k.slice(REPORT.length).split(':')[0],id='p:'+decodeURIComponent(encoded);if(own(purged,id.slice(2)))continue;get(id).reports[k]=read(s,k,null);}
 for(const g of groups.values()){g.records=sorted(g.records);g.trash=sorted(g.trash);g.cases=sorted(g.cases);}
 return groups;
}
function draftGroup(s){const d=read(s,D,null);if(!d)return '';const clinical=d.caseWorking?.patientId||d.caseWorking?.patientName||d.caseOriginal?.patientName||d.advice||d.followUp||d.medicines?.some(m=>m.name||m.cleanRule||m.entrySaved);return clinical?groupFor(d):'';}
function completed(g){return g?.master?.inbox==='completed'||!!g?.master?.completedAt;}
function markCompleted(s,g){if(!completed(g)||!g.id.startsWith('p:'))return;const map=read(s,DONE,{});if(!own(map,g.id)){Object.defineProperty(map,g.id,{value:true,enumerable:true});s.setItem(DONE,JSON.stringify(map));}}
function isCloudCompleted(id){try{return own(read(storage(),DONE,{}),'p:'+id);}catch{return false;}}
function baseline(s){const b=read(s,B,{});if(!plain(b))throw Error('Sync metadata invalid');return b;}
function setBase(s,id,x){const b=baseline(s);Object.defineProperty(b,id,{value:x,enumerable:true,configurable:true,writable:true});s.setItem(B,JSON.stringify(b));}
function apply(s,g){
 const original=collect(s),id=g.id;const purged=read(s,P,{});if(id.startsWith('p:')&&own(purged,id.slice(2)))throw Error('Deleted record; restore blocked');
 if(draftGroup(s)===id)throw Error('Active patient is open; close before restoring');
 const master=read(s,M,{version:9,patients:{}}),aliases=read(s,A,{}),changes=new Map();
 if(g.master){Object.defineProperty(master.patients,g.master.id,{value:g.master,writable:true,enumerable:true,configurable:true});}else if(id.startsWith('p:'))delete master.patients[id.slice(2)];
 changes.set(M,JSON.stringify(master));
 for(const [k,name] of [[R,'records'],[T,'trash'],[C,'cases']]){const rows=read(s,k,[]).filter(r=>groupFor(r,name==='cases')!==id);const incoming=g[name];const ids=new Set(rows.map(r=>r.id));if(incoming.some(r=>ids.has(r.id)))throw Error('Duplicate ID on another patient');changes.set(k,JSON.stringify([...rows,...incoming]));}
 const key=aliasKey(g);if(g.alias){if(Object.entries(aliases).some(([k,v])=>k!==key&&v===g.alias))throw Error('Smart ID conflict');Object.defineProperty(aliases,key,{value:g.alias,writable:true,enumerable:true,configurable:true});}else delete aliases[key];changes.set(A,JSON.stringify(aliases));
 for(const k of Object.keys(original.get(id)?.reports||{}))if(!own(g.reports,k))changes.set(k,null);
 for(const [k,v] of Object.entries(g.reports))changes.set(k,JSON.stringify(v));
 const before=new Map([...changes.keys()].map(k=>[k,s.getItem(k)])),done=[];
 try{for(const [k,v] of changes){if(v===null)s.removeItem(k);else s.setItem(k,v);done.push(k);}}
 catch(e){let failed=false;for(const k of done.reverse()){try{const v=before.get(k);if(v===null)s.removeItem(k);else s.setItem(k,v);}catch{failed=true;}}throw Error(failed?'Storage rollback incomplete; preserve cloud copy':'Local storage full; cloud copy retained');}
}
async function api(query='',body){const r=await root.fetch('/api/patient-history'+query,{cache:'no-store',credentials:'same-origin',...(body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});const v=await r.json();if(!r.ok)throw Error(v.error||'Cloud History unavailable');return v;}
let running=null,started=false;
const status=(msg)=>{const el=root.document?.getElementById('rlHistoryCloudStatus');if(el)el.textContent=msg;const warning=root.document?.getElementById('rlHistorySyncWarning');if(warning)warning.hidden=!(/Sync হয়নি|Sync বাকি/.test(msg));};
async function perform(restore){
 if(!root.navigator.onLine){status('☁ অফলাইন · স্থানীয় তথ্য থাকবে');return {ok:false};}
 let uploaded=0,downloaded=0,conflicts=0,pending=0,failures=0;const s=storage();
 try{
  status('☁ History Sync চলছে…');let local=collect(s),base=baseline(s),remote=new Map(),cursor=null;
  for(let i=0;;i++){if(i>=100)throw Error('History index limit; no data overwritten');const page=await api(cursor?'?after='+encodeURIComponent(cursor):'');if(!Array.isArray(page.rows))throw Error('Invalid cloud index');for(const row of page.rows){if(!/^[0-9a-f]{64}$/.test(row.key)||typeof row.rev!=='string'||remote.has(row.key))throw Error('Invalid cloud index');remote.set(row.key,row.rev);}if(!page.next)break;if(page.next===cursor)throw Error('Invalid cursor');cursor=page.next;}
  const initialEmpty=local.size===0&&!draftGroup(s);const allowPull=restore||initialEmpty;const remoteIds=new Set(),blocked=new Set(),pulls=[];const byKey=new Map(Object.entries(base).map(([id,v])=>[v.key,id]));
  for(const [key,rev] of remote){
   const known=byKey.get(key),b=known&&base[known];let g=known?local.get(known):null;
   if(known&&b.rev===rev&&g){remoteIds.add(known);continue;}
   const item=await api('?key='+encodeURIComponent(key));if(item.key!==key||!item.group||typeof item.group.id!=='string'||item.rev!==rev)throw Error('Cloud changed during read; retry');
   const cloud=item.group,id=cloud.id;markCompleted(s,cloud);if(known&&known!==id)throw Error('History identity mismatch');remoteIds.add(id);g=local.get(id);const previous=base[id],cd=await digest(cloud),ld=g?await digest(g):null;
   if(ld===cd){setBase(s,id,{key,rev,digest:cd});base[id]={key,rev,digest:cd};continue;}
   // A missing local record may be restored. Existing differing records need a matching prior digest.
   if(g&&(!previous||ld!==previous.digest||previous.key!==key)){conflicts++;blocked.add(id);continue;}
   if(!allowPull||draftGroup(s)===id){pending++;blocked.add(id);continue;}
   pulls.push({id,g,cloud,key,rev,cd});
  }
  // If an existing cloud record vanishes, do not silently recreate it or lose local data.
  for(const [id,b] of Object.entries(base))if(!remote.has(b.key)){blocked.add(id);if(local.has(id))conflicts++;}
  // Apply all fetched groups synchronously and immediately reload before the controller can write stale arrays.
  for(const {id,g,cloud,key,rev,cd} of pulls){try{const fresh=collect(s).get(id);if((fresh?canonical(fresh):null)!==(g?canonical(g):null))throw Error('Local changed during sync');apply(s,cloud);downloaded++;setBase(s,id,{key,rev,digest:cd});base[id]={key,rev,digest:cd};}catch{failures++;blocked.add(id);}}
  // Reload before further writes if cloud records changed: the Rx controller caches its arrays.
  if(downloaded){s.setItem('rogilipi_history_restore_epoch',root.crypto.randomUUID());status(`☁ ${downloaded}টি History উদ্ধার হয়েছে · পেজ আবার খুলছে`);root.location.reload();return {ok:false,reloading:true,downloaded};}
  for(const [id,g] of local){if(blocked.has(id))continue;const b=base[id],d=await digest(g);if(b&&d===b.digest)continue;
   if(!b&&remoteIds.has(id)){conflicts++;continue;}
   try{const fresh=collect(s).get(id);if(!fresh||canonical(fresh)!==canonical(g)){pending++;continue;}const result=await api('',{expected:b?.rev??null,group:g});if(result.ok!==true||!result.key||!result.rev)throw Error('Cloud acknowledgment missing');setBase(s,id,{key:result.key,rev:result.rev,digest:d});markCompleted(s,g);uploaded++;}catch{failures++;}
  }
  const ok=conflicts+pending+failures===0;
  status(ok?`☁ History Sync ✓${uploaded?' · '+uploaded+'টি সেভ':''}`:`☁ Sync বাকি · দ্বন্দ্ব ${conflicts} · উদ্ধার ${pending} · ব্যর্থ ${failures}`);
  return {ok,uploaded,downloaded,conflicts,pending,failures};
 }catch{if(downloaded){try{s.setItem('rogilipi_history_restore_epoch',root.crypto.randomUUID());}catch{}root.location.reload();return {ok:false,reloading:true};}status('☁ Sync হয়নি · লগইন / SQL / Key / সংযোগ যাচাই করুন');return {ok:false};}
}
function sync(restore=false){if(running)return running;const task=()=>perform(restore);running=(root.navigator.locks?root.navigator.locks.request('rl-patient-history-sync',task):task()).catch(()=>{status('☁ Sync হয়নি · আবার চেষ্টা করুন');return {ok:false};}).finally(()=>{running=null;});return running;}
function start(){if(started)return;started=true;const host=root.document.querySelector('.rl-top-menu .rl-rule-pop')||root.document.querySelector('.statusbar');if(host){const span=root.document.createElement('span');span.id='rlHistoryCloudStatus';span.className='tiny muted';span.setAttribute('role','status');const b=root.document.createElement('button');b.type='button';b.className='button button-small button-line';b.textContent='☁ History Sync / Restore';b.onclick=async()=>{if(!root.confirm('Cloud History Sync করবেন? একই রোগীর ভিন্ন তথ্য বা খোলা প্রেসক্রিপশন ওভাররাইট হবে না।'))return;await sync(true);};host.append(span,b);}void sync();root.addEventListener('online',()=>void sync());root.setInterval(()=>{if(!root.document.hidden)void sync();},30000);}
root.RogilipiCloudHistory={sync,start,collect,apply,digest,groupFor,isCloudCompleted};
})(typeof window==='undefined'?globalThis:window);
