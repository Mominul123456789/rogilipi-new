# রোগীলিপি Master V6 Pro — Phase 1 (6.0.0-alpha.1)

এটি পরীক্ষাধীন সোর্স প্যাকেজ, চূড়ান্ত বা লাইভ ডেপ্লয়মেন্ট নয়। ভিত্তি: RogiLipi_React_Master_V5_Smart_Install.zip। সরাসরি GitHub-এর বর্তমান main যাচাই করা যায়নি (DNS/network unavailable)। পূর্বের React production define fix পুনরায় অন্তর্ভুক্ত করা হয়েছে।

## প্রথম ধাপে কোডে পরিবর্তন
- Welcome/Landing: Emerald, Teal, Champagne Gold, compact primary card ও দুইটি side-by-side card; একই লিংক, install ও sync control।
- Case Taking: মূল structured form থেকে intensity (0–10), priority, modality numeric degree এবং routine mental intensity selector সরানো হয়েছে; পুরোনো উত্তরের field labels ও রেকর্ড অপরিবর্তিত। রোগভিত্তিক চিকিৎসাগত গুরুত্বসম্পন্ন প্রশ্ন ও adaptive flow আলাদাভাবে review করতে হবে।
- প্রয়োজনীয় নির্বাচিত descriptive choice families-এ অনুপস্থিত Other যোগ; Other নির্বাচন করলে multiline field; General ও V10-specific প্রশ্নের বিদ্যমান free text-এর duplicate UI প্রতিরোধ। সকল ১৯০ রোগের পৃথক audit এখনো সম্পন্ন নয়।
- প্রতি পর্বের স্থায়িত্ব ও বিশেষ/অস্বাভাবিক লক্ষণের optional text fields।
- চারটি AI-এর common Homeopathic Master Instruction এবং legacy Gemini handoff-এর instruction: ১৫টি ঐতিহাসিক গ্রন্থ, মিল-অমিল, যাচাইযোগ্য উৎস, কোনো বানানো স্কোর নয়, কোনো রোগী-নির্দিষ্ট ওষুধ নির্বাচন বা স্বয়ংক্রিয় prescription নয়। Legacy Gemini copy/share-এর আগে consent confirmation। মুক্ত লেখার শনাক্তকারী তথ্য ডাক্তারকে পরীক্ষা করতে হবে।
- স্থানীয় Doctor Case Inbox-এর active list collapse, ২০টি করে pagination, 320px scroll, কেস খুললে collapse বন্ধ। Global/archive search-এ রেকর্ডকৃত রোগের নাম অন্তর্ভুক্ত। বর্তমান পৃথক Online Inbox API বা server pagination পরিবর্তিত হয়নি।
- অসমাপ্ত medicine row এবং treatment-entry Trash action-এ confirmation। বিদ্যমান recovery action অক্ষত। কোনো automatic purge বা permanent delete যোগ হয়নি।
- Service worker cache revision এবং package version update।

## যাচাই
- npm test: ১৮৬ পাস, ০ ব্যর্থ (১৮২ পূর্ববর্তী + ৪ নতুন; cache revision-সংক্রান্ত পুরোনো test প্রত্যাশা আপডেট করা হয়েছে)।
- Controller transpile ও JS syntax check সফল। React/Vite full build ব্যর্থ হয়েছে: এই পরিবেশে React/Vite dependency নেই এবং GitHub/network পাওয়া যাচ্ছে না। Full typecheck, বাস্তব browser/Android, live database, online/offline sync, production security বা performance test সম্পন্ন হয়নি।
- মূল ZIP-এর ৩৫৭ ফাইল অক্ষত আছে অর্থাৎ কোনো ফাইল বাদ যায়নি। ৪৫ protected ফাইল byte-for-byte একই; ১৫টি original file পরিবর্তিত। বিস্তারিত V6_PHASE1_PRESERVATION.txt। কোনো রোগীর বাস্তব ডেটাবেজে প্রবেশ বা পরিবর্তন হয়নি।

## বাকি কাজ
1. বর্তমান GitHub main-এর সঙ্গে তুলনা, বিশেষ করে live fixes ও নতুন changes; আগে backup।
2. Preview branch-এ npm install এবং npm run verify। build/test ব্যর্থ হলে deploy নয়।
3. সব ১৯০ রোগের question/answer audit, remaining adaptive numeric intensity question ও প্রাসঙ্গিক clinical safety review, Other round-trip test।
4. পূর্ণ dashboard redesign, ছয়টি coordinated collapse, online inbox pagination/search, patient timeline, filter, AI report storage ও scoped Delete/Restore, versioned prescription, secure backup/restore ও audit log।
5. বাস্তব মোবাইল UX, authenticated/anonymous access tests, duplicate submit/sync, encrypted storage, RLS ও restoration tests এবং synthetic 3000–10000 case performance।
6. Preview যাচাই ও অনুমোদনের আগে main merge বা live database migration করবেন না। বাস্তব রোগীর তথ্য দিয়ে পরীক্ষা করবেন না।

## Preview-তে build command (Node 22.16+)
```
npm install
npm run verify
```
বর্তমান main-এর কোনো ফাইল অন্ধভাবে প্রতিস্থাপন নয়। বর্তমান URL, QR, PWA identity ও database schema একই রাখা হয়েছে source-level এ; live parity এখনো যাচাই করা হয়নি।
