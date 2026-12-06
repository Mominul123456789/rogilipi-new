# Rogilipi V10.23 — QA Report

## Automated Tests
- ২৭৬/২৭৬ Node Tests সফল (আগের Suite + ছয়টি V10.23 Test)।
- Pending JSON সম্পর্ক, Reject বাদ দেওয়া, Cross-version Relation বাদ দেওয়া, Accepted-only legacy, Page-only Fallback এবং HTML Escaping যাচাই।
- V10.22 Back Confirmation, Sticky Inbox, Prescription/Direct AI Regression Tests সফল।

## সীমাবদ্ধতা
- এই Release-এ বাস্তব Android Chrome / IndexedDB Migration / ফোনের পুরোনো Private Data দিয়ে End-to-End Test হয়নি।
- বাস্তব পূর্ণ ৩×৫০০-পৃষ্ঠার JSON Dataset নিয়ে Performance পরীক্ষা হয়নি; আগে Synthetic ১০,০০০ Symptom Import Test পাস হয়েছে।
- PDF Image OCR বা Live OpenAI API সংযুক্ত করা হয়নি।
- Same-site Browser Storage ছাড়া আগের Indexed বই Access করা সম্ভব নয়।
- কোনো Prescription, Dose বা Potency স্বয়ংক্রিয়ভাবে পরিবর্তিত হবে না।
