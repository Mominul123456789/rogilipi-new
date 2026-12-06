# Rogilipi V10.23 — Install Guide

**আপনার পূর্বের Netlify Project-এই** V10.23 Static ZIP Deploy করুন; নতুন Netlify Site তৈরি করবেন না।

1. Netlify Dashboard > আগের Site `imaginative-bunny-8e82c7`।
2. নতুন Static ZIP Upload করে Publish করুন।
3. একই Browser/Origin-এ আগের indexed বই থাকলে নতুন করে আপলোড করার প্রয়োজন নেই।
4. Prescription Page > **বই দিয়ে বিশ্লেষণ** চাপুন। নতুন ফলাফলে Pending সম্পর্কও সূত্রসহ দেখাবে।
5. একই ভাবে Case Taking-এর Book Analysis বাটনও কাজ করবে।

### নতুন বই আপলোড
- Knowledge Center > নতুন বই/টেক্সট যোগ করুন > chapters[]-ভিত্তিক JSON নির্বাচন করুন।
- Index এবং Candidate Staging শেষ হলে অন্য কিছু Import/Accept না করে কেস থেকে Analyze করুন।
- শুধু pages[]/TXT থাকলে প্রাসঙ্গিক উদ্ধৃতি পাওয়া যেতে পারে, সবক্ষেত্রে Remedy Comparison নয়।

### API
Book Analysis **Offline**। এই ZIP দিয়ে Direct AI API চালু হয় না; পরে API সংযোগে Complete Source-এর Netlify Functions Deploy, server-side key ও নিরাপদ Doctor Login লাগবে।

### ডেটা
Same Origin এবং Same Browser না হলে IndexedDB-তে পুরোনো বই নাও দেখা যেতে পারে। প্রকৃত রোগীর তথ্য থাকলে আপডেটের আগে Backup নিতে হবে। Test Book-এর Backup আপনার ইচ্ছাধীন।
