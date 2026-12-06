# Rogilipi V10.13.0 — QA Report (বাংলা)

## Build ও Automated Tests
- `npm test` (`npm run build` + Node test suite): **১৯৫/১৯৫ পাস**।
- New V10.13 unit tests: বাংলা ও Banglish lexical hints, `nausea` বনাম `vomiting`, `headache` বনাম `migraine`, Accepted-only search, source-review readiness, edition/quote checks এবং static build content।
- `node --check` (Knowledge Engine, Knowledge Center, Bilingual Review, Case Bridge): সফল।

## Chromium UI Smoke Tests
- `scripts/test-v10-13-bilingual-review.py`: সফল — বাংলা query থেকে Accepted source search; ready/blocked queue filters; Review Note pass-through; JavaScript errors ০। **Mock Knowledge Engine data ব্যবহার হয়েছে।**
- `scripts/test-prose-table-v10-12.py`: সফল — ৩টি source-specific candidate থেকে চিকিৎসকের নির্বাচিত ২টি Pending Review-তে stage; mock engine।
- `scripts/test-relations-v10-11.py`: সফল — পাঁচটি explicit source relation; selected-only staging; mock engine।
- `scripts/test-knowledge-center-v10-10.py`: সফল — Chapter Map, near-duplicate এবং offline candidate UI; mock engine।
- `scripts/test-case-repertory-v10-7.py`: সফল — Case facts, patient ID exclusion, Symptom/Rubric/Repertory/Materia Medica UI; mock engine।
- `scripts/test-browser-v10.py`: সফল — ১৯০-condition Case Taking, Doctor Inbox handoff, Prescription candidate Draft, dated treatment, Delete/Restore ও Home। Browser page errors ০।

## V10.13-এ যাচাই করা মূল নিয়ম
- বাংলা, Banglish ও ইংরেজির সীমিত শব্দতালিকা কেবল **Search Hint**। কোনো clinical equivalence, Rubric/Remedy Relation বা automatic prescription তৈরি করে না।
- শুধু `reviewStatus=accepted` Entity অনুসন্ধানের ফল হিসেবে দেখায়।
- Pending Entity/Relation-এর source page, source version, page check, মূল quote ও accepted endpoints-এর অবস্থা দেখে Readiness দেখায়।
- UI-তে Ready দেখানো **Clinical Approval নয়**; চিকিৎসককে নিজে `গ্রহণ` চাপতে হয়।
- Entity/Relation `accepted` করার মুহূর্তেও সংশ্লিষ্ট IndexedDB transaction-এ page, version, quote এবং Relation-এর endpoints যাচাই হয়।
- চিকিৎসক চাইলে Review Notes সংরক্ষণ করতে পারেন। কোনো অতিরিক্ত Confirmation Popup যোগ হয়নি।
- পুরোনো রোগীর ডেটা বা পুরোনো সূত্রের কোনো স্বয়ংক্রিয় Merge/Delete নেই।

## সীমাবদ্ধতা
- Production IndexedDB browser end-to-end test চালানো যায়নি: এই পরিবেশে Localhost browser navigation `ERR_BLOCKED_BY_ADMINISTRATOR` হয়েছে। তাই live real-book ingestion → source-check → approval workflow-এর পূর্ণ যাচাই দাবি করা যাচ্ছে না।
- Bilingual dictionary সীমিত; পুরো বাংলা/ইংরেজি medical semantics ও Banglish বাক্য বোঝার AI নয়।
- ২৫টি বইয়ের লাইসেন্সযুক্ত পূর্ণ corpus এই ZIP-এ নেই; অনুমোদিত বই আলাদাভাবে আমদানি করতে হবে।
- Live AI, Cloud Sync, multi-device, Android APK, server-side encryption এবং Production Deployment এই Release-এ নেই।
- Software tests clinical correctness, treatment effectiveness বা patient outcome যাচাই করে না।

## পুনরায় পরীক্ষা

```bash
npm run build
npm test
python scripts/test-v10-13-bilingual-review.py
python scripts/test-prose-table-v10-12.py
python scripts/test-relations-v10-11.py
python scripts/test-knowledge-center-v10-10.py
python scripts/test-case-repertory-v10-7.py
python scripts/test-browser-v10.py
```
