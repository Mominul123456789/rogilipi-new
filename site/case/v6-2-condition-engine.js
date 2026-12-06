/* Rogilipi V6.2: all 190 original conditions with reusable, context-aware question and
   possible-answer modules. Original questions sourced from the attached V6.1 project.
   NOT a validated clinical instrument; clinician verification required. */
(() => {
  'use strict';
  const previous=window.RogilipiV6;
  const catalog=window.RogilipiConditionCatalogV62;
  if(!previous||!Array.isArray(catalog)||catalog.length!==190){console.error('Rogilipi V6.2 catalogue unavailable');return;}
  const unknown='নিশ্চিত নই';
  const none='না, কোনোটিই নেই';
  const Y=['হ্যাঁ','না','মাঝে মাঝে',unknown];
  const P=['ব্যথা নেই','হালকা','মাঝারি','তীব্র','খুব তীব্র',unknown];
  const T=['আজ/গত ২৪ ঘণ্টায়','গত ২–৭ দিনে','১–৪ সপ্তাহ','১–৬ মাস','৬ মাসের বেশি','আগে হয়েছিল, আবার হয়েছে',unknown];
  const F=['প্রতিদিন','সপ্তাহে কয়েকদিন','মাসে কয়েকবার','মাঝে মাঝে','সব সময়','একবার হয়েছে',unknown];
  const S=['ডান পাশে','বাম পাশে','দুই পাশে','মাঝখানে','এক জায়গায়','একাধিক জায়গায়',unknown];
  const N=['কোনোটিই নেই','একটি সমস্যা আছে','একাধিক সমস্যা আছে',unknown];
  const R=['রিপোর্ট আছে, “অন্যান্য”-তে ফল লিখব','আগে পরীক্ষা হয়েছে, ফল মনে নেই','পরীক্ষা হয়নি',unknown];
  const NULL=/^(?:না(?:$|[\s,।,|])|নেই|কোনো|কোনোটিই|লক্ষণ নেই|উল্লেখযোগ্য লক্ষণ নেই|বিশেষ.*নেই|সমস্যা নেই|পরিবর্তন নেই|সম্পর্ক নেই|প্রযোজ্য নয়|স্বাভাবিক|জানি না|নিশ্চিত নই|উত্তর দিতে চাই না)/i;
  const profiles=[
    ['মাথা ও স্নায়ুর উপসর্গ','এ সমস্যার সঙ্গে অন্য কোনো স্নায়বিক বা দৃষ্টির পরিবর্তন আছে?',['লক্ষণ নেই','আলো/শব্দে অস্বস্তি','বমি বমি ভাব','ঝাপসা দেখা','ঝিনঝিন/অবশ','ভারসাম্য নষ্ট','শক্তি কমে যাওয়া',unknown],'উপসর্গটি কি হঠাৎ শুরু হয়েছে, নাকি ধীরে?',T],
    ['চোখের পরিবর্তন','চোখে কী ধরনের পরিবর্তন সবচেয়ে বেশি লক্ষ করেন?',['লালভাব','চুলকানি','পানি পড়ে','পুঁজ/আঠালো স্রাব','ব্যথা','শুষ্কতা','দৃষ্টি বদল',unknown],'এক চোখে, না উভয় চোখে?',S],
    ['কান-নাক-গলার উপসর্গ','কান, নাক বা গলার কোন ধরনের উপসর্গটি বেশি?',['ব্যথা','বন্ধভাব','স্রাব/রস','চুলকানি','শ্রবণ কমা','গিলতে সমস্যা','গন্ধ কম পাওয়া',unknown],'সমস্যার সঙ্গে জ্বর বা হঠাৎ অবনতি আছে?',Y],
    ['শ্বাসতন্ত্রের উপসর্গ','শ্বাস বা কাশির সমস্যার ধরন কেমন?',['শুকনো কাশি','কফযুক্ত কাশি','শ্বাস নিতে কষ্ট','শ্বাস ছাড়তে কষ্ট','শোঁশোঁ শব্দ','বুকে অস্বস্তি','কোনোটি নয়',unknown],'সমস্যা কি বিশ্রামে, কথায়, নাকি পরিশ্রমে বেশি হয়?',['বিশ্রামেও','কথা বললে','হাঁটলে/পরিশ্রমে','শুয়ে পড়লে','রাতে','বিশেষ সম্পর্ক নেই',unknown]],
    ['পেট ও হজম','পেট/হজমের কোন উপসর্গ বেশি হচ্ছে?',['পেটব্যথা','পেট ফাঁপা','বুকজ্বালা','বমি বমি ভাব','বমি','খাওয়ার পর অস্বস্তি','মলের পরিবর্তন',unknown],'খাবারের আগে-পরে কী প্রভাব পড়ে?',['খালি পেটে বাড়ে','খাওয়ার পরে বাড়ে','খেলে কমে','সম্পর্ক নেই',unknown]],
    ['লিভার ও রিপোর্ট','লিভার-সম্পর্কিত কোন তথ্য বা লক্ষণ জানা আছে?',['শুধু পরীক্ষায় ধরা পড়েছে','চোখ/ত্বক হলুদ','পেট ফোলা','পায়ে ফোলা','ডান ওপর পেটে অস্বস্তি','অতিরিক্ত ক্লান্তি','উল্লেখযোগ্য লক্ষণ নেই',unknown],'সর্বশেষ রিপোর্টের তথ্য আছে?',R],
    ['মল ও পায়ুপথ','মলত্যাগ বা মলদ্বারে কী সমস্যা হচ্ছে?',['শক্ত মল','পাতলা মল','রক্ত যায়','ব্যথা/জ্বালা','গুটি/ফোলা','চুলকানি','চাপ দিতে হয়',unknown],'মলত্যাগে কী পরিবর্তন হয়?',['পায়খানার সময় বাড়ে','পরে কমে','পরে বাড়ে','অসম্পূর্ণ মনে হয়','কোনো সম্পর্ক নেই',unknown]],
    ['ত্বক ও চুল','ত্বক/চুলের সমস্যাটি কেমন?',['চুলকানি','শুষ্ক/ফাটা','ভেজা/রস পড়ে','ফুসকুড়ি','লালচে','খোসা ওঠে','চুল পড়ে',unknown],'লক্ষণ কোথায় সবচেয়ে বেশি?',S],
    ['হাড় ও জোড়','হাড়, পেশি বা জয়েন্টের সমস্যা কেমন?',['ব্যথা','জোড় শক্ত লাগে','ফোলা','নড়াচড়ায় কমে','নড়াচড়ায় বাড়ে','অবশ/ঝিনঝিন','দুর্বলতা',unknown],'চলাফেরার ওপর কী প্রভাব পড়ছে?',['স্বাভাবিকভাবে চলি','হাঁটতে কষ্ট','জোড় নড়াতে কষ্ট','দৈনন্দিন কাজ ব্যাহত','বিশ্রামেও সমস্যা',unknown]],
    ['ব্যথার ধরন','ব্যথা কী ধরনের হয়?',['টানটান','ধকধক','চাপের মতো','জ্বালাপোড়া','বিদ্যুৎ শকের মতো','কেটে যাওয়ার মতো','ভোঁতা ব্যথা',unknown],'কোন কারণে ব্যথা বাড়ে?',['নড়াচড়ায়','বিশ্রামে','চাপ দিলে','ঠান্ডায়','গরমে','রাতে','নির্দিষ্ট কারণ নেই',unknown]],
    ['কিডনি ও প্রস্রাব','প্রস্রাব বা কিডনি-সম্পর্কিত সমস্যা কী?',['বারবার প্রস্রাব','প্রস্রাবে জ্বালা','রক্ত দেখা','কম প্রস্রাব','প্রস্রাব আটকে যাচ্ছে','কোমরে ব্যথা','শুধু রিপোর্ট অস্বাভাবিক',unknown],'কিডনি/প্রস্রাবের রিপোর্টের তথ্য আছে?',R],
    ['নারীস্বাস্থ্য','মাসিক বা নারীস্বাস্থ্যের কোন পরিবর্তন হচ্ছে?',['ব্যথা','অনিয়মিত','রক্তপাত বেশি','রক্তপাত কম','স্রাব','মাসিক বন্ধ','গর্ভাবস্থায় পরিবর্তন',unknown],'এটি কখন বেশি হয়?',['মাসিকের আগে','মাসিক চলাকালে','মাসিকের পরে','মাসিকের সঙ্গে সম্পর্ক নেই','প্রযোজ্য নয়',unknown]],
    ['পুরুষস্বাস্থ্য','প্রধান সমস্যা কোনটির সঙ্গে সম্পর্কিত?',['প্রস্রাব','ব্যথা','ফোলা/গুটি','স্রাব','শারীরিক দুর্বলতা','যৌনস্বাস্থ্য নিয়ে উদ্বেগ','অন্য কিছু',unknown],'সমস্যাটি কখন দেখা দেয়?',F],
    ['শিশুর বিকাশ ও আচরণ','শিশুর কোন পরিবর্তনটি বেশি চিন্তার কারণ?',['খাওয়ানো','ঘুম','ভাষা/কথা','হাঁটা/চলা','সামাজিক যোগাযোগ','মনোযোগ','আচরণ','খিঁচুনি',unknown],'প্রথম কখন লক্ষ করেছিলেন?',['জন্মের পর থেকেই','শিশুকালে','সম্প্রতি','স্কুলে যাওয়ার পর',unknown]],
    ['ঘুম ও মানসিক লক্ষণ','মানসিক অবস্থা বা ঘুমের কোন পরিবর্তন আছে?',['দুশ্চিন্তা','অস্থিরতা','ভয়','মন খারাপ','ঘুম কম','ঘুম বেশি','আতঙ্কের অনুভূতি',unknown],'দৈনন্দিন জীবন কতটা প্রভাবিত হয়?',['প্রভাব নেই','সামান্য','মাঝারি','অনেক বেশি',unknown]],
    ['জ্বর ও দুর্বলতা','জ্বর/দুর্বলতা কীভাবে হচ্ছে?',['জ্বর','কাঁপুনি','রাতে ঘাম','শরীর ব্যথা','ক্লান্তি','দুর্বলতা','জ্বর মাপা হয়নি',unknown],'লক্ষণ কত ঘনঘন হয়?',F],
    ['মুখ ও দাঁত','মুখ/দাঁতের কোন সমস্যা হচ্ছে?',['ব্যথা','ফোলা','রক্তপাত','মুখে ঘা','শুষ্ক মুখ','চিবাতে কষ্ট','গিলতে কষ্ট',unknown],'খাবার বা পানীয়ের সঙ্গে সম্পর্ক আছে?',['গরমে বাড়ে','ঠান্ডায় বাড়ে','মিষ্টিতে বাড়ে','চিবালে বাড়ে','কোনো সম্পর্ক নেই',unknown]],
    ['হৃদরোগ ও রক্তচাপ','হৃদ্‌যন্ত্র বা রক্তচাপের কোন উপসর্গ/তথ্য আছে?',['বুকে চাপ/ব্যথা','বুক ধড়ফড়','শ্বাসকষ্ট','পা ফোলা','মাথা ঘোরা','রক্তচাপের রিপোর্ট','পূর্বে শনাক্ত রোগ',unknown],'উপসর্গ কখন হয়?',['বিশ্রামে','পরিশ্রমে','শুয়ে','হঠাৎ','বারবার','শুধু রিপোর্টে ধরা',unknown]],
    ['ডায়াবেটিস ও হরমোন','কোন উপসর্গ/পরীক্ষার পরিবর্তন আছে?',['তৃষ্ণা বেশি','প্রস্রাব বেশি','ওজন বদলেছে','দুর্বলতা','ঘাম/কাঁপুনি','শর্করা অস্বাভাবিক','শুধু রিপোর্টে ধরা',unknown],'সাম্প্রতিক পরীক্ষা/মান জানা আছে?',R],
    ['অ্যালার্জি','অ্যালার্জির সময় কী লক্ষণ হয়?',['হাঁচি','নাক বন্ধ','চুলকানি','র‍্যাশ/চাকা','চোখে পানি','শ্বাসকষ্ট','মুখ/ঠোঁট ফুলে যায়',unknown],'কোনটির সংস্পর্শে বাড়ে?',['ধুলো','খাবার','ঔষধ','ঠান্ডা','পোকা','অজানা',unknown]],
    ['আঘাত ও ক্ষত','আঘাত/ক্ষতের বর্তমান অবস্থা কী?',['ব্যথা','ফোলা','লালচে','পুঁজ/রস','রক্তপাত','চলাফেরায় সমস্যা','শুকাচ্ছে না',unknown],'ঘটনাটি কখন ঘটেছে?',T],
    ['ওজন ও পুষ্টি','খাদ্য/ওজনের কোন পরিবর্তন হয়েছে?',['ওজন বেড়েছে','ওজন কমেছে','ক্ষুধা কমেছে','ক্ষুধা বেড়েছে','খাবার বেছে খাই','দুর্বলতা','শুধু পরীক্ষায় ধরা',unknown],'পরিবর্তনটি কতদিন ধরে হচ্ছে?',T]
  ];
  const seen=new Set();
  const index=new Map(catalog.map(entry=>[entry.id,entry]));
  if(profiles.length!==22||catalog.some(c=>c.originalPrompts.length!==2))throw Error('Invalid V6.2 catalog/profile');
  function normalized(value){return String(value||'').normalize('NFC').toLocaleLowerCase('bn').replace(/[\s।,.?!()\[\]–—_-]+/g,'');}
  const alias=[[/পাইলস|পাইস|অর্শ|হেমোর|piles|haemorrhoid|hemorrhoid/i,'6:2'],[/মাথাব্যথা|মাথাবেথা|headache/i,'0:0'],[/শ্বাসকষ্ট|breathless/i,'3:2'],[/বুক(?:ে|ের|ে\s*)?\s*(?:ব্যথা|বেথা)|chest.?pain/i,'17:1'],[/গ্যাস্ট্রিক|অম্লতা|অম্বল/i,'4:1'],[/জ্বর/i,'15:0']];
  function match(chief,context={}){
    if(index.has(context.conditionId))return index.get(context.conditionId);
    const raw=normalized(chief);
    if(!raw)return null;
    // Specific full labels win over generic symptom aliases (e.g. হাঁটলে শ্বাসকষ্ট
    // must remain the cardiac-group condition rather than plain শ্বাসকষ্ট).
    const precise=[...catalog].sort((a,b)=>normalized(b.name).length-normalized(a.name).length)
      .find(c=>normalized(c.name).length>=4&&raw.includes(normalized(c.name)));
    if(precise)return precise;
    for(const [rx,id] of alias)if(rx.test(String(chief)))return index.get(id)||null;
    return null;
  }
  function specificOptions(prompt,ci){
    const p=String(prompt);
    // Original prompts sometimes mention several symptoms together. Offer separate
    // selectable answers for each instead of forcing a misleading single yes/no.
    const symptomHints=[
      [/বমি বমি|বমিভাব/, 'বমি বমি ভাব'], [/বমি/, 'বমি হয়'],
      [/দৃষ্টি|ঝাপসা|আলোর ঝলকানি/, 'দৃষ্টিতে পরিবর্তন'], [/ঘা(?:ড়|ড়) শক্ত/, 'ঘাড় শক্ত লাগে'],
      [/কম শোনা|শ্রবণ|শুনতে/, 'শুনতে অসুবিধা'], [/কান বন্ধ/, 'কান বন্ধ লাগে'],
      [/জ্বর/, 'জ্বর আছে'], [/কাশি/, 'কাশি হয়'], [/শ্বাস(?:কষ্ট| নিতে)/, 'শ্বাসে অসুবিধা'],
      [/রক্ত/, 'রক্ত দেখা যায়'], [/পুঁজ/, 'পুঁজ বের হয়'], [/স্রাব|রস/, 'স্রাব/রস বের হয়'],
      [/চুলকা/, 'চুলকায়'], [/মল(?:ত্যাগ)?|পায়খানা/, 'মলত্যাগে সমস্যা'],
      [/প্রস্রাব/, 'প্রস্রাবে পরিবর্তন'], [/ফোলা|ফুলে/, 'ফোলা আছে'],
      [/অজ্ঞান/, 'অজ্ঞান হওয়ার অনুভূতি'], [/মাথা ঘোর|ভারসাম্য/, 'মাথা ঘোরা/ভারসাম্য সমস্যা'],
      [/ওজন কম/, 'ওজন কমেছে'], [/আলো/, 'আলোতে অস্বস্তি'], [/শব্দ/, 'শব্দে অস্বস্তি'],
      [/দুর্বল/, 'দুর্বলতা'], [/ঘাম/, 'অতিরিক্ত ঘাম'],
      [/ব্যথা/, 'ব্যথা আছে'], [/জ্বালা/, 'জ্বালাপোড়া'],
    ];
    const multipleSymptoms=[...new Set(symptomHints.filter(([rx])=>rx.test(p)).map(([,label])=>label))];
    if(multipleSymptoms.length>=2 && /,|বা|এবং|ও |সঙ্গে|থাকে/.test(p))
      return [...multipleSymptoms.slice(0,8),'কোনোটিই নেই',unknown];
    if(/গ্রেড|স্টেজ|creatinine|eGFR|uacr|SGPT|SGOT|ALT|AST|HbA1c|LFT|বিলিরুবিন|মান কত|সর্বশেষ মান|রিপোর্ট|পরীক্ষার ফল|আল্ট্রা|স্ক্যান|ফাইব্রোস্ক্যান|HBsAg|HBV/i.test(p))return R;
    if(/রক্ত.*(?:রং|রঙ)|(?:রং|রঙ).*রক্ত|মল.*কালো|রক্ত.*(?:উজ্জ্বল|গাঢ়)/.test(p))return ['টাটকা লাল','গাঢ় লাল','কালচে/আলকাতরার মতো','রক্ত দেখিনি',unknown];
    if(/কতবার|কত ঘন|বারবার|ঘনঘন|কতদিন পরপর|কতবার হয়/.test(p))return F;
    if(/কতদিন|কত দিন|কখন শুরু|প্রথম কখন|কত সময় ধরে|স্থায়িত্ব|আগে থেকে/.test(p))return T;
    if(/কোন অংশ|কোন জায়গা|কোন জায়গা|কোথায়|এক পাশে|দুই পাশে|এক কানে|দুই কানে|ডান|বাম/.test(p))return S;
    if(/ব্যথার তীব্রতা|তীব্র ব্যথা|কতটা ব্যথা|ব্যথা কেমন/.test(p))return P;
    if(/রঙ|রং|স্রাবের ধরন|স্রাব কি/.test(p))return ['স্বচ্ছ','সাদা','হলুদ','সবুজ','লালচে','গাঢ়','কিছু নেই',unknown];
    if(/খাবার|খেলেই|খেলে|খাওয়ার|খাওয়ার|ক্ষুধা/.test(p))return ['খাবারের আগে','খাবারের পরে','কিছু খাবারে','খাদ্যের সঙ্গে সম্পর্ক নেই','খেতে পারছি না',unknown];
    if(/বমি|বমিভাব/.test(p))return ['বমি নেই','বমি বমি ভাব','১–২ বার বমি','বারবার বমি','বমিতে রক্ত',unknown];
    if(/জ্বর|কাঁপুনি/.test(p))return ['জ্বর নেই','জ্বর আছে','কাঁপুনি আছে','রাতে বেশি','জ্বর মাপা হয়নি',unknown];
    if(/ঘুম/.test(p))return ['ঘুম ভালো','ঘুম কম','ঘনঘন ঘুম ভাঙে','রাতে বেশি সমস্যা','দিনে বেশি ঘুম',unknown];
    if(/গিলতে|শ্বাস|কাশি|হাঁপানি/.test(p))return ['কোনো অসুবিধা নেই','অল্প অসুবিধা','পরিশ্রমে হয়','বিশ্রামেও হয়','কথা বলতে সমস্যা',unknown];
    if(/প্রস্রাব/.test(p))return ['স্বাভাবিক','বারবার','কম হচ্ছে','জ্বালা','রক্ত','প্রস্রাব আটকে যায়',unknown];
    if(/মল|পায়খানা/.test(p))return ['স্বাভাবিক','শক্ত','পাতলা','রক্ত আছে','শ্লেষ্মা আছে','চাপ দিতে হয়',unknown];
    if(/কোন সময়|কোন সময়ে|কখন বেশি|কখন হয়|কখন হয়/.test(p))return ['সকালে','দুপুরে','বিকেলে','রাতে','ঘুমের সময়','নির্দিষ্ট সময় নেই',unknown];
    if(/বাড়ে|বাড়ে|কমে|আরাম/.test(p))return ['বিশ্রামে','নড়াচড়ায়','ঠান্ডায়','গরমে','খাবারের পরে','নির্দিষ্ট পরিবর্তন নেই',unknown];
    if(/হঠাৎ|ধীরে|শুরু/.test(p))return ['হঠাৎ','ধীরে ধীরে','বারবার হয়','জানি না'];
    if(/কী ধরনের|কেমন|নাকি|কী কী|কোন ধরনের/.test(p))return profiles[ci]?.[2]||Y;
    return Y;
  }
  function makeQ(condition,key,text,options,extra={}){
    const clean=[...new Set(options.map(String).filter(Boolean))];
    if(!clean.includes(unknown))clean.push(unknown);
    return {key,field:key,text,options:clean.slice(0,10),stage:'particular',multiple:!!extra.multiple,source:'v6.2-original+module',condition:condition.name,category:condition.category,required:!!extra.required,...extra};
  }
  function hasPositive(value){const v=String(value||'').trim();return v.length>0&&!NULL.test(v)&&!v.includes('নিশ্চিত নই');}
  function conditionQuestions(condition){
    const ci=condition.categoryIndex,p=profiles[ci];
    const prefix='v62_'+condition.id.replace(':','_');
    const primary=condition.originalPrompts.map((prompt,i)=>makeQ(condition,`${prefix}_original_${i+1}`,prompt,specificOptions(prompt,ci),{required:true,multiple:/কী কী|কোন কোন|সঙ্গে|ও |অন্য|লক্ষণ আছে|,|এবং/.test(prompt)}));
    const pattern=makeQ(condition,`${prefix}_pattern`,p[1],p[2],{required:false,multiple:true});
    const deep=makeQ(condition,`${prefix}_follow`,p[3],p[4],{required:false,when:f=>hasPositive(f[pattern.field])});
    return [...primary,pattern,deep];
  }
  const cached=new Map();
  for(const condition of catalog)cached.set(condition.id,conditionQuestions(condition));
  function bank(chief,context={}){
    const base=previous.questionBank(chief,context);
    const condition=match(chief,context);
    if(!condition)return base;
    const extras=(cached.get(condition.id)||[]).filter(q=>!q.when||q.when(context.facts||{})).map(({when,...rest})=>rest);
    // Doctor-supervised intake: do not force preliminary triage questions.
    // Retain the patient-provided symptoms and all regular condition-specific questions.
    const regular=base.filter(q=>!(q.safety||q.risk||q.stage==='safety'));
    return [...extras,...regular];
  }
  function hasFact(value){const v=String(value??'').trim();return v!==''&&!/^(জানি না|নিশ্চিত নই|উত্তর দিতে পারছি না)(?:$|[,|])/.test(v);}
  function nextOffline(chief,asked=[],facts={},context={}){
    return bank(chief,{...context,facts}).find(q=>!asked.includes(q.key)&&!hasFact(facts[q.field]))||null;
  }
  function pendingRequired(chief,asked=[],facts={},context={}){
    return bank(chief,{...context,facts}).filter(q=>q.required&&!hasFact(facts[q.field]));
  }
  function nextSafety(chief,asked=[],facts={},context={}){
    return null; // No mandatory patient-facing triage step in clinician-supervised mode.
  }
  function reviewSnapshot(conversation){
    const rows=(conversation?.answerLog||[]).map((r,i)=>({index:i,question:r.question,original:r.answer,selected:r.selected||[],other:r.other||'',status:conversation?.doctorReview?.[i]?.status||'pending',correction:conversation?.doctorReview?.[i]?.correction||'',note:conversation?.doctorReview?.[i]?.note||''}));
    const checked=rows.filter(x=>x.status==='checked').length,clarify=rows.filter(x=>x.status==='clarify').length;
    return {rows,total:rows.length,checked,clarify,pendingCount:rows.length-checked-clarify,pending:pendingRequired(conversation.chief,conversation.asked,conversation.facts,{modules:conversation.modules||[],conditionId:conversation.conditionId||''}),alertCount:conversation?.alerts?.length||0};
  }
  const exposed={...previous,questionBank:bank,nextOffline,pendingRequired,nextSafety,conditionCatalog:catalog,matchCondition:match,conditionQuestions,reviewSnapshot};
  window.RogilipiV62=Object.freeze(exposed);
  // Keep older scripts compatible; override through the same stable interface.
  window.RogilipiV6=window.RogilipiV62;
})();
