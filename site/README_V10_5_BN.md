# Rogilipi V10.5.0 — Cross-Condition Symptom Intelligence

## V10.5-এ যা নতুন

### ১. বিস্তৃত Symptom Dictionary
- বাংলা/ইংরেজি রোগীর বক্তব্য থেকে স্পষ্টভাবে বলা Sensation, Aggravation, Amelioration, Time, Frequency, Concomitants, Causation, Side ও Functional Impact-এর candidate suggestion।
- Physical General-এর নির্দিষ্ট phrase যেমন thermal intolerance, sweat ও appetite-সংক্রান্ত তথ্যও candidate হিসেবে ধরা হয়।
- রোগীর বক্তব্যের evidence clause সংরক্ষিত থাকে।
- Negated statement সাধারণত positive symptom হিসেবে ধরা হয় না; নির্দিষ্ট functional impairment ও intolerance phrase আলাদাভাবে পরিচালিত হয়।
- অপরিচিত complaint থেকেও কেবল স্পষ্ট ভাষাগত facet পাওয়া গেলে suggestion হয়; রোগের নাম/diagnosis অনুমান করা হয় না।

### ২. Patient-confirmed fact mapping
- নতুন generic facet প্রথমে suggestion হিসেবে থাকে।
- রোগী/চিকিৎসক UI-তে সঠিক বলে নিশ্চিত না করা পর্যন্ত এটি Case Taking answer বা প্রশ্ন-উত্তর পূর্ণ করার তথ্য নয়।
- নিশ্চিত হলে বিদ্যমান canonical Case Taking field-এর সঙ্গে map হয়, যেমন `generalSensation` → `feeling`, `generalAggravation` → `worsePopular`, `generalSide` → `place`।
- মূল বক্তব্য ও confirmation evidence আলাদা থাকে।

### ৩. নিশ্চিত লক্ষণ থেকে স্থানীয় বই অনুসন্ধান
- রোগী-নিশ্চিত symptom facet থেকে browser-local Knowledge Base-এ স্বয়ংক্রিয় search হয়।
- প্রাসঙ্গিক বইয়ের পৃষ্ঠা পাওয়া গেলে Case Taking প্যানেলে ফলের সংখ্যা দেখায়; চিকিৎসক খুলে মূল উদ্ধৃতি দেখতে পারেন।
- কোনো রোগীর পরিচয় বা Case data এই local search event থেকে নেটওয়ার্কে পাঠানো হয় না।

### ৪. Online AI schema support
- নতুন symptom-facet fields doctor-authenticated online follow-up endpoint-এর allowlist-এ যুক্ত।
- Remote AI বন্ধ থাকলে Offline Question Engine আগের মতো চালু থাকে।

## আগের সুবিধা রাখা হয়েছে
- V10.4 versioned Knowledge Base, book editions, source provenance, backup/restore, bilingual source search।
- ২২টি বিভাগ ও ১৯০টি রোগ/সমস্যা; existing Case Taking, Patient Master, Doctor Inbox, Prescription Studio, Delete/Restore, Copy/PDF/Share।

## QA
- `npm test`
- `python scripts/test-browser-v10.py`
- `python scripts/test-browser-v10-3.py`
- `python scripts/test-browser-symptom-v10-5.py`

## সীমাবদ্ধতা
- এটি conservative phrase-to-facet rule engine, পূর্ণ NLP বা diagnosis নয়। বাংলা উপভাষা, spelling variant বা complex negation ভুল ধরতে পারে; তাই suggestion confirm করতে হয়।
- নতুন facet নিজে থেকে রোগ নির্ণয় বা Remedy নির্বাচন করে না।
- Repertory rubric-to-remedy-grade database, full Materia Medica graph, clinically validated Remedy Comparison, production AI, Cloud Sync এখনো পরবর্তী ধাপ।
- Book source content আলাদাভাবে আপলোড ও ব্যবহারাধিকারের শর্ত মেনে যুক্ত করতে হবে।
