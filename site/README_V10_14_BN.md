# Rogilipi V10.14.0 — Source Integrity Audit & Extended Bilingual Search

## নতুন সুবিধা

### ১. Read-only Knowledge Integrity Audit
Knowledge Center → **V10.14 — Knowledge Integrity & Source Audit** → **Knowledge Integrity Audit চালান**।

এটি IndexedDB-তে রাখা Book, Version, Page, Structured Entity ও Relation-এর তথ্য পড়ে সম্ভাব্য অসংগতি দেখায়:
- কোনো Version-এর Book অনুপস্থিত;
- কোনো Page-এর Version অনুপস্থিত বা Book ID ভুল;
- Accepted Entity বা Relation-এর মূল Page/Edition অনুপস্থিত বা অমিল;
- মূল পৃষ্ঠার সঙ্গে Entity/Relation-এর Source Quote না মেলা;
- Accepted Entity/Relation-এর Source Page আগে যাচাই না হওয়া;
- Relation-এর From/To Entity অনুপস্থিত, ভুল Version, ভুল Relation Direction বা এখনো Accepted না হওয়া।

এই পরীক্ষা **read-only**। কোনো বই, Relation, রোগীর তথ্য বা Prescription সংশোধন, Merge বা Delete হয় না। Report-এ শুধু উৎস-রেকর্ডের পরিচিতি, সংখ্যা ও Error Code থাকে; পুরো বইয়ের লেখা বা রোগীর পরিচয় থাকে না। সমস্যাগুলো মানুষ যাচাই করে সমাধান করবেন। **Audit সবুজ হওয়া মানে চিকিৎসাগত সত্যতা প্রমাণ নয়।**

### ২. বাংলা–ইংরেজি–Banglish Clinical Search Hint
আগের ২২টি Lexical Concept-এর সঙ্গে আরও ১৮টি সাধারণ লক্ষণ/সমস্যার English search hint যোগ হয়েছে; মোট **৪০টি** curated search concept। যেমন: গলা ব্যথা, কানে ব্যথা, বুক ব্যথা, ঘন ঘন প্রস্রাব, হাত কাঁপা, ত্বকের র‍্যাশ। প্রতিটি hint শুধুই বইয়ের Accepted Entity খুঁজতে সাহায্য করে; কোনো নতুন Clinical Claim, Remedy Suggestion বা নিজে থেকে Relation তৈরি করে না।

### ৩. আলাদা Real IndexedDB E2E Test Script
`scripts/test-real-indexeddb-v10-14.py` দেওয়া হয়েছে। Ubuntu/Linux-এ Chromium localhost access করতে পারলে synthetic book দিয়ে প্রকৃত browser IndexedDB-তে Book Import, Page Persistence, Source Check, Structured Import, Review, Relation Acceptance, Audit, Backup ও Restore পরীক্ষা করা যাবে। এতে কোনো আসল রোগীর তথ্য ব্যবহার হয় না। **এই restricted execution environment-এ localhost navigation প্রশাসনিকভাবে Block হয়েছে; তাই এখানে real IndexedDB E2E সফল হয়েছে এমন দাবি করা যাচ্ছে না।**

## পুরোনো সুবিধা অক্ষত
- ২২ category, ১৯০ conditions, Case Taking ও Doctor Inbox।
- Repertory, Materia Medica Search, Case-to-Repertory Bridge ও Prescription candidate handoff।
- Bori, Liquid, LM Prescription Studio; Delete Anytime ও Trash/Restore।
- Versioned Book Library, OCR helper, audited import, duplicate/near-duplicate recognition, source-quoted aliases, Pending Review।

## সীমাবদ্ধতা
- Full licensed Materia Medica ও Repertory corpus এখনো ZIP-এ নেই। নিজের বৈধ বই আপলোড করতে হবে।
- OCR Quality ও Editorial Page Mapping যাচাই করতে হবে।
- Live Cloud Sync/Android APK, server-side encryption ও production deployment সম্পন্ন হয়নি।
- V10.14 UI Browser Test Mock Engine দিয়ে করা; Real IndexedDB E2E আলাদা স্থানীয় পরীক্ষা বাকি।

## পরীক্ষিত ফল
- **201/201 Node Automated Test পাস**।
- V10.14 Chromium Audit UI (mock engine) পাস; রিপোর্ট Export ও zero page errors।
- V10.13 Bilingual Review, V10.10 Book Knowledge UI, V10.12 Prose/Table, Case Taking/Prescription regression Browser smoke tests পাস।
- Real Chromium + IndexedDB E2E: **এই পরিবেশে blocked, pass নয়**।

## Test
```bash
npm run build
npm test
python scripts/test-v10-14-integrity-ui.py
python scripts/test-real-indexeddb-v10-14.py
python scripts/test-browser-v10.py
```
