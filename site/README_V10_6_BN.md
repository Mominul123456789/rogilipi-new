# Rogilipi V10.6.0 — Materia Medica Comparison Foundation

## এই ধাপে যা যোগ হয়েছে

### Source-specific Materia Medica Differential Comparison
- Accepted `symptom` এবং `modality` entity নির্বাচন করে Remedy-র সঙ্গে বইয়ে স্পষ্টভাবে নথিভুক্ত সম্পর্ক তুলনা করা যায়।
- `remedy_symptom` সম্পর্কের দিক: remedy → symptom।
- `modality_remedy` সম্পর্কের দিক: modality → remedy।
- `remedy_differential` সম্পর্কের দিক: remedy → remedy।
- প্রতিটি তুলনা একই বইয়ের একই সংস্করণ (`sourceVersionId`) এর মধ্যে সীমাবদ্ধ।
- প্রতিটি ফলের সঙ্গে বই, লেখক, সংস্করণ, পৃষ্ঠা এবং মূল উদ্ধৃতি দেখানো হয়।
- অন্য বই/সংস্করণ থেকে তথ্য এনে নীরবে একত্র করা হয় না।
- যে নির্বাচিত descriptor কোনো Remedy-র সঙ্গে যুক্ত হয়নি, সেটিকে “বিরোধী” বা “অমিলের প্রমাণ” বলা হয় না।
- কোনো efficacy score, cure probability বা automatic prescribing তৈরি করা হয়নি।

### Knowledge Center UI
- নতুন Materia Medica Differential Comparison panel।
- Accepted Symptom ও Modality খোঁজা ও নির্বাচন।
- একবারে সর্বোচ্চ ২০টি descriptor নির্বাচন।
- উৎসভিত্তিক Remedy comparison এবং উদ্ধৃত প্রমাণ দেখা।
- Structured Knowledge JSON template-এ symptom/modality entity ও relation-এর নমুনা যোগ।

### AI structured extraction
- AI extraction instructions-এ relation direction স্পষ্ট করা হয়েছে।
- AI output এখনও candidate মাত্র; source quote যাচাই ও চিকিৎসক review ছাড়া তা ব্যবহারযোগ্য accepted knowledge হয় না।

## আগের সুবিধা অক্ষত
- ২২টি বিভাগ ও ১৯০টি রোগ/সমস্যার প্রশ্নব্যাংক।
- Existing Case Taking, Patient Master, Doctor Inbox, Report workflow।
- Bori, Liquid, LM Prescription Studio এবং আগের Delete/Trash/Restore নীতি।
- Versioned Book Library, Knowledge Backup/Restore, Source Search।
- Source-specific Repertory Worksheet ও grade-scale separation।

## এই ধাপের সীমাবদ্ধতা
- ZIP-এ কোনো Materia Medica বা Repertory বইয়ের পূর্ণ কনটেন্ট যোগ করা হয়নি। আপনার অনুমোদিত বই আপলোড করতে হবে।
- Structured data candidate তৈরির AI function-এর জন্য Netlify Functions, Doctor Session এবং server-side AI configuration প্রয়োজন; static-only upload-এ AI extraction চলবে না।
- Source-based comparison-এ কেবল Indexed ও চিকিৎসক-গৃহীত structured entities/relations দেখা যাবে।
- এটি গ্রন্থে নথিভুক্ত তথ্যের তুলনা; রোগ নির্ণয়, চিকিৎসার কার্যকারিতা, ওষুধ নির্বাচন বা রোগমুক্তির নিশ্চয়তা নয়।
- Repertory/Materia Medica-এর পূর্ণ edition-specific content database এখনো আলাদাভাবে তৈরি/আমদানি করতে হবে।
- Cloud Sync, multi-device database, production server encryption এবং live deployment এই ZIP-এ সম্পন্ন নয়।

## QA snapshot
- `npm test`: ১৪৯/১৪৯ Automated Test পাস।
- Existing mobile workflow smoke test পাস।
- New Knowledge Center UI smoke test পাস (mock engine); IndexedDB persistence E2E এখনও আলাদা পরীক্ষা বাকি।

## Build & test

```bash
npm run build
npm test
```

`dist/` হলো static deploy output। Netlify Functions দরকার হলে Git-based Netlify deploy-এ `netlify/` directory-সহ সম্পূর্ণ source ব্যবহার করুন।
