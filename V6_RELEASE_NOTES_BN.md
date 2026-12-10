# রোগীলিপি Master V6 Pro — Preview Source Candidate (6.0.0-alpha.2)

ভিত্তি: V6 Phase 1 ZIP (V5 Smart Install থেকে)। এই প্যাকেজে Phase 1 ও বর্তমান কাজ একত্র আছে। এটি যাচাইকৃত production build নয়। GitHub main DNS সমস্যার কারণে পাওয়া যায়নি; live পরিবর্তন, ডেটাবেজ পরিবর্তন বা deployment করা হয়নি।

## বাস্তব সোর্স পরিবর্তন
- Phase 1-এর Premium Landing, মূল ফর্মের numeric intensity / priority অপশন অপসারণ, Homeopathic AI Instruction, compact local Inbox ও Other পরিবর্তন বজায় আছে।
- Doctor Home, Online Inbox, Prescription ও mobile layout-এর CSS উন্নয়ন; ছয়টি optional workspace accordion: জমা Case Taking, সম্পূর্ণ Case, Analysis, AI, documentary Medicine Comparison, History/Follow-up। একসঙ্গে একটি খোলার আচরণ; Rx editor ও PDF controls বজায়। Medicine ও advice-এর পুরোনো উপবিভাগ এখনও আলাদা এবং ব্যবহারকারী চাইলে বন্ধ করতে পারেন।
- Quick local Inbox: ২০টি করে তালিকা, নির্দিষ্ট উচ্চতা, রোগীর নাম/মোবাইল/রোগ দিয়ে খোঁজা ও রোগী নির্বাচন করে Rx-তে ফেরা। আগের পূর্ণ search ও Trash পথ বজায়।
- আলাদা authenticated /api/cases-page: ২০টি কেস, পরবর্তী পৃষ্ঠা flag, নাম/মোবাইল/complaint filter। আগের /api/cases অপরিবর্তিত। Online এবং Offline Doctor UI-তে নতুন paging; offline record list ২০টি করে এবং রোগের নাম অনুসন্ধান। Online Import এখনও চিকিৎসক-নিয়ন্ত্রিত এবং স্থানীয় Inbox-এ যুক্ত হয়; কেন্দ্রীয় cloud Rx নয়।
- ১৯০টি V10 রোগভিত্তিক profile audit: ২৬৭১টি প্রশ্ন, ২০২৩টি choice (প্রতিটিতে ঠিক একটি 'অন্যান্য'), ৬৪৮টি free text। অতিরিক্ত কয়েকটি descriptive choice family-তে Other, disease-specific Other-এর conditional text (আগের লেখা থাকলে প্রদর্শন); generic custom adaptive numeric intensity ও hybrid missing severity suggestion বাদ। পুরোনো stored labels/answers অক্ষত। Safety এবং চিকিৎসাগত কার্যক্ষমতা সংক্রান্ত প্রশ্ন বাদ দেওয়া হয়নি। এটি কাঠামোগত audit, clinical validation নয়। General, Mental এবং সব conditional branch-এর পূর্ণ clinical content audit বাকি।
- Rx case list থেকে আগের recoverable delete, confirmation, correction-এ পূর্ব snapshot রাখার ব্যবস্থা। আগের patient/visit/Rx/report Trash অক্ষত। স্থায়ী delete, ৩০ দিন purge এবং cloud/offline tombstone propagation এই candidate-এ নতুন করে যোগ করা হয়নি।
- Rx-only JSON backup এখন AES-GCM 256 + PBKDF2 600000 iterations দিয়ে encrypted; আলাদা password dialog ও confirmation। ভুল password/tamper reject। বিদ্যমান Rx record থাকলে destructive restore block; পুরোনো restore পথে ১০০০-এর বেশি record হলে reject (আগের silent truncation এড়াতে)। পুরোনো plaintext import শুধু খালি Rx profile-এ। Master patient store, attachments, cloud records ও offline vault সম্পূর্ণ export/restore এই backup-এর অংশ নয়। Existing Offline Vault encrypted backup/sync পৃথক।
- Service worker cache revision, version এবং phase1 production React define fix। কোনো SQL migration যোগ করা হয়নি। একই URL/QR/PWA identity/config রাখার উদ্দেশ্য; actual live parity pending।

## ফল
- npm test: 191 passed, 0 failed (Phase1 186 + 5)। 190 disease audit, mocked API auth/pagination, encryption round trip/tamper, source contract এবং 10,000 synthetic in-memory search পরীক্ষা। এটি live database load, Android বা end-to-end test নয়।
- 22 TS/TSX files transpile syntax checked, generated JS controllers syntax checked। Full npm run build ব্যর্থ: React/React DOM/types/Vite dependencies unavailable; actual typecheck/build/browser run হয়নি।
- Live Supabase PostgREST filter, RLS, authenticated/public workflows, sync conflict, patient record migration, performance/storage quota, all-screen layout and PDF rendering, recovery and security must be checked with synthetic data in Preview before deploy. Existing online Rx/masters remain localStorage-based; not safe to claim encrypted at rest or production scale. Existing offline backup list remains recent 50 revisions. No automatic permanent deletion or data transfer. Do not use real patient records for testing.

## Preview verification (existing GitHub repository, not new repository)
1. Current main and live database backup; compare source package against actual main. Keep URL, Netlify project, QR and database unchanged.
2. Use separate `update-v6` branch. Never blindly overwrite current main with ZIP. Retain any main-only fixes.
3. Node 22.16+; `npm install` then `npm run verify`. Stop if any build or test fails.
4. Netlify Deploy Preview, synthetic tests only. Check login, public case submission, Other text round trip, 6 collapses and patient selection, delete/restore, online paging/search, Rx backup restore, PDF, offline queue/sync. Check previous data through backup separately; preview and live local storage origins differ.
5. Only merge after validated results and safe migration plan. Preview must not share live patient database for test submissions. Use isolated test DB/config first; no unverified production changes.
