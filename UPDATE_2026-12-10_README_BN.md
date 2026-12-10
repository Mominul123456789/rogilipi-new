# রোগীলিপি V6 — ১০ ডিসেম্বর ২০২৬ Source Update Preview

ভিত্তি: `RogiLipi_V6_Single_Internal_Inbox_Brand_Update_2026-12-09.zip`। এটি সম্পূর্ণ সোর্সের আপডেটেড কপি; live release নয়। মূল ZIP অপরিবর্তিত।

## এই সংস্করণে বাস্তবায়িত
- সাতটি প্রধান পেজের ব্র্যান্ডিং: Landing, Home, Case Taking, Doctor Login, Prescription, Offline Doctor, AI Settings। Case Taking ও Prescription-এর অভ্যন্তরীণ রোগীলিপি পরিচয় অপরিবর্তিত।
- Home-এ দুইটি কার্ড: Case Taking ও Prescription। Offline Doctor-এর প্রবেশ নেভিগেশন/আগের shortcut থেকে সম্ভব; Question Bank-এর standalone preview page এবং Home-এর link অপসারিত। রোগের প্রশ্নের সোর্স অক্ষত। পুরোনো Intake ও Admin compatibility redirect রাখা হয়েছে।
- Offline Doctor-এর premium CSS; পুরোনো vault, passphrase, encryption, sync logic অক্ষত।
- মূল সবুজ আইকনের art পুনর্ব্যবহার করে রোগীলিপি নামসহ 192/512/maskable PNG; manifest ID ও entry route অক্ষত। Cache version নতুন।
- Prescription Preview ও PDF header-এ clinic brand এবং Doctor Profile-এর নাম, ডিগ্রি, পদবি, রেজিস্ট্রেশন, চেম্বার, ঠিকানা, ফোন, WhatsApp ও সময় (যা সংরক্ষিত আছে)। উভয় export mode রাখা হয়েছে। অনুমান করে ঠিকানা/যোগাযোগ যোগ করা হয়নি।
- React Rx shell প্রতিস্থাপনের সময় আসল একমাত্র Inbox DOM সরিয়ে আবার একই shell-এ বসানোর সংশোধন। Pending case খুললে বিদ্যমান edit/analysis/prescription flow।
- Local completion হলে Inbox refresh; cloud sync শেষ হওয়ার আগেও local completed case-এর stale remote duplicate লুকানো। আগের Final Submit ও patient record storage পদ্ধতি সংরক্ষিত।
- স্থায়ী রোগীর ইতিহাস বাটন, বিদ্যমান patient history-তে Completed filter; পুরোনো treatment history, edit/follow-up সংরক্ষিত।
- Inbox live typing search; global search-এ local/previously synced history-এর পাশাপাশি এখনও import না হওয়া online pending case result। নাম, রোগ, ঠিকানা, মোবাইল; server search-এ shared case labels/identity fields যুক্ত। বাংলা combining marks রক্ষা; query race guard। স্থায়ী ইতিহাস অন্য ডিভাইসে restore/sync হওয়ার পর searchable।

## নিরাপত্তা ও অসম্পূর্ণ কাজ
- Finalized clinical records এবং cloud/encoded vault-এর permanent delete আগের server/SQL safety guard দিয়ে সীমিত। এই guard bypass করা হয়নি। Existing Trash/restore এবং অনুমোদিত pending permanent delete আছে, কিন্তু finalized সব record permanently delete করার নতুন end-to-end flow বাস্তবায়িত হয়নি। এর জন্য আলাদা নিরাপদ DB migration, retention/backup review ও test দরকার।
- Offline vault local-first; offline submissions সিঙ্ক হলে Inbox-এ আসে। পূর্ণ offline-to-online end-to-end বাস্তব ডেটাবেজ পরীক্ষা হয়নি।
- 127 automated tests passed; 0 failed। দুই পুরোনো test-এর প্রত্যাশিত UI/cache contract পরিবর্তিত হয়েছে এবং নতুন Inbox regression tests যুক্ত হয়েছে। 71 case-related source/asset file (AI settings ছাড়া), 6 SQL file byte-for-byte unchanged।
- React/Vite dependencies এই source archive-এ নেই; npm cache-এ নেই এবং registry DNS unavailable। `npm run build` blocked by missing React/React DOM/type dependencies। Controller transpile এবং JS syntax checks হয়েছে; React build, visual browser QA, PDF/print/share actual rendering, actual Supabase auth/sync, PWA installation ও live patient lifecycle এখনও verify করতে হবে। এটিকে final production ZIP হিসেবে deploy করবেন না।

## GitHub / Netlify preview
১. বর্তমান repository ও DB backup রাখুন। আগের deployed branch/commit অক্ষত রাখুন।
২. আলাদা test branch-এ এই source changes নিন; repository-তে lockfile থাকলে অক্ষত রাখুন এবং Question Bank HTML অপসারণ নিশ্চিত করুন। ZIP সরাসরি Netlify static drop নয়।
৩. Node 22.16+ এ `npm ci` (lockfile থাকলে), নাহলে `npm install`; `npm run build`, `npm test`।
৪. Netlify Deploy Preview-তে কেবল synthetic patient দিয়ে পরীক্ষা: public submit → internal inbox → search → edit → prescription preview → finalize → history → reload/online sync। Offline, authentication, PDF ও print/share test করুন।
৫. Production release-এর আগে test results review ও backup/rollback নিশ্চিত করুন। এই update-এ কোনো GitHub push, live deployment বা database write করা হয়নি।

ফাইল অডিট: UPDATE_2026-12-10_FILE_AUDIT.json; পরীক্ষার ফল: UPDATE_2026-12-10_TEST_RESULTS.txt; Build blocker: UPDATE_2026-12-10_BUILD_BLOCKER.txt। পুরোনো test/build reports historical evidence, নতুন release-এর ফল নয়।
