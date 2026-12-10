/* Rogilipi dated treatment records. Finalized entries can be corrected; recoverable Trash is available immediately. */
(function(root){
  'use strict';
  const DELETE_AFTER_DAYS=0;
  const STATUSES={active:'চলমান',completed:'সম্পন্ন',stopped:'বন্ধ',superseded:'প্রতিস্থাপিত'};
  const makeId=()=>root.crypto?.randomUUID?.()||`rx-entry-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
  const clone=value=>value==null?value:JSON.parse(JSON.stringify(value));
  const isoDate=value=>{const d=new Date(value||'');return Number.isFinite(d.getTime())?d.toISOString().slice(0,10):new Date().toISOString().slice(0,10)};
  const entryTime=e=>{const d=new Date(e?.finalizedAt||`${e?.date||''}T00:00:00`);return Number.isFinite(d.getTime())?d.getTime():Date.now()};
  function snapshotMedicine(med,entryId){
    const copy=clone(med)||{};
    copy.entrySaved=true;
    copy.deleted=false;
    copy.treatmentEntryId=entryId||copy.treatmentEntryId||null;
    copy.treatmentStatus=STATUSES[copy.treatmentStatus]?copy.treatmentStatus:(copy.review==='stop'?'stopped':'active');
    copy.statusLog=Array.isArray(copy.statusLog)?copy.statusLog:[];
    return copy;
  }
  function migrate(record){
    const meds=Array.isArray(record.medicines)?record.medicines:[];
    let entries=Array.isArray(record.treatmentEntries)?record.treatmentEntries.map(e=>({...e,medicineIds:Array.isArray(e.medicineIds)?e.medicineIds:[],medicineSnapshots:Array.isArray(e.medicineSnapshots)?e.medicineSnapshots.map(m=>clone(m)):[],deletedAt:e.deletedAt||null})):[];
    // Re-link saved medication objects to their dated records.
    for(const entry of entries){
      for(const med of meds) if(entry.medicineIds.includes(med.id)&&!med.treatmentEntryId)med.treatmentEntryId=entry.id;
    }
    // Convert legacy snapshots into dated treatment entries. Preserve the first
    // finalized copy of each medicine, even if the current legacy record changed it later.
    if(!entries.length&&Array.isArray(record.revisions)&&record.revisions.length){
      const seen=new Set();
      for(const rev of record.revisions.slice().sort((a,b)=>String(a.at).localeCompare(String(b.at)))){
        const newly=[],snapshots=[];
        for(const old of Array.isArray(rev.medicines)?rev.medicines:[]){
          if(!old?.id||seen.has(old.id))continue;
          seen.add(old.id);newly.push(old.id);
          snapshots.push(snapshotMedicine({...old,addedAt:old.addedAt||isoDate(rev.at),finalizedAt:old.finalizedAt||rev.at},null));
        }
        if(newly.length){
          const at=rev.at||`${isoDate(record.date)}T00:00:00.000Z`,id=makeId();
          const entry={id,date:isoDate(at),finalizedAt:at,doctor:rev.doctor||record.doctorSnapshot||null,patientSnapshot:clone(rev.patient||record.caseWorking||{}),medicineIds:newly,medicineSnapshots:[],advice:rev.advice||'',followUp:rev.followUp||'',deletedAt:null,legacyMigrated:true};
          entry.medicineSnapshots=snapshots.map(m=>({...m,treatmentEntryId:id}));
          entries.push(entry);
          for(const med of meds)if(newly.includes(med.id)){
            med.entrySaved=true;med.treatmentEntryId=id;med.finalizedAt=med.finalizedAt||at;med.addedAt=med.addedAt||isoDate(at);
            if(!STATUSES[med.treatmentStatus])med.treatmentStatus=med.review==='stop'?'stopped':'active';
            if(!Array.isArray(med.statusLog))med.statusLog=[];
          }
        }
      }
    }
    // Legacy saved items without revision snapshots are grouped by their saved date.
    const unassigned=meds.filter(m=>m&&(m.entrySaved||record.status==='final')&&!m.treatmentEntryId);
    const groups=new Map();
    for(const med of unassigned){const date=isoDate(med.addedAt||record.date||record.createdAt);if(!groups.has(date))groups.set(date,[]);groups.get(date).push(med);}
    for(const [date,group] of groups){
      const id=makeId(),at=group.map(m=>m.finalizedAt).filter(Boolean).sort()[0]||`${date}T00:00:00.000Z`;
      const entry={id,date,finalizedAt:at,doctor:record.doctorSnapshot||null,patientSnapshot:clone(record.caseWorking||{}),medicineIds:group.map(m=>m.id),medicineSnapshots:[],advice:'',followUp:'',deletedAt:null,legacyMigrated:true};
      entry.medicineSnapshots=group.map(m=>snapshotMedicine(m,id));entries.push(entry);
      for(const med of group){med.treatmentEntryId=id;}
    }
    // Normalize saved medicine metadata and ensure every dated record owns a
    // permanent snapshot of the medicine instructions.
    for(const med of meds){
      if(!med||!(med.entrySaved||record.status==='final'))continue;
      med.entrySaved=true;
      if(!STATUSES[med.treatmentStatus])med.treatmentStatus=med.review==='stop'?'stopped':'active';
      if(!Array.isArray(med.statusLog))med.statusLog=[];
      if(!med.treatmentEntryId){
        const date=isoDate(med.addedAt||record.date||record.createdAt);
        let entry=entries.find(e=>e.date===date&&!e.deletedAt);
        if(!entry){entry={id:makeId(),date,finalizedAt:med.finalizedAt||`${date}T00:00:00.000Z`,doctor:record.doctorSnapshot||null,medicineIds:[],medicineSnapshots:[],advice:'',followUp:'',deletedAt:null,legacyMigrated:true};entries.push(entry);}
        med.treatmentEntryId=entry.id;
      }
      const entry=entries.find(e=>e.id===med.treatmentEntryId);
      if(entry&&!entry.medicineIds.includes(med.id))entry.medicineIds.push(med.id);
      if(!med.finalizedAt)med.finalizedAt=entry?.finalizedAt||`${isoDate(med.addedAt||record.date)}T00:00:00.000Z`;
      if(!med.addedAt)med.addedAt=isoDate(med.finalizedAt);
    }
    for(const entry of entries){
      if(!entry.patientSnapshot)entry.patientSnapshot=clone(record.caseWorking||{});
      if(!Array.isArray(entry.medicineSnapshots))entry.medicineSnapshots=[];
      if(!entry.medicineSnapshots.length){
        entry.medicineSnapshots=entry.medicineIds.map(id=>meds.find(m=>m.id===id)).filter(Boolean).map(m=>snapshotMedicine(m,entry.id));
      }
      const snapshotIds=new Set(entry.medicineSnapshots.map(m=>m.id));
      for(const med of meds){
        if(entry.medicineIds.includes(med.id)&&!snapshotIds.has(med.id))entry.medicineSnapshots.push(snapshotMedicine(med,entry.id));
      }
      entry.medicineIds=[...new Set([...entry.medicineIds,...entry.medicineSnapshots.map(m=>m.id).filter(Boolean)])];
      entry.medicineSnapshots=entry.medicineSnapshots.map(m=>({...m,treatmentEntryId:entry.id,entrySaved:true}));
    }
    return entries.sort((a,b)=>entryTime(a)-entryTime(b));
  }
  function createEntry(record,doctor,now=new Date().toISOString()){
    const pending=(record.medicines||[]).filter(m=>m&&!m.entrySaved&&!m.deleted&&[m.name,m.cleanRule,m.potency,m.qty,m.qtyOther,m.other].some(v=>String(v||'').trim()));
    const advice=String(record.advice||'').trim(),followUp=String(record.followUp||'').trim();
    // Empty dated entries are permitted; this is not a medical completeness check.
    const id=makeId(),date=isoDate(now);
    for(const med of pending){
      med.entrySaved=true;med.serial=med.serial||((record.medicines||[]).filter(x=>x.entrySaved).length+1);
      med.addedAt=date;med.finalizedAt=now;med.treatmentEntryId=id;med.treatmentStatus='active';med.statusLog=[];
    }
    const entry={id,date,finalizedAt:now,doctor:doctor||null,patientSnapshot:clone(record.caseWorking||{}),medicineIds:pending.map(m=>m.id),medicineSnapshots:pending.map(m=>snapshotMedicine(m,id)),advice,followUp,deletedAt:null};
    record.treatmentEntries=Array.isArray(record.treatmentEntries)?record.treatmentEntries:[];
    record.treatmentEntries.push(entry);
    record.advice='';record.followUp='';record.followUpMode='';
    return entry;
  }
  function daysUntilDelete(entry,now=Date.now()){
    return 0;
  }
  function canDelete(entry,now=Date.now()){return Boolean(entry&&!entry.deletedAt&&daysUntilDelete(entry,now)===0);}
  function moveToTrash(entry,doctor,now=new Date().toISOString()){if(!canDelete(entry))return false;entry.deletedAt=now;entry.deletedBy=String(doctor||'Doctor');return true;}
  function restoreFromTrash(entry){if(!entry?.deletedAt)return false;delete entry.deletedAt;delete entry.deletedBy;return true;}
  function setStatus(med,status,doctor,now=new Date().toISOString()){
    if(!med?.entrySaved||!STATUSES[status]||med.treatmentStatus===status)return false;
    med.statusLog=Array.isArray(med.statusLog)?med.statusLog:[];
    med.statusLog.push({at:now,from:med.treatmentStatus||'active',to:status,doctor:String(doctor||'')});
    med.treatmentStatus=status;
    return true;
  }
  root.RogilipiPrescriptionRecords={DELETE_AFTER_DAYS,STATUSES,migrate,createEntry,daysUntilDelete,canDelete,moveToTrash,restoreFromTrash,setStatus,snapshotMedicine};
})(window);
