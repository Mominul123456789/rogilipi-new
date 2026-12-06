/* V7 doctor-supervised condition-specific intake: high-impact weight conditions;
   keep all 190 V6.6 condition identities, not a diagnostic instrument. */
(()=>{
'use strict';
const old=window.RogilipiV6, U='নিশ্চিত নই';
if(!old)throw Error('V7 requires V6.6');
const make=(id,key,text,options,{multiple=false,required=false,ifField='',ifPattern=null}={})=>({
 key:`v66_${id.replace(':','_')}_${key}`, field:`v66_${id.replace(':','_')}_${key}`,text,options:[...options,U],stage:'particular',multiple,required,source:'v7-condition-focus',_ifField:ifField,_ifPattern:ifPattern
});
const questionSets={
 '21:0':[
 make('21:0','weightTrend','আগের তুলনায় আপনার ওজন কীভাবে পরিবর্তিত হয়েছে?',['ধীরে ধীরে বেড়েছে','দ্রুত বেড়েছে','অনেকদিন একই রকম','ওঠানামা করে'],{required:true}),
 make('21:0','weightPast','আগে কত কেজি ছিলেন? সংখ্যা জানা থাকলে “অন্যান্য” ঘরে লিখুন।',['আগের মাপ জানা নেই','রিপোর্টে আগের মাপ আছে','সংখ্যাটি লিখব'],{required:true}),
 make('21:0','weightPeriod','ওজনের পরিবর্তন কতদিন ধরে লক্ষ্য করছেন?',['১ মাসের কম','১–৩ মাস','৩–৬ মাস','৬–১২ মাস','১ বছরের বেশি'],{required:true}),
 make('21:0','weightIntent','ওজন বাড়ার জন্য কোনো বিশেষ প্রচেষ্টা করেছেন?',['হ্যাঁ, ইচ্ছাকৃতভাবে','না, নিজের অজান্তে','কিছুটা চেষ্টা করেছি'],{required:true}),
 make('21:0','weightDiet','খাবারের অভ্যাস কেমন?',['খাবার নিয়মিত','ঘনঘন খাবার খাই','রাতে বেশি খাই','মাঝেমধ্যে খাবার বাদ যায়','মিষ্টি বা মিষ্টি পানীয় বেশি','অভ্যাস বদলায়নি'],{multiple:true}),
 make('21:0','weightActivity','সাধারণত কতটা হাঁটাচলা বা শারীরিক কাজ করেন?',['বেশিরভাগ সময় বসে থাকি','হালকা হাঁটাচলা','নিয়মিত ব্যায়াম','শারীরিক শ্রমের কাজ','চলাফেরা সীমিত']),
 make('21:0','weightSleep','ঘুম ও নাক ডাকার সমস্যা আছে?',['ঘুম ঠিক আছে','ঘুম কম','অনেক নাক ডাকি','ঘুমের মধ্যে শ্বাস থামে বলে শুনেছি','দিনে ঘুমঘুম লাগে'],{multiple:true}),
 make('21:0','weightOther','ওজনের সঙ্গে আর কী পরিবর্তন লক্ষ্য করেছেন?',['পা বা মুখ ফুলে','শ্বাস নিতে কষ্ট','মাসিকের পরিবর্তন','অতিরিক্ত ক্লান্তি','ঠান্ডা বেশি লাগে','কোনো বিশেষ পরিবর্তন নেই'],{multiple:true}),
 make('21:0','weightHistory','বর্তমান ওষুধ, আগের অসুখ বা পরীক্ষার কোনো প্রাসঙ্গিক তথ্য আছে?',['ওষুধের তালিকা আছে','থাইরয়েড/হরমোন পরীক্ষা হয়েছে','ডায়াবেটিস আছে','আগে বিশেষ চিকিৎসা নিয়েছি','বিশেষ কিছু নেই'],{multiple:true})
 ],
 '21:1':[
 make('21:1','weightTrend','আপনার ওজন কতটা কমছে?',['ধীরে ধীরে কমছে','দ্রুত কমছে','ওঠানামা করে','আগে কমেছে, এখন স্থির'],{required:true}),
 make('21:1','weightPast','আগে কত কেজি ছিলেন? সংখ্যা জানা থাকলে “অন্যান্য” ঘরে লিখুন।',['আগের ওজন জানা নেই','সংখ্যাটি লিখব','পুরোনো রিপোর্ট আছে'],{required:true}),
 make('21:1','weightPeriod','কতদিনে ওজন কমেছে?',['১ মাসের কম','১–৩ মাস','৩–৬ মাস','৬–১২ মাস','এক বছরের বেশি'],{required:true}),
 make('21:1','weightIntent','এই ওজন কমা কি ইচ্ছাকৃত?',['খাবার বা ব্যায়ামে ইচ্ছাকৃত','না, নিজে থেকেই কমেছে','নিশ্চিত নই'],{required:true}),
 make('21:1','weightAppetite','ক্ষুধা ও খাবারের পরিমাণ কেমন?',['ক্ষুধা কম','ক্ষুধা বেশি','আগের মতো','খাবার খেতে কষ্ট','খাওয়ার পর অসুবিধা'],{multiple:true}),
 make('21:1','weightAssociated','ওজন কমার সঙ্গে আর কী হচ্ছে?',['জ্বর/রাতে ঘাম','তৃষ্ণা ও প্রস্রাব বেশি','দুর্বলতা','পাতলা পায়খানা','বমি/পেটব্যথা','কিছুই নয়'],{multiple:true}),
 make('21:1','weightHistory','সাম্প্রতিক অসুখ, ওষুধ বা পরীক্ষার তথ্য আছে?',['নতুন অসুখ হয়েছিল','নতুন ওষুধ শুরু','রক্ত পরীক্ষা হয়েছে','আগে চিকিৎসা হয়েছে','কোনো বিশেষ ইতিহাস নেই'],{multiple:true})
 ]
};
const measurement=/রক্তচাপ|ক্রিয়েটিনিন|ক্রিয়েটিনিন|ALT|AST|SGPT|SGOT|HbA1c|বিলিরুবিন|LFT|শর্করা|eGFR|ইউরিক এসিড|ভিটামিনের ঘাটতি|কোলেস্টেরল/i;
function filtered(chief,ctx={}){
 const id=ctx.conditionId||'', facts=ctx.facts||{};
 let base=old.questionBank(chief,ctx);
 if(questionSets[id]){
   base=base.filter(q=>!/^v(?:62|66)_21_[01]_/.test(q.key) && !['place','feeling','intensity','worsePopular','betterPopular','associated'].includes(q.key));
   return [...questionSets[id],...base];
 }
 const name=window.RogilipiConditionCatalogV62?.find(x=>x.id===id)?.name||'';
 if(measurement.test(name))base=base.filter(q=>!['place','feeling','intensity','worsePopular','betterPopular'].includes(q.key)&&!/_frequency$|_worse$|_better$/.test(q.key));
 return base;
}
function known(v){return !!String(v??'').trim()&&!/^(জানি না|নিশ্চিত নই|উত্তর দিতে পারছি না)/.test(String(v).trim());}
const nextOffline=(chief,asked=[],facts={},ctx={})=>filtered(chief,{...ctx,facts}).find(q=>!asked.includes(q.key)&&!known(facts[q.field]))||null;
const pendingRequired=(chief,asked=[],facts={},ctx={})=>filtered(chief,{...ctx,facts}).filter(q=>q.required&&!known(facts[q.field]));
const reviewSnapshot=(c)=>({...old.reviewSnapshot(c),pending:pendingRequired(c?.chief||'',c?.asked||[],c?.facts||{},{conditionId:c?.conditionId||'',modules:c?.modules||[]})});
window.RogilipiV6=Object.freeze({...old,questionBank:filtered,nextOffline,pendingRequired,reviewSnapshot,v7Version:'7.0-beta',v7Specialized:Object.keys(questionSets)});
})();
