# RogiLipi — Master Book নাম ও উৎস-সূচি সংশোধন

আগের Relation & Context Update-এর রোগী সংরক্ষণ, কেস ফর্ম, নিরাপত্তা, বিশ্লেষণ ও মূল corpus অপরিবর্তিত। Book Library-এর বিদ্যমান Master Book বিভাগের নিচে ভাঁজ করা একটি নাম ও উৎস-সূচি যুক্ত হয়েছে।

## সরাসরি উৎস-পরীক্ষা
- মূল `34030180R.pdf` SHA-256 আগের Boericke JSON-এর ঘোষিত উৎসের সঙ্গে মেলে। Poppler `pdftotext -layout` দিয়ে PDF পৃষ্ঠা 15–702 পুনরায় সংগ্রহ করা হয়েছে। JSON-এর 658/658 শিরোনাম নিজ নিজ পৃষ্ঠা ও লাইনে (whitespace/case normalization সহ) মেলে। একই পৃষ্ঠায় একাধিক শিরোনাম পৃথক রাখা হয়েছে। এটি পাঠ্যস্তরের মিল; প্রতিটি স্ক্যানের দৃশ্যগত যাচাই নয়।
- অন্য বইয়ের বিদ্যমান text-concordant dictionary/chapter records এবং running-header audit যুক্ত করে মোট 876 normalized spelling groups, 2673 source links; পাঁচটি বইতে শিরোনাম/নাম-সংযোগ আছে। অন্যান্য বইয়ের পুরো পাঠ্য মূল corpus-এ আগের মতোই থাকে।
- Boericke PDF 1041–1056 থেকে 1295 Latin-index candidate entries উদ্ধার হয়েছে। এগুলোতে alias, abbreviation, subordinate entry এবং OCR ত্রুটি থাকতে পারে। এগুলো পৃথক mode-এ থাকে এবং 658 বা 876-এর সঙ্গে যোগ করা হয় না। কলাম parsing অসম্পূর্ণ হতে পারে; প্রত্যেক entry পুনরায় যাচাই করা দরকার।
- একই normalized spelling group করা হয়েছে; সম্ভাব্য সমার্থক নাম স্বয়ংক্রিয়ভাবে একীভূত করা হয়নি। তাই প্রকৃত স্বতন্ত্র মেডিসিনের সংখ্যা এখনও জানা নেই। পরবর্তী শনাক্ত heading-এর boundary কেবল অনুসন্ধান সহায়ক, পূর্ণ অধ্যায়ের নিশ্চিত শেষ নয়।

## ব্যবহার
Admin login → Book Library → Master Book — মেডিসিন নাম ও উৎস-সূচি খুলুন → নাম লিখুন অথবা বই নির্বাচন করুন। নাম খুললে উৎস, পৃষ্ঠা ও শিরোনাম দেখা যাবে। Boericke Latin index mode-এ নির্দেশিত মুদ্রিত পৃষ্ঠাও থাকবে। কোনো রোগীর তথ্য লাগে না। নতুন ক্যাটালগ সার্ভারের বিদ্যমান admin gate-এর আওতায়।

## পরীক্ষা ও সীমাবদ্ধতা
`node --check site/master-engine/name-catalog.js` এবং `node --test tests/*.test.cjs tests/security.test.mjs`: 75/75 tests passed (71 existing, 4 new). পরীক্ষার ফল `tests/name-catalog-results.txt`। `tests/build-name-catalog.py` দিয়ে উৎস থাকলে পুনর্নির্মাণযোগ্য। পূর্ণ browser/deploy test হয়নি।

ক্যাটালগ সম্প্রসারণ মানে স্বয়ংক্রিয় মেডিসিন নির্বাচন নয়। আগের active comparison attribution পরিবর্তন করা হয়নি; 173 নামের প্রাথমিক chapter-based comparison সীমা এই আপডেটে দূর হয়নি। দশ বইয়ের সব সম্পর্ক যাচাই বা নতুন বইয়ের পূর্ণ নাম-ক্যাটালগ integration সম্পন্ন নয়। চিকিৎসা নির্বাচন করার জন্য যাচাইকৃত নয়। এই আপডেট শুধু পূর্ণতর ঐতিহাসিক নাম ও উৎস অনুসন্ধান।
