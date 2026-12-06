# Rogilipi V10.6.0 — QA Report (বাংলা)

## পরীক্ষার ফল

Build ও Automated Test সফল

- `npm run build`: সফল; `dist/` তৈরি হয়েছে।
- `npm test`: ১৪৯/১৪৯ Automated Node Test পাস।
- `node --check book-library/knowledge-engine.js`: পাস।
- `node --check book-library/library.js`: পাস।
- `node --check netlify/functions/source-extraction.mjs`: পাস।
- `python -m py_compile scripts/test-knowledge-center-v10-6.py`: পাস।
- `python scripts/test-knowledge-center-v10-6.py`: Chromium UI smoke test পাস।
  - Symptom Search ও Modality Search UI।
  - Checkbox selection ও ২০-item limit-এর UI wiring।
  - Materia Medica comparison rendering।
  - Source quote এবং source-specific output presentation।
  - No page JavaScript errors।
  - এই UI smoke test-এ mock engine ব্যবহার হয়েছে; এটি IndexedDB persistence test নয়।
- `python scripts/test-browser-v10.py`: আগের Mobile Case Taking, Doctor handoff, Prescription Edit/Delete/Restore ও Home workflow regression smoke test পাস; browser page error নেই।

## V10.6-এ যা যোগ হয়েছে

- `buildMateriaMedicaComparisonFromData()` pure comparison helper।
- `buildMateriaMedicaComparison()` accepted local knowledge থেকে source-specific comparison তৈরি করে।
- শুধু `accepted` Entity ও Relation ব্যবহৃত হয়।
- `remedy_symptom`: remedy → symptom।
- `modality_remedy`: modality → remedy।
- `remedy_differential`: remedy → remedy।
- Relation ও Entity একই `sourceVersionId`-এর না হলে বাদ।
- বই, লেখক, edition, page ও quote-সহ evidence ফেরত আসে।
- একটি source-এ কোনো descriptor linked না থাকলে সেটিকে contradiction বা negative evidence বলা হয় না।
- কোনো efficacy score, cure probability বা automatic prescription তৈরি হয় না।
- Knowledge Center-এ Symptom/Modality search, selection ও Materia Medica Differential Comparison UI।
- Structured Knowledge template-এ `symptom_rubric`, `remedy_symptom`, `modality_remedy`, `remedy_differential` relation examples।
- AI structured extraction-এ relation direction স্পষ্ট করা হয়েছে।

## আগের সুবিধা অক্ষত

- ২২টি বিভাগ ও ১৯০টি রোগ/সমস্যার প্রশ্নব্যাংক।
- Existing Case Taking, Patient Master, Doctor Inbox, Report workflow।
- Bori, Liquid, LM Prescription Studio এবং আগের Delete/Trash/Restore নীতি।
- Versioned Book Library, Knowledge Backup/Restore, Source Search।
- Source-specific Repertory Worksheet ও grade-scale separation।

## সীমাবদ্ধতা ও পরবর্তী কাজ

- ZIP-এ Materia Medica বা Repertory বইয়ের পূর্ণ কনটেন্ট নেই। বৈধভাবে পাওয়া বই আলাদাভাবে upload/import করতে হবে।
- Comparison চালাতে বইয়ের পৃষ্ঠা Index, source-check, structured entity/relation import এবং clinician acceptance দরকার।
- Chromium UI smoke test mock engine ব্যবহার করে; বাস্তব IndexedDB persistence, import/restore ও browser quota-এর পূর্ণ end-to-end test এখনও বাকি।
- Live AI extraction-এর জন্য deployed Netlify Functions, Doctor Session এবং server-side AI configuration দরকার; static-only deploy-এ server function কাজ করবে না।
- পূর্ণ edition-specific Repertory/Materia Medica corpus, patient case থেকে automatic rubric mapping, prescription integration, Cloud Sync, multi-device EHR এবং server-side encryption এখনও বাকি।
- Software tests clinical correctness, homeopathic efficacy বা patient outcome প্রমাণ করে না।
- Live production deployment করা হয়নি।

## Reproducible test commands

```bash
npm run build
npm test
python scripts/test-browser-v10.py
python scripts/test-knowledge-center-v10-6.py
```
