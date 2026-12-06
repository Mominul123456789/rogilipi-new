# Rogilipi V10.18.0 — TXT-first + এক-ক্লিক Medicine Analysis

## বাস্তবে নতুন কী হয়েছে

1. TXT/Markdown বই Upload করলে পৃষ্ঠার Index আগের মতো IndexedDB-তে তৈরি হয়; `--- PAGE 12 ---` জাতীয় Delimiter-এর ছাপা পৃষ্ঠা নম্বর এখন অক্ষত রাখা হয়।
2. TXT/MD Import-এর সঙ্গে **স্পষ্টভাবে Label-যুক্ত Entity/Relation** (`Remedy: X | Symptom: Y`, `Rubric: X | Remedy: Y | Grade: N | Scale: ...` ইত্যাদি) থেকে স্বয়ংক্রিয়ভাবে **Pending Review** Candidate Queue তৈরি হয়। অচেনা সাধারণ গদ্যের সব Relation এটি বোঝে না।
3. Case Taking Page-এ একটি **Auto Medicine Analysis** বাটন; রোগীর কেসের পরিচয়বিহীন সংগৃহীত তথ্য Accepted Source Entity/Relations-এর সঙ্গে স্থানীয়ভাবে মেলায়।
4. Prescription Page-এ একই Engine দিয়ে বর্তমান Patient-এর Case Answer থেকে **Auto Medicine Analysis** করা যায়। চিকিৎসক নির্বাচিত Remedy-র **নাম** বিদ্যমান Draft Candidate প্রবাহে পাঠাতে পারেন; Potency/Dose/Duration নিজে থেকে বসবে না।
5. ফলাফলে বই, লেখক, সংস্করণ, পৃষ্ঠা, মূল উদ্ধৃতি, কত Case Fact-এর সঙ্গে সম্পর্ক পাওয়া গেল, এবং এই বইয়ের সম্পর্কের বাইরে থাকা Case Fact আলাদা দেখা যায়। **সর্বাধিক Source Match আগে দেখা** কোনো চিকিৎসাগত সফলতার র‍্যাঙ্কিং নয়।

## TXT-এর নমুনা কাঠামো (উদাহরণ; চিকিৎসাগত সত্য হিসেবে ব্যবহার করবেন না)

```text
--- PAGE 12 ---
Remedy: Example remedy | Symptom: Throbbing headache
Remedy: Example remedy | Symptom: Thirst
--- PAGE 13 ---
Rubric: Head - Pain | Remedy: Example remedy | Grade: 2 | Scale: Example book grade 1-3
```

এখানে "Example remedy" **ডেমো লেবেল**। আসল বইয়ের সত্যিকারের লাইন ও পৃষ্ঠা ব্যবহার করবেন; নিজের থেকে অপ্রমাণিত চিকিৎসা-সম্পর্ক তৈরি করবেন না।

## গুরুত্বপূর্ণ ব্যবহারের নিয়ম

- Knowledge Center → TXT/MD Upload → Index + Pending Candidate Auto-Queue → Source Page Check → Clinician accepts Entity/Relation → Case/Prescription থেকে এক-ক্লিক Evidence Comparison।
- রোগীর পরিচয় Third-party AI-তে পাঠানো হয় না; এই নতুন Engine স্থানীয় JS/IndexedDB-তে চলে।
- Plain TXT-এর সব প্রাকৃতিক ভাষার Clinical Meaning, OCR, সম্পূর্ণ Materia Medica শিখে নেওয়া, বা বিভিন্ন বইয়ের Grade একসঙ্গে যুক্ত করার ক্ষমতা নেই।
- **লাইভ Deploy করা হয়নি।** এটা আগে থেকে সংরক্ষিত রোগীর তথ্যের Cloud Sync নয়, এবং Full Production Security Audit নয়।

## পরবর্তী কাজ

বড় TXT বইয়ের Sample Corpus নিয়ে Source Review-এর প্রয়োজনীয় UI উন্নয়ন, বাস্তব browser IndexedDB E2E, Doctor Authentication audit, নিরাপদ Multi-device Cloud Sync, full corpus, Android APK, Production deployment।
