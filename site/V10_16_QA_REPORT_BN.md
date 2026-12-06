# Rogilipi V10.16.0 — QA Report (বাংলা)

## Release Scope
- Source Checked → needs_check/pending হলে Accepted Entity ও Relation স্বয়ংক্রিয়ভাবে Pending Review-এ ফেরত পাঠানো।
- Accepted Entity Pending/Rejected করলে তার সঙ্গে যুক্ত Accepted Relation invalidation।
- Read-only Source-Verified Knowledge Graph (checked source page, exact source quote, same edition, correct relation direction)।
- Book Import atomicity: duplicate Version/Page ID হলে পূর্বের source overwrite নয়, transaction abort।
- Knowledge Center-এ Source Check প্রত্যাহার এবং review rollback count দেখানো।

## Automated Tests
- `npm run build` — সফল।
- `npm test` — **২২৩/২২৩ Automated Node Tests পাস**।
- V10.16 Graph/Revocation tests — ৯টি; transaction simulation tests — ৫টি।
- Review transaction simulation-এ source withdrawal, associated entity/relation invalidation, re-check-এর পর approval reset না হওয়া, Review downgrade এবং collision rollback পরীক্ষা হয়েছে।
- JavaScript syntax checks — Knowledge Engine, Library, Source Graph ও Workspace পাস।

## Browser Tests
- `python scripts/test-source-graph-v10-16.py` — Chromium mobile smoke test পাস; যাচাইকৃত source দেখা যায়, unchecked entity/relation বাদ; browser errors শূন্য। **এই test synthetic IndexedDB result/mock storage ব্যবহার করেছে।**
- আগের V10.15 Backup Preflight, V10.14 Integrity UI, V10.13 Bengali Search, Case-to-Repertory এবং Case/Prescription/Home regression smoke test পাস।
- পুরোনো ১৯০টি condition, Bori/Liquid/LM Prescription এবং Delete/Restore flow বদলানো হয়নি।

## Important Integrity Rules
- Source page status changes and dependent review invalidation একই IndexedDB transaction-এ সম্পন্ন করার জন্য লেখা হয়েছে।
- Re-check automatically returns only the page to Checked; old Entity/Relation acceptance silently restored হয় না।
- Version/Page duplicate key ব্যবহার করে Book Import-এ পুরোনো source overwrite করার পরিবর্তে transaction abort হয়।
- New source graph independently validates checked page, exact quote, edition, endpoints and relation direction even if legacy row accidentally remains marked Accepted.
- Source metadata, prior reviewer notes and original book pages are retained.

## Not Yet Verified Here
- প্রকৃত **Chromium IndexedDB End-to-End** test: এই execution environment-এ localhost ও file URL-এর browser navigation `ERR_BLOCKED_BY_ADMINISTRATOR` হওয়ায় চালানো যায়নি। V10.16 script চালিয়ে এই blocker পুনরায় যাচাই করা হয়েছে; এটিকে pass হিসেবে গণনা করা হয়নি।
- `scripts/test-real-indexeddb-v10-16.py` সোর্স ZIP-এ আছে; localhost navigation অনুমোদিত Ubuntu/Chromium পরিবেশে চালাতে হবে।
- Real licensed Materia Medica/Repertory corpus-এর সঙ্গে data-level clinical validation করা হয়নি।
- Live AI extraction, Cloud Sync, multi-device EHR, server-side encryption, Android APK এবং production deploy এই release-এ নেই।
- Automated tests clinical appropriateness বা চিকিৎসার ফল প্রমাণ করে না।

## Repeatable QA Commands

```bash
npm run build
npm test
python scripts/test-source-graph-v10-16.py
python scripts/test-backup-preflight-v10-15.py
python scripts/test-v10-14-integrity-ui.py
python scripts/test-v10-13-bilingual-review.py
python scripts/test-case-repertory-v10-7.py
python scripts/test-browser-v10.py
python scripts/test-real-indexeddb-v10-16.py --chromium /usr/bin/chromium
```
