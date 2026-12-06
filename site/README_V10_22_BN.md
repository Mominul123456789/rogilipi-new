# Rogilipi V10.22.0 — Smart Clean UI & Safe Case Exit

এই সংস্করণ V10.21-এর সম্পূর্ণ Source-এর উপর নির্মিত। পুরোনো Case Taking প্রশ্নব্যাংক, Doctor Inbox/Patient Master, Prescription-এর Bori/Liquid/LM, Copy/PDF/Share, Book-based ও Direct AI-এর কার্যকারিতা রাখা হয়েছে।

## পরিবর্তন

- **Case Taking:** Android Browser Back / Back Gesture / Escape / ফর্মের × / পপআপের বাইরের অংশে চাপলে একবার ছোট *“কেস টেকিং থেকে বের হতে চান?”* Confirmation। না বললে তথ্যসহ একই পেজ; হ্যাঁ বললে Draft Save-এর আগের নিয়ম বজায় রেখে মূল Case Page। Android Browser Back বোঝার জন্য একই URL-এর একটি modal-only History Entry ব্যবহৃত।
- **কমপ্যাক্ট স্থায়ী বাটন:** Case Wizard-এর নিচে `↗ ডক্টর ইনবক্সে পাঠান`, পাশেই `সারাংশ`। মোবাইল Safe Area ও স্ক্রলিং বিবেচনা করে CSS।
- **ইনবক্স যাচাই:** রোগীর নাম অথবা ID, প্রধান অভিযোগ/নির্বাচিত সমস্যা এবং কমপক্ষে একটি প্রকৃত ক্লিনিক্যাল উত্তর চাইবে। অসম্পূর্ণ কিন্তু তথ্যপূর্ণ Case অনুমোদিত। সফল জমা দেওয়ার সময় একাধিক ট্যাপে Duplicate Submit প্রতিরোধ। সফল জমা ছাড়া Success Message দেখাবে না।
- **Prescription:** প্রচারমূলক/version banner, বড় বড় helper texts বাদ; Copy/PDF/Share-এর Preview Tools `<details>`-এ। মূল ফাংশন ও edit/delete/restore রাখা হয়েছে।
- **Medicine Analysis:** Direct AI ও Book-based তুলনায় বড় ব্যাখ্যা গুটিয়ে Information section-এ; Consent, Safety এবং Source Evidence অপরিবর্তিত।

## গুরুত্বপূর্ণ সীমাবদ্ধতা

- Browser Draft Save নির্ভর করে IndexedDB, ব্রাউজারের অনুমতি ও ফাঁকা জায়গার উপর; **Exit Confirmation স্বয়ংক্রিয় Backup-এর নিশ্চয়তা নয়**। বাস্তব রোগীর তথ্য থাকলে নিরাপদ Backup প্রয়োজন।
- এই Static ZIP-এ Server Function নেই। Direct AI চালাতে Complete Source Netlify Functions Deploy ও Environment Secret প্রয়োজন। API Key এই ZIP-এ দেবেন না।
- ঐতিহাসিক হোমিওপ্যাথিক লক্ষণ-তুলনা চিকিৎসার কার্যকারিতা প্রমাণ করে না, জরুরি চিকিৎসার বিকল্প নয়।
