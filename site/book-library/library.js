(() => {
'use strict';
const el=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BOOK_STORE='books';let dbPromise;
let offlineReviewCandidates=[],offlineReviewVersionId='',activeChapterPages=[];
let lastIntegrityAudit=null;
let clinicalReviewPage=0;const REVIEW_PAGE_SIZE=40;
let offlineRelationCandidates=[],offlineRelationVersionId='',offlineRelationScan=null;
let proseTableCandidates=[],proseTableVersionId='',proseTableSourcePages=[];
// The Knowledge Engine owns the schema migration. Reuse its DB connection so
// the V2 -> V3 provenance migration cannot be bypassed by a second opener.
function db(){if(!dbPromise)dbPromise=window.RogilipiKnowledgeEngine.openDb();return dbPromise}
async function txn(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction(BOOK_STORE,mode);let req;try{req=fn(t.objectStore(BOOK_STORE));}catch(e){reject(e);return;}t.oncomplete=()=>resolve(req?.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}
const all=()=>txn('readonly',s=>s.getAll());
let chosen=new Map();
function normalizePage(x,i){if(typeof x==='string')return {page:i+1,sourcePageLabel:String(i+1),originalEnglish:x,translatedBangla:'',formattingSpans:[],sourceType:'text import',extractionMethod:'text import',extractionQuality:x.trim().length<40?'low_text':'text_present',extractionWarnings:[]};return {page:String(x.page??x.pageNumber??i+1).slice(0,30),sourcePageLabel:String(x.sourcePageLabel??x.printedPageLabel??x.pageLabel??x.page??x.pageNumber??i+1).slice(0,80),originalEnglish:String(x.originalEnglish??x.text??x.original??'').slice(0,100000),translatedBangla:String(x.translatedBangla??x.translation??'').slice(0,100000),formattingSpans:Array.isArray(x.formattingSpans)?x.formattingSpans.slice(0,150):[],sourceType:String(x.sourceType||'uploaded text').slice(0,100),extractionMethod:String(x.extractionMethod||x.sourceType||'uploaded text').slice(0,100),extractionQuality:String(x.extractionQuality||(String(x.originalEnglish??x.text??x.original??'').trim().length<40?'low_text':'text_present')).slice(0,40),extractionWarnings:Array.isArray(x.extractionWarnings)?x.extractionWarnings.slice(0,12).map(v=>String(v).slice(0,180)):[],textFingerprint:String(x.textFingerprint||'').slice(0,80)}}
async function refreshSourceLinkOptions(){
 const control=el('linkOriginalBook');if(!control)return;
 const previous=control.value;
 const sources=(await all()).filter(b=>b.originalFile&&(b.unprocessed||b.knowledgeStatus==='pending_extraction'||b.knowledgeStatus==='duplicate_detected'));
 control.innerHTML='<option value="">নতুন স্বাধীন বই — কোনো মূল PDF-এর সঙ্গে যুক্ত নয়</option>'+sources.map(b=>`<option value="${esc(b.id)}">${esc(b.title)} · ${esc(b.edition)} · ${esc(b.originalFile.name||b.sourceFileName)} ${b.sourceFileSha256?'(SHA-256 ready)':'(fingerprint pending)'}</option>`).join('');
 if(sources.some(b=>b.id===previous))control.value=previous;
 el('sourceLinkHint').textContent=sources.length?`${sources.length}টি মূল PDF/DOCX/EPUB/Image Index-এর অপেক্ষায়। Page JSON যুক্ত করার আগে সঠিক বই নির্বাচন করুন। মূল ফাইলের SHA-256 মিলতে হবে।`:'এখনো কোনো মূল বই Pending Extraction নেই। PDF/DOCX/EPUB আপলোড করলে এখানে নির্বাচন করতে পারবেন।';
}
function uuid(){return crypto.randomUUID?crypto.randomUUID():`book-${Date.now()}-${Math.random().toString(36).slice(2)}`}
function bookMeta(file,obj={}){const title=String(el('title').value||obj.title||file.name).slice(0,180),author=String(el('author').value||obj.author||'লেখক উল্লেখ নেই').slice(0,160),selectedType=String(el('bookType').value||'auto'),bookType=selectedType!=='auto'?selectedType:String(obj.bookType||'auto');return {id:uuid(),title,author,edition:String(el('edition').value||obj.edition||'সংস্করণ উল্লেখ নেই').slice(0,120),bookType,workId:window.RogilipiKnowledgeEngine.workIdentity({title,author}),createdAt:new Date().toISOString(),sourceFileName:file.name,sourceMime:file.type||'application/octet-stream',sourceFileSha256:String(obj.sourceFileSha256||obj.fileSha256||'').slice(0,80),extractionReport:obj.extractionReport||obj.qualityReport||obj.audit||null}}
function textPages(text){
 const source=String(text||'').replace(/\r\n?/g,'\n');
 const marker=/(?:^|\n)\s*---\s*PAGE\s+(\d+)\s*---\s*(?:\n|$)/ig;
 const marks=[...source.matchAll(marker)];
 if(marks.length){
  const pages=[];
  for(let i=0;i<marks.length;i++){
   const start=marks[i].index+marks[i][0].length,end=i+1<marks.length?marks[i+1].index:source.length;
   const content=source.slice(start,end).trim();
   if(content)pages.push({page:marks[i][1],sourcePageLabel:marks[i][1],originalEnglish:content,sourceType:'TXT original page delimiter'});
  }
  if(pages.length)return pages;
 }
 return source.split(/\f/g).filter(part=>part.trim()).map((part,index)=>({page:index+1,sourcePageLabel:String(index+1),originalEnglish:part,sourceType:'TXT text'}));
}
async function queueExplicitTextCandidates(versionId){
 const engine=window.RogilipiKnowledgeEngine,extractor=window.RogilipiRelationExtractor;
 if(!engine||!extractor)return {entities:0,relations:0,warning:'Source extractor unavailable'};
 const pages=await engine.getVersionPages(versionId);let entities=0,relations=0;
 // Source-literal lines only. This creates PENDING candidates, not accepted knowledge.
 const named=await engine.getOfflineReviewCandidates(versionId,{limit:300});
 if(named.length){const data=engine.buildStructuredReviewPayloadFromCandidates(versionId,named);const report=await engine.importStructuredKnowledge(data);entities+=report.entities;}
 const found=extractor.extractFromPages(pages,{limit:350});
 if(found.candidates.length){const data=extractor.buildPayload(versionId,found.candidates);const report=await engine.importStructuredKnowledge(data);entities+=report.entities;relations+=report.relations;}
 return {entities,relations};
}
async function importBook(){
 const f=el('file').files[0];if(!f)throw Error('ফাইল নির্বাচন করুন।');
 if(f.size>40*1024*1024)throw Error('ফাইলটি ৪০ MB-এর বেশি। ছোট ভাগে আমদানি করুন।');
 const ext=f.name.toLowerCase().split('.').pop(),linker=window.RogilipiSourceLink;let obj=null,smartPlan=null;
 if(['pdf','docx','epub','jpg','jpeg','png','webp'].includes(ext)){
  if(!linker)throw Error('Source Verification Module পাওয়া যায়নি। Reload করুন।');
  const selected=el('linkOriginalBook').value;
  if(selected)throw Error('নতুন মূল PDF যোগ করতে “নতুন স্বাধীন বই” নির্বাচন করুন; Page JSON যুক্ত করার সময়ই পুরোনো মূল বই নির্বাচন করতে হবে।');
  let fileSha256='',hashStatus='verified';
  try{fileSha256=await linker.fileSha256(f);}catch(error){hashStatus='pending';}
  const book={...bookMeta(f),sourceFileSha256:fileSha256,sourceHashStatus:hashStatus,pages:[],originalFile:f,originalMime:f.type,unprocessed:true,knowledgeStatus:'pending_extraction'};
  await txn('readwrite',store=>store.put(book));
  el('importStatus').textContent=`মূল ${ext.toUpperCase()} ফাইল এই Browser-এ সংরক্ষিত, কিন্তু বইয়ের লেখা এখনো Index হয়নি। ${fileSha256?'SHA-256 যাচাইয়ের জন্য সংরক্ষিত।':'নিরাপদ Browser Context-এ SHA-256 পরে যাচাই করতে হবে।'} Local Extraction Helper দিয়ে Page JSON তৈরি করুন, তারপর তালিকা থেকে এই মূল বই নির্বাচন করুন।`;
  el('file').value='';await showBooks();await showStats();return;
 }
 const text=await f.text();
 if(ext==='json'){
  obj=JSON.parse(text);
  if(obj&&!Array.isArray(obj.pages)&&window.RogilipiSmartBook?.isChapterBook(obj)){
   smartPlan=window.RogilipiSmartBook.toPagesAndCandidates(obj);
   obj={...smartPlan.book,pages:smartPlan.pages};
   el('importStatus').textContent=`Smart JSON শনাক্ত: ${smartPlan.metadata.chapters} অধ্যায় → ${smartPlan.pages.length}টি Virtual Section · ${smartPlan.metadata.candidates}টি উৎসভিত্তিক Pending Relation প্রস্তুত। Index হচ্ছে…`;
  }
  if(!obj||!Array.isArray(obj.pages))throw Error('JSON-এ pages অথবা chapters array থাকতে হবে। সাধারণ JSON স্বয়ংক্রিয়ভাবে clinical data নয়।');
 }
 else if(['txt','md'].includes(ext)){obj={pages:textPages(text)};}
 else throw Error('TXT, MD, Page JSON, PDF, DOCX, EPUB বা বইয়ের ছবি গ্রহণযোগ্য।');
 if(ext!=='json'&&el('linkOriginalBook').value)throw Error('মূল PDF-র সঙ্গে শুধুমাত্র Extraction Helper-এর SHA-256 সম্বলিত Page JSON যুক্ত করুন।');
 const pages=(obj.pages||[]).map(normalizePage).filter(pg=>pg.originalEnglish.trim()||pg.translatedBangla.trim());
 if(!pages.length||pages.length>10000)throw Error('বইয়ে গ্রহণযোগ্য ১–১০,০০০ পৃষ্ঠা থাকতে হবে।');
 const selectedId=el('linkOriginalBook').value,books=await all();
 const source=selectedId?books.find(b=>b.id===selectedId):null;
 if(selectedId&&!source)throw Error('নির্বাচিত মূল বইটি আর পাওয়া যাচ্ছে না।');
 let linkInfo=null,sourceHash='';
 if(source){
  if(!linker)throw Error('Source Verification Module পাওয়া যায়নি।');
  sourceHash=await linker.fileSha256(source.originalFile);
  if(source.sourceFileSha256&&linker.normalizedHash(source.sourceFileSha256)!==sourceHash)throw Error('সংরক্ষিত মূল ফাইলের SHA-256 পূর্বের Metadata-এর সঙ্গে মিলছে না।');
  linkInfo=linker.validateSourceLink(source,obj,sourceHash);
 }
 const meta=bookMeta(f,obj);
 const book=source?{
  ...source, pages, id:source.id, title:source.title,author:source.author,edition:source.edition,
  bookType:source.bookType,workId:source.workId,sourceFileSha256:sourceHash,sourceHashStatus:'verified',
  extractionReport:obj.extractionReport||obj.qualityReport||obj.audit||null,
  extractionFileName:f.name,originalFile:source.originalFile,originalMime:source.originalMime,
  originalSourceLinkedAt:new Date().toISOString(),linkedManifestSha256:linkInfo.originalSha256,
  unprocessed:false,knowledgeStatus:'indexing'
 }:{...meta,pages,unprocessed:false,knowledgeStatus:'indexing'};
 if(smartPlan&&!source){
  // Preserve the exact original chapter JSON as a file alongside its virtual
  // sections. This matters for audit/recovery and does not create a new book.
  book.originalFile=f;
  book.sourceType='native_chapters_json';
  if(linker?.fileSha256){try{book.sourceFileSha256=await linker.fileSha256(f);book.sourceHashStatus='verified';}catch(_error){book.sourceHashStatus='not_available';}}
 }
 const audit=await window.RogilipiKnowledgeEngine.analyzeBookImport(book);
 book.importAudit={
   indexedPages:audit.indexedPages,uniquePageFingerprints:audit.uniquePageFingerprints,
   repeatedPageOccurrences:audit.repeatedPageOccurrences,crossBookDuplicatePageGroups:audit.crossBookDuplicatePageGroups,
   crossBookDuplicatePageOccurrences:audit.crossBookDuplicatePageOccurrences,
   exactWorkDuplicate:audit.exactWorkDuplicate,
   nearDuplicatePairs:audit.nearDuplicateAudit?.matchedPairs||0,
   nearDuplicateReview:audit.nearDuplicateAudit||null
 };
 if(audit.exactWorkDuplicate&&!el('allowDuplicateVersion').checked){
   book.knowledgeStatus='duplicate_detected';book.duplicateOfVersionId=audit.exactWorkDuplicate.versionId;
   book.duplicateOfBookId=audit.exactWorkDuplicate.bookId;book.duplicateDetectedAt=new Date().toISOString();
   // Exact duplicate is not an independent book. Do not create an orphan/ghost Book row.
   if(smartPlan){
    // A mobile browser may close after page indexing but before candidate staging.
    // Re-selecting the same JSON resumes the idempotent PENDING candidate import.
    try{
     const v=audit.exactWorkDuplicate.versionId;
     const report=await window.RogilipiSmartBook.stagePending(window.RogilipiKnowledgeEngine,smartPlan,v,progress=>{
      el('importStatus').textContent=`আগের সংস্করণের Pending Candidate পুনরুদ্ধার হচ্ছে: Batch ${progress.completed}/${progress.total}`;
     });
     el('importStatus').textContent=`একই বই আগেই Index হয়েছে; নতুন সংস্করণ বা বই তৈরি হয়নি। বিদ্যমান Version ${v}। Pending Candidate: নতুন ${report.entities} Entity, ${report.relations} Relation; পুরোনো ${report.skippedDuplicates}টি বাদ।`;
    }catch(error){el('importStatus').textContent=`মূল বই আগেই Index হয়েছে, কিন্তু Pending Candidate পুনরুদ্ধারে সমস্যা: ${error.message||error}`;}
   }else el('importStatus').textContent=`একই বই/লেখকের একই Content আগে Index হয়েছে। নতুন Version তৈরি হয়নি। বিদ্যমান সংস্করণ: ${audit.exactWorkDuplicate.edition}। আলাদা Version দরকার হলে নিচের checkbox নির্বাচন করে আবার Import করুন।`;
   el('file').value='';await showBooks();await showStats();await showClinicalQueue();return;
 }
 delete book.duplicateOfVersionId;delete book.duplicateOfBookId;delete book.duplicateDetectedAt;
 const result=await window.RogilipiKnowledgeEngine.indexBook(book,{allowExactDuplicate:true,analysis:audit});
 let txtCandidates=null;
 if(smartPlan){
   try{
     const report=await window.RogilipiSmartBook.stagePending(window.RogilipiKnowledgeEngine,smartPlan,result.versionId,progress=>{
       el('importStatus').textContent=`মূল JSON Indexed। Pending Knowledge Queue ${progress.completed}/${progress.total} Batch · ${progress.entities} Entity · ${progress.relations} Relation…`;
     });
     txtCandidates={entities:report.entities,relations:report.relations,smart:true};
   }catch(error){txtCandidates={warning:`Page Index সফল, কিন্তু Structured Candidate অসম্পূর্ণ: ${String(error.message||error)}। Backup Export করে Retry করুন।`};}
 }
 if(['txt','md'].includes(ext)){
  try{txtCandidates=await queueExplicitTextCandidates(result.versionId);}catch(error){txtCandidates={warning:String(error.message||error)};}
 }
 const summary=[
   `বই Index হয়েছে: ${book.title} · ${result.indexedPages} পৃষ্ঠা · সংস্করণ ${result.versionCount}`,
   linkInfo?'✓ মূল ফাইলের SHA-256 মিলেছে; একই বইয়ের Page JSON নিরাপদে যুক্ত হয়েছে।':'এটি স্বাধীন Page JSON/TXT/MD Import; কোনো পূর্বে সংরক্ষিত মূল PDF-এর সঙ্গে সংযুক্ত নয়।',
   `পুনরাবৃত্ত পৃষ্ঠা: ${audit.repeatedPageOccurrences}`,
   `অন্য বইয়ের সঙ্গে একই পাঠের Page Group: ${audit.crossBookDuplicatePageGroups}`,
   `Near-duplicate review candidate: ${audit.nearDuplicateAudit?.matchedPairs||0}`,
   'প্রাথমিক বইভিত্তিক তুলনায় Pending উৎস-উদ্ধৃতিও ব্যবহার করা যাবে; Clinical Approval আলাদা থাকবে.'
 ];
 if(txtCandidates)summary.push(txtCandidates.warning?`TXT candidate scan-এ সমস্যা: ${txtCandidates.warning}`:`${txtCandidates.smart?'Smart JSON':'TXT'} থেকে ${txtCandidates.entities}টি Entity ও ${txtCandidates.relations}টি Relation Pending Review-এ রাখা হয়েছে। Source Match মানেই Clinical Approval নয়।`);
 if(obj.extractionReport||obj.qualityReport||obj.audit)summary.push('Extraction Quality Report সংরক্ষিত।');
 el('importStatus').textContent=summary.join('\n');
 el('file').value='';el('linkOriginalBook').value='';await showBooks();await showStats();
}

async function showStats(){const s=await window.RogilipiKnowledgeEngine.stats();el('knowledgeStats').innerHTML=`<div class="stat-grid"><div><b>${s.books}</b><small>বই রেকর্ড</small></div><div><b>${s.versions}</b><small>সংস্করণ</small></div><div><b>${s.indexedPages}</b><small>Index পৃষ্ঠা</small></div><div><b>${s.pendingFiles}</b><small>Extraction বাকি</small></div><div><b>${s.pendingReview}</b><small>পৃষ্ঠা Clinical Review বাকি</small></div><div><b>${s.duplicatePageGroups||0}</b><small>Duplicate Page Group</small></div><div><b>${s.duplicateDetectedBooks||0}</b><small>Exact Duplicate Import</small></div></div><p class="muted">উৎসের সঙ্গে মিলিয়ে দেখা পৃষ্ঠা: ${s.sourceCheckedPages} · Structured Entity Pending: ${s.pendingEntities} · Relation Pending: ${s.pendingRelations} · Accepted Entity: ${s.acceptedEntities} · Accepted Relation: ${s.acceptedRelations}</p>`;}
async function showBooks(){const books=await all();
 // Missing book-catalog row must not hide existing source versions/pages.
 // Show recoverable sources with a deliberate one-click metadata-only repair.
 const versions=typeof window.RogilipiKnowledgeEngine.getAll==='function'?await window.RogilipiKnowledgeEngine.getAll('bookVersions'):[];
 const knownIds=new Set(books.map(b=>b.id));
 const orphanVersions=versions.filter(v=>v.bookId&&!knownIds.has(v.bookId));
 if(orphanVersions.length){
  const pages=await window.RogilipiKnowledgeEngine.getAll('knowledge');
  const plan=window.RogilipiKnowledgeEngine.planBookListRecoveryFromData({books,versions,pages});
  const byId=new Map(plan.recoverable.map(b=>[b.id,b]));
  const missingCards=[...byId.values()].map(b=>`<div class="entry"><strong>${esc(b.title)}</strong><small>${esc(b.author)} · ${esc(b.edition)} · ${b.indexedPageCount}টি Indexed পৃষ্ঠা · Version History সংরক্ষিত</small><small>মূল বইয়ের তালিকা রেকর্ড অনুপস্থিত; পৃষ্ঠা ও সংস্করণ অক্ষত রয়েছে।</small><button type="button" class="secondary" data-versions="${esc(b.workId)}">সংস্করণ ইতিহাস</button><button type="button" class="secondary" data-chapter-map="${esc(b.currentVersionId)}">অধ্যায় মানচিত্র</button></div>`).join('');
  const skipMessage=plan.skipped.length?`<p class="muted">${plan.skipped.length}টি Version-এর সঙ্গে Indexed পৃষ্ঠা পাওয়া যায়নি; স্বয়ংক্রিয়ভাবে তথ্য বানানো হবে না।</p>`:'';
  el('bookCatalogRecovery').innerHTML=`<div class="entry"><strong>বইয়ের তালিকা ও সংস্করণ ইতিহাসে অমিল পাওয়া গেছে</strong><p class="muted">${byId.size}টি বইয়ের সংরক্ষিত Version ও Indexed পৃষ্ঠা আছে, কিন্তু তালিকার Metadata অনুপস্থিত। Import আবার করবেন না। নিচের বোতাম শুধু অনুপস্থিত তালিকার তথ্য ফিরিয়ে আনে—মূল পৃষ্ঠা, Clinical Review বা রোগীর রেকর্ড বদলায় না।</p>${missingCards}${skipMessage}${byId.size?'<button id="recoverBookCatalog" type="button">বইয়ের তালিকা ঠিক করুন</button>':''}</div>`;
 }else el('bookCatalogRecovery').innerHTML='';
 el('books').innerHTML=books.length?books.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))).map(b=>`<div class="entry"><strong>${esc(b.title)}</strong> — ${esc(b.author)} <small>${esc(b.edition)} · ${esc(b.bookType||'auto')} · Work ID ${esc(b.workId||'legacy')} · ${b.knowledgeStatus==='indexed'?`${Number(b.indexedPageCount||0)} পৃষ্ঠা Index হয়েছে · ${Number(b.versionCount||1)} সংস্করণ`:b.unprocessed?'মূল ফাইল সংরক্ষিত · Text Extraction বাকি':b.knowledgeStatus==='duplicate_detected'?`Exact duplicate · Version ${esc(b.duplicateOfVersionId||'')}-এর সঙ্গে মিলে গেছে`:'Index প্রস্তুত নয়'}</small>${b.importAudit?`<small>Import Audit: ${Number(b.importAudit.indexedPages||0)} পৃষ্ঠা · repeated ${Number(b.importAudit.repeatedPageOccurrences||0)} · cross-book duplicate groups ${Number(b.importAudit.crossBookDuplicatePageGroups||0)} · near-duplicate candidates ${Number(b.importAudit.nearDuplicatePairs||0)} · File SHA-256 ${esc(b.sourceFileSha256||'not supplied')}</small>`:''}${b.importAudit?.nearDuplicateReview?`<button class="secondary" data-near-book="${esc(b.id)}">Near-duplicate Review</button>`:''}${b.currentVersionId?`<button class="secondary" data-chapter-map="${esc(b.currentVersionId)}">অধ্যায় মানচিত্র</button><button class="secondary" data-offline-review="${esc(b.currentVersionId)}">Offline Candidate Scan</button><button class="secondary" data-relation-version="${esc(b.currentVersionId)}">সম্পর্ক শনাক্ত</button><button class="secondary" data-prose-version="${esc(b.currentVersionId)}">অনুচ্ছেদ ও Table যাচাই</button>`:''}${b.originalFile?`<button class="secondary" data-open="${esc(b.id)}">মূল ফাইল খুলুন</button>${b.unprocessed||b.knowledgeStatus==='pending_extraction'||b.knowledgeStatus==='duplicate_detected'?`<button class="secondary" data-attach-original="${esc(b.id)}">এই বইয়ের Extracted Page JSON যুক্ত করুন</button>`:''}`:''}<button class="secondary" data-versions="${esc(b.workId||'')}">সংস্করণ ইতিহাস</button><button class="danger" data-delete="${esc(b.id)}">বই ও তার সব সংস্করণ মুছুন</button></div>`).join(''):'এখনো কোনো বই নেই।';await refreshSourceLinkOptions();}
