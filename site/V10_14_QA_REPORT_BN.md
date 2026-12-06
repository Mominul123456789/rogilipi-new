# Rogilipi V10.14.0 — QA Report (বাংলা)

## পরীক্ষার ফলাফল
- `npm run build` সফল।
- `npm test` **২০১/২০১ Node Automated Tests পাস**।
- নতুন V10.14 Source Integrity Audit Node Tests **৬/৬ পাস**।
- Chromium `scripts/test-v10-14-integrity-ui.py` পাস (mock Knowledge Engine): Audit Trigger, Error Display, Metadata JSON Export, Browser JavaScript Errors ০।
- Chromium V10.13 Bilingual Review, V10.10 Chapter Map & Candidate Workflow, V10.12 Prose/Table Candidate Review—সবগুলো UI smoke test পাস (mock engine)।
- Chromium Existing Case Taking (১৯০ condition), Doctor Inbox, Repertory Candidate, Prescription Studio, Delete/Restore ও Home Regression Smoke Test পাস; page errors ০।

## কী পরীক্ষা হয়েছে
- Book → Version → Page → Entity → Relation-এর উৎসগত Integrity Audit।
- অনুপস্থিত Page/Book/Version, ভুল Edition, Quote mismatch, unchecked accepted source, ভুল relation direction ও unaccepted endpoint detection।
- Pending/unverified candidate-কে automatic accepted বা invalid clinical claim হিসেবে ভুল চিহ্নিত না করা।
- Audit read-only, source corpus অপরিবর্তিত থাকে এবং report-এ Book Quote/Patient Identity থাকে না।
- বেশি error থাকলেও report detail capped; total errors গণনা ঠিক থাকে।
- ৪০ curated Bengali-English-Banglish lexical search concepts।

## Real IndexedDB Browser Integration: যাচাই অসম্পূর্ণ
`scripts/test-real-indexeddb-v10-14.py` তৈরি হয়েছে; এটি প্রকৃত Chromium IndexedDB-তে synthetic Book Import → Page Persistence → Structured Import → Source Check → Review/Relation Acceptance → Audit → Backup → Restore পরীক্ষা করার জন্য। কিন্তু এই execution environment-এ `http://127.0.0.1` navigation `net::ERR_BLOCKED_BY_ADMINISTRATOR` হয়েছে। **তাই বাস্তব Browser IndexedDB E2E Test পাস হয়েছে বলে দাবি করা যাচ্ছে না।** Restricted environment-এর বাইরে Ubuntu Chromium-এ এটি চালাতে হবে।

## সীমাবদ্ধতা
- Full licensed Materia Medica/Repertory corpus অন্তর্ভুক্ত নয়।
- OCR/পৃষ্ঠা নম্বর/উদ্ধৃতি চিকিৎসককে মূল বইয়ের সঙ্গে যাচাই করতে হবে।
- এই Audit clinical validity, diagnosis, remedy efficacy বা patient outcome যাচাই করে না।
- Cloud Sync, server-side encryption, Android APK বা Production Deployment এই সংস্করণে সম্পন্ন হয়নি।

## Reproduce
```bash
npm run build
npm test
python scripts/test-v10-14-integrity-ui.py
python scripts/test-v10-13-bilingual-review.py
python scripts/test-knowledge-center-v10-10.py
python scripts/test-prose-table-v10-12.py
python scripts/test-browser-v10.py
python scripts/test-real-indexeddb-v10-14.py  # Localhost access required; blocked here
```
