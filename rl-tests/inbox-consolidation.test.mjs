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
 assert.match(source,/host\.insertBefore\(inbox,host\.querySelector\('#rxTab'\)/);
 assert.match(source,/RogilipiInboxSearch\?\.refresh\(\)/);
 assert.match(source,/action==='permanentHistory'/);
 assert.match(read('site/admin/inbox.js'),/addEventListener\?\.\('input'/);
 assert.match(read('src/rx-history.tsx'),/rlRemoteSearchResults/);
});
