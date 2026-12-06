/* Rogilipi V6 foundation. Versioned symptom / safety prompts for patient-assisted intake.
   Clinical questions require independent clinician review. No diagnosis/remedy inference. */
(() => {
 'use strict';
 const previous=window.RogilipiConversation;
 const Q=(key,text,stage,options,multiple=false,extra={})=>({key,field:key,text,stage,options,multiple,source:'offline-v6',...extra});
 const none='না, কোনোটিই নেই',unknown='নিশ্চিত নই';
 const pilesRx=/পাইলস|পাইস|অর্শ|অরশ|হেমোর|hemorrhoid|haemorrhoid|piles|মলদ্বারে গুটি/i;
 const pilesSafety=Q('pilesSafety','এখন কি অতিরিক্ত রক্তপাত, অজ্ঞান হওয়ার অনুভূতি, অসহনীয় ব্যথা বা সংক্রমণের কোনো লক্ষণ আছে?','safety',[
   none,'অনেক রক্ত যাচ্ছে বা রক্তপাত থামছে না','রক্তপাতের সঙ্গে মাথা ঘোরা/অজ্ঞান লাগছে','মলদ্বারে অসহনীয় ব্যথা','জ্বরের সঙ্গে মলদ্বারে ফুলে যাওয়া/পুঁজ','মল কালো বা আলকাতরার মতো',unknown],true,{required:true,safety:true});
 const pileQuestions=[
  Q('pilesSymptoms','মলদ্বারের কী কী সমস্যা হচ্ছে? (একাধিক নির্বাচন করতে পারেন)','particular',['পায়খানার সঙ্গে রক্ত যায়','মলদ্বারে গুটি বের হয়','ব্যথা হয়','চুলকায়','জ্বালাপোড়া করে','ফুলে থাকে','শ্লেষ্মা বের হয়','কোনোটিই নয়'],true,{required:true}),
  Q('pilesDuration','কতদিন ধরে এই সমস্যা হচ্ছে?','particular',['কয়েক দিন','১–৪ সপ্তাহ','১–৬ মাস','৬–১২ মাস','এক বছরের বেশি','বারবার ফিরে আসে',unknown],false,{required:true}),
  Q('pilesBloodColor','রক্ত দেখা গেলে রং বা ধরন কেমন?','particular',['টাটকা লাল','গাঢ় লাল','মলের সঙ্গে মিশে থাকে','মল কালো বা আলকাতরার মতো',unknown],true,{required:true,when:f=>/রক্ত/.test(f.pilesSymptoms||'')}),
  Q('pilesBloodAmount','রক্ত সাধারণত কতটা যায়?','particular',['শুধু টিস্যুতে লাগে','১–২ ফোঁটা','কয়েক ফোঁটা','বেশি পরিমাণে','পরিমাণ বুঝতে পারি না'],false,{required:true,when:f=>/রক্ত/.test(f.pilesSymptoms||'')}),
  Q('pilesBloodFrequency','কত ঘনঘন রক্তপাত হয়?','particular',['প্রতিবার পায়খানায়','প্রতিদিন','সপ্তাহে ১–২ দিন','মাঝে মাঝে','খুব কম',unknown],false,{required:true,when:f=>/রক্ত/.test(f.pilesSymptoms||'')}),
  Q('pilesLump','গুটি কখন বের হয় বা ফুলে ওঠে?','particular',['পায়খানার সময়','কাশি/চাপ দিলে','সব সময় বাইরে','শুধু বাইরের দিকে ফোলা','গুটি নেই',unknown],true,{required:true,when:f=>/গুটি|ফুলে/.test(f.pilesSymptoms||'')}),
  Q('pilesReduction','গুটি বের হলে কীভাবে ভেতরে যায়?','particular',['নিজে নিজে ঢুকে যায়','হাত দিয়ে ঢোকাতে হয়','ভেতরে যায় না','প্রযোজ্য নয়',unknown],false,{required:true,when:f=>/গুটি/.test(f.pilesSymptoms||'')}),
  Q('pilesPain','ব্যথা বা জ্বালার তীব্রতা কত?','particular',['ব্যথা নেই','হালকা (১–৩/১০)','মাঝারি (৪–৬/১০)','তীব্র (৭–১০/১০)',unknown],false,{required:true,when:f=>/ব্যথা|জ্বালা/.test(f.pilesSymptoms||'')}),
  Q('pilesPainType','ব্যথা বা জ্বালা থাকলে কেমন অনুভূত হয়?','particular',['জ্বালাপোড়া','কেটে যাওয়ার মতো','চাপ অনুভূত হয়','ধকধক করে','সারাক্ষণ থাকে','পায়খানার সময় বাড়ে',unknown],true,{when:f=>/ব্যথা|জ্বালা/.test(f.pilesSymptoms||'')}),
  Q('pilesWorse','কোন পরিস্থিতিতে বেশি হয়?','particular',['শক্ত পায়খানায়','চাপ দিলে','দীর্ঘক্ষণ বসলে','পায়খানার সময়','ভারী কাজ করলে','বিশেষ কারণ বুঝি না'],true,{required:true}),
  Q('pilesBetter','কী করলে আরাম হয়?','particular',['গরম পানিতে বসলে','বিশ্রামে','পায়খানার পরে','মলম/ওষুধে','কোনো কিছুতেই না',unknown],true,{required:true}),
  Q('stoolForm','আপনার মল সাধারণত কেমন হয়?','system',['স্বাভাবিক নরম','শক্ত, ছোট ছোট দানা','শক্ত ও বড়','নরম/পেস্টের মতো','পাতলা বা পানির মতো','কখনো শক্ত কখনো পাতলা',unknown],true,{required:true}),
  Q('stoolStrain','পায়খানার সময় চাপ দিতে হয় বা পুরোপুরি হয়নি মনে হয়?','system',['চাপ দিতে হয়','অসম্পূর্ণ মনে হয়','দীর্ঘক্ষণ বসে থাকি','তাড়াহুড়া/বেগ ধরে রাখতে পারি না','কোনোটিই নয়',unknown],true,{required:true}),
  Q('stoolFrequency','পায়খানা কত ঘনঘন হয়?','system',['দিনে একবার','দিনে একাধিকবার','২–৩ দিন পর পর','সপ্তাহে ১–২ বার','অনিয়মিত',unknown],false,{required:true}),
  Q('bowelChanges','সম্প্রতি পায়খানার অভ্যাস অস্বাভাবিকভাবে বদলেছে, কারণ ছাড়া ওজন কমছে বা পরিবারের অন্ত্রের ক্যানসারের ইতিহাস আছে?','history',['কোনোটিই নেই','নতুন করে পায়খানার অভ্যাস বদলেছে','কারণ ছাড়া ওজন কমেছে','পরিবারে অন্ত্রের ক্যানসার আছে','নিশ্চিত নই'],true,{required:true}),
  Q('bleedDizziness','রক্তপাতের কারণে মাথা ঘোরা, দুর্বলতা বা শ্বাসকষ্ট হচ্ছে?','history',['কোনোটিই নেই','মাথা ঘোরে','দুর্বল লাগে','শ্বাসকষ্ট হয়',unknown],true,{required:true,when:f=>/রক্ত/.test(f.pilesSymptoms||'')}),
  Q('bloodThinners','রক্ত পাতলা করার ওষুধসহ নিয়মিত কী ওষুধ খান?','history',['ওষুধ খাই না','রক্ত পাতলা করার ওষুধ','ব্যথানাশক','অন্যান্য নিয়মিত ওষুধ','ওষুধের নাম জানি না'],true,{required:true}),
  Q('pastPilesCare','আগে এই সমস্যার কোনো পরীক্ষা বা চিকিৎসা হয়েছে?','history',['কখনো হয়নি','মলম/সাপোজিটরি','চিকিৎসকের ওষুধ','ব্যান্ডিং বা অন্য প্রক্রিয়া','অপারেশন','পরীক্ষা করিয়েছি'],true,{required:true})
 ];
 // Optional, reusable system-review question blocks; activating one does not force other modules.
 const modules={
  stool:{label:'মল ও মলত্যাগ',questions:[Q('genStool','মলের ধরন, রং বা মলত্যাগ সম্পর্কে নতুন কিছু বলতে চান?','system',['স্বাভাবিক','শক্ত','পাতলা','মলে রক্ত','মলে শ্লেষ্মা','চাপ দিতে হয়',unknown],true)]},
  urine:{label:'প্রস্রাব',questions:[Q('genUrine','প্রস্রাবের বিষয়ে কোনো পরিবর্তন আছে?','system',['সমস্যা নেই','বারবার হয়','জ্বালা করে','কম হয়','রাতে বারবার উঠি','রং বদলেছে','প্রস্রাব আটকে যাচ্ছে',unknown],true)]},
  extremities:{label:'হাত-পা (Extremities)',questions:[Q('genExtremities','হাত-পায়ে কী কী অনুভূতি বা সমস্যা হয়?','system',['সমস্যা নেই','ঝিনঝিন','অবশ','ব্যথা','ফোলা','খিঁচুনি','দুর্বলতা','ঠান্ডা লাগে'],true)]},
  skin:{label:'ত্বক',questions:[Q('genSkin','ত্বকে কোনো বিশেষ পরিবর্তন বা সমস্যা হচ্ছে?','system',['সমস্যা নেই','চুলকানি','শুষ্ক','ফুসকুড়ি','রস/পুঁজ বের হয়','ফেটে যায়','রং বদলে যায়'],true)]},
  perspiration:{label:'ঘাম',questions:[Q('genSweat','ঘাম সাধারণত কেমন হয়?','physical',['স্বাভাবিক','বেশি','কম','রাতে বেশি','দুর্গন্ধ','নির্দিষ্ট স্থানে বেশি'],true)]},
  appetite:{label:'ক্ষুধা ও খাদ্য',questions:[Q('genAppetite','ক্ষুধা বা খাদ্য পছন্দে কী পরিবর্তন আছে?','physical',['স্বাভাবিক','ক্ষুধা কম','ক্ষুধা বেশি','মিষ্টি পছন্দ','লবণ পছন্দ','টক পছন্দ','খাবারে অরুচি'],true)]},
  dreams:{label:'ঘুম ও স্বপ্ন',questions:[Q('genDream','ঘুম বা স্বপ্নে কোন বিশেষ সমস্যা আছে?','physical',['সমস্যা নেই','ঘনঘন ঘুম ভাঙে','দুঃস্বপ্ন','ঘুম কম','অস্বাভাবিক স্বপ্ন','ঘুমিয়েও ক্লান্ত লাগে'],true)]},
  energy:{label:'শক্তি ও দুর্বলতা',questions:[Q('genEnergy','কখন দুর্বলতা বা ক্লান্তি বেশি অনুভব করেন?','physical',['দুর্বলতা নেই','সকালে','বিকেলে','পরিশ্রমে','বিশ্রামেও','খাওয়ার পরে'],true)]},
  abdomen:{label:'পেট ও হজম',questions:[Q('genAbdomen','পেট বা হজমের কোনো সমস্যা আছে?','system',['সমস্যা নেই','পেট ফাঁপা','গ্যাস','অম্বল','বমিভাব','পেটে ব্যথা'],true)]},
  respiratory:{label:'শ্বাসপ্রশ্বাস',questions:[Q('genRespiration','শ্বাসপ্রশ্বাসে কোনো অসুবিধা আছে?','system',['সমস্যা নেই','কাশি','হাঁপানি','শ্বাস নিতে কষ্ট','শ্বাস ছাড়তে কষ্ট','শ্বাসে শব্দ'],true)]},
  mouth:{label:'মুখ ও গলা',questions:[Q('genMouth','মুখ বা গলার কোনো বিশেষ সমস্যা আছে?','system',['সমস্যা নেই','মুখ শুকায়','অতিরিক্ত লালা','গিলতে কষ্ট','মুখে ঘা','স্বাদ বদলেছে'],true)]},
  senses:{label:'চোখ-কান-ইন্দ্রিয়',questions:[Q('genSenses','চোখ, কান বা অন্য ইন্দ্রিয়ে কোনো পরিবর্তন আছে?','system',['সমস্যা নেই','ঝাপসা দেখা','চোখ ব্যথা','কান ব্যথা','কানে শব্দ','শ্রবণ কমেছে'],true)]},
  weather:{label:'আবহাওয়ার প্রভাব',questions:[Q('genWeather','আবহাওয়া বা ঋতু বদলালে সমস্যা বদলায়?','physical',['বিশেষ প্রভাব নেই','ঠান্ডায় বাড়ে','গরমে বাড়ে','বৃষ্টিতে বাড়ে','আর্দ্রতায় বাড়ে','খোলা বাতাসে কমে'],true)]},
  movement:{label:'নড়াচড়া ও অবস্থান',questions:[Q('genMovement','নড়াচড়া বা শরীরের অবস্থানে সমস্যা বদলায়?','physical',['বিশেষ প্রভাব নেই','হাঁটলে বাড়ে','হাঁটলে কমে','শুয়ে কমে','বসে বাড়ে','চাপ দিলে কমে'],true)]},
  mental:{label:'মানসিক অবস্থা',questions:[Q('genMind','মানসিক অবস্থা বা মেজাজে কী পরিবর্তন লক্ষ্য করেন?','mental',['কোনো কারণ ছাড়াই মেজাজ খারাপ হয়','রাগ/বিরক্তি','উদ্বেগ/অতিরিক্ত চিন্তা','ভয়/আতঙ্ক','মন খারাপ/কান্না','অস্থিরতা','একাকিত্ব/একা থাকতে ইচ্ছা','বিশেষ পরিবর্তন নেই','উত্তর দিতে চাই না'],true)]},
  menstrual:{label:'মাসিক/প্রজনন (প্রযোজ্য হলে)',questions:[Q('genMenstrual','প্রযোজ্য হলে মাসিক বা গর্ভাবস্থার সঙ্গে সমস্যার কোনো সম্পর্ক আছে?','history',['প্রযোজ্য নয়','সম্পর্ক নেই','মাসিকে সমস্যা বাড়ে','অস্বাভাবিক রক্তপাত','গর্ভবতী','সাম্প্রতিক প্রসব',unknown],true)]},
  fever:{label:'জ্বর ও কাঁপুনি',questions:[Q('genFever','জ্বর বা কাঁপুনির কোনো সমস্যা আছে?','system',['জ্বর নেই','জ্বর আছে','কাঁপুনি হয়','জ্বরের পরে ঘাম','রাতে বেশি',unknown],true)]},
  sleep:{label:'ঘুম',questions:[Q('genSleep','ঘুম সম্পর্কে আর কোনো গুরুত্বপূর্ণ তথ্য আছে?','physical',['ভালো ঘুম','ঘুম আসে না','ঘুম ভাঙে','খুব বেশি ঘুম','নির্দিষ্ট অবস্থায় ঘুমাই'],true)]},
  thirst:{label:'তৃষ্ণা',questions:[Q('genThirst','সাধারণত তৃষ্ণা কেমন?','physical',['কম','স্বাভাবিক','বেশি','বারবার অল্প পানি','একবারে বেশি পানি'],false)]},
  thermal:{label:'গরম-ঠান্ডা',questions:[Q('genThermal','গরম বা ঠান্ডায় বিশেষ অস্বস্তি হয়?','physical',['গরমে','ঠান্ডায়','দুই অবস্থায়','বিশেষ পার্থক্য নেই'],false)]}
 };
 const cue={urine:/প্রস্রাব|urine/i,extremities:/হাত.?পা|পা ঝিনঝিন|অবশ|extremit|হাত ঝিনঝিন/i,skin:/ত্বক|চুলকা|র‍্যাশ|একজিমা|skin/i,abdomen:/পেট|গ্যাস|অম্বল/i,respiratory:/শ্বাস|কাশি|হাঁপানি/i,fever:/জ্বর|কাঁপুনি/i,stool:/মল|পায়খানা|কোষ্ঠ/i};
 function isPiles(s){return pilesRx.test(String(s||''));}
 function questionBank(chief,context={}){
   const facts=context.facts||{},modulesSelected=Array.isArray(context.modules)?context.modules:[];
   const base=previous.questionBank(chief,context);
   let bank;
   if(isPiles(chief)) {
     // No generic location/quality question for rectal bleeding: specific questions are more intelligible.
     const existing=new Map(base.map(v=>[v.key,v]));
     bank=[pilesSafety,...pileQuestions,...['sleep','thirst','thermal','sweat','foodDesire','mentalDetails','currentMedicines','otherHistory'].map(k=>existing.get(k)).filter(Boolean)];
   } else bank=base;
   const claimed=String(chief)+' '+Object.values(facts).join(' ');
   const requested=new Set([...modulesSelected,...Object.entries(cue).filter(([,rx])=>rx.test(claimed)).map(([key])=>key)]);
   for(const key of requested){
     if(!modules[key])continue;
     // A dedicated piles stool module is already captured with more useful detail.
     if(isPiles(chief)&&key==='stool')continue;
     for(const question of modules[key].questions)if(!bank.some(x=>x.field===question.field))bank.push(question);
   }
   // Conditions evaluated at answer-time so an absent symptom does not spawn many empty questions.
   return bank.filter(x=>!x.when||x.when(facts)).map(({when,...question})=>question);
 }
 function hasFact(value){const v=String(value??'').trim();return !!v&&!/^(জানি না|নিশ্চিত নই|উত্তর দিতে পারছি না)$/.test(v);}
 function nextOffline(chief,asked=[],facts={},context={}){
   return questionBank(chief,{...context,facts}).find(q=>!asked.includes(q.key)&&!hasFact(facts[q.field]))||null;
 }
 function pendingRequired(chief,asked=[],facts={},context={}) {
   return questionBank(chief,{...context,facts}).filter(q=>q.required&&!hasFact(facts[q.field]));
 }
 function nextSafety(chief,asked=[],facts={}) {
   return questionBank(chief,{facts}).find(q=>(q.safety||q.risk)&&!asked.includes(q.key))||null;
 }
 function alertFromAnswer(question,answer){
   const v=String(answer||'');
   if(question?.safety||question?.risk){
     if([none,'না','নেই','no'].includes(v.trim().toLowerCase()))return null;
     const picks=v.split(/\s*[,|]\s*/).map(x=>x.trim()).filter(Boolean);
     if(!picks.length||picks.every(x=>x===none||x==='না'))return null;
     if(picks.every(x=>x===unknown||x==='জানি না'))return {level:'review',message:'জরুরি লক্ষণ আছে কি না নিশ্চিত নয়। চিকিৎসককে দ্রুত যাচাই করতে হবে।'};
     if(picks.some(x=>/রক্তপাত|অনেক রক্ত|রক্ত যাচ্ছে|অজ্ঞান|অসহনীয়|জ্বর|পুঁজ|মল কালো|খিঁচুনি|দৃষ্টিসমস্যা|হঠাৎ.*তীব্র|শ্বাসকষ্ট|বুকব্যথা|দুর্বল|ঘাড় শক্ত/.test(x)))return {level:'emergency',message:'সম্ভাব্য গুরুতর লক্ষণ পাওয়া গেছে। এখনই জরুরি চিকিৎসা মূল্যায়ন নিন; প্রশ্ন শেষ করার জন্য অপেক্ষা করবেন না।'};
     return {level:'urgent',message:'ঝুঁকির লক্ষণ পাওয়া গেছে। দ্রুত চিকিৎসকের মূল্যায়ন প্রয়োজন।'};
   }
   if(/^(না|নেই|no\b|কোনোটিই নেই)/.test(v))return null;
   if(question?.field==='pilesSymptoms'&&/রক্ত/.test(v))return {level:'review',message:'মলদ্বার দিয়ে রক্তপাতের কারণ চিকিৎসককে যাচাই করতে হবে; শুধুমাত্র রোগীর ‘পাইলস’ বলা থেকে কারণ নিশ্চিত নয়।'};
   if(question?.field==='headCycle'&&/গর্ভাবস্থায় নতুন|প্রসবের পর নতুন/.test(v))return {level:'urgent',message:'গর্ভাবস্থা/প্রসবের পর নতুন মাথাব্যথার জন্য দ্রুত চিকিৎসক মূল্যায়ন জরুরি।'};
   if(question?.field==='headPattern'&&/ধরন বদলেছে|আগের তুলনায় বেশি হচ্ছে|সম্পূর্ণ নতুন/.test(v))return {level:'urgent',message:'নতুন বা বদলে যাওয়া মাথাব্যথার জন্য চিকিৎসককে দ্রুত মূল্যায়ন করতে হবে।'};
   if(question?.field==='headVomitingDetail'&&/পানিও রাখতে পারছি না/.test(v))return {level:'urgent',message:'বারবার বমি এবং পানি রাখতে না পারলে দ্রুত চিকিৎসা মূল্যায়ন প্রয়োজন।'};
   if(/অজ্ঞান|প্রচুর রক্ত|রক্তপাত থামছে না|অসহনীয় ব্যথা|কালো.*মল|প্রস্রাব আটকে|হঠাৎ.*(অবশ|দুর্বল)|শ্বাসকষ্ট.*বুক/.test(v))return {level:'emergency',message:'উত্তরে জরুরি লক্ষণের ইঙ্গিত পাওয়া গেছে। অবিলম্বে জরুরি মূল্যায়ন নিন; কেস ফর্ম পূরণে দেরি করবেন না।'};
   if(/কারণ ছাড়া ওজন কমেছে|পরিবারে অন্ত্রের ক্যানসার|পায়খানার অভ্যাস বদলেছে|রক্ত পাতলা/.test(v))return {level:'urgent',message:'গুরুত্বপূর্ণ ঝুঁকির তথ্য পাওয়া গেছে। চিকিৎসকের যথাযথ পরীক্ষা প্রয়োজন।'};
   return null;
 }
 function groupFor(stage){return {safety:'জরুরি সতর্কতা',particular:'প্রধান অভিযোগ ও বিশেষ লক্ষণ',system:'মল/প্রস্রাব/অঙ্গভিত্তিক লক্ষণ',physical:'শারীরিক সাধারণ লক্ষণ',mental:'মানসিক সাধারণ লক্ষণ',history:'চিকিৎসা ও পূর্বের ইতিহাস',review:'অতিরিক্ত অনুসন্ধান'}[stage]||'অন্যান্য';}
 function summary(conversation){
   const rows=(conversation?.answerLog||[]).map((r,index)=>({...r,_answerIndex:index,group:groupFor(r.stage)}));
   const groups={};for(const row of rows)(groups[row.group]??=[]).push(row);
   const pending=pendingRequired(conversation.chief,conversation.asked,conversation.facts,{modules:conversation.modules||[]});
   return {chief:conversation.chief,count:rows.length,groups,alerts:conversation.alerts||[],pending};
 }
 const exposed={...previous,questionBank,nextOffline,pendingRequired,nextSafety,isPiles,alertFromAnswer,modules,groupFor,summary};
 window.RogilipiV6=Object.freeze(exposed);
})();
