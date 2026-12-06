# Rogilipi V10.12 — ইনস্টল ও ব্যবহার নির্দেশিকা

1. **আগে বর্তমান রোগীর রেকর্ড, সব ভিজিট, প্রেসক্রিপশন এবং Knowledge Backup সংরক্ষণ করুন।** বিদ্যমান live site/domain ও browser profile পরিবর্তন করবেন না।
2. Complete Source ZIP extract করে `npm run build` ও `npm test` চালান।
3. Server-side AI Functions প্রয়োজন হলে পুরো Source থেকে Netlify Git Deploy করুন: build command `npm run build`, publish directory `dist`, `netlify/` functions folder repository-তে থাকবে।
4. শুধু Static ব্যবহার করতে Netlify Static Drop ZIP-এর `dist`-এর ফাইলগুলো Deploy করুন। Static-এ server-side AI function থাকবে না।
5. Knowledge Center খুলুন। TXT/MD/Page JSON Import করুন; PDF/DOCX/EPUB/scan হলে `scripts/import-book.py` দিয়ে Page JSON তৈরি করে Import করুন।
6. সংরক্ষিত বইয়ের পাশে **“অনুচ্ছেদ ও Table যাচাই”** চাপুন। Candidate-গুলোর Source Page, Quote ও Table Header যাচাই করুন।
7. যেগুলো গ্রহণযোগ্য মনে হয় কেবল সেগুলো Select করে **“নির্বাচিত Candidate Pending Review-তে পাঠান”** চাপুন। এতে clinical acceptance হয় না।
8. মূল বইয়ের পৃষ্ঠা মিলিয়ে Source Checked করুন, পৃথক Entity Review ও Relation Review করুন। এরপরই Accepted তথ্য Repertory/Materia Medica অনুসন্ধানে ব্যবহারযোগ্য হবে।

সমর্থিত উদাহরণ দেখুন: `README_V10_12_BN.md`। যে বইয়ের আসল বক্তব্য ভিন্নভাবে লেখা হয়েছে বা টেবিল নষ্ট হয়ে Extract হয়েছে, তার জন্য হাতে সঠিক Structured JSON/clinician review অথবা source-verified AI candidate pipeline ব্যবহার করতে হবে।

এই release-এ Live Website পরিবর্তন করা হয়নি।
