# Rogilipi V10.17.0 — Safe Original PDF + Extracted Page JSON Linking

## এই রিলিজের লক্ষ্য

আগে PDF/DOCX/EPUB/ছবি আপলোডে মূল ফাইল Browser Library-তে রাখা হতো, কিন্তু Page JSON আপলোড করার পরে সেই তথ্য ভুল মূল বইয়ের সঙ্গে যুক্ত হতে পারত বা আলাদা বই হয়ে যেত। V10.17-এ **স্পষ্ট Source Selection ও SHA-256 matching** যুক্ত হয়েছে।

### নতুন সুবিধা
- PDF/DOCX/EPUB/JPG/PNG/WebP মূল ফাইল আপলোড করলে `Pending Extraction` থাকবে; Text Index হয়েছে বলে দাবি করা হবে না।
- মূল ফাইলের SHA-256 Browser-এ নির্ণয়ের চেষ্টা হয় (HTTPS/secure context প্রয়োজন)।
- Pending বইয়ের পাশে **এই বইয়ের Extracted Page JSON যুক্ত করুন** বাটন।
- Extracted Page JSON-এর `sourceFileSha256` ও `extractionReport.fileSha256` একই মূল ফাইলের digest-এর সঙ্গে মিললে তবেই Source Link তৈরি হয়।
- ভুল PDF বা অসংগত audit fingerprint হলে Import বন্ধ থাকবে; পুরোনো মূল বইয়ের রেকর্ড বদলাবে না।
- একই title/author-এর একাধিক বই থাকলেও auto-match হয় না; নির্দিষ্ট Source Book ID নির্বাচন করতে হবে।
- সঠিক Page JSON এলে মূল PDF-এর Blob, original Book ID, Title/Author/Edition ও Source Provenance ধরে রেখে Index তৈরি হয়।
- কোনো Page, Rubric, Remedy বা Relation Source Check/Doctor Review ছাড়া Accepted হয় না।
- আসল PDF থেকে তৈরি সম্পূর্ণ Synthetic QA PDF, Page JSON ও Extraction Audit উদাহরণ সংযুক্ত।

### আগের সুবিধা অক্ষত
- ১৯০টি Condition/Problem, Adaptive Case Taking, Doctor Inbox, Patient Master।
- Repertory/Materia Medica Source Search, Source-Verified Knowledge Graph।
- Clinician-selected Remedy candidate → blank Prescription Draft handoff।
- Bori/Liquid/LM Prescription Studio; finalized treatment record ও Delete Anytime/Trash/Restore।
- Versioned Knowledge Center, Duplicate Detection, Clinical Review, Integrity Audit ও Safe Backup Preflight।

## এখন PDF আপলোড করলে কী হবে?

| Input | কাজ করবে | এখনও করবে না |
| --- | --- | --- |
| TXT / MD | Index ও keyword search | পূর্ণ স্বয়ংক্রিয় clinical interpretation |
| Page JSON | Indexed pages, source search, Review Queue | Doctor approval ছাড়া accepted relation |
| Text PDF | মূল PDF Pending Extraction হিসেবে সংরক্ষণ | শুধু PDF upload করেই Text Index নয় |
| Scanned PDF/Image | মূল ফাইল সংরক্ষণ | Browser-এর ভিতরে automatic OCR নয় |
| DOCX/EPUB | মূল ফাইল সংরক্ষণ | Browser-এর ভিতরে automatic extraction নয় |
| PDF → Local Helper → Page JSON | Source hash check, original file link, indexed search | সর্বজনীন rubric/remedy extraction ও automatic prescribing নয় |

Automated QA result: **230/230 Node tests passed**; the source-linked synthetic PDF fixture was verified against its real extracted Page JSON. Chromium UI mock test and previous Case/Prescription regression tests passed. Real IndexedDB end-to-end still needs execution in a supported browser environment.

## Test / Install

```bash
npm run build
npm test
python scripts/test-source-link-v10-17.py
python scripts/test-browser-v10.py
python scripts/test-real-indexeddb-v10-16.py   # only on machines permitting localhost Chromium
```

Sample files: `examples/v10-17-source-link/`.

## পরীক্ষার সীমাবদ্ধতা

- নতুন Browser Test **mock Knowledge Engine** ব্যবহার করে; এটি IndexedDB persistence E2E নয়।
- Chromium localhost/remote domain navigation এই container environment-এ blocked; প্রকৃত production origin-এ IndexedDB E2E, storage quota এবং বড় PDF import আলাদা পরীক্ষার বিষয়।
- User-এর বাস্তব বই দেওয়া হয়নি; ২৫টি পূর্ণ licensed/copyright-permitted Corpus এখনো সংযুক্ত নয়।
- প্রতিটি extracted page, original edition, language, quote ও grade চিকিৎসক যাচাই করতে হবে।
- Cloud Sync, secure multi-user server database, role-permissions audit, Android APK এবং live deploy এখনো সম্পন্ন নয়।

## শেষ করার জন্য বাকি বড় কাজের বিভাগ

1. **One-step in-app PDF/DOCX/EPUB/OCR:** ব্যবহারকারীর ফোন/Browser থেকেই extraction, scanned PDF handling, বড় ফাইলের batching ও progress/retry।
2. **Actual Book Corpus & Source QA:** অনুমোদিত বই, OCR/page edition alignment, source/structured import, line/table/rubric review এবং reproducible QA।
3. **Clinician-reviewed Knowledge Graph:** বাংলা/ইংরেজি synonym coverage, edition-specific remedy/rubric relations, review workflow, explainable evidence, conflict handling।
4. **Production-grade EHR security and cloud sync:** Server-side authentication/authorization, encryption, medical-record retention/audit, Firebase/DB, device transfer, automatic backups।
5. **Real end-to-end & release:** Real IndexedDB tests, restore/recovery, Android APK, Netlify/Firebase deployment, device/browser regression and live QA.

এগুলো **পাঁচটি বড় কাজের বিভাগ**, ঠিক পাঁচটি ছোট version update নয়; প্রতিটির জন্য একাধিক iteration লাগতে পারে। বর্তমান build-কে full production-ready বলে দাবি করা হচ্ছে না।
