# Rogilipi V10.16.0 — Source-Verified Knowledge Graph & Safe Source Withdrawal

## V10.16-এর পরিবর্তন

### ১. Source Check প্রত্যাহারের পর স্বয়ংক্রিয় Review Rollback

- Knowledge Center-এর বই অনুসন্ধানে **উৎস যাচাই প্রত্যাহার (Review-এ ফেরত)** অপশন যুক্ত।
- আগে **Checked** করা কোনো বইয়ের পৃষ্ঠা `needs_check` করলে সেই পৃষ্ঠার **Accepted Entity**-গুলো `pending_review` হবে।
- ওই Entity-এর সঙ্গে সম্পর্কিত অন্য পৃষ্ঠায় উদ্ধৃত **Accepted Relation** এবং একই পৃষ্ঠার সরাসরি Accepted Relation-ও `pending_review` হবে।
- **একই IndexedDB transaction**-এর মধ্যে পৃষ্ঠা, Entity ও Relation-এর পরিবর্তন হবে। মাঝপথে ব্যর্থ হলে আংশিকভাবে পরিবর্তিত হওয়ার ঝুঁকি কমে।
- আগের reviewer-এর মূল উদ্ধৃতি, বই ও edition মুছে যায় না; `previousReviewStatus`, `reviewInvalidatedAt` ও `reviewInvalidationReason`-এ ইতিহাস রাখা হয়।
- পৃষ্ঠা আবার Checked করলেই ওই Entity/Relation স্বয়ংক্রিয়ভাবে Accepted হয় না; চিকিৎসককে আবার Review করতে হবে।

### ২. Entity Review প্রত্যাহারের পর Relation Rollback

- Accepted Entity `pending_review` বা `rejected` করলে তার incoming/outgoing Accepted Relation-গুলো পুনরায় Pending হবে।
- Relation গ্রহণের আগে from/to type অনুযায়ী relation direction-ও পরীক্ষা হয়।

### ৩. Source-Verified Knowledge Graph

- Knowledge Center → **V10.16 — Source-Verified Knowledge Graph**।
- Symptom, Rubric, Remedy, Modality ও অন্য supported Entity-এর নাম দিয়ে অনুসন্ধান।
- শুধু Accepted, একই source edition-এর এবং **Checked page + source quotation**-এ সমর্থিত Entity/Relation দেখানো হয়।
- প্রতিটি Result-এ বই, লেখক, সংস্করণ, পৃষ্ঠা ও মূল উদ্ধৃতি দেখায়।
- ভিন্ন বইয়ের সমনাম Entity আলাদা রাখা হয়; নতুন Remedy relation বা clinical inference তৈরি হয় না।
- Unchecked/missing/incorrect edition বা quote হলে পুরোনো Accepted row থাকলেও Graph তা বাদ দেয়।
- Graph **Read-only**; কোনো রোগীর রেকর্ড, বই বা Prescription বদলায় না।

### ৪. Import Collision Safety

- নতুন book edition/page সংরক্ষণের সময় IndexedDB `add()` ব্যবহার করা হয়।
- পুরোনো একই Version/Page ID পুনর্ব্যবহারের কারণে আগের Indexed/Reviewed তথ্য overwrite করার পরিবর্তে Transaction abort হবে।
- Book, Pages ও Version একই transaction-এ থাকে; অর্ধেক লেখা পড়ার ঝুঁকি কমে।

## আগের সুবিধা সংরক্ষিত

- ২২ Category / ১৯০ Condition Case Taking ও Smart Follow-up।
- Doctor Inbox, Patient Master, Bori/Liquid/LM Prescription Studio।
- যেকোনো সময় অনুমোদিত Prescription Delete এবং Trash/Restore; নতুন popup gate নেই।
- বাংলা/Banglish/English Search, Source Review Readiness, Integrity Audit এবং Backup Preflight।
- Case→Repertory→Materia Medica→Doctor-selected Draft Candidate Handoff।

## এই Release-এর সীমাবদ্ধতা

- নতুন UI Chromium Browser-এ **synthetic test data** দিয়ে পরীক্ষা করা হয়েছে।
- এই পরিবেশে Chromium Localhost/File Navigation প্রশাসনিকভাবে বন্ধ; বাস্তব IndexedDB Transaction End-to-End পরীক্ষা স্থানীয় Ubuntu/Chrome-এ চালাতে হবে।
- ২৫টি সম্পূর্ণ licensed বই, Secure Cloud Sync, multi-device production backend এবং Android APK এই ZIP-এ যোগ করা হয়নি।
- Graph source relationship দেখায়; কোনো চিকিৎসাগত effectiveness, diagnosis বা cure probability যাচাই করে না।

## পরীক্ষা

```bash
npm run build
npm test
python scripts/test-source-graph-v10-16.py
python scripts/test-real-indexeddb-v10-16.py --chromium /usr/bin/chromium
python scripts/test-browser-v10.py
```

`test-real-indexeddb-v10-16.py`-তে Browser navigation প্রয়োজন। অন্য tests সমর্থিত পরিবেশে চালানো যায়।
