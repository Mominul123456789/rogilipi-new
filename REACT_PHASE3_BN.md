# রোগীলিপি — React + TypeScript Phase 3 (source candidate)

ভিত্তি: Phase 2 source package। বর্তমান লাইভ সাইটে deploy করা হয়নি।

## এই সংস্করণে নতুন কাজ
- Case Taking accordion এবং Prescription form/editor/analysis-এর application-generated escaped markup এখন `src/form-template.tsx` থেকে পৃথক React element হিসেবে render হয়। এই তিনটি dynamic React boundary-তে `dangerouslySetInnerHTML` বাদ দেওয়া হয়েছে। Native input, textarea, select, checkbox, file picker, details, data-* attributes এবং delegated events বজায় রাখা হয়েছে। নিষ্ক্রিয় template parser active script/inline event এবং কিছু ঝুঁকিপূর্ণ URL বাদ দেয়; এটি arbitrary HTML-এর general-purpose sanitizer নয়।
- আগের বড় Case Taking ও Prescription controller `src/controllers/case-controller.ts` ও `src/controllers/rx-controller.ts`-এ স্থানান্তর; `build-controllers.mjs` TypeScript থেকে classic browser scripts generate করে। Prescription HTML থেকে বড় inline controller বের করা হয়েছে।
- `src/controllers/business.ts` strict TypeScript: নাম/অভিযোগ/উত্তর যাচাই, field update, public submit payload, duplicate patient শনাক্তকরণ, Rx record upsert, storage read/write। পুরোনো runtime-এ fallback রাখা হয়েছে। পুরোনো localStorage key, API payload format এবং routes একই।
- অপরিবর্তিত: বই/JSON, মূল scoring ও comparison algorithm, database schema, server authentication ও admin gate, treatment-records, PDF engine এবং সংশ্লিষ্ট assets। এই scoring চিকিৎসাগত কার্যকারিতা প্রমাণ করে না।

## পরীক্ষার ফলাফল
- 147/147 automated Node tests pass (141 previous + 6 new).
- business.ts-এর strict TypeScript check pass; দুই controller-এর transpile ও JavaScript syntax check pass।
- দুইটি পূর্বের local React component fixture এবং দুইটি নতুন form fixture pass: default values, textarea, single/multiple select, checkbox, file input attributes, data attributes, input events, redraw, escaped text, script filtering। স্থানীয় React 16 compatibility harness ব্যবহৃত; React 18 production browser test নয়।
- `npm install` DNS EAI_AGAIN; React 18/Vite build এবং সম্পূর্ণ TS project type check করা যায়নি।
- পূর্ণ browser end-to-end, live Netlify/Supabase, PDF output, বাস্তব device test সম্পন্ন হয়নি।

## অবশিষ্ট সীমাবদ্ধতা
Phase 3 একটি incremental migration: সব পুরোনো HTML-generating function হাতে লেখা JSX দিয়ে প্রতিস্থাপিত নয়। দুইটি বড় controller-এর legacy state/event orchestration ও business rules এখনও `@ts-nocheck` transitional TS source; সবকিছু strict TypeScript-এ port হয়নি। কিছু shell ও third-party/legacy DOM rendering রয়ে গেছে। React runtime-এর জন্য JSX/TS build দরকার। PWA আগের মতো network-dependent; পূর্ণ offline নয়।

## পরীক্ষা ও deploy
1. ZIP extract করে আলাদা test repository/branch-এ দিন। মূল production database/site অপরিবর্তিত রাখুন। Node 22.16+।
2. `npm install` → `npm run build` → `npm test`। শুধু site folder drag/drop করবেন না। Build scripts generated controllers ও React bundles তৈরি করে।
3. পৃথক Netlify test site এবং test Supabase project ব্যবহার করুন। শুধু synthetic patient records দিয়ে public/admin submission, retry, login, inbox handoff, draft/save/edit/finalize, search, analysis, PDF ও mobile UI পরীক্ষা করুন। production-এ যাওয়ার আগে database ও browser local records-এর backup নিন।
