# রোগীলিপি Master V6 Pro — Premium UI integrated candidate (alpha.3)

## এই আপডেটে বাস্তব পরিবর্তন
- পূর্ববর্তী Integrated Preview সোর্সের উপর ১০টি HTML পেজে shared screen-only premium CSS। Royal Emerald, Pearl White, Champagne Gold; নতুন ৮টি vector 3D-style icon।
- ২২টি মূল 560×560 WebP category artwork অপরিবর্তিত রেখে পৃথক category-pro ফোল্ডারে ২২টি নতুন recolored/processed 560×560 image variant। এগুলো নতুনভাবে রঙ ও ব্যাকগ্রাউন্ড সাজানো পুরোনো 3D artwork, সম্পূর্ণ নতুন 3D মডেল নয়।
- ছোট মোবাইলে ৩ কলাম, ৩১০px-এর নিচে ২ কলাম, ডেস্কটপে ৪ কলাম; পুরো category card এক native button। সাধারণ browsing-এ এক category open; search-এ matching group দেখা যায় ও বন্ধ করা যায়। রোগের তালিকা আলাদা bounded scroll; কাস্টম রোগের স্থায়ী ইনপুট। React এবং পুরোনো fallback controller উভয়ে পরিবর্তন।
- Landing, doctor home (ছয়টি বাস্তব navigation destination), login branding, online inbox, offline, library, Rx/AI/Comparison/history panel visual styling। Case Taking-এ scrollable form এবং পূর্ণ-প্রস্থ fixed-layout footer। পূর্ববর্তী ৬টি workspace panel বজায়।
- নতুন public assets-এর জন্য সীমিত Netlify edge allowlist ও service-worker static cache revision। Manifest identity, URLs, SQL schema এবং মূল engine অপরিবর্তিত।

## যাচাই
- ১৯৩/১৯৩ Node automated tests সফল (১৯১ আগের + ২ নতুন); cache-version assertion নতুন version অনুযায়ী পরিবর্তিত। Global TypeScript দিয়ে changed controller transpile এবং TSX syntax পরীক্ষা।
- বাস্তব Chromium DOM rendering: actual shipped HTML/CSS, local assets inlined, non-React controller fallback; পরিবেশে navigation নিষিদ্ধ হওয়ায় network/auth নয়। ২২ categories/১৯০ diseases, ৩-column layout, expand/collapse, search, custom case, consent এবং পুরো Submit button, ৬ Rx panel-এর একবারে একটি open, 320/360/430/820px document width পরীক্ষা সফল। Rx পরীক্ষায় synthetic in-memory storage; কোনো বাস্তব রোগী নেই। Screenshots এই harness থেকে; deployed React build নয়।
- ৩৭০ baseline files-এর একটিও বাদ নেই; ৫৫টি নির্বাচিত protected asset/engine/SQL file byte-identical। বিস্তারিত V6_PREMIUM_PRESERVATION.json।

## গুরুত্বপূর্ণ অসম্পূর্ণতা
- npm registry DNS unavailable; React 18, Vite ও typings নেই। npm run build সফল হয়নি; live React rendering, login/session, remote inbox, service-worker installation/sync, data migrations, PDF export, backup/restore এবং security E2E যাচাই বাকি। UI mockup-এর pixel-for-pixel match নয়।
- এই design-focused increment-এ সম্পূর্ণ General/Mental clinical question audit, নতুন Patient Timeline, database-wide backup, permanent delete ও online/offline delete reconciliation বাস্তবায়ন শেষ হয়নি। আগের local/admin case handoff এবং cloud data path আগের মতো আছে; চিকিৎসকের জমা দেওয়া কেস একই পেজে রাখা/একক inbox নিশ্চিত করতে ভবিষ্যৎ integration test লাগবে।
- কোনো রোগীর তথ্য, GitHub Main, Netlify production বা Supabase পরিবর্তন করা হয়নি। Homeopathic comparison চিকিৎসার কার্যকারিতার প্রমাণ নয়।

## Preview deployment
1. বর্তমান GitHub main-এর latest commit, config ও database backup যাচাই করুন; এই প্যাকেজটি আগে দেওয়া integrated ZIP-এর উপর তৈরি, live main পুনরায় fetch করা সম্ভব হয়নি।
2. আলাদা update-v6 branch-এ source files (ZIP-এর ভিতরের root structure) extract করুন; secrets ও DB config মুছবেন না।
3. Node 22.16+ এ `npm install` এবং `npm run verify`। এই দুইটি সফল না হলে Merge নয়।
4. Netlify Deploy Preview-তে শুধুমাত্র synthetic data দিয়ে authentication, public/admin submit, inbox, six panels, delete/restore, AI consent/handoff, offline and sync, backup/restore, PDF ও Android phone পরীক্ষা। Preview যদি production DB ব্যবহার করে, কোনো real record edit/delete নয়।
5. পূর্ণ acceptance test ও backup সফল হলে Main branch merge। পুরোনো QR/URL একই রাখা সম্ভব যদি আগের Netlify site/route অপরিবর্তিত থাকে।
