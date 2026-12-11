# রোগীলিপি — Single Internal Inbox ও Brand Update

তারিখ: ৯ ডিসেম্বর ২০২৬
ভিত্তি: `RogiLipi_V6_Single_Inbox_Search_Fix_Source_2026-12-09.zip`

## UI সিদ্ধান্ত
- Internal Inbox-এর একমাত্র UI এখন `/prescription/#inbox`-এ, Prescription Workspace-এর ঠিক ওপরে একটি collapsible panel হিসেবে।
- Home-এর `কেস ইনবক্স` কার্ড ও নিচের `Internal Inbox` লিংক সরানো হয়েছে।
- পুরোনো `/admin/` URL compatibility redirect হিসেবে `/prescription/#inbox`-এ পাঠায়; আলাদা Inbox UI আর নেই।
- একই `site/admin/inbox.js` controller, search, ৫টি করে paging, local/cloud duplicate exclusion, pending count এবং existing case handoff ব্যবহার করা হয়েছে।
- Inbox থেকে নির্বাচিত কেস একই রোগীর Prescription Workspace-এ খোলে।

## ব্র্যান্ডিং
- প্রতিষ্ঠানের মূল নাম: `ডা. মমিন’স হোমিওপ্যাথি` / `Dr. Momin’s Homeopathy`।
- সফটওয়্যার/প্ল্যাটফর্ম পরিচয়: `রোগীলিপি · RogiLipi`।
- Home, Welcome, Login, Case Taking, Prescription navigation এবং Prescription PDF/Print-এ এই hierarchy ব্যবহার করা হয়েছে।
- Version label `MASTER V6 · PREMIUM PRO` ব্যবহারকারীর সামনের Home/ Login branding থেকে সরানো হয়েছে।
- PWA app identity, manifest ID, QR route, Supabase schema এবং doctor profile fields পরিবর্তন করা হয়নি।

## নিরাপত্তা ও ডেটা
- Inbox একই authenticated `/prescription/` route-এর ভেতরে; Netlify edge gate এবং `/api/cases-page` owner-auth checks অপরিবর্তিত।
- পুরোনো `/admin/` route-ও gate-এর পেছনে থাকে, তারপর Prescription Inbox-এ redirect করে।
- কোনো patient row, Supabase record, prescription, Trash বা local storage মুছে ফেলা হয়নি।
- নতুন SQL migration নেই।

## যাচাইয়ের সীমা
- `npm test`: ১২৫টি পাস, ০টি ব্যর্থ।
- Full React/Vite production build এই working copy-তে সম্পন্ন হয়নি; ZIP-এ `node_modules` ও `package-lock.json` নেই, ফলে React/React DOM resolve হয়নি। বর্তমান GitHub repository-র `package-lock.json` অক্ষত রেখে build করতে হবে।
- Live Netlify Preview এবং public submit → Prescription Internal Inbox → search → open same patient → finalize/count end-to-end test এখনো বাকি।
- এই ZIP GitHub-এ push বা Netlify-তে deploy হয়নি। Production deploy আলাদা অনুমোদন ছাড়া নয়।
