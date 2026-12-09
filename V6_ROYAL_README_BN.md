# RogiLipi V6 Royal Premium — alpha.4
আগের Premium UI alpha.3 সোর্সের visual refinement। ১০টি পেজের shared screen-only CSS উন্নত; Emerald/Champagne Gold/Pearl White, স্পষ্ট বাংলা, ছোট cards, 44px touch targets, plain clinical input, print untouched। ২২টি বিদ্যমান 560x560 WebP medical artwork contrast, color ও sharpness উন্নত; নতুন 3D model নয়। নতুন animation বা external assets যোগ করা হয়নি। PWA cache revision করা হয়েছে, manifest ও route অপরিবর্তিত।

## যাচাই
- npm test: 193/193 pass. Cache revision assertion ও CSS URL assertion নতুন version অনুযায়ী আপডেট হয়েছে।
- Chromium local DOM harness (শিপড HTML/CSS এবং non-React fallback; images inlined): 22 categories, 190 diseases, 3 columns, expand/collapse, custom disease, search, consent, visible submit, six Rx panels, static dashboard, 320/360/430/820 px document width: pass. Synthetic storage only।
- Preservation JSON: কোনো baseline file বাদ হয়নি; clinical JS/TS, original category artwork, SQL, engine, question data, QR route ও manifest unchanged।

## সীমাবদ্ধতা
পূর্ণ React build dependency অনুপস্থিতির কারণে সফল নয়। Screenshots local fallback/static, deployed React নয়। বাস্তব ফোনের loading speed, live login/Supabase, server submit, offline sync, backups, PDF, production security যাচাই বাকি। আগের অসম্পূর্ণ General/Mental clinical audit, Patient Timeline, database-wide backup, permanent delete/sync reconciliation এই visual-only increment-এ সমাধান হয়নি। লাইভ GitHub, Netlify ও database অপরিবর্তিত।

## Deployment
বর্তমান main-এর সঙ্গে diff, DB backup, আলাদা update-v6 branch, npm install ও npm run verify, Netlify preview with synthetic data, acceptance checks, তারপর merge। Preview-তে production database সংযুক্ত থাকলে বাস্তব রেকর্ডে test edit/delete করবেন না।
