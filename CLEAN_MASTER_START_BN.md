# রোগীলিপি Clean Master V1 — পরীক্ষামূলক নতুন স্থাপন
ভিত্তি: RogiLipi_Submit_Success_V4_Full.zip। বর্তমান GitHub main-এর পরবর্তী সব পরিবর্তনের সঙ্গে সম্পূর্ণ মিল স্বাধীনভাবে যাচাই করা হয়নি। পুরনো সাইট, ডেটাবেস এবং ডিভাইসের তথ্য অক্ষত রেখে নতুন পরীক্ষামূলক স্থাপন করুন।

1. পুরনো source, Supabase database এবং local IndexedDB/localStorage রোগীর তথ্যের নিরাপদ backup নিন। ZIP-এ বাস্তব রোগীর database backup নেই।
2. আলাদা Supabase test project তৈরি করুন; Authentication > Users-এ owner তৈরি করুন, public signup বন্ধ রাখুন। নতুন owner UUID দিয়ে supabase.sql-এর ADMIN_UUID_HERE বদলে কেবল নতুন project-এ চালান। SQL-এ RLS চালু, RPC execute কেবল service_role, owner-only read এবং rate limit বজায় আছে।
3. আলাদা private GitHub repository-তে পুরো project root রাখুন (site, netlify, netlify.toml সহ), তারপর পৃথক Netlify project হিসেবে import করুন।
4. Production env: SUPABASE_URL (নতুন project URL), SUPABASE_ANON_KEY (নতুন sb_publishable_ key), SUPABASE_SERVICE_ROLE_KEY (নতুন sb_secret_ key), ADMIN_UID (নতুন owner UUID), INTAKE_RATE_SECRET (নতুন random secret, অন্তত 32 bytes)। Secret key কেবল trusted server runtime-এ, public source/Git/chat-এ নয়। Publish directory site, functions netlify/functions।
5. নতুন project-এ শুধু কাল্পনিক তথ্য দিয়ে public submit, success, repeat form, owner login, online inbox/import, local admin submit, prescription handoff, unauthorized access পরীক্ষা করুন। বাস্তব রোগীর তথ্য ব্যবহার বা পুরনো site বন্ধ করার আগে backup restore, permission এবং migration যাচাই করুন।
6. পুরনো সম্ভাব্য ফাঁস হওয়া legacy service_role credential-এর জন্য পুরনো project-এ দ্রুত migration/revocation প্রয়োজন; নির্ভরশীল client বদল ও পরীক্ষা করে legacy API keys disable করুন, এবং পুরনো project আর চালু রাখবেন কি না ঠিক করুন।

পরিবর্তন: নতুন API keys apikey header-এ; user JWT bearer হিসেবে থাকে। Submit rate limit এবং server rejection আলাদা বার্তা দেখায়। Log-এ শুধু status, error code, result type ও key type। SQL-এ explicit schema USAGE এবং table PUBLIC revoke। পুরনো /intake/ redirect-সংক্রান্ত outdated test expectation বর্তমান shared case routing-এর সঙ্গে মিলিয়ে সংশোধন। মূল site folder অপরিবর্তিত।
পরীক্ষা: Node mock tests CLEAN_MASTER_TEST_RESULTS.txt। নতুন বাস্তব Supabase/Netlify deployment, SQL execution, browser end-to-end, all features বা security audit সম্পন্ন হয়নি।
