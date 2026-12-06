# Rogilipi V10.4.0 — Install & Update Guide (বাংলা)

## আপডেটের আগে
1. একই browser/device থেকে Prescription ও Patient Data-এর বিদ্যমান backup নিন।
2. Knowledge Center থেকে নতুন Knowledge Base JSON Backup export করুন; original files যুক্ত করতে checkbox চালু রাখুন।
3. পুরোনো site বা browser data মুছবেন না।
4. একই Netlify site/domain/origin-এ deploy করুন।

## Build ও Test
```bash
npm run build
npm test
python scripts/test-browser-v10.py
python scripts/test-browser-v10-3.py
python scripts/test-browser-knowledge-v10-4.py
```
`dist/` directory deploy করুন। Netlify Functions চালাতে Git-connected Netlify deploy প্রয়োজন; Static Drop-এ Functions চলে না।

## V10.4 Knowledge Center
- TXT, MD, Page JSON সরাসরি index হয়।
- PDF/DOCX/EPUB/স্ক্যানের original file Library-তে রাখুন। Local helper দিয়ে Page JSON তৈরি করে একই title/author/edition দিয়ে import করুন; pending original record-এর সঙ্গে link হবে।
- একই title/author-এর edition history Work ID-তে একত্রে দেখা যাবে। পুরোনো page records মুছে যাবে না।
- Search-এ সীমিত বাংলা-ইংরেজি synonym expansion আছে। ফলাফল মূল source passage দেখায়।
- মূল বইয়ের সঙ্গে text মিলিয়ে দেখা (`sourceCheckStatus`) এবং clinical review (`clinicalReviewStatus`) পৃথক।

## Knowledge Backup / Restore
- Knowledge Center → Knowledge Base Backup ও Restore।
- Export-এর সময় original file যুক্ত করলে JSON বড় হতে পারে।
- Restore/Merge নতুন record যোগ করে; একই ID-এর existing record overwrite করে না।
- Restore শেষে বই, version, page count ও search পরীক্ষা করুন।

## Data safety
- Patient Master, Prescription এবং Knowledge Base browser/device-local IndexedDB/localStorage-এ থাকে।
- একই origin বজায় না থাকলে browser-local data স্বয়ংক্রিয়ভাবে পাওয়া যাবে না।
- V10.4-এ Cloud Sync বা multi-device EHR নেই।
- কোনো নতুন বইয়ের তথ্য clinical approval পায় না শুধু index হওয়ার কারণে।
