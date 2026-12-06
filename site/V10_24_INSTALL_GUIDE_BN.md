# রোগীলিপি V10.24 — ইনস্টল এবং নিরাপদ যাচাই

## প্রথমে Backup
1. **বর্তমান V10.23 রোগী, Case, Prescription, রিপোর্ট ও Knowledge Center-এর Backup/Export** নিন। শুধু RX Backup-এ পূর্ণ Master Case/বই/রিপোর্ট নাও থাকতে পারে।
2. বর্তমান Netlify Site-এর V10.23 Static ZIP আলাদাভাবে রেখে দিন (প্রয়োজনে Rollback)।

## Netlify-তে Deploy
1. আপনার আগের Site `imaginative-bunny-8e82c7`-তেই `Rogilipi_V10_24_Netlify_Static_Drop.zip` Deploy করুন। নতুন Netlify Site তৈরি করবেন না।
2. একই live domain এবং একই Chrome/Browser profile ব্যবহার করুন। নতুন domain-এ পুরোনো browser-local storage স্বয়ংক্রিয়ভাবে যায় না।
3. Deploy Complete হওয়ার পর refresh করুন। নতুন Short ID আগের Patient Record-এর সঙ্গে সংযুক্ত হবে, মূল ID বদলাবে না।
4. Preview/deploy URL বদলালে আগের data blank দেখা যেতে পারে; আসল পুরোনো browser/domain-এ ফিরুন; Storage Clear করবেন না।

## যাচাই
- Prescription → রোগী খুঁজুন → Accordion খুলুন: প্রথমে **সর্বোচ্চ ১০ জন**। পরের/আগের ১০ জন কাজ করে কি না দেখুন।
- একই নামের একাধিক রোগী নাম, মোবাইল, বয়স, ঠিকানা দিয়ে আলাদা দেখা যাচ্ছে কি না দেখুন।
- কোনো Smart ID Copy করে Search-এ Paste করুন, তারপর পুরোনো বড় ID দিয়েও একই রোগী খুঁজুন।
- Completed Archive-এ ১০ জনের Pagination এবং Smart ID search পরীক্ষা করুন।
- আগের Rx/Case/Follow-up/Book Analysis খুলে নিশ্চিত হন, কোনো ডেটা বদলায়নি।
- একটি নতুন রোগীর রেকর্ড তৈরি করে Short ID স্থায়ী থাকে কি না পুনরায় Refresh করে পরীক্ষা করুন।

## স্থায়িত্ব ও আরও জানা দরকার
- স্মার্ট ID browser-local alias; আলাদা domain/device-এ একই Patient Record খুঁজতে Sync দরকার, যা এই Static Release-এ নেই।
- App স্বয়ংক্রিয়ভাবে live site-এ Deploy করা হয়নি।
- Netlify Static ZIP server-side Netlify Functions deploy করে না। পুরোনো server configuration অপরিবর্তিত।
- বাস্তব Android Chrome/IndexedDB-এর full E2E পরীক্ষা Deploy-এর আগে আপনার ডিভাইসে করতে হবে।
