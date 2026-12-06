# Rogilipi V10.11.0 — QA Report

## যাচাইয়ের লক্ষ্য
- পাঁচ ধরনের Explicit Source Relationship Candidate parsing, Bengali/English labels, grade/scale এবং quote/page provenance।
- একই বইয়ের একই নাম বহু পৃষ্ঠায় থাকলে page-specific relation endpoint binding।
- Doctor-selected only Pending Review staging; automatic acceptance বা prescribing নয়।
- আগের ১৯০-condition Case Taking, Prescription, Delete/Restore ও Knowledge Center regression।

## ফলাফল
- `npm run build` ও `npm test`: **১৮০/১৮০ Automated Node Test Passed**।
- V10.11-specific Node tests: ৯টি; explicit relationships, Bengali labels, page/quote integrity, grade/scale validation, malformed line exclusion এবং prior V10.10 standalone extractor regression।
- `python scripts/test-relations-v10-11.py`: Chromium mobile smoke test পাস (mock Knowledge Engine): পাঁচটি explicit source relationship candidate, কেবল নির্বাচিত দুটি Pending Review import, gradeScale, page label, zero browser errors।
- `python scripts/test-knowledge-center-v10-10.py`: Chapter Map, near-duplicate review ও existing offline standalone scanner regression পাস (mock engine)।
- `python scripts/test-browser-v10.py`: ১৯০-condition Case Taking, Doctor Inbox, Prescription Candidate handoff, medicine draft, Delete/Restore ও Home navigation smoke test পাস।
- Source ZIP, Netlify Static Drop ZIP এবং SHA256 verification আলাদাভাবে করা হয়েছে।

## সীমাবদ্ধতা
- UI Browser Test mock Knowledge Engine ব্যবহার করে। বাস্তব IndexedDB import→source check→accept→repertorization full E2E এই পরীক্ষায় অন্তর্ভুক্ত নয়।
- এটি Free Prose/Table AI Extraction নয়; শুধু explicit-label format থেকে Candidate তৈরি।
- পূর্ণ licensed Materia Medica/Repertory Corpus নেই; live production deployment হয়নি।
