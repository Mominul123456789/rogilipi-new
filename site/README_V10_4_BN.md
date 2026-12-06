# Rogilipi V10.4.0 — Versioned Master Knowledge Base Update

## V10.4-এ যা নতুন

### ১. বই ও সংস্করণের ইতিহাস
- একই Title + Author-এর বিভিন্ন Edition একটি Work ID-তে সম্পর্কিত হয়।
- প্রতিটি import/index একটি পৃথক source version হিসেবে থাকে।
- পুনরায় index করলে আগের edition/page index মুছে যায় না।
- প্রতিটি page record-এ Book, Author, Edition, Page, Work ID, Version ID, content fingerprint ও source type থাকে।
- আগের V10.3 Knowledge DB স্বয়ংক্রিয়ভাবে schema v3-এ migrate হয়; পুরোনো page row সংরক্ষিত থাকে।

### ২. উৎস যাচাই বনাম Clinical Review
- `sourceCheckStatus` দিয়ে মূল বইয়ের পৃষ্ঠার সঙ্গে extraction মিলিয়ে দেখা আলাদা।
- `clinicalReviewStatus` আলাদা থাকে; উৎসের লেখা মিলিয়ে দেখলেই clinical approval হয় না।
- নতুন page default-এ `pending_review` থাকে।

### ৩. বাংলা-ইংরেজি ধারণাভিত্তিক অনুসন্ধান
- মাথাব্যথা/headache, তৃষ্ণা/thirst, ঘুম/sleep, গরম/ঠান্ডা/thermal, বাড়ে/worse, কমে/better, জ্বালা/burning, চুলকানি/itching, উদ্বেগ/anxiety ইত্যাদি সীমিত synonym expansion।
- ফলাফলে মূল বইয়ের উদ্ধৃতি ও source provenance থাকে।
- এটি synonym-based source search; validated Repertory mapping বা diagnosis নয়।

### ৪. Knowledge Base Backup ও Restore/Merge
- Books, versions, indexed pages ও source references JSON backup-এ export হয়।
- চাইলে original PDF/DOCX/EPUB/image file-ও backup-এ যুক্ত হয়।
- Restore/Merge-এ একই ID-এর existing record overwrite হয় না; নতুন record যোগ হয়।
- নতুন device/domain-এ যাওয়ার আগে backup export করে রাখতে হবে।

### ৫. Pending source file-এর সঙ্গে extracted JSON যুক্ত করা
- PDF/DOCX/EPUB আগে Library-তে রাখা হলে, একই Title, Author ও Edition-এর Page JSON import করলে সেটি pending source record-এর সঙ্গে link হয়।
- original file ও extraction file-এর নাম আলাদা provenance-এ রাখা হয়।

## আগের সুবিধা অপরিবর্তিত
- ২২টি বিভাগ ও ১৯০টি রোগ/সমস্যার Case Taking।
- Patient Master, Doctor Inbox, Mental/Physical Generals, existing adaptive/conditional questions।
- Prescription Studio Bori/Liquid/LM, dated treatment records, immediate Delete-to-Trash, Restore, Copy/PDF/Print/Share।
- V10.3 local Knowledge Search এবং book extraction helper।

## পরীক্ষা
- `npm run build`
- `npm test`
- `python scripts/test-browser-v10.py`
- `python scripts/test-browser-v10-3.py`
- `python scripts/test-browser-knowledge-v10-4.py` (real IndexedDB integration; run in an environment that permits localhost browser navigation)

## সীমাবদ্ধতা — স্পষ্টভাবে
- এই ZIP-এ ২৫টি প্রস্তাবিত বইয়ের পূর্ণ কপি নেই। অনুমোদিত source file আলাদাভাবে যোগ করতে হবে।
- PDF/DOCX/EPUB/OCR extraction local helper দিয়ে Page JSON তৈরি করে import করতে হয়।
- synonym expansion কেবল search সহায়তা; এটি পূর্ণ Symptom Knowledge Graph নয়।
- edition-specific Repertory rubric-to-remedy-grade database এখনো তৈরি হয়নি।
- পূর্ণ Materia Medica graph, clinically validated Remedy Comparison, production AI credentials, Cloud Sync ও multi-device server database এখনো পরবর্তী পর্যায়ের কাজ।
- browser/device-local data স্বয়ংক্রিয়ভাবে নতুন domain বা device-এ যায় না। Backup/Restore ব্যবহার করুন।
- সফটওয়্যার QA চিকিৎসাগত নির্ভুলতা বা চিকিৎসার কার্যকারিতা যাচাই করে না।
