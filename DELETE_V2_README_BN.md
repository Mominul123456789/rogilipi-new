# Permanent Patient Delete V2 — ১০ ডিসেম্বর ২০২৬
ভিত্তি: `RogiLipi_V6_Complete_Update_Source_Preview_2026-12-10.zip`। এই ZIP নতুন আলাদা source preview; live release নয়। আগের ডিজাইন ও ফিচার অক্ষত রাখা হয়েছে।

## পরিবর্তন
- Prescription-এর বিদ্যমান Delete dialog-এ সম্পূর্ণ রোগী (সব ভিজিট, প্রেসক্রিপশন ও খসড়া) নির্বাচন। অনলাইন সংযোগ, চিকিৎসকের অনুমোদিত session, পুনরায় password verification এবং অপরিবর্তনীয় deletion confirmation আবশ্যক।
- আগের case-only mode-এর finalized-record protection বহাল। সম্পূর্ণ রোগী mode নতুন service-role-only RPC ব্যবহার করে। Cloud encrypted group-এর revision ও linked visit ID যাচাই করে; অমিল হলে ডিলেট না করে আগে sync/restore করতে বলে।
- নতুন SQL এক transaction-এ নির্বাচিত UUID, owner-এর history key এবং matching encrypted offline backup মুছতে ও tombstone রাখতে প্রস্তুত। অন্য owner-এর vault record থাকলে ডিলেট বন্ধ। অন্য রোগীর তথ্য মুছতে নাম/মোবাইল দিয়ে অনুমান করা হয় না।
- সফল server acknowledgement-এর পর এই ডিভাইসের matching patient master, case/Rx, draft, trash, AI report, case IndexedDB, outbox ও vault record পরিষ্কার করার কোড। পুরোনো local tab থেকে পুনরায় সেভ এবং cloud/queue পুনঃজমা আটকানোর ব্যবস্থা।
- SQL migration নিজে কোনো রোগীর রেকর্ড মুছে না; শুধু নতুন অনুমোদিত function স্থাপন করে। বর্তমান single-doctor deployment-এর জন্য। সাধারণ user/anon-এর Delete policy খোলা হয়নি।

## প্রয়োগের আগে
১. বিদ্যমান Supabase-এর নিরাপদ backup এবং চিকিৎসা রেকর্ড retention/প্রযোজ্য নিয়ম যাচাই করুন। অন্য device-এর সব tab বন্ধ করুন, নতুন visit sync করুন।
২. আলাদা staging Supabase-এ আগের Cloud History ও offline schema প্রস্তুত থাকলে শুধু `permanent_patient_delete_v2_migration.sql` চালান। Fresh install SQL পুনরায় চালাবেন না।
৩. GitHub test branch-এ সম্পূর্ণ ZIP-এর source পরিবর্তন ব্যবহার করুন। Node 22.16+ এ lockfile থাকলে npm ci, না থাকলে npm install; তারপর npm run build এবং npm test। Netlify Deploy Preview-তে synthetic data দিয়ে পরীক্ষা করুন।
৪. অন্তত দুইটি কাল্পনিক রোগী: pending ও completed case, একাধিক visit, encrypted backup, ভুল password, cancel, direct unauthenticated request, revision conflict, duplicate sync, reload এবং অন্য রোগীর রেকর্ড অক্ষত থাকা পরীক্ষা। SQL transaction ও DB row count যাচাই করুন।
৫. পরীক্ষায় সফল হলে এবং অনুমোদন পেলে production migration ও deploy। কোনো আসল রোগীর record ব্যবহার করে test নয়।

## সীমাবদ্ধতা
- npm test: 130 pass, 0 fail (mock server, local storage এবং static SQL assertions সহ)। SQL PostgreSQL/Supabase-এ execute করা হয়নি। React/React DOM dependency অনুপস্থিত, full Production Build হয়নি। বাস্তব browser/DB integration QA বাকি।
- সম্পূর্ণ offline অবস্থায় permanent delete অনুমোদিত নয়; password reauthentication ও server acknowledgement-এর জন্য সংযোগ লাগবে। বর্তমান ডিভাইসের সুনির্দিষ্ট linked local copies পরিষ্কারের code আছে; অন্য disconnected device-এর পুরোনো local data তাৎক্ষণিক মুছবে না। server tombstone পুনরায় upload আটকে রাখে, কিন্তু remote device-এর local purge / stale display যাচাই ও পূর্ণ reconciliation বাকি। ইতিমধ্যে export করা PDF, external AI, external backup ও database backup কপি স্বয়ংক্রিয়ভাবে মুছবে না।
- server সফল হলেও local IndexedDB cleanup ব্যর্থ হতে পারে; error হলে অন্য tab বন্ধ করে পুনরায় যাচাই করতে হবে। সম্পূর্ণ distributed erasure নিশ্চিত নয়।
- বাস্তব Supabase, GitHub বা Netlify-তে কোনো পরিবর্তন হয়নি; কোনো real patient data delete হয়নি।
