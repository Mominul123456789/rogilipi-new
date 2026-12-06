# Rogilipi V10.11.0 — Explicit Source Relationship Extraction

## এই আপডেটে যা তৈরি হয়েছে

### Offline Symptom–Rubric–Remedy Relationship Scanner
- একই বইয়ের একই indexed পৃষ্ঠার **একটি মূল লাইনে স্পষ্টভাবে লেখা** দুইটি label-এর সম্পর্ক থেকে candidate শনাক্ত করতে পারে।
- পাঁচ ধরনের `relationType` সমর্থিত: `rubric_remedy`, `symptom_rubric`, `remedy_symptom`, `modality_remedy`, `remedy_differential`।
- ইংরেজি ও কয়েকটি স্পষ্ট বাংলা label গ্রহণ করে। Label ছাড়া সাধারণ গদ্য থেকে সম্পর্ক অনুমান করে না।
- `Grade` কেবল `rubric_remedy`-তে, এবং একই লাইনে `Scale` স্পষ্টভাবে থাকলে নেওয়া হয়। ভিন্ন গ্রেড-স্কেল মেশানো হয় না।
- বই, edition, source page ID, মুদ্রিত পৃষ্ঠা label, line number ও **হুবহু উৎস-উদ্ধৃতি** Candidate-এ থাকে।
- একই source line পুনরাবৃত্ত হলে scan-এ ডুপ্লিকেট সম্পর্ক দেখায় না।

### Clinician-controlled Preview, Selection, Review
- Knowledge Center → সংরক্ষিত বই → **সম্পর্ক শনাক্ত**।
- Candidate preview-তে উৎস ও উদ্ধৃতি দেখে পছন্দের সম্পর্ক টিক দিয়ে বেছে নেওয়া যায়।
- **Pending Review-তে যোগ করুন** ক্লিক না করলে কোনো সম্পর্ক import হয় না।
- Import করা Entity ও Relation প্রথমে `pending_review`; মূল পৃষ্ঠা Source Checked, দুই Endpoint Entity Accepted এবং Relation review না হলে তা Accepted হয় না।
- `Candidate JSON` ডাউনলোড করা যায়।

### Source-endpoint integrity
- একই নাম একাধিক পৃষ্ঠায়/উদ্ধৃতিতে থাকলে Relation → Entity linking এখন একই source page এবং quote-কে অগ্রাধিকার দেয়।
- সম্পর্কের ভুল `from/to` direction এবং বইয়ের Scale ছাড়া numeric grade Structured Import-এ প্রত্যাখ্যান করা হয়।
- V10.10-এর পূর্বের standalone Entity scanner relational line-কে ভুল করে একটি বড় Remedy name হিসেবে আর import করবে না।

## পুরোনো সুবিধা সংরক্ষিত
- ২২ category, ১৯০ problem, Case Taking, Adaptive Follow-up, Patient Master, Doctor Inbox।
- Case → Repertory → Materia Medica → চিকিৎসকের নির্বাচিত Candidate → Prescription Draft।
- Bori, Liquid, LM Studio এবং অনুমোদিত চিকিৎসকের **যেকোনো সময় Delete**, Trash/Restore।
- Versioned Knowledge Center, Chapter Map, Near-duplicate Review, OCR helper, backup/restore।

## ইচ্ছাকৃত সীমাবদ্ধতা
- এটি **Offline structured source-line scanner**, সম্পূর্ণ AI Book Understanding নয়। সাধারণ গদ্য, টেবিল, ভুল OCR এবং সম্পর্কের ইঙ্গিতপূর্ণ বাক্য থেকে সঠিক clinical relation নিশ্চিতভাবে উদ্ধার করতে পারে না।
- বইয়ের মূল লেখায় **ঠিক ওই রকম Label-সমৃদ্ধ সম্পর্কের line** না থাকলে ফল শূন্য হতে পারে। কোনো সম্পর্ক উদ্ভাবন করা হয় না।
- কোনো licensed book corpus এই ZIP-এ অন্তর্ভুক্ত করা হয়নি। নিজের ব্যবহারের অনুমোদিত বই আমদানি করতে হবে।
- রোগ নির্ণয়, Remedy-এর চিকিৎসাগত উপযোগিতা, Dose বা রোগমুক্তি এই ফিচার নির্ধারণ করে না।
- Cloud Sync, live AI credentials, multi-device data, production deployment এবং বাস্তব clinical corpus validation এখনো বাকি।
- UI regression test-এ mock Knowledge Engine ব্যবহার হয়েছে; বাস্তব IndexedDB/production deployment-এর পূর্ণ end-to-end test নয়।
