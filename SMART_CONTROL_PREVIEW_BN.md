# রোগীলিপি V6 — Smart Control Preview 1

Base: RogiLipi_V6_Royal_Clean_ChatGPT_Fix.zip. এটি আলাদা পরীক্ষামূলক সোর্স; main branch, live Netlify এবং Supabase-এ কোনো পরিবর্তন করা হয়নি। বাস্তব রোগীর তথ্য দিয়ে ব্যবহার বা সরাসরি main-এ merge করবেন না।

## এই সংস্করণে কোড পরিবর্তন
- আগের রোগী অনুসন্ধান খুলতে প্রেসক্রিপশন পেজে প্রবেশ বাটন; আগের Search, Inbox, ফিল্টার এবং রেকর্ড অক্ষত। নির্বাচিত রোগীর কার্ডে Edit, Delete, More। পূর্ণাঙ্গ কেসের ভেতর ও ইনবক্স থেকে পুনরাবৃত্ত প্রধান Edit/Delete অপশন কমানো।
- সরাসরি মূল prefilled Case Taking form-এর existing editPatient handoff ব্যবহার। বের হওয়ার আগে draft সংরক্ষণ ব্যর্থ হলে যাওয়া বন্ধ; edit handoff হলে case collapse খুলে একই Rx-তে ফেরা। পূর্ণ React/বাস্তব navigation পরীক্ষা হয়নি।
- একটিমাত্র View; ঠিক ২টি নির্বাচন: সম্পূর্ণ বর্তমান Case Taking সহ Prescription, শুধু Prescription। দুইটিতেই সকল non-voided dated treatment entry, আগের ওষুধ (বন্ধ/সম্পন্নসহ), এবং তারিখভিত্তিক পরামর্শ। খসড়া আলাদা চিহ্নিত; View করা যায়, export-এর আগে চূড়ান্ত করতে হবে। Copy/PDF/Print/Share একই snapshot model ব্যবহার করে; Share support না থাকলে PDF download fallback। PDF তৈরির synthetic browser পরীক্ষা সফল; native Share, clipboard এবং physical print পূর্ণ পরীক্ষা হয়নি।
- পূর্ববর্তী V6 নামের catalog-এর extracted headings/concordance থেকে 873টি case-insensitive নামের label; নামের বিকল্প spelling/short form দিয়ে খোঁজা। এটি যাচাইকৃত 873টি পৃথক ওষুধের দাবি নয়; unreviewed Latin index candidates ও বইয়ের মূল টেক্সট বাদ। free text, recents, saved rule অপরিবর্তিত।
- long instruction একটি textarea; ওষুধের একত্রিত rule এবং advice save/dropdown বজায়; save bar আর sticky নয় যাতে লেখা ঢেকে না যায়। Royal Premium ডিজাইন ও সংশোধিত ChatGPT logo বজায়।
- Delete এই সংস্করণে স্থানীয় পূর্ণাঙ্গ case-master ও ভিজিট Trash-এ পাঠানোর জন্য, বিদ্যমান Restore ব্যবস্থা; প্রেসক্রিপশন অক্ষত থাকে। এটি permanent delete নয়। সম্পূর্ণ রোগী / নির্দিষ্ট visit-এর সব linked storage, reports, drafts, backup ও server স্থায়ীভাবে অপসারণ, re-authentication, RLS এবং sync tombstone যাচাই না হওয়া পর্যন্ত স্থায়ী অপসারণ চালু করা হয়নি। আগের local prescription summary/backup থাকতে পারে।

## যাচাই
- Node regression tests: 103/103 pass (পুরোনো menu/cache সম্পর্কিত পরীক্ষার expectation ইচ্ছাকৃত নতুন বিন্যাস অনুযায়ী বদলানো হয়েছে)।
- actual shipped HTML/CSS/controller-এর non-React Chromium fallback: 320, 390, 430 px তিনটিতে synthetic case, old Search, dated history, 2 View, একই patient-এ ফেরা, alias search, Delete dialog cancel। 390px-এ PDF download সফল।
- TypeScript controller transpilation and JavaScript syntax check সফল।
- পূর্ণ React/Vite production build হয়নি: node dependencies absent, offline npm cache unavailable। লাইভ login, server sync, online/offline storage encryption, permanent delete, native Android share ও পুরোনো রোগীর বাস্তব migration যাচাই হয়নি।
- question bank, disease catalog, master AI instruction, PWA app identity/icons, existing case controller, server code এবং database SQL byte-for-byte অপরিবর্তিত।

## Deploy gate
আলাদা update-v6 branch/Netlify preview-তে dependencies install করে `npm run verify` এবং synthetic data দিয়ে login, edit return, exports ও offline sync যাচাই করতে হবে। Permanent Delete এবং full patient delete সম্পূর্ণ না হওয়া পর্যন্ত live release নয়।
