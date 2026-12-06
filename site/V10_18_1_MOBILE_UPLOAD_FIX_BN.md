# Rogilipi V10.18.1 — Android JSON Auto-Import Fix

## কেন কাজ করছিল না?
V10.18-এ Android-এর ফাইল picker-এ **Select** চাপলে শুধু file input-এ JSON নির্বাচিত হতো; বাকি Import আলাদা করে **বই সংরক্ষণ ও Knowledge Index তৈরি** বোতামে চাপলে চলত। এই আচরণটি সহজে ভুল বোঝা সম্ভব ছিল।

## নতুন আচরণ
1. Knowledge Center → ১. নতুন বই বা টেক্সট যোগ করুন
2. 85.44 KB `homeopathy_materia_medica_bn_10_ROGILIPI_PAGE_JSON.json` নির্বাচন করুন।
3. Android-এর `Select` চাপলে সাইটে ফিরে এসে JSON/TXT/MD Import **নিজে থেকেই শুরু হবে**।
4. `Import চলছে` লেখা দেখাবে; সফল হলে `বই Index হয়েছে` এবং Indexed Page Count দেখাবে।
5. ব্যর্থ হলে Import-এর নিচে লাল রঙে কারণ দেখাবে। একই ফাইলে বারবার Save চাপার প্রয়োজন নেই।
6. PDF/DOCX/EPUB এখনও কেবল মূল ফাইল হিসেবে সংরক্ষিত হয়—ওগুলোর জন্য সবুজ Save বোতাম কাজ করবে, এবং Text Extraction আলাদা প্রয়োজন।

**নতুন সাইট তৈরি করবেন না**: আগের `imaginative-bunny-8e82c7` Project → Preview → **Drop new files** → এই সংস্করণের `Netlify_Static_Drop.zip`। একই Netlify site origin-এ প্রকাশ করুন।

## সীমাবদ্ধতা
- এই পরিবর্তন ফাইল পছন্দের সঙ্গে Import চালায়; পুরো অস্পষ্ট JSON থেকে অটোমেটিক ক্লিনিকাল Relationship তৈরি করে না।
- Clinical Review সম্পন্ন হওয়া ছাড়া নতুন Relationship Accepted হয় না।
- Browser-এর IndexedDB Local Storage; ক্লাউড রোগী-ডেটাবেস নয়।
- প্রকৃত Android ডিভাইস এবং live IndexedDB-তে এই সংস্করণ Deploy করে পুনরায় পরীক্ষা প্রয়োজন।
- স্থানীয় Chromium এই পরিবেশে URL Navigation-এ বাধা দেয়; Automated Test ও Static Package যাচাই করা হয়েছে, Browser E2E পাস দাবি করা হয়নি।

## নিরাপত্তা
চিকিৎসকের নিরাপদ Login ও server-side access control প্রস্তুত না হওয়া পর্যন্ত কেবল কৃত্রিম রোগীর তথ্য ব্যবহার করুন। লাইভ চিকিৎসাগত সিদ্ধান্তের জন্য এই অ্যাপের Text Match-কে কার্যকারিতা বা রোগনির্ণয়ের নিশ্চয়তা মনে করবেন না।
