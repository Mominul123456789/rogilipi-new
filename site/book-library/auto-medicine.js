/* Rogilipi V10.23 — one-click, offline book case comparison.
 * Explicit source-quoted PENDING records can be compared without being
 * silently ACCEPTED. No automatic clinical approval, dose or prescription.
 * Page-text search supplies quotations when structured links are unavailable.
 */
(function(root){
'use strict';
const normalize=x=>String(x??'').normalize('NFC').toLocaleLowerCase().replace(/[\u200b-\u200f\ufeff]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EXCLUDED=/^(?:patientname|patientid|name|age|gender|phone|mobile|address|email|contact|weight|height|bmi|nid|id)$/i;
const STOP=new Set('the and or but with from under over worse better in on at by to of for a an is was are were be patient symptom symptoms লক্ষণ উপসর্গ সাধারণ শারীরিক মানসিক তার থেকে জন্য সঙ্গে হয় হয় আছে হলো এবং এই ওই'.split(/\s+/));
const ALIASES=[
 ['headache',['মাথাব্যথা','মাথা ব্যথা','headache','matha betha']],
 ['thirst',['তৃষ্ণা','পিপাসা','thirst']],
 ['itching',['চুলকানি','itching']],
 ['insomnia',['ঘুম আসতে দেরি','অনিদ্রা','insomnia']],
 ['nausea',['বমি বমি ভাব','বমিভাব','nausea']],
 ['vomiting',['বমি হওয়া','বমি হওয়া','vomiting']],
 ['cough',['কাশি','cough']],
 ['breathlessness',['শ্বাসকষ্ট','breathlessness']],
 ['anxiety',['উদ্বেগ','anxiety']],
 ['fear',['ভয়','ভয়','fear']],
 ['fever',['জ্বর','fever']],
 ['dizziness',['মাথা ঘোরা','dizziness']],
 ['sweating',['ঘাম','sweating']],
 ['appetite',['ক্ষুধা','appetite']],
 ['weakness',['দুর্বলতা','weakness']]
];
function semanticText(value){
 let text=` ${normalize(value)} `;
 for(const [name,words] of ALIASES){
  if(words.some(w=>text.includes(` ${normalize(w)} `)))text+=` ${name} `;
 }
 return text;
}
function tokenize(value){return [...new Set(normalize(value).split(' ').filter(t=>t.length>2&&!STOP.has(t)))].slice(0,100);}
function cleanFacts(values){
 const seen=new Set(),out=[];
 for(const raw of Array.isArray(values)?values:[]){
  if(!raw || typeof raw!=='object')continue;
  const field=String(raw.field||raw.key||'').slice(0,120);
  if(EXCLUDED.test(field.replace(/[^a-z]/gi,''))||/^(?:patient|identity):/i.test(field))continue;
  const value=String(raw.value??'').trim().slice(0,500),label=String(raw.label||field||'লক্ষণ').trim().slice(0,160);
  if(value.length<2 || /^(?:না|none|n\/a|not applicable|প্রযোজ্য নয়|প্রযোজ্য নয়|উত্তর দিতে চাই না)$/i.test(value))continue;
  const key=normalize(field+'::'+value);if(seen.has(key))continue;seen.add(key);
  out.push({field,label,value});if(out.length>=400)break;
 }
 return out;
}
function matchesFact(entity,fact){
 const name=normalize(entity.name);if(!name)return false;
 const raw=normalize(`${fact.label} ${fact.value}`);
 const expanded=semanticText(`${fact.label} ${fact.value}`);
 // Exact printed phrase or a complete token match; never infer antonyms.
 if(name.length>=4 && (` ${raw} `).includes(` ${name} `))return true;
 const tokens=tokenize(name);if(!tokens.length)return false;
 if(tokens.length===1)return tokens[0].length>=4&&expanded.includes(` ${tokens[0]} `);
 return tokens.every(word=>expanded.includes(` ${word} `));
}
function analyzeFromData(factsInput=[], entities=[], relations=[], options={}){
 const facts=cleanFacts(factsInput);
 const allowed = options.includePending ? new Set(['accepted','pending_review']) : new Set(['accepted']);
 // Unverified extracts are compared as documentary claims only. A rejected
 // relation (or endpoint) can never reappear in this comparison.
 const accepted=new Map(entities.filter(x=>x?.id&&x.sourceVersionId&&allowed.has(x.reviewStatus)).map(x=>[x.id,x]));
 const linked=relations.filter(r=>r?.sourceVersionId&&r.sourceQuote&&allowed.has(r.reviewStatus));
 const byEntity=new Map();
 for(const e of accepted.values()){
  if(!['symptom','modality','rubric'].includes(e.entityType))continue;
  const found=facts.map((fact,i)=>matchesFact(e,fact)?i:-1).filter(i=>i>=0);
  if(found.length)byEntity.set(e.id,found);
 }
 const rubricFacts=new Map();
 for(const r of linked){
  if(r.relationType!=='symptom_rubric')continue;
  const a=accepted.get(r.fromEntityId),b=accepted.get(r.toEntityId);
  if(!a||!b||a.entityType!=='symptom'||b.entityType!=='rubric'||a.sourceVersionId!==r.sourceVersionId||b.sourceVersionId!==r.sourceVersionId)continue;
  const indices=byEntity.get(a.id)||[];if(indices.length){const out=rubricFacts.get(b.id)||new Set();indices.forEach(i=>out.add(i));rubricFacts.set(b.id,out);}
 }
 const results=new Map();
 for(const r of linked){
  if(!['remedy_symptom','modality_remedy','rubric_remedy'].includes(r.relationType))continue;
  const a=accepted.get(r.fromEntityId),b=accepted.get(r.toEntityId);
  if(!a||!b||a.sourceVersionId!==r.sourceVersionId||b.sourceVersionId!==r.sourceVersionId)continue;
  const remedy=r.relationType==='remedy_symptom'?a:b;
  const descriptor=r.relationType==='remedy_symptom'?b:a;
  if(remedy.entityType!=='remedy')continue;
  if(r.relationType==='remedy_symptom'&&descriptor.entityType!=='symptom')continue;
  if(r.relationType==='modality_remedy'&&descriptor.entityType!=='modality')continue;
  if(r.relationType==='rubric_remedy'&&descriptor.entityType!=='rubric')continue;
  const matched=r.relationType==='rubric_remedy' ? [...new Set([...(byEntity.get(descriptor.id)||[]),...(rubricFacts.get(descriptor.id)||[])])] : (byEntity.get(descriptor.id)||[]);
  if(!matched.length)continue;
  const key=`${r.sourceVersionId}::${remedy.id}`;
  let row=results.get(key);
  if(!row){row={remedy:remedy.name,remedyEntityId:remedy.id,sourceVersionId:r.sourceVersionId,sourceBookTitle:remedy.sourceBookTitle||r.sourceBookTitle||'',sourceAuthor:remedy.sourceAuthor||r.sourceAuthor||'',sourceEdition:remedy.sourceEdition||r.sourceEdition||'',matchedFactIndices:new Set(),evidence:[],seenEvidence:new Set(),hasPending:false};results.set(key,row);}
  matched.forEach(i=>row.matchedFactIndices.add(i));
  if(r.reviewStatus!=='accepted'||a.reviewStatus!=='accepted'||b.reviewStatus!=='accepted')row.hasPending=true;
  if(!row.seenEvidence.has(r.id)){
   row.seenEvidence.add(r.id);
   row.evidence.push({relationType:r.relationType,descriptor:descriptor.name,page:String(r.sourcePage||''),pageId:r.sourcePageId||'',quote:String(r.sourceQuote).slice(0,1200),book:r.sourceBookTitle||remedy.sourceBookTitle||'',edition:r.sourceEdition||remedy.sourceEdition||'',grade:r.grade??null,gradeScale:r.gradeScale||'',reviewStatus:r.reviewStatus,sourcePageId:r.sourcePageId||'',extractionMethod:r.extractionMethod||''});
  }
 }
 const out=[...results.values()].map(r=>{
  const matched=[...r.matchedFactIndices].sort((a,b)=>a-b);
  return {remedy:r.remedy,remedyEntityId:r.remedyEntityId,sourceVersionId:r.sourceVersionId,sourceBookTitle:r.sourceBookTitle,sourceAuthor:r.sourceAuthor,sourceEdition:r.sourceEdition,
   matchedFacts:matched.map(i=>facts[i]),unmatchedFacts:facts.filter((_,i)=>!r.matchedFactIndices.has(i)),
   matchedCount:matched.length,totalFacts:facts.length,coverage:facts.length?matched.length/facts.length:0,
   evidence:r.evidence.slice(0,60),reviewStatus:r.hasPending?'source_pending':'clinician_accepted',evidenceCount:r.evidence.length};
 });
 out.sort((a,b)=>b.matchedCount-a.matchedCount||b.evidenceCount-a.evidenceCount||a.sourceBookTitle.localeCompare(b.sourceBookTitle)||a.remedy.localeCompare(b.remedy));
 return {facts,results:out.slice(0,Math.max(1,Math.min(30,Number(options.limit||20)))),totalCandidates:out.length,method:options.includePending?'unreviewed-source-lexical-coverage-v2':'reviewed-source-lexical-coverage-v1',isClinicalRanking:false};
}
async function findSourcePassages(facts,engine,limit=6){
 if(typeof engine?.search!=='function')return [];
 // Search only a few distinct, substantive clinical answers; avoid PII,
 // generic question labels and repeated full-book scans on mobile devices.
 const queries=[];
 for(const fact of facts){
  const value=String(fact.value||'').trim();
  if(value.length<4||value.length>130||queries.includes(value))continue;
  queries.push(value);if(queries.length>=3)break;
 }
 const passages=[],seen=new Set();
 if(!queries.length)return passages;
 let found=[];
 // One full-book index scan instead of three large scans on mobile.
 try{found=await engine.search(queries.join(' ').slice(0,260),Math.min(30,limit*4));}catch(_error){return passages;}
 for(const page of found||[]){
  if(!page?.id||seen.has(page.id))continue;seen.add(page.id);
  passages.push({book:String(page.title||''),author:String(page.author||''),edition:String(page.edition||''),
   page:String(page.sourcePageLabel||page.page||''),snippet:String(page.snippet||'').slice(0,750),
   sourceType:String(page.sourceType||''),sourceCheckStatus:String(page.sourceCheckStatus||'pending')});
  if(passages.length>=limit)break;
 }
 return passages;
}
async function analyzeCase(facts,engine){
 if(!engine?.getClinicalKnowledge)throw Error('Knowledge Engine পাওয়া যায়নি।');
 // Read-only: do not change Clinical Review Status. Pending JSON/TXT pairs
 // already have a quote verified *literally* against indexed source text.
 const data=await engine.getClinicalKnowledge();
 const report=analyzeFromData(facts,data.entities,data.relations,{includePending:true});
 report.pendingUsed=report.results.some(row=>row.reviewStatus==='source_pending');
 report.sourcePassages=report.results.length?[]:await findSourcePassages(report.facts,engine);
 return report;
}
function renderHtml(analysis,options={}){
 const rows=analysis?.results||[];
 const intro=`<p style="font-size:12px;line-height:1.5;color:#4f665d">বইয়ের লেখা ও কেসের লক্ষণের তুলনা—এটি কার্যকর চিকিৎসা বা স্বয়ংক্রিয় প্রেসক্রিপশনের প্রমাণ নয়।</p>`;
 if(!analysis?.facts?.length)return intro+'<p>এই কেসে তুলনার মতো লক্ষণ পাওয়া যায়নি।</p>';
 const pageHits=(analysis.sourcePassages||[]).slice(0,8);
 if(!rows.length){
  if(!pageHits.length)return intro+`<p>${analysis.facts.length}টি কেস-তথ্য পাওয়া গেছে। আপলোড করা বইয়ের সঙ্গে নির্ভরযোগ্য পাঠগত মিল পাওয়া যায়নি। বইটি Indexed হয়েছে কি না দেখুন; এখানে কোনো Remedy অনুমান করা হয়নি।</p>`;
  return intro+`<p style="font-size:12px">${analysis.facts.length}টি Case Fact · ${pageHits.length}টি মূল বইয়ের পাঠ পাওয়া গেছে। নির্দিষ্ট Remedy সম্পর্ক পাওয়া যায়নি—তাই কোনো Remedy র‍্যাঙ্ক করা হচ্ছে না।</p>`+
    pageHits.map(p=>`<article class="rlk-result" style="border:1px solid #dcebe1;border-radius:10px;padding:10px;margin:8px 0"><strong>${esc(p.book)}</strong><small style="display:block">${esc(p.author)} · ${esc(p.edition)} · ${esc(/virtual|structured chapter/i.test(p.sourceType)?'ভার্চুয়াল অংশ':'পৃষ্ঠা')} ${esc(p.page)}</small><details><summary>মেলা বইয়ের অংশ দেখুন</summary><p style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px">${esc(p.snippet)}</p></details></article>`).join('');
 }
 return intro+`<p style="font-size:12px">${analysis.facts.length}টি Case Fact · ${analysis.totalCandidates}টি বইয়ের বর্ণনার সঙ্গে তুলনা · সর্বাধিক মেলা তথ্য আগে</p>`+
 rows.map((r,i)=>`<article class="rlk-result" style="border:1px solid #dcebe1;padding:12px;margin:9px 0;border-radius:11px;background:#f8fcf9"><strong>${i+1}. ${esc(r.remedy)}</strong><small style="display:block">${esc(r.sourceBookTitle)} · ${esc(r.sourceAuthor)} · ${esc(r.sourceEdition)} · ${r.matchedCount}/${r.totalFacts}টি লক্ষণের পাঠগত মিল</small><p style="font-size:12px">${r.reviewStatus==='source_pending'?'উৎসের উদ্ধৃতি পাওয়া গেছে · চিকিৎসক এখনো যাচাই করেননি':'চিকিৎসক-গৃহীত উৎস সম্পর্ক'}</p><p style="font-size:12px">মিলেছে: ${r.matchedFacts.map(f=>esc(f.label+': '+f.value)).join(' · ')}</p><details><summary style="cursor:pointer">উৎসের উদ্ধৃতি (${r.evidenceCount}) ও না-মেলা তথ্য</summary>${r.evidence.slice(0,12).map(e=>`<p style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px"><b>${esc(e.book)} · ${esc(e.edition)} · ${esc(e.page&&/v10\.20_native_json/.test(e.extractionMethod||'')?'ভার্চুয়াল অংশ':'পৃষ্ঠা')} ${esc(e.page)}</b><br>${esc(e.quote)}</p>`).join('')}<p style="font-size:12px">এখানে যে তথ্যের মিল পাওয়া যায়নি: ${r.unmatchedFacts.map(f=>esc(f.label)).join(' · ')||'—'}</p></details>${options.selectable?`<button type="button" data-auto-med-select="${i}" style="padding:8px 12px;background:#e6f4ec;color:#0c5b3d;border:1px solid #9ac8ac;border-radius:8px;margin-top:7px">চিকিৎসকের জন্য Candidate নির্বাচন</button>`:''}</article>`).join('');
}
function caseFactsFromRecord(record){
 const out=[];
 for(const [field,label] of [['complaints','প্রধান অভিযোগ'],['onset','শুরু'],['location','স্থান'],['modalities','বাড়ে/কমে'],['concomitants','সহযোগী লক্ষণ'],['generals','সাধারণ লক্ষণ'],['history','পূর্ব ইতিহাস'],['doctorNote','চিকিৎসকের পর্যবেক্ষণ']]){
  if(record?.[field])out.push({field,label,value:String(record[field])});
 }
 return cleanFacts(out);
}
root.RogilipiAutoMedicine=Object.freeze({normalize,cleanFacts,matchesFact,analyzeFromData,analyzeCase,findSourcePassages,renderHtml,caseFactsFromRecord});
})(window);
