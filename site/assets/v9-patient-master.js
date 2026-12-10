/* Rogilipi V9: one browser-local patient record with visits + doctor case inbox.
   Not a cloud EHR. Do not store attachments or API credentials in localStorage. */
(function(root){
  'use strict';
  const KEY='rogilipi_v9_patient_master';
  const historyRestoreEpoch=root.localStorage.getItem('rogilipi_history_restore_epoch');
  const purgeEpoch=root.localStorage.getItem('rogilipi_v6_purged_ids');
  const MAX_VISITS=150;
  const copy=v=>JSON.parse(JSON.stringify(v));
  const makeId=()=>root.crypto?.randomUUID?.()||'rl-'+Date.now()+'-'+Math.random().toString(36).slice(2,9);
  const strip=s=>String(s??'').trim();
  const cleanSnapshot=value=>{
    const s=value&&typeof value==='object'?copy(value):{};
    // Uploaded patient documents remain in the case IndexedDB, never localStorage.
    s.files=(s.files||[]).map(f=>({id:f.id,name:f.name,type:f.type,reportType:f.reportType,reportDate:f.reportDate,note:f.note,size:f.size}));
    s.fileTrash=[];
    if(s.hybrid){delete s.hybrid.remoteConsent;delete s.hybrid.conversation;delete s.hybrid.loading;}
    return s;
  };
  function load(){
    try{const value=JSON.parse(root.localStorage.getItem(KEY)||'null');
      return value&&value.version===9&&typeof value.patients==='object'&&value.patients?value:{version:9,patients:{}};
    }catch{return {version:9,patients:{}};}
  }
  function save(value){try{if(root.localStorage.getItem('rogilipi_history_restore_epoch')!==historyRestoreEpoch||root.localStorage.getItem('rogilipi_v6_purged_ids')!==purgeEpoch)return false;root.localStorage.setItem(KEY,JSON.stringify(value));return true}catch{return false}}
  function list(){return Object.values(load().patients).filter(x=>!x.deletedAt).sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))).map(copy)}
  function get(id){const x=load().patients[strip(id)];return x&&!x.deletedAt?copy(x):null}
  function isSafeId(id){return Boolean(strip(id))&&strip(id).length<=90&&!/[<>]/.test(strip(id))&&!Object.prototype.hasOwnProperty.call(Object.prototype,strip(id))&&!['prototype'].includes(strip(id))}
  function purged(id){const raw=root.localStorage.getItem('rogilipi_v6_purged_ids');return raw!==null&&Object.prototype.hasOwnProperty.call(JSON.parse(raw),id);}
  function submit(input){
    const now=new Date().toISOString();
    const patientId=strip(input?.patientId||input?.snapshot?.patient?.patientId);
    if(purged(patientId)||purged('draft:'+input?.snapshot?.id))throw Error('স্থায়ীভাবে ডিলেট করা কেস আবার যুক্ত করা যাবে না।');
    if(!isSafeId(patientId))throw Error('একটি রোগী আইডি প্রয়োজন।');
    const data=load();const prev=data.patients[patientId];
    if(prev?.deletedAt)throw Error('এই রোগীলিপি Recycle Bin-এ আছে। আগে Restore করুন।');
    const record={id:patientId,patient:copy(input.snapshot?.patient||{}),current:cleanSnapshot(input.snapshot),labels:copy(input.labels||{}),summary:String(input.summary||''),rxCase:copy(input.rxCase||{}),files:copy((input.snapshot?.files||[]).map(f=>({name:f.name,reportType:f.reportType,reportDate:f.reportDate,note:f.note,size:f.size}))),updatedAt:now,createdAt:prev?.createdAt||now,visits:prev?.visits||[],removedVisits:prev?.removedVisits||[],edits:prev?.edits||[],inbox:prev?.completedAt||prev?.inbox==='completed'?'completed':'new',...(prev?.completedAt?{completedAt:prev.completedAt}: {})};
    const visit={id:makeId(),date:strip(input.snapshot?.patient?.visitDate)||now.slice(0,10),submittedAt:now,complaints:(input.labels?.selected||[]).join(' · '),labels:copy(input.labels||{}),snapshot:cleanSnapshot(input.snapshot)};
    const sameDraftIndex=record.visits.findIndex(v=>v.snapshot?.id===visit.snapshot?.id);
    if(sameDraftIndex>=0)record.visits[sameDraftIndex]=visit;
    else {if(record.visits.length>=MAX_VISITS)throw Error('এই রোগীর স্থানীয় ১৫০ ভিজিটের সীমা পূর্ণ। পুরোনো রেকর্ড সরানো হয়নি; ব্যাকআপ ও নিরাপদ স্থানান্তর প্রয়োজন।');record.visits=[...record.visits,visit];}
    record.summary=caseText(record);
    record.rxCase={...caseForRx(record),doctorNote:prev?.rxCase?.doctorNote||record.rxCase?.doctorNote||''};
    data.patients[patientId]=record;
    if(!save(data))throw Error('ডিভাইসের স্টোরেজ পূর্ণ অথবা অনুমতি নেই। ব্যাকআপ করুন।');
    return copy(record);
  }
  // Edit from the Prescription Page: replace the SAME submitted snapshot/visit,
  // never create a new patient or visit, and never change the inbox status.
  function replaceCurrentCase(id,input){
    const previous=get(id);
    if(!previous)throw Error('মূল রোগীলিপি পাওয়া যায়নি।');
    const next=input?.snapshot;
    if(!next||String(next.patient?.patientId||'')!==id)throw Error('সম্পাদিত কেসের Patient ID আগেরটির সঙ্গে মিলছে না।');
    const labels=input?.labels||previous.labels;
    return modify(id,r=>{
      const oldSnapshotId=r.current?.id;
      const updated=cleanSnapshot(next);
      r.current=updated;
      r.patient=copy(updated.patient||{});
      r.labels=copy(labels);
      r.files=copy((next.files||[]).map(f=>({id:f.id,name:f.name,type:f.type,reportType:f.reportType,reportDate:f.reportDate,note:f.note,size:f.size})));
      const match=r.visits.findIndex(v=>v.snapshot?.id===oldSnapshotId);
      const target=match>=0?match:r.visits.length-1;
      if(target>=0){
        r.visits[target].snapshot=copy(updated);
        r.visits[target].labels=copy(labels);
        r.visits[target].complaints=(labels.selected||[]).join(' · ');
        r.visits[target].date=String(updated.patient?.visitDate||r.visits[target].date||'');
      }
      r.summary=caseText(r);
      r.rxCase={...caseForRx(r),doctorNote:previous.rxCase?.doctorNote||''};
      r.edits.push({at:new Date().toISOString(),kind:'case-taking-correction',previousSnapshot:copy(previous.current),previousLabels:copy(previous.labels)});
      r.edits=r.edits.slice(-300);
      // DO NOT change r.inbox: finalized visits stay Completed unless a new visit is submitted.
    });
  }
  function modify(id,fn){if(purged(id))throw Error('স্থায়ী ডিলেটের জন্য চিহ্নিত কেস পরিবর্তন করা যাবে না।');const d=load(),r=d.patients[id];if(!r||r.deletedAt)return null;fn(r);r.updatedAt=new Date().toISOString();if(!save(d))throw Error('সংশোধন সেভ হয়নি।');return copy(r)}
  const getField=(s,section,group,key)=>section==='complaints'?s.complaints?.[group]?.[key]:section==='hybrid'?s.hybrid?.answers?.[key]:s[section]?.[key];
  function setField(s,section,group,key,value){
    if(!['patient','complaints','physical','menstrual','mental','hybrid'].includes(section)||!key||key==='__proto__'||key==='constructor'||key==='prototype'||(section==='patient'&&key==='patientId'))throw Error('Patient ID পরিবর্তন আলাদা যাচাই ছাড়া অনুমোদিত নয়।');
    let into;
    if(section==='complaints'){if(!s.complaints||typeof s.complaints!=='object')s.complaints={};if(!s.complaints[group])s.complaints[group]={};into=s.complaints[group];}
    else if(section==='hybrid'){if(!s.hybrid)s.hybrid={};if(!s.hybrid.answers)s.hybrid.answers={};into=s.hybrid.answers;}
    else {if(!s[section]||typeof s[section]!=='object')s[section]={};into=s[section];}
    into[key]=String(value||'').slice(0,5000);
  }
  function editAnswer(id,section,group,key,value){return modify(id,r=>{
    const before=getField(r.current,section,group,key);
    setField(r.current,section,group,key,value);
    if(r.visits?.length)setField(r.visits[r.visits.length-1].snapshot,section,group,key,value);
    if(section==='patient')r.patient=copy(r.current.patient);
    r.edits.push({at:new Date().toISOString(),kind:'answer',section,group,key,before:typeof before==='string'?before:'',after:String(value||'')});
    r.edits=r.edits.slice(-300);
    // Revised original answer is the active original; old value only in an audit log.
    r.summary=caseText(r);
    r.rxCase=caseForRx(r);
    if(r.inbox!=='completed'&&!r.completedAt)r.inbox='review';
  })}
  function editVisitAnswer(id,visitId,section,group,key,value){return modify(id,r=>{
    const idx=r.visits.findIndex(v=>v.id===visitId);if(idx<0)throw Error('পুরোনো ভিজিট পাওয়া যায়নি');
    const v=r.visits[idx],before=getField(v.snapshot,section,group,key);
    setField(v.snapshot,section,group,key,value);
    if(section==='patient'&&key==='visitDate')v.date=String(value||v.date);
    if(idx===r.visits.length-1){setField(r.current,section,group,key,value);if(section==='patient')r.patient=copy(r.current.patient);r.summary=caseText(r);r.rxCase=caseForRx(r);}
    r.edits.push({at:new Date().toISOString(),kind:'visit-answer',visitId,section,group,key,before:typeof before==='string'?before:'',after:String(value||'')});
    r.edits=r.edits.slice(-300);if(r.inbox!=='completed'&&!r.completedAt)r.inbox='review';
  });}
  function caseText(record){
    const lines=['রোগীলিপি — বর্তমান যাচাইকৃত উত্তর',record.patient?.name||record.id];
    const labels=record.labels?.questions||{};
    const c=record.current||{};
    for(const section of ['patient','complaints','physical','menstrual','mental']){
      const data=c[section];if(!data)continue;
      if(section==='complaints'){
        for(const [group,answers] of Object.entries(data)){
          for(const [key,v] of Object.entries(answers||{})){
            const text=Array.isArray(v)?v.join(', '):String(v??'');
            if(text.trim())lines.push(`${labels[group+':'+key]||group+' — '+key}: ${text}`);
          }
        }
      }else{
        for(const [key,v] of Object.entries(data)){
          const text=Array.isArray(v)?v.join(', '):String(v??'');
          if(text.trim())lines.push(`${labels[section+':'+key]||key}: ${text}`);
        }
      }
    }
    for(const [key,v] of Object.entries(c.hybrid?.answers||{})){
      const text=Array.isArray(v)?v.join(', '):String(v??'');
      if(text.trim())lines.push(`AI Follow-up — ${key}: ${text}`);
    }
    return lines.join('\n');
  }
  function caseForRx(record){
    const p=record.patient||{},s=record.current||{},choices=record.labels?.selected||[];
    const join=obj=>Object.entries(obj||{}).filter(([,v])=>v!==null&&v!==undefined&&String(v).trim()).map(([k,v])=>`${record.labels?.questions?.[k]||k}: ${Array.isArray(v)?v.join(', '):v}`).join(' · ');
    const heightFeet=Number(p.heightFeet||0),heightInches=Number(p.heightInches||0),totalInches=heightFeet*12+heightInches;
    const height=totalInches?`${heightFeet?heightFeet+'′ ':''}${heightInches?heightInches+'″':''}`.trim():'';
    const weight=String(p.weight||'');
    const bmi=totalInches&&Number(weight)>0?(Number(weight)/Math.pow(totalInches*0.0254,2)).toFixed(1):'';
    return {
      patientId:record.id,patientName:String(p.name||''),age:String(p.age||''),gender:String(p.gender||''),phone:String(p.phone||''),address:String(p.address||''),height,weight,bmi,contact:[p.phone,p.address].filter(Boolean).join(' · '),
      complaints:[choices.join(', '),p.opening].filter(Boolean).join(' — '),
      onset:join(Object.fromEntries(Object.entries(s.complaints||{}).flatMap(([group,fields])=>Object.entries(fields||{}).filter(([k])=>/duration|onset|time|frequency/i.test(k)).map(([k,v])=>[group+':'+k,v])))),
      location:join(Object.fromEntries(Object.entries(s.complaints||{}).flatMap(([group,fields])=>Object.entries(fields||{}).filter(([k])=>/location|sensation|side|place|feeling|radiates|spread/i.test(k)).map(([k,v])=>[group+':'+k,v])))),
      modalities:join(Object.fromEntries(Object.entries(s.complaints||{}).flatMap(([group,fields])=>Object.entries(fields||{}).filter(([k])=>/aggrav|amelior|modal|worse|better/i.test(k)).map(([k,v])=>[group+':'+k,v])))),
      concomitants:join(Object.fromEntries(Object.entries(s.complaints||{}).flatMap(([group,fields])=>Object.entries(fields||{}).filter(([k])=>/concomit|associated|linked/i.test(k)).map(([k,v])=>[group+':'+k,v])))),
      generals:join(s.physical),history:join({...s.mental,...s.menstrual}),tests:(record.files||[]).map(x=>x.name).join(', '),doctorNote:'',rawText:record.summary
    };
  }
  function visits(id){const r=get(id);return r?r.visits.map(v=>({...v,snapshot:undefined})):[]}
  function deleteVisit(id,visitId){return modify(id,r=>{const at=r.visits.findIndex(v=>v.id===visitId);if(at<0)throw Error('ভিজিট পাওয়া যায়নি');const removed=r.visits.splice(at,1)[0];r.removedVisits.push({...removed,deletedAt:new Date().toISOString()});r.edits.push({at:new Date().toISOString(),kind:'delete-visit',visitId});});}
  function restoreVisit(id,visitId){return modify(id,r=>{const at=r.removedVisits.findIndex(v=>v.id===visitId);if(at<0)throw Error('ভিজিট Recycle Bin-এ নেই');const restored=r.removedVisits.splice(at,1)[0];delete restored.deletedAt;r.visits.push(restored);r.visits.sort((a,b)=>String(a.submittedAt).localeCompare(String(b.submittedAt)));});}
  function updateRxCase(id,fields){return modify(id,r=>{
    const f=fields||{},patient=r.current?.patient||(r.current.patient={});
    const sync=(source,target)=>{if(f[source]!==undefined)patient[target]=String(f[source]||'').slice(0,500);};
    sync('patientName','name');sync('age','age');sync('gender','gender');sync('phone','phone');sync('address','address');sync('weight','weight');
    if(f.height!==undefined){const match=String(f.height||'').match(/(\d+(?:\.\d+)?)\s*(?:′|ft|feet|ফুট)?(?:\s*(\d+(?:\.\d+)?)\s*(?:″|in|inch|ইঞ্চি)?)?/i);if(match){patient.heightFeet=match[1]||'';patient.heightInches=match[2]||'';}}
    r.patient=copy(patient);r.rxCase={...r.rxCase,...copy(f)};if(r.inbox!=='completed'&&!r.completedAt)r.inbox='review';r.summary=caseText(r);r.edits.push({at:new Date().toISOString(),kind:'doctor-summary'});
  });}
  function syncReports(id,files){return modify(id,r=>{const clean=(files||[]).map(f=>({id:f.id,name:f.name,type:f.type,reportType:f.reportType,reportDate:f.reportDate,note:f.note,size:f.size}));r.files=clean;r.current.files=clean;r.rxCase.tests=clean.map(f=>f.name).join(', ');r.edits.push({at:new Date().toISOString(),kind:'report-sync'});});}
  function trashList(){return Object.values(load().patients).filter(r=>r.deletedAt).sort((a,b)=>String(b.deletedAt).localeCompare(String(a.deletedAt))).map(copy);}
  function deletePatient(id){return modify(id,r=>{r.deletedAt=new Date().toISOString();r.edits.push({at:r.deletedAt,kind:'delete-master'});});}
  function restorePatient(id){if(purged(id))throw Error('স্থায়ী ডিলেট করা কেস Restore করা যাবে না।');const d=load(),r=d.patients[id];if(!r||!r.deletedAt)return null;
    delete r.deletedAt;r.edits.push({at:new Date().toISOString(),kind:'restore-master'});r.updatedAt=new Date().toISOString();
    if(!save(d))throw Error('Restore সেভ হয়নি।');return copy(r);
  }
  function markReviewed(id){return modify(id,r=>{if(r.inbox!=='completed'&&!r.completedAt)r.inbox='review';});}
  function markCompleted(id){return modify(id,r=>{r.inbox='completed';r.completedAt=r.completedAt||new Date().toISOString();});}
  root.RogilipiMaster={list,get,trashList,deletePatient,restorePatient,submit,replaceCurrentCase,syncReports,editAnswer,editVisitAnswer,updateRxCase,markReviewed,markCompleted,deleteVisit,restoreVisit,caseText,caseForRx,visits,makeId};
})(window);
