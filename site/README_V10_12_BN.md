# Rogilipi V10.12.0 — Source-grounded Paragraph & Table Candidate Review

## এই আপডেটের কাজ

- Indexed বইয়ের **স্পষ্টভাবে লেখা ইংরেজি সম্পর্কবাচক বাক্য** এবং **Markdown pipe-delimited টেবিল** থেকে সীমিতভাবে `rubric_remedy`, `symptom_rubric`, `remedy_symptom`, `modality_remedy`, `remedy_differential`-এর Candidate তৈরি।
- Grade শুধু টেবিলে Grade **এবং** Scale দুটোই স্পষ্টভাবে থাকলে গ্রহণ; scale/grade বই থেকে অনুমান নয়।
- প্রতিটি Candidate-এর বই, সংস্করণ, উৎস-পৃষ্ঠা, উৎস-লাইন, হুবহু উদ্ধৃতি এবং প্রয়োজনে টেবিলের শিরোনাম দেখা যায়।
- চিকিৎসক প্রয়োজনীয় Candidate checkbox দিয়ে নির্বাচন করে **Pending Review Queue**-তে পাঠান। নতুন Entity ও Relation স্বয়ংক্রিয়ভাবে Accepted হয় না।
- Import করার আগে উৎসের সংস্করণ, Page ID, মূল লাইন, Table Header, Entity Name, Relation Direction ও Grade পুনরায় যাচাই করা হয়।
- নেতিবাচক, শর্তসাপেক্ষ, অনিশ্চিত বা অস্পষ্ট বাক্য থেকে Relation অনুমান করা হয় না।
- অফলাইনে ব্রাউজারের স্থানীয় Indexed Knowledge Base থেকে Scanner কাজ করে; নতুন server-side AI service বা Patient-data upload প্রয়োজন হয় না।

## যে ধরনের বাক্য এখন সমর্থিত

```
The rubric HEAD - PAIN lists remedy Example Remedy.
The symptom throbbing headache is listed under rubric HEAD - PAIN.
The remedy Example Remedy is associated with symptom throbbing headache.
The modality worse from sunlight is recorded for remedy Example Remedy.
The remedy Example A is compared with remedy Example B.
```

## যে ধরনের টেবিল এখন সমর্থিত

```
| Rubric | Remedy | Grade | Scale |
|---|---|---|---|
| HEAD - PAIN | Example Remedy | 2 | Source-defined 1-3 |
```

Header-এর অন্য সমর্থিত জোড়া: `Symptom | Rubric`, `Remedy | Symptom`, `Modality | Remedy`, `Remedy | Differential`। বাংলা Header Label-ও সমর্থিত; **স্বাভাবিক বাংলা গদ্যের জন্য সাধারণ ভাষা বোঝার পূর্ণাঙ্গ ব্যবস্থা নয়**। HTML, PDF-এর জটিল ভাঙা Table, multi-line paragraph, অনির্দিষ্ট grammar, multiple clauses স্বয়ংক্রিয়ভাবে ব্যাখ্যা করা হয় না।

## পূর্বের সব ফিচার সংরক্ষিত

- ২২টি বিভাগ, ১৯০টি সমস্যা, রোগীর Case Taking, Doctor Inbox ও Patient Master।
- Symptom → Repertory → Materia Medica → নির্বাচিত Remedy নাম Prescription Draft-এ আনার V10.8 ব্যবস্থা।
- Bori, Liquid, LM Prescription, Edit, যেকোনো সময় Delete এবং Trash/Restore।
- V10.9-এর Import Audit, near-duplicate candidate, source labels, এবং V10.10/V10.11-এর Offline Candidate ও explicit label Relation tools।
- বইয়ের Source Check, Clinician Review ও Source Version আলাদা রাখা।

## সীমাবদ্ধতা

- এতে পূর্ণ ২৫টি বইয়ের কনটেন্ট সংযুক্ত হয়নি। আপনার ব্যবহারযোগ্য/অনুমোদিত বই আলাদাভাবে Import করতে হবে।
- এই Scanner **কিছু পরিচিত বাক্যরীতি ও টেবিল** শনাক্ত করে, সাধারণ গদ্যের সব অর্থ বোঝে না। সুতরাং কোনো Candidate না পাওয়া মানে বইয়ে তথ্য নেই, এমন নয়।
- Scanner-এর Candidate চিকিৎসাগত প্রমাণ, Diagnosis বা Prescription নয়; নির্বাচিত Entry-ও Clinician Review-এর আগে Accepted হয় না।
- OCR ও বইয়ের edition/page যাচাই আলাদা করতে হয়। Static Drop-এ Netlify server-side AI Functions নেই।
- Production AI, Cloud Sync, Android multi-device EHR ও Live Site Deployment এই আপডেটে সম্পন্ন নয়।

## লোকাল পরীক্ষা

```bash
npm run build
npm test
python scripts/test-prose-table-v10-12.py
python scripts/test-relations-v10-11.py
python scripts/test-browser-v10.py
```
