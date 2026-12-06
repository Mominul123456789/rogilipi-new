/* Rogilipi V10.2 — complete readable display of saved case answers.
   Presentation only. Does not mutate snapshots or infer medical meaning. */
(function(root){
'use strict';
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FIELD_LABELS={
  name:'রোগীর নাম',age:'বয়স',phone:'মোবাইল',address:'ঠিকানা',opening:'প্রধান অভিযোগ',visitDate:'ভিজিটের তারিখ',
  heightFeet:'উচ্চতা (ফুট)',heightInches:'উচ্চতা (ইঞ্চি)',weight:'ওজন',
  onset:'কীভাবে শুরু হয়েছে',duration:'কতদিন ধরে',startDate:'শুরুর তারিখ',frequency:'কত ঘনঘন হয়',
  timeOfDay:'কোন সময় বেশি হয়',timeWindow:'সময়ের ভাগ',exactTime:'নির্দিষ্ট সময়',intensity:'তীব্রতা',priority:'গুরুত্ব',
  place:'সমস্যার স্থান',side:'ডান/বাম পাশ',feeling:'কেমন অনুভূতি হয়',radiates:'অন্য জায়গায় ছড়ায় কি না',spreadFrom:'যেখান থেকে শুরু',spreadTo:'যেখানে ছড়ায়',
  worsePopular:'কীসে বাড়ে',betterPopular:'কীসে কমে',modNote:'Modalities-এর অন্যান্য বিবরণ',
  associated:'একই সময়ে সঙ্গে থাকা লক্ষণ',associatedOther:'অন্যান্য সঙ্গে থাকা লক্ষণ',
  causeCategories:'সম্ভাব্য কারণ (রোগীর পর্যবেক্ষণ)',causeDate:'ঘটনার তারিখ',causeInterval:'ঘটনার পরে কতক্ষণে',causeExplanation:'কারণ সম্পর্কে রোগীর বক্তব্য',
  ownWords:'রোগীর অতিরিক্ত বক্তব্য',question:'বিশেষ প্রশ্ন',
  thirst:'পিপাসা',appetite:'ক্ষুধা',foodDesire:'পছন্দের খাবার',foodAversion:'অপছন্দের খাবার',
  genStoolFrequency:'মলত্যাগের সংখ্যা',stoolFrequency:'মলত্যাগের সংখ্যা',stoolHabit:'মলত্যাগের অভ্যাস',stoolNature:'মলের প্রকৃতি',
  stoolColor:'মলের রং',stoolUrge:'মলত্যাগের চাপ',stoolSymptoms:'মলত্যাগের সঙ্গে লক্ষণ',
  urine:'প্রস্রাব',sleep:'ঘুম',sweat:'ঘাম',thermal:'গরম-ঠান্ডা সহ্যক্ষমতা',waterPreference:'পানির পছন্দ',
  digestive:'হজম',respiratory:'শ্বাসের সাধারণ লক্ষণ',skin:'ত্বক',generalNote:'অন্যান্য সাধারণ লক্ষণ',
  specificPattern:'রোগের বিশেষ ধরন',patternCategory:'বিশেষ লক্ষণের বিভাগ',patternBlood:'রক্তপাতের বৈশিষ্ট্য',
  patternFluid:'স্রাবের বৈশিষ্ট্য',patternPain:'ব্যথার প্রকৃতি',patternCough:'কাশির ধরন',patternHead:'মাথার বিশেষ লক্ষণ',
  patternEye:'চোখের লক্ষণ',patternCardiac:'হৃদ্‌যন্ত্রের লক্ষণ',patternLesion:'ক্ষত বা ফোলা',patternNerve:'স্নায়ু বা পেশির লক্ষণ',
  patternBreath:'শ্বাসের পরিবর্তন',patternCycle:'মাসিকের সঙ্গে সম্পর্ক',patternBehavior:'আচরণ ও অনুভূতি',
  patternReport:'সংশ্লিষ্ট পরীক্ষার তথ্য',patternImpact:'দৈনন্দিন জীবনে প্রভাব',patternNotes:'অন্যান্য পর্যবেক্ষণ',
  ckdStage:'CKD-এর পর্যায়',ckdSymptoms:'কিডনির লক্ষণ',creatinine:'ক্রিয়েটিনিন',egfr:'eGFR',uacr:'Urine ACR',
  kidneyHistory:'কিডনির পূর্বের ইতিহাস',kidneyReportDate:'কিডনি রিপোর্টের তারিখ',
  liverSymptoms:'লিভারের লক্ষণ',liverHistory:'লিভারের পূর্বের ইতিহাস',alt:'ALT/SGPT',ast:'AST/SGOT',bilirubin:'বিলিরুবিন',lft:'অন্যান্য LFT',
  childSocial:'সামাজিক যোগাযোগ',childLanguage:'ভাষার বিকাশ',childFocus:'মনোযোগ ও আচরণ',childSensory:'ইন্দ্রিয়ের প্রতিক্রিয়া',
  childMilestone:'বিকাশের ধাপ',childOnset:'প্রথম লক্ষণ দেখা দেওয়ার বয়স',childImpact:'স্কুল ও পরিবারে প্রভাব',
  labResults:'পরীক্ষার ফলাফল',labDate:'রিপোর্টের তারিখ',skinAppearance:'ত্বকের অবস্থা',skinDischarge:'ত্বকের স্রাব',
  skinDischargeColor:'স্রাবের রং',skinTexture:'শুষ্ক বা ফাটা ত্বক',skinBleeding:'ত্বক থেকে রক্তপাত',skinItch:'চুলকানির সময়',skinOwnWords:'ত্বকের অন্যান্য বিবরণ'
};
const ENGLISH_SAFE=new Set(['BMI','HbA1c','ALT','AST','LFT','eGFR','CKD']);
const rawTechnical=s=>/^(?:\d+:\d+:|gen[A-Z]|[a-z]+[A-Z]|\b(?:worse|better|modTime|associatedTiming|associatedNote|cause):)/.test(String(s));
const cleanKey=(key,position=1)=>{
 const k=String(key||'').trim();
 if(FIELD_LABELS[k])return FIELD_LABELS[k];
 if(k.endsWith(':other'))return `${cleanKey(k.slice(0,-6),position)} — অন্যান্য / নিজের ভাষায়`;
 if(k.startsWith('associatedTiming:'))return `সঙ্গে থাকা লক্ষণ — ${k.slice(17)}: কখন হয়`;
 if(k.startsWith('associatedNote:'))return `সঙ্গে থাকা লক্ষণ — ${k.slice(15)}: সময় ও বিস্তারিত`;
 if(k.startsWith('worse:'))return 'কীসে বাড়ে — '+(k.slice(6)==='specificTime'?'নির্দিষ্ট সময়':readableSuffix(k.slice(6)));
 if(k.startsWith('better:'))return 'কীসে কমে — '+(k.slice(7)==='specificTime'?'নির্দিষ্ট সময়':readableSuffix(k.slice(7)));
 if(k.startsWith('modTime:'))return 'বাড়ে/কমে — নির্দিষ্ট সময়';
 if(k.startsWith('modDuration:'))return 'বাড়ে/কমে — স্থায়িত্ব বা পুনরাবৃত্তি';
 if(k.startsWith('modDegree:'))return 'বাড়ে/কমে — মাত্রা';
 if(k.startsWith('cause:'))return 'সম্ভাব্য ঘটনার বিবরণ — '+k.slice(6);
 if(k.startsWith('question:'))return 'রোগভিত্তিক অতিরিক্ত প্রশ্ন '+(Number(k.slice(9))+1||position);
 if(/^[\p{Script=Bengali}\s\p{N}(),.\/+-]+$/u.test(k))return k;
 if(ENGLISH_SAFE.has(k))return k;
 const postfix=k.replace(/^gen(?=[A-Z])/,'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();
 const special={specificTime:'নির্দিষ্ট সময়',duration:'স্থায়িত্ব',frequency:'পুনরাবৃত্তি',date:'তারিখ',location:'স্থান',sensation:'অনুভূতি',other:'অন্যান্য',notes:'বিবরণ'};
 if(special[postfix])return special[postfix];
 // Unmapped internal keys must never leak to a prescription. Keep the answer, with a neutral numbered label.
 return `অতিরিক্ত উত্তর ${position}`;
};
function readableSuffix(k){
 const dict={specificTime:'নির্দিষ্ট সময়',temperature:'তাপমাত্রা',weather:'আবহাওয়া',motion:'নড়াচড়া',position:'অবস্থান',food:'খাবার',pressure:'চাপ',time:'সময়',rest:'বিশ্রাম',activity:'কাজ বা পরিশ্রম',touch:'স্পর্শ'};
 return dict[k]||FIELD_LABELS[k]||(/^[\p{Script=Bengali}\s]+$/u.test(k)?k:'সংশ্লিষ্ট পরিস্থিতি');
}
function normalizeLabel(label,key,position){
 const val=String(label??'').trim();
 if(val&&!rawTechnical(val)&&val!==key)return val;
 return cleanKey(key,position);
}
function displayValue(v){
 if(v===undefined||v===null||v===false)return '';
 if(Array.isArray(v))return v.filter(x=>x!==null&&x!==undefined&&String(x).trim()).map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' · ');
 if(typeof v==='boolean')return v?'হ্যাঁ':'';
 return String(v).trim();
}
function flatten(obj, prefix='', maxDepth=6){
 const out=[];
 function walk(current,key,depth){
  if(depth>maxDepth)return;
  if(Array.isArray(current)||current===null||typeof current!=='object'){
   const value=displayValue(current);if(value)out.push({key,value});return;
  }
  for(const [k,v] of Object.entries(current)){
   if(['__proto__','constructor','prototype'].includes(k))continue;
   walk(v,k,depth+1);
  }
 }
 walk(obj,prefix,0);return out;
}
function categorizeComplaint(k){
 if(/^(?:onset|duration|startDate|frequency|timeOfDay|timeWindow|exactTime|intensity|priority)$/i.test(k))return 'শুরু, সময়, স্থায়িত্ব ও পুনরাবৃত্তি';
 if(/^(?:place|side|feeling|radiates|spreadFrom|spreadTo)$|location|sensation/i.test(k))return 'Location ও Sensation';
 if(/^(?:worse|better|modTime|modDuration|modDegree):|^(?:worsePopular|betterPopular|modNote)$/i.test(k))return 'Modalities — কীসে বাড়ে ও কমে';
 if(/^(?:associated|associatedOther|associatedTiming:|associatedNote:|concomitant)/i.test(k))return 'Concomitants — সঙ্গে থাকা লক্ষণ';
 if(/^(?:cause|causeDate|causeInterval|causeCategories|causeExplanation)/i.test(k))return 'Causation — সম্ভাব্য কারণ';
 return 'বিশেষ প্রশ্ন ও রোগীর বক্তব্য';
}
function section(title,rows){return rows.length?{title,rows}:null;}
function sections(record,legacy){
 const s=record?.current;
 if(!s||typeof s!=='object'){
  const p=legacy||{};const rows=[];
  const raw=String(p.rawText||'').trim();
  if(raw){
   let heading='রোগীলিপির তথ্য';let ordinal=0;
   for(const line of raw.split(/\r?\n/)){
    const trimmed=line.trim();if(!trimmed)continue;
    if(/^▸\s+/.test(trimmed)){heading=trimmed.replace(/^▸\s+/, '');continue;}
    if(/^রোগীলিপি|^প্রস্তুতির তারিখ|^কেস টেকিং পদ্ধতি/.test(trimmed))continue;
    const match=trimmed.match(/^(?:\d+:\d+:)?([^:]+(?::[^:]+)?):\s*(.*)$/);
    if(match&&match[2])rows.push({label:normalizeLabel('',match[1],++ordinal),value:match[2]});
    else rows.push({label:heading+' — বিবরণ',value:trimmed});
   }
  }else{
   for(const [key,label] of [['complaints','প্রধান অভিযোগ'],['onset','শুরু ও স্থায়িত্ব'],['location','Location ও Sensation'],['modalities','কীসে বাড়ে ও কমে'],['concomitants','সঙ্গে থাকা লক্ষণ'],['generals','সাধারণ লক্ষণ'],['history','পূর্বের ইতিহাস'],['tests','পরীক্ষা ও রিপোর্ট'],['doctorNote','চিকিৎসকের পর্যবেক্ষণ']]){
    if(!displayValue(p[key]))continue;
    const pieces=String(p[key]).split(/\s+·\s+/).map(x=>x.trim()).filter(Boolean);
    for(const piece of pieces){
     const match=piece.match(/^(?:\d+:\d+:)?([^:]+(?::[^:]+)?):\s*(.+)$/s);
     if(match){rows.push({label:normalizeLabel('',match[1],rows.length+1),value:match[2]});}
     else rows.push({label,value:piece});
    }
   }
  }
  return section('সংরক্ষিত রোগীলিপির তথ্য',rows)?[section('সংরক্ষিত রোগীলিপির তথ্য',rows)]:[];
 }
 const labels=record.labels?.questions||{};const result=[];
 const add=(title,rows)=>{const found=section(title,rows);if(found)result.push(found)};
 const p=s.patient||{};const opening=displayValue(p.opening);const selected=record.labels?.selected||[];
 add('প্রধান অভিযোগ',[
  ...(selected.length?[{label:'নির্বাচিত সমস্যা',value:selected.join(' · ')}]:[]),
  ...(opening?[{label:'রোগীর নিজের ভাষায় অভিযোগ',value:opening}]:[]),
  ...(p.visitDate?[{label:'ভিজিটের তারিখ',value:String(p.visitDate)}]:[])
 ]);
 const selectedIds=Array.isArray(s.selected)?s.selected:[];
 for(const [idx,[group,fields]] of Object.entries(s.complaints||{}).entries()){
  const groupIndex=selectedIds.indexOf(group);
  const conditionName=selected[groupIndex]||`নির্বাচিত সমস্যা ${idx+1}`;
  const buckets=new Map();let ordinal=0;
  for(const row of flatten(fields)){
   const key=row.key;const type=categorizeComplaint(key);
   const label=normalizeLabel(labels[group+':'+key],key,++ordinal);
   if(!buckets.has(type))buckets.set(type,[]);
   buckets.get(type).push({label,value:row.value,field:key,contextId:group});
  }
  for(const [part,rows] of buckets)add(`${conditionName} · ${part}`,rows);
 }
 for(const [sec,title] of [['physical','Extended Generalities ও শারীরিক সাধারণ লক্ষণ'],['menstrual','মাসিক-সংক্রান্ত লক্ষণ'],['mental','Mental Generals ও মানসিক লক্ষণ']]){
  let count=0;add(title,flatten(s[sec]||{}).map(row=>({label:normalizeLabel(labels[sec+':'+row.key],row.key,++count),value:row.value,field:row.key,sectionKey:sec})));
 }
 let aiNum=0;
 add('AI Follow-up-এর উত্তর',flatten(s.hybrid?.answers||{}).map(row=>({label:normalizeLabel(labels['hybrid:'+row.key],row.key,++aiNum),value:row.value,field:row.key,sectionKey:'hybrid'})));
 const exchanges=s.hybrid?.conversation?.answerLog||[];
 if(exchanges.length)add('Follow-up কথোপকথনের উত্তর',exchanges.flatMap((item,i)=>{
  const q=displayValue(item.question||item.prompt||item.text)||`প্রশ্ন ${i+1}`;
  const a=displayValue(item.answer||item.response||item.value);
  return a?[{label:q,value:a}]:[];
 }));
 const rubrics=[...(s.hybrid?.manualRubrics||[]),...(s.hybrid?.selectedRubrics||[])].map((v,i)=>({label:`নির্বাচিত Rubric ${i+1}`,value:typeof v==='object'?[v.text||v.rubric||'',v.reference||''].filter(Boolean).join(' — '):displayValue(v)})).filter(x=>x.value);
 add('Repertorization-এর নির্বাচিত Rubrics',rubrics);
 const files=(s.files||record.files||[]).map((f,i)=>({label:`রিপোর্ট ${i+1}`,value:[f.name,f.reportType,f.reportDate,f.note].filter(Boolean).join(' · ')}));
 add('সংযুক্ত রিপোর্টের তথ্য',files);
 return result;
}
function htmlSections(record,legacy){return sections(record,legacy).map(sec=>`<section class="rx-clinical-section"><h4>${escape(sec.title)}</h4>${sec.rows.map(row=>`<div class="rx-clinical-row"><b>${escape(row.label)}</b><span>${escape(row.value)}</span></div>`).join('')}</section>`).join('');}
function textSections(record,legacy){return sections(record,legacy).map(sec=>`${sec.title}\n${sec.rows.map(row=>`${row.label}: ${row.value}`).join('\n')}`).join('\n\n');}
root.RogilipiClinicalDisplay={sections,htmlSections,textSections,cleanKey,escape};
})(window);
