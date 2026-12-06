# Rogilipi V10.20 — QA Report

## পরীক্ষার ফল

- Node automated suite: **260/260 পাস** (নতুন Smart JSON test 6/6 সহ)।
- Python book-extraction tests: **2/2 পাস**।
- Chromium Case Taking, Home, Prescription regression: **পাস**, page error 0।
- Chromium Case-to-Repertory bridge test: **পাস**।
- Chromium Knowledge Center mock UI regression: **পাস** (duplicate import নতুন ঘোস্ট বই তৈরি করে না)।
- Chromium V10.20 Smart JSON Mobile Upload UI test: **পাস** (mocked IndexedDB; ২টি Virtual Section ও ৩টি Pending Relation, no page errors)।
- বইয়ের ১০টি Chapter-যুক্ত বাস্তব ব্যবহারকারীর JSON আলাদা করে parser-এ পরীক্ষা: ১১টি Virtual Section, ১৪১টি inferred নয়—স্পষ্ট structured list-ভিত্তিক ঐতিহাসিক pending relation candidate; source quote প্রতিটির Indexed Text-এ রয়েছে।
- একটি Remedy-তে **১০,০০০টি synthetic Symptom** দিয়ে conversion ও batch plan test পাস। বাস্তব বড় IndexedDB performance নয়।
- Browser-এর প্রকৃত IndexedDB End-to-End Test: **এই পরিবেশে হয়নি**। Chromium navigation `ERR_BLOCKED_BY_ADMINISTRATOR` দিয়ে আটকেছে। নিজস্ব কম্পিউটারে চালানোর জন্য `scripts/test-v10-20-real-idb.py` রয়েছে।
- Live Provider API/Netlify Functions: এই Release-এ **লাইভ পরীক্ষিত নয়**।

## প্রধান সতর্কতা

- Generated virtual sections বইয়ের মুদ্রিত Page Number নয়। কোনো নতুন Remedy বা Dose বানানো হয় না।
- Structured Candidate সবই pending; Source Quote Match চিকিৎসাগত সত্য/কার্যকারিতার প্রমাণ নয়।
- JSON বারবার import করলে same-work content duplicate শনাক্ত হয়। আগের সংস্করণের Pending Stage অসম্পূর্ণ হলে same original JSON নির্বাচন করে staging আবার চালানো যাবে; কোনো নতুন Book row না বানানোর ব্যবস্থা।
- ডেটা Browser-local; সম্পূর্ণ Device Storage Persistence বা Cloud Sync নেই। Browser quota অনুমতি ও Site Data deletion-এর ঝুঁকি রয়ে গেছে।
- Clinical Review-এর জন্য ৪০ করে Pagination; bulk clinical auto-approval নেই।
- Input ফাইল বড়, সাধারণ অচেনা JSON schema, এবং ৩ × ৫০০-পৃষ্ঠার পূর্ণ বাস্তব ডেটা benchmark এখনও বাকি।
