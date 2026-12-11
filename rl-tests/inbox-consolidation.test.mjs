import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
function harness(){
 const nodes=new Map(),requests=[];
 const node=(id='')=>({id,children:[],handlers:{},textContent:'',value:'',disabled:false,addEventListener(type,fn){this.handlers[type]=fn;},append(...items){this.children.push(...items);},replaceChildren(...items){this.children=[...items];}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,node(id));return nodes.get(id);};
 const records=[
  {id:'LOCAL-1',patient:{name:'Local Patient',phone:'01700000001',opening:'Headache'},current:{patient:{opening:'Headache'},complaints:{headache:{place:'left temple'}}},labels:{selected:['Headache']},summary:'Headache left temple',inbox:'new',createdAt:'2026-12-09T12:00:00Z'},
  {id:'ONLINE-r1',patient:{name:'Imported Online',phone:'01700000002'},current:{patient:{opening:'Cough'}},labels:{selected:['Cough']},summary:'Cough',inbox:'new',createdAt:'2026-12-09T11:00:00Z'},
  {id:'DONE-1',patient:{name:'Completed'},inbox:'completed',completedAt:'2026-12-09T10:00:00Z'}
 ];
 const master={list:()=>records,get:id=>records.find(r=>r.id===id)||null,submit:x=>records.push({id:x.patientId,patient:x.snapshot.patient,current:x.snapshot,labels:x.labels,inbox:'new'}),caseForRx:r=>({patientId:r.id,patientName:r.patient.name})};
 const response=(rows,total)=>new Response(JSON.stringify({rows,hasNext:false,total,page:0,size:50}),{headers:{'content-type':'application/json'}});
 const remote=[
  {id:'r1',created_at:'2026-12-09T11:00:00Z',payload:{patient:{name:'Imported Online',phone:'01700000002'},complaint:'Cough'}},
  ...Array.from({length:5},(_,i)=>({id:'r'+(i+2),created_at:`2026-12-09T0${9-i}:00:00Z`,payload:{patient:{name:'Remote '+i,phone:'0171111111'+i},complaint:'Fever'}}))
 ];
 const context=vm.createContext({
  document:{getElementById:get,createElement:()=>node()},
  RogilipiMaster:master,
  RogilipiPatientSearchV1024:{alias:()=>'',normalize:s=>String(s).toLowerCase(),searchMatch:(q,values)=>values.filter(Boolean).join(' ').toLowerCase().includes(String(q).toLowerCase())},
  fetch:async url=>{requests.push(String(url));const q=new URL(String(url),'https://test.example').searchParams.get('q')||'';const rows=q?remote.filter(r=>(r.payload.patient.name+' '+r.payload.complaint).toLowerCase().includes(q.toLowerCase())):remote;return response(rows,rows.length);},
  URLSearchParams,Response,Date,JSON,Set,Map,String,Number,Math,Array,Object,Error,console,
  location:{assign(url){context.lastLocation=url;},replace(url){context.lastLocation=url;}},
  sessionStorage:{setItem(k,v){context.savedHandoff=[k,v];}}
 });
 vm.runInContext(read('site/admin/inbox.js'),context);
 return {context,nodes,requests,records,get};
}
test('one inbox counts imported cloud cases once and excludes completed cases',async()=>{
 const h=harness();await new Promise(r=>setImmediate(r));
 assert.equal(h.get('pendingCount').textContent,'অপেক্ষমাণ কেস: 7');
 const shown=h.get('cases').children;
 assert.equal(shown.length,5);
 assert.equal(shown.filter(x=>x.children?.[0]?.children?.[0]?.textContent==='Imported Online').length,1);
});
test('Inbox search submits the query to the server and filters local patients',async()=>{
 const h=harness();await new Promise(r=>setImmediate(r));
 h.get('inboxSearch').value='Local Patient';
 h.get('inboxSearchForm').handlers.submit({preventDefault(){}});
 await new Promise(r=>setImmediate(r));
 assert.ok(h.requests.some(url=>new URL(url,'https://test.example').searchParams.get('q')==='Local Patient'));
 assert.equal(h.get('pendingCount').textContent,'অপেক্ষমাণ কেস: 1');
});
test('locally completed online case stays out of pending results even before server sync',async()=>{
 const h=harness();await new Promise(r=>setImmediate(r));
 const r=h.records.find(x=>x.id==='ONLINE-r1');r.inbox='completed';r.completedAt='2026-12-10T12:00:00Z';
 await h.context.RogilipiInboxSearch.refresh();
 assert.equal(h.get('pendingCount').textContent,'অপেক্ষমাণ কেস: 6');
 assert.ok(!h.get('cases').children.some(x=>x.children?.[0]?.children?.[0]?.textContent==='Imported Online'));
});
test('actual Rx controller reattaches single Inbox after mounting its replacement shell',()=>{
 const source=read('src/controllers/rx-controller.ts');
 assert.match(source,/const inbox=document\.querySelector\('\.rl-rx-inbox-wrap'\);if\(window\.RogilipiRxView\)window\.RogilipiRxView\.shell\(\)/);
 assert.match(source,/host\.insertBefore\(inbox,host\.querySelector\('#historyTab'\)/);
 assert.match(source,/RogilipiInboxSearch\?\.refresh\(\)/);
 assert.match(source,/action==='permanentHistory'/);
 assert.match(read('site/admin/inbox.js'),/addEventListener\?\.\('input'/);
 assert.match(read('src/rx-history.tsx'),/Patient Completed Inbox/);
 assert.doesNotMatch(read('src/rx-history.tsx'),/rlRemoteSearchResults|patientStatusFilter/);
 assert.match(source,/if\(!r.completed\)return false/);
 assert.match(source,/tab!=='history'&&activeTab!==tab/);
});

test('submitted local and remote Open use the same patient-keyed Rx bridge without navigation',async()=>{
 const h=harness();await new Promise(r=>setImmediate(r));const calls=[];
 h.context.RogilipiOpenPatient=(id,op)=>{calls.push([id,op]);return true;};
 const cards=h.get('cases').children;
 cards[0].children[0].handlers.click();
 assert.deepEqual(calls[0],['LOCAL-1','open']);
 const remote=cards.find(c=>c.children[0].children[0].textContent==='Remote 0');
 remote.children[1].children[1].handlers.click();
 assert.deepEqual(calls[1],['ONLINE-r2','edit']);
 remote.children[1].children[2].handlers.click();
 assert.deepEqual(calls[2],['ONLINE-r2','delete']);
 assert.equal(h.records.filter(x=>x.id==='ONLINE-r2').length,1);
 assert.equal(h.context.lastLocation,undefined);
 assert.equal(h.context.savedHandoff,undefined);
});

test('patient switch keeps a prior completed prescription and blocks switching on cancelled draft prompt',()=>{
 const source=read('src/controllers/rx-controller.ts');
 const chunk=source.slice(source.indexOf('function switchPatientWorkspace('),source.indexOf('function openV9Inbox('));
 const original={id:'rx-A',caseWorking:{patientId:'A',patientName:'Synthetic A'},medicines:[{name:'draft A'}],advice:'',followUp:'',treatmentEntries:[]};
 const saved={id:'rx-B',caseWorking:{patientId:'B',patientName:'Synthetic B'},medicines:[],advice:'',followUp:'',treatmentEntries:[{id:'prior-B'}]};
 let accepted=false;const writes=[],seen=[];
 const ctx=vm.createContext({state:structuredClone(original),savedRecords:[saved],window:{RogilipiMaster:{get:id=>({id}),caseForRx:r=>({patientId:r.id,patientName:'Synthetic '+r.id}),trashList:()=>[],markReviewed:id=>seen.push(id)}},localStorage:{},toast(){},draftMeds:()=>ctx.state.medicines,combinedRule:()=>'',confirm:()=>accepted,upsertRecord:()=>{writes.push(structuredClone(ctx.state));return true;},normRx:structuredClone,blankRx:()=>({id:'new',medicines:[],advice:'',followUp:'',treatmentEntries:[]}),normCase:structuredClone,clone:structuredClone,clearRepertoryCandidateInbox(){},aiReportEpoch:0,aiReportView:{},rxCaseExpanded:new Set(),editingCase:false,editingMedId:null,editingMedBefore:null,editingFinalEntryId:null,rxMedicineEditorId:null,rxMedicineMode:'pill',activeTab:'rx',rxWorkspaceOpen:'',$:()=>({classList:{remove(){}},scrollIntoView(){}}),persist(){},renderAll(){}});
 vm.runInContext(chunk,ctx);
 assert.equal(ctx.switchPatientWorkspace('B','rx-B'),false);assert.equal(ctx.state.caseWorking.patientId,'A');assert.equal(writes.length,0);
 accepted=true;assert.equal(ctx.switchPatientWorkspace('B','rx-B'),true);assert.equal(ctx.state.caseWorking.patientId,'B');assert.deepEqual(ctx.state.treatmentEntries,[{id:'prior-B'}]);assert.equal(ctx.state.medicines.length,0);assert.equal(writes[0].medicines[0].name,'draft A');assert.deepEqual(seen,['B']);
});

test('compact Rx status controls retain save errors and cloud sync in top menu',()=>{
 const controller=read('src/controllers/rx-controller.ts'),html=read('site/prescription/index.html'),cloud=read('site/assets/cloud-history.js');
 assert.match(controller,/topMenu\.prepend\(saveChip\)/);
 assert.match(controller,/if\(warning\)warning\.hidden=stored/);
 assert.match(html,/\.app \.statusbar\{display:none!important\}/);
 assert.match(cloud,/querySelector\('\.rl-top-menu \.rl-rule-pop'\)/);
 assert.match(cloud,/await sync\(true\)/);
 assert.match(cloud,/Sync হয়নি\|Sync বাকি/);
});