async function showNearDuplicates(bookId){
 const book=await txn('readonly',store=>store.get(bookId));
 const audit=book?.importAudit?.nearDuplicateReview;
 const target=el('nearDuplicatePanel');
 if(!audit){target.textContent='এই বইয়ের জন্য V10.10 Near-duplicate Scan Report নেই।';return;}
 target.innerHTML=`<h3>${esc(book.title)} — Near-duplicate Review</h3><p class="muted">Similar text-এর candidate মাত্র। Similarity clinical equivalence নয়; কোনো পৃষ্ঠা বা সংস্করণ merge/delete করা হয়নি। Threshold ${(Number(audit.threshold||0.75)*100).toFixed(0)}% · Matched pairs ${Number(audit.matchedPairs||0)} · Compared ${Number(audit.candidateComparisons||0)} · Scan coverage ${Number(audit.examinedIncomingPages||0)} incoming / ${Number(audit.examinedExistingPages||0)} existing পৃষ্ঠা${audit.truncatedInput?' · বড় corpus-এর কিছু পৃষ্ঠা এই scan-এ অন্তর্ভুক্ত হয়নি':''}${audit.truncatedResults?' · বিস্তারিত তালিকায় প্রথম কয়েকটি match':''}</p>`+(audit.matches||[]).map(row=>`<article class="entry"><strong>পৃষ্ঠা ${esc(row.incomingPageLabel||row.incomingPage)} ↔ ${esc(row.existing.pageLabel||row.existing.page)}</strong><small>Text similarity ${(Number(row.similarity)*100).toFixed(1)}% · ${esc(row.existing.title||book.title)} · ${esc(row.existing.edition||'')} · ${esc(row.existing.source||'')}</small></article>`).join('')||'<p class="muted">Near-duplicate candidate পাওয়া যায়নি।</p>';
 target.scrollIntoView({behavior:'smooth',block:'nearest'});
}
async function showChapterMap(versionId){
 const engine=window.RogilipiKnowledgeEngine;
 const [chapters,pages]=await Promise.all([engine.getChapterMap(versionId,{limit:300}),engine.getVersionPages(versionId)]);
 activeChapterPages=pages;
 const version=await engine.getVersionById(versionId);
 const target=el('chapterMapPanel');
 target.innerHTML=`<h3>অধ্যায় মানচিত্র — ${esc(version?.title||'Book')} · ${esc(version?.edition||'')}</h3><p class="muted">কেবল মূল পাঠ্যে স্পষ্টভাবে মুদ্রিত Chapter/Section/অধ্যায় শিরোনাম দেখা যায়। অন্য ধরনের Heading সনাক্ত না-ও হতে পারে। Chapter map বইয়ের Indexed source-এর অংশ; কোনো clinical approval নয়।</p>`+(chapters.length?chapters.map((row,i)=>`<article class="entry"><strong>${esc(row.title)}</strong><small>উৎস ${esc(row.sourcePageLabel)} · ${esc(row.sourceEdition)}</small><button class="secondary" data-chapter-source="${esc(row.sourcePageId)}" type="button">মূল পৃষ্ঠার পাঠ দেখুন</button></article>`).join(''):'<p class="muted">এই সংস্করণে স্বয়ংক্রিয়ভাবে শনাক্তযোগ্য Chapter/Section heading পাওয়া যায়নি।</p>')+'<div id="chapterSourcePreview"></div>';
 target.scrollIntoView({behavior:'smooth',block:'nearest'});
}
async function showOfflineReview(versionId){
 const engine=window.RogilipiKnowledgeEngine;
 const [candidates,version]=await Promise.all([engine.getOfflineReviewCandidates(versionId,{limit:250}),engine.getVersionById(versionId)]);
 offlineReviewCandidates=candidates;offlineReviewVersionId=versionId;
 const target=el('offlineCandidatePanel');
 target.innerHTML=`<h3>Offline Candidate Scan — ${esc(version?.title||'Book')} · ${esc(version?.edition||'')}</h3><p class="muted">Rubric:, Remedy:, Symptom:, Modality: ইত্যাদি স্পষ্ট লেবেলযুক্ত মূল উৎস-লাইন থেকে candidate তৈরি হয়েছে। এটা AI diagnosis নয়; অন্যরকম গদ্যের ভেতরের তথ্য এখনো স্বয়ংক্রিয়ভাবে উদ্ধার করা হয় না। কোনো relation বা prescription স্বয়ংক্রিয়ভাবে তৈরি/গ্রহণ হবে না।</p>`+(candidates.length?`<p><b>${candidates.length}টি উৎস-লাইন Candidate</b></p><button id="stageOfflineReview" type="button">Pending Review Queue-এ যোগ করুন</button><button id="downloadOfflineReview" class="secondary" type="button">Structured Candidate JSON ডাউনলোড</button>`+candidates.slice(0,120).map(row=>`<article class="entry"><strong>${esc(typeLabel(row.type))}: ${esc(row.name)}</strong><small>${esc(row.sourcePageLabel)} · ${esc(row.sourceBookTitle)} · ${esc(row.sourceEdition)}</small><div class="quote">${esc(row.quote)}</div></article>`).join('')+(candidates.length>120?'<p class="muted">প্রথম ১২০টি Candidate Preview দেখানো হয়েছে; Import/Download-এ সব Candidate থাকবে।</p>':''):'<p class="muted">এই উৎসে explicit type label পাওয়া যায়নি। এর অর্থ বইয়ে কোনো চিকিৎসাগত তথ্য নেই এমন নয়; Structured JSON বা AI-assisted source extraction ব্যবহার করুন।</p>')+'<p id="offlineCandidateStatus" class="status"></p>';
 target.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function offlinePayload(){return window.RogilipiKnowledgeEngine.buildStructuredReviewPayloadFromCandidates(offlineReviewVersionId,offlineReviewCandidates);}
async function stageOfflineReview(){
 const payload=offlinePayload();
 const result=await window.RogilipiKnowledgeEngine.importStructuredKnowledge(payload);
 el('offlineCandidateStatus').textContent=`${result.entities}টি নতুন Entity Pending Review-এ যুক্ত · ${result.skippedDuplicates}টি duplicate বাদ। প্রথমে Source Check, পরে চিকিৎসকের Review।`;
 await Promise.all([showClinicalQueue(),showStats(),refreshCrossReferences()]);
}
function downloadOfflineReview(){
 const blob=new Blob([JSON.stringify(offlinePayload(),null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='Rogilipi_Offline_Knowledge_Candidates.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function showOfflineRelationships(versionId){
 const engine=window.RogilipiKnowledgeEngine,extractor=window.RogilipiRelationExtractor;
 if(!extractor)throw Error('Relation Extractor লোড হয়নি। পেজ Refresh করুন।');
 const [pages,version]=await Promise.all([engine.getVersionPages(versionId),engine.getVersionById(versionId)]);
 const report=extractor.extractFromPages(pages,{limit:250,pageLimit:5000});
 offlineRelationVersionId=versionId;offlineRelationScan=report;offlineRelationCandidates=report.candidates;
 const target=el('offlineRelationPanel');
 target.innerHTML=`<h3>${esc(version?.title||'Book')} · ${esc(version?.edition||'')} — Source Relation Scan</h3>
 <p class="muted">${report.scannedPages}/${report.totalPages}টি indexed page পরীক্ষা · ${report.candidates.length}টি explicit relationship candidate · ${report.skippedAmbiguous}টি অস্পষ্ট/অসমর্থিত line বাদ। ${report.truncatedInput?'এই বইয়ের সব লাইন পরীক্ষা হয়নি।':''} ${report.truncatedResults?'সর্বোচ্চ ২৫০টি ফল দেখানো হয়েছে।':''}</p>
 ${report.candidates.length?`<label><input type="checkbox" id="selectAllOfflineRelations" style="width:auto"> সব Candidate নির্বাচন</label>
 <div id="offlineRelationChoices">${report.candidates.map((row,index)=>`<article class="entry"><label><input type="checkbox" data-offline-relation-index="${index}" style="width:auto"> <strong>${esc(row.from.name)} → ${esc(row.to.name)}</strong> <small>${esc(row.type)}${row.grade===null?'':` · Grade ${row.grade} (${esc(row.gradeScale)})`}</small></label><small>${esc(row.sourceBookTitle)} · ${esc(row.sourceEdition)} · ${esc(row.sourcePageLabel)} · Line ${row.sourceLine}</small><div class="quote">${esc(row.quote)}</div></article>`).join('')}</div>
 <button id="stageOfflineRelations" type="button">নির্বাচিত সম্পর্ক Pending Review-তে যোগ করুন</button><button id="downloadOfflineRelations" class="secondary" type="button">Candidate JSON ডাউনলোড</button>`:
 '<p class="muted">এই বইতে নির্দিষ্ট Label-জোড়ার সম্পর্ক পাওয়া যায়নি। সাধারণ গদ্য বা Table থেকে অনুমান করে কোনো Relation বানানো হয়নি।</p>'}
 <p id="offlineRelationStatus" class="status" aria-live="polite"></p>`;
 target.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function selectedOfflineRelations(){
 const indexes=[...el('offlineRelationPanel').querySelectorAll('[data-offline-relation-index]:checked')].map(box=>Number(box.dataset.offlineRelationIndex));
 return indexes.map(index=>offlineRelationCandidates[index]).filter(Boolean);
}
function offlineRelationshipPayload(){
 if(!offlineRelationVersionId)throw Error('প্রথমে একটি বইয়ের সম্পর্ক শনাক্ত করুন।');
 return window.RogilipiRelationExtractor.buildPayload(offlineRelationVersionId,selectedOfflineRelations());
}
async function stageOfflineRelationships(){
 const payload=offlineRelationshipPayload();
 window.RogilipiKnowledgeEngine.validateStructuredPayload(payload);
 const result=await window.RogilipiKnowledgeEngine.importStructuredKnowledge(payload);
 el('offlineRelationStatus').textContent=`${result.entities}টি Entity ও ${result.relations}টি Relation Pending Review-এ যোগ হয়েছে; ${result.skippedDuplicates}টি আগে থেকেই ছিল। উৎস-পৃষ্ঠা ও উভয় Entity যাচাই করে তবেই Relation গ্রহণ করুন।`;
 await Promise.all([showClinicalQueue(),showStats(),refreshCrossReferences()]);
}
function downloadOfflineRelationships(){
 const payload=offlineRelationshipPayload();
 window.RogilipiKnowledgeEngine.validateStructuredPayload(payload);
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='Rogilipi_Explicit_Relationship_Candidates.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function showProseTableRelationships(versionId){
 const engine=window.RogilipiKnowledgeEngine,extractor=window.RogilipiProseTableExtractor;
 if(!extractor)throw Error('V10.12 Text/Table Extractor লোড হয়নি।');
 const [pages,version]=await Promise.all([engine.getVersionPages(versionId),engine.getVersionById(versionId)]);
 const report=extractor.extractFromPages(pages,{pageLimit:2000,limit:250});
 proseTableVersionId=versionId;proseTableSourcePages=pages;proseTableCandidates=report.candidates;
 const target=el('proseTablePanel');
 target.innerHTML=`<h3>V10.12 · ${esc(version?.title||'Book')} · ${esc(version?.edition||'')} — Text/Table Candidate Review</h3>
 <p class="muted">${report.scannedPages}/${report.totalPages}টি পৃষ্ঠা পরীক্ষা; ${report.inspectedLines}টি লাইন; ${report.candidates.length}টি explicit relationship candidate; ${report.skippedAmbiguous}টি অস্পষ্ট লাইন উপেক্ষা। ${report.truncatedInput?'সব পৃষ্ঠা/লাইন এই স্ক্যানে পরীক্ষা হয়নি।':''} ${report.truncatedResults?'প্রথম ২৫০টি Candidate দেখানো হয়েছে।':''} কোনো তথ্য স্বয়ংক্রিয়ভাবে Accepted নয়।</p>
 ${report.candidates.length?`<label><input type="checkbox" id="selectAllProseTable" style="width:auto"> সব Candidate নির্বাচন</label>
 <div id="proseTableChoices">${report.candidates.map((row,index)=>`<article class="entry"><label><input type="checkbox" data-prose-relation-index="${index}" style="width:auto"><strong>${esc(row.from.name)} → ${esc(row.to.name)}</strong><small>${esc(row.type)} · ${row.format==='source_table_row'?'Source Table':'Explicit source sentence'}${row.grade===null?'':` · Grade ${row.grade} (${esc(row.gradeScale)})`}</small></label><small>${esc(row.sourceBookTitle)} · ${esc(row.sourceEdition)} · ${esc(row.sourcePageLabel)} · Line ${row.sourceLine}</small>${row.headerLine?`<small>Table Header: ${esc(row.headerLine)}</small>`:''}<div class="quote">${esc(row.quote)}</div></article>`).join('')}</div>
 <button id="stageProseTable" type="button">নির্বাচিত Candidate Pending Review-তে পাঠান</button><button id="downloadProseTable" class="secondary" type="button">Source Candidate JSON ডাউনলোড</button>`:
 '<p class="muted">নির্দিষ্টভাবে সমর্থিত grammatical sentence বা Markdown Table পাওয়া যায়নি। অনুমান করে কোনো Relation তৈরি করা হয়নি।</p>'}
 <p id="proseTableStatus" class="status" aria-live="polite"></p>`;
 target.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function selectedProseTableRelationships(){
 const indexes=[...el('proseTablePanel').querySelectorAll('[data-prose-relation-index]:checked')].map(box=>Number(box.dataset.proseRelationIndex));
 return indexes.map(index=>proseTableCandidates[index]).filter(Boolean);
}
function proseTablePayload(){
 if(!proseTableVersionId)throw Error('প্রথমে বইয়ের অনুচ্ছেদ/Table Scan করুন।');
 return window.RogilipiProseTableExtractor.buildPayload(proseTableVersionId,selectedProseTableRelationships(),proseTableSourcePages);
}
async function stageProseTableRelationships(){
 const payload=proseTablePayload();
 window.RogilipiKnowledgeEngine.validateStructuredPayload(payload);
 const result=await window.RogilipiKnowledgeEngine.importStructuredKnowledge(payload);
 el('proseTableStatus').textContent=`${result.entities}টি Entity ও ${result.relations}টি Relation Pending Review-এ যোগ হয়েছে; ${result.skippedDuplicates}টি duplicate বাদ। পৃষ্ঠা Source Check ও চিকিৎসকের পৃথক Review ছাড়া এগুলো Accepted নয়।`;
 await Promise.all([showClinicalQueue(),showStats(),refreshCrossReferences()]);
}
function downloadProseTableRelationships(){
 const payload=proseTablePayload();
 window.RogilipiKnowledgeEngine.validateStructuredPayload(payload);
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='Rogilipi_V10_12_Prose_Table_Candidates.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function showVersions(workId){const rows=await window.RogilipiKnowledgeEngine.getWorkVersions(workId);el('versionsPanel').innerHTML=rows.length?`<h3>একই বইয়ের সংস্করণ ইতিহাস</h3>${rows.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))).map(v=>`<div class="entry"><strong>${esc(v.title)}</strong><small>${esc(v.author)} · ${esc(v.edition)} · ${esc(v.bookType)} · ${v.pageCount} পৃষ্ঠা · ${new Date(v.createdAt).toLocaleString('bn-BD')}</small><small>Version ID: <code>${esc(v.id)}</code></small><small>Content Fingerprint: ${esc(v.contentHash)} · Review: ${esc(v.reviewStatus)}</small><button class="secondary" data-copy-version="${esc(v.id)}">Version ID কপি</button></div>`).join('')}`:'এই বইয়ের সংস্করণ ইতিহাস পাওয়া যায়নি।';}
async function search(){const query=el('query').value.trim();if(!query){el('results').textContent='একটি শব্দ বা লক্ষণ লিখুন।';return;}const matches=await window.RogilipiKnowledgeEngine.search(query,50);chosen.clear();el('results').innerHTML=matches.length?matches.map((x,i)=>`<div class="entry"><label><input type="checkbox" data-choice="${i}" style="width:auto"> উৎস তুলনার জন্য নির্বাচন</label><span class="src">${esc(x.title)} · ${esc(x.author)} · ${esc(x.edition)} · পৃষ্ঠা ${esc(x.sourcePageLabel||x.page)} · ${esc(x.bookType)} · ${x.sourceCheckStatus==='checked'?'মূল পৃষ্ঠার সঙ্গে মিলিয়ে দেখা':'উৎস-পাঠ মিলিয়ে দেখা বাকি'} · Extraction: ${esc(x.extractionQuality||'not recorded')} · Clinical Review: ${esc(x.clinicalReviewStatus)}${x.duplicateWithinImport?' · একই বইয়ের repeated page':''}${x.duplicateInOtherSource?' · অন্য source-এ একই পাঠ':''}${x.nearDuplicateReview?' · কাছাকাছি পৃষ্ঠা: Review Candidate':''}</span><div class="quote">${esc(x.snippet)}</div><button type="button" class="secondary" data-source-check="${i}">${x.sourceCheckStatus==='checked'?'উৎস যাচাই প্রত্যাহার (Review-এ ফেরত)':'মূল পৃষ্ঠার সঙ্গে মিলিয়েছি'}</button></div>`).join(''):'Index করা বইয়ে কোনো মিল পাওয়া যায়নি।';window.__results=matches;}
function updateChoice(t){const i=Number(t.dataset.choice),r=window.__results?.[i];if(!r)return;if(t.checked){if(chosen.size>=6){t.checked=false;el('importStatus').textContent='সর্বোচ্চ ৬টি উদ্ধৃতি নির্বাচন করা যাবে।';return;}chosen.set(i,r);}else chosen.delete(i);}
async function extractStructuredCandidates(){
 if(!chosen.size)throw Error('প্রথমে অনুসন্ধান ফল থেকে ১–৬টি বইয়ের পৃষ্ঠা নির্বাচন করুন।');
 if(chosen.size>6)throw Error('সর্বোচ্চ ৬টি পৃষ্ঠা নির্বাচন করুন।');
 const selected=[...chosen.values()];
 const versionIds=new Set(selected.map(x=>x.versionId));
 if(versionIds.size!==1)throw Error('Structured candidate তৈরির জন্য একই বইয়ের একই সংস্করণের পৃষ্ঠা নির্বাচন করুন।');
 const excerpts=selected.map((x,i)=>({id:`S${i+1}`,title:x.title,author:x.author,edition:x.edition,page:String(x.page),text:x.snippet}));
 const sourceById=new Map(selected.map((x,i)=>[`S${i+1}`,x]));
 el('extractStatus').textContent='বইয়ের নির্বাচিত পৃষ্ঠা থেকে উৎসভিত্তিক Candidate Extract হচ্ছে…';
 const response=await fetch('/.netlify/functions/source-extraction',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({excerpts})});
 const data=await response.json();if(!response.ok)throw Error(data.error||'AI extraction পাওয়া যায়নি। Doctor Session ও AI Configuration পরীক্ষা করুন।');
 if(!Array.isArray(data.entities)||!data.entities.length){el('extractStatus').textContent=`কোনো যথেষ্ট স্পষ্ট structured candidate পাওয়া যায়নি। ${data.limitations||''}`;return;}
 const entityById=new Map(data.entities.map(x=>[x.id,x]));
 const entities=data.entities.map(x=>{const sid=x.source_ids.find(id=>sourceById.has(id));const source=sourceById.get(sid);if(!source)throw Error('Candidate-এর source page পাওয়া যায়নি।');return {type:x.type,name:x.name,description:x.description,language:'source language',page:String(source.page),sourcePageId:source.id,quote:x.quote};});
 const relations=(data.relations||[]).map(x=>{const sid=x.source_ids.find(id=>sourceById.has(id));const source=sourceById.get(sid);if(!source||!entityById.has(x.from_entity_id)||!entityById.has(x.to_entity_id))return null;return {type:x.type,from:{type:entityById.get(x.from_entity_id).type,name:entityById.get(x.from_entity_id).name},to:{type:entityById.get(x.to_entity_id).type,name:entityById.get(x.to_entity_id).name},grade:x.grade,gradeScale:x.grade_scale,page:String(source.page),sourcePageId:source.id,quote:x.quote};}).filter(Boolean);
 const result=await window.RogilipiKnowledgeEngine.importStructuredKnowledge({format:'rogilipi-structured-knowledge',schemaVersion:1,sourceVersionId:[...versionIds][0],extractionMethod:'ai_candidate_extraction',entities,relations});
 el('extractStatus').textContent=`AI extraction শেষ: ${result.entities}টি Entity, ${result.relations}টি Relation Pending Review-এ যোগ হয়েছে। ${data.limitations||'সব candidate যাচাই প্রয়োজন।'}`;
 await Promise.all([showClinicalQueue(),showStats()]);
}

async function searchMateriaDescriptors(type,inputId,resultId,attribute){
 const q=el(inputId).value.trim();if(!q){el(resultId).textContent='একটি লক্ষণ বা Modality লিখুন।';return;}
 const rows=await window.RogilipiKnowledgeEngine.searchClinicalEntities(q,type,false);
 el(resultId).innerHTML=rows.length?rows.map(x=>`<div class="entry"><label><input type="checkbox" ${attribute}="${esc(x.id)}" style="width:auto"> ${esc(x.name)}</label><small>${esc(x.sourceBookTitle)} · ${esc(x.sourceEdition)} · পৃষ্ঠা ${esc(x.sourcePage)}</small><div class="quote">${esc(x.sourceQuote)}</div></div>`).join(''):'Accepted তথ্য পাওয়া যায়নি। আগে বই Index, উৎস যাচাই ও Clinical Review সম্পন্ন করুন।';
}
async function runMateriaComparison(){
 const symptomIds=[...document.querySelectorAll('[data-materia-symptom-id]:checked')].map(x=>x.dataset.materiaSymptomId);
 const modalityIds=[...document.querySelectorAll('[data-materia-modality-id]:checked')].map(x=>x.dataset.materiaModalityId);
 if(!symptomIds.length&&!modalityIds.length)throw Error('তুলনার জন্য অন্তত একটি Accepted Symptom বা Modality নির্বাচন করুন।');
 if(symptomIds.length+modalityIds.length>20)throw Error('একবারে সর্বোচ্চ ২০টি Symptom ও Modality নির্বাচন করুন।');
 const rows=await window.RogilipiKnowledgeEngine.buildMateriaMedicaComparison(symptomIds,modalityIds);
 const target=el('materiaComparisonResults');
 if(!rows.length){target.innerHTML='<p class="muted">নির্বাচিত তথ্যের সঙ্গে কোনো Accepted Remedy Relation পাওয়া যায়নি। আরও উৎস-সমর্থিত তথ্য যুক্ত করুন।</p>';return;}
 target.innerHTML=`<p class="muted">নিচে উৎসে স্পষ্টভাবে যুক্ত Remedy-গুলো দেখানো হয়েছে। ক্রমটি শুধু নির্বাচিত descriptor-এর source-link সংখ্যার ভিত্তিতে; এটি চিকিৎসাগত র‍্যাঙ্কিং নয়। “এই উৎসে যুক্ত নয়” মানে বিরোধী লক্ষণ নয়।</p>`+rows.map(x=>`<article class="entry"><strong>${esc(x.remedy)}</strong><small>${esc(x.sourceBookTitle)} · ${esc(x.sourceAuthor)} · ${esc(x.sourceEdition)} · ${x.matchedCount}/${x.selectedCount} নির্বাচিত descriptor-এর সঙ্গে উৎসে সম্পর্ক পাওয়া গেছে · ${x.evidenceCount}টি উদ্ধৃত প্রমাণ</small>${x.matchedSymptoms.length?`<small><b>মিলযুক্ত Symptom:</b> ${x.matchedSymptoms.map(y=>esc(y.name)).join(' · ')}</small>`:''}${x.matchedModalities.length?`<small><b>মিলযুক্ত Modality:</b> ${x.matchedModalities.map(y=>esc(y.name)).join(' · ')}</small>`:''}${x.notLinkedInThisSource.length?`<small><b>এই উৎসে Remedy-র সঙ্গে যুক্ত করা হয়নি:</b> ${x.notLinkedInThisSource.map(y=>esc(y.name)).join(' · ')} — এটি অমিলের প্রমাণ নয়।</small>`:''}${x.differential.length?`<small><b>গ্রন্থে উল্লিখিত Differential:</b> ${x.differential.map(y=>`${esc(y.remedy)} (${esc(y.book)} · p.${esc(y.page)})`).join(' · ')}</small>`:''}<div class="quote">${x.evidence.map(e=>`${esc(e.book)} · ${esc(e.edition)} · p.${esc(e.page)}\n${esc(e.quote)}`).join('\n\n')}</div></article>`).join('');
 el('materiaComparisonStatus').textContent=`${rows.length}টি source-specific Remedy profile পাওয়া গেছে।`;
}

async function compare(){const symptom=el('symptom').value.trim();if(!symptom||symptom.length>500)throw Error('সর্বোচ্চ ৫০০ অক্ষরের পরিচয়বিহীন লক্ষণ লিখুন।');if(/(?:\+?8801|01)[0-9০-৯]{9}|@|(?:নাম|মোবাইল|ঠিকানা)\s*:/i.test(symptom))throw Error('পরিচয় শনাক্ত হতে পারে এমন তথ্য সরান।');if(!chosen.size)throw Error('বইয়ের অন্তত একটি উদ্ধৃতি নির্বাচন করুন।');const excerpts=[...chosen.values()].map((x,i)=>({id:`S${i+1}`,title:x.title,author:x.author,edition:x.edition,page:String(x.page),text:x.snippet}));el('compareResult').textContent='উৎস তুলনা করা হচ্ছে…';const r=await fetch('/.netlify/functions/source-comparison',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({symptom,excerpts})});const data=await r.json();if(!r.ok)throw Error(data.error||'AI তুলনা পাওয়া যায়নি।');el('compareResult').textContent=(data.matches||[]).map(x=>`${x.topic}: ${x.summary}\nসূত্র: ${(x.source_ids||[]).join(', ')}\n`).join('\n')+'\n'+(data.limitations||'');}
async function exportBackup(){el('backupStatus').textContent='Backup তৈরি হচ্ছে…';const data=await window.RogilipiKnowledgeEngine.exportBackup({includeOriginalFiles:el('includeOriginalFiles').checked});const blob=new Blob([JSON.stringify(data)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`Rogilipi_Knowledge_Backup_${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);el('backupStatus').textContent=`Backup তৈরি হয়েছে: ${data.books.length} বই, ${data.versions.length} সংস্করণ, ${data.knowledge.length} পৃষ্ঠা।`}
async function readKnowledgeBackupSelection(){const f=el('backupFile').files[0];if(!f)throw Error('আগে Knowledge Backup JSON নির্বাচন করুন।');if(f.size>250*1024*1024)throw Error('Backup ২৫০ MB-এর বেশি। ফাইলটি ছোট অংশে ভাগ করুন।');return JSON.parse(await f.text());}
function renderBackupPreflight(report){
 const target=el('backupPreflightResults');
 const additions=report.additions||{};
 const issues=report.issues||[];
 target.innerHTML=`<article class="entry"><strong>${report.safeToMerge?'Source Link যাচাই পাস — Merge সম্ভব':'Backup-এ সমস্যা — Merge বন্ধ থাকবে'}</strong><small>নতুন বই ${Number(additions.books||0)} · সংস্করণ ${Number(additions.versions||0)} · পৃষ্ঠা ${Number(additions.pages||0)} · Entity ${Number(additions.entities||0)} · Relation ${Number(additions.relations||0)} · আগে থেকে আছে ${Number(report.skippedExisting||0)}</small><small>Errors: ${Number(report.counts?.errors||0)} · Warnings: ${Number(report.counts?.warnings||0)} · দেখানো হয়নি: ${Number(report.counts?.omittedIssues||0)}</small>${issues.length?`<div class="quote">${issues.map(x=>`${esc(x.level)} · ${esc(x.code)} · ${esc(x.type)} · ${esc(x.id)}`).join('\n')}</div>`:''}<small>এই Preview কোনো বই, রোগীর রেকর্ড বা Prescription পরিবর্তন করে না। এটি উৎস-সংযোগ যাচাই, চিকিৎসাগত নির্ভুলতার নিশ্চয়তা নয়।</small></article>`;
}
async function previewKnowledgeBackup(){const payload=await readKnowledgeBackupSelection();el('backupStatus').textContent='Read-only Backup Preflight চলছে…';const report=await window.RogilipiKnowledgeEngine.preflightKnowledgeBackup(payload);renderBackupPreflight(report);el('backupStatus').textContent=report.safeToMerge?'Backup যাচাই পাস। চাইলে Restore/Merge করুন।':'Backup-এ সমস্যা পাওয়া গেছে; Restore/Merge হয়নি।';return report;}
async function importBackup(){const payload=await readKnowledgeBackupSelection();const report=await window.RogilipiKnowledgeEngine.preflightKnowledgeBackup(payload);renderBackupPreflight(report);if(!report.safeToMerge)throw Error(`Backup-এর ${report.counts.errors}টি উৎসগত সমস্যা সমাধান না করা পর্যন্ত Restore/Merge বন্ধ। কোনো ডেটা পরিবর্তন হয়নি।`);el('backupStatus').textContent='Preflight পাস। Backup Merge হচ্ছে…';const result=await window.RogilipiKnowledgeEngine.importBackup(payload);el('backupStatus').textContent=`Restore/Merge সম্পন্ন: ${result.books} বই, ${result.versions} সংস্করণ, ${result.pages} পৃষ্ঠা, ${result.entities} Entity, ${result.relations} Relation যোগ হয়েছে। আগের রেকর্ড overwrite করা হয়নি।`;el('backupFile').value='';await showBooks();await showStats();await showClinicalQueue();}
const typeLabel=type=>({rubric:'Rubric',remedy:'Remedy',symptom:'Symptom',modality:'Modality',condition:'Condition'}[type]||type);
async function importStructured(){const f=el('structuredFile').files[0];if(!f)throw Error('Structured Knowledge JSON নির্বাচন করুন।');if(f.size>15*1024*1024)throw Error('Structured JSON ১৫ MB-এর বেশি। ছোট ভাগে import করুন।');const payload=JSON.parse(await f.text());window.RogilipiKnowledgeEngine.validateStructuredPayload(payload);el('structuredStatus').textContent='Source page ও quote যাচাই করে import হচ্ছে…';const result=await window.RogilipiKnowledgeEngine.importStructuredKnowledge(payload);el('structuredStatus').textContent=`Import সম্পন্ন: ${result.entities}টি Entity, ${result.relations}টি Relation যোগ হয়েছে; ${result.skippedDuplicates}টি duplicate বাদ। সব নতুন entry Pending Review-এ আছে।`;el('structuredFile').value='';await Promise.all([showClinicalQueue(),showStats(),refreshCrossReferences()]);}
async function showClinicalQueue(){
 const engine=window.RogilipiKnowledgeEngine,workflow=window.RogilipiBilingualReview;
 const [data,books,pages]=await Promise.all([engine.getClinicalKnowledge(),all(),engine.getAll?engine.getAll('knowledge'):Promise.resolve([])]);
 const entityMap=new Map(data.entities.map(x=>[x.id,x])),bookMap=new Map(books.map(x=>[x.id,x]));
 const pageMap=new Map((pages||[]).map(x=>[x.id,x]));
 const readiness=workflow?.buildReviewReadiness(data.entities,data.relations,pages||[])||null;
 const pendingEntities=data.entities.filter(x=>x.reviewStatus==='pending_review'),pendingRelations=data.relations.filter(x=>x.reviewStatus==='pending_review');
 const acceptedEntities=data.entities.filter(x=>x.reviewStatus==='accepted').length,acceptedRelations=data.relations.filter(x=>x.reviewStatus==='accepted').length;
 const filter=el('v1013ReviewFilter')?.value||'all';
 const showFor=(item,kind)=>filter==='all'||(readiness?.[kind]?.get(item.id)?.ready === (filter==='ready'));
 const filteredEntities=pendingEntities.filter(x=>showFor(x,'entities'));
 const filteredRelations=pendingRelations.filter(x=>showFor(x,'relations'));
 const reviewTotal=filteredEntities.length+filteredRelations.length;
 const reviewPages=Math.max(1,Math.ceil(reviewTotal/REVIEW_PAGE_SIZE));
 clinicalReviewPage=Math.max(0,Math.min(clinicalReviewPage,reviewPages-1));
 const start=clinicalReviewPage*REVIEW_PAGE_SIZE;
 const visibleEntities=filteredEntities.slice(start,start+REVIEW_PAGE_SIZE);
 const visibleRelations=filteredRelations.slice(Math.max(0,start-filteredEntities.length),Math.max(0,start-filteredEntities.length)+Math.max(0,REVIEW_PAGE_SIZE-visibleEntities.length));
 const reasonMessages={source_page_missing_or_wrong_edition:'সঠিক বই/সংস্করণের পৃষ্ঠা পাওয়া যায়নি',source_page_not_checked:'মূল পৃষ্ঠার Text যাচাই বাকি',source_quote_mismatch:'মূল উদ্ধৃতি Indexed পৃষ্ঠায় মেলেনি',endpoint_missing:'সংশ্লিষ্ট Entity পাওয়া যায়নি',endpoint_wrong_edition:'Entity ও Relation-এর সংস্করণ এক নয়',endpoint_review_pending:'উভয় Entity এখনো Accepted নয়',from_source_not_ready:'From Entity-এর উৎস যাচাই দরকার',to_source_not_ready:'To Entity-এর উৎস যাচাই দরকার'};
 const readStatus=(row,kind)=>{
  const item=readiness?.[kind]?.get(row.id);
  if(!item)return '<small>উৎস ও Review Status যাচাই করুন।</small>';
  return item.ready?'<small>✓ উৎস যাচাই সম্পূর্ণ — চিকিৎসকের পর্যালোচনা প্রয়োজন</small>':`<small>আরও যাচাই দরকার: ${item.reasons.map(r=>esc(reasonMessages[r]||r)).join(' · ')}</small>`;
 };
 const sourceActions=row=>{
  const page=pageMap.get(row.sourcePageId);
  return `${page?.sourceCheckStatus==='checked'?'<small>✓ উৎস-পৃষ্ঠা checked</small>':`<button type="button" class="secondary" data-source-page-check="${esc(row.sourcePageId)}">মূল পৃষ্ঠার সঙ্গে মিলিয়েছি</button>`}${bookMap.get(row.sourceBookId)?.originalFile?`<button type="button" class="secondary" data-open-source-book="${esc(row.sourceBookId)}">মূল বই খুলুন</button>`:''}`;
 };
 const actions=(x,kind)=>{
  const isEntity=kind==='entities', status=readiness?.[kind]?.get(x.id),blocked=readiness&&!status?.ready;
  const prefix=isEntity?'entity':'relation';
  return `<label class="muted">চিকিৎসকের সংক্ষিপ্ত Review Note (ঐচ্ছিক)<input data-review-notes maxlength="1000" placeholder="যাচাই করা সংস্করণ/পৃষ্ঠা বা মন্তব্য"></label><button type="button" class="secondary" data-${prefix}-id="${esc(x.id)}" data-${prefix}-status="accepted" ${blocked?'disabled title="আগে উৎস ও পূর্বশর্ত যাচাই করুন"':''}>গ্রহণ</button><button type="button" class="danger" data-${prefix}-id="${esc(x.id)}" data-${prefix}-status="rejected">বাতিল</button>`;
 };
 const entityHtml=visibleEntities.map(x=>`<div class="entry"><strong>${esc(typeLabel(x.entityType))}: ${esc(x.name)}</strong><small>${esc(x.sourceBookTitle)} · ${esc(x.sourceAuthor)} · ${esc(x.sourceEdition)} · পৃষ্ঠা ${esc(x.sourcePage)} · Pending Review</small><div class="quote">${esc(x.sourceQuote)}</div>${readStatus(x,'entities')}${sourceActions(x)}${actions(x,'entities')}</div>`).join('');
 const relationHtml=visibleRelations.map(x=>{const from=entityMap.get(x.fromEntityId),to=entityMap.get(x.toEntityId);return `<div class="entry"><strong>${esc(from?.name||'Unknown')} → ${esc(to?.name||'Unknown')} (${esc(x.relationType)})</strong><small>${esc(x.sourceBookTitle)} · ${esc(x.sourceEdition)} · পৃষ্ঠা ${esc(x.sourcePage)} · Grade ${x.grade===null?'উল্লেখ নেই':esc(x.grade)} · ${esc(x.gradeScale)}</small><div class="quote">${esc(x.sourceQuote)}</div>${readStatus(x,'relations')}${sourceActions(x)}${actions(x,'relations')}</div>`;}).join('');
 const summary=readiness?.summary;
 if(el('v1013ReviewSummary'))el('v1013ReviewSummary').textContent=summary?`গ্রহণের পূর্বশর্ত পূরণ: Entity ${summary.readyEntities}/${summary.pendingEntities} · Relation ${summary.readyRelations}/${summary.pendingRelations}। গ্রহণ করার সিদ্ধান্ত চিকিৎসক নেবেন।`:'Source Readiness Loading / Version compatibility check';
 el('clinicalKnowledgeQueue').innerHTML=`<p class="muted">Pending Entity: ${pendingEntities.length} · Pending Relation: ${pendingRelations.length} · Accepted Entity: ${acceptedEntities} · Accepted Relation: ${acceptedRelations}</p><details ${filteredEntities.length||filteredRelations.length?'open':''}><summary>চিকিৎসক-পর্যালোচনা Queue (${filteredEntities.length+filteredRelations.length} filtered)</summary><p class="muted">প্রথমে মূল পৃষ্ঠার সঙ্গে extracted text মিলিয়ে দেখুন। তারপর Entity গ্রহণ করুন; Relation গ্রহণ করতে উভয় Entity আগে গ্রহণ করা থাকতে হবে। প্রস্তুত দেখানো মানে Clinical Approval নয়।</p>${entityHtml||'<p class="muted">এই Filter-এ Pending Entity নেই।</p>'}${relationHtml||'<p class="muted">এই Filter-এ Pending Relation নেই।</p>'}${reviewTotal>REVIEW_PAGE_SIZE?`<nav aria-label="Review pagination"><small>Review ${start+1}–${Math.min(start+REVIEW_PAGE_SIZE,reviewTotal)} / ${reviewTotal} · পৃষ্ঠা ${clinicalReviewPage+1}/${reviewPages}</small><br><button type="button" class="secondary" data-review-page="prev" ${clinicalReviewPage===0?'disabled':''}>আগের ৪০</button><button type="button" class="secondary" data-review-page="next" ${clinicalReviewPage>=reviewPages-1?'disabled':''}>পরের ৪০</button></nav>`:''}</details>`;
}

async function refreshCrossReferences(){
 const rows=await window.RogilipiKnowledgeEngine.findCrossReferenceCandidates({limit:120});
 const target=el('crossReferenceCandidates');
 target.innerHTML=rows.length?`<p class="muted">${rows.length}টি সম্ভাব্য cross-book name/alias match পাওয়া গেছে। এগুলো শুধু review candidate; source book যাচাই ছাড়া কোনো Entity merge বা synonym auto-approve হবে না।</p>`+rows.map(row=>`<article class="entry"><strong>${esc(typeLabel(row.entityType))} · ${row.matchType==='same_name'?'একই নাম':'উৎস-উদ্ধৃত Alias মিল'}</strong><small>Matched term: ${row.matchedTerms.map(esc).join(' · ')}</small><div class="grid"><div><b>${esc(row.left.name)}</b><small>${esc(row.left.sourceBookTitle)} · ${esc(row.left.sourceAuthor)} · ${esc(row.left.sourceEdition)} · p.${esc(row.left.sourcePage)}</small><div class="quote">${esc(row.left.sourceQuote)}</div></div><div><b>${esc(row.right.name)}</b><small>${esc(row.right.sourceBookTitle)} · ${esc(row.right.sourceAuthor)} · ${esc(row.right.sourceEdition)} · p.${esc(row.right.sourcePage)}</small><div class="quote">${esc(row.right.sourceQuote)}</div></div></div><small>দুইটি আলাদা Source Entity অক্ষত থাকবে। চিকিৎসক চাইলে ভবিষ্যৎ review-এর জন্য এই match ব্যবহার করতে পারেন।</small></article>`).join(''):'<p class="muted">এখনো cross-book name/alias match পাওয়া যায়নি।';
}
async function searchRubrics(){const q=el('rubricSearch').value.trim();if(!q){el('rubricResults').textContent='Rubric লিখুন।';return;}const rows=await window.RogilipiKnowledgeEngine.searchClinicalEntities(q,'rubric',false);el('rubricResults').innerHTML=rows.length?rows.map(x=>`<div class="entry"><label><input type="checkbox" data-rubric-id="${esc(x.id)}" style="width:auto"> ${esc(x.name)}</label><small>${esc(x.sourceBookTitle)} · ${esc(x.sourceEdition)} · পৃষ্ঠা ${esc(x.sourcePage)}</small><div class="quote">${esc(x.sourceQuote)}</div></div>`).join(''):'Accepted Rubric পাওয়া যায়নি। আগে Structured Entry import ও Review করুন।';}
async function runRepertory(){const ids=[...el('rubricResults').querySelectorAll('[data-rubric-id]:checked')].map(x=>x.dataset.rubricId);if(!ids.length)throw Error('তুলনার জন্য অন্তত একটি Accepted Rubric নির্বাচন করুন।');const rows=await window.RogilipiKnowledgeEngine.buildRepertoryCandidates(ids);el('repertoryResults').innerHTML=rows.length?`<p class="muted">প্রতিটি ফল আলাদা বই/সংস্করণে হিসাব করা হয়েছে। ভিন্ন Grade Scale একত্র করা হয়নি। এটি source coverage, চিকিৎসার নিশ্চয়তা নয়।</p>${rows.map(x=>`<div class="entry"><strong>${esc(x.remedy)}</strong><small>${esc(x.version?.title||'Source')} · ${esc(x.version?.edition||'')} · ${x.matchedCount}/${x.selectedCount} নির্বাচিত Rubric মিলে · Coverage ${(x.coverage*100).toFixed(0)}% · ${x.gradeTotal===null?'Grade total unavailable/conflict':`Grade total ${x.gradeTotal} (${esc(x.gradeScale)})`}</small><small>মিলেছে: ${x.matchedRubrics.map(r=>esc(r.name)).join(' · ')}</small>${x.gradeConflicts.length?`<small>একই Rubric-এর Grade-এ উৎসভেদে অমিল: ${x.gradeConflicts.map(esc).join(', ')}</small>`:''}<div class="quote">${x.sources.map(s=>`${esc(s.book)} · ${esc(s.edition)} · p.${esc(s.page)}: ${esc(s.quote)}`).join('\n\n')}</div></div>`).join('')}`:'এই নির্বাচিত Rubric-এর জন্য Accepted rubric-remedy relation পাওয়া যায়নি।';}
async function searchRemedies(){const q=el('remedySearch').value.trim();if(!q){el('remedyResults').textContent='Remedy নাম লিখুন।';return;}const rows=await window.RogilipiKnowledgeEngine.searchClinicalEntities(q,'remedy',false);const data=await window.RogilipiKnowledgeEngine.getClinicalKnowledge({reviewStatus:'accepted'});const map=new Map(data.entities.map(x=>[x.id,x]));el('remedyResults').innerHTML=rows.length?rows.map(x=>{const linked=data.relations.filter(r=>r.fromEntityId===x.id||r.toEntityId===x.id);return `<div class="entry"><strong>${esc(x.name)}</strong><small>${esc(x.sourceBookTitle)} · ${esc(x.sourceAuthor)} · ${esc(x.sourceEdition)} · পৃষ্ঠা ${esc(x.sourcePage)}</small><div class="quote">${esc(x.sourceQuote)}</div>${linked.map(r=>{const from=map.get(r.fromEntityId),to=map.get(r.toEntityId);return `<small>${esc(from?.name||'')} → ${esc(to?.name||'')} · ${esc(r.relationType)} · Grade ${r.grade===null?'—':esc(r.grade)} · p.${esc(r.sourcePage)}</small>`;}).join('')}</div>`;}).join(''):'Accepted Remedy Profile পাওয়া যায়নি।';}
const showError=id=>e=>{el(id).textContent=String(e.message||e)};

async function runIntegrityAudit(){
 const target=el('v1014AuditResults'),exportButton=el('v1014ExportIntegrity');
 exportButton.disabled=true;lastIntegrityAudit=null;
 target.textContent='বই, সংস্করণ ও উৎস-পৃষ্ঠা যাচাই হচ্ছে…';
 const report=await window.RogilipiKnowledgeEngine.auditKnowledgeIntegrity({maxIssues:250});
 lastIntegrityAudit=report;exportButton.disabled=false;
 const counts=report.counts;
 const status=report.integrityOk?'কোনো গুরুতর উৎস-সংযোগ সমস্যা পাওয়া যায়নি।':'কিছু উৎস-সংযোগের সমস্যা পাওয়া গেছে; যাচাই প্রয়োজন।';
 target.innerHTML=`<div class="entry"><strong>${esc(status)}</strong><small>${counts.books} বই · ${counts.versions} সংস্করণ · ${counts.pages} পৃষ্ঠা · ${counts.entities} Entity · ${counts.relations} Relation</small><small>Errors: ${counts.errors} · Warnings: ${counts.warnings} · Report limit: ${counts.displayedIssues} issue${counts.omittedIssues?` · আরও ${counts.omittedIssues} issue সারাংশে গণনা করা হয়েছে`:''}</small><p class="muted">Audit কোনো রেকর্ড পরিবর্তন করে না। Source verification ও Clinical Review চিকিৎসকই করবেন।</p></div>`+
  report.issues.map(item=>`<article class="entry"><strong>${item.level==='error'?'যাচাই প্রয়োজন':'সতর্কতা'} · ${esc(item.code)}</strong><small>${esc(item.kind)} · ${esc(item.sourceBookTitle||'উৎসের নাম পাওয়া যায়নি')} · ${esc(item.sourceVersionId)} · পৃষ্ঠা ${esc(item.sourcePage)}</small><small>Record ID: ${esc(item.id)}</small></article>`).join('');
}
function exportIntegrityAudit(){
 if(!lastIntegrityAudit)throw Error('আগে Integrity Audit চালান।');
 const blob=new Blob([JSON.stringify(lastIntegrityAudit,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');
 a.href=url;a.download='Rogilipi_Knowledge_Integrity_Audit_V10_14.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}

el('v1014RunIntegrity').onclick=()=>runIntegrityAudit().catch(showError('v1014AuditResults'));el('v1014ExportIntegrity').onclick=()=>{try{exportIntegrityAudit()}catch(error){el('v1014AuditResults').textContent=error.message||String(error)}};
// V10.18.1: Android picker Select is only a file-choice action. Automatically run the
// import for JSON/TXT/MD when the browser receives a file-change event. Do not
// auto-save PDFs/DOCX/EPUB: those are original-file storage, not indexed pages.
let ongoingBookImport=null;
function setImportFeedback(message,state=''){
 const node=el('importStatus');node.textContent=message;node.dataset.state=state;
}
async function submitSelectedBook(){
 if(ongoingBookImport)return ongoingBookImport;
 const file=el('file').files[0];
 if(!file){setImportFeedback('কোনো ফাইল নির্বাচিত হয়নি। প্রথমে JSON/TXT/MD ফাইল নির্বাচন করুন।','error');return;}
 el('importBtn').disabled=true;
 setImportFeedback(`${file.name} · Import চলছে… ফাইলটি সংরক্ষণ ও Index করা হচ্ছে।`,'busy');
 const work=(async()=>{
  try{
   await importBook();
   // Preserve importBook's detailed success/duplicate text.
   el('importStatus').dataset.state='ok';
   el('selectedFileHint').textContent='Import সম্পন্ন। আরেকটি বই যোগ করতে নতুন ফাইল নির্বাচন করুন।';
  }catch(error){
   const message=String(error?.message||error);
   const hint=/pages array/i.test(message)?' এটি সাধারণ JSON; Page JSON ফরম্যাট প্রয়োজন।':'';
   setImportFeedback(`Import হয়নি: ${message}${hint} আপনার বর্তমান বই/ডেটা পরিবর্তন হয়নি।`,'error');
   el('selectedFileHint').textContent=`${file.name} নির্বাচন আছে · Import ব্যর্থ। ফাইল ঠিক করে পুনরায় চেষ্টা করুন।`;
  }finally{
   el('importBtn').disabled=false;
  }
 })();
 ongoingBookImport=work;
 try{return await work}finally{ongoingBookImport=null}
}
el('file').addEventListener('change',()=>{
 const file=el('file').files[0];
 if(!file){el('selectedFileHint').textContent='ফাইল নির্বাচন হয়নি।';return;}
 const ext=file.name.split('.').pop().toLowerCase();
 el('selectedFileHint').textContent=`নির্বাচিত: ${file.name} (${(file.size/1024).toFixed(1)} KB)`;
 if(['json','txt','md'].includes(ext)){
  setImportFeedback('ফাইল পেয়েছি। স্বয়ংক্রিয় Index শুরু হচ্ছে…','busy');
  void submitSelectedBook();
 }else{
  setImportFeedback('মূল বইয়ের ফাইল নির্বাচন হয়েছে। সংরক্ষণ করতে সবুজ বোতাম চাপুন।','');
 }
});
el('showBookStorageStatus').onclick=async()=>{const status=el('bookStorageStatus');status.textContent='Storage পরীক্ষা হচ্ছে…';try{const e=window.RogilipiKnowledgeEngine;const [books,versions,pages]=await Promise.all([e.getAll('books'),e.getAll('bookVersions'),e.getAll('knowledge')]);const q=await navigator.storage?.estimate?.();status.textContent=`Origin: ${location.origin} | Books: ${books.length} | Versions: ${versions.length} | Indexed pages: ${pages.length} | Usage: ${q?.usage!=null?(q.usage/1048576).toFixed(2)+' MB':'অজানা'} | Browser quota: ${q?.quota!=null?(q.quota/1048576).toFixed(0)+' MB':'অজানা'}. এটি শুধু বর্তমান Browser-এর তথ্য; কোনো ডেটা বদলায়নি।`; }catch(err){status.textContent='Storage Status দেখা যায়নি: '+String(err.message||err);}};
el('requestPersistentBookStorage').onclick=async()=>{
 const status=el('bookStorageStatus');
 if(!navigator.storage?.persist){status.textContent='এই Browser-এ Persistent Storage API নেই। Backup Export করে রাখুন।';return;}
 try{
  const granted=await navigator.storage.persist();
  status.textContent=granted?'এই Browser এই Origin-এর Book Storage ধরে রাখার অনুমতি দিয়েছে। তবুও Backup রাখুন; Chrome Data মুছলে বই হারাতে পারে।':'এই Browser Persistent Storage নিশ্চিত করেনি। এটি স্বয়ংক্রিয়ভাবে বাড়ানো যায় না; নিয়মিত Knowledge Backup রাখুন।';
 }catch(err){status.textContent='Persistent Storage অনুরোধ সফল হয়নি: '+String(err.message||err);}
};
el('importBtn').onclick=()=>{void submitSelectedBook()};el('refresh').onclick=()=>Promise.all([showBooks(),showStats()]).catch(showError('importStatus'));el('searchBtn').onclick=()=>search().catch(showError('importStatus'));el('results').onchange=e=>{if(e.target.matches('[data-choice]'))updateChoice(e.target)};el('results').onclick=e=>{if(!e.target.matches('[data-source-check]'))return;const i=Number(e.target.dataset.sourceCheck),r=window.__results?.[i];if(!r)return;const targetStatus=r.sourceCheckStatus==='checked'?'needs_check':'checked';window.RogilipiKnowledgeEngine.setSourceCheckStatus(r.id,targetStatus).then(async result=>{r.sourceCheckStatus=targetStatus;e.target.textContent=targetStatus==='checked'?'উৎস যাচাই প্রত্যাহার (Review-এ ফেরত)':'মূল পৃষ্ঠার সঙ্গে মিলিয়েছি';el('importStatus').textContent=targetStatus==='checked'?'উৎস-পৃষ্ঠা যাচাই সংরক্ষিত। আগের অনুমোদন বাতিল হয়ে থাকলে তা নিজে থেকে ফেরত আসবে না।':`উৎস যাচাই প্রত্যাহার হয়েছে: ${result.invalidatedEntities||0}টি Entity ও ${result.invalidatedRelations||0}টি Relation Pending Review-এ ফেরত গেছে। কোনো মূল তথ্য মুছে যায়নি।`;await Promise.all([showStats(),showClinicalQueue()]);}).catch(showError('importStatus'));};
el('bookCatalogRecovery').onclick=e=>{const versionWork=e.target.dataset.versions;const chapterVersion=e.target.dataset.chapterMap;if(versionWork){showVersions(versionWork).catch(showError('importStatus'));return;}if(chapterVersion){showChapterMap(chapterVersion).catch(showError('chapterMapPanel'));return;}if(e.target.id!=='recoverBookCatalog')return;const button=e.target;button.disabled=true;button.textContent='তালিকা যাচাই হচ্ছে…';window.RogilipiKnowledgeEngine.recoverMissingBookListRecords().then(async report=>{el('importStatus').textContent=`বইয়ের তালিকা মেরামত: ${report.restored}টি Book Metadata ফেরত এসেছে। মূল Indexed পৃষ্ঠা, Version ও Clinical Review পরিবর্তিত হয়নি।`;await Promise.all([showBooks(),showStats()]);}).catch(error=>{el('importStatus').textContent=`তালিকা ঠিক হয়নি: ${error.message||error}`;button.disabled=false;button.textContent='আবার তালিকা ঠিক করুন';});};
el('books').onclick=e=>{const attachId=e.target.dataset.attachOriginal;if(attachId){el('linkOriginalBook').value=attachId;el('file').focus();el('file').scrollIntoView?.({behavior:'smooth',block:'center'});el('importStatus').textContent='এই বইয়ের মূল ফাইল নির্বাচন করা হয়েছে। একই মূল PDF থেকে তৈরি SHA-256-সহ Page JSON আপলোড করুন।';return;}const versionMap=e.target.dataset.chapterMap,offline=e.target.dataset.offlineReview,nearId=e.target.dataset.nearBook,relVersion=e.target.dataset.relationVersion,proseVersion=e.target.dataset.proseVersion;if(proseVersion){showProseTableRelationships(proseVersion).catch(showError('proseTablePanel'));return;}if(relVersion){showOfflineRelationships(relVersion).catch(showError('offlineRelationPanel'));return;}if(versionMap){showChapterMap(versionMap).catch(showError('chapterMapPanel'));return;}if(offline){showOfflineReview(offline).catch(showError('offlineCandidatePanel'));return;}if(nearId){showNearDuplicates(nearId).catch(showError('nearDuplicatePanel'));return;}const openId=e.target.dataset.open;if(openId){txn('readonly',store=>store.get(openId)).then(b=>{if(!b?.originalFile)return;const url=URL.createObjectURL(b.originalFile);const a=document.createElement('a');a.href=url;a.download=b.originalFile.name||b.title;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}).catch(showError('importStatus'));return;}const workId=e.target.dataset.versions;if(workId){showVersions(workId).catch(showError('importStatus'));return;}const id=e.target.dataset.delete;if(id)window.RogilipiKnowledgeEngine.removeBook(id).then(()=>Promise.all([showBooks(),showStats()])).catch(showError('importStatus'));};
el('compareBtn').onclick=()=>compare().catch(showError('compareResult'));el('extractStructuredBtn').onclick=()=>extractStructuredCandidates().catch(showError('extractStatus'));el('exportKnowledgeBackup').onclick=()=>exportBackup().catch(showError('backupStatus'));el('previewKnowledgeBackup').onclick=()=>previewKnowledgeBackup().catch(showError('backupStatus'));el('importKnowledgeBackup').onclick=()=>importBackup().catch(showError('backupStatus'));
el('importStructuredKnowledge').onclick=()=>importStructured().catch(showError('structuredStatus'));el('refreshClinicalKnowledge').onclick=()=>showClinicalQueue().catch(showError('structuredStatus'));el('refreshCrossReferences').onclick=()=>refreshCrossReferences().catch(showError('crossReferenceCandidates'));el('clinicalKnowledgeQueue').onclick=e=>{
 const flip=e.target.dataset.reviewPage;
 if(flip){clinicalReviewPage=Math.max(0,clinicalReviewPage+(flip==='next'?1:-1));showClinicalQueue().then(()=>el('clinicalKnowledgeQueue').scrollIntoView({behavior:'auto',block:'start'})).catch(showError('structuredStatus'));return;}
 const pageId=e.target.dataset.sourcePageCheck,openBook=e.target.dataset.openSourceBook;if(pageId){window.RogilipiKnowledgeEngine.setSourceCheckStatus(pageId,'checked').then(()=>Promise.all([showClinicalQueue(),showStats()])).catch(showError('structuredStatus'));return;}if(openBook){txn('readonly',store=>store.get(openBook)).then(b=>{if(!b?.originalFile)return;const url=URL.createObjectURL(b.originalFile),a=document.createElement('a');a.href=url;a.download=b.originalFile.name||b.title;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}).catch(showError('structuredStatus'));return;}const entityId=e.target.dataset.entityId,entityStatus=e.target.dataset.entityStatus,relationId=e.target.dataset.relationId,relationStatus=e.target.dataset.relationStatus;const note=e.target.closest('.entry')?.querySelector('[data-review-notes]')?.value||'';const action=entityId?window.RogilipiKnowledgeEngine.setEntityReviewStatus(entityId,entityStatus,'',note):relationId?window.RogilipiKnowledgeEngine.setRelationReviewStatus(relationId,relationStatus,'',note):null;if(action)action.then(()=>Promise.all([showClinicalQueue(),showStats(),refreshCrossReferences()])).catch(showError('structuredStatus'));};
el('v1013ReviewFilter').onchange=()=>{clinicalReviewPage=0;showClinicalQueue().catch(showError('structuredStatus'));};
async function runV1013BilingualSearch(){
 const query=el('v1013BilingualQuery').value.trim();if(!query)throw Error('প্রথমে লক্ষণ লিখুন।');
 const review=window.RogilipiBilingualReview;if(!review)throw Error('Bilingual Search Module পাওয়া যায়নি।');
 const results=await review.searchAccepted(window.RogilipiKnowledgeEngine,query,'symptom',35);
 const hints=results.hints.map(row=>row.english).join(' · ');
 el('v1013BilingualResults').innerHTML=`<p class="muted">Search terms: ${results.queries.map(esc).join(' · ')}${hints?` · Dictionary hint: ${esc(hints)}`:''}. এগুলো শুধু শব্দভিত্তিক খোঁজ, চিকিৎসাগত সমতুল্যতার প্রমাণ নয়।</p>`+
  (results.results.length?results.results.map(row=>`<article class="entry"><strong>${esc(row.name)}</strong><small>${esc(row.sourceBookTitle||'')} · ${esc(row.sourceAuthor||'')} · ${esc(row.sourceEdition||'')} · p.${esc(row.sourcePage||'')}</small><div class="quote">${esc(row.sourceQuote||'')}</div><small>Matched search: ${row.matchedSearchTerms.map(esc).join(' · ')} · Accepted Source Knowledge</small></article>`).join(''):'<p class="muted">কোনো Accepted Symptom পাওয়া যায়নি। আগে প্রাসঙ্গিক বইয়ের তথ্য যাচাই করে গ্রহণ করুন।</p>');
}
el('v1013RunBilingual').onclick=()=>runV1013BilingualSearch().catch(showError('v1013BilingualResults'));
el('searchMateriaSymptoms').onclick=()=>searchMateriaDescriptors('symptom','materiaSymptomSearch','materiaSymptomResults','data-materia-symptom-id').catch(showError('materiaSymptomResults'));
el('searchMateriaModalities').onclick=()=>searchMateriaDescriptors('modality','materiaModalitySearch','materiaModalityResults','data-materia-modality-id').catch(showError('materiaModalityResults'));
el('runMateriaComparison').onclick=()=>runMateriaComparison().catch(showError('materiaComparisonStatus'));
document.addEventListener('change',e=>{if(e.target.matches('[data-materia-symptom-id],[data-materia-modality-id]')){const count=document.querySelectorAll('[data-materia-symptom-id]:checked,[data-materia-modality-id]:checked').length;if(count>20){e.target.checked=false;el('materiaComparisonStatus').textContent='একবারে সর্বোচ্চ ২০টি Symptom ও Modality নির্বাচন করুন।';}}});
el('searchRubricBtn').onclick=()=>searchRubrics().catch(showError('structuredStatus'));el('runRepertoryComparison').onclick=()=>runRepertory().catch(showError('repertoryResults'));el('searchRemedyBtn').onclick=()=>searchRemedies().catch(showError('remedyResults'));el('rubricResults').onchange=e=>{if(e.target.matches('[data-rubric-id]')){const count=el('rubricResults').querySelectorAll('[data-rubric-id]:checked').length;if(count>20){e.target.checked=false;el('structuredStatus').textContent='একবারে সর্বোচ্চ ২০টি Rubric তুলনা করুন।';}}};
el('chapterMapPanel').onclick=e=>{
 const pageId=e.target.closest('[data-chapter-source]')?.dataset.chapterSource;
 if(!pageId)return;
 const page=activeChapterPages.find(row=>row.id===pageId),target=el('chapterSourcePreview');
 if(!page){target.textContent='এই পৃষ্ঠা পাওয়া যায়নি।';return;}
 target.innerHTML=`<article class="entry"><strong>${esc(page.title)} · ${esc(page.sourcePageLabel||page.page)}</strong><div class="quote">${esc(String(page.originalEnglish||page.text||'').slice(0,4000))}</div><small>মূল ফাইল ও source page যাচাই করে গ্রহণ করুন।</small></article>`;
};
el('offlineCandidatePanel').onclick=e=>{
 if(e.target.id==='stageOfflineReview')stageOfflineReview().catch(showError('offlineCandidateStatus'));
 if(e.target.id==='downloadOfflineReview'){try{downloadOfflineReview();}catch(error){el('offlineCandidateStatus').textContent=String(error.message||error);}}
};
el('offlineRelationPanel').onclick=e=>{
 if(e.target.id==='stageOfflineRelations')stageOfflineRelationships().catch(showError('offlineRelationStatus'));
 if(e.target.id==='downloadOfflineRelations'){try{downloadOfflineRelationships();}catch(error){el('offlineRelationStatus').textContent=String(error.message||error);}}
};
el('proseTablePanel').onclick=e=>{
 if(e.target.id==='stageProseTable')stageProseTableRelationships().catch(showError('proseTableStatus'));
 if(e.target.id==='downloadProseTable'){try{downloadProseTableRelationships();}catch(error){el('proseTableStatus').textContent=String(error.message||error);}}
};
el('proseTablePanel').onchange=e=>{
 if(e.target.id==='selectAllProseTable')el('proseTablePanel').querySelectorAll('[data-prose-relation-index]').forEach(box=>{box.checked=e.target.checked;});
};
el('offlineRelationPanel').onchange=e=>{
 if(e.target.id==='selectAllOfflineRelations'){
  el('offlineRelationPanel').querySelectorAll('[data-offline-relation-index]').forEach(box=>{box.checked=e.target.checked;});
 }
};
el('versionsPanel').onclick=e=>{const id=e.target.dataset.copyVersion;if(!id)return;navigator.clipboard?.writeText(id).then(()=>{e.target.textContent='কপি হয়েছে';}).catch(()=>{el('importStatus').textContent=`Version ID: ${id}`;});};
Promise.all([showBooks(),showStats(),showClinicalQueue(),refreshCrossReferences()]).catch(showError('importStatus'));
})();
