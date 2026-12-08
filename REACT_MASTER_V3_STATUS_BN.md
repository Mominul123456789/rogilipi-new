# রোগীলিপি Master V3 — partial migration candidate
ভিত্তি: RogiLipi_React_Final_Master_V2.zip। লাইভ অ্যাপ, Supabase, Netlify এবং পুরোনো ZIP পরিবর্তন করা হয়নি।

## নতুন কাজ
- `src/storage/draft-storage.ts`: পূর্ববর্তী IndexedDB adapter সম্পূর্ণ Strict TypeScript-এ। একই DB name, version 2, `cases` ও `trash` object stores, keyPath, রেকর্ড ও Blob format। Save/get/list/trash/restore/delete API একই। কোনো database migration বা automatic deletion নেই।
- Case Taking-এ সংযোগ হারালে স্থানীয় Draft সেভের নির্দেশ এবং চিকিৎসকের জন্য সরাসরি Save Draft button। Public form-এ offline storage বা automatic submission চালু করা হয়নি। বিদ্যমান consent ও server authentication অপরিবর্তিত।
- `src/rx-history.tsx`: রোগী সার্চ, filters, patient records এবং prescription recycle bin সরাসরি JSX। আগের native event identifiers, data attributes এবং search algorithm রাখা হয়েছে। Inbox ও pager HTML adapter এখনো রয়েছে।
- `build-controllers.mjs` দিয়ে draft storage transpile অন্তর্ভুক্ত।

## পরীক্ষা
- Node tests 162/162 pass, এতে 3টি নতুন offline/draft tests (simulation ও source contract)।
- Draft storage standalone strict TypeScript typecheck pass।
- React 16 local compatibility harness: আগের case/rx fixtures ও নতুন history layout fixture pass; React 18 production build নয়।
- Chromium navigation blocked by administrator; browser-origin IndexedDB, real offline navigation এবং live Supabase পরীক্ষা হয়নি। npm registry DNS EAI_AGAIN; production build অসম্পূর্ণ।

## এখনও অসম্পূর্ণ
- case-controller.ts ও rx-controller.ts-এ @ts-nocheck আছে। সমস্ত Controller strict নয়। কিছু dynamic HTML layout ও fallback templates আছে।
- পুরোনো patient records এখনো localStorage-সহ আগের ব্যবস্থাতেই থাকে; পূর্ণ IndexedDB migration বা at-rest encryption করা হয়নি।
- Root service worker network-only। ইন্টারনেট ছাড়া সম্পূর্ণ অ্যাপ বন্ধ করে আবার চালু করা, offline doctor authentication, online sync ও offline prescription routing এখনও করা হয়নি। নিরাপত্তা পাশ কাটিয়ে protected pages cache করা হয়নি।
- এটি test/source candidate; Production deployment নয়। আলাদা test site-এ npm install, npm run verify এবং synthetic patient দিয়ে E2E test করার পরই বাস্তব ডেটা ব্যবহারের সিদ্ধান্ত নিন।
