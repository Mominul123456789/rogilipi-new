"""Actual Chromium localStorage/IndexedDB, synthetic data, mocked API only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
script=(root/'site/assets/permanent-delete.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page();fixture=Path('/tmp/rl-delete-synthetic.html');fixture.write_text('<html><body>Local synthetic QA</body></html>');page.goto(fixture.as_uri());page.add_script_tag(content=script)
 result=page.evaluate('''async()=>{
 const id='ONLINE-aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',uuid=id.slice(7),other='another';
 const snapshot={id:uuid,patient:{patientId:id,name:'QA A'},files:[{blob:new Blob(['test'])}]};
 const m='rogilipi_v9_patient_master',r='rogilipi_rx_v3_records',d='rogilipi_rx_v3_draft';
 localStorage.setItem(m,JSON.stringify({version:9,patients:{[id]:{id,current:snapshot,visits:[{snapshot}],removedVisits:[],edits:[]},[other]:{id:other}}}));
 localStorage.setItem(r,JSON.stringify([{id:'rx-a',caseWorking:{patientId:id,rawText:'secret'},medicines:[{name:'test'}]},{id:'rx-b',caseWorking:{patientId:other,rawText:'keep'}}]));
 localStorage.setItem(d,JSON.stringify({id:'rx-a',caseWorking:{patientId:id,rawText:'secret'}}));
 async function db(name,version,stores){return new Promise((ok,no)=>{let q=indexedDB.open(name,version);q.onupgradeneeded=()=>stores.forEach(n=>q.result.createObjectStore(n,{keyPath:'id'}));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});}
 async function put(db,n,rows){return new Promise((ok,no)=>{const t=db.transaction(n,'readwrite');rows.forEach(x=>t.objectStore(n).put(x));t.oncomplete=ok;t.onerror=()=>no(t.error);});}
 async function all(db,n){return new Promise((ok,no)=>{const q=db.transaction(n).objectStore(n).getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});}
 const drafts=await db('rogilipi-case-taking-device-drafts',2,['cases','trash']);await put(drafts,'cases',[snapshot,{id:'unrelated',patient:{patientId:other}}]);await put(drafts,'trash',[{id:'old-draft',patient:{patientId:id}}]);
 const queue=await db('rogilipi-encrypted-outbox-v1',1,['pending']);await put(queue,'pending',[{id:uuid,cipher:'synthetic'},{id:'other',cipher:'keep'}]);
 let allowed=false;window.fetch=async(url,opts)=>{const req=JSON.parse(opts.body);if(url!='/api/permanent-delete'||req.ids.length!==1||req.ids[0]!==uuid)throw Error('wrong request');return new Response(JSON.stringify(allowed?{ok:true}:{error:'Wrong password'}),{status:allowed?200:401});};
 let refused=false;try{await RogilipiPermanentDelete.execute(id,'patient','fake');}catch{refused=true;}
 if(!refused||!JSON.parse(localStorage.getItem(m)).patients[id]||(await all(drafts,'cases')).length!==2)throw Error('denied request mutated data');
 allowed=true;await RogilipiPermanentDelete.execute(id,'patient','fake');
 const master=JSON.parse(localStorage.getItem(m));if(master.patients[id]||!master.patients[other])throw Error('master purge wrong');
 const rows=JSON.parse(localStorage.getItem(r));if(rows.length!==1||rows[0].caseWorking.patientId!==other||localStorage.getItem(d)!==null)throw Error('rx purge wrong');
 if((await all(drafts,'cases')).map(x=>x.id).join()!=='unrelated'||(await all(drafts,'trash')).length)throw Error('draft purge wrong');
 if((await all(queue,'pending')).map(x=>x.id).join()!=='other')throw Error('queue purge wrong');
 if(!RogilipiPermanentDelete.tombstone(localStorage,id))throw Error('missing tombstone');drafts.close();queue.close();return 'PASS: denied request unchanged; approved synthetic purge removes exact master, Rx, draft+trash Blob and outbox; unrelated records intact; tombstone written.';
 }''');print(result);b.close()
