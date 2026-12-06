# V10.24 QA — Smart Patient Search

## সম্পন্ন হয়েছে
- `npm test`: **281/281 automated Node tests passed** (276 আগের + 5 নতুন)।
- নতুন Unit Tests: ৪৫টি আলাদা দীর্ঘ ID থেকে ৪৫টি আলাদা Short ID; ৭-অক্ষর format; পুরোনো/নতুন ID query; বাংলা/ইংরেজি সংখ্যা; কয়েকটি সাধারণ নামের বানানভেদ; Pagination (২৫ → ১০+১০+৫); Export/Restore ও conflict handling।
- Full HTML inline JavaScript-এর syntax চেক সম্পন্ন।
- V10.23-এর pre-existing Book Analysis, Case Taking ও Prescription tests পাস।

## যা পরীক্ষা করা যায়নি
- এই রানটাইমে Chromium localhost ও file URL খুলতে **ERR_BLOCKED_BY_ADMINISTRATOR** পেয়েছে; তাই বাস্তব UI browser End-to-End পরীক্ষার ফল দাবি করা হচ্ছে না।
- প্রকৃত Android Chrome, IndexedDB migration, Netlify deploy, multi-device collision, ১০ হাজার রোগীর performance, full clinical data QA এই পরিবেশে হয়নি।
- `tests/test_v1024_browser.py`-এ synthetic data-সহ একটি Playwright browser QA script রাখা হয়েছে; উপযুক্ত local browser environment-এ চালাতে হবে।

## Deploy Risk
- আগের একই origin/profile না হলে পুরোনো IndexedDB/localStorage তথ্য পাওয়া যাবে না। Backup নিয়ে deploy করুন।
- Smart ID generator-এর জন্য HTTPS বা secure context দরকার। ID persist ব্যর্থ হলে অস্থায়ী ভুয়া ID না দেখিয়ে পুরোনো ID ব্যবহার করবে।
- Short ID globally unique নয়; same-origin local registry-র uniqueness যাচাই করা হয়েছে।
