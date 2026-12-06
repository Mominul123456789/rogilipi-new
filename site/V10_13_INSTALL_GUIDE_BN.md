# Rogilipi V10.13 — বাংলা ইনস্টলেশন ও ব্যবহার

1. আগের রোগীর রেকর্ড এবং Knowledge Backup সংরক্ষণ করুন। আগের domain/browser profile অপরিবর্তিত রাখুন।
2. Complete Source ZIP extract করুন; `npm run build` ও `npm test` চালান।
3. Netlify Git Deploy হলে Build Command `npm run build` এবং Publish Directory `dist`; server functions দরকার হলে `netlify/` folder সহ পুরো Source deploy করুন। Static Drop ZIP-এ Functions নেই।
4. Knowledge Center → **V10.13 বাংলা–ইংরেজি Symptom Search**-এ বাংলা বা ইংরেজি লক্ষণ লিখুন। শুধু Accepted বইভিত্তিক Entity দেখতে পারবেন।
5. Knowledge Center → **Clinical Review Readiness** Filter দিয়ে Pending Entity/Relation-এর উৎস যাচাই বাকি আছে কি না দেখুন।
6. মূল বই/পৃষ্ঠা ও উদ্ধৃতি মিলিয়ে Source Check করুন। Entity গ্রহণ করুন; এরপর উপযুক্ত Relation গ্রহণ করুন। ঐচ্ছিক Review Note লিখতে পারবেন।
7. Case Taking-এর Case-to-Repertory Workspace থেকেও বাংলা Symptom দিয়ে বইভিত্তিক Accepted information খোঁজা যাবে।

**সতর্কতা:** Search hints বইয়ের clinical relation নয়। কোনো pending candidate নিজে থেকে accepted হবে না। কোনো potentcy/dose/prescription স্বয়ংক্রিয়ভাবে তৈরি হয় না। Live site-এ সরাসরি Deploy করা হয়নি।
