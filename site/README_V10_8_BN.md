# Rogilipi V10.8.0 — Case-to-Repertory & Prescription Candidate Handoff

## V10.8 নতুন সুবিধা

### Case Taking থেকে Repertory Analysis
- রোগীর clinical answers Case-to-Repertory Workspace-এ local event-এর মাধ্যমে আসে।
- Patient name, Patient ID, phone, address, email ও profile fields এই Knowledge Bridge-এ পাঠানো হয় না।
- Case answer থেকে Accepted Symptom search করা যায়।
- Structured Knowledge-এ explicit, accepted `symptom_rubric` relation থাকলে একই বই/সংস্করণের Rubric suggestion আসে।
- চিকিৎসক Rubric source page, author, edition ও quote দেখে নির্বাচন করেন।
- Selected Rubric দিয়ে existing source-specific Repertory comparison চালানো যায়।
- Selected Symptom/Modality দিয়ে Materia Medica source comparison করা যায়।

### Remedy Candidate → Prescription Studio
- Repertory ফল থেকে চিকিৎসক এক বা একাধিক Remedy candidate checkbox দিয়ে নির্বাচন করেন।
- Candidate list sessionStorage-এ সাময়িকভাবে প্রস্তুত হয়।
- Case Taking-এর existing Doctor Inbox/Prescription handoff-এ কেবল নির্বাচিত candidate names, source metadata, matched Rubrics ও cited excerpts যুক্ত হয়।
- Prescription Studio-তে shortlist একই রোগীর Case panel-এ দেখা যায়।
- চিকিৎসক চাইলে নির্দিষ্ট Remedy-র নাম আলাদা করে Medicine Draft-এ যোগ করতে পারেন।
- Draft Medicine Mode (Bori/Liquid/LM) চিকিৎসক নির্বাচন করেন।
- Potency, Dose, Interval, Frequency, Duration বা কোনো নির্দেশনা স্বয়ংক্রিয়ভাবে পূরণ হয় না।
- Candidate-কে Prescription-এ যোগ করার আগে চিকিৎসকের আলাদা click প্রয়োজন।
- Shortlist sessionStorage-এ রোগীর Patient ID-র সঙ্গে বাঁধা থাকে; অন্য রোগীর কাছে দেখানো হয় না এবং ২৪ ঘণ্টা পর restore হয় না।

## আগের সুবিধা অক্ষত
- ২২ category, ১৯০ disease/condition, dynamic Case Taking ও Adaptive Follow-up।
- Patient Master, Doctor Inbox, visit history, reports/documents।
- Prescription Studio Bori/Liquid/LM, medicine search, dated treatment entries।
- Prescription Delete Anytime, Trash/Restore workflow।
- Versioned Knowledge Center, book import/index, source check, structured review, backup/restore।
- Repertory/Materia Medica source-version separation।

## সীমাবদ্ধতা
- এই ZIP-এ পূর্ণ Materia Medica বা Repertory বইয়ের corpus নেই। অনুমোদিত বই upload/import করতে হবে।
- Symptom-to-Rubric mapping কেবল explicit accepted relation থাকলে আসে; অনুপস্থিত mapping AI অনুমান করে পূরণ করে না।
- Remedy candidate-এর উপস্থিতি কোনো চিকিৎসাগত কার্যকারিতা, রোগনির্ণয় বা উপযুক্ততা প্রমাণ করে না।
- Direct candidate handoff শুধু Draft medicine name যোগ করে; কোনো Dose/Power/Regimen স্বয়ংক্রিয়ভাবে নির্ধারণ করে না।
- Live AI extraction, Cloud Sync, multi-device EHR, server-side encryption এবং production deployment এই release-এ সম্পন্ন নয়।
- Real IndexedDB book corpus end-to-end clinical source validation আলাদা করে করতে হবে।

## QA commands

```bash
npm run build
npm test
python scripts/test-case-repertory-v10-7.py
python scripts/test-browser-v10.py
```

Chromium browser test verifies the Case → Doctor Inbox → Prescription candidate handoff and confirms that the candidate is not added to a medicine draft until the doctor clicks its explicit action. Full suite: 159/159 Node tests pass; Chromium Case/Prescription/Home regression passes with zero browser page errors.
