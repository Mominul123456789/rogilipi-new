# রোগীলিপি V6 — Smart Control Preview 2 / Permanent Delete

**পরীক্ষামূলক সোর্স প্যাকেজ। লাইভ রোগীর তথ্য ব্যবহার করবেন না।** Preview 1-এর ওপর সীমিত পরিবর্তন।

## কী যুক্ত হয়েছে
- আগের Delete থেকে Trash অথবা Permanent Delete; Trash থেকেও Permanent Delete।
- পূর্ণাঙ্গ একটি ভিজিটের কেস অপসারণ (চূড়ান্ত চিকিৎসা রেকর্ড না থাকলে); খসড়া Rx-এর পরিচিতি ও ওষুধ অক্ষত।
- নির্বাচিত রোগীর সব স্থানীয় ভিজিট/খসড়া অপসারণ (চূড়ান্ত চিকিৎসা রেকর্ড না থাকলে)। নাম বা ফোনের অস্পষ্ট মিল দিয়ে অন্য রেকর্ড মুছবে না।
- সুনির্দিষ্ট আইডি ধরে master, Rx copies, case library, Trash, IndexedDB draft/attachments, matching outbox এবং পুরোনো AI রিপোর্ট অপসারণের কোড।
- চিকিৎসকের বর্তমান সেশন, নতুন পাসওয়ার্ড যাচাই, same-origin API, চূড়ান্ত সম্মতি। সার্ভার নিশ্চিত না করলে স্থানীয় ডিলেট শুরু হয় না।
- SQL-এ exact UUID tombstone ও insert guard; একই UUID দিয়ে পুনরায় submit/backup আটকানো। স্থানীয় tombstone, stale-tab Rx write guard এবং পুরোনো backup restore block।

## ইচ্ছাকৃত নিরাপত্তা সীমা
- Permanent Delete অনলাইনেই করা যাবে। অফলাইনে স্থায়ী ডিলেট বা pending deletion queue নেই।
- একাধিক ভিজিটের মধ্যে একটি নির্দিষ্ট ভিজিট স্থায়ীভাবে ডিলেট এখনো সমর্থিত নয়; সম্পূর্ণ রোগীর অপশন আলাদা।
- চূড়ান্ত Rx, legacy finalized medicine, completed case অথবা শনাক্ত করা encrypted vault/backup থাকলে স্থায়ী ডিলেট বন্ধ। রোগীর তথ্য ভুল করে হারানো আটকানোর জন্য এই সীমা; বৈধ রেকর্ড সংরক্ষণনীতি আলাদাভাবে নির্ধারণ করতে হবে।
- একই আইডির রেকর্ডই লক্ষ্য। আলাদা ID-তে থাকা পুরোনো/অজানা কপি, অন্য ডিভাইস, ইতিমধ্যে শেয়ার করা PDF এবং বাইরের ব্যাকআপ মুছবে না। বর্তমান ডিভাইসে purge marker থাকলে পুরোনো backup restore বন্ধ; নতুন ডিভাইসে আলাদা backup restore পুরোপুরি আটকানো হয়নি।
- স্থানীয় স্টোরেজ ও সার্ভার একক transaction নয়; সার্ভার সফল হয়ে স্থানীয় স্টোরেজ ব্যর্থ হলে স্থানীয় cleanup পুনরায় যাচাই করতে হবে। অপরিবর্তনীয় ডিলেটের আগে অন্য ট্যাব বন্ধ করুন।
- Tombstone-এ ID/সময় (সার্ভার) বা ID/mode (স্থানীয়) থাকবে; রোগীর নাম/লক্ষণ নয়। এটি forensic secure erase নয়।

## পরীক্ষার ফলাফল
- `npm test` — 109/109 PASS (নতুন 6 সহ)। পরীক্ষাগুলো unit, static regression ও mocked API; প্রকৃত Supabase নয়।
- Controller transpilation এবং JavaScript syntax check সফল।
- Chromium-এর বাস্তব IndexedDB integration পরীক্ষা শুরু হলেও browser navigation `ERR_BLOCKED_BY_ADMINISTRATOR`; পূর্ণ ব্রাউজার পরীক্ষা অসম্পূর্ণ।
- `npm run build` ব্যর্থ: React/React DOM/types dependencies অনুপস্থিত। SQL migration কোনো database-এ প্রয়োগ বা execute করে যাচাই করা হয়নি।

## নিরাপদ deployment যাচাইয়ের ক্রম
1. মূল GitHub main/Netlify live অক্ষত রাখুন। `update-v6` preview ও আলাদা test Supabase ব্যবহার করুন।
2. `npm install` / `npm run build` / `npm test` চালান।
3. test project-এ বিদ্যমান schema ও প্রয়োজন হলে `offline_v5_migration.sql` প্রয়োগের পরে নতুন **`permanent_delete_v6_migration.sql`** চালান। পরে offline backup table যোগ করলে এই guard migration পুনরায় চালাতে হবে। মূল fresh install SQL পুনরায় চালানোর দরকার নেই।
4. test Netlify environment-এ আগের অনুমোদিত ADMIN_UID ও server-only service-role configuration ব্যবহার করুন। কোনো credential ZIP-এ যোগ করা হয়নি।
5. synthetic records দিয়ে ভুল password, login না থাকা, soft delete/restore, single-case, whole-patient, finalized block, duplicate replay, storage failure, multi-tab এবং mobile integration পরীক্ষা করুন।
6. সব পরীক্ষা ও অনুমোদন ছাড়া main-এ merge করবেন না।
