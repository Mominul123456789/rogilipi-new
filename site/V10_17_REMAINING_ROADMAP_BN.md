# Rogilipi — পূর্ণাঙ্গ হওয়ার বাকি কাজ (V10.17 ভিত্তিক)

## বর্তমান বাস্তব অবস্থা

V10.17-এ Case Taking, Doctor Inbox, Repertory/Materia Medica source lookup, candidate review, prescription UI এবং local IndexedDB Knowledge Library-এর foundation আছে। PDF/DOCX/EPUB-এর মূল ফাইল সংরক্ষণ হয়, কিন্তু সরাসরি PDF-to-searchable text/OCR **হয় না**; Local Python Helper দিয়ে Page JSON তৈরি করতে হয়। V10.17 সেই JSON-কে সঠিক মূল PDF-এর সঙ্গে SHA-256 দিয়ে যুক্ত করে। Full licensed book corpus, cloud sync, Android APK ও live deployment বাকি।

## সম্পূর্ণ করতে ছয়টি বড় কাজ (version count বা নির্দিষ্ট সময়ের প্রতিশ্রুতি নয়)

### কাজ ১ — One-step File Ingestion
- Android/desktop Browser-এ সরাসরি text PDF, scan PDF, DOCX/EPUB parsing/OCR, progress, retry, cancel, chunked processing।
- Printed page label, edition, original PDF hash ও image/table provenance।
- Acceptance: ১০টি পৃথক representative PDF/DOCX (স্ক্যান, দুই ভাষা, টেবিল, বড় বই) Import করে নির্ভরযোগ্য Page Search হয়; ভুল/অসম্পূর্ণ extraction স্পষ্টভাবে দেখায়।

### কাজ ২ — Licensed Source Corpus ও যাচাই
- বৈধ অনুমতি থাকা প্রাথমিক ২৫টি বই/সংস্করণ সংগ্রহ, document quality control, duplicate conflict review।
- Acceptance: অন্তর্ভুক্ত প্রতিটি বইয়ের title/author/edition, page count, origin, quote check log ও source re-verification complete।

### কাজ ৩ — Clinician-Reviewed Knowledge Graph
- PDF table/rubric grade extraction, paragraph relations, বাংলা/ইংরেজি clinical terms, synonyms, source conflict tracking।
- Human review dashboard with provenance. Unsupported inference must stay Pending.
- Acceptance: পূর্বনির্ধারিত positive এবং negative test cases দিয়ে rubric/remedy relation acceptance এবং revocation validated।

### কাজ ৪ — End-to-end Doctor Workflow
- Case-taking full answers, dynamic questions, source evidence, rubric selection, Materia Medica comparison, safe Rx draft handoff, follow-up.
- Copy/Export এবং Delete Anytime/Restore without extra confirmation dialogs per authorization policy; ensure authorized audit and lawful retention.
- Acceptance: প্রতিটি Workflow-এর realistic clinic UAT, historical entries preserved।

### কাজ ৫ — Secure Patient Database ও Cloud Sync
- Server-backed roles (Owner/Doctor/Assistant), audit logs, lawful retention, encryption, device-specific sessions, offline sync/merge, backups, data-loss recovery।
- Acceptance: two-device isolation/access/recovery, network failure and key rotation tests, privacy review।

### কাজ ৬ — Production & Android Delivery
- Full real browser IndexedDB tests and data migrations, stress/storage quota tests, backup restoration, Netlify/Firebase configuration, Android signed APK and version upgrades.
- Acceptance: real-phone and desktop QA, rollback package, domain integration, release monitoring.

## গুরুত্বপূর্ণ সীমা

- ছয়টি বিভাগ মানে ঠিক ছয়টি ক্ষুদ্র Update নয়; প্রয়োজন অনুসারে একাধিক রিলিজ লাগতে পারে।
- Books are copyright-sensitive: upload only owned/authorized content; do not bundle commercial textbooks without a license.
- SHA-256 only establishes file identity. It does not verify extracted text, page location, remedy relationship, clinical correctness or treatment outcomes.
- Browser-local patient/clinical data is not a substitute for secure production EHR.

## সবচেয়ে প্রয়োজনীয় পরবর্তী Input

একটি ব্যবহার-অনুমোদিত **বাস্তব PDF বই** (preferably 10–30 pages sample) ও তার edition/source detail দিয়ে end-to-end source validation শুরু করা যাবে। এটি ChatGPT-তে দিলে conversion QA করা সম্ভব; Live App-এ ব্যবহারের আগে আপনাকে generated Page JSON Import এবং doctor review করতে হবে।
