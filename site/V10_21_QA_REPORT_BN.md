# Rogilipi V10.21 — QA Report (বাংলা)

## চূড়ান্ত পরীক্ষার ফল (২১ নভেম্বর ২০২৬)

- `npm test` (Build + Node Automated Tests): **267/267 PASS**।
- `python scripts/test-direct-ai-v10-21.py`: **PASS** — মোবাইল UI: Preview, Personal Identifier Redaction, Mock Server Token/Cost, Over-limit Block, Prescription-side Static Fallback।
- `python scripts/test-direct-ai-v10-19.py`: **PASS** — পুরোনো Doctor/Client Flow Regression।
- `python scripts/test-v10-20-smart-upload-ui.py`: **PASS** — Smart JSON Import UI (Mock IndexedDB)।
- `python scripts/test-browser-v10.py`: **PASS** — ১৯০টি সমস্যার Case Taking, Doctor Handoff, Prescription ও Delete/Restore, কোনো Browser Page Error নেই।
- `python scripts/test-source-graph-v10-16.py`: **PASS** — Source-checked Graph UI (Mock Data)।
- `python -m unittest discover -s tests -p 'test_import_book_v10_9.py'`: **2/2 PASS**।
- Original Online AI code: authenticated request, same-origin requirement, disabled-by-default, `store:false`, structured JSON output, no automatic Prescription fields; Mock Request Tests included।
- নতুন: Server Readiness status only after Doctor Session; Client/Server Bengali PII label filtering; ২৪০-fact / ৩৬k-character preflight; actual Provider Usage / optionally configured token rates।

## সীমাবদ্ধতা (পরিষ্কারভাবে জানানো)

- **বাস্তব OpenAI API Key নেই এবং Live Provider Call হয়নি**। Request/Response API Logic Mock দিয়ে পরীক্ষা হয়েছে।
- **Live Netlify Site-এ V10.21 Deploy করা হয়নি**। এখানে Static ZIP ও Full Source ZIP তৈরি হয়েছে।
- **বাস্তব ফোনের IndexedDB Persistence End-to-End Test হয়নি**। New Browser UI Tests synthetic/mocked DB/Provider ব্যবহার করেছে; Storage Reliability নিশ্চিত হয়নি।
- Actual Patient Data/Role Auth/Encrypted Cloud Storage-এর পূর্ণ Production Security Audit হয়নি। আপাতত শুধু কাল্পনিক রোগীর তথ্য দিয়ে পরীক্ষা।
- Client/Server PII Filter সব ব্যক্তিগত পরিচয়কে নিশ্চিতভাবে ধরতে পারে না; free text চিকিৎসককে পরীক্ষা করতে হবে।
- AI শুধু ঐতিহাসিক হোমিওপ্যাথিক বর্ণনা তুলনা করে; চিকিৎসার কার্যকারিতা বা নির্দিষ্ট ওষুধ-নির্বাচনের প্রমাণ নয়।
- Static ZIP-এ Functions নেই। **API চালাতে Netlify CLI/Git দিয়ে Full Source + Functions Deploy করতে হবে**। পরবর্তীতে API Key ও Model Env-এ বসাতে হবে।
