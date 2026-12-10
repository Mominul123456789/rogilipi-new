/* Rogilipi 6.5: modular, optional Generals & System Review, independent from the online AI.
   Question sets are an intake aid; they are not a diagnostic or safety assessment. */
(() => {
  'use strict';
  const core = [
    {field:'thirst',title:'তৃষ্ণা — Thirst',text:'সাধারণত আপনার তৃষ্ণা কেমন?',options:['স্বাভাবিক','বেশি','কম','তৃষ্ণা একেবারেই নেই','বারবার অল্প অল্প পানি খাই','একবারে বেশি পানি খাই']},
    {field:'appetite',title:'ক্ষুধা — Appetite',text:'আপনার ক্ষুধা কেমন?',options:['স্বাভাবিক','কম','বেশি','ক্ষুধা একেবারেই নেই','ক্ষুধা অনিয়মিত']},
    {field:'thermal',title:'গরম-ঠান্ডা — Thermal',text:'গরম বা ঠান্ডায় আপনার সাধারণত কেমন লাগে?',options:['স্বাভাবিক','গরমে অস্বস্তি','ঠান্ডায় অস্বস্তি','উভয় অবস্থায় অস্বস্তি','আবহাওয়ার সঙ্গে সম্পর্ক বুঝি না']},
    {field:'sleep',title:'ঘুম — Sleep',text:'আপনার ঘুম সাধারণত কেমন?',options:['ভালো','ঘুম আসতে দেরি হয়','রাতে বারবার ভাঙে','ভোরে ঘুম ভাঙে','খুব কম ঘুম','অতিরিক্ত ঘুম']},
    {field:'sweat',title:'ঘাম — Perspiration',text:'আপনার ঘামের ধরন কেমন?',options:['স্বাভাবিক','বেশি হয়','কম হয়','রাতে বেশি হয়','গন্ধ বেশি','বিশেষ জায়গায় বেশি']},
    {field:'foodDesire',title:'খাবারের পছন্দ — Food Desires',text:'কোন ধরনের খাবার বেশি পছন্দ?',options:['বিশেষ পছন্দ নেই','মিষ্টি','নোনতা','টক','ঝাল','ঠান্ডা খাবার','গরম খাবার'],multiple:true},
    {field:'foodAversion',title:'খাবারের অপছন্দ — Food Aversions',text:'কোন ধরনের খাবার এড়িয়ে চলতে চান?',options:['বিশেষ অপছন্দ নেই','মিষ্টি','নোনতা','টক','ঝাল','দুধ','তেল-চর্বিযুক্ত খাবার'],multiple:true}
  ];
  // Optional questions tied to existing core answers, not a second compulsory form.
  const coreDetails={
    thirst:[{field:'waterPreference',text:'পানি কী তাপমাত্রায় পান করতে স্বচ্ছন্দ?',options:['ঠান্ডা','স্বাভাবিক তাপমাত্রা','গরম/কুসুম গরম','বিশেষ পছন্দ নেই'],multiple:false}],
    appetite:[{field:'genAppetiteAfterFood',text:'খাওয়ার পর কী অনুভব করেন?',options:['স্বাভাবিক','অল্প খেলেই পেট ভরে','ভারী লাগে','ক্ষুধা থেকেই যায়','অস্বস্তি হয়'],multiple:true}],
    sleep:[{field:'genSleepPosition',text:'কোন অবস্থায় ঘুমাতে স্বচ্ছন্দ?',options:['চিত হয়ে','উপুড় হয়ে','ডান কাতে','বাম কাতে','অবস্থান বদলায়'],multiple:true},{field:'genSleepAfter',text:'ঘুম থেকে উঠে কেমন লাগে?',options:['সতেজ','ক্লান্ত','ঘুম ঘুম','ব্যথা বা অস্বস্তি'],multiple:true}],
    sweat:[{field:'genSweatLocation',text:'শরীরের কোথায় বেশি ঘাম হয়?',options:['মাথা','মুখ','হাতের তালু','পায়ের তলা','বগল','সারা শরীর'],multiple:true},{field:'genSweatTime',text:'কখন বেশি ঘাম হয়?',options:['ঘুমে','পরিশ্রমে','খাওয়ার সময়','মানসিক চাপে','নির্দিষ্ট সময় নেই'],multiple:true}]
  };
  const details={
    stool:[{field:'genStoolFrequency',title:'মলত্যাগ কত ঘনঘন হয়?',text:'মলত্যাগের সময় বা বিরতি কেমন?',options:['প্রতিদিন','দিনে একাধিক বার','একদিন পরপর','২–৩ দিন পরপর','অনিয়মিত']},{field:'genStoolStrain',title:'মলত্যাগে চাপ',text:'মলত্যাগের সময় কি জোরে চাপ দিতে হয়?',options:['না','কখনো','প্রায়ই','প্রতিবার']}],
    urine:[{field:'genUrineTime',title:'প্রস্রাবের সময়',text:'কখন প্রস্রাবের সমস্যা বেশি হয়?',options:['সারাদিন','রাতে','প্রস্রাবের শুরুতে','প্রস্রাবের শেষে','মাঝে মাঝে']}],
    extremities:[{field:'genExtremitiesSide',title:'কোথায় সমস্যা?',text:'কোন হাত বা পায়ে বেশি হয়?',options:['ডান হাত','বাম হাত','দুই হাত','ডান পা','বাম পা','দুই পা'],multiple:true},{field:'genExtremitiesTime',title:'কখন বেশি হয়?',text:'হাত-পায়ের সমস্যা কখন বেশি হয়?',options:['সকালে','বিকেলে','রাতে','চলাফেরায়','বিশ্রামে']}],
    skin:[{field:'genSkinQuality',title:'ত্বকের পরিবর্তন',text:'ত্বকের সমস্যা কেমন?',options:['শুষ্ক','ভেজা/রস বের হয়','ফাটে','লাল হয়','চুলকায়','অন্য রকম'],multiple:true}],
    dreams:[{field:'genDreamType',title:'স্বপ্নের বিবরণ',text:'বিশেষ কোনো স্বপ্ন বারবার হয়?',options:['না','ভয়ংকর','পড়ে যাওয়া','তাড়া করা','একই স্বপ্ন','মনে থাকে না']}],
    abdomen:[{field:'genAbdomenTime',title:'পেটের সমস্যা',text:'খাবারের সঙ্গে সমস্যার সম্পর্ক কী?',options:['খাওয়ার আগে','খাওয়ার পরে','খালি পেটে','নির্দিষ্ট সম্পর্ক নেই']}],
    respiratory:[{field:'genRespirationTime',title:'শ্বাসের সমস্যা',text:'কখন শ্বাসের সমস্যা বেশি হয়?',options:['রাতে','পরিশ্রমে','হাঁটলে','শুয়ে থাকলে','সারাক্ষণ']}],
    mental:[
      {field:'genMindPattern',title:'মেজাজের পরিবর্তনের ধরন',text:'মেজাজ খারাপ বা বিরক্তি কীভাবে আসে?',options:['হঠাৎ','ধীরে ধীরে','দিনের বেশিরভাগ সময়','কিছু সময়ের জন্য','ওঠানামা করে','নিশ্চিত নই']},
      {field:'genMindContext',title:'মেজাজের পরিবর্তনের সঙ্গে সম্পর্ক',text:'কোন পরিস্থিতিতে বেশি লক্ষ্য করেন?',options:['কোনো স্পষ্ট কারণ ছাড়াই','নির্দিষ্ট ঘটনা/কথার পরে','ঘুম কম/ক্লান্তিতে','মানসিক চাপে','শারীরিক অসুস্থতা/ওষুধের সঙ্গে','নিশ্চিত নই']},
      {field:'genMindImpact',title:'দৈনন্দিন প্রভাব',text:'এতে দৈনন্দিন জীবনে কী প্রভাব পড়ে?',options:['কোনো উল্লেখযোগ্য প্রভাব নেই','কাজ/পড়াশোনায়','পরিবার/সম্পর্কে','ঘুম/ক্ষুধায়','দৈনন্দিন কাজ কঠিন হয়','অন্যান্য']}
    ]
  };
  const allModules = ['stool','urine','extremities','skin','dreams','energy','abdomen','respiratory','mouth','senses','weather','movement','mental','menstrual','fever'];
  function suggest(diseases){
    const s=Array.isArray(diseases)?diseases.join(' '):String(diseases||'');
    const r=[];
    if(/পাইলস|অর্শ|কোষ্ঠ|মল|ডায়রিয়া|পায়খানা|মলদ্বার/.test(s))r.push('stool');
    if(/প্রস্রাব|কিডনি|মূত্র|CKD|ইউরিন/i.test(s))r.push('urine');
    if(/হাত|(?:^|\s)পা(?:\s|$)|পায়ে|পায়ে|পায়ের|পায়ের|অবশ|ঝিনঝিন|বাত|জয়েন্ট|হাঁটু/.test(s))r.push('extremities');
    if(/একজিমা|ত্বক|চুলকা|র‍্যাশ|স্কিন|সোরিয়াসিস/.test(s))r.push('skin');
    if(/কাশি|শ্বাস|হাঁপানি/.test(s))r.push('respiratory');
    if(/মানসিক|উদ্বেগ|প্যানিক|আতঙ্ক|মেজাজ|মন খারাপ|স্মৃতি|অটিজম|ADHD/i.test(s))r.push('mental');
    if(/পেট|গ্যাস|হজম|অম্বল/.test(s))r.push('abdomen');
    return [...new Set(r)];
  }
  function hasProblem(answer){
    const parts=Array.isArray(answer)?answer:[answer];
    return parts.some(part=>String(part||'').trim() && !/^(সমস্যা নেই|কোনো সমস্যা নেই|বিশেষ প্রভাব নেই|সম্পর্ক নেই|জ্বর নেই|স্বাভাবিক|ভালো ঘুম|জানি না|প্রযোজ্য নয়|বিশেষ কিছু নেই|উত্তর দিতে চাই না)$/.test(String(part).trim()));
  }
  function cards(modules,values,library){
    const output=core.map(x=>({...x,multiple:x.multiple===true,source:'core',details:((Array.isArray(values?.[x.field])?values[x.field].length:String(values?.[x.field]||'').trim()) && !['জানি না','প্রযোজ্য নয়','উত্তর দিতে চাই না'].includes(String(values?.[x.field])))?(coreDetails[x.field]||[]):(coreDetails[x.field]||[]).filter(q=>values?.[q.field]||values?.[q.field+':other'])}));
    const seen=new Set(output.flatMap(x=>[x.field,...x.details.map(d=>d.field)]));
    for(const key of [...new Set(modules||[])]){
      if(!allModules.includes(key))continue;
      const entry=library?.[key];
      if(!entry?.questions?.length)continue;
      for(const q of entry.questions){
        // If core already includes that exact question field, do not repeat it.
        if(output.some(v=>v.field===q.field))continue;
        output.push({field:q.field,title:entry.label,text:q.text,options:q.options||[],multiple:q.multiple!==false,source:key,
          details:(details[key]||[]).filter(d=>!seen.has(d.field)&&(hasProblem(values?.[q.field])||values?.[d.field]||values?.[d.field+':other']))});
        for(const d of output.at(-1).details)seen.add(d.field);
      }
    }
    return output;
  }
  const api={core,coreDetails,details,allModules,suggest,hasProblem,cards,pageSize:3};
  if(typeof window!=='undefined')window.RogilipiExpandedGenerals=Object.freeze(api);
  if(typeof module!=='undefined')module.exports=api;
})();
