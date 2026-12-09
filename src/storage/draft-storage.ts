/* Same DB, version, object stores and record format as V8. No network calls. */
namespace RogilipiDraftStorage {
  export interface DraftRecord {
    id: string; updatedAt: string; mode?: string; deletedAt?: string;
    patient?: {name?: string; [key: string]: unknown}; selected?: string[];
    [key: string]: unknown;
  }
  export interface DraftInfo {id:string;updatedAt:string;deletedAt?:string;mode?:string;patientName:string;selectedCount:number}
  type Store='cases'|'trash';
  export const DB_NAME='rogilipi-case-taking-device-drafts';
  let connection:Promise<IDBDatabase>|undefined;
  function db():Promise<IDBDatabase> {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB unavailable'));
    if (!connection) {
      const attempt=new Promise<IDBDatabase>((resolve,reject)=>{
        const req=indexedDB.open(DB_NAME,2);
        req.onupgradeneeded=()=>{for(const name of ['cases','trash'] as const){if(!req.result.objectStoreNames.contains(name)){req.result.createObjectStore(name,{keyPath:'id'}).createIndex('updatedAt','updatedAt');}}};
        req.onsuccess=()=>{const database=req.result;database.onversionchange=()=>{database.close();connection=undefined;};database.onclose=()=>{connection=undefined;};resolve(database);};
        req.onerror=()=>reject(req.error??new Error('Cannot open IndexedDB'));
        req.onblocked=()=>reject(new Error('Draft database is open in another tab'));
      });
      connection=attempt;
      void attempt.catch(()=>{if(connection===attempt)connection=undefined;});
    }
    return connection;
  }
  async function transaction<T>(names:Store[],mode:IDBTransactionMode,op:(tx:IDBTransaction)=>IDBRequest<T>|void):Promise<T|undefined>{
    const database=await db();
    return new Promise((resolve,reject)=>{
      const tx=database.transaction(names,mode);
      let request:IDBRequest<T>|void;
      tx.oncomplete=()=>resolve(request?.result);
      tx.onerror=()=>reject(tx.error??new Error('Device draft operation failed'));
      tx.onabort=()=>reject(tx.error??new Error('Device draft operation cancelled'));
      try{request=op(tx);}catch(err){try{tx.abort();}catch{}reject(err);}
    });
  }
  const op=<T>(name:Store,mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest<T>)=>transaction([name],mode,tx=>fn(tx.objectStore(name)));
  function info({id,patient,selected,updatedAt,mode,deletedAt}:DraftRecord):DraftInfo{return {id,updatedAt,deletedAt,mode,patientName:patient?.name?.trim()||'নামহীন কেস',selectedCount:selected?.length||0};}
  async function list(name:Store):Promise<DraftInfo[]>{const rows=(await op<DraftRecord[]>(name,'readonly',s=>s.getAll()))??[];return rows.map(info).sort((a,b)=>name==='trash'?String(b.deletedAt??'').localeCompare(String(a.deletedAt??'')):b.updatedAt.localeCompare(a.updatedAt));}
  function move(id:string,source:Store,target:Store):Promise<undefined>{return transaction<undefined>([source,target],'readwrite',tx=>{
    const from=tx.objectStore(source),to=tx.objectStore(target);const req:IDBRequest<DraftRecord|undefined>=from.get(id);
    req.onsuccess=()=>{if(!req.result)return;const record=req.result;if(target==='trash'){to.put({...record,deletedAt:new Date().toISOString()});}else{const {deletedAt,...data}=record;to.put({...data,updatedAt:new Date().toISOString()});}from.delete(id);};
  });}
  export const api={
    save:async(data:DraftRecord)=>{if(!('indexedDB' in window))throw Error('IndexedDB unavailable');const raw=localStorage.getItem('rogilipi_v6_purged_ids');const ids=raw?JSON.parse(raw):{};if(Object.prototype.hasOwnProperty.call(ids,'draft:'+data.id)||Object.prototype.hasOwnProperty.call(ids,String(data.patient?.patientId||'')))throw Error('স্থায়ীভাবে ডিলেট করা কেস আর সেভ হবে না।');return op<IDBValidKey>('cases','readwrite',s=>s.put(data));},
    get:(id:string)=>op<DraftRecord|undefined>('cases','readonly',s=>s.get(id)),
    remove:(id:string)=>op<undefined>('cases','readwrite',s=>s.delete(id)),
    list:()=>list('cases'),trash:(id:string)=>move(id,'cases','trash'),
    trashList:()=>list('trash'),restore:(id:string)=>move(id,'trash','cases'),
    permanentlyDelete:(id:string)=>op<undefined>('trash','readwrite',s=>s.delete(id))
  };
}
// Server gate still restricts this script to the authenticated doctor page.
(window as Window & {RogilipiDrafts?:typeof RogilipiDraftStorage.api}).RogilipiDrafts=RogilipiDraftStorage.api;
