# রোগীলিপি V6 — React Core Phase 1 (Preview 3)

Baseline: RogiLipi_V6_Smart_Control_Preview_2_Permanent_Delete.zip. Version 6.0.0-alpha.6.

## সম্পন্ন
- Public Landing Page-এর React + TypeScript Welcome component, আগের CSS, লেখা, তিনটি public action, ছবি ও PWA পরিচয় অক্ষত।
- আগেই capture করা native install event React state-এ handoff; একই store দিয়ে offline/online, install/help/status; fallback HTML থাকছে।
- Offline Doctor shortcut শুধু local vault metadata থাকলে দৃশ্যমান; vault unlock/grant যাচাই অপরিবর্তিত।
- চিকিৎসকের Home React component-এ আগে হারিয়ে যাওয়া পাঁচটি original card ও navigation পুনরুদ্ধার।
- Public service worker cache version bump; manifest, URL, QR, auth/API/SQL/clinical logic unchanged.

## যাচাই
- npm test: 113/113 pass (আগের 109 + নতুন 4)। VM-based install/online handoff, source structure এবং পূর্ববর্তী unit/regression/mock API tests।
- নতুন/পরিবর্তিত 3 TSX ফাইল global TypeScript transpileModule syntax check pass। এটি full type check নয়।
- ZIP baseline SHA-256 comparison: 111 protected files byte-identical, no original file removed. Rx controllers, medicine data, AI assets, SQL migration, auth/storage unchanged.

## সীমাবদ্ধতা
- npm registry DNS EAI_AGAIN; React, React DOM, @types এবং Vite installed নয়। npm run build exit 2, missing packages; full production build বা actual React browser render যাচাই হয়নি।
- এই ধাপে শুধু Welcome React migration ও Home parity fix; পুরোনো controller, question bank ও অন্যান্য JS পুনর্লিখন করা হয়নি। 100% React দাবি নয়।
- Permanent Delete Preview 2-এর code অক্ষত, কিন্তু live Supabase, migration, storage, multi-device sync পরীক্ষা হয়নি। চিকিৎসার রেকর্ড retention restrictions আগের মতোই।
- কোনো live deployment বা বাস্তব রোগীর রেকর্ড পরিবর্তন হয়নি।

## Release gate
Separate update-v6 branch / preview. Existing environment variables, URL and database retain. Install dependencies, npm run verify, verify actual browser login, landing install, intake, prescription, export, edit, delete and offline sync with synthetic data; review migration in isolated test DB before any production changes. Do not merge main before these checks.
