# রোগীলিপি — Secure Intake & Context Reference (পরীক্ষামূলক আপডেট)

## এই প্যাকেজে কী আছে
- সাধারণ ব্যবহারকারীর জন্য আলাদা `/intake/`: ১৯০ রোগের ক্যাটালগ, ৪২৫৮টি পূর্বের প্রশ্নের স্থির পাঠ্য, নিজস্ব রোগের নাম, সাধারণ/মানসিক/ইতিহাস, সাবমিটের পর একই পেজে নতুন কেস। পুরোনো Admin case wizard অক্ষত। Public ফর্মে পুরোনো adaptive chips বা সংযুক্তি আপলোড নেই; সেগুলো Admin case wizard-এ আছে।
- `/login/`: একজন Supabase Auth owner-এর ইমেইল ও পাসওয়ার্ড, Secure HttpOnly cookie; Edge gate সব non-public path-এ server-side owner+AAL1/AAL2 পরীক্ষা করে। API-ও স্বাধীনভাবে যাচাই করে। লগইন সেশন সর্বোচ্চ ১ ঘণ্টা বা JWT expiry (যেটি আগে)। লগআউটে cookie মুছে যায়।
- `/prescription/#inbox`: চিকিৎসকের একমাত্র Internal Inbox। Public/Online এবং local pending Case একই তালিকায় আসে; Online Case `ONLINE-<request-id>` দিয়ে import হয়ে থাকলে দ্বিতীয়বার দেখায় না। পুরোনো `/admin/` URL নিরাপদ compatibility redirect হিসেবে `/prescription/#inbox`-এ পাঠায়। Public case নতুন browser থেকে online DB-তে যায়; local prescription/পুরোনো রেকর্ডের স্বয়ংক্রিয় cloud sync নয়।
- Public submit server validation, consent, rate limit (IP hash ৫/ঘণ্টা এবং সর্বমোট ৩০০/ঘণ্টা; shared IP-তে একাধিক রোগী থাকলে সীমা প্রযোজ্য), request ID retry deduplication; RLS শুধু owner+AAL1/AAL2-কে পড়তে দেয়। Supabase Auth rate limits সক্রিয় রাখুন।
- মূল বইয়ের corpus অপরিবর্তিত। প্রাথমিক অধ্যায়-সংযুক্ত ৪টি বই/১৩৩৭ পৃষ্ঠা থেকেই তুলনামূলক পাঠ্য-মিল আসে; নতুন বইয়ের accepted source relations-ও আসে। অবস্থান/প্রকৃতি/বৃদ্ধি/উপশমের জন্য সংশ্লিষ্ট অভিযোগ ও একই বাক্যে প্রাসঙ্গিক শব্দ মেলা প্রয়োজন। এটি সীমিত নিয়মভিত্তিক ঐতিহাসিক পাঠ্য অনুসন্ধান, পূর্ণ semantic model বা clinical decision engine নয়। কোনো ওষুধ/ডোজ স্বয়ংক্রিয়ভাবে নির্ধারণ করে না। দশ বইয়ের পূর্ণ মেডিসিন-লক্ষণ রিকনস্ট্রাকশন হয়নি।
- Admin-এর private pages ও corpus পুরোনো Service Worker cache-এ রাখা নিষ্ক্রিয় করা হয়েছে। এই সংস্করণে সম্পূর্ণ offline admin app নিশ্চিত নয়; প্রথমবার online login এবং সুরক্ষিত ফাইল load লাগবে।

