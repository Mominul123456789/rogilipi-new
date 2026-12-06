/* Rogilipi V10.20 — transparent, source-linked chapter JSON import.
 * A structural parser, NOT a medical inference or AI diagnosis system.
 * Every imported candidate remains pending_review with a source quote.
 */
(function(root){
 'use strict';
 const MAX_PAGE_CHARS=48000;
 const CATEGORIES={
   mental_emotional_themes_traditional:'symptom',
   general_features_traditional:'symptom',
   body_system_examples_traditional:'symptom',
   symptoms:'symptom',
   physical_symptoms:'symptom',
   mental_symptoms:'symptom',
   keynotes:'symptom',
   aggravation_reported:'modality',
   amelioration_reported:'modality',
   modalities:'modality'
 };
 function isChapterBook(x){return !!(x && !Array.isArray(x.pages) && Array.isArray(x.chapters) && x.chapters.length>0);}
 function flatten(value,path='',out=[],depth=0){
   if(depth>18)throw Error('JSON nesting অত্যধিক গভীর; ১৮ স্তরের বেশি পড়া যাচ্ছে না।');
   if(value===undefined)return out;
   if(value===null){out.push({path:String(path||'value'),value:'null (explicit empty value)',candidateType:null});return out;}
   if(Array.isArray(value)){
     value.forEach((v,i)=>flatten(v,`${path}[${i}]`,out,depth+1));return out;
   }
   if(typeof value==='object'){
     Object.keys(value).forEach(k=>{if(k==='__proto__'||k==='constructor')return;flatten(value[k],path?`${path}.${k}`:k,out,depth+1)});return out;
   }
   const str=String(value).normalize('NFC').replace(/\r\n?/g,'\n').trim();
   if(!str)return out;
   // Preserve all source text, including multi-line statements, by folding line
   // endings visibly. Nothing is summarized or silently truncated.
   const safe=str.replace(/\n/g,' ⏎ ');
   const label=String(path||'value').slice(0,200);
   const step=MAX_PAGE_CHARS-300;
   if(safe.length>step){
     for(let i=0;i<safe.length;i+=step)out.push({path:`${label} [segment ${Math.floor(i/step)+1}]`,value:safe.slice(i,i+step),candidateType:null});
   }else out.push({path:label,value:safe,candidateType:null});
   return out;
 }
 function classification(path){
   // Only explicit structured fields are eligible. Prose and warnings remain searchable,
   // but are not made into symptom-remedy links by guesswork.
   if(/(?:^|\.)modalities_traditional\.(?:aggravation_reported|amelioration_reported)\[\d+\]$/.test(path))return 'modality';
   const match=path.match(/^([a-zA-Z_]+)\[\d+\]$/);
   if(match)return CATEGORIES[match[1]]||null;
   return null;
 }
 function toPagesAndCandidates(raw,opts={}){
   if(!isChapterBook(raw))throw Error('chapters array-সহ JSON নির্বাচন করুন। Page JSON হলে আগের Import পদ্ধতি ব্যবহার করুন।');
   if(raw.chapters.length>50000)throw Error('৫০,০০০-এর বেশি Chapter এক ফাইলে গ্রহণ করা হচ্ছে না। বই ভাগ করুন।');
   const maxPage=Math.max(6000,Math.min(MAX_PAGE_CHARS,Number(opts.maxPageChars||MAX_PAGE_CHARS)));
   const pages=[], entries=[];
   const addPage=(rows,label,remedy)=>{
     if(!rows.length)return;
     const number=pages.length+1,content=rows.map(r=>`${r.path}: ${r.value}`).join('\n');
     if(content.length>100000)throw Error('পৃষ্ঠা-খণ্ড অতিরিক্ত বড় হয়েছে।');
     pages.push({page:String(number),sourcePageLabel:label,originalEnglish:content,sourceType:'structured chapter JSON (generated virtual section; NOT printed page)',extractionMethod:'v10.20_structured_json',extractionQuality:'structured_text_present',originalPageNumberUnknown:true});
     if(!remedy)return;
     const nameLine=rows.find(r=>r.isRemedy);
     if(!nameLine)return;
     const heading=`${nameLine.path}: ${nameLine.value}`;
     const entity={type:'remedy',name:remedy,page:String(number),quote:heading};
     entries.push({kind:'entity',value:entity});
     for(const row of rows){
       if(!row.candidateType||row.value.length>220)continue;
       const quote=`${row.path}: ${row.value}`;
       if(quote.length<8||quote.length>1200)continue;
       const candidate={type:row.candidateType,name:row.value,page:String(number),quote};
       entries.push({kind:'entity',value:candidate});
       entries.push({kind:'relation',value:row.candidateType==='modality'?{
         type:'modality_remedy',from:{type:'modality',name:row.value},to:{type:'remedy',name:remedy},page:String(number),quote
       }:{type:'remedy_symptom',from:{type:'remedy',name:remedy},to:{type:'symptom',name:row.value},page:String(number),quote}});
     }
   };
   const top={};for(const [k,v] of Object.entries(raw)){if(k!=='chapters')top[k]=v;}
   const topRows=flatten(top);if(topRows.length){
     let group=[],size=0;
     for(const row of topRows){const n=row.path.length+row.value.length+4;if(group.length&&size+n>maxPage){addPage(group,'প্রাককথন / virtual section',null);group=[];size=0;}group.push(row);size+=n;}
     addPage(group,'প্রাককথন / virtual section',null);
   }
   for(let i=0;i<raw.chapters.length;i++){
     const chapter=raw.chapters[i];if(!chapter||typeof chapter!=='object'||Array.isArray(chapter))throw Error(`অধ্যায় ${i+1}: JSON object প্রয়োজন।`);
     const name=String(chapter.name_en||chapter.name_bn||chapter.remedy_name||'').trim();
     if(name.length<2||name.length>220)throw Error(`অধ্যায় ${i+1}: Remedy name_en/name_bn পাওয়া যায়নি।`);
     const namePath=chapter.name_en?'name_en':chapter.name_bn?'name_bn':'remedy_name';
     const nameRow={path:namePath,value:name,isRemedy:true,candidateType:null};
     // Flatten the entire chapter, not only known clinical fields; safety notes,
     // comparisons, questions, bibliographic references remain searchable.
     const all=flatten(chapter).filter(row=>row.path!==namePath).map(row=>({...row,candidateType:classification(row.path)}));
     let group=[nameRow],size=nameRow.path.length+nameRow.value.length+4,part=1;
     const flush=()=>{addPage(group,`অধ্যায় ${chapter.chapter_number||i+1} / অংশ ${part} (ভার্চুয়াল; মুদ্রিত পৃষ্ঠা নয়)`,name);part++;group=[nameRow];size=nameRow.path.length+nameRow.value.length+4;};
     for(const row of all){const n=row.path.length+row.value.length+4;if(group.length>1&&size+n>maxPage)flush();group.push(row);size+=n;}
     if(group.length>1)flush();else addPage(group,`অধ্যায় ${chapter.chapter_number||i+1} (ভার্চুয়াল)`,name);
   }
   if(pages.length>10000)throw Error('রূপান্তরে ১০,০০০-এর বেশি Virtual Section হয়েছে; কয়েকটি ফাইলে ভাগ করুন।');
   return {format:'rogilipi-smart-book-import',schemaVersion:1,
     book:{title:String(raw.title_bn||raw.title_en||raw.title||'Untitled JSON book'),author:String(raw.author||'লেখক উল্লেখ নেই'),edition:String(raw.edition||'সংস্করণ উল্লেখ নেই'),bookType:'materia-medica'},
     pages,entries,metadata:{chapters:raw.chapters.length,virtualSections:pages.length,
       candidates:entries.filter(x=>x.kind==='relation').length,
       note:'Only explicit array fields are mapped into PENDING historical entries. No clinical acceptance.'}};
 }
 function candidateBatches(plan,versionId,batchSize=250){
   const n=Math.max(10,Math.min(900,Number(batchSize)||250));
   const groups=new Map();
   for(const row of plan.entries){const pg=String(row.value.page);if(!groups.has(pg))groups.set(pg,[]);groups.get(pg).push(row);}
   const batches=[];
   for(const rows of groups.values()){
     const remedy=rows.find(r=>r.kind==='entity'&&r.value.type==='remedy');
     if(!remedy)continue;
     const details=rows.filter(r=>r!==remedy);
     for(let p=0;p<details.length;p+=n*2){
       const selection=details.slice(p,p+n*2);
       batches.push({format:'rogilipi-structured-knowledge',schemaVersion:1,sourceVersionId:versionId,
         extractionMethod:'v10.20_native_json_explicit_fields',
         entities:[remedy.value,...selection.filter(x=>x.kind==='entity').map(x=>x.value)],
         relations:selection.filter(x=>x.kind==='relation').map(x=>x.value)});
     }
     if(!details.length)batches.push({format:'rogilipi-structured-knowledge',schemaVersion:1,sourceVersionId:versionId,
       extractionMethod:'v10.20_native_json_explicit_fields',entities:[remedy.value],relations:[]});
   }
   return batches;
 }
 async function stagePending(engine,plan,versionId,onProgress=()=>{},batchSize=250){
   const batches=candidateBatches(plan,versionId,batchSize);
   let entities=0,relations=0,skippedDuplicates=0;
   for(let i=0;i<batches.length;i++){
     const result=await engine.importStructuredKnowledge(batches[i]);
     entities+=result.entities;relations+=result.relations;skippedDuplicates+=result.skippedDuplicates;
     onProgress({completed:i+1,total:batches.length,entities,relations});
     // Yield to the UI between chunks; keep the source and review statuses separate.
     if(i%4===3)await new Promise(resolve=>setTimeout(resolve,0));
   }
   return {entities,relations,skippedDuplicates,batches:batches.length};
 }
 const api={isChapterBook,toPagesAndCandidates,candidateBatches,stagePending};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 root.RogilipiSmartBook=api;
})(typeof window!=='undefined'?window:globalThis);
