# রোগীলিপি React Master V2 — source candidate (Production অনুমোদিত নয়)

ভিত্তি: RogiLipi_React_PWA_Phase4_Source.zip। মূল ZIP ও চালু ওয়েবসাইট অক্ষত।

## নতুন পরিবর্তন
- রোগভিত্তিক ও সাধারণ প্রশ্নের shared `field()` ও `choice()` renderer এখন typed question models এবং সরাসরি JSX `TextQuestion`/`ChoiceQuestion` ব্যবহার করে। `data-collection`, `data-id`, `data-key`, `data-option`, `data-many`, Other field এবং নির্বাচিত উত্তর অপরিবর্তিত।
- Lazy general modules এবং duplicate hint একই React rendering boundary ব্যবহার করে।
- একাধিক উত্তর/একক উত্তর ও exclusive abstention নির্বাচন Strict TypeScript pure function-এ। পুরোনো ফলাফল ধরে রাখার পরীক্ষাসহ।
- Prescription doctor profile, saved rules, follow-up dropdown এবং custom field সরাসরি JSX। বর্তমান native delegated events ও storage contract বজায় রাখা হয়েছে।
- `npm run verify` দিয়ে পূর্ণ build ও Node tests একসঙ্গে চালানো যায়।

## যা অক্ষত
Phase 4-এর 305 source files-এর মধ্যে 297 byte-identical, 8 modified, কোনো missing নেই। সুরক্ষিত 39টি ফাইল (knowledge library, master engine, server, SQL এবং data JSON) byte-identical। Patient storage keys, database schema, API, URL routing, service worker policy এবং পুরোনো algorithm পরিবর্তন করা হয়নি। এই তুলনা Phase 4-এর সঙ্গে, live server-এর সঙ্গে নয়।

## যাচাইয়ের প্রকৃত অবস্থা
- Node automated tests: 159/159 PASS। এতে public consent, failed-submit retry, successful submit, admin handoff এবং security-এর simulation tests রয়েছে।
- Local component fixture groups: 6/6 PASS, Chromium-এ স্থানীয় React 16 compatibility harness (React 18 production build নয়)।
- Shared business module strict TypeScript check এবং generated controller syntax check PASS।
- npm registry DNS EAI_AGAIN; React 18, @types/react ও Vite install হয়নি। `npm run build` dependencies না থাকায় FAIL। তাই সম্পূর্ণ typecheck/build পাস ঘোষণা করা হয়নি।
- Browser full-page integration attempt: local HTTP navigation blocked by administrator. Live Supabase, real Netlify, PDF, PWA installation এবং বাস্তব রোগীর data security end-to-end যাচাই হয়নি।
- বড় case-controller.ts ও rx-controller.ts-এ এখনও @ts-nocheck এবং legacy DOM orchestration আছে। কিছু wrapper/layout/report/medicine templates HTML adapter ব্যবহার করে; এটি সম্পূর্ণ React-only বা strict-TypeScript-only migration নয়। পুরোনো HTML fallback রাখা হয়েছে।
- বিদ্যমান service worker network-only; offline drafts/স্থানীয় storage থাকলেও সম্পূর্ণ offline PWA বা encrypted IndexedDB migration করা হয়নি। গোপনীয় data-র cache policy অপরিবর্তিত।
- Medicine scoring historical reference matching; clinical efficacy validation নয়।

## Deployment-এর আগে
1. আলাদা Git branch ও Netlify test site তৈরি করুন। live site/production database পরিবর্তন করবেন না।
2. Node 22.16+ এবং npm registry connection দিয়ে `npm install`, তারপর `npm run verify` চালান। প্রথম সফল install-এর package-lock.json সংরক্ষণ করুন। ZIP-এ fixture bundle বা node_modules নেই।
3. পৃথক test Supabase project এবং Netlify environment variables configure করুন। real patient records বা production service role key test site-এ ব্যবহার করবেন না।
4. Synthetic patient দিয়ে public consent, failure/retry/success, Online Inbox, doctor-only access, admin local inbox/handoff, duplicate detection, analysis, comparison, saved rules, follow-up, PDF/print, mobile, logout ও cache/no-store পরীক্ষা করুন।
5. আগের রোগীর তথ্য এবং local browser storage keys compatibility যাচাই ও নিরাপদ backup রাখুন। live origin/QR/URL বজায় রাখতে tested build কেবল তখনই deploy করুন। rollback-এর জন্য পুরোনো deployment রাখুন।

বিস্তারিত evidence: FINAL_REGRESSION_RESULTS.txt, FINAL_COMPONENT_RESULTS.txt, FINAL_TYPESCRIPT_RESULTS.txt, FINAL_BUILD_RESULTS.txt, FINAL_BROWSER_RESULTS.txt, FINAL_PRESERVATION_REPORT.txt।
