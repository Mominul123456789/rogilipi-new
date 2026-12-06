# Rogilipi V10.7.0 — QA Report (বাংলা)

<badge>Release verification passed</badge>

## Build ও Automated Test
- `npm run build`: সফল; `dist/` তৈরি হয়েছে।
- `npm test`: **১৫৪/১৫৪ Automated Node Test পাস**।
- `node --check book-library/knowledge-engine.js`: পাস।
- `node --check book-library/library.js`: পাস।
- `node --check case/case-engine.js`: পাস।
- `node --check case/case-repertory-bridge.js`: পাস।
- `python -m py_compile scripts/test-browser-v10.py scripts/test-case-repertory-v10-7.py`: পাস।

## Browser QA
- `python scripts/test-case-repertory-v10-7.py`: Chromium mobile viewport UI smoke test পাস।
  - কেসের clinical facts panel-এ আসে।
  - Patient ID bridge-এ প্রকাশ পায় না।
  - Symptom search ও selection কাজ করে।
  - Accepted symptom-to-rubric link থেকে Rubric suggestion দেখায়।
  - Repertory candidate output render হয়।
  - Modality search/selection এবং Materia Medica comparison output render হয়।
  - কোনো page JavaScript error নেই।
  - এই test UI interaction-এর জন্য mock Knowledge Engine ব্যবহার করে; actual IndexedDB corpus integration-এর বিকল্প নয়।
- `python scripts/test-browser-v10.py`: বিদ্যমান Chromium regression test পাস।
  - ১৯০টি condition ও Case Taking workflow।
  - Auto Save ও Doctor Inbox handoff।
  - Existing Prescription workflow, medicine search, dated treatment record, Delete/Restore।
  - Home page navigation।
  - Case-to-Repertory bridge-এ chief complaint আসে।
  - Patient ID bridge-এ আসে না।
  - Browser page errors: 0।

## V10.7-এ যুক্ত
- Local Case-to-Repertory Workspace।
- Case Taking থেকে clinical answers-এর event bridge।
- Patient identity/profile field bridge-এ বাদ।
- Accepted Symptom search।
- Explicit `symptom_rubric` relation দিয়ে source-specific Rubric mapping।
- Manual Accepted Rubric search।
- Selected Rubric দিয়ে existing Repertory candidate comparison।
- Selected Symptom/Modality দিয়ে Materia Medica comparison।
- Source book, author, edition, page ও quote output।
- Conservative multi-token search; ৬০% token overlap threshold।
- Repertory/Materia Medica evidence-এ source version ও grade scale পৃথক রাখা।

## Regression preservation
- ২২টি category এবং ১৯০টি disease/condition catalog।
- Existing dynamic Case Taking, Adaptive Follow-up, Doctor Inbox ও Patient Master।
- Bori/Liquid/LM Prescription Studio।
- Prescription Delete Anytime, Trash/Restore workflow।
- Versioned Knowledge Center, structured review, source checking, backup/restore।
- Existing reports, patient history, case edit workflow।

## সীমাবদ্ধতা ও অসম্পূর্ণ ভবিষ্যৎ কাজ
- ZIP-এ পূর্ণ Materia Medica/Repertory বইয়ের licensed corpus নেই; চিকিৎসকের অনুমোদিত বই আলাদাভাবে upload/import করতে হবে।
- Symptom-to-Rubric suggestion কেবল explicit, accepted, same-edition relation থাকলে পাওয়া যায়।
- বাংলা-ইংরেজি synonym coverage আরও বিস্তৃত করা প্রয়োজন।
- Remedy shortlist থেকে Prescription Studio-তে direct candidate handoff পরবর্তী ধাপ।
- Real IndexedDB book-import → source-check → structured-review → cross-page comparison end-to-end test এখনও আলাদা করে করতে হবে।
- Live AI extraction, cloud sync, multi-device EHR, server-side encryption এবং production deployment এই ZIP-এ সম্পন্ন নয়।
- Software tests clinical correctness, homeopathic efficacy বা patient outcome প্রমাণ করে না।

## Reproducible commands

```bash
npm run build
npm test
python scripts/test-browser-v10.py
python scripts/test-case-repertory-v10-7.py
```
