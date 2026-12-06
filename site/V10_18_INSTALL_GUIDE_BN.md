# V10.18 ইনস্টলেশন ও ব্যবহার

1. আগের ব্রাউজারের রোগী রেকর্ড ও Knowledge Backup নিজের নিয়ন্ত্রণে নিরাপদে রাখুন।
2. Static Site Deploy-এর জন্য `Rogilipi_V10_18_Netlify_Static_Drop.zip` খুলে `dist`-এর ফাইল Host করুন। AI Netlify Functions-এর মতো সার্ভার ফিচারের জন্য Complete Source ZIP-এর `netlify/` ফাংশনও Deploy করতে হবে।
3. Knowledge Center (`/book-library/`) খুলুন। আপনার ব্যবহারের অধিকার আছে এমন UTF-8 TXT/MD বই নির্বাচন করুন। সম্ভব হলে Title, Author, Edition লিখুন। **বই সংরক্ষণ ও Knowledge Index তৈরি** চাপুন।
4. Import Status-এ কতগুলো Entity/Relation **Pending Review** হয়েছে দেখুন। Source Check এবং Clinical Review করুন। প্রতিটি Relation-এর বই, সংস্করণ, পৃষ্ঠা ও উদ্ধৃতি মিলিয়ে নিন।
5. `/case/` থেকে রোগীর Case Taking করুন; Case-to-Repertory Workspace-এ **এক ক্লিকে Auto Medicine Analysis** চাপুন। Accepted relations থাকলে Evidence Comparison দেখাবে।
6. অথবা `/prescription/`-এ বর্তমান রোগীর কেস খুলুন; **এক ক্লিকে Medicine Analysis** চাপুন। Clinician কোনো Candidate নির্বাচন করলে আগের Candidate Review UI-তে সেটি দেখাবে; সেখানে যাচাই করে Draft-এ নাম নিন। Potency/Dose/Duration শূন্য থাকবে।

## সাধারণ TXT লিখলে কেন Remedy Result শূন্য হতে পারে?

TXT-এর সব লেখা Search Index-এ থাকবে, কিন্তু অনুমোদিত Remedy–Symptom/Modality বা Rubric–Remedy Relation না থাকলে **Auto Medicine Analysis** ইচ্ছাকৃতভাবে কোনো অনুমিত Remedy দেখাবে না। এটিই Source Verification-এর নিরাপত্তা নিয়ম।

## টেস্ট

```bash
npm test
python scripts/test-browser-v10.py
```

## সীমাবদ্ধতা

- পূর্ণ স্বয়ংক্রিয় Free-Prose medical relation inference নেই।
- নতুন Automated Tests বাস্তব Doctor/Patient clinical validation-এর বিকল্প নয়।
- Static ZIP-এ server-side Netlify Functions নেই।
- IndexedDB তথ্য browser/device-specific; secure Cloud Sync এখনো যুক্ত নয়।
