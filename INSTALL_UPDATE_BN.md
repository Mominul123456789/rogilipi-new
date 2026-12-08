# RogiLipi Master V5 — Smart Install update

Welcome পেজে Install App বাটন যুক্ত। Chrome-এর beforeinstallprompt পাওয়া গেলে ক্লিক করার পর native prompt খুলবে; না পেলে Chrome menu / Safari Add to Home Screen নির্দেশ দেখাবে। appinstalled অথবা standalone/fullscreen/minimal-ui মোডে বাটন লুকাবে। কোনো স্বয়ংক্রিয় ইনস্টল নয়।

Manifest ID, start_url, icons এবং scope অপরিবর্তিত; public shell cache version পরিবর্তন করা হয়েছে, doctor book cache অপরিবর্তিত। কোনো ডেটাবেজ বা AI বা চিকিৎসা engine পরিবর্তন হয়নি।

পরীক্ষা: npm test — 182/182 pass (নতুন ৫টি simulated install behavior test সহ)। প্রকৃত Chrome installation পরীক্ষা হয়নি। npm run build dependency অনুপস্থিত থাকায় ব্যর্থ। INSTALL_BUILD_RESULTS.txt ও INSTALL_REGRESSION_RESULTS.txt দেখুন।

Netlify test deployment (HTTPS) ও সফল build-এর পরে Android Chrome-এ /welcome/ খুলুন, Install চাপুন, native dialog confirm করুন, তারপর home screen থেকে app খুলুন এবং install button লুকিয়েছে কি না দেখুন। Native prompt না এলে Chrome-এর menu ব্যবহার করুন। এটি আগের V5-এর offline limitations দূর করে না।
