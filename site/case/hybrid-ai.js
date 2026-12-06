/* Rogilipi Hybrid AI support — offline follow-up and repertory search worksheet.
   No patient records are transmitted from this module.
   This is clinician-reviewed intake support, not diagnosis or treatment. */
(() => {
  'use strict';
  const str = x => Array.isArray(x) ? x.join(', ') : String(x ?? '');
  const has = x => str(x).trim().length > 0;
  const uniq = arr => [...new Set(arr.filter(Boolean))];
  const q = (id, title, reason, priority = 'normal') => ({id, title, reason, priority, source:'offline'});
  const anyText = (obj, rx) => Object.values(obj || {}).some(v => rx.test(str(v)));
  const BLOCKED = /^(name|phone|address|patientId|visitDate|email|contact|files|attachments)$/i;
  function clinicalSnapshot(s) {
    const reduced = data => Object.fromEntries(Object.entries(data || {}).filter(([k,v]) => !BLOCKED.test(k) && has(v)).slice(0,80).map(([k,v])=>[k, str(v).slice(0,500)]));
    return {
      patient: { age: String(s.patient?.age || '').slice(0,12), gender: String(s.patient?.gender || '').slice(0,40) },
      problems: (s.selected || []).slice(0,8).map(id => ({
        name: String(s.problemNames?.[id] || '').slice(0,100),
        symptoms: reduced(s.complaints?.[id] || {})
      })),
      physical: reduced(s.physical),
      mental: reduced(s.mental),
      menstrual: reduced(s.menstrual),
      followupAnswers: reduced(s.hybrid?.answers),
    };
  }
  function buildOffline(s) {
    const questions = [];
    const add = (id, title, reason, priority) => {
      if (!questions.some(x=>x.id===id)) questions.push(q(id,title,reason,priority));
    };
    const selected = s.selected || [];
    const names = selected.map(id=>s.problemNames?.[id] || '').filter(Boolean);
    const labels = names.join(' | ');
    const records = selected.map(id=>s.complaints?.[id] || {});
    if (!selected.length) add('general-chief','সবচেয়ে গুরুত্বপূর্ণ সমস্যা ও প্রথম কবে শুরু হয়েছে?', 'প্রধান সমস্যাটি এখনো নির্বাচন করা হয়নি।');
    if (selected.length && records.some(r => !has(r.onset) && !has(r.duration)))
      add('missing-timeline','লক্ষণটি কবে থেকে এবং কীভাবে শুরু হয়েছে—হঠাৎ নাকি ধীরে?', 'Onset/Duration পূর্ণ নয়।');
    if (selected.length && records.some(r => !has(r.intensity)))
      add('missing-severity','সবচেয়ে বেশি অসুবিধার মাত্রা ০–১০ কত, এবং দৈনন্দিন কাজে কী প্রভাব পড়ছে?', 'তীব্রতার তথ্য অসম্পূর্ণ।');
    if (selected.length && records.some(r => !has(r.associated)))
      add('missing-associated','প্রধান সমস্যার একই সময়ে আর কোন শারীরিক লক্ষণ দেখা দেয়?', 'Concomitants অসম্পূর্ণ।');
    if (/মাথাব্যথা|মাইগ্রেন|মাথার পেছনে ব্যথা/.test(labels)) {
      add('head-redflag','মাথাব্যথা কি হঠাৎ জীবনের সবচেয়ে তীব্র হয়েছে, অথবা হাত-পা দুর্বলতা, কথা জড়িয়ে যাওয়া, অজ্ঞান, ঘাড় শক্ত বা জ্বর আছে?', 'বিপজ্জনক উপসর্গ দ্রুত শনাক্ত করা প্রয়োজন।','urgent');
      add('head-pattern','কোন সময়ে মাথাব্যথা শুরু হয়, কতক্ষণ থাকে এবং আলো/শব্দে বদলায় কি?', 'মাথাব্যথার সময় ও ট্রিগার স্পষ্ট করা।');
    }
    if (/শ্বাসকষ্ট|কাশি|হাঁপানি|বুকব্যথা|বুক ধড়ফড়/.test(labels)) {
      add('breathing-redflag','এখন বিশ্রামেও শ্বাস নিতে তীব্র কষ্ট, কথা বলতে না পারা, অজ্ঞান ভাব, নীল ঠোঁট বা নতুন বুকব্যথা আছে?', 'জরুরি চিকিৎসার লক্ষণ আছে কি না যাচাই।','urgent');
      add('breathing-activity','হাঁটা, সিঁড়ি ওঠা, শোয়া বা রাতে ঘুমের সময় কীভাবে লক্ষণ বদলায়?', 'শ্বাস/বুকের সমস্যার কার্যক্ষমতার প্রভাব বোঝা।');
    }
    if (/বুকব্যথা/.test(labels))
      add('chest-risk','বুকের ব্যথা কি চাপের মতো, বাহু/চোয়াল/পিঠে ছড়ায়, ঘাম বা বমিভাব হয়?', 'জরুরি বুকব্যথার বৈশিষ্ট্য যাচাই।','urgent');
    if (/একজিমা|চুলকানি|ত্বকে|ফুসকুড়ি|র‍্যাশ|অ্যালার্জি/.test(labels))
      add('skin-infection','ত্বকে কি দ্রুত ছড়ানো লালভাব, তীব্র ব্যথা, পুঁজ, জ্বর বা মুখ/ঠোঁট ফুলে যাওয়া আছে?', 'জটিলতা বা গুরুতর অ্যালার্জির লক্ষণ যাচাই।','urgent');
    if (/কিডনি|ক্রিয়েটিনিন|প্রস্রাব|CKD/.test(labels))
      add('kidney-danger','প্রস্রাব একেবারে কমে গেছে/বন্ধ, তীব্র ফোলা, বিভ্রান্তি বা বিশ্রামেও শ্বাসকষ্ট হচ্ছে?', 'জরুরি উপসর্গ শনাক্ত করা।','urgent');
    if (/ডায়াবেটিস|ডায়াবেটিস|শর্করা/.test(labels))
      add('diabetes-danger','অস্বাভাবিক তৃষ্ণা, ঘনঘন প্রস্রাবের সঙ্গে বমি, পেটব্যথা, গভীর শ্বাস বা ঝিমুনি আছে?', 'জরুরি মূল্যায়ন প্রয়োজন এমন লক্ষণ যাচাই।','urgent');
    if (/ভয়|ভয়|উদ্বেগ|প্যানিক|মন খারাপ|বিষণ্ন|আত্মহত্যা/.test(labels) || anyText(s.mental,/নিজের ক্ষতি|আত্মহত্যা|মরতে চাই/))
      add('mental-safety','নিজের ক্ষতি করার চিন্তা, পরিকল্পনা বা তাৎক্ষণিক নিরাপত্তার ঝুঁকি আছে কি?', 'নিরাপত্তা যাচাই এবং প্রয়োজন হলে দ্রুত সহায়তা।','urgent');
    if (/অটিজম|ADHD|বিকাশ|কথা বলতে দেরি/.test(labels))
      add('child-regression','শিশু কি আগে পারত এমন কথা/দক্ষতা হারিয়েছে, খিঁচুনি হয়েছে, বা দৈনন্দিন কাজ উল্লেখযোগ্যভাবে ব্যাহত?', 'বিকাশগত পরিবর্তন ও দ্রুত মূল্যায়নের প্রয়োজন শনাক্ত।','urgent');
    if (!has(s.mental?.currentMedicines))
      add('medication-review','বর্তমানে কোন চিকিৎসা বা ওষুধ চলছে? আগে কোনো ওষুধে পার্শ্বপ্রতিক্রিয়া হয়েছিল?', 'ওষুধের ইতিহাস অসম্পূর্ণ।');
    if (!has(s.mental?.otherHistory))
      add('allergy-review','ওষুধ/খাবারে অ্যালার্জি, গর্ভাবস্থার সম্ভাবনা বা চিকিৎসার জন্য জরুরি অন্য তথ্য আছে?', 'অ্যালার্জি ও প্রাসঙ্গিক ইতিহাস যাচাই।');
    if (!has(s.physical?.sleep))
      add('general-sleep','ঘুমের সময়, ঘুম ভেঙে যাওয়া, ঘুমানোর ভঙ্গি বা স্বপ্নে কোনো গুরুত্বপূর্ণ পরিবর্তন আছে?', 'Physical General: Sleep অসম্পূর্ণ।');
    if (!has(s.physical?.thermal))
      add('general-thermal','গরম না ঠান্ডায় বেশি অস্বস্তি হয়? আবহাওয়া বদলালে প্রধান সমস্যা বদলায়?', 'Physical General: Thermal অসম্পূর্ণ।');
    if (!has(s.mental?.mental) && !has(s.mental?.mentalDetails))
      add('mental-baseline','প্রধান সমস্যা শুরুর পরে মেজাজ, ভয়, অস্থিরতা বা সামাজিক আচরণ বদলেছে?', 'Mental Generals-এর তথ্য অসম্পূর্ণ।');
    return questions.slice(0,8);
  }
  function repertoryCandidates(s) {
    /* Search terms, NOT quotations or certified rubrics from any repertory. */
    const items=[];
    const add=(key, label, evidence) => {
      if (!items.some(x=>x.key===key)) items.push({key, label, evidence, verified:false});
    };
    const names=(s.selected||[]).map(id=>s.problemNames?.[id]||'');
    for(const [idx,id] of (s.selected||[]).entries()) {
      const r=s.complaints?.[id]||{}, name=names[idx];
      if(!name)continue;
      add(`chief:${id}`, `প্রধান সমস্যা অনুসন্ধান: ${name}`, `নির্বাচিত: ${name}`);
      for(const [k,label] of [['place','Location'],['side','Side'],['feeling','Sensation'],['worsePopular','Aggravation'],['betterPopular','Amelioration'],['associated','Concomitants']]) {
        if(has(r[k]))add(`${id}:${k}`, `${name} · ${label} · ${str(r[k]).slice(0,120)}`, `${label}: ${str(r[k]).slice(0,140)}`);
      }
      for(const [key,value] of Object.entries(r)) {
        if(!/^(worse:|better:)/.test(key) || !has(value))continue;
        add(`${id}:${key}`,`${name} · ${key.startsWith('worse:')?'Worse':'Better'} · ${str(value).slice(0,100)}`,str(value).slice(0,140));
      }
    }
    for(const [key,label] of [['thermal','Temperature'],['thirst','Thirst'],['sleep','Sleep'],['foodDesire','Food desires'],['foodAversion','Food aversions'],['sweat','Sweat']]) {
      if(has(s.physical?.[key])) add(`physical:${key}`,`Physical Generals · ${label} · ${str(s.physical[key]).slice(0,120)}`,str(s.physical[key]).slice(0,140));
    }
    for(const [key,label] of [['mental','Mental symptoms'],['personality','Nature/Personality'],['mentalTrigger','Mental aggravation'],['mentalRelief','Mental amelioration']]) {
      if(has(s.mental?.[key])) add(`mental:${key}`,`Mental Generals · ${label} · ${str(s.mental[key]).slice(0,120)}`,str(s.mental[key]).slice(0,140));
    }
    return items.slice(0,40);
  }
  const hazard = answers => Object.entries(answers || {}).filter(([key,val])=>
    /(redflag|danger|safety|regression|risk)/.test(key) &&
    /(^|[\s,।;:])(হ্যাঁ|আছে|হচ্ছে|হয়|yes|present)(?=$|[\s,।;:])/i.test(str(val))
  ).map(([key])=>key);
  window.RogilipiHybrid = Object.freeze({buildOffline, clinicalSnapshot, repertoryCandidates, hazard});
})();
