# RogiLipi V6 — Book-free source preview

এই সংস্করণের ভিত্তি: RogiLipi_Master_V6_Royal_Premium_Preview.zip। মূল ZIP অপরিবর্তিত আছে। এই ধাপে নতুন Premium visual refinement করা হয়নি।

- `site/master-engine/` ও `site/book-library/` সরানো হয়েছে। প্রেসক্রিপশনের প্রয়োজনীয় CSS `site/assets/rx-layout.css` এ রাখা হয়েছে। পুরোনো বই আমদানির স্ক্রিপ্ট, বইনির্ভর local engine, library link, offline analysis ও comparison UI সরানো হয়েছে।
- চারটি external AI ও Master Instruction, ১৯০ রোগ ও ২২ ক্যাটাগরি, Case Taking, Inbox, manual Rx, history, encrypted offline case/Rx vault ও sync code রাখা হয়েছে। ইন্টারনেট ছাড়া external AI চলবে না। AI নিজে প্রেসক্রিপশন নির্ধারণ করবে না।
- Prescription workspace-এ ৪টি প্রধান collapse: Inbox, সম্পূর্ণ Case Taking, AI Analysis, History/Follow-up। পুরোনো দুইটি বইনির্ভর collapse নেই। AI prompt-এ বইয়ের নাম শুধু ঐতিহাসিক উৎস যাচাইয়ের নির্দেশ হিসেবে রয়েছে।
- নতুন Service Worker সক্রিয় হলে পূর্বের নির্দিষ্ট doctor-books cache ও পুরোনো public shell caches সরানোর ব্যবস্থা রয়েছে। রোগীর IndexedDB/localStorage, Supabase বা পূর্বে আমদানি করা ব্যক্তিগত বইয়ের IndexedDB স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়নি।
- ৫৮টি গুরুত্বপূর্ণ মূল ফাইল byte-for-byte মিলেছে, যার মধ্যে clinical question controller/catalog, category images, external AI instruction, patient/record storage, SQL এবং API অন্তর্ভুক্ত।
- ৮৯/৮৯ বর্তমান automated tests সফল। পুরোনো book-engine ও documentary audit tests এবং তাদের fixture মূল ZIP-এ রাখা আছে, নতুন active test suite-এ নেই। পূর্ববর্তী রিপোর্ট ঐতিহাসিক, বর্তমান যাচাইয়ের ফল নয়।
- TypeScript transpilation/syntax পরীক্ষা সফল; পূর্ণ npm build dependency অনুপস্থিত থাকায় সফল হয়নি। বাস্তব login, offline enrollment/sync, AI handoff ও live database পরীক্ষা বাকি।
- বর্তমান লাইভ সাইট/QR/DB-তে কোনো পরিবর্তন করা হয়নি। GitHub Preview branch-এ source replacement করার সময় পুরোনো `site/master-engine/` ও `site/book-library/` (এবং সরানো ফাইল) সত্যিই বাদ দিতে হবে; শুধু নতুন ফাইল overlay করলে বই থেকে যাবে। মূল ডেটা backup রেখে পূর্ণ npm install/build এবং end-to-end test ছাড়া Main branch-এ merge করবেন না।
