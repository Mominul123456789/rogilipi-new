# V10.22 ইনস্টল ও পরীক্ষার বাংলা গাইড

1. প্রকৃত রোগী/গুরুত্বপূর্ণ বই থাকলে আগে উপযুক্ত Backup নিন। কেবল টেস্ট বুকের জন্য প্রয়োজন নেই।
2. আগের Netlify Project-ই ব্যবহার করুন, নতুন Project নয়। Netlify Static Drop-এ `Rogilipi_V10_22_Netlify_Static_Drop.zip` আপলোড করে Publish করুন। একই Origin ও Browser ব্যবহার করুন; Chrome Site Data মুছবেন না।
3. Case Taking শুরু করে কিছু প্রশ্নের উত্তর দিন। Android Back বা স্ক্রিনের `×` চাপুন। `না` দিলে উত্তর অক্ষত থাকা উচিত; `হ্যাঁ` দিলে Main Page আসবে।
4. অর্ধেক প্রশ্নের উত্তর থাকলেও রোগী ও প্রধান অভিযোগ এবং অন্তত একটি উত্তর থাকলে নিচের ছোট `ডক্টর ইনবক্সে পাঠান` বাটনে চাপুন। Prescription Page-এ একই কেস এসেছে কি না পরীক্ষা করুন।
5. কিছুই না লিখে বাটনে চাপলে যাচাই দেখাবে। দ্রুত দুবার চাপলেও এক কেস দুবার জমা হবে না।
6. Prescription-এ Copy/PDF/Share মেনু খুলে পুরোনো সব অপশন দেখুন। Direct AI-এর তথ্য ⓘ খুলে দেখুন।

**API পরে কানেক্ট করবেন:** Complete Source-এর Netlify Function এবং Secret Environment Variables Deploy করতে হবে। Static ZIP-এ API Key লিখবেন না। বিস্তারিত `V10_21_API_CONNECTION_GUIDE_BN.md`।

**নিরাপত্তা:** Patient data বাস্তবে ব্যবহার করার আগে Login, Access Control, Backend Security, Privacy Policy ও Cloud Sync/Backup নিশ্চিত করতে হবে।
