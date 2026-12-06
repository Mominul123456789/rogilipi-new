/* Rogilipi V10.21 — API-ready, doctor-gated educational Case Analysis.
 * Offline preflight needs no API key; never stores request or result in browser storage.
 * Any historic homeopathic comparisons are unverified descriptions, not treatment advice.
 */
(function(root){'use strict';
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const MAX_FACTS=240,MAX_CHARS=36000,MAX_VALUE=500;
 const PII_FIELD=/^(?:patient|patientid|patientname|name|age|gender|sex|phone|mobile|address|email|contact|nid|id|height|weight|bmi|dob|doctor|clinic|father|mother|passport|birth)/i;
 const PII_LABEL=/^নাম$|^Name$|রোগীর\s*নাম|রোগীর\s*আইডি|নাম\s*\(|মোবাইল|ফোন\s*নম্বর|ঠিকানা|ই-?মেইল|জাতীয়\s*পরিচয়|জন্ম\s*তারিখ|চিকিৎসকের\s*নাম|পিতার\s*নাম|মাতার\s*নাম/i;
 const PRIVATE_VALUE=/(?:\+?8801|01)[\s-]?[0-9০-৯]{3}[\s-]?[0-9০-৯]{6}|[\w.+-]+@[\w.-]+\.[a-z]{2,}|https?:\/\/\S+/i;
 const EMPTY=/^(?:না|প্রযোজ্য নয়|প্রযোজ্য নয়|উত্তর দিতে চাই না|n\/a)$/i;
 function inspectFacts(rows){
  const facts=[],seen=new Set();let droppedIdentity=0,droppedEmpty=0,droppedDuplicates=0,oversized=0,exceeded=0,total=0;
  for(const raw of Array.isArray(rows)?rows:[]){
   if(!raw||typeof raw!=='object'){droppedEmpty++;continue;}
   const field=String(raw.field||'').trim(),label=String(raw.label||field).trim(),value=String(raw.value??'').trim();
   if(PII_FIELD.test(field)||/patient|identity|contact|address|phone|e-?mail/i.test(field)||PII_LABEL.test(label)||PRIVATE_VALUE.test(value)||PRIVATE_VALUE.test(label)){droppedIdentity++;continue;}
   if(!field||!value||EMPTY.test(value)){droppedEmpty++;continue;}
   if(field.length>120||label.length>160||value.length>MAX_VALUE){oversized++;continue;}
   const key=field+'::'+value;if(seen.has(key)){droppedDuplicates++;continue;}seen.add(key);
   const size=field.length+label.length+value.length;
   if(facts.length>=MAX_FACTS||total+size>MAX_CHARS){exceeded++;continue;}
   total+=size;facts.push({field,label,value});
  }
  return {facts,stats:{included:facts.length,droppedIdentity,droppedEmpty,droppedDuplicates,oversized,exceeded,characters:total},blocked:oversized>0||exceeded>0};
 }
 function prepareFacts(rows){return inspectFacts(rows).facts;}
 const section=(title,rows)=>rows?.length?`<div style="margin:9px 0"><b>${esc(title)}</b><ul style="padding-left:20px">${rows.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:'';
 function display(report){
  if(!report||report.kind!=='unverified_historical_comparison'||report.isPrescription!==false)throw Error('Analysis-এর নিরাপদ Format পাওয়া যায়নি।');
  const u=report.usage||null;
  const usageText=u&&Number.isSafeInteger(u.inputTokens)&&Number.isSafeInteger(u.outputTokens)?`<p style="font-size:12px"><b>এই Analysis-এর প্রকৃত API Token:</b> Input ${u.inputTokens}, Output ${u.outputTokens}${u.estimatedCostUsd!=null?` · আনুমানিক $${Number(u.estimatedCostUsd).toFixed(5)} (আপনার Server-এর Pricing Setting অনুযায়ী)`:' · USD খরচের Rate এখনো কনফিগার করা হয়নি'}</p>`:'';
  return `<div style="line-height:1.65;overflow-wrap:anywhere"><p><small>শিক্ষামূলক তুলনা — যাচাইকৃত উৎস বা প্রেসক্রিপশন নয়।</small></p><p>${esc(report.case_summary)}</p>${section('গুরুত্বপূর্ণ পর্যবেক্ষণ',report.key_observations)}${section('জরুরি সতর্কসংকেত',report.urgent_safety_signals)}${report.traditional_comparisons?.length?`<details><summary><b>ঐতিহাসিক হোমিওপ্যাথিক বর্ণনার তুলনা (${report.traditional_comparisons.length})</b> — প্রমাণিত চিকিৎসা নয়</summary>${report.traditional_comparisons.map(r=>`<article style="padding:9px;border:1px solid #d4e3d6;margin:8px 0;border-radius:8px"><strong>${esc(r.historical_remedy_name)}</strong><p>${esc(r.traditionally_described_overlap)}</p><small>অনিশ্চয়তা: ${esc(r.important_uncertainty)}</small></article>`).join('')}</details>`:''}${section('আরও যেসব তথ্য প্রয়োজন',report.unresolved_questions)}<p style="font-size:12px;color:#7c4326"><strong>সীমাবদ্ধতা:</strong> ${esc(report.limitations)}</p>${usageText}</div>`;
 }
 async function analyze(facts){
  const inspected=inspectFacts(facts);
  if(inspected.blocked)throw Error('কেসের কিছু উত্তর ৫০০ অক্ষরের বেশি অথবা নির্ধারিত নিরাপদ সীমার বাইরে আছে। কোনো তথ্য নীরবে বাদ না দিয়ে Preview-তে সমস্যা দেখানো হয়েছে।');
  if(!inspected.facts.length)throw Error('Case Taking-এর ক্লিনিক্যাল উত্তর পাওয়া যায়নি।');
  const response=await fetch('/.netlify/functions/direct-case-analysis',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify({facts:inspected.facts,confirmedForRemote:true})});
  let data;try{data=await response.json();}catch{throw Error('Direct AI Backend পাওয়া যায়নি। Static Netlify Drop-এ Functions থাকে না; Source Git/CLI দিয়ে Deploy প্রয়োজন।');}
  if(!response.ok)throw Error(data.error||`AI API Error (${response.status})`);
  if(data.kind!=='unverified_historical_comparison'||data.isPrescription!==false)throw Error('নিরাপদ Analysis Format পাওয়া যায়নি।');
  return data;
 }
 function previewText(inspection){
  const {stats,facts,blocked}=inspection;
  return `<p><b>${stats.included}টি ক্লিনিক্যাল উত্তর প্রস্তুত</b> · পরিচয়-সংশ্লিষ্ট ${stats.droppedIdentity}টি বাদ · ফাঁকা/অপ্রযোজ্য ${stats.droppedEmpty}টি · পুনরাবৃত্ত ${stats.droppedDuplicates}টি।</p>${blocked?`<p style="color:#a63222"><b>এখন পাঠানো যাবে না:</b> দীর্ঘ উত্তর ${stats.oversized}টি, নিরাপদ সীমা ছাড়িয়েছে ${stats.exceeded}টি। এগুলো ঠিক না করলে কেস অসম্পূর্ণ হবে।</p>`:''}<details><summary>API-তে যাওয়ার ক্লিনিক্যাল তথ্য দেখুন (${facts.length})</summary><div style="max-height:290px;overflow:auto"><ol style="padding-left:23px">${facts.map(f=>`<li><strong>${esc(f.label)}</strong>: ${esc(f.value)}</li>`).join('')}</ol></div></details><small>নাম, ফোন ও কিছু পরিচয়সূচক ফিল্ড বাদ যায়। Free text-এ নাম বা ব্যক্তিগত পরিচয় থেকে গেলে নিজে সংশোধন করুন; স্বয়ংক্রিয় শনাক্তকরণ নিখুঁত নয়।</small>`;
 }
 function mount(element,getFacts){if(!element||typeof getFacts!=='function')return;
  element.innerHTML=`<section style="border:1px solid #c8d7e8;background:#f4f8fd;border-radius:12px;padding:13px;margin:12px 0;color:#24445c"><strong>✦ Direct AI Analysis</strong><details style="margin:8px 0;font-size:12px"><summary style="cursor:pointer">তথ্য ও নিরাপত্তা ⓘ</summary><p>বই ছাড়াই ক্লিনিক্যাল লক্ষণের ঐতিহাসিক তুলনা। রোগীর পরিচয়সূচক তথ্য নিজে যাচাই করুন; AI চিকিৎসা বা প্রেসক্রিপশন নয়।</p><a href="../case/ai-settings.html" target="_blank" rel="noopener">API ও Doctor Settings</a></details><button type="button" data-direct-preview style="padding:9px 12px;margin:6px 0;border:1px solid #9dbad4;border-radius:9px;background:white;color:#23445e;font-weight:700">পাঠানোর তথ্য দেখুন</button><div data-direct-preview-result aria-live="polite"></div><label style="font-size:12px;display:flex;gap:8px;align-items:flex-start;margin:12px 0"><input type="checkbox" data-direct-confirm> রোগীর অনুমোদন আছে; ব্যক্তিগত পরিচয় যাচাই করেছি।</label><button type="button" data-direct-run style="display:block;padding:11px 15px;margin:12px 0;background:#155c96;border:0;border-radius:9px;color:white;font-weight:700">Direct AI চালান</button><div data-direct-result aria-live="polite"><small>API সংযোগ না থাকলেও Preview দেখা যাবে।</small></div></section>`;
  const button=element.querySelector('[data-direct-run]'),result=element.querySelector('[data-direct-result]'),preview=element.querySelector('[data-direct-preview-result]');
  element.querySelector('[data-direct-preview]').addEventListener('click',()=>{try{preview.innerHTML=previewText(inspectFacts(getFacts()));}catch(e){preview.textContent=String(e.message||e);}});
  button.addEventListener('click',async()=>{
   if(!element.querySelector('[data-direct-confirm]').checked){result.textContent='AI-তে পাঠানোর অনুমোদন ও পরিচয় অপসারণ নিশ্চিত করুন।';return;}
   button.disabled=true;let snapshot='';result.textContent='শুধু ক্লিনিক্যাল উত্তর দিয়ে AI বিশ্লেষণ চলছে…';
   try{
    const original=getFacts();snapshot=JSON.stringify(inspectFacts(original).facts);
    const report=await analyze(original);
    if(element.isConnected){if(JSON.stringify(inspectFacts(getFacts()).facts)!==snapshot){result.textContent='কেসের উত্তর পরিবর্তিত হয়েছে। নতুন কেস অনুযায়ী আবার Analysis চালান।';return;}result.innerHTML=display(report);}
   }catch(e){if(element.isConnected)result.textContent=String(e.message||e);}finally{if(element.isConnected)button.disabled=false;}
  });
 }
 root.RogilipiDirectCase=Object.freeze({inspectFacts,prepareFacts,display,analyze,mount});
})(window);
