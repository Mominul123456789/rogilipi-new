# Rogilipi V10.10.0 — Chapter Map, Near-Duplicate Review & Offline Knowledge Candidates

## নতুন কাজ

### A. Near-duplicate Review (offline)
- 3-word shingle/Jaccard similarity দিয়ে আগে Index করা বই ও নতুন Page JSON-এর কাছাকাছি (কিন্তু identical নয়) পৃষ্ঠা শনাক্ত।
- Threshold 0.75 (75%); সূচকটি **text similarity**, clinical equivalence বা efficacy score নয়।
- নতুন বইয়ের মধ্যে repeated page এবং একই পাঠের exact duplicate শনাক্ত করার V10.9 ব্যবস্থা অক্ষত।
- Long corpus-এর জন্য bounded scan: সর্বোচ্চ ৮,০০০টি existing page ও ১০,০০০টি incoming page বিবেচিত হয়; scan আংশিক হলে Report-এ স্পষ্ট দেখানো হয়।
- Similarity ফল শুধু candidate list; **কোনো বই, page, relation বা record স্বয়ংক্রিয়ভাবে merge/delete হয় না**।
- Book Import Report ও book list-এর “Near-duplicate Review” থেকে source-version এবং page level মিল দেখা যায়।

### B. Chapter Map (offline)
- মূল পাঠ্যে স্পষ্টভাবে থাকা `CHAPTER 2`, `Section 2.3`, `অধ্যায় ৩` ইত্যাদি heading শনাক্ত করে source version ও page অনুযায়ী সাজায়।
- “অধ্যায় মানচিত্র” → একই বইয়ের source line ও source page excerpt দেখায়।
- এটি heuristic heading detection; printed heading না থাকলে কোনো অধ্যায় বানিয়ে দেখায় না।

### C. Offline Clinical Candidate Scan (explicit source lines only)
- `Rubric: ...`, `Remedy: ...`, `Symptom: ...`, `Modality: ...` এবং বাংলা equivalent label-যুক্ত source line থেকে candidate তৈরি।
- Free prose বা unlabeled lines থেকে clinical relation **অনুমান করে না**।
- “Offline Candidate Scan” → source, edition, page, quote দেখায়।
- “Pending Review Queue-এ যোগ করুন” → actual IndexedDB Structured Knowledge import; সব নতুন Entity `pending_review`, existing source-check ও clinician review অপরিবর্তিত।
- সরাসরি JSON Download-ও আছে। **কোনো clinical relation, automatic prescription, potency বা dosing তৈরি হয় না**।

## পূর্বের সুবিধা সংরক্ষিত
- ২২ category, ১৯০ condition সহ Case Taking, Adaptive Follow-up, Patient Master ও Doctor Inbox।
- Case → Repertory → Materia Medica → Doctor-selected Remedy Candidate → Prescription Studio draft flow।
- Bori/Liquid/LM Prescription Studio এবং অনুমোদিত ভূমিকার যেকোনো সময় Delete/Restore।
- Book version history, Source Checking, Structured Clinical Review, Knowledge Backup/Restore।

## সীমাবদ্ধতা
- পূর্ণ Materia Medica/Repertory text অন্তর্ভুক্ত নয়; ব্যবহারের অধিকার থাকা বই চিকিৎসককে Import করতে হবে।
- Near duplicate scan bounded/heuristic; paraphrase শনাক্ত করা নিশ্চিত নয়।
- Offline extractor কেবল explicit labeled source lines বোঝে; AI-powered full prose/table extraction এখনো পূর্ণাঙ্গ নয়।
- OCR/source page mismatch চিকিৎসককে মূল বই দেখে ঠিক করতে হবে।
- Cloud Sync, live production deploy, multi-device clinical records এবং clinical outcome validation সম্পন্ন নয়।

## Test commands

```bash
npm test
python scripts/test-knowledge-center-v10-10.py
python scripts/test-knowledge-center-v10-9.py
python scripts/test-browser-v10.py
python -m unittest tests/test_import_book_v10_9.py
```
