/* Rogilipi V6.1 - conservative, client-only, patient-confirmed structured extraction.
   This is a rule-based suggestion generator, not diagnostic NLP. Suggestions never
   bypass triage and are NOT clinical facts until a patient confirms them. */
(() => {
  'use strict';
  const piles=/পাইলস|পাইস|অর্শ|অরশ|hemorrhoid|haemorrhoid|piles/i;
  const head=/মাথা.*(?:ব্যথা|বেথা)|মাইগ্রেন|headache|migraine/i;
  const separators=/[।;\n,،]+/;
  const negative=/(?:হয়\s*না|যায়\s*না|পড়ে\s*না|দেখি\s*না|নেই|নয়|না\s*হওয়া|not\s+|no\s+)/i;
  function clauses(text){return String(text||'').slice(0,600).split(separators).map(s=>s.trim()).filter(Boolean);}
  function hasClause(text,rx){return clauses(text).find(s=>rx.test(s)&&!negative.test(s))||'';}
  function candidate(field,value,label,evidence){return {field,value,label,evidence:evidence.slice(0,220)};}
  function extract(chief,text,knownFacts={}) {
    const t=String(text||'').slice(0,600),out=[],seen=new Set();
    const add=(field,value,label,evidence)=>{
      if(!evidence||knownFacts[field]||seen.has(field))return;
      out.push(candidate(field,value,label,evidence));seen.add(field);
    };
    if(piles.test(chief)){
      const symptoms=[];
      const bleed=hasClause(t,/(?:রক্ত.{0,18}(?:যায়|পড়ে|আসে)|(?:মল|পায়খানা).{0,18}রক্ত)/i);
      if(bleed)symptoms.push('পায়খানার সঙ্গে রক্ত যায়');
      const lump=hasClause(t,/(?:গুটি.{0,15}(?:বের|ফুলে)|মলদ্বারে গুটি)/i);
      if(lump)symptoms.push('মলদ্বারে গুটি বের হয়');
      const itch=hasClause(t,/চুলকা/i);if(itch)symptoms.push('চুলকায়');
      const burn=hasClause(t,/জ্বালা|পোড়ে/i);if(burn)symptoms.push('জ্বালাপোড়া করে');
      if(symptoms.length)add('pilesSymptoms',symptoms.join(', '),'প্রধান সমস্যাগুলো',[bleed,lump,itch,burn].filter(Boolean).join(' · '));
      let m=t.match(/([০-৯0-9]{1,3})\s*(দিন|সপ্তাহ|মাস|বছর)\s*(?:ধরে|থেকে|হল|হচ্ছে|আগে)/);
      if(m)add('pilesDuration',`${m[1]} ${m[2]}`,'সমস্যার স্থায়িত্ব',m[0]);
      const bloodColor=hasClause(t,/টাটকা\s*লাল\s*রক্ত/i);
      add('pilesBloodColor','টাটকা লাল','রক্তের রং',bloodColor);
      const amount=hasClause(t,/(?:কয়েক|কিছু|২-৩|দুই.?তিন)\s*ফোঁটা/i);
      add('pilesBloodAmount','কয়েক ফোঁটা','রক্তের পরিমাণ',amount);
      const reduction=hasClause(t,/হাত\s*দিয়ে\s*(?:ঢোকাই|ঢুকাই|ভেতরে\s*(?:দিই|দিতে|ঢোকাতে|ঢুকাতে))/i);
      add('pilesReduction','হাত দিয়ে ঢোকাতে হয়','গুটি ভেতরে দেওয়া',reduction);
      const stool=hasClause(t,/(?:শক্ত\s*(?:মল|পায়খানা)|(?:মল|পায়খানা)\s*শক্ত)/i);
      add('stoolForm','শক্ত মল','মলের ধরন',stool);
      const straining=hasClause(t,/(?:চাপ\s*দিতে\s*হয়|অনেক\s*চাপ\s*(?:দিই|লাগে))/i);
      add('stoolStrain','চাপ দিতে হয়','মলত্যাগের সময় চাপ',straining);
      const heat=hasClause(t,/গরম\s*পানিতে\s*(?:বসলে|বসে).{0,18}(?:আরাম|কমে|ভালো)/i);
      add('pilesBetter','গরম পানিতে বসলে','কী করলে আরাম',heat);
      const worse=hasClause(t,/(?:শক্ত\s*পায়খানায়|শক্ত\s*মলে).{0,15}(?:বাড়ে|বেশি)/i);
      add('pilesWorse','শক্ত পায়খানায়','কী করলে বাড়ে',worse);
      const protrude=hasClause(t,/(?:পায়খানার\s*সময়.{0,25}গুটি.{0,12}বের|গুটি.{0,15}পায়খানার\s*সময়.{0,12}বের)/i);
      add('pilesLump','পায়খানার সময়','গুটি বের হওয়ার সময়',protrude);
    } else if(head.test(chief)) {
      const right=hasClause(t,/(?:মাথা(?:র)?\s*ডান\s*পাশ|ডান\s*পাশে\s*মাথা)/i);
      const left=hasClause(t,/(?:মাথা(?:র)?\s*বাম\s*পাশ|বাম\s*পাশে\s*মাথা)/i);
      if(right&&!left)add('side','ডান পাশে','ব্যথার পাশ',right);
      if(left&&!right)add('side','বাম পাশে','ব্যথার পাশ',left);
      const pulsate=hasClause(t,/ধক\s*ধক|ধকধক/i);
      add('feeling','ধকধক করে','ব্যথার অনুভূতি',pulsate);
      const light=hasClause(t,/(?:আলোতে|আলোয়).{0,20}(?:বাড়ে|বেশি|খারাপ)/i);
      add('worsePopular','আলোতে','কী করলে বাড়ে',light);
      const sleep=hasClause(t,/(?:ঘুমালে|ঘুমের\s*পরে).{0,20}(?:কমে|আরাম|ভালো)/i);
      add('betterPopular','ঘুমালে','কী করলে কমে',sleep);
    }
    return out.slice(0,9);
  }
  function openingEmergency(text) {
    return !!hasClause(text,/(?:অতিরিক্ত|প্রচুর)\s*রক্ত(?:পাত)?\s*(?:যাচ্ছে|যায়|হচ্ছে)|রক্তপাত\s*থামছে\s*না|অজ্ঞান|অসহনীয়\s*ব্যথা/i);
  }
  function merge(queue=[],incoming=[],facts={}) {
    const map=new Map((Array.isArray(queue)?queue:[]).filter(x=>x&&x.field&&!facts[x.field]).map(x=>[x.field,x]));
    for(const item of incoming){if(!facts[item.field]&&!map.has(item.field))map.set(item.field,item);}
    return [...map.values()].slice(0,15);
  }
  function confirm(queue=[],facts={}) {
    const accepted=[],nextFacts={...facts};
    for(const c of queue){if(!c||!c.field||nextFacts[c.field])continue;nextFacts[c.field]=String(c.value).slice(0,500);accepted.push({...c,verified:'patient',time:new Date().toISOString()});}
    return {facts:nextFacts,accepted};
  }
  window.RogilipiSmartCapture=Object.freeze({extract,merge,confirm,openingEmergency});
})();
