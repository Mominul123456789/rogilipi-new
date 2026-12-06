/* Same-browser report viewer for Doctor Prescription Inbox.
 * Actual Blob attachments live in the IndexedDB case draft, not localStorage. */
(()=>{
'use strict';
const DB='rogilipi-case-taking-device-drafts',activeUrls=new Map();
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function readDraft(id){return new Promise((resolve,reject)=>{
 const req=indexedDB.open(DB,2);
 req.onerror=()=>reject(req.error);req.onupgradeneeded=()=>{for(const name of ['cases','trash'])if(!req.result.objectStoreNames.contains(name))req.result.createObjectStore(name,{keyPath:'id'}).createIndex('updatedAt','updatedAt');};
 req.onsuccess=()=>{const db=req.result;const tx=db.transaction('cases','readonly');const get=tx.objectStore('cases').get(id);get.onsuccess=()=>resolve(get.result);get.onerror=()=>reject(get.error);tx.oncomplete=()=>db.close();};
 });}
async function updateDraft(draft){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,2);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('cases','readwrite');tx.objectStore('cases').put({...draft,updatedAt:new Date().toISOString()});tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};});}
function cleanup(targetId){const urls=activeUrls.get(targetId)||new Set();for(const url of urls)URL.revokeObjectURL(url);activeUrls.delete(targetId);}
async function render(id,targetId='v10ReportAttachments'){const target=document.getElementById(targetId);if(!target)return;
 cleanup(targetId);target.textContent='সংযুক্ত রিপোর্ট খোলা হচ্ছে…';const master=window.RogilipiMaster?.get(id);if(!master){target.textContent='কেস পাওয়া যায়নি।';return;}
 try{const data=await readDraft(master.current?.id);if(!document.getElementById(targetId))return;
  if(!data){target.textContent='রিপোর্টের স্থানীয় Draft পাওয়া যায়নি। অন্য ডিভাইসে থাকলে ফাইল আনতে হবে।';return;}
  const files=data.files||[],deleted=data.fileTrash||[],urls=new Set();
  const markup=files.map(f=>{const url=f.blob instanceof Blob?URL.createObjectURL(f.blob):null;if(url)urls.add(url);
   return `<div class="v10-report-row"><strong>${escape(f.name)}</strong><small>${escape(f.reportType||'রিপোর্ট')} · ${escape(f.reportDate||'তারিখ নেই')}</small>${f.note?`<small>${escape(f.note)}</small>`:''}<span>${url?`<a href="${url}" target="_blank" rel="noopener noreferrer">দেখুন</a>`:'মূল ফাইল পাওয়া যায়নি'} <button type="button" data-v10-remove-report="${escape(f.id)}">ডিলিট</button></span></div>`;}).join('')||'<p>এই কেসে কোনো সংযুক্ত রিপোর্ট নেই।</p>';
  const trash=deleted.length?`<details><summary>🗑 রিপোর্ট Recycle Bin (${deleted.length})</summary>${deleted.map(f=>`<div class="v10-report-row"><strong>${escape(f.name)}</strong><button type="button" data-v10-restore-report="${escape(f.id)}">Restore</button></div>`).join('')}</details>`:'';
  activeUrls.set(targetId,urls);target.innerHTML=markup+trash;
  target.querySelectorAll('[data-v10-remove-report],[data-v10-restore-report]').forEach(button=>button.addEventListener('click',async()=>{
   const remove=button.hasAttribute('data-v10-remove-report'),key=remove?button.dataset.v10RemoveReport:button.dataset.v10RestoreReport;
   if(remove&&!confirm('এই রিপোর্টটি Recycle Bin-এ পাঠাবেন?'))return;
   const before=await readDraft(master.current.id);if(!before)return;
   before.files||=[];before.fileTrash||=[];
   const source=remove?before.files:before.fileTrash,at=source.findIndex(f=>f.id===key);if(at<0)return;
   const [f]=source.splice(at,1);if(remove)before.fileTrash.push({...f,deletedAt:new Date().toISOString()});else before.files.push(f);
   await updateDraft(before);window.RogilipiMaster?.syncReports(id,before.files);await render(id,targetId);
  }));
 }catch(error){target.textContent='সংযুক্ত রিপোর্ট খোলা যায়নি: '+String(error.message||'স্টোরেজ সমস্যা');}
}
async function upload(id,incoming,targetId='v10ReportAttachmentsRx'){
 const files=Array.from(incoming||[]);
 if(!files.length)return 0;
 const master=window.RogilipiMaster?.get(id);
 if(!master?.current?.id)throw new Error('সংশ্লিষ্ট রোগীলিপি খুঁজে পাওয়া যায়নি।');
 let data=await readDraft(master.current.id);
 if(!data){
   // A metadata-only case can still accept a new report without replacing its original answers.
   data={...master.current,id:master.current.id,files:[],fileTrash:[]};
 }
 data.files=Array.isArray(data.files)?data.files:[];
 data.fileTrash=Array.isArray(data.fileTrash)?data.fileTrash:[];
 let added=0;
 for(const file of files){
   if(data.files.length>=8)throw new Error('এই রোগীর সর্বোচ্চ ৮টি রিপোর্ট যুক্ত করা যায়।');
   if(!(file.type.startsWith('image/')||file.type==='application/pdf'))throw new Error('শুধু ছবি অথবা PDF দেওয়া যাবে।');
   if(file.size>10*1024*1024)throw new Error(file.name+' — রিপোর্টটি ১০ MB-এর বেশি।');
   const fileId=window.crypto?.randomUUID?.()||'rxreport-'+Date.now()+'-'+Math.random().toString(36).slice(2);
   data.files.push({id:fileId,name:file.name,type:file.type,size:file.size,blob:file,reportType:file.type==='application/pdf'?'Lab Report':'Clinical Photo',reportDate:new Date().toISOString().slice(0,10),note:''});
   added++;
 }
 // Never put patient image/PDF bytes in localStorage.
 await updateDraft(data);
 window.RogilipiMaster?.syncReports(id,data.files);
 await render(id,targetId);
 return added;
}
window.RogilipiV10Reports={render,upload,cleanup};
})();
