# রোগীলিপি V6 — Royal Clean Rx QA Preview

এটি পৃথক পরীক্ষামূলক সোর্স প্যাকেজ; লাইভ অ্যাপ বা প্রকৃত রোগীর ডেটাবেজ পরিবর্তন করা হয়নি। এই ফাইলের বিবরণ আগের সংস্করণের রিপোর্টগুলোর চেয়ে নতুন।

## কোডে যুক্ত পরিবর্তন
- চারটি Collapse: জমা দেওয়া কেস, সম্পূর্ণ কেস, AI Analysis, Patient History ও Follow-up। মূল Rx ফর্ম খোলা থাকে।
- স্থানীয় Inbox: ২০টি করে কেস, ভেতরে স্ক্রল, অনুসন্ধান, নতুন/পর্যালোচিত/অসমাপ্ত/সম্পন্ন ফিল্টার, রোগী নির্বাচন ও স্বয়ংক্রিয় Collapse, Edit/Delete/Restore। অনলাইন কেসের জন্য একই Collapse-এর মধ্যে পৃথক সার্ভার তালিকা, অনুসন্ধান ও ম্যানুয়াল Refresh এবং স্থানীয়ভাবে নির্বাচন/আমদানি।
- সম্পূর্ণ কেস: খালি তথ্য লুকানো, গুরুত্বপূর্ণ লক্ষণ চিহ্নিত করা, আগের তথ্যসহ মূল Case Taking Form-এ Edit, একই কেস Update & Save করে Rx-এ ফেরার ব্যবস্থা, সংশোধনের ইতিহাস, স্থানীয় Trash ও Restore।
- Universal Medicine Entry: নামের একটি ঘর, পটেন্সি/মাত্রা/কতবার/কতদিনের একটি সম্মিলিত ঘর, একই লাইনে Save ও Dropdown। নিয়ম সংরক্ষণ, অনুসন্ধান, সংশোধন ও মুছে ফেলা; প্রয়োগের আগে নিশ্চিতকরণ। বড়ি/তরল/LM পৃথক বিভাগ ও সাতটি ওষুধের সীমা বাদ। পুরোনো structured তথ্য ধরে রাখার ব্যবস্থা। সাম্প্রতিক ওষুধের নামের সাজেশন।
- সেবনবিধি ও পরামর্শ একটি ঘরে, সংরক্ষণ ও পুনর্ব্যবহার। পরবর্তী সাক্ষাৎ, অসমাপ্ত প্রেসক্রিপশন সুরক্ষা, রোগী পরিবর্তন সুরক্ষা, চূড়ান্ত Save, Preview/PDF/Print/Share।
- Doctor Profile-এর পূর্বের তথ্য সংরক্ষণের ব্যবস্থা, পদবি, সময়, WhatsApp, একাধিক চেম্বার ও নির্বাচন, নতুন প্রেসক্রিপশনে চিকিৎসকের তথ্যের snapshot। স্বাক্ষরের পুরোনো টেক্সট ফিল্ড বজায়।
- Clean Premium AI cards; grok.com থেকে পূর্বে প্রাপ্ত Grok raster icon অপরিবর্তিত সংযুক্ত। অন্য তিনটি ব্র্যান্ড-স্টাইল আইকন। আগের AI handoff ও Master Instruction অপরিবর্তিত। Saved AI report/Comparison দৃশ্যমান UI বাদ; পুরোনো সংরক্ষিত ডেটা ধ্বংস করা হয়নি।
- ১৯০ রোগের প্রশ্নাবলি, disease catalog, question policy, Master AI prompt, server security functions ও manifest আগের প্যাকেজের সঙ্গে byte-identical যাচাই করা হয়েছে।

## স্থানীয় যাচাই
- npm test: ১০০/১০০ সফল। চারটি পুরোনো UI/cache expectation নতুন সম্মত বিন্যাস অনুযায়ী সংশোধিত হয়েছে। এটি পূর্ণ production বা integration test নয়।
- ৩৯০px Chromium viewport-এ আসল packaged HTML/CSS ও fallback controller, in-memory storage এবং কাল্পনিক ডেটা দিয়ে ৪ Collapse, অনুসন্ধান/pagination, নির্বাচন, এক-ঘর entry, নিয়ম পুনর্ব্যবহার, পরামর্শ, profile, finalize, delete/restore ও পুরোনো Rx অক্ষত থাকা পরীক্ষা সফল। কোনো page error পাওয়া যায়নি।
- কাল্পনিক দীর্ঘ PDF: ৩ পৃষ্ঠা তৈরি। Controller transpile ও JS syntax check সম্পন্ন।
- বিস্তারিত: CLEAN_RX_TEST_RESULTS.txt, CLEAN_RX_BROWSER_RESULTS.txt, CLEAN_RX_PDF_RESULTS.txt, CLEAN_RX_BUILD_RESULTS.txt।

## অসম্পূর্ণ ও প্রকাশের পূর্বশর্ত
- React/React DOM/Vite dependency অনুপস্থিত এবং নেটওয়ার্ক DNS সীমাবদ্ধতায় পূর্ণ production build যাচাই হয়নি। স্ক্রিনশট fallback browser preview, production React নয়।
- Grok ছাড়া অন্য তিনটি অফিসিয়াল logo asset যাচাই/প্রতিস্থাপন বাকি।
- স্থানীয় এবং সার্ভার কেস তালিকা এখন একই UI-তে থাকলেও একক synchronized record store নয়। সার্ভার-সাইড edit/delete, auto refresh, পূর্ণ offline/online sync এবং Supabase/RLS/login-এর বাস্তব পরীক্ষা বাকি। স্থানীয় edit/delete-কে cloud delete হিসেবে গণ্য করা যাবে না।
- মূল Case Taking Form-এ যাওয়ার পর সম্পূর্ণ edit-return workflow বাস্তব navigation-এ পরীক্ষা হয়নি। স্বতন্ত্র encrypted offline workspace-এর নতুন UI সম্পূর্ণ নয়। পুরোনো online doctor browser storage-এ কিছু তথ্য unencrypted; প্রকৃত রোগীর তথ্য ব্যবহারের আগে সুরক্ষা যাচাই জরুরি।
- Signature image/chamber logo upload হয়নি। Multiple Chamber edit prompt-ভিত্তিক। পুরোনো সব prescription version-এর PDF snapshot যাচাই বাকি। Sticky Save-এর বদলে নিচে স্থির Save রাখা হয়েছে, যাতে ছোট স্ক্রিনের লেখার ঘর ঢেকে না যায়।
- বাস্তব মোবাইল পরীক্ষা, পুরোনো রেকর্ড migration/backup restore এবং patient data security যাচাই বাকি। কোনো বাস্তব রেকর্ড দিয়ে পরীক্ষা করা হয়নি।

## প্রকাশ
মূল main branch বা লাইভ Netlify-এ এখনই প্রতিস্থাপন করবেন না। update-v6 আলাদা branch/preview-তে dependency install ও production build, synthetic case দিয়ে integration/security test, এবং পুরোনো রেকর্ডের backup নিশ্চিত করে তবেই প্রকাশ।
