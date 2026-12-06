# Rogilipi V10.15.0 — Knowledge Backup Preflight & Safe Restore

## এই সংস্করণের কাজ

**Knowledge Center → Backup & Restore**-এ নতুন **Read-only Backup Preflight** যুক্ত হয়েছে। আগের JSON Knowledge Backup Restore-এর আগে সিস্টেমটি Book, Edition, Page, Entity, Relation এবং মূল source quote-এর সংযোগ পরীক্ষা করে।

- ফাইলের format/schema, একই Backup-এ duplicate ID, missing Book/Edition/Page, ভুল edition reference শনাক্ত।
- Indexed source page-এর সঙ্গে Entity ও Relation-এর source quote মেলে কি না পরীক্ষা।
- Accepted Entity/Relation-এর জন্য source-checked page এবং Relation-এর accepted endpoint যাচাই।
- Relation-এর direction (rubric→remedy, remedy→symptom ইত্যাদি) পরীক্ষা।
- আগে থেকে থাকা একই ID-এর রেকর্ড overwrite না করে Skip; content mismatch হলে Warning।
- সমস্যা থাকলে Restore **শুরুই হবে না**; Preview নিজে কোনো IndexedDB write করে না।
- UI-তে কত বই, সংস্করণ, পৃষ্ঠা, Entity ও Relation যোগ হবে এবং কোন ত্রুটি আছে তা দেখা যাবে।
- Restore বাটন চাপলেও আবার preflight চলে; শুধু আগে Preview চালানো হয়েছিল বলে তার পুরোনো ফলকে বিশ্বাস করা হয় না।
- পুরোনো V10.14 Knowledge Integrity Audit, Case Taking, Repertory/Materia Medica, Prescription Studio ও Delete/Trash/Restore অক্ষত।

## ব্যবহারের নিয়ম

1. Knowledge Center খুলুন।
2. **Knowledge Base Backup ও Restore** বিভাগে পুরোনো JSON নির্বাচন করুন।
3. **Backup আগে পরীক্ষা করুন (Read-only)** চাপুন।
4. Missing version/page, invalid quote বা relation error থাকলে রিপোর্টে দেখাবে। ডেটা বদলাবে না।
5. Preflight পাস করলে **যাচাই করে Backup Restore / Merge** চাপুন।
6. Merge শেষ হলে Book Library/Knowledge Integrity Audit দেখে ফল যাচাই করুন।

## QA ফল
- 209/209 Automated Node Tests পাস।
- নতুন Backup Preview/Restore সহ আগের Knowledge Center, Clinical Review, Case Taking ও Prescription-এর Chromium UI smoke tests পাস।
- প্রকৃত IndexedDB E2E এখানে প্রশাসনিক navigation restriction-এর কারণে যাচাই করা যায়নি।

## বাস্তব IndexedDB পরীক্ষা

`python scripts/test-real-indexeddb-v10-15.py --chromium /usr/bin/chromium` চালালে সত্যিকারের Chromium secure origin-এ Book Import → Source Check → Structured Entity/Relation Acceptance → Integrity Audit → Backup Preflight → Invalid Restore Rejection → Fresh-context Restore → Duplicate-safe Repeat পরীক্ষা করা হবে।

**এই পরিবেশে Localhost/ফাইল URL-এ Chromium navigation প্রশাসনিকভাবে বন্ধ।** তাই এখানে ওই বাস্তব IndexedDB E2E পরীক্ষা সফল হয়েছে বলে দাবি করা হচ্ছে না। নতুন GUI-এর Chromium পরীক্ষা Mock Knowledge Engine দিয়ে এবং preflight logic-এর Node unit tests দিয়ে করা হয়েছে।

## সীমাবদ্ধতা

- Knowledge Backup-এর Source Link অখণ্ডতা পরীক্ষা করে; OCR correctness, চিকিৎসাগত যথার্থতা বা কোনো Remedy-এর কার্যকারিতা নিশ্চিত করে না।
- Backups source text-এর সঙ্গে যুক্ত করা না থাকলে Restore আটকে যেতে পারে; উৎস যাচাই করে সংশোধিত Backup ব্যবহার করুন।
- **পূর্ণ ২৫টি বইয়ের corpus এই ZIP-এ নেই।** অনুমোদিত বই আলাদাভাবে Import করতে হবে।
- Cloud Sync, multi-device EHR, Android APK ও লাইভ Netlify Deployment এই আপডেটে নেই।
- Browser-local patient data নতুন device/domain-এ নিজে থেকে sync হয় না। Deploy-এর আগে Patient Data ও Knowledge Backup নিন।

## Reproducible Commands

```bash
npm run build
npm test
python scripts/test-backup-preflight-v10-15.py
python scripts/test-real-indexeddb-v10-15.py --chromium /usr/bin/chromium
python scripts/test-browser-v10.py
```
