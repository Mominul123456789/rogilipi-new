# Rogilipi V10.7.0 — Installation & Use Guide

## Deploy
1. Current patient records and Knowledge Center data export/backup করুন।
2. আগের Live Domain ও Browser Profile অপরিবর্তিত রাখুন।
3. Complete Source ZIP extract করুন।
4. Git-based Netlify deploy ব্যবহার করুন, যদি server-side AI functions প্রয়োজন হয়।
5. Build command: `npm run build`
6. Publish directory: `dist`
7. `netlify/` folder repository-তে রাখতে হবে। Static Drop ZIP-এ server functions নেই।

## Case-to-Repertory ব্যবহার
1. Case Taking পেজ খুলুন এবং নতুন কেস শুরু করুন বা Draft resume করুন।
2. রোগীর প্রধান অভিযোগ ও clinical answers দিলে সেগুলো Case-to-Repertory Workspace-এ দেখা যাবে।
3. কোনো clinical answer-এর পাশে “এই তথ্য দিয়ে Symptom খুঁজুন” চাপুন, অথবা Symptom search field-এ নিজে শব্দ লিখুন।
4. Search result-এর বই, edition, page ও exact quote দেখে প্রাসঙ্গিক Accepted Symptom নির্বাচন করুন।
5. “নির্বাচিত Symptom থেকে Rubric খুঁজুন” চাপুন। কেবল source-এ explicit accepted `symptom_rubric` link থাকলে Rubric আসবে।
6. প্রতিটি Rubric-এর source page দেখে checkbox নির্বাচন করুন।
7. প্রয়োজনে সরাসরি Repertory Rubric search-ও ব্যবহার করুন।
8. “নির্বাচিত Rubric দিয়ে Remedy তুলনা” চালান।
9. Materia Medica অংশে Symptom/Modality নির্বাচন করে আলাদা source-specific comparison চালান।

## নতুন source data তৈরি
- Knowledge Center-এ Repertory/Materia Medica book upload/index করুন।
- Source page text-এর সঙ্গে মিলিয়ে Source Checked করুন।
- Structured JSON template ব্যবহার করে `symptom`, `rubric`, `remedy`, `modality` ও explicit relation import করুন।
- প্রথমে Entity review Accepted করুন; তারপর Relation Accepted করুন।
- Relation-এর `from`/`to` direction অবশ্যই schema অনুযায়ী দিন: `symptom_rubric` = symptom → rubric।
- প্রতিটি quote ও page source-এর সঙ্গে মিলতে হবে।

## Privacy & data
- Case bridge patient identity/profile fields বাদ দিয়ে শুধু clinical facts local page-এ রাখে।
- এই bridge নিজে কোনো server request করে না।
- Browser-local records অন্য domain/device-এ নিজে থেকে যায় না। Backup ছাড়া browser data clear করবেন না।

## Test commands

```bash
npm run build
npm test
python scripts/test-browser-v10.py
python scripts/test-case-repertory-v10-7.py
```
