// Server-side encryption; key stays in Netlify Functions environment only.
import {createHmac,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
export const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const HASH=/^[0-9a-f]{64}$/;
export const MAX_GROUP=700000;
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const safeId=x=>typeof x==='string'&&x.length>0&&x.length<=150&&!/[\x00-\x1f<>]/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
export const groupId=x=>typeof x==='string'&&/^[prc]:/.test(x)&&safeId(x.slice(2));
export function config(secret){if(typeof secret!=='string'||!HASH.test(secret.toLowerCase()))return null;const k=Buffer.from(secret,'hex');return {index:createHmac('sha256',k).update('rl-history-index-v1').digest(),enc:createHmac('sha256',k).update('rl-history-encryption-v1').digest()};}
export const indexKey=(keys,owner,id)=>createHmac('sha256',keys.index).update(JSON.stringify([owner,id])).digest('hex');
const aad=(owner,key,revision)=>Buffer.from(JSON.stringify(['rl-history-v1',owner,key,revision]));
export function validateGroup(g){
 if(!plain(g)||!groupId(g.id)||!Array.isArray(g.records)||!Array.isArray(g.trash)||!Array.isArray(g.cases)||!plain(g.reports)||typeof g.alias!=='string'||(g.alias&&!/^RL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{7}$/.test(g.alias)))throw Error('Invalid group');
 const pid=g.id.slice(2),kind=g.id[0],belongs=(r,isCase=false)=>{if(!plain(r)||!safeId(r.id))return false;const id=isCase?r.data?.patientId:r.caseWorking?.patientId;return kind==='p'?id===pid:(!id&&r.id===pid&&kind===(isCase?'c':'r'));};
 if(g.master!==null&&(!plain(g.master)||kind!=='p'||g.master.id!==pid||!Array.isArray(g.master.visits)))throw Error('Invalid master');
 if([...g.records,...g.trash].some(r=>!belongs(r))||g.cases.some(r=>!belongs(r,true)))throw Error('Invalid record link');
 if(new Set([...g.records,...g.trash].map(r=>r.id)).size!==g.records.length+g.trash.length||new Set(g.cases.map(r=>r.id)).size!==g.cases.length)throw Error('Duplicate record');
 for(const [k,v] of Object.entries(g.reports)){if(kind!=='p'||!k.startsWith('rogilipi_ai_reports_v1:'+encodeURIComponent(pid)+':')||!plain(v)||v.format!=='rogilipi-rx-encrypted-v1'||typeof v.salt!=='string'||typeof v.iv!=='string'||typeof v.cipher!=='string')throw Error('Invalid report');}
 // Only these fields are accepted. Reject dangerous nested object keys and excessive size.
 const clean={id:g.id,master:g.master,records:g.records,trash:g.trash,cases:g.cases,alias:g.alias,reports:g.reports};
 const text=JSON.stringify(clean,(k,v)=>{if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid key');return v;});
 if(Buffer.byteLength(text)>MAX_GROUP)throw Error('History exceeds per-patient limit');
 return clean;
}
export function completion(g){const completed=g.master?.inbox==='completed'||!!g.master?.completedAt;const rx=[...g.records,...g.trash].some(r=>r.status==='final'||(Array.isArray(r.treatmentEntries)&&r.treatmentEntries.length>0)||(Array.isArray(r.medicines)&&r.medicines.some(m=>m?.entrySaved)));
 const id=g.id.startsWith('p:ONLINE-')?g.id.slice(9):'';
 if(completed&&!rx)throw Error('Completed case lacks saved prescription');
 if(id&&!UUID.test(id))throw Error('Invalid online ID');
 return {completed,online:id||null};}
export function seal(keys,owner,key,revision,g){const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',keys.enc,iv);c.setAAD(aad(owner,key,revision));const ct=Buffer.concat([c.update(JSON.stringify(g),'utf8'),c.final()]);return Buffer.concat([iv,c.getAuthTag(),ct]).toString('base64url');}
export function open(keys,owner,row){const raw=Buffer.from(row.cipher,'base64url');if(raw.length<29)throw Error('Invalid ciphertext');const d=createDecipheriv('aes-256-gcm',keys.enc,raw.subarray(0,12));d.setAAD(aad(owner,row.group_key,row.revision));d.setAuthTag(raw.subarray(12,28));const g=validateGroup(JSON.parse(Buffer.concat([d.update(raw.subarray(28)),d.final()]).toString('utf8')));if(indexKey(keys,owner,g.id)!==row.group_key)throw Error('Invalid identity');return g;}