## স্থাপন (সাধারণ ZIP drag-drop নয়)
1. পুরোনো Netlify সাইটের app backup এবং local রোগীর data backup নিন। পুরোনো app-এর cache-এ private page থাকতে পারে। **নতুন পরীক্ষামূলক Netlify site/origin** ব্যবহার করুন; পুরোনো site অবসরের আগে backup এবং data migration যাচাই করুন। পুরোনো site ব্যবহার চালু থাকলে সেটির পুরোনো access আলাদাভাবে বন্ধ করতে হবে। পুরোনো ডোমেইনে deploy করলে পূর্বের Service Worker unregister ও Cache Storage পরিষ্কার করুন, সব পুরোনো ট্যাব বন্ধ করুন; data backup ছাড়া localStorage/IndexedDB মুছবেন না।
2. Supabase project খুলুন। Authentication > Users-এ নিজে একটি Admin user তৈরি করুন; public signup বন্ধ করুন। UUID copy করুন। এই সংস্করণে MFA enrollment বাধ্যতামূলক নয়।
3. SQL Editor-এ `supabase.sql` খুলুন; ADMIN_UUID_HERE দুই স্থানে আছে কি না দেখে actual owner UUID বসিয়ে SQL চালান। কোনো anonymous read policy রাখবেন না।
4. Netlify environment variables (Functions এবং Edge Functions runtime scope): SUPABASE_URL, SUPABASE_ANON_KEY, ADMIN_UID, SUPABASE_SERVICE_ROLE_KEY (শুধু Functions), INTAKE_RATE_SECRET (কমপক্ষে 32 random bytes, শুধু Functions)। উদাহরণ random value তৈরি: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`। কোনো key বা password source/Git/চ্যাটে দেবেন না।
5. Authenticator সেটআপ আপাতত প্রয়োজন নেই। আগে MFA-সহ SQL চালানো থাকলে `email_login_migration.sql` চালান (নিজের Admin UID বসিয়ে)।
6. Extract করা সম্পূর্ণ project root (netlify.toml সহ) private Git repository দিয়ে Netlify Import করুন, অথবা Netlify CLI `netlify deploy` (draft) ব্যবহার করুন। Publish directory `site`; functions `netlify/functions`, edge `netlify/edge-functions`। বর্তমান GitHub repository-তে `package-lock.json` থাকলে সেটি অক্ষত রাখুন; এই source ZIP-এ lock file নেই। **শুধু site folder upload করলে access gate চালু হবে না, তাই তা করবেন না।**
7. কাল্পনিক তথ্য দিয়ে পরীক্ষা করুন: private/incognito browser থেকে `/prescription/`, `/book-library/`, `/master-engine/corpus.json`, `/admin/` 403; `/` বা `/case/` intake-এ redirect; `/intake/` খোলে; লগইন ব্যতীত `/api/cases` 403। Admin email/password login দিয়ে পেজগুলো খুলুন; অন্য Supabase user ও মেয়াদোত্তীর্ণ session ব্যর্থ হতে হবে। অন্য browser থেকে intake submit, একই পেজ, নতুন কেস, Prescription-এর একমাত্র Internal Inbox-এ Case দেখা, search, duplicate count, open-to-Prescription এবং finalize পরীক্ষা করুন। Logout করে নতুন private tab-এ admin access পরীক্ষা করুন। বাস্তব deploy-এ এসব পরীক্ষা এখনও হয়নি।
8. তথ্য সুরক্ষা, Supabase policy ও backup পরীক্ষা ছাড়া বাস্তব রোগীর তথ্য ব্যবহার নয়। Deploy Preview সফল হলে `netlify deploy --prod` বা Git deploy করুন।

## পরীক্ষার পরিধি
`node --test tests/*.mjs tests/*.cjs site/qa/clean-ui.test.cjs site/qa/comparison.test.cjs`। এই suite-এ server/Edge auth mock, public submission validation, context direction এবং পুরোনো UI logic পরীক্ষা হয়েছে। বাস্তব Supabase, live Netlify, browser end-to-end, SQL execution ও penetration testing করা হয়নি।

সূত্র: https://docs.netlify.com/build/edge-functions/get-started/ ; https://supabase.com/docs/guides/auth/auth-mfa/totp ; https://supabase.com/docs/guides/auth/rate-limits

### Location/Sensation সংশোধন
পরবর্তী সংস্করণের পরিবর্তন এবং পরীক্ষার জন্য `LOCATION_SENSATION_UPDATE_BN.md` দেখুন। পূর্বের deployment/configuration নির্দেশনা একই আছে।
