# রোগীলিপি V6 Royal Premium AI — Local QA Release (পরীক্ষাধীন)

ভিত্তি: `RogiLipi_V6_Royal_Premium_AI_Edition_Preview.zip`। এই প্যাকেজ সরাসরি Production deployment-এর অনুমোদন নয়। কোনো লাইভ সাইট, QR, SQL বা বাস্তব রোগীর ডেটা পরিবর্তন করা হয়নি।

## সংশোধন
- ১৯০ রোগের ২,৬৭১ রোগভিত্তিক প্রশ্নের পুনঃঅডিট: ২,০২৩ choice প্রশ্নে একটি করে Other, ৬৪৮টি সরাসরি লেখার প্রশ্ন। রোগভিত্তিক প্রশ্নব্যাংক অপরিবর্তিত।
- ১৫টি ঐচ্ছিক General module ও ৭টি core question পর্যালোচনা; কাল্পনিক পূর্ণ module selection-এ ২২টি মূল কার্ড ও ১৮টি conditional প্রশ্ন। পানি পানের তাপমাত্রা, খাওয়ার পর অনুভূতি, ঘুমের অবস্থান ও ওঠার পর অনুভূতি, ঘামের স্থান/সময় সংযোজন। পূর্বের উত্তর হারানো এড়াতে আগে লিখিত Other-এর ঘর দৃশ্যমান থাকে। একই follow-up-এর duplicate field দমন। Mental descriptive detail-এ অনুপস্থিত Other যুক্ত; নির্দিষ্ট binary প্রশ্নে অপ্রয়োজনীয় Other নয়। ক্লিনিক্যাল বৈধতা পর্যালোচনা নয়।
- Master Instruction-এর ১৫টি গ্রন্থ ও চার AI বজায়; পরিচয় শনাক্তকারী structured field ও master record-এর পরিচয় scrub আরও উন্নত। Free-text redaction নিখুঁত নয়; consent ও manual review প্রয়োজন। ঐতিহাসিক symptom match কার্যকারিতার প্রমাণ নয়।
- AI report archive validation, tab hidden/lock চলাকালে async operation পুনরায় রিপোর্ট খুলে দেওয়া প্রতিরোধ, scoped save/trash/restore ও ভুল password পরীক্ষা। AI report storage স্থানীয়, স্বয়ংক্রিয় cloud sync নয়।
- Local encrypted export/restore এখন allowlisted localStorage Rx, Patient Master, Trash, নিয়ম, aliases এবং encrypted AI archives অন্তর্ভুক্ত করে। অন্য auth keys বাদ। Restore existing nonempty records overwrite করে না; simulated quota failure rollback পরীক্ষা। এটি পূর্ণ database বা device backup নয়: IndexedDB attachments/drafts, offline vault/outbox, Supabase cloud বাদ; restore-এর পর reload। বিভিন্ন ট্যাব/ক্র্যাশের ক্ষেত্রে localStorage বহু key write atomic নয়। AI archives-এর নিজস্ব passphrase প্রয়োজন থাকে। পুরোনো legacy backup importer আগের সীমাবদ্ধতা সহ রয়েছে।
- Public Submit success কেবল মিল থাকা request ID acknowledgement-এ; retry একই ID বজায় রাখে। Doctor Submit একই পেজে থাকে, explicit Prescription button দিয়ে যাওয়া যায়। Remove complaint/attachment-এ confirmation; পুরোনো ১৫০ visit cap-এ নতুন ভিজিট প্রত্যাখ্যান করে, পুরোনো ভিজিট নীরবে ছাঁটে না। Autosave storage failure-এ আর success status দেখায় না।
- PDF দীর্ঘ বাংলা ঠিকানা/বিবরণ/ওষুধের নির্দেশ ও পরামর্শ পৃষ্ঠা অনুযায়ী wrap; synthetic ৩ পৃষ্ঠার PDF তৈরি ও সব পৃষ্ঠা render দেখা হয়েছে। PDF image-based, searchable নয়; চিকিৎসা নথির export নিজে encrypted নয়। মোবাইলের font availability যাচাই বাকি।
- Royal Emerald–Gold CSS, সব ২২টি নতুন medical image, পুরোনো image, manifest, SQL schema অক্ষত। ৫১টি সুরক্ষিত file hash identical; পুরোনো source file বাদ ০। Service worker version পরিবর্তন, রোগীর storage clear নয়।

