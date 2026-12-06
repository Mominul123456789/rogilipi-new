# Rogilipi V10.10.0 — বাংলা QA Report

## যাচাইয়ের সারাংশ

- **Node automated tests: 171/171 পাস** (`npm test`, `npm run build`-সহ)।
- **V10.10 algorithm tests: 6/6 পাস** — Chapter/Section detection, source page referencing, explicit-label candidate extraction, valid structured payload, conservative near-duplicate trigram similarity, unrelated/short-text exclusion।
- **Python Book Import tests: 2/2 পাস**।
- **Chromium V10.10 mobile UI smoke test: পাস** — Chapter Map, source excerpt preview, Offline Candidate review panel, Pending Review stage, same candidate retry without duplicate, Near-duplicate Review panel, no browser JavaScript errors। **এই নতুন Browser UI test in-memory mock Knowledge Engine ব্যবহার করে; এটি production IndexedDB end-to-end যাচাই নয়।**
- Chromium V10.9 Knowledge Center regression: পাস।
- Chromium V10.6 Materia Medica UI regression: পাস।
- Chromium V10.7 Case-to-Repertory regression: পাস।
- Chromium Case Taking/Doctor Inbox/Prescription/Home regression: পাস; পূর্বের ১৯০ condition catalog, candidate handoff এবং Delete/Restore flow অক্ষত।

## নতুন সক্ষমতা

1. Book Import-এর সময় existing ও incoming পৃষ্ঠার 3-word shingle Jaccard near-duplicate candidate detection; default threshold 0.75।
2. Near-duplicate result/version/page labels review UI, কোনো automatic merge/delete নয়।
3. Import scan ৮,০০০ existing/১০,০০০ incoming পৃষ্ঠা পর্যন্ত bounded; partial scan হলে রিপোর্টে স্পষ্ট উল্লেখ।
4. Explicit source headings থেকে per-edition Chapter Map; printed source page preview।
5. Source-এ স্পষ্ট `Rubric:`, `Remedy:`, `Symptom:`, `Modality:` এবং বাংলা labels থেকে Offline Candidate extraction।
6. Source-grounded Structured Candidate JSON download অথবা one-click `pending_review` import।
7. Patient case data, doctor prescription, potency বা regimen পরিবর্তন/অনুমান নয়।

## অসম্পূর্ণ বিষয় ও পরীক্ষা

- OCR থেকে পূর্ণ ভিজ্যুয়াল/টেবিল স্ট্রাকচার বোঝা, free-form বইয়ের স্বয়ংক্রিয় medical relation extraction এবং সার্বিক AI book understanding এখনো সম্পূর্ণ নয়।
- Near-duplicate heuristic, paraphrase detection নিশ্চিত নয়; limited corpus scan সতর্কতার সঙ্গে পরীক্ষা করতে হবে।
- Book source pages এর clinician review এবং বাস্তব clinical correctness পরীক্ষা আলাদা।
- New Browser test UI mock ব্যবহার করেছে; V10.10-এর পূর্ণ real-browser IndexedDB persistence test এখনও হয়নি।
- Licensed/full book corpus, multi-device cloud sync, server-side EHR security ও Live Deployment অন্তর্ভুক্ত নয়।

## Reproduction

```bash
npm test
python -m unittest tests/test_import_book_v10_9.py
python scripts/test-knowledge-center-v10-10.py
python scripts/test-knowledge-center-v10-9.py
python scripts/test-knowledge-center-v10-6.py
python scripts/test-case-repertory-v10-7.py
python scripts/test-browser-v10.py
```
