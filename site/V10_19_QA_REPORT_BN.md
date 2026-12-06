# Rogilipi V10.19 — QA Report

**সংস্করণ:** 10.19.0  
**পরীক্ষার তারিখ:** ২১ নভেম্বর ২০২৬

## যেসব পরীক্ষা সফল হয়েছে

- `npm test`: **254/254 Node Automated Tests Passed**, 0 failed।
- `python -m unittest discover -s tests -p 'test_import_book*.py' -v`: **2/2 Passed**।
- `python scripts/test-direct-ai-v10-19.py`: **Passed**; synthetic data দিয়ে মোবাইল Direct UI, privacy confirmation, ব্যক্তিগত পরিচয় বাদ, mocked response, Static-only Backend Missing বার্তা যাচাই করা হয়েছে।
- `python scripts/test-auto-medicine-v10-18.py`: **Passed**; পুরোনো Case- এবং Prescription-based Book Analysis এবং নতুন Direct AI Widget Presence যাচাই করা হয়েছে।
- `node --check`: নতুন Netlify Function, Frontend Script এবং Case Bridge Syntax Pass।
- New Server tests confirm Doctor-only route, `store:false`, Auth/Origin gating, input length, no Auto Prescription, sanitized identity fields, mocked API integration.

## যা যাচাই করা যায়নি

- Live OpenAI API Call **করা হয়নি**; সত্যিকারের Model Output Quality, Token Cost ও চিকিৎসাগত নিরাপত্তা যাচাই বাকি।
- Real Browser IndexedDB E2E Test **এখানে ব্যর্থ/Blocked** (Chromium `net::ERR_BLOCKED_BY_ADMINISTRATOR` on `http://127.0.0.1`). এটি App Code Pass হিসেবে ধরা হয়নি।
- Netlify Full Source Functions deployment **এই পরিবেশে করা হয়নি**। Static Drop ZIP দিয়ে AI Function চলে না।
- বর্তমান Public Site-এ সরাসরি ডেটা পরিবর্তন, Login বা Production Patient Data পরীক্ষা করা হয়নি।

## Security and Scope

- Server-side `OPENAI_API_KEY`; Frontend-এ Key নেই। Doctor Cookie Session (`ROGILIPI_DOCTOR_PASSWORD` + `ROGILIPI_SESSION_SECRET`) ও Same-Origin POST required।
- Data Minimization: পরিচয়সূচক Field বাদ যায়; Phone/Email Regex Refusal; তবে free text-এ যেকোনো পরিচয় সর্বাংশে শনাক্ত করা যায় না, তাই ক্লিনিক্যাল ব্যবহারকারীকে পাঠানোর আগে পরীক্ষা ও অনুমোদন নিশ্চিত করতে হবে।
- AI তুলনা যাচাইকৃত মেডিক্যাল ফলাফল নয়। `Direct` মোডে কোনো বইয়ের উৎস উদ্ধৃতি বা কার্যকারিতার দাবি নেই; স্বয়ংক্রিয় Remedy/Potency/Dose নেই।
- Book Storage Diagnostics Read-only; Book Library IndexedDB-এর স্থায়ী Storage Guarantee নয়।

## Release Integrity

Full Source এবং Netlify Static ZIP তৈরি, ZIP entry CRC এবং SHA256 যাচাই; release manifest-এ Checksum দেওয়া হয়েছে।
