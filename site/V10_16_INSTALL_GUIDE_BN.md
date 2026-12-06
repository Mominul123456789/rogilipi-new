# Rogilipi V10.16 — Installation & Verification

## Live Update-এর আগে

1. বর্তমান Patient Data ও Knowledge Base JSON-এর Backup নিন।
2. পুরোনো V10.15 source/ZIP সংরক্ষণ করুন।
3. আগের Domain এবং Browser Profile অক্ষত রাখুন। Browser-local data স্বয়ংক্রিয়ভাবে অন্য Domain/Device-এ যায় না।
4. V10.16 Complete Source ZIP খুলে Netlify Git Build ব্যবহার করুন: `npm run build`, Publish directory `dist`। Server Functions লাগলে `netlify/` folder রাখুন।
5. Static Drop শুধু static site। AI Functions ও Cloud Sync সেটি থেকে কাজ করবে না।

## Source Withdrawal

1. Knowledge Center → **পৃষ্ঠা ও উৎসসহ জ্ঞান অনুসন্ধান**-এ বইয়ের page/text খুঁজুন।
2. যদি কোনো Checked পৃষ্ঠায় উদ্ধৃতির ভুল থাকে, **উৎস যাচাই প্রত্যাহার (Review-এ ফেরত)** চাপুন।
3. Result-এ কত Entity/Relation Pending হয়েছে দেখুন। কোনো মূল বই বা Clinical Data delete হয় না।
4. মূল বইয়ের সঠিক পৃষ্ঠা দেখে পুনরায় Checked করুন।
5. Clinical Review Readiness → Pending Entity গ্রহণ করুন; তারপর প্রত্যেক Relation আলাদাভাবে Review করুন। আগের Approval স্বয়ংক্রিয়ভাবে ফেরত আসে না।

## Source Graph

1. Knowledge Center → **V10.16 Source-Verified Knowledge Graph** খুলুন।
2. Accepted Entity-এর নাম লিখুন।
3. সম্পর্কের উৎস বই, edition, page, quote ও grade (মূল বইয়ে থাকলে) দেখুন।
4. সম্পর্ক বাদ পড়লে Knowledge Integrity Audit বা Source Review Queue-তে সেই বইয়ের উৎস যাচাই করুন।
5. Graph নিজে কোনো Prescription তৈরি করে না।

## Local Tests (Ubuntu/Linux)

```bash
npm run build
npm test
python scripts/test-source-graph-v10-16.py
python scripts/test-browser-v10.py
python scripts/test-real-indexeddb-v10-16.py --chromium /usr/bin/chromium
```

**Note:** Last script-এর জন্য localhost browser navigation ও IndexedDB permission প্রয়োজন। এই পরিবেশে navigation প্রশাসনিকভাবে বন্ধ; এখানে তার ফলকে pass বলা হয়নি।
