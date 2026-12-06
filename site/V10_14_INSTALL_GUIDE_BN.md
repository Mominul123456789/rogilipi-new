# Rogilipi V10.14 — Installation ও ব্যবহার

১. Live Site পরিবর্তন করার **আগে** রোগীর রেকর্ড, Prescriptions এবং Knowledge Center → Backup থেকে JSON Export সংরক্ষণ করুন।
২. Complete Source ZIP extract করুন।
৩. Terminal থেকে `npm run build` এবং `npm test` চালান।
৪. Git-based Netlify deployment-এর জন্য সম্পূর্ণ Source Repository ব্যবহার করুন; build command `npm run build`, publish directory `dist`। `netlify/` Functions folder Repository-তে থাকবে। Static Drop ZIP দিয়ে শুধু static feature deploy হয়।
৫. পুরোনো Domain ও Browser Profile অপরিবর্তিত রাখুন; local data স্বয়ংক্রিয়ভাবে অন্য domain/device-এ যায় না।

## V10.14 Integrity Audit
Knowledge Center → **Knowledge Integrity Audit চালান**। প্রতিটি Error Code, Book, Edition, Page দেখে original source ও Indexed Entry যাচাই করুন। `Audit JSON Export` ক্লিক করলে প্রযুক্তিগত রিপোর্ট পাওয়া যাবে। এটি বই বা প্রেসক্রিপশন পরিবর্তন করে না।

## Real IndexedDB পরীক্ষা (Ubuntu)
```bash
python -m pip install playwright
sudo apt install chromium-browser  # আপনার Ubuntu সংস্করণে প্যাকেজের নাম ভিন্ন হতে পারে
python scripts/test-real-indexeddb-v10-14.py --chromium /usr/bin/chromium
```
Chromium অন্য path-এ থাকলে `--chromium`-এ সেই path দিন। Script নিজের temporary local HTTP server ও নতুন browser context ব্যবহার করে; কোনো production record পড়ে না। `net::ERR_BLOCKED_BY_ADMINISTRATOR` হলে browser/site policy পরীক্ষা বন্ধ করেছে; সেটাকে Success বলবেন না।

## Documentation
`BOOK_IMPORT_GUIDE_BN.md`-তে PDF/DOCX/EPUB/Image OCR ও page audit বিস্তারিত আছে। Knowledge Review-তে source check ও clinician acceptance আগের মতো পৃথক থাকবে।
