import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/controllers/case-controller.ts',import.meta.url),'utf8');
const slice=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end));
test('public question completion treats blank and whitespace as missing, explicit absence as answered',()=>{
 const answers={a:'  ',b:[''],c:'নেই',d:['জানি না'],e:'detailed answer'};
 const context=vm.createContext({obj:()=>answers,publicQuestions:['a','b','c','d','e'].map(key=>({key}))});
 vm.runInContext(slice('  function answeredPublicQuestion','  function refreshPublicProgress'),context);
 assert.deepEqual(Array.from(context.publicMissing(),q=>q.key),['a','b']);
});
test('incomplete dialog has a review and a submit path; review does not send',()=>{
 function fixture(compactPublic=true,missing=[{key:'first'}],requiredOkay=true){
  let transfer=0,review=null;const nodes={},bar={dataset:{}};const handlers={};const dlg={setAttribute(){},addEventListener(){},querySelector(sel){return {addEventListener(type,cb){handlers[sel]=cb;}}},showModal(){nodes.rlIncompleteDialog=this;},close(){},remove(){delete nodes.rlIncompleteDialog;}};
  const ctx=vm.createContext({compactPublic,requirePublicFields:()=>requiredOkay,publicLang:'bn',publicMissing:()=>missing,document:{createElement:()=>dlg,body:{append(){}}},$id:id=>id==='rlCaseProgress'?bar:nodes[id],transferToPrescription(){transfer++;},openPublicQuestion(q){review=q;}});
  vm.runInContext(slice('  function confirmPublicSubmission','  function applyPublicLanguage'),ctx);
  ctx.confirmPublicSubmission();
  return {handlers,dlg,out:()=>({transfer,review,marked:bar.dataset.review})};
 }
 let f=fixture();assert.match(f.dlg.innerHTML,/উত্তর সম্পূর্ণ করুন/);assert.match(f.dlg.innerHTML,/তবুও সাবমিট করুন/);f.handlers['[data-review]']();assert.deepEqual(f.out(),{transfer:0,review:{key:'first'},marked:'1'});
 f=fixture();f.handlers['[data-continue]']();assert.equal(f.out().transfer,1);
 assert.equal(fixture(false).out().transfer,1);
 assert.equal(fixture(true,[]).out().transfer,1);
 const blocked=fixture(true,[{key:'first'}],false);assert.equal(blocked.out().transfer,0);assert.deepEqual(blocked.handlers,{});
});
