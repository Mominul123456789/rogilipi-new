/* Rogilipi V8 device storage: cases, recoverable trash, no remote upload.
   IMPORTANT: IndexedDB on a shared/compromised device is not an encrypted clinical EHR. */
(()=>{
 'use strict';
 const DB_NAME='rogilipi-case-taking-device-drafts';
 let connection;
 function db(){
  if(!('indexedDB' in window))return Promise.reject(new Error('IndexedDB unavailable'));
  if(!connection)connection=new Promise((resolve,reject)=>{
   const req=indexedDB.open(DB_NAME,2);
   req.onupgradeneeded=()=>{
    const database=req.result;
    for(const store of ['cases','trash']){
     if(!database.objectStoreNames.contains(store)){
      const s=database.createObjectStore(store,{keyPath:'id'});s.createIndex('updatedAt','updatedAt');
     }
    }
   };
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(req.error||new Error('Cannot open IndexedDB'));
  });
  return connection;
 }
 async function transaction(storeNames,mode,operation){
  const database=await db();
  return new Promise((resolve,reject)=>{
   const tx=database.transaction(storeNames,mode);
   let returned;
   try{returned=operation(tx);}catch(err){try{tx.abort();}catch{}reject(err);return;}
   tx.oncomplete=()=>resolve(returned?.result);
   tx.onerror=()=>reject(tx.error||new Error('Device draft operation failed'));
   tx.onabort=()=>reject(tx.error||new Error('Device draft operation cancelled'));
  });
 }
 const op=(name,mode,fn)=>transaction([name],mode,tx=>fn(tx.objectStore(name)));
 const info=({id,patient,selected,updatedAt,mode,deletedAt})=>({id,updatedAt,deletedAt,mode,patientName:patient?.name?.trim()||'নামহীন কেস',selectedCount:selected?.length||0});
 window.RogilipiDrafts={
  save:data=>op('cases','readwrite',s=>s.put(data)),
  get:id=>op('cases','readonly',s=>s.get(id)),
  remove:id=>op('cases','readwrite',s=>s.delete(id)), // backward compatibility; UI uses trash()
  list:async()=>((await op('cases','readonly',s=>s.getAll()))||[]).map(info).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)),
  trash:id=>transaction(['cases','trash'],'readwrite',tx=>{
   const source=tx.objectStore('cases'),bin=tx.objectStore('trash'),req=source.get(id);
   req.onsuccess=()=>{if(!req.result)return;bin.put({...req.result,deletedAt:new Date().toISOString()});source.delete(id);};
  }),
  trashList:async()=>((await op('trash','readonly',s=>s.getAll()))||[]).map(info).sort((a,b)=>b.deletedAt.localeCompare(a.deletedAt)),
  restore:id=>transaction(['cases','trash'],'readwrite',tx=>{
   const source=tx.objectStore('trash'),active=tx.objectStore('cases'),req=source.get(id);
   req.onsuccess=()=>{if(!req.result)return;const {deletedAt,...data}=req.result;active.put({...data,updatedAt:new Date().toISOString()});source.delete(id);};
  }),
  permanentlyDelete:id=>op('trash','readwrite',s=>s.delete(id))
 };
})();
