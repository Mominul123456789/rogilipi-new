# রোগীলিপি — React Migration Phase 1 (পরীক্ষামূলক সোর্স)
মূল ভিত্তি: ব্যবহারকারীর দেওয়া RogiLipi_Clean_Master_V1.zip। মূল ZIP এবং লাইভ সাইট পরিবর্তন করা হয়নি। এটি ধাপে ধাপে React-এ রূপান্তর; সম্পূর্ণ React rewrite নয়।

## কী পরিবর্তন হয়েছে
- React 18 + TypeScript + Vite: Admin Home, Admin Login, shared navigation (Case Taking ও Prescription), Online Case Inbox UI। পুরনো Inbox import mapping হুবহু পুনর্ব্যবহৃত।
- বর্তমান Case Taking wizard, ১৯০ রোগ, Submit Success V4, prescription, reports/print, comparison/scoring, knowledge library, JSON, IndexedDB/localStorage schema, Supabase SQL ও secure API অপরিবর্তিত। Case Taking/Prescription-এর মূল UI এখনো legacy JavaScript; শুধু shared navigation React-এ।
- PWA manifest, online-only service worker, install icons (আগের সব page logo অপরিবর্তিত; নতুন app icon সবুজ মেডিকেল ক্রস)। ইন্টারনেট ছাড়া নতুন case submission বা পুরো offline app নয়। কোনো protected HTML/API/patient data service worker cache-এ রাখা হয় না। বর্তমান local IndexedDB সুবিধা আগের মতো।
- Netlify-তে build command `npm run build`। Output site/react/public.js এবং site/react/admin.js। Public edge allowlist কেবল public bundle ও নির্দিষ্ট PWA assets-এর জন্য; admin bundle ও protected content আগের মতো gated।

## চালানোর নিয়ম (আগে test deployment)
1. আগের GitHub repository, Netlify deployment, database এবং browser-local রোগীর তথ্যের নিরাপদ backup রাখুন। এই ZIP-এ live রোগীর data নেই। পুরনো live site overwrite করবেন না।
2. আলাদা private repository-তে ZIP extract করে project root-এর সব file রাখুন; আলাদা Netlify test site তৈরি করুন। Node 22 ব্যবহার করুন। স্থানীয়ভাবে `npm install` তারপর `npm run build`; Netlify-তে dependency install ও build command স্বয়ংক্রিয়ভাবে চলবে যদি build environment npm registry-তে পৌঁছাতে পারে। Publish directory: site; functions: netlify/functions।
3. আগের CLEAN_MASTER_START_BN.md অনুযায়ী পৃথক test Supabase project ও owner, env configuration ব্যবহার করুন। প্রয়োজন ছাড়া পুরনো database SQL চালাবেন না। Secret কখনো GitHub, browser bundle বা chat-এ রাখবেন না।
4. কাল্পনিক data দিয়ে public /case/ এবং /intake/ redirect, failure/retry, submit success, repeat form, login/logout, online inbox, import, local doctor inbox, prescription handoff, edit, PDF/print, analysis compare, unauthenticated access এবং PWA install পরীক্ষা করুন। ভিন্ন browser/mobile এবং একই origin-এর local storage আচরণও যাচাই করুন।
5. test build ও deployment সফল হওয়ার পরে dependency lockfile commit করুন। পুরনো site-এ cutover করার আগে database backup, local storage backup এবং security পরীক্ষা জরুরি। একই original domain/origin থাকলে local storage key অপরিবর্তিত থাকবে, অন্য domain-এ browser-local data নিজে থেকে যাবে না। পুরনো QR link রাখতে হলে original URL অপরিবর্তিত রাখতে হবে।

## পরীক্ষা ও সীমাবদ্ধতা
- ১৩৮/১৩৮ Node test pass (পুরনো ১৩৩ + নতুন ৫টি); REACT_REGRESSION_RESULTS.txt দেখুন। এগুলো mock/unit/static tests, বাস্তব deployment-এর প্রমাণ নয়।
- দুই TSX file system TypeScript দিয়ে syntax transpile pass। npm registry DNS EAI_AGAIN-এর জন্য npm install, প্রকৃত React/Vite build এবং পূর্ণ typecheck করা যায়নি। Compiled bundle বা lockfile অন্তর্ভুক্ত নয়।
- Chromium browser end-to-end পরীক্ষা localhost URL policy ERR_BLOCKED_BY_ADMINISTRATOR-এর জন্য হয়নি। Live Supabase/Netlify access নেই।
- REACT_PRESERVATION_REPORT.txt: মূল ২৫৫টির ২৪৭টি file byte-identical; ১০/১০ original JSON unchanged।
- Homeopathy analysis engine শুধু আগের কোড হিসেবে সংরক্ষিত হয়েছে; এর চিকিৎসাগত কার্যকারিতা বা নির্ভুলতার কোনো নতুন যাচাই করা হয়নি।
