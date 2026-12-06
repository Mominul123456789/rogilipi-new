/* Rogilipi V5.1: audited offline clinical-question bank + options and other answers.
   Questionnaire support only, not a diagnostic decision rule. */
(() => {
  'use strict';
  const q = (key,text,stage,field,options,multiple=false,extra={}) => ({key,text,stage,field,options,multiple,source:'offline',...extra});
  const safetyNone='না, কোনোটিই নেই';
  const unknown='নিশ্চিত নই';
  const HEAD=/মাথা|মাইগ্রেন|headache|migraine/i;
  const CHEST=/বুকব্যথা|বুকে ব্যথা|শ্বাসকষ্ট|chest pain|breathless/i;
  const safetyHead=q('safety','মাথাব্যথার সঙ্গে এখন বা শুরুতে নিচের বিপজ্জনক লক্ষণগুলোর কোনোটি আছে কি?','safety','safety',[
    safetyNone,'হঠাৎ কয়েক মিনিটের মধ্যে জীবনের সবচেয়ে তীব্র মাথাব্যথা','নতুন হাত-পা দুর্বল/অবশ, কথা জড়িয়ে যাওয়া বা খিঁচুনি','অজ্ঞান, বিভ্রান্তি বা অস্বাভাবিক ঘুমঘুম ভাব','জ্বরের সঙ্গে ঘাড় শক্ত হয়ে যাওয়া','চোখে তীব্র ব্যথা/লাল চোখের সঙ্গে হঠাৎ দৃষ্টিসমস্যা','সাম্প্রতিক মাথায় আঘাতের পর মাথাব্যথা',unknown
  ],true,{required:true,safety:true});
  const safetyChest=q('safety','এখন কোন জরুরি লক্ষণ আছে?','safety','safety',[
    safetyNone,'নতুন/তীব্র বুকব্যথা বা বুকের চাপ','বিশ্রামে শ্বাসকষ্ট বা কথা বলতে কষ্ট','অজ্ঞান বা অস্বাভাবিক দুর্বলতা','ঠোঁট/মুখ নীল হয়ে যাওয়া','হঠাৎ বিভ্রান্তি বা গুরুতর অসুস্থতা',unknown
  ],true,{required:true,safety:true});
  const safetyDefault=q('safety','সমস্যার সঙ্গে এখন নিচের কোনো জরুরি লক্ষণ আছে?','safety','safety',[
    safetyNone,'অজ্ঞান, খিঁচুনি বা নতুন বিভ্রান্তি','হঠাৎ কথা জড়িয়ে যাওয়া বা হাত-পা দুর্বল হওয়া','তীব্র শ্বাসকষ্ট বা নতুন বুকব্যথা','অনিয়ন্ত্রিত রক্তপাত বা হঠাৎ অসহনীয় ব্যথা',unknown
  ],true,{required:true,safety:true});
  const headRisk=q('headRisk','মাথাব্যথার ক্ষেত্রে আর কোনো বিশেষ সতর্কতা বা ঝুঁকির বিষয় আছে?','safety','headRisk',[
    safetyNone,'আগের তুলনায় ব্যথার ধরন বদলেছে বা দ্রুত বাড়ছে','কাশি, চাপ দেওয়া বা ব্যায়ামে হঠাৎ মাথাব্যথা বাড়ে','শোয়া/দাঁড়ানোর সঙ্গে ব্যথা অনেক বদলায়','৫০ বছর বয়সের পর নতুন মাথাব্যথা শুরু','গর্ভাবস্থায় বা সন্তান প্রসবের পরে নতুন মাথাব্যথা','ক্যানসার বা রোগপ্রতিরোধ ক্ষমতা কম থাকার ইতিহাস','কারণ ছাড়া বারবার বমি বা নতুন দৃষ্টিসংক্রান্ত উপসর্গ',unknown
  ],true,{required:true,risk:true});
  const common=[
    q('place','সবচেয়ে বেশি কোন জায়গায় সমস্যা হচ্ছে?','particular','place',['ডান পাশে','বাম পাশে','দুই পাশে','মাঝখানে','চারদিকে বা পুরো অংশে','স্থান বদলায়',unknown],false,{required:true}),
    q('feeling','সমস্যাটি কেমন অনুভূত হয়?','particular','feeling',['ধকধক করে','চাপ/ভারী লাগে','টান বা খিঁচুনি','পোড়ে/জ্বালা করে','তীক্ষ্ণ বা সুচ ফোটার মতো','বোঝানো কঠিন',unknown],false,{required:true}),
    q('onset','সমস্যাটি কীভাবে শুরু হয়েছিল?','particular','onset',['হঠাৎ','ধীরে ধীরে','ঘুম থেকে উঠে','আঘাতের পরে','কোনো ঘটনার পরে','আগে থেকেই ছিল',unknown],false,{required:true}),
    q('duration','কতদিন ধরে হচ্ছে এবং একবার হলে কতক্ষণ স্থায়ী হয়?','particular','duration',['আজ শুরু','২–৭ দিন','১–৪ সপ্তাহ','১–১২ মাস','এক বছরের বেশি','মাঝেমধ্যে কয়েক মিনিট','কয়েক ঘণ্টা ধরে',unknown],false,{required:true}),
    q('intensity','সমস্যার তীব্রতা ০–১০-এর মধ্যে কত?','particular','intensity',['০–১ (প্রায় নেই)','২–৩ (কম)','৪–৫ (মাঝারি)','৬–৭ (বেশি)','৮–১০ (অত্যন্ত তীব্র)',unknown],false,{required:true}),
    q('worsePopular','কোন পরিস্থিতিতে সমস্যা বাড়ে? একাধিক বাছাই করতে পারেন।','particular','worsePopular',['সকালে','রাতে','আলোতে','শব্দে','নড়াচড়া বা পরিশ্রমে','গরমে','ঠান্ডায়','খাওয়ার পরে','মানসিক চাপে','কোনোটিতে নয়',unknown],true,{required:true}),
    q('betterPopular','কী করলে সমস্যা কমে?','particular','betterPopular',['বিশ্রামে','ঘুমালে','চাপ দিলে','গরম সেঁকে','ঠান্ডা সেঁকে','খোলা বাতাসে','ওষুধে','কোনো কিছুতেই না',unknown],true,{required:true}),
    q('associated','মূল সমস্যার সঙ্গে আর কী কী লক্ষণ হয়?','particular','associated',['বমি বমি ভাব','বমি','মাথা ঘোরা','দুর্বলতা','ঘাম','ঘুমের সমস্যা','ঝাপসা দেখা','জ্বর','বিশেষ কিছু নেই',unknown],true,{required:true}),
    q('sleep','সাধারণত ঘুম কেমন হয়?','physical','sleep',['ভালো ও পর্যাপ্ত','ঘুম কম','ঘুম বেশি','ঘনঘন ঘুম ভাঙে','ঘুম আসতে দেরি','ঘুমের পরও ক্লান্তি',unknown],true,{required:true}),
    q('thirst','সাধারণভাবে পানির তৃষ্ণা কেমন?','physical','thirst',['কম','স্বাভাবিক','বেশি','বারবার অল্প পানি','একবারে বেশি পানি',unknown],false,{required:true}),
    q('thermal','সাধারণত গরম-ঠান্ডার কোনটিতে বেশি অস্বস্তি?','physical','thermal',['গরমে','ঠান্ডায়','দুই অবস্থাতেই','কোনোটিতে বিশেষ নয়',unknown],false,{required:true}),
    q('sweat','ঘাম সম্পর্কে বিশেষ কিছু আছে?','physical','sweat',['স্বাভাবিক','বেশি','কম','রাতে ঘাম','বিশেষ গন্ধ হয়',unknown],true),
    q('foodDesire','ক্ষুধা বা খাবারের পছন্দে গুরুত্বপূর্ণ পরিবর্তন আছে?','physical','foodDesire',['স্বাভাবিক','ক্ষুধা কম','ক্ষুধা বেশি','মিষ্টি বেশি পছন্দ','নোনতা বেশি পছন্দ','কোনো খাবারে অরুচি',unknown],true),
    q('mentalDetails','সমস্যার সঙ্গে মানসিক চাপ, ভয় বা মেজাজের পরিবর্তনের সম্পর্ক আছে? (ইচ্ছা না হলে বাদ দিতে পারেন)','mental','mentalDetails',['সম্পর্ক নেই','দুশ্চিন্তায় বাড়ে','রাগ বা বিরক্তিতে বাড়ে','ভয় বা আতঙ্কে বাড়ে','মন খারাপ থাকলে বাড়ে','উত্তর দিতে চাই না',unknown],true,{required:true}),
    q('currentMedicines','এখন কোন চিকিৎসা বা ওষুধ ব্যবহার করছেন?','history','currentMedicines',['কোনো ওষুধ নয়','চিকিৎসকের দেওয়া ওষুধ','নিজে থেকে ব্যথার ওষুধ','নিয়মিত অন্য ওষুধ','বিকল্প চিকিৎসা',unknown],true,{required:true}),
    q('otherHistory','পূর্বের অসুস্থতা, অ্যালার্জি বা গুরুত্বপূর্ণ স্বাস্থ্য ইতিহাস কী আছে?','history','otherHistory',['উল্লেখযোগ্য ইতিহাস নেই','উচ্চ রক্তচাপ','ডায়াবেটিস','ওষুধে অ্যালার্জি','সাম্প্রতিক সংক্রমণ','আগেও একই সমস্যা হয়েছিল',unknown],true,{required:true})
  ];
  const headExtra=[
    q('headPattern','আগে থেকে মাথাব্যথা থাকলে এখন কি আগের তুলনায় আলাদা বা বাড়ছে?','particular','headPattern',['আগের মতোই','আগের তুলনায় বেশি হচ্ছে','ধরন বদলেছে','সম্পূর্ণ নতুন সমস্যা','প্রযোজ্য নয়',unknown],false,{required:true}),
    q('headFrequency','মাথাব্যথা কত ঘনঘন হয়?','particular','headFrequency',['মাসে একবারের কম','মাসে ১–৪ দিন','সপ্তাহে ২–৩ দিন','প্রায় প্রতিদিন','একটানা থাকে',unknown],false,{required:true}),
    q('headVisual','মাথাব্যথার আগে বা সঙ্গে চোখ/দৃষ্টিতে কী পরিবর্তন হয়?','particular','headVisual',['কোনো পরিবর্তন নেই','ঝিলমিল আলো দেখি','দৃষ্টি ঝাপসা','আলো সহ্য হয় না','এক চোখে বিশেষ সমস্যা','উত্তর দিতে পারছি না'],true,{required:true}),
    q('headVomiting','মাথাব্যথার সঙ্গে বমি বা বমি বমি ভাব কেমন হয়?','particular','headVomiting',['বমি/বমিভাব নেই','শুধু বমি বমি ভাব','১–২ বার বমি','বারবার বমি','বমি হলে ব্যথা কমে','বমির পরও একই',unknown],true,{required:true}),
    q('headActivity','মাথাব্যথায় স্বাভাবিক কাজকর্ম কতটা ব্যাহত হয়?','particular','headActivity',['কাজ করতে পারি','কাজ করতে অসুবিধা হয়','কাজ বন্ধ করতে হয়','বিছানায় থাকতে হয়',unknown],false,{required:true}),
    q('headMedication','ব্যথার জন্য মাসে কত দিন ওষুধ খান?','history','headMedication',['কোনো দিন নয়','মাসে ১–৪ দিন','মাসে ৫–৯ দিন','মাসে ১০–১৪ দিন','মাসে ১৫ দিন বা বেশি',unknown],false,{required:true}),
    q('headCycle','প্রযোজ্য হলে মাসিক, গর্ভাবস্থা বা প্রসবের সঙ্গে এই মাথাব্যথার কোনো সম্পর্ক আছে?','history','headCycle',['প্রযোজ্য নয়','মাসিকের আগে/সময়ে বাড়ে','গর্ভাবস্থায় নতুন শুরু','সন্তান প্রসবের পর নতুন শুরু','সম্পর্ক নেই',unknown],false,{required:false}),
    q('headAuraDetail','দৃষ্টিতে ঝিলমিল বা ঝাপসা দেখার বিষয়টি কখন হয়?','particular','headAuraDetail',['মাথাব্যথার আগে','মাথাব্যথার সঙ্গে','মাথাব্যথার পরে','সব সময় নয়','স্থায়িত্ব কয়েক মিনিট','স্থায়িত্ব এক ঘণ্টার বেশি',unknown],true,{when:f=>/ঝিলমিল|ঝাপসা/.test(f.headVisual||'')}),
    q('headVomitingDetail','বমি হলে কতবার হয় এবং পানি খেতে পারছেন?','particular','headVomitingDetail',['একবার','২–৩ বার','বারবার','পানি রাখতে পারছি','পানিও রাখতে পারছি না',unknown],true,{when:f=>/বারবার বমি|১–২ বার বমি/.test(f.headVomiting||'')}),
    q('headTrigger','মাথাব্যথা শুরু হওয়ার আগে কোনো বিশেষ ট্রিগার থাকে?','particular','headTrigger',['ঘুম কম হলে','খাওয়া দেরি হলে','পানি কম খেলে','তীব্র আলো/শব্দ','মানসিক চাপ','পরিশ্রমের পরে','নির্দিষ্ট কোনো ট্রিগার নেই',unknown],true)
  ];
  function isHead(chief){return HEAD.test(String(chief||''));}
  function isChest(chief){return CHEST.test(String(chief||''));}
  function primarySafety(chief){return isHead(chief)?safetyHead:isChest(chief)?safetyChest:safetyDefault;}
  function questionBank(chief,clinical={}){
    const bank=[primarySafety(chief)];
    if(isHead(chief))bank.push(headRisk);
    bank.push(...common);
    if(isHead(chief)) {
      const at=bank.findIndex(x=>x.key==='associated')+1;
      bank.splice(at,0,...headExtra.filter(x=>x.key!=='headCycle'&&(!x.when||x.when(clinical.facts||{}))));
      // Only show optional sex-specific question when context supports asking.
      if(/নারী|মহিলা|female|woman/i.test(clinical.gender||''))bank.push(headExtra.find(x=>x.key==='headCycle'));
    }
    return bank.map(({when,...safe})=>safe);
  }
  const coreFields=chief=>[...questionBank(chief).filter(x=>x.required).map(x=>x.field)];
  function hasValidFact(value){const v=String(value??'').trim();return v.length>0&&!/^(জানি না|নিশ্চিত নই|উত্তর দিতে পারছি না)(?:$|\s*[|,])/.test(v);}
  function nextOffline(chief,asked=[],facts={},clinical={}){
    return questionBank(chief,{...clinical,facts}).find(x=>!asked.includes(x.key) && (x.safety||!hasValidFact(facts[x.field])))||null;
  }
  function pendingRequired(chief,asked=[],facts={},clinical={}) {
    return questionBank(chief,{...clinical,facts}).filter(x=>x.required&&!hasValidFact(facts[x.field]) && !(x.field==='safety'&&asked.includes(x.key)));
  }
  function nextSafety(chief,asked=[],facts={}){
    return questionBank(chief).find(x=>x.stage==='safety'&&!asked.includes(x.key)&&!hasValidFact(facts[x.field]))||null;
  }
  function matchEmergencyAnswer(value){
    const t=String(value||'').trim().toLocaleLowerCase('bn');
    if(t===safetyNone.toLocaleLowerCase('bn')||t==='না'||t==='নেই'||t==='no'||t==='none')return 'no';
    if(!t||t==='জানি না'||t===unknown.toLocaleLowerCase('bn'))return 'uncertain';
    return 'yes';
  }
  function possibleRedFlag(answer){
    const text=String(answer||'').toLocaleLowerCase('bn').trim();
    if(!text||/^(না|নেই|no\b|কোনোটিই নেই)/.test(text))return false;
    return /অজ্ঞান|কথা জড়িয়ে|খিঁচুনি|নীল ঠোঁট|জীবনের সবচেয়ে তীব্র|হঠাৎ.*(প্রচণ্ড|তীব্র)|হাত.?পা.*(অবশ|দুর্বল)|বুক.*ব্যথা.*শ্বাস.*কষ্ট|শ্বাস.*কষ্ট.*বুক.*ব্যথা|জ্বর.*ঘাড়.*শক্ত|হঠাৎ.*দৃষ্টি.*(কম|হারিয়ে)/.test(text);
  }
  const negativeOption=/^(না[,،]?|নেই$|কোনোটিই|কোনো (কিছু|লক্ষণ|পরিবর্তন|সমস্যা) নেই|বিশেষ কিছু নেই|সম্পর্ক নেই$|প্রযোজ্য নয়$|কোনোটিতে নয়$|কোনো দিন নয়$|কোনো ওষুধ নয়$)/;
  function normalizeChoice(selected=[],choice,multiple=false){
    const list=Array.isArray(selected)?selected.filter(v=>typeof v==='string'):[];
    if(!choice)return list;
    if(!multiple)return [choice];
    if(list.includes(choice))return list.filter(v=>v!==choice);
    if(negativeOption.test(choice)||choice===unknown)return [choice];
    return [...list.filter(v=>!negativeOption.test(v)&&v!==unknown),choice];
  }
  function safeTranscript(items){
    return (Array.isArray(items)?items:[]).slice(-32).filter(v=>v&&['user','assistant'].includes(v.role)&&typeof v.text==='string')
      .map(v=>({role:v.role,text:v.text.slice(0,600)}));
  }
  window.RogilipiConversation=Object.freeze({nextOffline,nextSafety,pendingRequired,questionBank,coreFields,
    normalizeChoice,matchEmergencyAnswer,possibleRedFlag,safeTranscript});
})();
