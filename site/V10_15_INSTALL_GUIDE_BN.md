# Rogilipi V10.15.0 — বাংলা Installation ও Restore Guide

### ১. Deploy করার আগে

- বর্তমান Production Patient Record ও Prescription-এর আলাদা Backup রাখুন।
- Knowledge Center থেকে JSON Backup Export করে রাখুন।
- আগের Netlify Domain, Browser Profile, local data ও API credentials অপরিবর্তিত রাখুন।
- পুরোনো Live Version এবং V10.14 Source ZIP-ও আলাদা সংরক্ষণ করুন।

### ২. Source Deploy (Netlify Functions সহ)

```bash
npm run build
npm test
```

Netlify: Build command `npm run build`; Publish directory `dist`; source repository-তে `netlify/` Functions directory থাকবে। Server-side AI features প্রয়োজন হলে Environment Variables server-side সেট করতে হবে।

### ৩. Static Deploy

`Rogilipi_V10_15_Netlify_Static_Drop.zip` extract করে `dist`-এর contents Netlify Manual Deploy-এ ব্যবহার করুন। Static Drop-এ Netlify Functions নেই, তাই server-dependent AI extraction কাজ করবে না।

### ৪. Knowledge Backup Restore

- Knowledge Center → Backup & Restore → JSON নির্বাচন।
- Read-only Preview চালিয়ে Error/Warning পরীক্ষা।
- Errors = 0 হলে Restore/Merge চাপুন; Merge করার আগে দ্বিতীয়বার validation হবে।
- নতুন ID-এর রেকর্ডই যোগ হবে; পুরোনো same-ID row overwrite হয় না।
- ভুল Quote, missing Source Page বা relation direction থাকলে Restore ব্লক হবে।
- Restore-এর পরে Knowledge Integrity Audit চালিয়ে রেকর্ড যাচাই করুন।

### ৫. পরীক্ষার নির্দেশ

```bash
npm run build
npm test
python scripts/test-backup-preflight-v10-15.py
python scripts/test-real-indexeddb-v10-15.py --chromium /usr/bin/chromium
```

ব্রাউজারের Localhost navigation নিষিদ্ধ পরিবেশে শেষের বাস্তব IndexedDB পরীক্ষা চালানো যাবে না। এটি ব্যর্থ/অপরীক্ষিত হলে production-ready বলে ধরে নেবেন না।

### ৬. সীমাবদ্ধতা

- এবার নতুন বইয়ের corpus যোগ হয়নি; নিজের ব্যবহার-অধিকার থাকা বই সংগ্রহ ও Import করতে হবে।
- OCR ও Source Quote চিকিৎসক নিজে মূল বইয়ের সঙ্গে মিলিয়ে নেবেন।
- Live Website-এ কোনো deployment করা হয়নি।
