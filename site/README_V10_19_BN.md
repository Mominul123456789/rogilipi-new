# Rogilipi V10.19 — Direct AI Case Analysis (বই ছাড়াই)

## যা নতুন

1. **Case Taking** ও **Prescription** পেজে একই `assets/v10-direct-ai.js` কম্পোনেন্ট। বইয়ের Knowledge Base ছাড়াই ক্লিনিক্যাল তথ্য থেকে শিক্ষামূলক AI আলোচনা পাওয়া যাবে।
2. নতুন Netlify Function: `netlify/functions/direct-case-analysis.mjs`। Doctor Cookie Session, Same-Origin, সীমিত Request, Server-side OPENAI_API_KEY, `store:false`, Rate Limit এবং String-length/PII validation রাখা হয়েছে।
3. কেসের নাম, ফোন, ঠিকানা, ID, বয়স, লিঙ্গ, BMI ইত্যাদি Field বাদ দেওয়া হয়। Recognized phone/email-সহ Free Text বাতিল করা হয়। চিকিৎসককে অতিরিক্ত পরিচয়মুক্ত করার অনুরোধ দেখানো হয়; Perfect de-identification নিশ্চিত করা যায় না।
4. AI উত্তরে Case Summary, Key Observations, ঐতিহাসিক Materia Medica বর্ণনার অনিশ্চিত তুলনা, Missing Details ও Urgent Safety Signals থাকবে। **কোনো স্বয়ংক্রিয় চিকিৎসা, ডোজ, Potency, Prescription বা বানানো বইয়ের Citation নয়।** AI ফলাফল Save করা হয় না।
5. Knowledge Center-এ **Read-only Book Storage Diagnostics**: বর্তমান Origin, Browser IndexedDB Books/Versions/Pages এবং আনুমানিক Storage Usage/Quota দেখা যায়। আগের Book List Repair অক্ষত।

## Netlify Deployment-এর গুরুত্বপূর্ণ সীমাবদ্ধতা

**Static Netlify Drop ZIP দিয়ে শুধু ওয়েবপেজ Deploy হয়, Netlify Functions হয় না। তাই Direct AI বাটন Static-only সাইটে কার্যকর হবে না।** API Key কখনো HTML/JS বা কোনো Netlify ZIP-এ রাখবেন না। Backend চালাতে Complete Source দিয়ে Git/Netlify CLI deployment এবং প্রকল্পের Environment Variables প্রয়োজন। Netlify-এর UI-তে Functions ও পরিবেশ ভেরিয়েবল সক্রিয় না থাকলে Offline/Book-based Analysis চলবে, Direct AI নয়।

Required: `OPENAI_API_KEY`, `OPENAI_MODEL`, `ROGILIPI_ENABLE_REMOTE_AI=true`, `ROGILIPI_DOCTOR_PASSWORD` (12+ characters), `ROGILIPI_SESSION_SECRET` (32+ random characters)। Doctor Login: `/case/ai-settings.html`।

নিরাপত্তা: Public site + static browser-local patient records উৎপাদন ব্যবহারের উপযোগী নয়। Clinical privacy/access control, consent, data governance, end-to-end tests, reliable server protection and monitoring required. Real patient data দিয়ে পরীক্ষা করবেন না।

## পরীক্ষার অবস্থা

Node Automated Tests, browser assets and ZIP files release packaging-এ যাচাই করা হবে। OpenAI-তে কোনো বাস্তব API Call করা হয়নি; `fetch` mock দিয়ে server schema, privacy gating ও UI source integration পরীক্ষা করা হয়েছে। Book/Case/Prescription কার্যকারিতা আগের টেস্টে বজায় রাখা হয়েছে।
