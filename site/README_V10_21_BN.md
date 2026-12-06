# Rogilipi V10.21 — Direct AI API-ready (API key পরে)

**এই Release প্রস্তুত, কিন্তু বাস্তব API চালু নয়।** API Key পাওয়া বা বসানো হয়নি; Netlify Live Site-এ Deploy করা হয়নি।

## V10.21-এ বাস্তবে যা হয়েছে

- Case Taking এবং Prescription Page-এ পূর্বের shared `RogilipiDirectCase` Engine ব্যবহার; UI-তে API Request-এর আগে **Preview** (কতগুলো উত্তর যাবে, পরিচয় বাদ পড়েছে, অসংগতি আছে কি না)।
- আগের ১২০ clinical-fact সীমা এখন সর্বোচ্চ ২৪০টি; ৩৬,০০০ অক্ষরের বেশি, অথবা পৃথক উত্তর ৫০০ অক্ষরের বেশি হলে **নীরবে কেটে না দিয়ে** API Request বন্ধ করা হয়।
- Doctor Login ও Server-side Session ছাড়া Provider API Call নয়। API Key ও Model কেবল Netlify Environment Variables-এ। `ROGILIPI_ENABLE_REMOTE_AI=false` থাকলে Call হয় না।
- AI Server Response-এর **actual `usage.input_tokens`, `usage.output_tokens`** থাকলে Case Result-এ দেখায়। অনুমানমূলক USD Cost শুধু **ঐচ্ছিকভাবে সাইট-মালিকের কনফিগার করা প্রতি ১ মিলিয়ন Token Rate** অনুসারে। Rates অনুপস্থিত হলে USD খরচ দেখায় না।
- Doctor Login-এর পরে AI Settings-এ Server Readiness Checklist, কিন্তু কোনো API Key/Password value প্রকাশ নয়।
- একই কেসের উত্তর AI Call চলাকালে বদলে গেলে পুরোনো Report দেখাবে না। কোনো Result থেকে Medicine, Potency বা Dose স্বয়ংক্রিয়ভাবে Prescription-এ বসে না।
- আগের Smart JSON Book Import, Book-based Analysis, ১৯০টি সমস্যা, Prescription Studio এবং Delete/Restore কোড সংরক্ষিত।

## সীমাবদ্ধতা

- Netlify-এর Static ZIP-এ Functions থাকে না। সেখানে Preview/Book Workflow থাকবে, কিন্তু AI Call 503/Backend Error দেখাবে। Full Source Functions-সহ Git/Netlify CLI Deploy দরকার।
- প্রকৃত OpenAI API Call ও বাস্তব রোগীর ডেটা দিয়ে End-to-End Test করা হয়নি; Mock Provider Test হয়েছে।
- Browser/Server-এর PII Filter নিশ্চিতভাবে সব মুক্ত লেখার নাম, ঠিকানা বা বিরল পরিচয়সূচক তথ্য ধরতে পারে না। চিকিৎসকের যাচাই ও তথ্য পাঠানোর অনুমতি প্রয়োজন।
- Patient Data-র Cloud Security/Role Authorization/Encryption বাস্তব Production-এ যাচাইয়ের কাজ বাকি। বর্তমানে টেস্ট ডেটা ছাড়া ব্যবহার করা ঠিক নয়।
- Direct AI শুধু শিক্ষামূলক case observations ও ঐতিহাসিক বর্ণনার তুলনা; নির্দিষ্ট Remedy কার্যকর বা রোগীর জন্য সঠিক—এমন প্রমাণ নয়। Prescription স্বয়ংক্রিয়ভাবে তৈরি হয় না।

আরও বিস্তারিত: `V10_21_API_CONNECTION_GUIDE_BN.md`।
