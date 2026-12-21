import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import handler,{publicRequiredKeys as serverRequiredKeys} from '../netlify/functions/secure.mjs';
const source=readFileSync(new URL('../src/controllers/case-controller.ts',import.meta.url),'utf8');
const vmx=vm.createContext({});
vm.runInContext(source.slice(source.indexOf('  function normalizePublicDigits'),source.indexOf('  const questionAddress')),vmx);
const keys=(p,s=0,c=0,a=true)=>Array.from(vmx.publicRequiredKeys(p,s,c,a));
const complete={name:'ডেমো রোগী',age:'১৪.৫ মাস',gender:'অন্যান্য',phone:'০১৭০০০০০০০০',opening:'পরীক্ষামূলক অভিযোগ'};
test('all six required identity values checked independently; optional height weight and address not required',()=>{
 assert.deepEqual(keys({},0,0,false),['name','age','gender','phone','chief','consent']);
 assert.deepEqual(keys(complete),[]);
 for(const k of ['name','age','gender','phone','opening']){const p={...complete,[k]:''};assert.deepEqual(keys(p),[k==='opening'?'chief':k]);}
 assert.deepEqual(keys(complete,0,0,false),['consent']);
 assert.deepEqual(keys({...complete,opening:''},1,1),[]);
 assert.deepEqual(keys({...complete,opening:''},1,0),['chief']);
});
test('phone syntax handles Bangla, Bangladesh, international and rejects malformed numbers',()=>{
 for(const v of ['01700000000','০১৮০০০০০০০০','+8801700000000','8801700000000','008801700000000','+1 (202) 555-0100','+44 7700 900000'])assert.equal(vmx.validPublicPhone(v),true,v);
 for(const v of ['', '123','01700','0170000000x','+88017000000','+00000000000','01200000000','017000000000','++8801700000000','+1'+ '2'.repeat(80)])assert.equal(vmx.validPublicPhone(v),false,v);
});
test('age accepts infants and compound or numeric ages; rejects invalid/blank',()=>{
 for(const v of ['০ দিন','নবজাতক','৩৫ বছর','১৪.৫ মাস','১ বছর ৩ মাস','3 days','35','0','৩ সপ্তাহ'])assert.equal(vmx.validPublicAge(v),true,v);
 for(const v of ['', '  ', 'unknown','-4','...','1'.repeat(90)])assert.equal(vmx.validPublicAge(v),false,v);
});
test('server and client validators agree for valid and invalid cases',()=>{
 for(const p of [complete,{...complete,age:''},{...complete,phone:'000'},{...complete,name:'--'},{...complete,gender:'bad'},{}]){
  assert.deepEqual(serverRequiredKeys(p,0,0,true),keys(p));
 }
});
test('updated public API rejects missing mandatory data before RPC and preserves old queued schema',async()=>{
 const origin='https://test.example';Object.assign(process.env,{SUPABASE_URL:'https://example.supabase.co',SUPABASE_ANON_KEY:'fake-key',ADMIN_UID:'owner',SUPABASE_SERVICE_ROLE_KEY:'fake-service',INTAKE_RATE_SECRET:'fake-secret'});
 const base={requestId:'11111111-1111-4111-8111-111111111111',consent:true,version:'shared-case-v1',snapshot:{patient:{...complete},selected:[],complaints:{},physical:{},menstrual:{},mental:{}},labels:{selected:[],questions:{}}};
 const request=body=>new Request(origin+'/api/submit',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const original=globalThis.fetch;let submits=0;
 try{
  globalThis.fetch=async(url)=>{assert.match(url,/rpc\/rl_submit_case$/);submits++;return new Response('true')};
  let b=structuredClone(base);b.formPolicy='required-identity-v2';b.snapshot.patient.phone='';assert.equal((await handler(request(b),{ip:'192.0.2.1'})).status,400);assert.equal(submits,0);
  b=structuredClone(base);b.formPolicy='required-identity-v2';assert.equal((await handler(request(b),{ip:'192.0.2.1'})).status,200);assert.equal(submits,1);
  b=structuredClone(base);delete b.snapshot.patient.age;delete b.snapshot.patient.phone;delete b.snapshot.patient.gender;assert.equal((await handler(request(b),{ip:'192.0.2.1'})).status,200);assert.equal(submits,2);
 }finally{globalThis.fetch=original;}
});
