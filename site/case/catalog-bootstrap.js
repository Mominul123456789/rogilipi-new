    'use strict';
    const categoryImages = [
      'head','eyes','ent','lungs','digestive','liver','bowel','skin','bones','pain','kidneys',
      'women','men','children','mental','fever','dental','heart','diabetes','allergy','injury','nutrition'
    ];
    const sections = [
      {name:'মাথা ও স্নায়ু',icon:'🧠',list:['মাথাব্যথা','মাইগ্রেন','মাথা ঘোরা','হাত-পা ঝিনঝিন','হাত-পা কাঁপা','স্মৃতিশক্তির সমস্যা','খিঁচুনি']},
      {name:'চোখের সমস্যা',icon:'👁️',list:['চোখ লাল','চোখ চুলকানো','চোখ দিয়ে পানি পড়া','চোখে ব্যথা','চোখের শুষ্কতা','ঝাপসা দেখা']},
      {name:'কান, নাক ও গলা',icon:'👂',list:['কানব্যথা','কান দিয়ে রস পড়া','কানে শব্দ হওয়া','নাক বন্ধ','সর্দি','সাইনাসের সমস্যা','গলাব্যথা','টনসিলের সমস্যা']},
      {name:'কাশি ও শ্বাসপ্রশ্বাস',icon:'🫁',list:['শুকনো কাশি','কফযুক্ত কাশি','শ্বাসকষ্ট','হাঁপানি','বুকে চাপ অনুভব','শ্বাসে শোঁশোঁ শব্দ']},
      {name:'পেট ও হজম',icon:'🍃',list:['পেটব্যথা','অম্বল','গ্যাস ও পেট ফাঁপা','বদহজম','বমি ও বমিভাব','ক্ষুধামান্দ্য','খাওয়ার পরে অস্বস্তি']},
      {name:'লিভারের রোগ ও সমস্যা',icon:'🩻',list:['ফ্যাটি লিভার','জন্ডিস','হেপাটাইটিস','হেপাটাইটিস বি','হেপাটাইটিস সি','লিভার সিরোসিস','লিভার ফেইলিউর','ALT (SGPT) বেড়ে যাওয়া','AST (SGOT) বেড়ে যাওয়া','বিলিরুবিন বেড়ে যাওয়া','লিভার বড় হওয়া','লিভারে প্রদাহ','পেটের ডান ওপরের দিকে ব্যথা','পেটে পানি জমা','লিভার ফাংশন টেস্ট (LFT) অস্বাভাবিক']},
      {name:'মল ও পায়ুপথ',icon:'🩺',list:['কোষ্ঠকাঠিন্য','পাতলা পায়খানা','অর্শ (পাইলস)','মলদ্বারে ব্যথা','মলদ্বারে চুলকানি','মলে রক্ত']},
      {name:'চর্ম ও চুল',icon:'🌿',list:['চুলকানি','একজিমা','ব্রণ','ত্বকে র‍্যাশ','ফুসকুড়ি','ত্বক শুষ্ক হওয়া','চুল পড়া','খুশকি']},
      {name:'হাড় ও জয়েন্ট',icon:'🦴',list:['কোমরব্যথা','হাঁটুব্যথা','ঘাড়ব্যথা','কাঁধে ব্যথা','জয়েন্টে ব্যথা','পেশিতে ব্যথা','পায়ের গোড়ালিতে ব্যথা']},
      {name:'ব্যথা ও যন্ত্রণা',icon:'💢',list:['মাথাব্যথা','মাইগ্রেনের ব্যথা','ঘাড়ে ব্যথা','কাঁধে ব্যথা','পিঠে ব্যথা','কোমরে ব্যথা','হাঁটুতে ব্যথা','হাত-পায়ে ব্যথা','পেশির ব্যথা','জয়েন্টের ব্যথা','স্নায়ুর ব্যথা','সায়াটিকার ব্যথা','গোড়ালিতে ব্যথা','বুকব্যথা','পেটব্যথা','মাসিকের ব্যথা','দাঁতব্যথা','কানে ব্যথা']},
      {name:'প্রস্রাব ও কিডনি',icon:'💧',list:['প্রস্রাবে জ্বালা','ঘনঘন প্রস্রাব','প্রস্রাবে ব্যথা','প্রস্রাব আটকে যাওয়া','প্রস্রাবে রক্ত','কিডনির পাথর','কোমরের পাশে ব্যথা','কিডনি ফেইলিউর (Kidney failure)','দীর্ঘমেয়াদি কিডনি রোগ (CKD)','ক্রিয়েটিনিন বেড়ে যাওয়া']},
      {name:'নারীস্বাস্থ্য',icon:'🌸',list:['অনিয়মিত মাসিক','মাসিকের ব্যথা','অতিরিক্ত মাসিক রক্তপাত','সাদা স্রাব','তলপেটে ব্যথা','স্তনে ব্যথা','মেনোপজের উপসর্গ']},
      {name:'পুরুষস্বাস্থ্য',icon:'👤',list:['অণ্ডকোষে ব্যথা','প্রস্রাবের সমস্যা','প্রস্টেটের সমস্যা','কুঁচকিতে ব্যথা','যৌনস্বাস্থ্য সংক্রান্ত উদ্বেগ','অস্বাভাবিক স্রাব']},
      {name:'শিশুস্বাস্থ্য ও বিকাশ',icon:'🧸',list:['শিশুর সর্দি','শিশুর কাশি','শিশুর পেটব্যথা','শিশুর খাওয়ার সমস্যা','শিশুর ত্বকে র‍্যাশ','শিশুর ঘুমের সমস্যা','অটিজম স্পেকট্রাম (ASD)','মনোযোগ ও অতিচঞ্চলতা (ADHD)','কথা বলতে দেরি','ভাষা বিকাশে বিলম্ব','হাঁটা শিখতে দেরি','সামগ্রিক বিকাশে বিলম্ব','শেখার অসুবিধা','সামাজিক যোগাযোগে অসুবিধা','আচরণগত সমস্যা','শব্দ বা স্পর্শে অতিসংবেদনশীলতা','শিশুর কোষ্ঠকাঠিন্য','বিছানা ভেজানো','ওজন না বাড়া','বারবার জ্বর','শিশুর অ্যালার্জি','শিশুর খিঁচুনি','খাবার বেছে খাওয়া','অতিরিক্ত কান্না বা অস্থিরতা']},
      {name:'মানসিক ও ঘুম',icon:'🌙',list:['উদ্বেগ','প্যানিক অ্যাটাক','অনিদ্রা','অতিরিক্ত ঘুম','অস্থিরতা','মন খারাপ','ভয় ও আতঙ্ক']},
      {name:'জ্বর ও দুর্বলতা',icon:'🌡️',list:['জ্বর','বারবার জ্বর','শরীর ব্যথা','দুর্বলতা','অতিরিক্ত ক্লান্তি','শীত শীত অনুভূতি']},
      {name:'মুখ ও দাঁত',icon:'🦷',list:['দাঁতব্যথা','মাড়ি ফোলা','মুখে ঘা','মুখের দুর্গন্ধ','মুখ শুকিয়ে যাওয়া','জিহ্বায় ব্যথা']},
      {name:'হৃদ্‌যন্ত্র ও রক্তচাপ',icon:'❤️',list:['বুক ধড়ফড়','বুকব্যথা','উচ্চ রক্তচাপ','নিম্ন রক্তচাপ','হাঁটলে শ্বাসকষ্ট','পায়ে পানি জমা','হৃদরোগ (Heart Disease)','হার্ট ফেইলিউর (Heart Failure)','করোনারি আর্টারি ডিজিজ (CAD)','এনজাইনা (Angina)','অনিয়মিত হৃদস্পন্দন (Arrhythmia)','হার্ট অ্যাটাকের পূর্ব-ইতিহাস']},
      {name:'ডায়াবেটিস ও হরমোন',icon:'🧬',list:['ডায়াবেটিস','থাইরয়েডের সমস্যা','অতিরিক্ত তৃষ্ণা','হরমোনজনিত সমস্যা','অতিরিক্ত ঘাম','অনিয়ন্ত্রিত রক্তে শর্করা']},
      {name:'অ্যালার্জি ও রোগপ্রতিরোধ',icon:'🌼',list:['ধুলাবালিতে অ্যালার্জি','খাবারে অ্যালার্জি','চামড়ায় অ্যালার্জি','আর্টিকারিয়া','বারবার হাঁচি','অ্যালার্জিজনিত নাক বন্ধ']},
      {name:'আঘাত, ক্ষত ও ফোলা',icon:'🩹',list:['কেটে যাওয়া','পোড়া','আঘাতের পর ব্যথা','হাত-পা ফুলে যাওয়া','অস্বাভাবিক গাঁট','ক্ষত শুকাতে দেরি হওয়া']},
      {name:'ওজন ও পুষ্টি',icon:'🥗',list:['অতিরিক্ত ওজন','ওজন কমে যাওয়া','খাবারে অরুচি','অপুষ্টির লক্ষণ','ওজন বাড়াতে সমস্যা','ভিটামিনের ঘাটতি']}
    ];
    const relatedQuestions = [
      'ব্যথা বা অস্বস্তি কি এক পাশে বেশি?','চোখে আলো সহ্য করতে সমস্যা হয়?','গিলতে বা শুনতে সমস্যা হয়?','কাশি কি শুকনো, নাকি কফসহ?','খাবারের আগে না পরে বেশি হয়?','সর্বশেষ ALT/AST, বিলিরুবিন, LFT ও আল্ট্রাসনোগ্রাফি রিপোর্টের তথ্য লিখুন।','মলের রং বা ধরন বদলেছে?','ত্বক কি শুকনো, ভেজা নাকি রস পড়ে?','নড়াচড়ায় ব্যথা কি বাড়ে?','ব্যথার তীব্রতা ০–১০ কত? ব্যথা কি অন্য স্থানে ছড়ায়?','প্রস্রাবের রং বা পরিমাণ বদলেছে?','মাসিক বা স্রাবের ধরন কী?','সমস্যা কখন বেশি হয়?','শিশুর আচরণ বা খাওয়ায় পরিবর্তন আছে?','কোন পরিস্থিতিতে সমস্যা শুরু হয়?','জ্বর মাপা হয়েছে কি?','খাওয়া বা চিবানোর সময় বেশি ব্যথা হয়?','বিশ্রামে না পরিশ্রমে বেশি হয়?','সাম্প্রতিক পরীক্ষা বা শর্করার মান জানা আছে?','কোন জিনিসে অ্যালার্জি বাড়ে?','আঘাত বা ক্ষতের স্থান কী?','খাদ্যাভ্যাসে সাম্প্রতিক পরিবর্তন হয়েছে কি?'
    ];
    const $ = id => document.getElementById(id);
    const catalog = $('catalog');
    const total = sections.reduce((n,s)=>n+s.list.length,0);
    const expandedCards = new Set();
    $('totalCount').textContent = String(total);
    function make(tag, cls, txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
    function draw(){
      const q=$('search').value.trim().toLocaleLowerCase('bn');
      catalog.replaceChildren();$('jump').replaceChildren();let visibleCategories=0,visibleSymptoms=0;
      sections.forEach((s,index)=>{
        const categoryMatch=s.name.toLocaleLowerCase('bn').includes(q);
        const list=!q||categoryMatch?s.list:s.list.filter(v=>v.toLocaleLowerCase('bn').includes(q));
        if(!list.length)return;
        visibleCategories++;visibleSymptoms+=list.length;
        const jump=make('button','',s.name);jump.type='button';jump.addEventListener('click',()=>document.getElementById('cat-'+index).scrollIntoView({behavior:'smooth',block:'start'}));$('jump').append(jump);
        const card=make('article','category');card.id='cat-'+index;
        const top=make('div','cat-top'),icon=make('img','cat-icon'),imageButton=make('button','cat-image-button'),name=make('div','cat-name'),bold=make('b','',s.name),small=make('small','','বিভাগ '+String(index+1).padStart(2,'0'));
        icon.src='./category-images/'+categoryImages[index]+'.webp';
        icon.alt=s.name+' বিভাগের 3D ছবি';
        icon.width=560;icon.height=560;icon.loading=index<2?'eager':'lazy';icon.decoding='async';
        imageButton.type='button';
        imageButton.setAttribute('aria-label',s.name+' — '+(expandedCards.has(index)?'রোগের তালিকা ছোট করুন':'সব রোগের নাম দেখুন'));
        imageButton.setAttribute('aria-expanded',String(expandedCards.has(index)));
        imageButton.addEventListener('click',()=>{expandedCards.has(index)?expandedCards.delete(index):expandedCards.add(index);draw();document.getElementById('cat-'+index)?.scrollIntoView({block:'nearest'});});
        imageButton.append(icon);name.append(bold,small);top.append(imageButton,name,make('span','count',list.length+'টি সমস্যা'));
        const body=make('div','symptoms');
        const shown=q||expandedCards.has(index)?list:list.slice(0,5);
        shown.forEach(item=>{const row=make('div','symptom'),pick=make('button','symptom-name symptom-pick',item);pick.type='button';pick.setAttribute('aria-label',item+' — সরাসরি কেস টেকিং');pick.addEventListener('click',()=>openCase(index,item));row.append(make('i','','◆'),pick);body.append(row);});
        if(!q&&list.length>5){const more=make('button','more-btn',expandedCards.has(index)?'কম দেখুন ⌃':'আরও '+(list.length-5)+'টি দেখুন ⌄');more.type='button';more.setAttribute('aria-expanded',String(expandedCards.has(index)));more.addEventListener('click',()=>{expandedCards.has(index)?expandedCards.delete(index):expandedCards.add(index);draw();document.getElementById('cat-'+index)?.scrollIntoView({block:'nearest'});});body.append(more);}
        const foot=make('div','cat-bottom');const caseButton=make('button','case-btn','✎ কেস টেকিং');caseButton.type='button';caseButton.setAttribute('aria-label',s.name+' — কেস টেকিং শুরু করুন');caseButton.addEventListener('click',()=>openCase(index));foot.append(caseButton);
        card.append(top,body,foot);catalog.append(card);
      });
      $('empty').style.display=visibleCategories?'none':'block';$('jump').style.display=visibleCategories?'flex':'none';
      $('resultCount').textContent=q?visibleCategories+'টি বিভাগে '+visibleSymptoms+'টি ফল পাওয়া গেছে':'সব '+sections.length+'টি বিভাগে '+total+'টি সমস্যা দেখানো হচ্ছে';
    }
    $('search').addEventListener('input',draw);$('resetSearch').addEventListener('click',()=>{$('search').value='';draw();$('search').focus();});
    let chosenIndex=-1;let returnFocus=null;
    function updateSpecificQuestion(){
      const symptom=$('chief').value;
      $('formHeading').textContent='কেস টেকিং'+(symptom?' — '+symptom:'');
      const developmental=chosenIndex===13&&/অটিজম|ADHD|বিকাশ|কথা বলতে|হাঁটা শিখতে|শেখার|সামাজিক যোগাযোগ|আচরণ|অতিসংবেদনশীলতা/.test(symptom);
      $('formNotice').textContent=developmental?'এটি কোনো রোগ নির্ণয়ের পরীক্ষা নয়। শিশুর বিকাশ বা আচরণসংক্রান্ত উদ্বেগে শিশু বিশেষজ্ঞ/ডেভেলপমেন্টাল বিশেষজ্ঞের মূল্যায়ন গুরুত্বপূর্ণ। সব প্রশ্ন ঐচ্ছিক; ডেমোতে তথ্য কোথাও জমা হয় না।':'সব প্রশ্ন ঐচ্ছিক। প্রাসঙ্গিক প্রশ্নগুলো বেছে দেওয়া হয়েছে। ডেমোতে তথ্য কোথাও জমা হয় না—প্রয়োজনে নিচে সারাংশ কপি করতে পারবেন।';
      $('childAgeField').hidden=chosenIndex!==13;if(chosenIndex!==13)$('childAge').value='';
      $('aggravationLabel').textContent=developmental?'কোন পরিস্থিতিতে অসুবিধা বেশি দেখা যায়?':'কীসে বাড়ে?';
      $('reliefLabel').textContent=developmental?'কী করলে শিশু স্বস্তি পায়?':'কীসে কমে?';
      $('concomitantsLabel').textContent=developmental?'সঙ্গে ঘুম, খাওয়া বা অন্য কোনো অসুবিধা আছে?':'Concomitants (সহযোগী উপসর্গ)';
      $('causationLabel').textContent=developmental?'জন্ম, পরিবার বা বিকাশের উল্লেখযোগ্য পূর্ব ইতিহাস':'কী কারণে শুরু হতে পারে? (Causation)';
      $('causation').placeholder=developmental?'যেমন: জন্মের ইতিহাস, পরিবারে অনুরূপ সমস্যা, আগের চিকিৎসা (ঐচ্ছিক)':'যেমন: আঘাত, মানসিক চাপ, খাবার, আবহাওয়া';
      const area=$('specificFields');area.replaceChildren();
      const sensory=/ব্যথা|জ্বালা|চুলকানি|ঝিনঝিন|অসাড়|শুষ্ক|ফুসকুড়ি|র‍্যাশ|ঘা|ফোলা|কাঁপা|আঘাত|পোড়া|অস্বস্তি|গাঁট|রস পড়া/.test(symptom);
      ['location','sensation'].forEach(id=>{const visible=!symptom||sensory;$(id+'Field').hidden=!visible;if(!visible)$(id).value='';});
      if(!symptom){area.append(make('div','question-set-title','উপরের তালিকা থেকে সমস্যা বেছে নিলে তার নির্দিষ্ট প্রশ্নগুলো এখানে দেখাবে।'));return;}
      const idx=sections[chosenIndex].list.indexOf(symptom),questions=window.conditionQuestionSets?.[chosenIndex]?.[idx]||[];
      const title=make('div','question-set-title','✦ '+symptom+' — বিশেষ প্রশ্ন ('+questions.length+'টি)');title.append(make('small','','সব প্রশ্ন ঐচ্ছিক। একই সময়কাল, অবস্থান ও Modalities আবার জানতে চাওয়া হবে না।'));area.append(title);
      questions.forEach((question,i)=>{const field=make('div','field specific-question'),label=make('label','',question),input=make('textarea','');input.id='specific'+i;input.name='specific_'+i;input.dataset.question=question;input.rows=2;input.placeholder='আপনার উত্তর লিখুন (ঐচ্ছিক)';label.htmlFor=input.id;field.append(label,input);area.append(field);});
    }
    function openCase(index,preselected=''){
      chosenIndex=index;returnFocus=document.activeElement;$('caseForm').reset();$('summary').style.display='none';$('formCategory').textContent=sections[index].name;
      const chief=$('chief');chief.replaceChildren();const placeholder=make('option','','— সমস্যা নির্বাচন করুন (ঐচ্ছিক) —');placeholder.value='';chief.append(placeholder);
      sections[index].list.forEach(item=>{const option=make('option','',item);option.value=item;chief.append(option);});chief.value=sections[index].list.includes(preselected)?preselected:'';updateSpecificQuestion();
      $('overlay').classList.add('open');document.body.style.overflow='hidden';chief.focus();
    }
    $('chief').addEventListener('change',updateSpecificQuestion);
    function closeCase(){$('overlay').classList.remove('open');document.body.style.overflow='';if(returnFocus&&returnFocus.isConnected)returnFocus.focus();}
    $('closeModal').addEventListener('click',closeCase);$('overlay').addEventListener('click',e=>{if(e.target===$('overlay'))closeCase();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('overlay').classList.contains('open'))closeCase();});
    $('clearForm').addEventListener('click',()=>{$('caseForm').reset();updateSpecificQuestion();$('summary').style.display='none';});
    $('caseForm').addEventListener('submit',e=>{e.preventDefault();const data=new FormData(e.currentTarget);const labels={chief:'প্রধান সমস্যা',duration:'সময়কাল',childAge:'শিশুর বয়স',location:'অবস্থান',sensation:'অনুভূতি',aggravation:$('aggravationLabel').textContent,relief:$('reliefLabel').textContent,time:'সময়',concomitants:$('concomitantsLabel').textContent,causation:$('causationLabel').textContent,notes:'অতিরিক্ত তথ্য'};document.querySelectorAll('#specificFields textarea').forEach(el=>labels[el.name]=el.dataset.question);const lines=['রোগীলিপি — কেস টেকিং সারাংশ','বিভাগ: '+sections[chosenIndex].name,''];for(const [key,value] of data.entries()){const v=String(value).trim();if(v)lines.push((labels[key]||key)+': '+v);}if(lines.length===3)lines.push('কোনো তথ্য দেওয়া হয়নি।');$('summaryText').textContent=lines.join('\n');$('summary').style.display='block';$('summary').scrollIntoView({behavior:'smooth',block:'nearest'});});
    $('copySummary').addEventListener('click',async()=>{const b=$('copySummary');try{await navigator.clipboard.writeText($('summaryText').textContent);b.textContent='✓ কপি হয়েছে';setTimeout(()=>b.textContent='সারাংশ কপি করুন',2000);}catch(e){const sel=window.getSelection(),range=document.createRange();range.selectNodeContents($('summaryText'));sel.removeAllRanges();sel.addRange(range);b.textContent='টেক্সট নির্বাচন হয়েছে — কপি করুন';}});
    draw();
