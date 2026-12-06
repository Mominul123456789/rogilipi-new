# RogiLipi — Medicine Description Comparison (পরীক্ষামূলক আপডেট)

একই Prescription page-এর MASTER ANALYZE বাটনে নথিভুক্ত কেস তথ্য থেকে মূল বইয়ের মেডিসিন-অধ্যায়ের প্রাথমিক পাঠ্য-মিল এবং স্থানীয়ভাবে অনুমোদিত explicit source relation পাশাপাশি দেখানো হয়। প্রথম পাঁচটি নাম দেখানো হয় পাঠ্য-মিলের সংখ্যার ক্রমে, অন্যগুলো expandable; এটি চিকিৎসার উপযুক্ততার স্কোর নয়। একই লক্ষণ পুনরাবৃত্তিতে স্কোর বাড়ে না। Mapping হয়নি এবং তথ্য মেলেনি পৃথক। বিপরীত লক্ষণ স্বয়ংক্রিয়ভাবে প্রমাণ করা হয়নি। উদ্ধৃতিতে লাইনব্রেক/হাইফেন স্বাভাবিক করা হয়।

মূল দশটি বইয়ের corpus অক্ষত। অধ্যায়-নামযুক্ত প্রাথমিক তুলনা সূচিতে চারটি বইয়ের ১,৩৩৭ পৃষ্ঠা, ১৭৪টি exact-normalized নাম: Kent 736, Allen 322, Nash 174, Boericke 105। Running header ও heading catalogue ব্যবহার করা হয়েছে; বিভাগ, OCR, একাধিক ওষুধের আলোচনা, নামের বানান/সমার্থক নামের ভুল হওয়ার সম্ভাবনা আছে। উৎস দেখে যাচাই করতে হবে। অন্যান্য পৃষ্ঠার পাঠ্য সাধারণ search-এ পাওয়া যায়। পূর্ণ দশ-বইয়ের যাচাইকৃত remedy-symptom database নয়।

নতুন বই: সাধারণ text import পূর্বের মতো search-এ আসে। মেডিসিন তুলনায় অন্তর্ভুক্তির জন্য বিদ্যমান Structured Knowledge import-এ remedy_symptom, modality_remedy অথবা rubric_remedy সংযোগ তৈরি ও accepted review প্রয়োজন, মূল indexed page-এ quote মিলতে হবে। শুধু PDF/TXT upload মানেই structured comparison নয়।

Netlify: ZIP extract করে staging deploy করুন; ব্যাকআপ নিয়ে একই origin-এ পরীক্ষা করুন। Case Taking → Submit → Prescription → MASTER ANALYZE। প্রথম cache installation online; full UI/offline browser test এবং clinical validation হয়নি। কোনো auto-prescribe, dose, potency বা treatment recommendation নেই। রোগীর তথ্যের storage schema পরিবর্তন করা হয়নি।

QA: node --test qa/master-core.test.cjs qa/comparison.test.cjs
