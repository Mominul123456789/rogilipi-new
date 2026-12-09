# রোগীলিপি V6 — Royal Premium AI Edition (পরীক্ষাধীন)

ভিত্তি: RogiLipi_V6_Book_Free_Preview.zip। এই সংস্করণে নতুন ২২টি ২৫৬×২৫৬ WebP মেডিকেল আইকন ও দুটি decorative asset, dark emerald category UI, gold accents, compact hero/flow, landing ও Rx styling যুক্ত। ২৫৬ পিক্সেল আইকনগুলো 3D-style illustration, প্রকৃত 3D model বা প্রতিটি Full HD asset নয়।

## কার্যক্রম
- ১৯০টি রোগ এবং ২২টি ক্যাটাগরি, মূল প্রশ্নব্যাংক, original category-images, manifest, URL ও SQL schema অক্ষত।
- Prescription Workspace-এ ছয়টি collapsible panel; AI রিপোর্ট পেস্ট, উৎস নির্বাচন, পাসফ্রেজে স্থানীয় AES-GCM encrypted storage, unlock/lock, তুলনা, confirmed trash ও restore-এর কোড। চারটি বাহ্যিক AI-এর handoff বজায় রয়েছে। কোনো স্বয়ংক্রিয় ওষুধ নির্বাচন নেই।
- AI রিপোর্টের archive আলাদা, patient এবং Rx record অনুযায়ী scoped; বর্তমান Rx Backup/Cloud Sync-এ অন্তর্ভুক্ত নয়। পাসফ্রেজ হারালে খুলবে না। রোগীর সম্মতি নিয়ে পরিচয়বিহীন রিপোর্ট ব্যবহার করুন। চিকিৎসাগত তথ্য বাস্তব ব্যবহারের আগে পূর্ণ security audit প্রয়োজন।

## পরীক্ষা
- ৯১/৯১ Node automated tests (নতুন design ও report source checks, বিদ্যমান crypto helper পরীক্ষা)।
- Chromium-এ actual HTML/CSS + legacy controllers (React bundle নয়): category open/close, 190 diseases, search, custom disease, visible Submit, six Rx collapse, 320–820px horizontal overflow test। Submit বাস্তবে server-এ পাঠানো হয়নি।
- Doctor home screenshot static, Prescription screenshot fallback।
- পূর্ণ React build চেষ্টা করা হয়েছে, কিন্তু react/react-dom/types ও npm dependencies বর্তমান পরিবেশে নেই। নতুন AI report UI/crypto end-to-end, live authentication, database, online/offline sync, backup, generalized clinical question audit এবং security/clinical review এখনো বাকি।
- পুরোনো ZIP এবং live site অপরিবর্তিত। কোনো real patient data ব্যবহৃত হয়নি। সরাসরি main branch-এ deploy করবেন না; GitHub/Netlify preview-তে build, test এবং যাচাই করুন।
