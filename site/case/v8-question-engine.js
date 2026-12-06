/* Rogilipi V8 — per-condition question validation and adaptive blueprint layer.
   All 190 pre-existing category labels remain unchanged. Draft for clinician review:
   neither a diagnostic algorithm nor a promise of remedy selection. */
(()=>{
'use strict';
const previous=window.RogilipiV6, catalog=window.RogilipiConditionCatalogV62;
if(!previous||!Array.isArray(catalog)||catalog.length!==190)throw Error('V8 requires all 190 conditions');
const UNKNOWN='নিশ্চিত নই';
const numericChoices=['সংখ্যা, একক বা বিস্তারিত নিজের ভাষায় লিখব','রিপোর্টে আছে','আগের মান মনে নেই','এখনও মাপা হয়নি',UNKNOWN];
const descriptiveChoices=['নিজের ভাষায় বিস্তারিত লিখব','নির্দিষ্ট করে বলতে পারছি না','প্রযোজ্য নয়',UNKNOWN];
const bloodPressure=['বাড়িতে মাপা হয়েছে','ক্লিনিকে মাপা হয়েছে','পুরোনো রিপোর্টে আছে','মান জানি না',UNKNOWN];
const measurement=/রক্তচাপ|ক্রিয়েটিনিন|ক্রিয়েটিনিন|ALT|AST|SGPT|SGOT|বিলিরুবিন|LFT|রক্তে শর্করা|শর্করা|HbA1c|ভিটামিনের ঘাটতি|হরমোন|কোলেস্টেরল|ইউরিক|থাইরয়েড|থাইরয়েড|ডায়াবেটিস|ডায়াবেটিস/i;
const growth=/ওজন|অপুষ্টি|খাবারে অরুচি|ক্ষুধামান্দ্য|খাওয়ার সমস্যা|খাবার বেছে|ফ্যাটি লিভার|চুল পড়া|চুল পড়া|খুশকি/i;
const chronic=/কিডনি রোগ|CKD|কিডনি ফেইলিউর|লিভার|হেপাটাইটিস|সিরোসিস|হার্ট ফেইলিউর|হৃদরোগ|CAD|ডায়াবেটিস|ডায়াবেটিস|প্রস্টেটের সমস্যা/i;
const developmental=/অটিজম|ASD|ADHD|বিকাশ|কথা বলতে দেরি|ভাষা|হাঁটা শিখতে দেরি|শেখার অসুবিধা|সামাজিক যোগাযোগ|আচরণগত|অতিসংবেদনশীলতা/i;
const structural=/গাঁট|পাথর|ফোলা|পানি জমা|ফেইলিউর|বড় হওয়া/i;
const episodic=/ব্যথা|কাশি|হাঁচি|জ্বর|খিঁচুনি|চুলকানি|বমি|সর্দি|ঘোরা|ধড়ফড়|কাঁপুনি|ঘুম|অনিদ্রা|প্যানিক|আতঙ্ক|মাসিক|র‍্যাশ|আর্টিকারিয়া|শ্বাস|ডায়রিয়া|পাতলা পায়খানা|জ্বালা|রক্ত|আক্রমণ|খিঁচুনি/i;
const specialized={
 '21:0':[
  ['weightHistory','আগে ও এখন কত কেজি ওজন, কতদিনে পরিবর্তন হয়েছে?',['আগের ও বর্তমান ওজন ও তারিখ নিজের ভাষায় লিখব','ওজন অনেকদিন একই আছে','আগের ওজন জানি না','এখনও মাপিনি','নিশ্চিত নই']],
  ['weightTrend','ওজন বাড়ার ধরন কী?',['ধীরে ধীরে বেড়েছে','হঠাৎ বেড়েছে','বারবার ওঠানামা করছে','দীর্ঘদিন ধরে বেশি','জানি না']],
  ['weightLifestyle','খাদ্যাভ্যাস বা দৈনন্দিন সক্রিয়তার কোন পরিবর্তন হয়েছে?',['খাবারের পরিমাণ বেড়েছে','খাবারের পরিমাণ কমেছে','হাঁটাচলা কমেছে','ঘুম কমেছে','নতুন ওষুধ শুরু','উল্লেখযোগ্য পরিবর্তন নেই','জানি না']],
  ['weightAssociated','ওজন পরিবর্তনের সঙ্গে কোন লক্ষণ আছে?',['পা বা মুখ ফোলা','শ্বাসকষ্ট','ক্লান্তি','ঠান্ডা বেশি লাগে','ঘুমের সমস্যা','বিশেষ লক্ষণ নেই','নিশ্চিত নই']]
 ],
 '21:1':[
  ['weightLossHistory','আগে ও এখন কত কেজি, কতদিনে ওজন কমেছে?',['আগের ও বর্তমান ওজন ও সময় লিখব','ওজন মাপিনি','আগের ওজন জানা নেই','নিশ্চিত নই']],
  ['weightLossIntent','ওজন কি ইচ্ছা করে কমিয়েছেন?',['খাবার/ব্যায়াম বদলে কমিয়েছি','নিজে থেকে কমছে','নিশ্চিত নই']],
  ['weightLossRelated','ওজন কমার সঙ্গে কোন পরিবর্তন আছে?',['ক্ষুধা কমেছে','ক্ষুধা বেড়েছে','তৃষ্ণা/প্রস্রাব বেড়েছে','জ্বর বা রাতে ঘাম','পায়খানায় পরিবর্তন','দুর্বলতা','বিশেষ পরিবর্তন নেই','নিশ্চিত নই']]
 ],
 '17:2':[
  ['bpLatest','সর্বশেষ মাপা রক্তচাপ কত (উপরের/নিচের সংখ্যা, mmHg) এবং কখন মাপা?',numericChoices],
  ['bpMethod','রক্তচাপ কীভাবে মাপা হয়েছিল?',bloodPressure],
  ['bpTreatment','রক্তচাপের ওষুধ বা চিকিৎসা চলছে কি?',['হ্যাঁ, নিয়মিত','অনিয়মিত','না','ওষুধের নাম মনে নেই',UNKNOWN]]
 ],
 '17:3':[
  ['bpLatest','সর্বশেষ রক্তচাপ কত (উপরের/নিচের সংখ্যা, mmHg) এবং কখন মাপা?',numericChoices],
  ['bpRelated','নিচু রক্তচাপের সঙ্গে কোনো উপসর্গ হয়?',['মাথা ঘোরে','অজ্ঞান লাগে','দুর্বলতা','দাঁড়ালে সমস্যা','কোনো উপসর্গ নেই',UNKNOWN]]
 ],
 '10:9':[
  ['creatinineLatest','সর্বশেষ Creatinine কত, কোন এককে এবং পরীক্ষার তারিখ কী?',numericChoices],
  ['creatininePrevious','আগের Creatinine/eGFR মান জানা আছে?',numericChoices],
  ['renalContext','ডায়াবেটিস, রক্তচাপ, প্রস্রাব বা ফোলার সমস্যা আছে?',['ডায়াবেটিস','উচ্চ রক্তচাপ','প্রস্রাব কম','মুখ বা পা ফোলা','কোনোটিই জানা নেই',UNKNOWN]]
 ],
 '18:5':[
  ['glucoseLatest','সর্বশেষ শর্করার পরীক্ষার মান, একক ও সময় কী?',numericChoices],
  ['glucoseType','কোন পরীক্ষা হয়েছিল?',['খালি পেটে','খাওয়ার ২ ঘণ্টা পরে','র‌্যান্ডম','HbA1c','জানি না']],
  ['glucoseTreatment','ডায়াবেটিসের ওষুধ বা ইনসুলিন চলছে?',['ওষুধ','ইনসুলিন','উভয়ই','চিকিৎসা নেই',UNKNOWN]]
 ],
 '13:6':[
  ['asdCommunication','যোগাযোগের কোন জায়গায় অসুবিধা দেখা যায়?',['চোখে চোখ রাখা','নাম ধরে ডাকলে সাড়া','কথা বা ইশারা','পালাক্রমে খেলা/যোগাযোগ','অসুবিধা নেই',UNKNOWN]],
  ['asdRepetition','পুনরাবৃত্ত আচরণ বা রুটিন বদলালে অস্বস্তি আছে?',['একই কাজ পুনরাবৃত্তি','রুটিন বদলে অস্বস্তি','বিশেষ আগ্রহ','এমন কিছু নেই',UNKNOWN]],
  ['asdObservation','কত বয়স থেকে এবং কোন পরিবেশে লক্ষণ দেখা যাচ্ছে?',['শৈশবের শুরু','স্কুলে যাওয়ার পরে','বাড়িতে','স্কুলে','উভয় জায়গায়',UNKNOWN]]
 ],
 '13:7':[
  ['adhdSetting','মনোযোগ বা অতিসক্রিয়তার লক্ষণ কোথায় দেখা যায়?',['বাড়িতে','স্কুলে','উভয় জায়গায়','নির্দিষ্ট পরিস্থিতিতে',UNKNOWN]],
  ['adhdPattern','কোন আচরণ সবচেয়ে বেশি দেখা যায়?',['সহজে মনোযোগ সরে যায়','কাজ শেষ করতে কষ্ট','অতিরিক্ত নড়াচড়া','অপেক্ষা করতে অসুবিধা','অসুবিধা নেই',UNKNOWN]],
  ['adhdImpact','পড়াশোনা, খেলা বা দৈনন্দিন জীবনে কী প্রভাব পড়ছে?',['পড়াশোনা','বন্ধুত্ব/সামাজিকতা','বাড়ির কাজ','কোনো উল্লেখযোগ্য প্রভাব নেই',UNKNOWN]]
 ],
 '13:21':[
  ['childSeizureDuration','খিঁচুনি-সদৃশ ঘটনাটি সাধারণত কতক্ষণ থাকে?',['১ মিনিটের কম','১–৫ মিনিট','৫ মিনিটের বেশি','সময় মাপিনি',UNKNOWN]],
  ['childSeizureFeatures','ঘটনার সময় কী দেখা যায়?',['হাত-পা কাঁপে','শরীর শক্ত হয়','সাড়া দেয় না','শরীরের একপাশ','বিশেষভাবে বোঝা যায় না',UNKNOWN]],
  ['childSeizureRecovery','ঘটনার পর শিশু কেমন থাকে?',['স্বাভাবিক','ঘুমিয়ে পড়ে','বিভ্রান্ত থাকে','একপাশ দুর্বল লাগে',UNKNOWN]]
 ],
 '14:2':[
  ['insomniaKind','ঘুমের কোন সমস্যাটি বেশি?',['ঘুম আসতে দেরি','বারবার ঘুম ভাঙে','খুব ভোরে ঘুম ভাঙে','ঘুম হলেও বিশ্রাম লাগে না',UNKNOWN]],
  ['insomniaTiming','কখন ঘুমাতে যান, কখন ওঠেন এবং গড়ে কত ঘণ্টা ঘুম হয়?',numericChoices],
  ['insomniaFactors','ঘুমের সঙ্গে কোন পরিস্থিতি সম্পর্কিত?',['কাজের সময়সূচি','ক্যাফেইন','মানসিক চাপ','ব্যথা/শ্বাসের সমস্যা','কারণ বোঝা যায় না',UNKNOWN]]
 ],
 '7:6':[
  ['hairPattern','চুল পড়ার ধরন কী?',['সারা মাথায় পাতলা হচ্ছে','গোল গোল জায়গায় উঠছে','সামনের/মাঝের অংশে','চুল ভেঙে যাচ্ছে','নিশ্চিত নই']],
  ['hairScalp','মাথার ত্বকে অন্য কোনো সমস্যা আছে?',['চুলকানি','খুশকি','লালচে/ফোলা','ব্যথা','কোনো সমস্যা নেই',UNKNOWN]],
  ['hairTimeline','কতদিন ধরে এবং কোনো অসুখ/ওষুধের পরে শুরু হয়েছিল?',descriptiveChoices]
 ],
 '20:4':[
  ['lumpSite','গাঁটটি কোথায় এবং কতটি?',descriptiveChoices],
  ['lumpFeel','গাঁটের বৈশিষ্ট্য কী?',['নরম','শক্ত','চাপ দিলে নড়ে','নড়াচড়া করে না','আকার বাড়ছে','ব্যথা আছে','ব্যথা নেই',UNKNOWN]],
  ['lumpTime','কতদিন ধরে, আকারের পরিবর্তন হয়েছে কি?',descriptiveChoices]
 ],
 '21:4':[
  ['gainDifficulty','কতদিন ধরে ওজন বাড়ছে না এবং আগে কত ছিল?',numericChoices],
  ['gainEating','খাবার/হজমের অসুবিধা আছে?',['খাবার কম খাই','ক্ষুধা কম','বমি/পায়খানার সমস্যা','খাবার স্বাভাবিক','জানি না']],
  ['gainHistory','কোনো দীর্ঘস্থায়ী অসুখ বা নতুন ওষুধের ইতিহাস আছে?',['রিপোর্ট আছে','নতুন ওষুধ','আগের অসুখ','জানা নেই']]
 ],
 '21:3':[
  ['nutritionBasis','অপুষ্টির বিষয়টি কীভাবে জানা গেছে?',['ওজন/উচ্চতার মাপ','চিকিৎসকের মূল্যায়ন','রক্ত পরীক্ষা','নিজের ধারণা',UNKNOWN]],
  ['nutritionDiet','খাবারের বৈচিত্র্য ও পরিমাণ কেমন?',['পর্যাপ্ত নয়','কিছু খাবার এড়িয়ে চলি','খেতে কষ্ট','স্বাভাবিক',UNKNOWN]]
 ],
 '21:5':[
  ['vitaminType','কোন ভিটামিনের ঘাটতি রিপোর্টে উল্লেখ আছে?',['ভিটামিন ডি','ভিটামিন বি১২','ফোলেট','অন্য ভিটামিন','রিপোর্ট নেই',UNKNOWN]],
  ['vitaminResult','রিপোর্টের মান, একক ও তারিখ কী?',numericChoices]
 ]
};
const categories=new Map(catalog.map(c=>[c.id,c]));
function profile(c){
 const isMeasurement=measurement.test(c.name),isGrowth=growth.test(c.name),isDevelopment=developmental.test(c.name);
 const isChronic=chronic.test(c.name),isStructural=structural.test(c.name);
 return {id:c.id,name:c.name,category:c.category,categoryIndex:c.categoryIndex,
  type:isMeasurement?'measurement':isDevelopment?'developmental':isGrowth?'growth':isChronic?'chronic':isStructural?'structural':episodic.test(c.name)?'episodic':'general',
  showFrequency:!isMeasurement&&!isDevelopment&&!isGrowth&&!isChronic&&!isStructural&&episodic.test(c.name),
  showGenericModalities:!isMeasurement&&!isDevelopment&&!isGrowth&&!isChronic&&!isStructural,
  focus:specialized[c.id]?.map(x=>x[1])||[`${c.name} — লক্ষণের নির্দিষ্ট বর্ণনা, শুরু, সময়কাল ও দৈনন্দিন প্রভাব জানতে হবে; পরীক্ষার ফল হলে মান, একক ও তারিখ নিতে হবে।`],
  clinicalReview:'চিকিৎসক দ্বারা ভাষা ও প্রশ্নের প্রয়োজনীয়তা যাচাই বাকি'};
}
const profiles=Object.freeze(Object.fromEntries(catalog.map(c=>[c.id,Object.freeze(profile(c))])));
function make(id,suffix,text,opts,required=false){return {key:`v8_${id.replace(':','_')}_${suffix}`,field:`v8_${id.replace(':','_')}_${suffix}`,text,options:[...new Set([...opts,UNKNOWN])],stage:'particular',multiple:false,required,source:'v8-focused-draft'}}
function optionsMismatched(q,p){
 const opts=q.options||[],question=String(q.text||'');
 const binary=opts.filter(x=>/^(হ্যাঁ|না|মাঝে মাঝে|নিশ্চিত নই|জানি না)$/.test(x)).length>=Math.min(3,opts.length);
 const requiresDescription=/(কত|কোন|কেমন|কীভাবে|কোথায়|পরিমাণ|মাপ|মান|তারিখ|কী রকম|ধরন|প্রকৃতি|রং|লক্ষণ)/.test(question)&& !/(হয় কি|আছে কি|হয় কি)/.test(question);
 const meal=opts.filter(x=>/খাবারের আগে|খাবারের পরে|কিছু খাবারে|খাদ্যের সঙ্গে সম্পর্ক নেই/.test(x)).length>=3;
 const aboutMeals=/খাবার|খেলে|খাওয়ার পরে|খাওয়ার পরে|খাবারের সঙ্গে/.test(question);
 return q.key?.includes('_original_') && ((binary&&requiresDescription)||(meal&&!aboutMeals));
}
function repair(q,p){
 if(!optionsMismatched(q,p))return q;
 const text=String(q.text||'');
 const opts=/রক্তচাপ/.test(text)?numericChoices:/ক্রিয়েটিনিন|কোলেস্টেরল|HbA1c|ভিটামিন|মান|মাপ|পরিমাণ|কত/.test(text)?numericChoices:
  /খাওয়া|খাদ্য|হজম|ক্ষুধা/.test(text)?['স্বাভাবিক','কম খাই','খেতে অসুবিধা','পেটে অসুবিধা','নিজের ভাষায় লিখব',UNKNOWN]:descriptiveChoices;
 return {...q,options:opts,source:'v8-repaired-original',needsClinicianReview:true};
}
const baseline=previous.questionBank;
function questionBank(chief,context={}){
 const detected=previous.matchCondition(chief,context);const id=context.conditionId||detected?.id;
 if(!categories.has(id))return baseline(chief,context);
 const p=profiles[id];
 let existing=baseline(chief,{...context,conditionId:id}).filter(q=>{
  if(!p.showFrequency&&(/_frequency$/.test(q.key)||q.key==='frequency'))return false;
  if(!p.showGenericModalities&&(/_(worse|better)$/.test(q.key)||['worsePopular','betterPopular','feeling','intensity','place','side'].includes(q.key)))return false;
  if(p.type==='developmental'&&['feeling','place','intensity'].includes(q.key))return false;
  return true;
 }).map(q=>repair(q,p));
 const focus=(specialized[id]||[]).map(([suffix,text,options],index)=>make(id,suffix,text,options,index<2));
 const c=categories.get(id),itemIndex=Number(id.split(':')[1]);
 const facets=window.rogilipiComplaintFacets?.[c.categoryIndex]?.[itemIndex];
 // Every condition has a condition-specific observational profile, shared by offline and online paths.
 if(Array.isArray(facets)&&facets.length>=3){
  const question=make(id,'observedFeatures',`${c.name} সম্পর্কে রোগী নিজে কোন বৈশিষ্ট্যগুলো লক্ষ্য করেছেন?`,facets,true);
  question.multiple=true;question.source='v8-190-curated-facet';
  focus.push(question);
 }
 // Dynamic follow-ups remain from baseline. No blindly copied questionnaire is presented as clinician-approved.
 const unique=new Set(focus.map(q=>q.key));
 return [...focus,...existing.filter(q=>!unique.has(q.key))];
}
const nextOffline=(chief,asked=[],facts={},ctx={})=>questionBank(chief,{...ctx,facts}).find(q=>!asked.includes(q.key)&&!String(facts[q.field]??'').trim())||null;
const pendingRequired=(chief,asked=[],facts={},ctx={})=>questionBank(chief,{...ctx,facts}).filter(q=>q.required&&!String(facts[q.field]??'').trim());
const reviewSnapshot=c=>({...previous.reviewSnapshot(c),pending:pendingRequired(c?.chief||'',c?.asked||[],c?.facts||{},{conditionId:c?.conditionId||'',modules:c?.modules||[]})});
const api=Object.freeze({...previous,questionBank,nextOffline,pendingRequired,reviewSnapshot,v8Profiles:profiles,v8Version:'8.0-draft'});
window.RogilipiV6=api;window.RogilipiV8=api;
})();
