/* Rogilipi V6.6: 190-condition modular AI questionnaire expansion.
   Not a diagnostic instrument. Source-specific 380 prompts are preserved verbatim;
   22 symptom-system modules and condition-linked adaptive questions are additions.
   Clinician review is required before using with real patients. */
(() => {
 'use strict';
 const prev=window.RogilipiV6;
 const catalog=window.RogilipiConditionCatalogV62;
 if(!prev || !Array.isArray(catalog) || catalog.length!==190) throw Error('V6.6 requires V6.2 190-condition catalogue');
 const U='নিশ্চিত নই', NA='প্রযোজ্য নয়';
 const yes=['হ্যাঁ','না','মাঝে মাঝে',U];
 const onset=['হঠাৎ শুরু','ধীরে ধীরে শুরু','আগেও হয়েছিল, আবার শুরু','শুধু পরীক্ষায় ধরা পড়েছে',U];
 const duration=['আজ থেকে','২–৭ দিন','১–৪ সপ্তাহ','১–৬ মাস','৬–১২ মাস','এক বছরের বেশি','অনেক দিন ধরে, সময় মনে নেই',U];
 const frequency=['প্রতিদিন','সপ্তাহে কয়েক দিন','মাসে কয়েকবার','মাঝে মাঝে','একটানা','একবারই হয়েছে',U];
 const impact=['দৈনন্দিন কাজে তেমন প্রভাব নেই','কাজ বা পড়াশোনায় অসুবিধা','ঘুমে অসুবিধা','খাওয়া/পানিতে অসুবিধা','চলাফেরায় অসুবিধা','কাজ করা কঠিন হয়ে গেছে',U];
 const location=['ডান পাশে','বাম পাশে','দুই পাশে','মাঝখানে','একাধিক জায়গায়','নির্দিষ্ট জায়গা নেই',U];
 const aggravation=['নড়াচড়ায়','বিশ্রামে','চাপ দিলে','গরমে','ঠান্ডায়','সকালে','রাতে','খাবারের সঙ্গে','কোনো নির্দিষ্ট কারণ বুঝি না',U];
 const amelioration=['বিশ্রামে','হাঁটাচলায়','গরমে','ঠান্ডায়','চাপ দিলে','ঘুমের পরে','ওষুধ/চিকিৎসার পরে','কিছুতে আরাম পাই না',U];
 const triggers=['অতিরিক্ত পরিশ্রম','ঘুম কম হওয়ার পরে','নির্দিষ্ট খাবারের পরে','আবহাওয়া পরিবর্তনের পরে','মানসিক চাপের পরে','আঘাতের পরে','কোনো বিশেষ ঘটনার পরে নয়',U];
 const report=['রিপোর্ট আছে, “অন্যান্য”-তে লিখব','আগে পরীক্ষা হয়েছিল, ফল মনে নেই','এখনো পরীক্ষা হয়নি','চিকিৎসক বলেছেন, রিপোর্ট নেই',U];
 const q=(id,text,opts,extra={})=>({id,text,opts,stage:'particular',multiple:false,required:false,...extra});
 // Category packs: questions are symptom-oriented, never assume the selected label is a confirmed diagnosis.
 // pack[0] should work as an opening domain question; further details are conditional when possible.
 const packs=[
 [
 q('neuroNature','মাথা, স্নায়ু বা ভারসাম্যের কোন পরিবর্তন বেশি অনুভব করেন?',['ব্যথা','মাথা ঘোরা','অবশ/ঝিনঝিন','কাঁপুনি','মনোযোগ/স্মৃতির অসুবিধা','খিঁচুনি-সদৃশ ঘটনা','দৃষ্টিতে পরিবর্তন','এসবের কোনোটিই নয়',U],{multiple:true,required:true}),
 q('neuroArea','সমস্যাটি শরীরের কোন দিকে বা অংশে বোঝা যায়?',location,{multiple:true}),
 q('neuroPattern','সমস্যাটি সাধারণত কীভাবে হয়?',['হঠাৎ আসে','ধীরে বাড়ে','আক্রমণের মতো আসে','একটানা থাকে','অবস্থা বদলালে হয়',U]),
 q('neuroAssoc','সমস্যার সঙ্গে আর কী ঘটে?',['বমি বমি ভাব','আলো বা শব্দে অস্বস্তি','হাত-পা অবশ','দৃষ্টি বদলায়','কথা বলতে অসুবিধা','ভারসাম্য হারাই','বিশেষ কিছু নেই',U],{multiple:true}),
 q('neuroImpact','এই সমস্যায় দৈনন্দিন কোন কাজ ব্যাহত হয়?',impact,{multiple:true}),
 q('neuroVisionDetail','দৃষ্টির পরিবর্তনটি কী রকম?',['ঝাপসা দেখি','আলোর ঝলকানি দেখি','দুইটি করে দেখি','দেখতে কম পাই','মাঝে মাঝে হয়',U],{ifAnswer:['neuroAssoc',/দৃষ্টি|দেখা|দেখতে/]}),
 ],
 [
 q('eyeMain','চোখের প্রধান পরিবর্তন কোনটি?',['লাল হয়ে যায়','চুলকায়','ব্যথা','পানি পড়ে','আঠালো স্রাব','শুষ্ক লাগে','দৃষ্টিতে পরিবর্তন',U],{multiple:true,required:true}),
 q('eyeSide','কোন চোখে সমস্যা?', ['ডান চোখে','বাম চোখে','দুই চোখে',U]),
 q('eyeCharacter','চোখে কেমন লাগে?',['বালির মতো লাগে','জ্বালাপোড়া','চাপ লাগে','খচখচ করে','কষ্টের অনুভূতি নেই',U],{multiple:true}),
 q('eyeTriggers','কখন বা কিসে সমস্যা বাড়ে?',['আলোতে','স্ক্রিন দেখলে','ধুলায়','বাতাসে','ঘুম থেকে উঠে','কনট্যাক্ট লেন্সে','বিশেষ কারণ নেই',U],{multiple:true}),
 q('eyeContext','আগে চোখে আঘাত, কনট্যাক্ট লেন্স বা নতুন ওষুধের সম্পর্ক আছে?',['কনট্যাক্ট লেন্স ব্যবহার','চোখে আঘাত','নতুন ড্রপ/ওষুধ','এগুলোর কোনোটিই নয়',U],{multiple:true}),
 q('eyeDischarge','পানি বা স্রাব কেমন?',['পরিষ্কার পানি','আঠালো সাদা','হলুদ','সবুজাভ','স্রাব নেই',U],{ifAnswer:['eyeMain',/পানি|স্রাব/]}),
 ],
 [
 q('entMain','কান, নাক বা গলায় সবচেয়ে বেশি কোন সমস্যা?',['ব্যথা','বন্ধভাব','পানি/স্রাব','চুলকানি','শব্দ হয়','গিলতে কষ্ট','গন্ধ বা শ্রবণ কম',U],{multiple:true,required:true}),
 q('entArea','কোন জায়গায় সমস্যা বেশি?',['ডান কান','বাম কান','দুই কান','ডান নাসারন্ধ্র','বাম নাসারন্ধ্র','দুই নাসারন্ধ্র','গলা',U],{multiple:true}),
 q('entDischarge','নাক/কানের স্রাব কেমন?',['স্বচ্ছ পাতলা','ঘন সাদা','হলুদ/সবুজ','রক্তমিশ্রিত','দুর্গন্ধযুক্ত','স্রাব নেই',U],{ifAnswer:['entMain',/স্রাব|পানি/]}),
 q('entFactors','কিসে সমস্যা বদলায়?',['ধুলোতে','ঠান্ডা বাতাসে','শোয়ার পরে','খাবার/পানিতে','গিললে','মাথা নিচু করলে','বিশেষ পরিবর্তন নেই',U],{multiple:true}),
 q('entAssoc','সঙ্গে আর কী থাকে?',['কাশি','জ্বর','হাঁচি','মাথা ভার','কম শোনা','স্বর বসে যাওয়া','কোনোটিই নয়',U],{multiple:true}),
 ],
 [
 q('lungMain','শ্বাস বা কাশির সমস্যাটি কেমন?',['শুকনো কাশি','কফসহ কাশি','শ্বাস নিতে কষ্ট','শ্বাস ছাড়তে কষ্ট','শোঁশোঁ শব্দ','বুকে চাপ','কাশি নেই',U],{multiple:true,required:true}),
 q('lungTiming','কখন বেশি হয়?',['দিনে','রাতে','ঘুমের মধ্যে','শুয়ে থাকলে','হাঁটলে','বিশ্রামেও','কোনো নির্দিষ্ট সময় নেই',U],{multiple:true}),
 q('lungSputum','কফ কেমন?',['স্বচ্ছ','সাদা','হলুদ/সবুজ','ঘন ও আঠালো','রক্তমিশ্রিত','কফ নেই',U],{ifAnswer:['lungMain',/কফ/]}),
 q('lungTrigger','কোন পরিস্থিতিতে সমস্যা বাড়ে?',['ধুলাবালিতে','ধোঁয়ায়','ঠান্ডায়','পরিশ্রমে','সুগন্ধিতে','খাওয়ার পরে','কোনো নির্দিষ্ট কারণ নেই',U],{multiple:true}),
 q('lungCare','আগে ইনহেলার/নেবুলাইজার বা চিকিৎসা ব্যবহার করেছেন?',['ইনহেলার','নেবুলাইজার','অন্যান্য ওষুধ','কোনো চিকিৎসা নেই','ওষুধের নাম জানি না',U],{multiple:true}),
 q('lungImpact','কথা বলা বা হাঁটায় কী প্রভাব?',['স্বাভাবিক','হাঁটলে বিরতি লাগে','কথা বলতে কষ্ট','ঘুমে প্রভাব','বিশ্রামেও অসুবিধা',U],{multiple:true}),
 ],
 [
 q('giMain','পেট বা হজমে কী সমস্যা বেশি?',['ব্যথা','ফাঁপা','বুকজ্বালা','ঢেকুর','বমি','ক্ষুধার পরিবর্তন','পায়খানার পরিবর্তন',U],{multiple:true,required:true}),
 q('giLocation','পেটের কোথায় অসুবিধা?', ['ওপরের পেট','নাভির চারপাশে','তলপেট','ডান দিকে','বাম দিকে','পুরো পেট',U],{multiple:true}),
 q('giMeals','খাবারের সঙ্গে কী সম্পর্ক?',['খালি পেটে বাড়ে','খাওয়ার পরে বাড়ে','খেলে কমে','নির্দিষ্ট খাবারে বাড়ে','খাবারের সঙ্গে সম্পর্ক নেই',U],{multiple:true}),
 q('giBowel','মলত্যাগে কী পরিবর্তন?',['স্বাভাবিক','শক্ত','পাতলা','গ্যাস বের হলে আরাম','মলত্যাগের পরে আরাম','মলের সঙ্গে রক্ত',U],{multiple:true}),
 q('giAssoc','সঙ্গে আর কী হয়?',['বমি বমি ভাব','বমি','জ্বর','গিলতে অসুবিধা','অল্প খেয়েই পেট ভরে','ওজন কমেছে','কোনোটিই নয়',U],{multiple:true}),
 ],
 [
 q('liverBasis','এই লিভার-সংক্রান্ত সমস্যার তথ্য কোথা থেকে জানা?', ['রক্ত পরীক্ষা','আল্ট্রাসনোগ্রাফি/স্ক্যান','চিকিৎসক জানিয়েছেন','নিজের উপসর্গ দেখে মনে হয়েছে','রিপোর্ট নেই',U],{required:true}),
 q('liverLabs','সাম্প্রতিক লিভার-রিপোর্ট সম্পর্কে কী জানেন?',report),
 q('liverSymptoms','কোন লক্ষণগুলো আছে?',['চোখ হলুদ','প্রস্রাব গাঢ়','চুলকানি','পেট ফুলে','পা ফুলে','ক্লান্তি','পেটব্যথা','কোনোটিই নয়',U],{multiple:true}),
 q('liverHistory','আগে লিভারের কোন চিকিৎসা/পরীক্ষা হয়েছে?',['নিয়মিত পরীক্ষা','হেপাটাইটিস পরীক্ষা','স্ক্যান','ওষুধ চলছে','হাসপাতালে চিকিৎসা','চিকিৎসা হয়নি',U],{multiple:true}),
 q('liverReportChange','রিপোর্টের মান আগের তুলনায় কী হয়েছে?',['বাড়ছে','কমছে','একই আছে','আগের রিপোর্ট নেই',U]),
 ],
 [
 q('bowelMain','মলত্যাগ বা মলদ্বারে কী কী পরিবর্তন হয়?',['শক্ত মল','পাতলা মল','মলদ্বারে ব্যথা','রক্ত দেখা যায়','গুটি/ফোলা','চুলকানি','পায়খানায় চাপ দিতে হয়',U],{multiple:true,required:true}),
 q('bowelForm','মলের ধরন কেমন?',['নরম-স্বাভাবিক','খুব শক্ত ছোট দানা','শক্ত বড় মল','পেস্টের মতো','পানির মতো','কখনো শক্ত, কখনো পাতলা',U]),
 q('bowelFrequency','কত ঘনঘন মলত্যাগ হয়?',['দিনে একবার','দিনে একাধিকবার','একদিন পরপর','২–৩ দিন পরপর','এরও কম','অনিয়মিত',U]),
 q('bowelBleed','রক্তের ধরন কী?',['টিস্যুতে টাটকা লাল','ফোঁটা ফোঁটা টাটকা লাল','মলের সঙ্গে মেশানো','গাঢ় লাল','কালো মল','পরিমাণ বোঝা যায় না',U],{ifAnswer:['bowelMain',/রক্ত/]}),
 q('bowelPain','মলত্যাগে কেমন অনুভূতি?',['চাপ/টান','জ্বালা','কেটে যাওয়ার মতো','ব্যথা নেই','মলত্যাগের পরে বাড়ে','মলত্যাগের পরে কমে',U],{multiple:true}),
 q('bowelLump','গুটি কখন বের হয়?',['মলত্যাগের সময়','সবসময় বাইরে','হাত দিয়ে ঢোকাতে হয়','নিজে ঢুকে যায়','গুটি নেই',U],{ifAnswer:['bowelMain',/গুটি|ফোলা/]}),
 ],
 [
 q('skinMain','ত্বক বা চুলের কোন পরিবর্তন বেশি?',['চুলকানি','শুষ্কতা','ফাটা','লালভাব','ভেজা/রস পড়ে','পুঁজ','ফুসকুড়ি','চুল পড়ে',U],{multiple:true,required:true}),
 q('skinArea','শরীরের কোথায় বেশি?',['মুখ/মাথা','হাত','পা','ভাঁজে','পেটে/পিঠে','সারা শরীরে','একাধিক স্থানে',U],{multiple:true}),
 q('skinLook','আক্রান্ত ত্বক দেখতে কেমন?',['লাল','শুষ্ক','খোসা ওঠে','ভেজা','ফোসকা','ফেটে যায়','কোনো দৃশ্যমান দাগ নেই',U],{multiple:true}),
 q('skinFactors','কোন কারণে বাড়ে?',['রাতে','গরমে/ঘামে','শীতে','সাবান/ডিটারজেন্টে','নতুন প্রসাধনীতে','পানির সংস্পর্শে','নির্দিষ্ট কারণ নেই',U],{multiple:true}),
 q('skinDischarge','রস বা স্রাবের ধরন কী?',['স্বচ্ছ পানি','আঠালো','পুঁজ','রক্তমিশ্রিত','দুর্গন্ধযুক্ত','স্রাব নেই',U],{ifAnswer:['skinMain',/রস|ভেজা|পুঁজ/]}),
 q('skinInfection','আগে অন্য কারও একই সমস্যা বা নতুন ওষুধের সম্পর্ক আছে?',['পরিবারে একই সমস্যা','নতুন ওষুধ শুরু হয়েছে','আগে একই সমস্যা হয়েছিল','কোনোটিই নয়',U],{multiple:true}),
 ],
 [
 q('jointMain','হাড়, পেশি বা জয়েন্টে কী হয়?',['ব্যথা','শক্ত হয়ে যায়','ফোলা','লাল/গরম','ঝিনঝিন','দুর্বল লাগে','নড়াচড়ায় অসুবিধা',U],{multiple:true,required:true}),
 q('jointLocation','কোন জায়গায় বেশি হয়?',['হাঁটু','কোমর','ঘাড়','কাঁধ','কনুই/কবজি','আঙুল','গোড়ালি/পা',U],{multiple:true}),
 q('jointMotion','নড়াচড়ার সঙ্গে কী সম্পর্ক?',['নড়াচড়ায় বাড়ে','চলার পরে কমে','বিশ্রামে বাড়ে','সকালে শক্ত','সিঁড়িতে বাড়ে','সম্পর্ক নেই',U],{multiple:true}),
 q('jointMorning','সকালে শক্তভাব কতক্ষণ থাকে?',['থাকে না','১৫ মিনিটের কম','১৫–৩০ মিনিট','৩০ মিনিটের বেশি','সঠিক মনে নেই',U]),
 q('jointHistory','সাম্প্রতিক আঘাত বা অতিরিক্ত পরিশ্রম হয়েছে?',['আঘাত','ভারী কাজ','ব্যায়ামের পরে','আঘাত নেই',U],{multiple:true}),
 ],
 [
 q('painType','ব্যথার অনুভূতি কী ধরনের?',['ধকধক','চাপের মতো','জ্বালাপোড়া','টান','ছুরিকাঘাতের মতো','ঝিনঝিন/বিদ্যুৎ শকের মতো','ভোঁতা',U],{multiple:true,required:true}),
 q('painSite','ব্যথা কোথায় এবং কীভাবে ছড়ায়?',location,{multiple:true}),
 q('painTiming','কখন ব্যথা বেশি?',['সকালে','দুপুরে','বিকেলে','রাতে','চলার সময়','বিশ্রামে','একটানা',U],{multiple:true}),
 q('painWith','সঙ্গে আর কী হয়?',['অবশভাব','ফোলা','দুর্বলতা','জ্বর','বমি বমি ভাব','ঘুমে ব্যাঘাত','এসব নেই',U],{multiple:true}),
 q('painHelp','কী করলে ব্যথা কমে?',['বিশ্রামে','গরম প্রয়োগে','ঠান্ডা প্রয়োগে','হালকা নড়াচড়ায়','ওষুধে','কোনো কিছুতেই না',U],{multiple:true}),
 ],
 [
 q('renalMain','প্রস্রাব বা কিডনির কোন পরিবর্তন আছে?',['ঘনঘন প্রস্রাব','কম প্রস্রাব','জ্বালা','রক্ত','ফেনা','কোমরব্যথা','ফোলা','শুধু রিপোর্টে ধরা',U],{multiple:true,required:true}),
 q('renalReport','কিডনি-সংক্রান্ত পরীক্ষার ফল জানা আছে?',report),
 q('renalTiming','প্রস্রাবের সমস্যা কখন?',['দিনে','রাতে','প্রস্রাবের শুরুতে','প্রস্রাবের শেষে','একটানা','সমস্যা নেই',U],{multiple:true}),
 q('renalFluid','প্রস্রাব বা পানের পরিমাণে কী পরিবর্তন?',['পানি বেশি পান করি','পানি কম পান করি','প্রস্রাব বেশি','প্রস্রাব কম','পরিবর্তন নেই',U],{multiple:true}),
 q('renalHistory','আগে কিডনি/প্রস্রাবের চিকিৎসা সম্পর্কে কী জানেন?',['আগে সংক্রমণ','পাথর','কিডনি রিপোর্ট অস্বাভাবিক','চিকিৎসা চলছে','আগে চিকিৎসা হয়নি',U],{multiple:true}),
 ],
 [
 q('womenMain','নারীস্বাস্থ্যের কোন সমস্যা বেশি?',['মাসিক অনিয়ম','ব্যথা','অস্বাভাবিক রক্তপাত','স্রাব','চুলকানি','গর্ভাবস্থা-সম্পর্কিত','অন্য সমস্যা',U],{multiple:true,required:true}),
 q('womenCycle','মাসিকের সঙ্গে সময়গত সম্পর্ক কী?',['মাসিকের আগে','মাসিক চলাকালে','মাসিকের পরে','চক্রের সঙ্গে সম্পর্ক নেই','মাসিক হয় না',NA,U]),
 q('womenFlow','রক্তপাতের ধরন কী?',['কম','স্বাভাবিক','বেশি','মাঝেমধ্যে দাগ','মাসিকের বাইরে','রক্তপাত নেই',U],{ifAnswer:['womenMain',/রক্তপাত|মাসিক/]}),
 q('womenPain','ব্যথা বা অস্বস্তি কোথায়?',['তলপেট','কোমর','এক পাশে','উভয় পাশে','ব্যথা নেই',U],{multiple:true}),
 q('womenRelevant','আগের পরীক্ষা বা চিকিৎসা সম্পর্কে জানাবেন?',['রিপোর্ট আছে','ওষুধ চলছে','আগে অপারেশন হয়েছে','পরীক্ষা হয়নি',U]),
 ],
 [
 q('menMain','পুরুষস্বাস্থ্যের কোন পরিবর্তন বেশি?',['ব্যথা','ফোলা','প্রস্রাবে অসুবিধা','স্রাব','চুলকানি','যৌনস্বাস্থ্য-সংক্রান্ত উদ্বেগ','রিপোর্টে ধরা',U],{multiple:true,required:true}),
 q('menLocation','সমস্যাটি কোথায়?',['তলপেট','কুঁচকি','অণ্ডকোষ','লিঙ্গ','মূত্রনালি','অন্য জায়গায়',U],{multiple:true}),
 q('menUrine','প্রস্রাবের সময় কী হয়?',['স্বাভাবিক','জ্বালা','ধার কম','ঘনঘন','প্রস্রাব শেষে ফোঁটা পড়ে','প্রস্রাব আটকে যায়',U],{multiple:true}),
 q('menPain','কখন সমস্যা বোঝা যায়?',['প্রস্রাবের সময়','হাঁটলে','বসলে','রাতে','সারাক্ষণ','নির্দিষ্ট সময় নেই',U],{multiple:true}),
 q('menReview','পূর্বে পরীক্ষা/চিকিৎসা হয়েছে?',['হ্যাঁ, রিপোর্ট আছে','চিকিৎসা হয়েছে','হয়নি',U]),
 ],
 [
 q('childMain','শিশুর কোন বিষয়টি নিয়ে সবচেয়ে বেশি উদ্বেগ?',['খাওয়ানো/ওজন','ঘুম','কথা/ভাষা','হাঁটা/চলা','মনোযোগ','সামাজিক যোগাযোগ','আচরণ','জ্বর/অসুস্থতা',U],{multiple:true,required:true}),
 q('childAgeFirst','প্রথম কত বয়সে পরিবর্তনটি বোঝা যায়?',['জন্মের পর থেকেই','৬ মাসের মধ্যে','১–২ বছর','৩–৫ বছর','স্কুলে যাওয়ার পর','সঠিক মনে নেই',U]),
 q('childSetting','কোথায় পরিবর্তনটি বেশি দেখা যায়?',['বাড়িতে','স্কুলে','সব জায়গায়','নতুন পরিবেশে','নির্দিষ্ট পরিস্থিতিতে',U],{multiple:true}),
 q('childDevelopment','শিশুর শেখা কোনো দক্ষতা পরে কমে গেছে?',['না','কথা বলার দক্ষতা','চলা/হাঁটা','খাওয়া','সামাজিক যোগাযোগ',U],{multiple:true}),
 q('childHistory','পূর্বে কোন মূল্যায়ন হয়েছে?',['শিশু বিশেষজ্ঞ','শ্রবণ পরীক্ষা','বিকাশমূলক মূল্যায়ন','স্পিচ থেরাপি','পরীক্ষা হয়নি',U],{multiple:true}),
 q('childImpact','শিশুর কোন কাজে প্রভাব পড়ছে?',['খাওয়া','ঘুম','খেলা','স্কুল','যোগাযোগ','দৈনন্দিন কাজ','প্রভাব বোঝা যায় না',U],{multiple:true}),
 ],
 [
 q('mentalMain','মন বা ঘুমের কোন পরিবর্তন সবচেয়ে বেশি?',['দুশ্চিন্তা','ভয়','আতঙ্ক','মন খারাপ','ঘুম কম','ঘুম বেশি','মনোযোগ কম','অস্থিরতা',U],{multiple:true,required:true}),
 q('mentalContext','কোন পরিস্থিতিতে শুরু হয় বা বাড়ে?',['একা থাকলে','মানুষের মধ্যে','নির্দিষ্ট ঘটনা মনে পড়লে','কাজ/পড়াশোনায়','রাতে','নির্দিষ্ট কারণ নেই',U],{multiple:true}),
 q('mentalFrequency','কত ঘনঘন হয়?',frequency),
 q('mentalBody','সঙ্গে শরীরে কী হয়?',['বুক ধড়ফড়','ঘাম','কাঁপুনি','মাথা ঘোরে','পেটে অসুবিধা','কিছু হয় না',U],{multiple:true}),
 q('mentalImpact','দৈনন্দিন জীবনে কী প্রভাব পড়ছে?',impact,{multiple:true}),
 q('mentalCare','আগে কাউন্সেলিং বা কোনো চিকিৎসা নিয়েছেন?',['কাউন্সেলিং','ওষুধ','উভয়ই','চিকিৎসা নেই','বলতে চাই না',U],{multiple:true}),
 ],
 [
 q('feverMain','জ্বর/দুর্বলতা কীভাবে হচ্ছে?',['জ্বর মেপেছি','শীত শীত/কাঁপুনি','ঘাম','সারা শরীর ব্যথা','ক্লান্তি','দুর্বলতা','জ্বর নেই',U],{multiple:true,required:true}),
 q('feverTemp','থার্মোমিটারে তাপমাত্রা কত ছিল?',['৩৮° সেলসিয়াসের কম','৩৮–৩৯°','৩৯°-এর বেশি','মাপা হয়নি',U]),
 q('feverCycle','কখন বেশি হয়?',['সকালে','বিকেলে','রাতে','একই দিনে ওঠানামা','একটানা','অনিয়মিত',U],{multiple:true}),
 q('feverWith','সঙ্গে আর কী থাকে?',['কাশি','গলাব্যথা','পেটের সমস্যা','প্রস্রাবে জ্বালা','র‍্যাশ','মাথাব্যথা','কোনোটিই নয়',U],{multiple:true}),
 q('feverRelief','কোন কিছুতে আরাম হয়?',['বিশ্রামে','পানি/পানীয়তে','চিকিৎসার পরে','জ্বর কমলে','কোনো পরিবর্তন নেই',U],{multiple:true}),
 ],
 [
 q('dentalMain','দাঁত, মাড়ি বা মুখের কোন সমস্যা?',['দাঁতব্যথা','মাড়ি ফোলা','মাড়ি দিয়ে রক্ত','মুখে ঘা','মুখ শুষ্ক','গিলতে কষ্ট','দুর্গন্ধ',U],{multiple:true,required:true}),
 q('dentalSite','মুখের কোন জায়গায়?',['ডান ওপরের দাঁত','বাম ওপরের দাঁত','ডান নিচের দাঁত','বাম নিচের দাঁত','মাড়ি','জিহ্বা','মুখের ভেতর',U],{multiple:true}),
 q('dentalMeals','কিসে বেশি হয়?',['ঠান্ডা পানিতে','গরম পানিতে','মিষ্টিতে','চিবালে','স্পর্শে','নির্দিষ্ট কারণ নেই',U],{multiple:true}),
 q('dentalNature','কেমন অনুভূত হয়?',['ধকধক','জ্বালা','চাপ দিলে ব্যথা','কেটে যাওয়ার মতো','ব্যথা নেই',U],{multiple:true}),
 q('dentalHistory','আগের দাঁতের চিকিৎসা/আঘাত আছে?',['ফিলিং','দাঁত তোলা','রুট ক্যানাল','আঘাত','কোনোটিই নয়',U],{multiple:true}),
 ],
 [
 q('cardioMain','হৃদ্‌যন্ত্র, শ্বাস বা রক্তচাপের কোন তথ্য/লক্ষণ আছে?',['বুকে ব্যথা/চাপ','বুক ধড়ফড়','শ্বাসকষ্ট','পা ফোলা','মাথা ঘোরা','রক্তচাপের রিপোর্ট','চিকিৎসক শনাক্ত করেছেন',U],{multiple:true,required:true}),
 q('cardioActivity','পরিশ্রমের সঙ্গে কী সম্পর্ক?',['হাঁটলে বাড়ে','সিঁড়ি উঠলে বাড়ে','বিশ্রামেও হয়','শুয়ে থাকলে বাড়ে','কোনো সম্পর্ক নেই',U],{multiple:true}),
 q('cardioLocation','বুকে অস্বস্তি কোথায়?',['মাঝখানে','বাম দিকে','ডান দিকে','হাত/চোয়ালে ছড়ায়','বুকে অস্বস্তি নেই',U],{multiple:true,ifAnswer:['cardioMain',/বুকে ব্যথা|চাপ/]}),
 q('cardioEpisode','উপসর্গ সাধারণত কতক্ষণ থাকে?',['সেকেন্ড','কয়েক মিনিট','১৫–৩০ মিনিট','৩০ মিনিটের বেশি','একটানা',U]),
 q('cardioReports','রক্তচাপ, ECG বা Echo-র রিপোর্ট আছে?',report),
 q('cardioTreatment','আগে কোন চিকিৎসা হয়েছে?',['নিয়মিত ওষুধ','স্টেন্ট','বাইপাস','অন্য চিকিৎসা','চিকিৎসা হয়নি',U],{multiple:true}),
 ],
 [
 q('endoMain','শর্করা/হরমোন/ওজনের কোন পরিবর্তন হয়েছে?',['তৃষ্ণা বেশি','প্রস্রাব বেশি','ওজন কমেছে','ওজন বেড়েছে','ঘাম/কাঁপুনি','ঘুমের সমস্যা','শুধু পরীক্ষায় ধরা',U],{multiple:true,required:true}),
 q('endoTest','সর্বশেষ পরীক্ষার ফল জানা আছে?',report),
 q('endoChange','রিপোর্ট বা উপসর্গের ধারা কী?',['বাড়ছে','কমছে','একই আছে','ওঠানামা করে','তুলনা নেই',U]),
 q('endoMedication','নিয়মিত কী চিকিৎসা চলে?',['ট্যাবলেট','ইনসুলিন','অন্যান্য হরমোন ওষুধ','শুধু পর্যবেক্ষণ','চিকিৎসা নেই',U],{multiple:true}),
 q('endoSymptoms','কোন কাজে প্রভাব পড়ছে?',['ঘুম','কাজের শক্তি','ওজন','খাদ্যাভ্যাস','কোনো প্রভাব নেই',U],{multiple:true}),
 ],
 [
 q('allergyMain','অ্যালার্জির সময় কোন লক্ষণগুলো হয়?',['হাঁচি','নাক দিয়ে পানি','চোখ চুলকায়','ত্বকে চাকা/র‍্যাশ','চুলকানি','কাশি','শ্বাসকষ্ট','ফোলা',U],{multiple:true,required:true}),
 q('allergyExposure','কোন জিনিসের সংস্পর্শে হয় বলে মনে হয়?',['ধুলো','খাবার','ওষুধ','পরাগ/ফুল','প্রসাধনী','পোকা','ঠান্ডা','কারণ বুঝি না',U],{multiple:true}),
 q('allergyWhen','সংস্পর্শের কতক্ষণ পর শুরু হয়?',['সঙ্গে সঙ্গে','৩০ মিনিটের মধ্যে','কয়েক ঘণ্টা পরে','পরের দিন','নির্দিষ্ট নয়',U]),
 q('allergyFrequency','কতবার হয়েছে?',frequency),
 q('allergyCare','আগে অ্যালার্জির চিকিৎসা নিয়েছেন?',['অ্যালার্জির ওষুধ','ইনহেলার','ইনজেকশন/হাসপাতাল','চিকিৎসা হয়নি',U],{multiple:true}),
 ],
 [
 q('injuryCause','কী ধরনের ঘটনা বা আঘাত হয়েছে?',['কেটে গেছে','পুড়েছে','পড়ে আঘাত','ধাক্কা/চাপ','ফোলা/গুটি','ক্ষত শুকায় না','ঘটনা মনে নেই',U],{multiple:true,required:true}),
 q('injuryWhen','কখন ঘটেছে?',duration),
 q('injuryArea','শরীরের কোথায় হয়েছে?',location,{multiple:true}),
 q('injuryAppearance','এখন ক্ষত বা আঘাত কেমন?',['শুষ্ক','রক্ত পড়ছে','ভেজা/রস পড়ে','পুঁজ','ফোলা','লাল/গরম','কালচে',U],{multiple:true}),
 q('injuryImpact','চলা/নড়াচড়া বা দৈনন্দিন কাজে কী প্রভাব?',impact,{multiple:true}),
 ],
 [
 q('nutritionMain','খাদ্য বা ওজন নিয়ে কোন পরিবর্তন?',['ওজন কমছে','ওজন বাড়ছে','ক্ষুধা কম','ক্ষুধা বেশি','খাবার বেছে খাই','দুর্বল লাগে','পরীক্ষায় ঘাটতি ধরা',U],{multiple:true,required:true}),
 q('nutritionTrend','পরিবর্তন কতদিন ধরে?',duration),
 q('nutritionMeals','খাওয়ার ধরন কেমন?',['নিয়মিত ৩ বেলা','অল্প অল্প বারবার','খাওয়া বাদ পড়ে','খেতে অনীহা','খাবারের পরে অসুবিধা',U],{multiple:true}),
 q('nutritionCause','কোন ঘটনা/পরিবর্তনের সঙ্গে সম্পর্ক হতে পারে?',triggers,{multiple:true}),
 q('nutritionReport','ওজনের আগের মাপ বা রক্ত পরীক্ষার ফল আছে?',report),
 ],
 ];
 if(packs.length!==22)throw Error(`expected 22 category packs, got ${packs.length}`);
 const labOnly=/^(?:ALT|AST|বিলিরুবিন|লিভার ফাংশন টেস্ট|অনিয়ন্ত্রিত রক্তে শর্করা|অনিয়ন্ত্রিত রক্তে শর্করা|ভিটামিনের ঘাটতি|হেপাটাইটিস বি|হেপাটাইটিস সি)/i;
 function make(condition,key,text,opts,settings={}){
  const options=[...new Set((opts||[]).filter(Boolean).map(String))];
  if(!options.includes(U))options.push(U);
  return {key,field:key,text,options:options.slice(0,11),stage:settings.stage||'particular',multiple:!!settings.multiple,required:!!settings.required,source:'v6.6-curated-module',condition:condition.name,category:condition.category};
 }
 function positive(v){const s=String(v||'').trim();return !!s&&!/^(?:না(?:,|$)|নেই|কোনো |কোনোটিই|এসব|সমস্যা নেই|স্বাভাবিক|জানি না|নিশ্চিত নই|প্রযোজ্য নয়|উত্তর দিতে চাই না)/.test(s);}
 const fullBank=new Map();
 for(const c of catalog){
  const prefix=`v66_${c.id.replace(':','_')}`;
  const group=packs[c.categoryIndex];
  const lab=labOnly.test(c.name);
  const original=prev.conditionQuestions(c).filter(x=>x.key.includes('_original_'));
  const unique=[
   make(c,`${prefix}_onset`,lab?`${c.name} বিষয়ে প্রথম কোন পরীক্ষায় বা কবে তথ্য পেয়েছিলেন?`:`${c.name} সমস্যাটি প্রথম কখন এবং কীভাবে শুরু হয়েছিল?`,lab?['সাম্প্রতিক পরীক্ষায়','পুরোনো রিপোর্টে','চিকিৎসকের পরামর্শে','সময়ের তথ্য মনে নেই',U]:onset,{required:true}),
   make(c,`${prefix}_duration`,lab?`এই ${c.name} রিপোর্ট বা সমস্যাটি কতদিন ধরে জানা আছে?`:`আপনার ${c.name} সমস্যাটি কতদিন ধরে হচ্ছে?`,duration,{required:true}),
   make(c,`${prefix}_frequency`,`${c.name} সম্পর্কিত সমস্যাটি সাধারণত কত ঘনঘন হয়?`,lab?['শুধু পরীক্ষায় জানা','বারবার পরীক্ষায় ধরা','প্রথমবার','মাঝে মাঝে উপসর্গ হয়',U]:frequency),
   make(c,`${prefix}_impact`,`${c.name} সমস্যার কারণে আপনার স্বাভাবিক জীবনযাপনে কী প্রভাব পড়ছে?`,impact,{multiple:true}),
   make(c,`${prefix}_reportedCause`,`${c.name} সমস্যাটি প্রথম হওয়ার আগে কোনো ঘটনা, অসুখ, নতুন ওষুধ বা পরিবর্তন হয়েছিল বলে মনে হয়?`,lab?['আগে অন্য অসুখ হয়েছিল','নতুন ওষুধ/সাপ্লিমেন্ট','পরীক্ষায় নিজে ধরা পড়েছে','নির্দিষ্ট কারণ জানি না',U]:triggers,{multiple:true}),
  ];
  if(!lab)unique.push(
   make(c,`${prefix}_worse`,`${c.name} সমস্যায় কোন অবস্থায় বেশি অসুবিধা হয়?`,aggravation,{multiple:true}),
   make(c,`${prefix}_better`,`${c.name} সমস্যায় কী করলে উপকার বা আরাম বোধ করেন?`,amelioration,{multiple:true})
  );
  const context=group.map(entry=>{
   const field=`${prefix}_${entry.id}`;
   return {...make(c,field,entry.text,entry.opts,entry),_trigger:entry.ifAnswer?`${prefix}_${entry.ifAnswer[0]}`:null,_triggerRx:entry.ifAnswer?.[1]||null};
  });
  const rest=prev.questionBank(c.name,{conditionId:c.id}).filter(x=>{
   if(x.key.startsWith('v62_'))return false;
   if(['place','feeling','onset','duration','intensity','worsePopular','betterPopular','associated'].includes(x.key))return false;
   // Other context fields (e.g. head/rectum) are retained because they add valuable condition-specific information.
   return true;
  });
  fullBank.set(c.id,{condition:c,base:[...original,...unique,...context,...rest],context});
 }
 function filtered(chief,context={}){
  const entry=prev.matchCondition(chief,context);
  if(!entry)return prev.questionBank(chief,context);
  const selected=fullBank.get(entry.id);
  const facts=context.facts||{};
  // Ensure conditional questions are not shown unless a positively selected, relevant answer exists.
  return selected.base.filter(item=>!item._trigger || (positive(facts[item._trigger])&&item._triggerRx.test(String(facts[item._trigger]))))
   .filter(item=>!item.when||item.when(facts))
   .map(({_trigger,_triggerRx,when,...x})=>{
      const options=[...new Set((Array.isArray(x.options)?x.options:[]).map(String).filter(Boolean))];
      if(!options.includes(U))options.push(U);
      return {...x,options};
   });
 }
 function answerKnown(value){const s=String(value??'').trim();return !!s&&!/^(?:জানি না|নিশ্চিত নই|উত্তর দিতে পারছি না|প্রযোজ্য নয়)(?:$|\s*[,|])/.test(s);}
 function nextOffline(chief,asked=[],facts={},context={}){
  return filtered(chief,{...context,facts}).find(item=>!asked.includes(item.key)&&!answerKnown(facts[item.field]))||null;
 }
 function pendingRequired(chief,asked=[],facts={},context={}){
  return filtered(chief,{...context,facts}).filter(item=>item.required&&!answerKnown(facts[item.field]));
 }
 function reviewSnapshot(c){
  const prior=prev.reviewSnapshot(c);
  return {...prior,pending:pendingRequired(c?.chief||'',c?.asked||[],c?.facts||{},{conditionId:c?.conditionId||'',modules:c?.modules||[]})};
 }
 const api={...prev,questionBank:filtered,nextOffline,pendingRequired,reviewSnapshot,
  v66ConditionBank:(id)=>fullBank.get(id)?.base.filter(x=>!x._trigger)||[],
  v66AuditBank:(id)=>fullBank.get(id)?.base||[],
  v66Coverage:{conditions:catalog.length,categories:packs.length,version:'6.6',validated:false}};
 window.RogilipiV6=Object.freeze(api);
 window.RogilipiV66=window.RogilipiV6;
})();
