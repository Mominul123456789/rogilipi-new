# রোগীলিপি V10.24 — Smart Patient Search + Short Copyable ID

V10.23-এর উপর ভিত্তি করে ছোট ও সীমিত পরিবর্তন। Case Taking, Medicine Library, Book Analysis, Prescription ও AI-এর মূল লজিক অপরিবর্তিত।

## নতুন সুবিধা
- **Patient Search** ও **Completed Archive**—প্রথমে ১০ জন, পরের/আগের ১০ জনের Pagination। Accordion শুরুতে বন্ধ।
- Patient Search-এ Case Inbox ও Prescription—একই মূল Patient ID-যুক্ত রেকর্ড একবার দেখায়; প্রেসক্রিপশন না থাকলেও জমা দেওয়া Case খোঁজা যায়।
- নাম, আংশিক নাম, ঠিকানা, বয়স, মোবাইল, বাংলা/ইংরেজি সংখ্যা, মূল বড় Patient ID, ছোট Smart Patient ID দিয়ে সার্চ। সাধারণ কয়েকটি বাংলা-ইংরেজি নামের বানানভেদও সমর্থিত; সব নামের phonetic equivalence দাবি করা হয় না।
- ১৬০ মিলিসেকেন্ডের debounce; রোগীর স্ট্যাটাস (সব/চলমান/সম্পন্ন) ও সর্বশেষ/পুরোনো সাজানো।
- ৭-অক্ষরের Smart ID: `RL-XXXXXXX`, নিরাপদ random generator ও স্থানীয় collision check; পুরোনো Patient ID হলো মূল key।
- এক ক্লিক Copy: Patient Search, Completed Archive, Prescription পরিচিতির অংশ, Doctor Inbox।
- Case Taking-এ একই মোবাইল নম্বরের সম্ভাব্য রোগীর non-blocking সতর্কতা; কোনো automatic merge নয়।
- RX JSON Backup-এ Smart ID map সংরক্ষণ ও import-এ conflict না থাকলে পুনরুদ্ধার।
- পুরোনো রোগীর Short ID Case Taking-এর Patient ID ঘরে দিলে বিদ্যমান মূল ID-তে resolve হয়, যদি একই ব্রাউজারে Master Record থাকে।

## সীমাবদ্ধতা ও নিরাপত্তা
- মূল Patient ID অপরিবর্তিত। দীর্ঘ ID এখনো Case Taking ও পেছনের ডেটা লিঙ্কে ব্যবহৃত হয়।
- Smart ID **শুধু একই origin/browser-এর মধ্যে ইউনিক করে সংরক্ষিত**। অফলাইন বহু ডিভাইসে একসঙ্গে বৈশ্বিক uniqueness ও cloud sync দাবি করা যায় না। কেন্দ্রীয় পরিষেবায় প্রকাশের আগে central ID registry দরকার।
- Performance: DOM-এ সর্বোচ্চ ১০ search result; তবুও browser localStorage-এর সব Case record search সময়ে পড়া হয়। বিপুল রোগীর জন্য IndexedDB/server indexed search প্রস্তাবিত, এই release-এ বাস্তবায়িত নয়।
- RX Backup Master Case/Report/Knowledge Center-এর পূর্ণ backup নয়। বিদ্যমান আলাদা backup/export পদক্ষেপও ব্যবহার করতে হবে।
- Browser Storage clear, অন্য browser বা domain ব্যবহারে আগের ডেটা বা Short ID নাও থাকতে পারে।
- প্রকৃত Android Chrome-এ V10.24 End-to-End পরীক্ষা এই পরিবেশে হয়নি। Deploy-এর আগে পূর্বের রোগীর তথ্য দিয়ে পরীক্ষামূলক যাচাই জরুরি।

## যেগুলো বদলায়নি
- Case Taking প্রশ্নব্যাংক ও Doctor Inbox-এর submit flow।
- Prescription এন্ট্রি/ফাইনালাইজ/সংশোধন/মুছে ফেলার বিধি।
- Book Analysis, Book Upload, AI ও Knowledge Center-এর মূল ফিচার।
- পুরোনো Patient ID ও সব মেডিক্যাল রেকর্ড।
