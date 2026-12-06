# Rogilipi V10.6.0 — ইনস্টলেশন নির্দেশিকা

## Deploy-এর আগে
1. বর্তমান রোগীর ডেটা এবং Knowledge Center-এর JSON Backup নিন।
2. আগের Live Domain ও Browser Profile অক্ষত রাখুন।
3. আগের ZIP/source আলাদা করে সংরক্ষণ করুন।

## Option A — Netlify Git Deploy (AI Functions দরকার হলে)
1. Complete Source ZIP extract করুন।
2. পুরো project Git repository-তে push করুন।
3. Netlify-তে repository connect করুন।
4. Build command: `npm run build`
5. Publish directory: `dist`
6. `netlify/` directory repository-তে থাকবে, যাতে Functions deploy হয়।
7. প্রয়োজন হলে Netlify Environment Variables-এ Doctor Session ও AI configuration আলাদাভাবে সেট করুন। API key কখনো browser code-এ রাখবেন না।

## Option B — Static Drop (শুধু static features)
`Rogilipi_V10_6_Netlify_Static_Drop.zip`-এর contents Netlify manual deploy-এ ব্যবহার করা যায়। এতে server-side Functions অন্তর্ভুক্ত নয়; তাই AI source extraction/comparison-এর মতো server-dependent feature কাজ করবে না।

## Local test
```bash
npm run build
npm test
```

## নতুন Materia Medica Comparison ব্যবহার
1. Knowledge Center খুলুন।
2. বই upload করুন; PDF/DOCX/EPUB হলে Import Helper দিয়ে Page JSON তৈরি করে upload করুন।
3. Version History থেকে সঠিক `sourceVersionId` কপি করুন।
4. Structured Knowledge template পূরণ করুন; প্রতিটি entity ও relation-এর quote অবশ্যই সংশ্লিষ্ট indexed page-এ থাকতে হবে।
5. Structured JSON import করুন।
6. মূল বইয়ের পৃষ্ঠা মিলিয়ে `Source Checked` করুন।
7. Entity review করে প্রয়োজনীয় entry `Accepted` করুন।
8. Relation review করুন; `from` ও `to` entity দুটিই accepted এবং source page checked হলে relation গ্রহণ করা যাবে।
9. Materia Medica Differential Comparison panel-এ Symptom/Modality নির্বাচন করে তুলনা চালান।

## গুরুত্বপূর্ণ
- এই আপডেটে কোনো বইয়ের পূর্ণ licensed content অন্তর্ভুক্ত নেই।
- Pending candidate স্বয়ংক্রিয়ভাবে accepted হয় না।
- এক বই/সংস্করণের grade বা relation অন্য বইয়ের সঙ্গে মিশিয়ে দেওয়া হয় না।
- Live site update করার আগে backup নিন। Browser-local patient data নতুন domain/device-এ নিজে থেকে স্থানান্তরিত হয় না।

## Test commands

```bash
npm run build
npm test
python scripts/test-browser-v10.py
python scripts/test-knowledge-center-v10-6.py
```

`test-knowledge-center-v10-6.py` checks the new Knowledge Center UI with a mock local engine. The Node test suite separately tests the comparison helper using controlled fixtures. Neither test substitutes for importing and clinically reviewing your own licensed source books.
