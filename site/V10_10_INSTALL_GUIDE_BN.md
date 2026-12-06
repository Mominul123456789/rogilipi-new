# Rogilipi V10.10 — Install & Use (বাংলা)

## Deployment
1. আগে রোগীর ডেটা ও Knowledge Center JSON Backup Export করুন।
2. একই domain/browser profile অপরিবর্তিত রাখুন; নতুন domain-এ browser IndexedDB নিজে যাবে না।
3. Complete Source ZIP extract করুন।
4. Git-based Netlify: build `npm run build`, publish `dist`; প্রয়োজন হলে `netlify/` functions repository-তে রাখুন। Static Drop-এ server functions নেই।
5. এটি local build artifact; আপনার Live Website-এ স্বয়ংক্রিয় deploy করা হয়নি।

## Book Import
- PDF/DOCX/EPUB/Image-এর জন্য `scripts/import-book.py` দিয়ে page JSON বানান।
- Ubuntu-তে dependencies: `python -m pip install -r requirements-book-import.txt`।
- OCR: `sudo apt install tesseract-ocr tesseract-ocr-eng tesseract-ocr-ben`।
- উদাহরণ: `python scripts/import-book.py mybook.pdf --ocr-if-low-text --ocr-lang eng+ben --output mybook-pages.json`।
- Knowledge Center-এ বইয়ের title/author/edition দিয়ে JSON Import করুন।
- Import Status-এ exact/repeated/near duplicate এবং source audit দেখুন।

## V10.10 নতুন কাজ
- Book List → **Near-duplicate Review**: কাছাকাছি পৃষ্ঠা/সংস্করণ দেখুন; তথ্য নিজে থেকে মুছবে না।
- Book List → **অধ্যায় মানচিত্র**: বইয়ে প্রকাশিত Chapter/Section heading ও source page দেখুন।
- Book List → **Offline Candidate Scan**: explicit `Remedy:`, `Rubric:`, `Symptom:`, `Modality:` লাইন ও source page দেখুন।
- **Pending Review Queue-এ যোগ করুন**: শুধু source-cited Candidate নতুন Entity হিসেবে যোগ হয়। এরপর Knowledge Center-এ আগে **Source Check**, তারপর **Entity Review/Accept** করুন।
- কোনো patient consent pop-up বা অতিরিক্ত prescription approval dialog যোগ করা হয়নি। Existing role and confidentiality rules বহাল।

## Source integrity
- Related editions, quote/page evidence এবং origin অপরিবর্তিত রাখা হয়।
- Similarity score clinical similarity বা remedy appropriateness নয়।
- OCR-এ printed page numbers এবং text যাচাই করুন।
- উপযুক্ত বইয়ের লাইসেন্স/ব্যবহারের অধিকার মেনে Import করুন।
