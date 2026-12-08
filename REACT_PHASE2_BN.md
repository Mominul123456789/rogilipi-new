# রোগীলিপি — React PWA Phase 2 (source candidate)

ভিত্তি: RogiLipi_React_PWA_Phase1_Source.zip। আগের source ZIP বা live site পরিবর্তন করা হয়নি।

## বাস্তবায়িত
- Case Taking: রোগের ক্যাটালগ, বিভাগ ফিল্টার, কাস্টম রোগ, accordion sections, Submit Success এবং reset-এর React components। আগের form field templates ও JavaScript state/validation/submission controller ব্যবহার করা হয়েছে।
- Prescription: tab navigation, analysis panel (open/close/delete), medicine ও advice preview React components। আগের editor, case review, history, profile/rules templates React boundary থেকে render হয়।
- মূল analysis/scoring engine, বইয়ের JSON, prescription treatment records, Supabase schema, server API, local-storage keys, PDF generation অক্ষত। আগের public/admin separation বজায় রাখা হয়েছে। নতুন prescription React bundle কেবল admin-এর জন্য।
- Prescription body পুনর্নির্মাণের সময় React navigation mount হারানোর সমস্যা সংশোধিত।

## সীমা
এটি hybrid incremental migration; সমস্ত input field, prescription business logic বা scoring algorithm নতুন করে TypeScript/React-এ লেখা হয়নি। React UI এবং আগের কার্যকর JavaScript controller আলাদা রাখা হয়েছে যাতে পুরোনো আচরণ, রোগীর তথ্য ও clinical scoring বদলে না যায়। স্কোরিং ফলাফল চিকিৎসাগত কার্যকারিতার প্রমাণ নয়।

## পরীক্ষা
- `npm test` — ১৪১/১৪১ Node tests pass (আগের ১৩৮ এবং নতুন ৩টি source/access regression)।
- Case ও Rx inline synthetic component fixtures pass। এই পরিবেশের React 16 runtime-এ অস্থায়ী compatibility harness দিয়ে চালানো হয়েছে; React 18/Vite production build বা full-browser integration test নয়। অস্থায়ী harness/bundles deployment ZIP-এ নেই।
- npm registry DNS EAI_AGAIN: dependency install, React 18 build, TypeScript full type check করা যায়নি।
- Chromium navigation local URL policy দ্বারা blocked: পূর্ণ submit-to-prescription integration, PDF, live Supabase, Netlify এবং বাস্তব device PWA পরীক্ষা করা হয়নি।
- PHASE2_PRESERVATION_REPORT.txt-এ byte-identical যাচাই আছে।

## Test deployment
1. পুরোনো site বা database-এ overwrite করবেন না। ZIP extract করে test branch/repository-তে দিন।
2. Node 22, `npm install`, `npm run build`, `npm test` চালান। `netlify.toml`-এ build command, site publish folder ও functions আছে। শুধু site folder manually drag/drop করলে React bundle তৈরি হবে না।
3. আলাদা Netlify test site ও test Supabase project (synthetic records) ব্যবহার করুন। পূর্বের server-side environment variable নাম বজায় আছে। কোনো secret browser code-এ রাখবেন না।
4. Public ও admin case submission, error/retry, inbox import, analysis score/comparison, prescription save/edit/finalize, PDF/print, patient search, mobile responsiveness, logout এবং unauthorized access পরীক্ষা করুন।
5. Production switch-এর আগে existing database ও browser-local data backup করুন। Live deployment বা data migration এই প্যাকেজ তৈরি করার সময় করা হয়নি।

PWA network-only; offline clinical workflow সম্পূর্ণ নয়।
