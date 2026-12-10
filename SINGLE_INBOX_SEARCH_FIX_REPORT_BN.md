# রোগীলিপি — Single Internal Inbox & Brand Update

**Source candidate:** Master V6 · `update-v6` branch handoff
**তারিখ:** ৯ ডিসেম্বর ২০২৬
**পরিধি:** Home dashboard cleanup, Prescription Internal Inbox, patient search/count continuity, practice branding

## ১. চূড়ান্ত UI সিদ্ধান্ত

- চিকিৎসকের একমাত্র `Internal Inbox` এখন `/prescription/#inbox`-এ, Prescription Workspace-এর ঠিক ওপরে একটি collapsible panel হিসেবে।
- Home-এর `কেস ইনবক্স` card এবং নিচের `Internal Inbox` link সরানো হয়েছে। Home-এ Case Taking, Prescription, Offline Chamber এবং Question Bank রয়েছে।
- Prescription page-এর একটিমাত্র Inbox panel-এ Pending Count, patient search, পাঁচটি করে pagination এবং Case list আছে।
- পুরোনো `/admin/` route আলাদা Inbox UI দেখায় না; authenticated compatibility redirect হিসেবে `/prescription/#inbox`-এ পাঠায়।
- Inbox থেকে Case খুললে existing case handoff ব্যবহার করে একই রোগীর Prescription Workspace খোলে; নতুন patient তৈরি করার কথা নয়।

## ২. Inbox ও duplicate-count আচরণ

- স্থানীয় Doctor/Chamber Case এবং Public/Online Case একই Inbox তালিকায় দেখানো হয়।
- Online Case স্থানীয় Master-এ import হয়ে থাকলে `ONLINE-<request-id>` দিয়ে Cloud row-এর সঙ্গে মিলিয়ে একবারই দেখানো হয়।
- Completed/Finalized Case Pending Count ও Pending তালিকা থেকে বাদ থাকে।
- তালিকা প্রতি পৃষ্ঠায় ৫টি; বড় Cloud তালিকা ৫০টি করে bounded batch-এ আনা হয়।
- Supabase `Content-Range` থেকে exact remote total নেওয়ার চেষ্টা করা হয়; local imported online row-এর duplicate বাদ দিয়ে Pending Count তৈরি হয়।

## ৩. Search

- Internal Inbox-এর Search form-এ button ও Enter—দুটিই কাজ করে।
- স্থানীয় রেকর্ডে রোগীর নাম, মোবাইল, ঠিকানা, বয়স, Patient ID/Smart ID, রোগের নাম, অভিযোগ এবং সংরক্ষিত Case answer-এ খোঁজা হয়।
- Cloud search-এ patient identity, complaint, selected disease labels এবং structured case answers-এর JSON fields অন্তর্ভুক্ত করা হয়েছে।
- Prescription page-এর Patient History search আলাদা থাকে; এটি সব রোগীর রেকর্ড খোঁজে, Pending Inbox নয়।

## ৪. ব্র্যান্ডিং

- প্রতিষ্ঠানের নাম: `ডা. মমিন’স হোমিওপ্যাথি` / `Dr. Momin’s Homeopathy`।
- সফটওয়্যার পরিচয়: `রোগীলিপি · RogiLipi`।
- Home, Welcome, Login, Case Taking ও Prescription-এর clinic identity এবং Prescription PDF/Print header-এ প্রতিষ্ঠানের নাম ব্যবহার করা হয়েছে। Global navigation ও footer-এ RogiLipi platform identity রাখা হয়েছে।
- Home/Login থেকে `MASTER V6 · PREMIUM PRO` version label সরানো হয়েছে।

## ৫. Database / নিরাপত্তা

- নতুন SQL migration প্রয়োজন নেই; বিদ্যমান `rl_cases.completed_at`, owner authentication এবং `cases-page` endpoint ব্যবহার করা হয়েছে।
- Prescription page এবং পুরোনো `/admin/` path Netlify Edge gate-এর owner authentication-এর পিছনেই থাকে। Inbox script-ও private route-এ serve হয়; `/api/cases-page` নিজস্ব owner check বজায় রাখে।
- পুরোনো Case, Prescription, Trash, Supabase record বা local storage delete করা হয়নি।
- PWA manifest ID, public QR route, Supabase schema ও doctor profile fields পরিবর্তন করা হয়নি।

## ৬. যাচাইয়ের ফল

- `npm test`: **125 passed, 0 failed**.
- Updated source/static-page consistency, one Inbox mount, Home duplicate removal, legacy redirect, search/import mapping এবং security route tests অন্তর্ভুক্ত।
- Full `npm run build` এই working environment-এ সম্পন্ন হয়নি: source ZIP-এ `node_modules` ও `package-lock.json` নেই, তাই React/React DOM modules resolve হয়নি। বর্তমান GitHub repository-র বিদ্যমান `package-lock.json` অক্ষত রেখে `npm ci` ও `npm run verify` চালাতে হবে।
- Live Supabase, live Netlify Preview, mobile browser end-to-end এবং real submission-to-prescription test এখনো করা হয়নি।

## ৭. Deploy Preview-তে করণীয়

1. এই source update private Git repository-র নির্ধারিত branch-এ merge/overwrite করুন; নতুন Netlify site বা Supabase project তৈরি করবেন না।
2. Codespaces-এ `npm ci` এবং `npm run verify` চালান। Build বা test ব্যর্থ হলে deploy করবেন না।
3. একই Netlify site-এর Deploy Preview খুলুন। Synthetic/test Case দিয়ে public submit → Prescription Internal Inbox → search → open same patient → finalize/count পরীক্ষা করুন।
4. Home-এ Inbox card/button আর নেই এবং Prescription page-এ একটিমাত্র Inbox panel আছে কি না দেখুন। পুরোনো `/admin/` URL Prescription Inbox-এ পাঠায় কি না পরীক্ষা করুন।
5. সব Preview পরীক্ষা সফল হলে তবেই production deploy করুন। Production deploy আলাদা অনুমোদন ছাড়া করা হয়নি।

**গুরুত্বপূর্ণ:** এই ZIP একটি updated source candidate; এটি নিজে থেকে GitHub-এ push বা Netlify-তে deploy করে না।
