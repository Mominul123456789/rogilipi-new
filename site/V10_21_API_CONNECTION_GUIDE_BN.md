# Rogilipi V10.21 — API পরে Connect করার বাংলা Guide

## এখন কী প্রস্তুত?

UI, Doctor Session, Netlify Function, OpenAI Responses API-এর Structured JSON output, Identity Redaction, Setup Status, Token Count এবং ঐচ্ছিক Cost Estimate-এর কোড প্রস্তুত। **নিজের API Key এখনো দেওয়া হয়নি; Live Provider Call করা হয়নি।**

## API Key ছাড়া আজ যা চালাতে পারবেন

1. `Rogilipi_V10_21_Netlify_Static_Drop.zip` আগের Netlify Project-এ Publish করে Case Taking ও Prescription Page-এ নতুন **“আগে দেখুন কী কী API-তে যাবে”** ব্যবহার করতে পারবেন।
2. নিরাপদ Provider Response পরীক্ষা করতে Source-এ থাকা `npm test` এবং `python scripts/test-direct-ai-v10-21.py` (Chromium লাগবে) চালান।
3. কিন্তু ওই Static Deploy-এ `/.netlify/functions/direct-case-analysis` কাজ করবে না; তাই `Direct AI Analysis` বাটন সত্যিকারের Result দেবে না।

## Netlify-তে API Function Deploy করার উপায়

**Static drag-and-drop দিয়ে Function Deploy হয় না।** আগের Netlify Project বজায় রাখতে Full Source ব্যবহার করে Git Repository connect অথবা Netlify CLI-তে সেই একই Project select করতে হবে।

- Full Source ZIP Unzip করুন, `package.json`, `netlify.toml`, `netlify/functions/`, `assets/`, `case/`, `prescription/`, `book-library/` অক্ষত রাখুন।
- Node.js 20+ দিয়ে `npm run build` চালানো যাবে। Netlify-তে Build command হলো `node scripts/build-site.mjs`, Publish folder `dist`, Functions folder `netlify/functions` (সব `netlify.toml`-এ লেখা আছে)।
- Netlify CLI ব্যবহারে: `npm install -g netlify-cli`, `netlify login`, Project root-এ `netlify link` (আগের `imaginative-bunny-8e82c7` Site নির্বাচন), তারপর `netlify deploy --build --prod`। CLI-তে সফল deployment-এর আগে সেটিংস যাচাই করুন।
- Netlify Dashboard-এ **Environment variables**-এ সেট করুন (ফাইল বা ওয়েবপেজে নয়):

| Variable | প্রয়োজনীয়তা |
|---|---|
| `ROGILIPI_DOCTOR_PASSWORD` | ন্যূনতম ১২ অক্ষরের শক্ত Doctor Password |
| `ROGILIPI_SESSION_SECRET` | ন্যূনতম ৩২ অক্ষরের Random Secret (উদাহরণ: `openssl rand -hex 32`) |
| `ROGILIPI_ENABLE_REMOTE_AI` | প্রথমে `false`; প্রস্তুত হলে `true` |
| `OPENAI_API_KEY` | পরে OpenAI API Dashboard থেকে নিজের Secret Key |
| `OPENAI_MODEL` | ব্যবহারযোগ্য Responses API Model ID (বর্তমান Provider Docs মিলিয়ে দিন) |
| `ROGILIPI_INPUT_USD_PER_1M` | ঐচ্ছিক Input Token USD মূল্য (১ মিলিয়ন Token) |
| `ROGILIPI_OUTPUT_USD_PER_1M` | ঐচ্ছিক Output Token USD মূল্য (১ মিলিয়ন Token) |
| `ROGILIPI_MAX_OUTPUT_TOKENS` | ঐচ্ছিক Output Ceiling (ডিফল্ট ১৮০০; সর্বোচ্চ ৩৫০০) |

**গুরুত্বপূর্ণ:** নতুন Environment Variables Function Runtime-এ কার্যকর হয়েছে কি না নিশ্চিত করতে Netlify-তে redeploy করুন। `.env.example` শুধুই উদাহরণ—এতে বাস্তব Key রাখবেন না।

## প্রথম API Call-এর আগে

1. `https://YOUR-SITE.netlify.app/case/ai-settings.html` খুলুন। Doctor Login-এর আগে Provider Key কখনো দেখা যায় না।
2. Doctor Password দিয়ে Login করুন। **API Setup Readiness**-এ `✓ Functions`, `✓ Doctor Access`, `✓ AI Enable Flag`, `✓ OPENAI_API_KEY`, `✓ OPENAI_MODEL` যাচাই করুন।
3. Test Patient (কাল্পনিক রোগী) তৈরি করে Case Page বা Prescription Page-এ **“আগে দেখুন কী কী API-তে যাবে”** দেখুন।
4. পরিচয়সূচক তথ্য বাদ হয়েছে তা যাচাই করে Direct AI Analysis চালান। Result-এ Provider Usage পাওয়া গেলে Input/Output Token দেখাবে।
5. Optional Price Rate যুক্ত না করলে টাকার/ডলারের খরচ ইচ্ছামতো দেখানো হবে না। API Provider-এর Invoice বাস্তব মূল্য নির্ধারণ করবে।

## নিরাপত্তা ও কার্যকারিতার সীমা

- **Doctor Session আছে, কিন্তু পুরো Production Patient Database-এর Authorization/Cloud Encryption Audit হয়নি।** তাই বর্তমানে কাল্পনিক রোগীর তথ্য দিয়ে Test করুন।
- AI free-text-এ থাকা সব নাম/পরিচয় শনাক্ত করার নিশ্চয়তা দেয় না; আগে যাচাই করুন। Request `store:false` দিয়ে পাঠানো হয়, তবে Provider ও Clinic-এর Data Handling Policy আলাদাভাবে মূল্যায়ন প্রয়োজন।
- বই ছাড়া AI কোনো নির্দিষ্ট বইয়ের পৃষ্ঠা/উদ্ধৃতি দাবি করবে না। হোমিওপ্যাথিক বর্ণনার তুলনা পরীক্ষিত চিকিৎসার প্রমাণ নয়। কোনো Medicine/Potency/Dose স্বয়ংক্রিয়ভাবে যোগ করা হয় না।
