# Rogilipi V10.18.2 — Book List Repair

## সমস্যাটি
কিছু Browser/ডেটা অবস্থায় **সংরক্ষিত বই ও সংস্করণ** অংশে “এখনো কোনো বই নেই” দেখা যায়, যদিও Indexed Book Version History ও Source Pages আগের মতো সংরক্ষিত থাকে। V10.18.2 অনুপস্থিত Books Catalog Metadata শনাক্ত এবং ঐচ্ছিকভাবে মেরামতের ব্যবস্থা যোগ করেছে।

## নতুন ব্যবস্থা
- `books` তালিকার সঙ্গে `bookVersions` ও `knowledge` IndexedDB Record মিলিয়ে দেখা হয়।
- মূল বইয়ের তালিকা রেকর্ড অনুপস্থিত হলেও প্রকৃত Source Version এবং Indexed Pages থাকলে বইয়ের নাম/সংস্করণ দেখানো হয়।
- **বইয়ের তালিকা ঠিক করুন** বাটনে চাপলে Version + Indexed Pages থেকে শুধু অনুপস্থিত Book Metadata Record ফেরত আসে।
- বিদ্যমান Book Record কখনো overwrite করে না; Source Pages, Review Status, Clinical Relations, রোগীর Case Taking ও Prescription পরিবর্তন করে না।
- শুধু Version থাকলে কিন্তু Indexed Pages না থাকলে কোনো বানানো Book Record তৈরি করে না।
- রিকভারি করা Book Metadata মূল আপলোডকৃত PDF/TXT File Bytes পুনরুদ্ধার করতে পারে না।

## সীমা
এটি **Book List UI / Metadata Repair**, সম্পূর্ণ Integrity Repair নয়। Live User's IndexedDB এখানে সরাসরি দেখা যায়নি। আপনার Browser-এ সত্যিই অনুপস্থিত Book Metadata থাকলে বাটনটি দেখাবে। Database-এ অন্য সমস্যা থাকলে অতিরিক্ত যাচাই লাগবে।

## পরীক্ষা
- `npm test` — 245/245 Node Automated Tests pass.
- Local mobile Chromium UI mock: Version ও Source Pages থাকলে Missing Books Repair Button দেখা এবং ক্লিকে Book Catalog Card পুনরুদ্ধার — pass.
- বাস্তব Live Netlify-origin IndexedDB restore/refresh End-to-End এই পরিবেশে পরীক্ষা করা হয়নি।
