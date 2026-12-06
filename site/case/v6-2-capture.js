/* V6.2 conservative, patient-confirmed cross-condition capture.
   Does not infer diagnosis. Never extracts/suppresses safety questions. */
(() => {
 'use strict';
 const previous=window.RogilipiSmartCapture;
 if(!previous)return;
 const NONASSERT=/(?:না|নয়|নেই|নয়|হয়নি|হয়নি|হয় না|হয় না|বুঝতে পারছি না|জানি না|not\b|never\b)/i;
 function extract(chief,text,knownFacts={}){
  const initial=previous.extract(chief,text,knownFacts);
  if(!window.RogilipiV6?.matchCondition?.(chief))return initial;
  const string=String(text||'').slice(0,600);
  const chunks=string.split(/[।;,\n]+/).map(x=>x.trim()).filter(Boolean);
  const seen=new Set(initial.map(x=>x.field));
  const extra=[];
  function add(field,value,label,rx){
    if(knownFacts[field]||seen.has(field))return;
    const clause=chunks.find(c=>rx.test(c)&&!NONASSERT.test(c));
    if(!clause)return;
    seen.add(field);extra.push({field,value,label,evidence:clause.slice(0,220),suggestionType:'patient-confirmation-required'});
  }
  const duration=string.match(/([০-৯0-9]{1,3})\s*(দিন|সপ্তাহ|মাস|বছর)\s*(?:ধরে|থেকে|হচ্ছে)/);
  if(duration && !initial.some(x=>x.field==='pilesDuration') && !knownFacts.duration && !seen.has('duration') && !NONASSERT.test(chunks.find(x=>x.includes(duration[0]))||'')){
    extra.push({field:'duration',value:duration[1]+' '+duration[2],label:'সমস্যার স্থায়িত্ব',evidence:(chunks.find(x=>x.includes(duration[0]))||duration[0]).slice(0,220),suggestionType:'patient-confirmation-required'});seen.add('duration');
  }
  const severity=string.match(/(?:তীব্রতা|ব্যথা)\s*(?:প্রায়\s*)?([০-৯0-9]|10|১০)\s*(?:\/\s*10|\/\s*১০)/);
  if(severity&&!knownFacts.intensity&&!seen.has('intensity')){
    extra.push({field:'intensity',value:severity[1]+'/১০',label:'রোগীর বলা তীব্রতা',evidence:severity[0],suggestionType:'patient-confirmation-required'});seen.add('intensity');
  }
  add('onset','হঠাৎ','সমস্যা শুরুর ধরন',/(?:হঠাৎ|আচমকা).{0,15}(?:শুরু|হয়|হয়ে)/i);
  add('worsePopular','ঠান্ডায়','ঠান্ডায় বাড়ে',/ঠান্ডা(?:য়|তে).{0,20}(?:বাড়ে|বেড়ে|বেশি|খারাপ)/i);
  add('betterPopular','গরমে','গরমে কমে',/গরম(?:ে|ে\s*সেঁকে).{0,20}(?:কমে|আরাম|ভালো)/i);
  add('worsePopular','রাতে','রাতে বাড়ে',/রাতে.{0,15}(?:বাড়ে|বেশি|খারাপ)/i);
  add('betterPopular','বিশ্রামে','বিশ্রামে কমে',/বিশ্রাম(?:ে| নিলে).{0,15}(?:কমে|আরাম|ভালো)/i);
  add('sleep','ঘুম কম','ঘুমের অবস্থা',/ঘুম.{0,12}(?:কম|হয় না|ভাঙে)/i);
  add('thirst','বেশি','তৃষ্ণার অবস্থা',/তৃষ্ণা.{0,15}(?:বেশি|পিপাসা)/i);
  return previous.merge(initial,extra,knownFacts).slice(0,12);
 }
 window.RogilipiSmartCapture=Object.freeze({...previous,extract});
})();
