# রোগীলিপি V6 — Royal Clean Premium · Brand 2 QA Preview

ভিত্তি: RogiLipi_V6_Royal_Clean_Rx_QA_Preview.zip। এটি সোর্স আপডেট, production deployment নয়। কোনো প্রকৃত রোগীর তথ্য ব্যবহার বা লাইভ GitHub/Supabase/Netlify পরিবর্তন করা হয়নি।

## এই ধাপে যা পরিবর্তন হয়েছে
- অনুমোদিত ডিজাইনের তুলনা-ছবি থেকে ডান পাশের মূল চিত্র crop করে 1024px মাস্টার আইকন, 192px/512px PWA icon ও আলাদা 512px maskable icon। বড় লেখা শুধু রোগীলিপি। PWA manifest id, scope ও start_url অক্ষত। মাস্টারটি 492px মূল crop থেকে upscale করা, native 1024px artwork নয়।
- Landing Page-এ তিনটি মূল অপশন: Case Taking, Doctor Login, Install। 3D install/doctor art অনুমোদিত আগের ডিজাইনের crop; WebP। Sync box ও অতিরিক্ত footer box নেই। আগে vault enroll করা ডিভাইসে offline shortcut দেখাতে React-এ metadata check যোগ হয়েছে; এটি authorization নয়। মূল vault passphrase/grant যাচাই অপরিবর্তিত। রোগীর pending queue-এর access Case Taking navigation-এ সরানো হয়েছে। React build/live offline path যাচাই হয়নি।
- Native install prompt এবং browser-menu fallback অক্ষত; standalone mode-এ Install card লুকানোর ব্যবস্থা অক্ষত। cache version এবং public asset allowlist সংশোধন। বিদ্যমান app identity/QR অপরিবর্তিত। Android OS-এর পুরোনো home screen icon refresh সময় নিয়ন্ত্রণ করে।
- Prescription-এ ডাবল Auto Save label, উপরের Write/Preview tab ও আলাদা visible nav tab সরানো (navigation menu-তে রাখা), বড় heading ও footer-এর duplicate লেখা সরানো। পাঁচটি output option Preview, Copy, PDF, Print, Share; Copy/PDF/Share-এর বিশেষ format dropdown-এ। Preview থেকে লিখুন বাটনে ফেরত। একমাত্র chamber হলে selector লুকানো। চারটি collapse, সম্মিলিত ওষুধের নির্দেশনার input, সেবনবিধি ও পরামর্শ, Save/dropdown অক্ষত।
- Sticky finalize/draft cancel bar, স্পষ্ট finalization confirmation, header connectivity indicator (cloud sync confirmation নয়), বড় AI logo size, ছোট serial, যথেষ্ট tap target। Grok asset পূর্ববর্তী package-এরই; বাকি AI-এর artwork এখনো আনুমানিক, official verification হয়নি।
- পুরোনো case প্রশ্নব্যাংক ও medical category image-এর JS/WebP bytes অপরিবর্তিত; কোনো storage migration চালানো হয়নি।

## যাচাই
- npm test: 103/103। আগের 3টি test নতুন design/cache অনুযায়ী সংশোধন হয়েছে; 3টি নতুন design regression test যুক্ত।
- Chromium fallback browser: 320/390/430px-এ 6টি scenario pass: landing default actions, offline hidden, install help toggle; Rx four panels, single rule field, save/reuse/add, export menu, preview/back, history navigation, AI 4 buttons; horizontal overflow এবং JS error নেই (পরীক্ষিত fallback Rx scenario)।
- TypeScript transpile syntax check: Rx controller/public.tsx।
- পূর্ণ production build চালানো হয়েছে, React/react-dom/@types dependency অনুপস্থিত থাকায় type check/build ব্যর্থ। পরীক্ষা React production UI নয়।

## এখনো বাকি / production release blockers
- পূর্ণ npm dependency installation, tsc/Vite build, Netlify preview ও প্রকৃত Android install/maskable/splash পরীক্ষা। Native OS splash browser নিয়ন্ত্রিত; নতুন custom splash screen বা পৃথক share poster এই ধাপে তৈরি হয়নি।
- Live Supabase authorization/RLS, inbox auto-refresh, online case edit/delete/restore, sync/backup/queue এবং data migration পূর্ণ যাচাই। পুরোনো কিছু online Rx browser storage এখনও unencrypted; নিরাপত্তা যাচাই ছাড়া প্রকৃত রোগীর তথ্য ব্যবহার নয়।
- আগের পরিকল্পনার signature image/chamber logo upload, PDF header/footer refinement, পূর্ণ Offline Rx parity, ChatGPT/Gemini/Claude official logo verification এখনও বাকি। এই ধাপে PDF generation পুনরায় পরীক্ষা করা হয়নি; শুধু export menu navigation যাচাই।
- Existing local vault metadata check এবং queue navigation React-এ যুক্ত, production React end-to-end test প্রয়োজন। Auto sync passphrase unlocked/armed context-এর শর্ত মেনে কাজ করে; বন্ধ app-এ background sync নিশ্চয়তা নেই।
- আগে encrypted AI report data থাকতে পারে: UI panel বাদ হলেও পুরোনো রেকর্ড মুছে ফেলা হয়নি।

## নিরাপদ পরবর্তী ধাপ
আলাদা update-v6 branch-এ সোর্স যুক্ত করে synthetic data-তে Netlify Deploy Preview test করুন। Production build, backend access/security এবং old record compatibility pass না হওয়া পর্যন্ত main branch merge করবেন না।
