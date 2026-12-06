# Rogilipi V10.22.0 — QA Report (২১ নভেম্বর ২০২৬)

## বাস্তবায়িত
- Case Taking-এ Browser Back / Gesture-এর history guard এবং ×, Escape, Overlay-এ Exit Confirmation।
- Wizard-এর নিচে ছোট Sticky Doctor Inbox Button; `সারাংশ` অন্য ছোট বাটন।
- খালি কেস প্রতিরোধ: Patient ID/Name, Chief Complaint এবং অন্তত একটি Clinical Answer। অসম্পূর্ণ কেস জমা দেওয়া যায়; একই Draft-এ ডুপ্লিকেট Submit Lock।
- Prescription Page থেকে অপ্রয়োজনীয় Banner ও পুনরাবৃত্ত Helper Text বাদ। Preview-এর Copy/PDF/Share Menu গোটানো; পুরোনো অপশন ও Editing বহাল।
- Book-based ও Direct AI Analysis-এ অতিরিক্ত ব্যাখ্যা Details-এর মধ্যে; Safety Note দৃশ্যমান।

## পরীক্ষা
- `npm test`: **270/270 Node Automated Tests PASS**, 0 Fail (পুরোনো 267 + নতুন 3)।
- Syntax Check: `node --check case/case-engine.js` ও `assets/v10-direct-ai.js`: PASS।
- Archive Integrity: ZIP তৈরির পরে `ZipFile.testzip()` দিয়ে যাচাই।

## যেসব দাবি করছি না
- এই পরিবেশের Browser Navigation `ERR_BLOCKED_BY_ADMINISTRATOR` দেয়; সম্পূর্ণ Live Chromium/Android Back Gesture, Keyboard Overlap এবং IndexedDB End-to-End Browser Test করা যায়নি। আলাদাভাবে ফোনে পরীক্ষা করতে হবে।
- API Key সংযুক্ত হয়নি; বাস্তব OpenAI API Analysis, Netlify Functions Live Deploy, Cloud Sync বা Live Patient Data Security Test হয়নি।
- Browser IndexedDB Storage Permissions, Quota, Device-specific Data Retention নিশ্চয়তা দেওয়া সম্ভব নয়।

## রোগী নিরাপত্তা
- ঐতিহাসিক হোমিওপ্যাথিক লক্ষণ বর্ণনা থেকে চিকিৎসার কার্যকারিতা প্রমাণ হয় না। AI/বইভিত্তিক তুলনা চিকিৎসকের যাচাইয়ের বিকল্প নয়।
- প্রকৃত রোগীর তথ্য থাকলে Live Deployment-এর আগে পর্যাপ্ত Access Control, Privacy/Security এবং Backup যাচাই প্রয়োজন।
