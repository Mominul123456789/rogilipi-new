# ইমেইল ও পাসওয়ার্ড লগইন

এই আপডেটে Authenticator বাধ্যতামূলক নয়। নির্দিষ্ট Admin UID, Supabase token যাচাই, HttpOnly Secure cookie, RLS এবং server-side gate বজায় আছে। আগের SQL চালানো থাকলে email_login_migration.sql-এ নিজের UID বসিয়ে চালান। Netlify variables আগের মতো। Public signup বন্ধ রাখুন। MFA না থাকায় পাসওয়ার্ড চুরি হলে ঝুঁকি বেশি; শক্তিশালী অনন্য পাসওয়ার্ড ব্যবহার করুন। লাইভ নিরাপত্তা পরীক্ষা বাকি। পুরোনো বই ও analysis code পরিবর্তন করা হয়নি।
