# Rogilipi V10.13 — Bilingual Knowledge Search & Clinical Review Readiness

## নতুন সুবিধা

**বাংলা–ইংরেজি অনুসন্ধান:** কিউরেটেড সীমিত বাংলা, Banglish ও ইংরেজি শব্দতালিকা থেকে headache, nausea, vomiting, migraine, cough, shortness of breath ইত্যাদির জন্য বাংলা–ইংরেজি *search hints* পাওয়া যায়। যেমন, `মাথা ব্যথা` থেকে `headache` অনুসন্ধান করা সম্ভব। `বমিভাব` ও `বমি` আলাদা; `মাইগ্রেন` এবং সাধারণ মাথাব্যথাও আলাদা অনুসন্ধান। এই সাহায্য *চিকিৎসাগত সমতুল্যতা নয়*। শুধু Accepted, source-specific Entity দেখাবে। বইতে না থাকলে কোনো তথ্য বানাবে না।

**Case Taking-এ বাংলা Search:** কেসের বিদ্যমান Symptom/Modality search-এ বাংলা শব্দ লিখলে সম্ভব হলে নিরাপদ English keyword দিয়ে Accepted বইয়ের Entity অনুসন্ধান হবে। চিকিৎসকই Symptom, Rubric ও Remedy যাচাই করে নির্বাচন করবেন।

**Clinical Review Readiness:** Pending Entity/Relation-এর সঠিক source version, source-checked page, উদ্ধৃতি এবং উভয় Entity-এর অবস্থা দেখে Review Queue-এ ready/blocked দেখাবে। Filter করে ready/blocked দেখা যায়। চিকিৎসক ঐচ্ছিক Review Note দিতে পারবেন। কোনো auto-accept নেই।

**আরও কঠোর অনুমোদন যাচাই:** Entity এবং Relation Accept করার মুহূর্তেও IndexedDB থেকে উৎসের page, version, মূল quote এবং Relation-এর উভয় endpoint আবার যাচাই করা হয়। স্ক্রিনে ready দেখালেও চিকিৎসক নিজে Accept করবেন।

## আগের ফিচার অক্ষত

১৯০টি সমস্যা/রোগের Case Taking, Doctor Inbox, Patient Master, Repertory/Materia Medica comparison, Prescription Candidate handoff, Bori/Liquid/LM Prescription, যেকোনো সময় Delete ও Restore, Versioned Knowledge Index এবং সব আগের Book Scanner।

## সীমাবদ্ধতা

- বাংলা–ইংরেজি dictionary সীমিত; clinical terminology বা প্রেক্ষিতের সম্পূর্ণ semantic understanding নয়।
- স্বয়ংক্রিয়ভাবে কোনো synonym accepted alias-এ পরিবর্তন হয় না।
- Full real-book corpus ও clinician validation অন্তর্ভুক্ত নয়।
- Live AI, Cloud Sync, Android APK, multi-device security এবং Live Deploy হয়নি।
- Browser smoke tests mock Knowledge Engine দিয়ে UI যাচাই করে; real production IndexedDB import → clinical approval end-to-end test এখানে browser localhost restriction-এর কারণে করা যায়নি (`ERR_BLOCKED_BY_ADMINISTRATOR`)।

## QA ফল
- **১৯৫/১৯৫ Node automated tests পাস**।
- নতুন Bengali/Banglish Search + Clinical Review Browser UI Test পাস।
- আগের Book Scanner, Case Taking, Prescription ও Delete/Restore Browser Regression Tests পাস।

## Test

```bash
npm run build
npm test
python scripts/test-v10-13-bilingual-review.py
python scripts/test-browser-v10.py
```
