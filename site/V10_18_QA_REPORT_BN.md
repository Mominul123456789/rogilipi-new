# Rogilipi V10.18.0 — QA Report (20 November 2026)

## বাস্তবে পরিবর্তিত

- নতুন `book-library/auto-medicine.js`: রোগীর পরিচয় ছাড়া কেসের লক্ষণ নিয়ে Accepted, Source-version-consistent Symptom–Remedy, Modality–Remedy এবং Symptom–Rubric–Remedy Relation খোঁজে। এটি clinical efficacy score নয়; শুধু বইভিত্তিক matching coverage।
- `case/index.html` + `case/case-repertory-bridge.js`: Case Taking-এ One-click Auto Medicine Analysis এবং clinician-selected Candidate Stage।
- `prescription/index.html`: একই Auto Medicine Engine; বর্তমান রোগীর কেস থেকে বিশ্লেষণ এবং বিদ্যমান Candidate Review-তে পাঠানো। কোনো Dose/Potency স্বয়ংক্রিয়ভাবে বসে না।
- `book-library/library.js`: TXT/MD বইয়ের `--- PAGE N ---` Source Page Label সংরক্ষণ ও স্পষ্ট source-line Relation/Entity-কে স্বয়ংক্রিয়ভাবে Pending Review-তে পাঠানো।
- `book-library/index.html`: TXT-first Quick Start উদাহরণ।

## পরীক্ষার ফল

| Test | ফল | নোট |
|---|---|---|
| `npm test` (Node automated) | **238/238 পাস** | ৮টি নতুন V10.18 পরীক্ষা সহ সম্পূর্ণ suite |
| `scripts/test-txt-first-v10-18.py` | **পাস** | Synthetic TXT Import, পৃষ্ঠা 12/13, ২টি Pending Relation; Mock storage/engine |
| `scripts/test-auto-medicine-v10-18.py` | **পাস** | Case ও Prescription দুই UI, Bengali symptom, cited Remedy, selection-only handoff, zero browser errors; Mock Knowledge Engine |
| `scripts/test-case-repertory-v10-7.py` | **পাস** | আগের Repertory bridge workflow |
| `scripts/test-browser-v10.py` | **পাস** | ১৯০ condition intake, Doctor Inbox, existing Prescription, Create/Delete/Restore; mocks |
| `node --check` | **পাস** | নতুন ও পরিবর্তিত JS Syntax |
| ZIP testzip, SHA-256 | **পাস (release packaging)** | Source & Static ZIP অক্ষত |

## যেগুলো দাবি করা যাবে না

- arbitrary Natural-language TXT থেকে শতভাগ স্বয়ংক্রিয় ও নির্ভুল Clinical Relations শেখা; কেবল source line candidate parser আছে।
- Source Check/Clinician Acceptance ছাড়াই Raw TXT-কে clinical verified relation হিসেবে ব্যবহার করা।
- এই পরিবেশে বাস্তব Browser IndexedDB-তে পূর্ণ Import → Reload → Accept → Prescription E2E সম্পন্ন হওয়ার দাবি। নতুন Browser UI tests-এর Knowledge Engine/Storage পরীক্ষার উদ্দেশ্যে **mock** ছিল।
- পূর্ণ ২৫টি বই bundled, Android APK, secure cloud sync, production deployment, comprehensive clinical validity assessment।

## নিরাপত্তা বৈশিষ্ট্য

- পরিচয় (name, patient ID, phone, address) ইনপুট থেকে বাদ দেওয়া হয়; কোনো নতুন network request নেই।
- `reviewStatus !== accepted` অথবা source version mismatch হলে Relation বিশ্লেষণে যায় না।
- HTML-এ বইয়ের উদ্ধৃতি ও রোগীর লেখা escape হয়।
- Data source unavailable হলে কোনো Remedy তৈরি করে দেখানো হয় না।
- চিকিৎসক নির্বাচন ছাড়া কোনো Remedy Draft-এ যায় না; নির্বাচন হলেও শুধু নাম, কখনো Potency/Dose/Duration নয়।

## Deployment সতর্কতা

রোগীর তথ্য ও Knowledge Backup নিয়ে পরীক্ষামূলক Staging-এ Deploy করুন। প্রকৃত অনুমোদিত TXT বইয়ের উৎস-পৃষ্ঠা ও Doctor Review যাচাই ছাড়া Production-এ নির্ভর করবেন না।
