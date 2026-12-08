# রোগীলিপি — React + TypeScript Phase 4 (source candidate)

ভিত্তি: Phase 3 source। মূল ZIP ও লাইভ সাইট অপরিবর্তিত।

## নতুন রূপান্তর
- Case Taking: wizard shell, consent ও submit footer, disease-search suggestions, mode picker, draft list ও recycle bin সরাসরি JSX components। Public/Admin consent আচরণ অপরিবর্তিত।
- Prescription: সম্পূর্ণ static application shell (toolbar, tabs, editor slots, preview, dialogs, file input) `src/rx-shell.tsx`-এ সরাসরি JSX। Medicine dropdown/search results React component; patient and clinical preview through existing React form adapter। আগের DOM IDs, data-action ও routes অপরিবর্তিত।
- Controller business helpers: meaningful answer count, rubric selection, medicine dose digit normalization, follow-up state patch এখন strict TypeScript functions; মূল controllers থেকে ব্যবহার করা হচ্ছে। Nested React region disposal যোগ করা হয়েছে।
- আগের HTML fallback, question-bank renderer, dynamic prescription template এবং legacy state/event orchestration রাখা হয়েছে। দুই বড় controller এখনও transitional `@ts-nocheck` TypeScript; পুরো strict TypeScript বা full React state migration নয়।

## যাচাই
- 153/153 Node tests PASS (147 previous + 6 new)।
- Strict business module type check এবং generated controller syntax PASS।
- ছয়টি local component fixtures PASS; React 16.0 compatibility test harness, Fragment shim সহ। এটি React 18 production build-এর বিকল্প নয়।
- Phase 3-এর 287টি source file byte-identical; 9টি modified; কোনো original source file missing নেই। 11টি JSON file (package.json বাদে), master engine, knowledge library, server authentication ও SQL unchanged।
- npm package cache-এ React 18/Vite dependencies নেই; আগের network DNS failure-ও রয়েছে। পূর্ণ build/typecheck, বাস্তব browser end-to-end, Netlify/Supabase, PDF এবং production deployment যাচাই হয়নি।

## ব্যবহার
ZIP extract করে আলাদা test branch/site-এ Node 22.16+ দিয়ে `npm install`, `npm run build`, `npm test` চালান। React fixture bundle source ZIP-এ নেই; build সেগুলো তৈরি করে। আগে synthetic patient record দিয়ে public/admin submit, retry, inbox, prescription, report, PDF, print এবং mobile পরীক্ষা করুন। Production database-এর backup রাখুন এবং যাচাই ছাড়া live deploy করবেন না। এটি সম্পূর্ণ offline PWA নয়; চিকিৎসার স্কোরিং অ্যালগরিদম অপরিবর্তিত থাকলেও clinical efficacy প্রমাণ করে না।
