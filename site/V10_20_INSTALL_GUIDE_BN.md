# Rogilipi V10.20 — বাংলা Install Guide

1. আগে আপনার বর্তমান Rogilipi Knowledge Center থেকে **Knowledge Backup Export** করুন। একই মোবাইলের Chrome Browser-এ পুরোনো Book Data রেখে দিন; Browser Site Data মুছবেন না।
2. Static UI আপডেট চাইলে `Rogilipi_V10_20_Netlify_Static_Drop.zip` দিয়ে আগের `imaginative-bunny-8e82c7` Netlify Project-এর Preview → Drop new files → Publish new version করুন। নতুন Project খুলবেন না।
3. https://imaginative-bunny-8e82c7.netlify.app/book-library/ খুলুন। ১ নম্বর অংশে `chapters`-সহ JSON ফাইল নির্বাচন করুন; অ্যাপটি স্বয়ংক্রিয়ভাবে Index করবে। আলাদা `pages` JSON/Structured JSON লাগবে না।
4. Import বার্তায় কত Virtual Section/Entity/Relation হয়েছে তা দেখুন; ৪ নম্বর অংশে **Pending Review** দেখুন। Book Search-এ Remedy name সার্চ দিন।
5. V10.19 Storage Diagnostics থেকে `Browser-কে Book Storage রাখার অনুরোধ` ব্যবহার করতে পারেন। অনুমতি পেলেও Backup অপরিহার্য।
6. এক Remedy-তে প্রচুর লক্ষণ থাকলে Review Queue-তে **পরের ৪০** চাপুন। অনিশ্চিত তথ্য স্বয়ংক্রিয়ভাবে Accept হবে না।
7. পরের সংস্করণে আরও General-purpose Import, বৃহৎ Dataset-এর IndexedDB Benchmark এবং Doctor Review Workflow পরীক্ষা করার প্রয়োজন রয়েছে।

**Static Drop সীমা:** Direct AI Call চালাতে Secure Backend/Netlify Functions, Doctor Login, Backend Environment Key ও Consent Configuration দরকার। Static ZIP-এ সেগুলো নেই; কোনো API Key HTML/JS-এ রাখবেন না।
