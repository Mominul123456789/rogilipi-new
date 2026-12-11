'use strict';
/* One Doctor-login Internal Inbox. Local and public submissions share one list;
   imported cloud cases are represented once by their ONLINE- master record. */
const host=document.getElementById('cases');
const status=document.getElementById('status');
const countNode=document.getElementById('pendingCount');
const form=document.getElementById('inboxSearchForm');
const queryNode=document.getElementById('inboxSearch');
const refreshNode=document.getElementById('refresh');
const logoutNode=document.getElementById('logout');
const pageSize=5,remoteBatchSize=50;
let localRows=[],remoteRows=[],remotePage=0,remoteMore=false,remoteTotal=0,page=0,busy=false,epoch=0,query='';
const mk=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const root=typeof window!=='undefined'?window:globalThis;
const master=()=>root.RogilipiMaster;
const search=()=>root.RogilipiPatientSearchV1024;
const fieldLabels={duration:'স্থায়িত্ব',location:'অবস্থান',sensation:'অনুভূতি',extension:'ছড়িয়ে যাওয়া',aggravation:'কীসে বাড়ে',amelioration:'কীসে কমে',concomitant:'সহযোগী লক্ষণ',general:'সাধারণ লক্ষণ',mental:'মানসিক লক্ষণ',history:'ইতিহাস',other:'অন্যান্য লক্ষণ'};
function importCase(row){
 const p=row.payload,patientId='ONLINE-'+row.id;
 if(master()?.get(patientId))return false;
 if(p.version==='shared-case-v1'){
  const snapshot={...p.snapshot,id:row.id,patient:{...p.snapshot.patient,patientId,visitDate:p.snapshot.patient.visitDate||row.created_at.slice(0,10)}};
  master().submit({patientId,snapshot,labels:p.labels});return true;
 }
 const complaint='remote',fields={},physical={},mental={},questionLabels={};
 for(const [k,v] of Object.entries(p.fields||{}))if(v){if(k==='general'){physical.generalNote=v;questionLabels['physical:generalNote']=fieldLabels[k];}else if(['mental','history'].includes(k)){mental[k]=v;questionLabels['mental:'+k]=fieldLabels[k];}else{const target=({location:'place',sensation:'feeling',aggravation:'worsePopular',amelioration:'betterPopular',concomitant:'associated',extension:'radiates',other:'ownWords'})[k]||k;fields[target]=v;questionLabels[complaint+':'+target]=fieldLabels[k]||k;}}
 for(const [i,a] of (p.answers||[]).entries()){fields['question:'+i]=a.answer;questionLabels[complaint+':question:'+i]=a.question;}
 const patient={...p.patient,patientId,opening:p.complaint,visitDate:row.created_at.slice(0,10)};
 master().submit({patientId,snapshot:{id:row.id,patient,selected:[complaint],customConditions:{remote:p.complaint},complaints:{remote:fields},physical,mental,menstrual:{},files:[]},labels:{selected:[p.complaint],questions:questionLabels}});return true;
}
root.RogilipiImportCase=importCase;
const clean=(v)=>String(v??'').trim();
const dateValue=(v)=>{const n=Date.parse(v||'');return Number.isFinite(n)?n:0;};
function localMatches(r,q){
 if(!q)return true;
 const p=r.patient||{},c=r.current||{};
 const values=[p.name,p.patientName,p.phone,p.contact,p.address,p.age,r.id,search()?.alias(r.id),r.summary,
  p.opening,(r.labels?.selected||[]).join(' '),JSON.stringify(c),JSON.stringify(r.rxCase||{})];
 return search()?.searchMatch(q,values)??values.join(' ').toLocaleLowerCase().includes(q.toLocaleLowerCase());
}
function getLocalRows(q){
 const rows=(master()?.list?.()||[]).filter(r=>!r.deletedAt&&!r.completedAt&&r.inbox!=='completed'&&!root.RogilipiCloudHistory?.isCloudCompleted?.(r.id)&&localMatches(r,q)).map(r=>({
  key:'local:'+r.id,kind:'local',id:r.id,date:r.updatedAt||r.createdAt||'',name:clean(r.patient?.name)||'নাম নেই',
  phone:clean(r.patient?.phone),complaint:[...(r.labels?.selected||[]),r.patient?.opening].filter(Boolean).join(' — ')||clean(r.summary)||'অভিযোগ উল্লেখ নেই',record:r
 })); return [...rows,...(root.RogilipiSubmittedRxRows?.(q)||[])];
}
function hiddenRemote(r){const id='ONLINE-'+r.id;return !!(master()?.trashList?.()||[]).some(p=>p.id===id)||!!root.RogilipiCloudHistory?.isCloudCompleted?.(id)||!!root.RogilipiPermanentDelete?.tombstone?.(root.localStorage,id);}
function getRemoteRows(){
 const localIds=new Set((master()?.list?.()||[]).map(r=>String(r.id||'')));
 return remoteRows.filter(r=>!localIds.has('ONLINE-'+r.id)&&!hiddenRemote(r)).map(r=>({
  key:'remote:'+r.id,kind:'remote',id:r.id,date:r.created_at||'',name:clean(r.payload?.patient?.name||r.payload?.snapshot?.patient?.name)||'নাম নেই',
  phone:clean(r.payload?.patient?.phone||r.payload?.snapshot?.patient?.phone),complaint:clean(r.payload?.complaint||(r.payload?.labels?.selected||[]).join(' · '))||'অভিযোগ উল্লেখ নেই',record:r
 }));
}
function allRows(){return [...localRows,...getRemoteRows()].sort((a,b)=>dateValue(b.date)-dateValue(a.date)||a.key.localeCompare(b.key));}
function updateCount(){
 const localIds=new Set(localRows.map(r=>r.id));const knownIds=new Set((master()?.list?.()||[]).map(r=>r.id));
 const excluded=remoteRows.filter(r=>knownIds.has('ONLINE-'+r.id)||hiddenRemote(r)).length;
 const total=localIds.size+Math.max(0,remoteTotal-excluded);
 countNode.textContent='অপেক্ষমাণ কেস: '+total.toLocaleString('en-US');
}
function rowNode(item){
 const card=mk('article');card.className='v6-online-row';
 const open=mk('button');open.type='button';open.className='v6-case-summary';
 const strong=mk('strong',item.name);const details=mk('small',[item.complaint,item.phone,item.date?new Date(item.date).toLocaleDateString('en-GB'):'' ,item.kind==='remote'?'Online':''].filter(Boolean).join(' · '));
 open.append(strong,details);open.addEventListener('click',()=>openCase(item));card.append(open);const actions=mk('div');actions.className='history-actions';for(const op of ['open','edit','delete']){const b=mk('button',op==='open'?'Open':op==='edit'?'Edit':'Delete');b.type='button';b.addEventListener('click',()=>openCase(item,op));actions.append(b);}card.append(actions);return card;
}
function render(){
 const rows=allRows(),start=page*pageSize,visible=rows.slice(start,start+pageSize);
 host.replaceChildren();for(const item of visible)host.append(rowNode(item));
 if(!visible.length){const empty=mk('p',query?'এই অনুসন্ধানে কোনো রোগী পাওয়া যায়নি।':'কোনো অপেক্ষমাণ Case নেই।');empty.className='empty';host.append(empty);}
 const prev=document.getElementById('inboxPrev'),next=document.getElementById('inboxNext'),pageLabel=document.getElementById('inboxPage');
 if(prev)prev.disabled=busy||page===0;
 if(next)next.disabled=busy||(!remoteMore&&start+pageSize>=rows.length);
 if(pageLabel)pageLabel.textContent='পৃষ্ঠা '+(page+1);
 updateCount();
}
async function fetchRemote(nextPage,searchText,reset,run=epoch){
 const params=new URLSearchParams({page:String(nextPage),size:String(remoteBatchSize)});
 if(searchText)params.set('q',searchText);
 const r=await fetch('/api/cases-page?'+params.toString(),{cache:'no-store',credentials:'same-origin'});
 if(r.status===403){location.replace('/login/');throw Error('চিকিৎসকের লগইন প্রয়োজন।');}
 const data=await r.json();if(!r.ok||!Array.isArray(data.rows))throw Error(data.error||'অনলাইন Case লোড হয়নি।');if(run!==epoch)return;
 remoteRows=reset?data.rows:data.rows.reduce((all,row)=>all.some(x=>x.id===row.id)?all:[...all,row],remoteRows);
 remotePage=nextPage+1;remoteMore=data.hasNext===true;remoteTotal=data.total!==null&&data.total!==undefined&&Number.isFinite(Number(data.total))?Number(data.total):remoteRows.length+(remoteMore?1:0);
}
async function load(searchText=query){
 const run=++epoch;busy=true;query=searchText;page=0;localRows=getLocalRows(query);remoteRows=[];remotePage=0;remoteMore=false;remoteTotal=0;
 status.textContent='কেস খোঁজা হচ্ছে…';render();
 try{await fetchRemote(0,String(query||'').normalize('NFKC').replace(/[০-৯]/g,c=>String('০১২৩৪৫৬৭৮৯'.indexOf(c))).replace(/[^\p{L}\p{M}\p{N} .+\-]/gu,' ').replace(/\s+/g,' ').trim(),true,run);if(run!==epoch)return;status.textContent='';}
 catch(e){if(run!==epoch)return;status.textContent='অনলাইন তালিকা লোড হয়নি: '+(e.message||'সংযোগ পরীক্ষা করুন।');}
 finally{if(run===epoch){busy=false;render();}}
}
async function next(){if(busy)return;const required=(page+2)*pageSize;const run=++epoch;busy=true;status.textContent='পরের Case লোড হচ্ছে…';render();
 try{while(remoteMore&&localRows.length+getRemoteRows().length<required){await fetchRemote(remotePage,String(query||'').normalize('NFKC').replace(/[০-৯]/g,c=>String('০১২৩৪৫৬৭৮৯'.indexOf(c))).replace(/[^\p{L}\p{M}\p{N} .+\-]/gu,' ').replace(/\s+/g,' ').trim(),false,run);if(run!==epoch)return;}}
 catch(e){status.textContent=e.message||'পরের পৃষ্ঠা লোড হয়নি।';}
 finally{if(run===epoch){busy=false;page++;render();status.textContent='';}}
}
function openCase(item,operation='open'){
 try{
  if(item.kind==='rx'){if(typeof root.RogilipiOpenPatient!=='function')throw Error('Prescription Workspace প্রস্তুত নয়।');root.RogilipiOpenPatient(item.patientId,operation,item.id);return;}
  let id=item.kind==='remote'?'ONLINE-'+item.id:item.id;
  if(item.kind==='remote'&&!master()?.get(id)){if(typeof root.RogilipiImportCase!=='function')throw Error('Case import module পাওয়া যায়নি।');root.RogilipiImportCase(item.record);}
  const record=master()?.get(id);if(!record)throw Error('রোগীর রেকর্ড পাওয়া যায়নি।');
  if(typeof root.RogilipiOpenPatient==='function'){root.RogilipiOpenPatient(id,operation);return;}
  if(operation!=='open')throw Error('প্রেসক্রিপশন Workspace প্রস্তুত নয়। পেজ রিফ্রেশ করুন।');
  const caseData=master().caseForRx(record);if(!caseData)throw Error('রোগীর Case Prescription Workspace-এ পাঠানো যায়নি।');
  sessionStorage.setItem('rogilipi_v4_pending_case',JSON.stringify({format:'rogilipi-v4-handoff',createdAt:Date.now(),caseData,mode:'inbox-open'}));
  location.assign('/prescription/?handoff='+Date.now()+'#import-case');
 }catch(e){status.textContent=e.message||'কেস খোলা যায়নি।';}
}
async function logout(){try{const r=await fetch('/api/logout',{method:'POST',credentials:'same-origin'});if(r.ok)location.replace('/login/');else status.textContent='লগআউট হয়নি।';}catch{status.textContent='লগআউট হয়নি।';}}
let liveTimer;queryNode?.addEventListener?.('input',()=>{clearTimeout(liveTimer);liveTimer=setTimeout(()=>void load(clean(queryNode.value)),250);});
form?.addEventListener?.('submit',e=>{e.preventDefault();if(liveTimer)clearTimeout(liveTimer);void load(clean(queryNode?.value));});
refreshNode?.addEventListener?.('click',()=>void load(clean(queryNode?.value)));
logoutNode?.addEventListener?.('click',()=>void logout());
document.getElementById('inboxPrev')?.addEventListener?.('click',()=>{if(!busy&&page>0){page--;render();}});
document.getElementById('inboxNext')?.addEventListener?.('click',()=>void next());
let historyEpoch=0;
async function refreshHistory(text,filter='all'){
 const run=++historyEpoch,host=document.getElementById('rlRemoteSearchResults'),q=clean(text).normalize('NFKC').replace(/[০-৯]/g,c=>String('০১২৩৪৫৬৭৮৯'.indexOf(c))).replace(/[^\p{L}\p{M}\p{N} .+\-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,100);
 if(!host||!q||filter==='completed'){if(host)host.replaceChildren();return;}
 host.replaceChildren(mk('p','অনলাইন কেস খোঁজা হচ্ছে…'));
 try{let current=0;const show=async()=>{const pageRun=run;const params=new URLSearchParams({q,page:String(current),size:'50'});const response=await fetch('/api/cases-page?'+params,{cache:'no-store',credentials:'same-origin'});if(!response.ok)throw Error('অনলাইন সার্চ পাওয়া যায়নি');const data=await response.json();if(pageRun!==historyEpoch||host!==document.getElementById('rlRemoteSearchResults'))return;
 const ids=new Set((master()?.list?.()||[]).map(p=>p.id));const matches=data.rows.filter(r=>!ids.has('ONLINE-'+r.id)&&!hiddenRemote(r));host.replaceChildren(mk('h3','অনলাইন অপেক্ষমাণ কেস — সার্চ ফলাফল'));
 for(const row of matches){const p=row.payload||{},identity=p.patient||p.snapshot?.patient||{};host.append(rowNode({kind:'remote',id:row.id,date:row.created_at,name:clean(identity.name)||'নাম নেই',phone:clean(identity.phone),complaint:clean(p.complaint||(p.labels?.selected||[]).join(' · ')),record:row}));}
 if(!matches.length)host.append(mk('p','এই পৃষ্ঠায় অতিরিক্ত অনলাইন ফলাফল নেই।'));if(current>0){const prev=mk('button','← আগের ফলাফল');prev.type='button';prev.addEventListener('click',()=>{current--;void show().catch(fail);});host.append(prev);}if(data.hasNext){const next=mk('button','পরের ফলাফল →');next.type='button';next.addEventListener('click',()=>{current++;void show().catch(fail);});host.append(next);}};
 const fail=()=>{if(run===historyEpoch&&host===document.getElementById('rlRemoteSearchResults'))host.replaceChildren(mk('p','অনলাইন সার্চ পাওয়া যায়নি। সংযোগ পরীক্ষা করুন।'));};await show().catch(fail);
 }catch{if(run===historyEpoch)host.replaceChildren(mk('p','অনলাইন সার্চ পাওয়া যায়নি।'));}
}
root.RogilipiInboxSearch={refresh:()=>load(query),refreshHistory};
void load('');
const inboxPanel=document.getElementById('doctorInternalInbox');
if(inboxPanel&&location.hash==='#inbox'){
 inboxPanel.open=true;
 inboxPanel.scrollIntoView?.({block:'start'});
}
