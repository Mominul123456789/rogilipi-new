import type {Payload} from './offline-queue';
export type Grant={uid:string;until:number};
export type Box={iv:string;cipher:string};
export type Meta={id:'meta';salt:string;check:Box};
export type Rx={text:string;doctor:string;date:string};
export type RecordData={id:string;payload:Payload;rx:Rx;revision:string;updatedAt:string;caseSent:boolean;backupSent:boolean};
export type Row={id:string;revision:string;box:Box};
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const DB='rogilipi-doctor-vault-v5',STORE='vault',WEEK=604800000;
export const b64=(v:Uint8Array)=>{let s='';for(let i=0;i<v.length;i+=8192)s+=String.fromCharCode(...v.subarray(i,i+8192));return btoa(s);};
export const un64=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export async function derive(pass:string,salt:string){if(pass.length<12||pass.length>256)throw Error('১২–২৫৬ অক্ষরের শক্তিশালী পাসফ্রেজ দিন।');const k=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:un64(salt),iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
export async function seal(key:CryptoKey,id:string,value:unknown):Promise<Box>{const raw=enc.encode(JSON.stringify(value));if(raw.length>180000)throw Error('রেকর্ডের সীমা ১৮০ KB। কোনো তথ্য কাটা হয়নি।');const iv=crypto.getRandomValues(new Uint8Array(12));return {iv:b64(iv),cipher:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('RL-DOCTOR-V5:'+id)},key,raw)))};}
export async function openBox<T>(key:CryptoKey,id:string,box:Box):Promise<T>{return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(box.iv),additionalData:enc.encode('RL-DOCTOR-V5:'+id)},key,un64(box.cipher)))) as T;}
export function grantValid(g:Grant,now=Date.now()){return typeof g.uid==='string'&&!!g.uid&&Number.isSafeInteger(g.until)&&g.until>now&&g.until<=now+WEEK+60000;}
export function newRecord(payload:Payload,caseSent=false):RecordData{return {id:payload.requestId,payload,rx:{text:'',doctor:'',date:new Date().toISOString().slice(0,10)},revision:crypto.randomUUID(),updatedAt:new Date().toISOString(),caseSent,backupSent:false};}
export function revise(r:RecordData,rx:Rx):RecordData{return {...r,rx,revision:crypto.randomUUID(),updatedAt:new Date().toISOString(),backupSent:false};}
function db():Promise<IDBDatabase>{return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('অন্য ট্যাব বন্ধ করুন।'));});}
async function op<T>(mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction(STORE,mode),r=fn(t.objectStore(STORE));t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error??Error('সংরক্ষণ বাতিল'));});}finally{d.close();}}
export const getMeta=()=>op<Meta|undefined>('readonly',s=>s.get('meta'));
export async function enroll(pass:string,grant:Grant){if(!grantValid(grant))throw Error('অনলাইন অনুমোদন প্রয়োজন।');if(await getMeta())throw Error('আগেই vault আছে; আনলক করুন।');const salt=b64(crypto.getRandomValues(new Uint8Array(16))),key=await derive(pass,salt),meta:Meta={id:'meta',salt,check:await seal(key,'meta',grant)};await op('readwrite',s=>s.add(meta));return {key,meta,grant};}
export async function unlock(pass:string){const meta=await getMeta();if(!meta)throw Error('আগে অনলাইনে Offline Doctor সেটআপ করুন।');const key=await derive(pass,meta.salt),grant=await openBox<Grant>(key,'meta',meta.check);return {key,meta,grant};}
export async function renew(key:CryptoKey,meta:Meta,old:Grant,grant:Grant){if(old.uid!==grant.uid||!grantValid(grant))throw Error('একই চিকিৎসকের অনলাইন অনুমোদন প্রয়োজন।');const next={...meta,check:await seal(key,'meta',grant)};await op('readwrite',s=>s.put(next));return next;}
const purged=(id:string)=>{try{return Object.prototype.hasOwnProperty.call(JSON.parse(localStorage.getItem('rogilipi_v6_purged_ids')||'{}'),'ONLINE-'+id);}catch{return false;}};
export async function readRecords(key:CryptoKey){const rows=await op<(Row|Meta)[]>('readonly',s=>s.getAll());return Promise.all(rows.filter((r):r is Row=>r.id!=='meta'&&!purged(r.id)).map(async r=>{const value=await openBox<RecordData>(key,r.id+':'+r.revision,r.box);if(value.id!==r.id||value.revision!==r.revision)throw Error('রেকর্ড যাচাই ব্যর্থ।');return value;}));}
// Compare-and-swap: do not overwrite another tab's edited record.
export async function putRecord(key:CryptoKey,r:RecordData,expected:string|null){if(purged(r.id))throw Error('স্থায়ীভাবে মুছে ফেলা কেস পুনরায় সেভ করা যাবে না।');const row:Row={id:r.id,revision:r.revision,box:await seal(key,r.id+':'+r.revision,r)};const d=await db();try{await new Promise<void>((ok,no)=>{const t=d.transaction(STORE,'readwrite'),s=t.objectStore(STORE),q=s.get(r.id);let conflict=false;q.onsuccess=()=>{if(purged(r.id)){t.abort();return;}if((q.result?.revision??null)!==expected){conflict=true;t.abort();return;}s.put(row);};t.oncomplete=()=>ok();t.onabort=()=>no(Error(conflict?'অন্য ট্যাবে রেকর্ড পরিবর্তিত হয়েছে; আবার খুলুন।':'সংরক্ষণ বাতিল'));t.onerror=()=>no(t.error);});}finally{d.close();}}
export async function backupEnvelope(key:CryptoKey,meta:Meta,r:RecordData){return {id:r.revision,salt:meta.salt,recordId:r.id,...await seal(key,r.id+':'+r.revision,{...r,backupSent:false})};}
