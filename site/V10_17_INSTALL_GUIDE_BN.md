# Rogilipi V10.17 — বাংলা Installation & PDF Import Guide

## ইনস্টল/Deploy

1. আগের Patient Data ও Knowledge Center-এর Backup আলাদা রাখুন।
2. একই Live Domain ও Browser Profile ব্যবহার করুন; নতুন Domain/Device-এ Browser-local Data নিজে থেকে যাবে না।
3. Git-based Netlify deploy-এ Complete Source ZIP ব্যবহার করুন। `npm run build`, publish directory `dist`।
4. Static Drop ZIP শুধু static interface; `netlify/functions` এতে নেই। Online AI extraction-এর জন্য Function deploy ও secured environment configuration প্রয়োজন।
5. V10.17 এখনো Live Production-এ Deploy করা হয়নি।

## PDF ব্যবহার — দুই ধাপের বাস্তব Workflow

### ধাপ ১: Original PDF Upload

Knowledge Center → নতুন বই যোগ → Title, Author, Edition লিখুন → PDF নির্বাচন করুন → Import।

**ফলাফল:** মূল PDF Browser-এর IndexedDB-তে `Pending Extraction` অবস্থায় সংরক্ষিত হবে। এটি এখনো Searchable নয়।

### ধাপ ২: নিজের কম্পিউটারে Extraction

Ubuntu/Linux-এ:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-book-import.txt
python scripts/import-book.py "mybook.pdf" \
  --title "My Book" --author "Author" --edition "Edition" \
  --output "mybook.pages.json"
```

Scanned PDF হলে Tesseract সেটআপ করে `--ocr-if-low-text --ocr-lang eng+ben` যোগ করুন।

Helper JSON-এর `sourceFileSha256` এবং `extractionReport.fileSha256` মূল PDF-এর digest রাখে।

### ধাপ ৩: Page JSON মূল PDF-এর সঙ্গে যুক্ত করুন

Knowledge Center-এ সংরক্ষিত মূল PDF-এর পাশে **এই বইয়ের Extracted Page JSON যুক্ত করুন** চাপুন। `mybook.pages.json` আপলোড করে Import করুন।

SHA-256 মিললে মূল PDF, Book ID ও Edition ধরে রেখে Page Index হবে। ভুল PDF-এর JSON দিলে Import বন্ধ হবে।

### ধাপ ৪: Search, Source Check এবং Clinical Review

Page Search করুন → Original PDF-এর সংশ্লিষ্ট পৃষ্ঠা মিলিয়ে Source Check করুন → Structured Entity/Relation import/Review করুন। Source Check বা Doctor Review ছাড়া কোনো Remedy Relation Accepted হবে না।

## একবারে হাতে-কলমে পরীক্ষা

`examples/v10-17-source-link`-এ synthetic PDF, matching Page JSON ও audit JSON আছে। `README_BN.txt` অনুসরণ করুন। কোনো test item চিকিৎসায় ব্যবহার করবেন না।

## নিরাপত্তা

- Original PDF/Extracted Page JSON কপিরাইট ও লাইসেন্স মেনে ব্যবহার করুন।
- Hash match প্রমাণ করে JSON-এ যে source fingerprint লেখা আছে, তা মূল PDF-এর fingerprint-এর সঙ্গে এক। **এটি extracted text ও quote-এর সত্যতা বা clinical correctness প্রমাণ করে না।**
- বড় বই, scanned PDF ও mobile-only ব্যবহারের জন্য এখনো Local Helper/Computer প্রয়োজন।
- HTTPS বা secure origin ছাড়া Browser SHA-256 API কাজ নাও করতে পারে।
- কোনো production real patient data দিয়ে QA করবেন না।
