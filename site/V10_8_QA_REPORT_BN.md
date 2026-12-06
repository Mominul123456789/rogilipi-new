# Rogilipi V10.8.0 — QA Report (বাংলা)

<badge>Build ও Regression Verification Passed</badge>

## Automated Tests
- `npm run build`: সফল।
- `npm test`: **১৫৯/১৫৯ Automated Node Test পাস**।
- `node --check book-library/knowledge-engine.js`: পাস।
- `node --check case/case-engine.js`: পাস।
- `node --check case/case-repertory-bridge.js`: পাস।
- Embedded Prescription Studio application script: `node --check` পাস।
- Python browser test scripts: `py_compile` পাস।

## Chromium Browser Tests
- `python scripts/test-case-repertory-v10-7.py`: পাস।
  - Case facts local bridge-এ আসে।
  - Patient ID bridge-এ প্রকাশ পায় না।
  - Symptom/Modality search ও selection।
  - Explicit source-linked Symptom → Rubric mapping।
  - Repertory candidate display।
  - Materia Medica comparison display।
  - Clinician-selected candidate shortlist sessionStorage-এ staged হয়।
- `python scripts/test-browser-v10.py`: পাস।
  - Existing ১৯০-condition Case Taking।
  - Auto Save ও Doctor Inbox handoff।
  - Remedy candidate shortlist একই Case handoff-এ Prescription Studio-তে পৌঁছে।
  - Prescription Studio-তে shortlist current patient-এর সঙ্গে scoped।
  - Candidate নাম Medicine Draft-এ স্বয়ংক্রিয়ভাবে যোগ হয় না।
  - চিকিৎসক আলাদা action দিলে শুধু Remedy name blank Draft-এ যোগ হয়।
  - Potency blank থাকে; Dose/Interval/Frequency/Duration স্বয়ংক্রিয়ভাবে পূরণ হয় না।
  - Existing medicine search, dated treatment, edit, delete/restore ও Home navigation পাস।
  - Browser page errors: **০**।

## V10.8-এ যা যুক্ত হয়েছে
- V10.7-এর Case-to-Repertory Workspace।
- Patient identity বাদ দিয়ে clinical answers-এর local event bridge।
- Accepted Symptom search ও explicit source-linked Rubric suggestions।
- Manual Rubric search, Repertory candidate comparison ও Materia Medica comparison।
- Remedy candidate checkbox shortlist।
- Existing Doctor Inbox handoff-এর সঙ্গে source-cited candidate metadata সংযুক্ত।
- Prescription Studio-তে same-patient candidate inbox।
- Bori/Liquid/LM mode নির্বাচন করে Remedy name blank medicine Draft-এ যোগ করা।
- Session-scoped candidate storage, Patient ID binding ও ২৪ ঘণ্টার expiry।
- Candidate থেকে কোনো Potency, Dose বা Regimen স্বয়ংক্রিয়ভাবে তৈরি হয় না।

## আগের সুবিধা অক্ষত
- ২২ category এবং ১৯০ disease/condition catalog।
- Dynamic Case Taking, Adaptive Follow-up, Patient Master, Doctor Inbox।
- Bori/Liquid/LM Prescription Studio ও medicine search।
- Prescription Delete Anytime, Trash/Restore workflow।
- Versioned Knowledge Center, source checking, structured review, backup/restore।
- Reports, visit history, case edit ও dated treatment records।

## সীমাবদ্ধতা
- ZIP-এ Materia Medica/Repertory বইয়ের পূর্ণ licensed corpus নেই; অনুমোদিত বই আলাদাভাবে upload/import করতে হবে।
- Symptom-to-Rubric mapping কেবল explicit accepted relation থাকলে পাওয়া যায়।
- নতুন bridge UI test mock Knowledge Engine data ব্যবহার করে; প্রকৃত বই আমদানি, source checking ও clinician review আলাদা করতে হবে।
- Candidate handoff কেবল নির্বাচিত Remedy নাম Draft-এ দেয়; কোনো automatic prescribing বা dosage decision নেই।
- Live AI extraction, Cloud Sync, multi-device EHR, server-side encryption এবং production deployment এই release-এ সম্পন্ন নয়।
- Software test clinical correctness, homeopathic efficacy বা patient outcome প্রমাণ করে না।

## Reproducible commands

```bash
npm run build
npm test
python scripts/test-case-repertory-v10-7.py
python scripts/test-browser-v10.py
```