## পরীক্ষার প্রকৃত ফল
- `npm test`: ৯৮/৯৮ পাস, ০ fail; কিছু regression test static/source checks, বাকিগুলো pure functions, controller VM, mocked API/DB। সবগুলো end-to-end নয়। AI report controller test-এ real WebCrypto ব্যবহার, memory storage fixture; React UI নয়।
- নির্বাচিত framework-independent TypeScript module strict typecheck পাস। `npm run build` ব্যর্থ: react/react-dom/types ও npm dependencies অনুপস্থিত; offline npm install ENOTCACHED। পূর্ণ React build সফল বলা যাবে না।
- Chromium actual shipped HTML/CSS + fallback controllers: landing, ২২ category/১৯০ রোগ, ৩ কলাম, category expand, search/custom disease, General ও Mental Other, visible Submit, ৬ Rx panels, 320/360/430/820px document overflow test পাস। Static Doctor Home-এ বই বাদ দেওয়ার পরে ৫টি card; পুরোনো ৬টি card test expectation সংশোধন।
- ১০,০০০ synthetic patient in-memory search regression পাস; live Supabase performance নয়।
- Offline IndexedDB/vault/sync browser harness চালাতে গিয়ে HTTPS origin navigation ERR_BLOCKED_BY_ADMINISTRATOR। Node crypto ও simulated tests আছে; বাস্তব browser IDB/online/offline end-to-end নয়।
- কোনো real patient record বা password ব্যবহার করা হয়নি।

## Production blockers / পরবর্তী কাজ
1. Codespaces-এ npm install, npm run verify, Netlify preview build; V5 live source এবং এই archive diff করে merge conflicts যাচাই।
2. Test Supabase project অথবা সম্পূর্ণ পৃথক staging data দিয়ে RLS, owner login, session, logout, no unauthorized read, public/doctor submit, idempotent retry, offline queue/doctor vault, sync এবং Delete propagation পরীক্ষা। SQL বর্তমানে server case delete endpoint নেই; local trash cloud delete নয়।
3. গুরুত্বপূর্ণ: legacy Patient Master/Rx localStorage এবং Doctor draft IndexedDB-র কিছু রোগীর তথ্য বর্তমানে plaintext at rest। Encrypted export/AI report/offline vault এ সমস্যা সমাধান করে না। নিরাপদ migration, lock/key lifecycle, existing records preservation ও multi-tab QA ছাড়া বাস্তব রোগীর ব্যবহারে নিরাপত্তার পূর্ণ অনুমোদন দেওয়া যাবে না।
4. Full backup/restore of cloud and IndexedDB files/vault/outbox, cross-device AI archives, permanent deletion/retention rules এবং real load/latency QA বাকি।
5. প্রশ্নের চিকিৎসাগত যথার্থতা, জরুরি লক্ষণ এবং চার external AI-এর data handling/consent চিকিৎসককে যাচাই করতে হবে। AI report স্বয়ংক্রিয় চিকিৎসা/প্রেসক্রিপশন নয়।
6. মোবাইলে actual PWA installation, offline caching, Bengali PDF/print, AI handoff/manual paste, restore (test profile), সব পেজের approved visuals যাচাই।
7. মূল branch-এ merge করার আগে বর্তমান production DB backup ও rollback plan; সব critical blocker মিটলে তবেই deployment।

## পরীক্ষার ফাইল
LOCAL_AUDIT_TEST_RESULTS.txt, LOCAL_AUDIT_TYPES_RESULTS.txt, LOCAL_AUDIT_BROWSER_RESULTS.txt, LOCAL_AUDIT_PDF_RESULTS.txt, LOCAL_AUDIT_BUILD_BLOCKER.txt, LOCAL_AUDIT_STORAGE_BROWSER_BLOCKER.txt, LOCAL_AUDIT_PRESERVATION.json, V6_190_QUESTION_AUDIT.json। পূর্ববর্তী version-র report/test files ঐতিহাসিক; বর্তমান status এই ফাইলের।
