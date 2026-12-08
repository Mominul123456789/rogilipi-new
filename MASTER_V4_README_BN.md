# রোগীলিপি React Master V4 — source candidate

ভিত্তি: `RogiLipi_React_Master_V3_Source.zip`। পুরোনো লাইভ সাইট, Supabase database, QR code ও আসল ZIP পরিবর্তন করা হয়নি। এটি deploy-ready বলে অনুমোদিত নয়; নতুন ফিচারের সোর্স ও পরীক্ষার প্রমাণ দেওয়া হয়েছে।

## কী যুক্ত হয়েছে
- নতুন welcome page: `/welcome/`। সাধারণ `/` এখন অননুমোদিত ব্যবহারকারীর জন্য welcome page-এ যায়। `/case/` এবং পুরোনো `/intake/` QR entry অপরিবর্তিত। PWA start URL welcome, app identity অপরিবর্তিত।
- Login: Show/Hide password, ৭ দিনের opt-in session refresh (বর্তমান ব্যক্তিগত ডিভাইসে), refresh token AES-GCM সুরক্ষিত HttpOnly Secure SameSite cookie, fixed expiry; পুরোনো JWT verification ও owner UID gate বজায়। Login form-এ password recovery। নতুন device/browser, logout, token revocation বা ব্যর্থ refresh হলে পুনরায় login প্রয়োজন।
- Analysis panel: ChatGPT, Gemini, Claude, Grok। Structured symptoms, custom disease, age/sex, history, lab notes, clinical fields; empty/duplicate/known identifiers/medicine scores বাদ। মুক্ত লেখায় অন্য পরিচয় থাকতে পারে, তাই review ও consent রাখা হয়েছে। কেস বা prompt URL-এ নেই। API key বা AI API call নেই; copy/open তারপর paste/send। AI output স্বয়ংক্রিয়ভাবে import করা হয় না; চিকিৎসাগত প্রেসক্রিপশন নয়, historical-reference comparison।
- Offline PWA: প্রথমবার অনলাইনে service-worker install সফল হওয়ার পরে welcome এবং `/case/?offline=1` public form খুলতে পারবে। কেবল public allowlist-এর assets ও server-marked public HTML cache হয়। সাধারণ protected case page, prescription, API responses, login, admin page এবং patient records service-worker cache-এ নেই।
- Public offline submission: সম্মতি দেওয়া পূর্ণ case payload IndexedDB-র পৃথক encrypted outbox-এ AES-256-GCM + PBKDF2-SHA256 (600,000 iterations), per-record salt/IV, passphrase >=12 chars দিয়ে সংরক্ষণ। পাসফ্রেজ হারালে ডেটা পুনরুদ্ধার করা যায় না। কেস স্থানীয়ভাবে রাখা আর Inbox-এ পৌঁছানো আলাদা status। Welcome থেকে Pending cases খুলে passphrase দিয়ে unlock/sync; অপেক্ষার সময় dialog খোলা ও armed থাকলে online event-এ retry। Server acknowledgment ও একই request UUID ছাড়া outbox record মুছে না। Existing server duplicate handling অপরিবর্তিত। Browser storage cleared হলে outbox মুছে যেতে পারে।

## Password recovery সেটআপ (Supabase-এ একবার, test site-এ আগে)
Authentication → URL Configuration-এ test site-এর exact `https://YOUR-TEST-SITE/login/` redirect URL allowlist-এ রাখুন। Reset Password email template-এ recovery token hash ও type URL fragment-এ বহনকারী link দিন; উদাহরণ `{{ .RedirectTo }}#token_hash={{ .TokenHash }}&type=recovery`। SMTP/email delivery, expiration এবং configured owner account দিয়ে পরীক্ষা আবশ্যক। Recovery endpoint token hash verify করে কেবল configured ADMIN_UID account-এর password বদলায়। Login/refresh এর জন্য বর্তমান SUPABASE_URL, SUPABASE_ANON_KEY, ADMIN_UID এবং INTAKE_RATE_SECRET প্রয়োজন; service role key server-only। নতুন SQL চালানোর প্রয়োজন নেই। Existing database বা policy reset করবেন না।

## কী শেষ হয়নি
- সম্পূর্ণ offline doctor authentication/unlock, existing patient records ও attachments-সহ encrypted IndexedDB migration, offline prescription/medicine analysis এবং doctor-record bidirectional sync হয়নি। পুরোনো localStorage/IndexedDB storage encryption পরিবর্তন করা হয়নি। বর্তমান encryption শুধুমাত্র নতুন public offline outbox-এ প্রযোজ্য।
- পুরোনো case/rx controllers-এর @ts-nocheck ও কিছু dynamic markup এখনও রয়েছে। পূর্ণ Strict TS conversion হয়নি।
- Npm dependencies পাওয়া যায়নি (offline cache miss; online install timeout)। Production React/Vite build, বাস্তব browser/service-worker/IndexedDB test, live email, Supabase, Netlify এবং actual AI website handoff পরীক্ষা করা হয়নি। Node tests-এ API mock এবং encryption WebCrypto test রয়েছে; UI source syntax transpile হয়েছে।

## আলাদা test site-এ যাচাই
1. মূল production deployment ও database backup অপরিবর্তিত রাখুন। Test Netlify site, test Supabase project ও synthetic records ব্যবহার করুন।
2. Node >=22.16, `npm install`, `npm run verify`; Netlify build command `npm run build`, publish `site`। `site/react` build-generated; ZIP সরাসরি static upload করে চালাবেন না।
3. Public QR route, 190 catalog, custom disease, submit success, admin inbox, old case/prescription/PDF and analysis regression; owner/non-owner auth; password recovery email; 7-day absolute expiry, refresh rotation, logout and multiple tabs; no unauthenticated access to protected pages।
4. First online visit → confirm SW install/cache → airplane mode → reopen welcome and public case → save synthetic case → close/reopen → unlock with correct and incorrect passphrase → online sync → repeat sync and confirm only one Inbox record। Network failure, rate limit, unavailable storage, browser clearing, reload/updates পরীক্ষা করুন।
5. External AI preview: identify/redact residual free-text identifiers; consent; no API credentials/PHI in URL; compare all four buttons with synthetic data।

## Automated results
170/170 Node tests pass; 2 old tests updated for deliberate welcome/PWA public cache behavior. 8 new tests. 18 TS/TSX source syntax transpilation passes. `smart-ai.ts` and `offline-queue.ts` strict standalone typecheck passes. 22/22 protected Knowledge Base JSON / master engine / SQL files byte-identical to V3; no original files removed. See `V4_*_RESULTS.txt` and preservation report. These are not end-to-end/live release approval.
