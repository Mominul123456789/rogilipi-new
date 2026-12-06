# Rogilipi V10.23 — One-click Book Analysis

## আপনার কাজ

১. একই Rogilipi Knowledge Center-এ নিজের JSON বই একবার আপলোড করুন (মূলত `chapters[]`-ভিত্তিক structured JSON, অথবা `pages[]` Page JSON)।
২. Case Taking-এর পর বা Prescription Page-এ **বই দিয়ে বিশ্লেষণ** চাপুন।
৩. একই লোকাল Knowledge Base থেকে কেসের লক্ষণ অনুযায়ী বইয়ের বর্ণনার তুলনা দেখুন।

**কোনো Version ID, আলাদা Structured JSON বা প্রতিটি Pending Relation-এ Accept চাপার দরকার নেই**—`chapters[]` বইয়ে স্পষ্ট Remedy–Symptom/Modality তালিকা থাকলে।

## ফল কীভাবে দেখা যাবে

- Structured সম্পর্ক মিললে বই/সংস্করণ/উৎস-উদ্ধৃতি, মেলা ও না-মেলা কেস-তথ্য দেখাবে।
- Pending সম্পর্কের পাশে **চিকিৎসক এখনো যাচাই করেননি** লেখা থাকবে। Reject করা তথ্য কখনো আসবে না।
- কেবল Page JSON/TXT-এ অসংগঠিত পাঠ থাকলে সরাসরি বইয়ের প্রাসঙ্গিক উদ্ধৃতি দেখানো যাবে; **উৎস থেকে Remedy সম্পর্ক নির্ভরযোগ্যভাবে না পাওয়া গেলে Remedy নাম অনুমান করা হবে না**।
- আগের Accepted-only Repertory এবং Materia Medica Clinical Review-ভিত্তিক মডিউল অক্ষত।
- সম্পূর্ণ Analysis স্থানীয় IndexedDB-তে চলবে; Direct AI API লাগবে না।

## সতর্কতা ও সীমাবদ্ধতা

- এখানে Historical Materia Medica-র বক্তব্য পাঠগতভাবে তুলনা করা হয়; এটি ওষুধের কার্যকারিতা, নিরাপত্তা, diagnosis বা চিকিৎসা নির্ধারণের প্রমাণ নয়।
- PDF বা Image শুধু আপলোড হলে যদি Text Extraction/Index তৈরি না হয়, তখন সেখান থেকে কিছু খোঁজা যাবে না। JSON বইয়ের জন্য এটি প্রস্তুত।
- সব JSON Schema নিজে থেকে বোঝা যাবে না; বিশেষত অপরিচিত Nested Object বা অস্পষ্ট অনুচ্ছেদের জন্য সম্পর্ক নির্ভরযোগ্যভাবে তৈরি নাও হতে পারে।
- App নিজে Prescription-এর Medicine, Potency বা Dose বদলাবে না।
- Browser Site Data মুছবেন না। গুরুত্বপূর্ণ বই ও বাস্তব রোগীর তথ্যের জন্য Backup রাখুন।
