# Rogilipi V10.19 Install Guide

## A — আগের Netlify সাইটে Static UI Update
1. `/mnt/data/Rogilipi_V10_19_Netlify_Static_Drop.zip` ডাউনলোড করুন।
2. Netlify Dashboard-এ **আগের** `imaginative-bunny-8e82c7` Project খুলুন। **Drop new files**-এ ZIP দিন, Publish করুন।
3. একই Chrome এবং একই `netlify.app` Origin ব্যবহার করুন। Browser Site Data মুছবেন না। Knowledge Center → Knowledge Backup Export করুন।
4. Case / Prescription-এ Direct AI UI দেখা যাবে, কিন্তু এই Static ZIP-এ Backend Functions না থাকায় API Analysis চালু হবে না।

## B — Direct AI API সক্রিয় করতে (প্রকৃত কার্যক্ষমতা)
1. Complete Source ZIP unpack করে Git repository-তে রাখুন অথবা Netlify CLI দ্বারা Full Source build/deploy করুন। `netlify.toml`-এ Build Command `node scripts/build-site.mjs`, Publish `dist`, Functions `netlify/functions` আছে।
2. Netlify Project Settings → Environment Variables-এ **Server-side only** `OPENAI_API_KEY`, `OPENAI_MODEL`, `ROGILIPI_ENABLE_REMOTE_AI=true`, `ROGILIPI_DOCTOR_PASSWORD` (12+), `ROGILIPI_SESSION_SECRET` (random 32+ characters) সেট করুন। কখনো ফাইল বা ব্রাউজারে API Key লিখবেন না।
3. Redeploy করুন। Functions Deployment নিশ্চিত করুন। `https://.../case/ai-settings.html` → Doctor Login; Doctor Session check পাস করুন।
4. কাল্পনিক Case Taking সম্পন্ন করে Direct AI চাপুন; আগে privacy confirmation চিহ্ন দিন। কোনো Dose/Remedy auto-added হবে না।
5. Server-side unauthorized requests, Request Limits, Token Cost & medical/privacy review পরীক্ষা করুন।

## C — IndexedDB
বইগুলো এখনও Browser IndexedDB-তে থাকে। `Knowledge Center` → `V10.19 — Book Storage Diagnostics` দিয়ে বর্তমান Origin ও Counts দেখুন। Backup Export এবং প্রয়োজন হলে যাচাইকৃত Restore করুন। একাধিক ডিভাইসে Sync হয় না।
