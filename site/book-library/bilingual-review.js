/* Rogilipi V10.13 — conservative bilingual lexical search + review readiness.
 * Lexical pairs are search hints only, NOT clinical equivalence, diagnosis,
 * materia medica assertions, rubric mappings or automatically accepted aliases.
 * No network, patient data, automatic clinical decisions or storage writes.
 */
(function(root){
'use strict';
const normalize = value => String(value ?? '').normalize('NFC').toLocaleLowerCase()
  .replace(/[\u200b-\u200f\ufeff]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
const LEXICON = Object.freeze([
  {key:'headache',english:'headache',bn:['মাথাব্যথা','মাথা ব্যথা','মাথা ধরে'],roman:['matha betha','matha byatha'],en:['headache']},
  {key:'migraine',english:'migraine',bn:['মাইগ্রেন'],roman:['migren'],en:['migraine']},
  {key:'nausea',english:'nausea',bn:['বমিভাব','বমি বমি ভাব','বমি ভাব'],roman:['bomi bomi bhab'],en:['nausea']},
  {key:'vomiting',english:'vomiting',bn:['বমি হওয়া','বমি হওয়া','বমি হচ্ছে'],roman:['bomi hocche'],en:['vomiting']},
  {key:'dizziness',english:'dizziness',bn:['মাথা ঘোরা','মাথাঘোরা'],roman:['matha ghora'],en:['dizziness','vertigo']},
  {key:'cough',english:'cough',bn:['কাশি'],roman:['kashi'],en:['cough']},
  {key:'breathlessness',english:'breathlessness',bn:['শ্বাসকষ্ট','শ্বাস নিতে কষ্ট'],roman:['shashkosto','shash kosto'],en:['breathlessness','shortness of breath']},
  {key:'fever',english:'fever',bn:['জ্বর'],roman:['jor'],en:['fever']},
  {key:'itching',english:'itching',bn:['চুলকানি','চুলকায়','চুলকায়'],roman:['chulkani'],en:['itching','pruritus']},
  {key:'burning',english:'burning sensation',bn:['জ্বালাপোড়া','জ্বালাপোড়া','জ্বালা অনুভূতি'],en:['burning sensation']},
  {key:'thirst',english:'thirst',bn:['তৃষ্ণা','পিপাসা'],roman:['pipasha'],en:['thirst']},
  {key:'appetite',english:'appetite',bn:['ক্ষুধা','খিদে'],en:['appetite']},
  {key:'insomnia',english:'insomnia',bn:['ঘুম হয় না','ঘুম হয় না','ঘুম আসতে দেরি'],en:['insomnia','difficulty falling asleep']},
  {key:'constipation',english:'constipation',bn:['কোষ্ঠকাঠিন্য','পায়খানা শক্ত','পায়খানা শক্ত'],en:['constipation']},
  {key:'diarrhea',english:'diarrhea',bn:['পাতলা পায়খানা','পাতলা পায়খানা','ডায়রিয়া','ডায়রিয়া'],en:['diarrhea']},
  {key:'palpitations',english:'palpitations',bn:['বুক ধড়ফড়','বুক ধড়ফড়'],en:['palpitations']},
  {key:'anxiety',english:'anxiety',bn:['উদ্বেগ','দুশ্চিন্তা'],roman:['duschinta'],en:['anxiety']},
  {key:'fear',english:'fear',bn:['ভয়','ভয়'],roman:['bhoy'],en:['fear']},
  {key:'sweating',english:'sweating',bn:['ঘাম বেশি','অতিরিক্ত ঘাম'],en:['sweating','perspiration']},
  {key:'abdominal-pain',english:'abdominal pain',bn:['পেটব্যথা','পেট ব্যথা'],roman:['pet betha'],en:['abdominal pain']},
  {key:'back-pain',english:'back pain',bn:['পিঠ ব্যথা','পিঠে ব্যথা'],en:['back pain']},
  {key:'joint-pain',english:'joint pain',bn:['জয়েন্ট ব্যথা','জয়েন্ট ব্যথা','গাঁটে ব্যথা'],en:['joint pain']},
  {key:'sore-throat',english:'sore throat',bn:['গলা ব্যথা','গলায় ব্যথা','গলায় ব্যথা'],roman:['gola betha'],en:['sore throat']},
  {key:'earache',english:'earache',bn:['কান ব্যথা','কানে ব্যথা'],roman:['kan betha'],en:['earache','ear pain']},
  {key:'toothache',english:'toothache',bn:['দাঁত ব্যথা','দাঁতে ব্যথা'],roman:['dat betha'],en:['toothache','tooth pain']},
  {key:'runny-nose',english:'runny nose',bn:['নাক দিয়ে পানি পড়ে','নাক দিয়ে পানি পড়ে'],roman:['nak diye pani pore'],en:['runny nose']},
  {key:'sneezing',english:'sneezing',bn:['হাঁচি','হাঁচি হচ্ছে'],roman:['hachi'],en:['sneezing']},
  {key:'rash',english:'skin rash',bn:['ত্বকে র‍্যাশ','গায়ে ফুসকুড়ি','গায়ে ফুসকুড়ি'],en:['skin rash']},
  {key:'swelling',english:'swelling',bn:['ফোলা','ফুলে গেছে','স্ফীতি'],roman:['fola'],en:['swelling']},
  {key:'weakness',english:'weakness',bn:['দুর্বলতা','শরীর দুর্বল'],roman:['durbolota'],en:['weakness']},
  {key:'fatigue',english:'fatigue',bn:['ক্লান্তি','সহজে ক্লান্ত'],en:['fatigue','tiredness']},
  {key:'dry-mouth',english:'dry mouth',bn:['মুখ শুকিয়ে যায়','মুখ শুকিয়ে যায়','মুখ শুষ্ক'],en:['dry mouth']},
  {key:'frequent-urination',english:'frequent urination',bn:['ঘন ঘন প্রস্রাব','বারবার প্রস্রাব'],roman:['ghon ghon prosrab'],en:['frequent urination']},
  {key:'painful-urination',english:'painful urination',bn:['প্রস্রাবে ব্যথা','প্রস্রাবের সময় ব্যথা','প্রস্রাবের সময় ব্যথা'],en:['painful urination']},
  {key:'chest-pain',english:'chest pain',bn:['বুক ব্যথা','বুকে ব্যথা'],roman:['buke betha'],en:['chest pain']},
  {key:'neck-pain',english:'neck pain',bn:['ঘাড় ব্যথা','ঘাড় ব্যথা'],en:['neck pain']},
  {key:'tremor',english:'tremor',bn:['হাত কাঁপা','হাত কাপে','কাঁপুনি'],roman:['hat kapa'],en:['tremor','shaking']},
  {key:'numbness',english:'numbness',bn:['অবশ লাগে','হাত অবশ','পা অবশ'],en:['numbness']},
  {key:'cramp',english:'muscle cramp',bn:['পেশিতে টান','মাংসপেশিতে টান'],en:['muscle cramp']}
]);
function phraseContained(text,phrase){return !!phrase && (` ${text} `).includes(` ${phrase} `);}
function suggestTerms(query, max=5){
 const cleaned=normalize(query);if(!cleaned)return [];
 const count=Math.max(1,Math.min(8,Number(max)||5));
 return LEXICON.filter(row=>[row.english,...row.en,...row.bn,...(row.roman||[])].some(term=>phraseContained(cleaned,normalize(term))))
  .slice(0,count).map(row=>({key:row.key,english:row.english,queryTerms:[...new Set([row.english,...row.en])],matchedIn:query,
    note:'Search hint only; check the original book and clinician review status.'}));
}
function expandQueries(query, max=5){
 const raw=String(query||'').trim();if(!raw)return [];
 const out=[raw];for(const row of suggestTerms(raw,max))for(const term of row.queryTerms){
  if(!out.some(x=>normalize(x)===normalize(term)))out.push(term);
  if(out.length>=1+max*2)return out;
 }return out;
}
async function searchAccepted(engine,query,type='symptom',max=25){
 if(!engine || typeof engine.searchClinicalEntities!=='function')throw Error('Knowledge Engine search unavailable.');
 const queries=expandQueries(query,5),results=new Map();
 for(const term of queries){
  const rows=await engine.searchClinicalEntities(term,type,false);
  for(const row of Array.isArray(rows)?rows:[]){
   if(!row || row.reviewStatus!=='accepted' || !row.id || (type && row.entityType!==type))continue;
   if(!results.has(row.id))results.set(row.id,{...row,matchedSearchTerms:[term]});
   else results.get(row.id).matchedSearchTerms.push(term);
   if(results.size>=max)break;
  }if(results.size>=max)break;
 }
 return {queries,results:[...results.values()].slice(0,max),hints:suggestTerms(query)};
}
function buildReviewReadiness(entities=[],relations=[],pages=[]){
 const entityMap=new Map(entities.map(row=>[row.id,row]));
 const pageMap=new Map(pages.map(row=>[row.id,row]));
 const entityStatuses=new Map(),relationStatuses=new Map();
 const matchesQuote=(page,quote)=>!!page && !!normalize(quote) && normalize(page.text||page.originalEnglish||'').includes(normalize(quote));
 const reasonsForSource=row=>{
  const page=pageMap.get(row.sourcePageId),reasons=[];
  if(!page || page.versionId!==row.sourceVersionId)reasons.push('source_page_missing_or_wrong_edition');
  else{
   if(page.sourceCheckStatus!=='checked')reasons.push('source_page_not_checked');
   if(!matchesQuote(page,row.sourceQuote))reasons.push('source_quote_mismatch');
  }
  return reasons;
 };
 for(const row of entities){const reasons=reasonsForSource(row);entityStatuses.set(row.id,{id:row.id,kind:'entity',ready:reasons.length===0,reasons});}
 for(const row of relations){
  const reasons=reasonsForSource(row);const from=entityMap.get(row.fromEntityId),to=entityMap.get(row.toEntityId);
  if(!from || !to)reasons.push('endpoint_missing');
  else{
   if(from.sourceVersionId!==row.sourceVersionId||to.sourceVersionId!==row.sourceVersionId)reasons.push('endpoint_wrong_edition');
   if(from.reviewStatus!=='accepted'||to.reviewStatus!=='accepted')reasons.push('endpoint_review_pending');
   if(from.reviewStatus==='accepted'&&entityStatuses.get(from.id)?.ready===false)reasons.push('from_source_not_ready');
   if(to.reviewStatus==='accepted'&&entityStatuses.get(to.id)?.ready===false)reasons.push('to_source_not_ready');
  }
  relationStatuses.set(row.id,{id:row.id,kind:'relation',ready:reasons.length===0,reasons});
 }
 const pendingEntities=entities.filter(row=>row.reviewStatus==='pending_review'),pendingRelations=relations.filter(row=>row.reviewStatus==='pending_review');
 return {entities:entityStatuses,relations:relationStatuses,
  summary:{pendingEntities:pendingEntities.length,pendingRelations:pendingRelations.length,
   readyEntities:pendingEntities.filter(row=>entityStatuses.get(row.id)?.ready).length,
   readyRelations:pendingRelations.filter(row=>relationStatuses.get(row.id)?.ready).length}};
}
root.RogilipiBilingualReview=Object.freeze({normalize,suggestTerms,expandQueries,searchAccepted,buildReviewReadiness});
})(window);
