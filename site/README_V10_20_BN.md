# Rogilipi V10.20 — Smart JSON Book Import

## এই আপডেটে সত্যিই যা যুক্ত হয়েছে

- `chapters[]`-ভিত্তিক Materia Medica JSON **১ নম্বর Book Upload থেকেই** গ্রহণ করে। আগের `pages[]` JSON ও TXT/MD Import অপরিবর্তিত।
- বইয়ের প্রত্যেক অধ্যায়, বর্ণনা, Safety, Compare With, Citation Reference ও অন্যান্য JSON value-কে Virtual Section-এ রূপান্তর করে **মূল লেখা Searchable** রাখে। Virtual Section বইয়ের মুদ্রিত পৃষ্ঠা নয়।
- `mental_emotional_themes_traditional`, `general_features_traditional`, `body_system_examples_traditional`, `symptoms`, `mental_symptoms`, `physical_symptoms`, `keynotes`, `modalities_traditional`-এর স্পষ্ট array entries থেকে Source-quoted Candidate তৈরি হয়। এগুলো চিকিৎসাগত সম্পর্কের প্রমাণ নয়।
- JSON থেকে তৈরি Candidate-গুলো Version ID স্বয়ংক্রিয়ভাবে পেয়ে ছোট **batch**-এ `Pending Review`-তে যায়। আগে আলাদা Structured JSON তৈরি বা Version ID কপি করার দরকার নেই।
- বড় Remedy-র ১০,০০০ entry-র Synthetic Unit Test আছে। একটি Medicine-এ বেশি Entry থাকলে বাকি Remedy-র Import থেকে আলাদা রাখা হয়। তবে ১০,০০০ Entry-এর বাস্তব Browser IndexedDB Performance এখনও যাচাই করা প্রয়োজন।
- ৪০ Entry করে Review Queue Pagination, Browser Persistent Storage অনুরোধের বাটন, Duplicate Import করলে Ghost Book Record না বানানোর সংশোধন।
- V10.19 Direct AI ও আগের Case Taking/Prescription Code অপরিবর্তিত রাখা হয়েছে। Live AI চালাতে এখনও Secure Netlify Functions এবং Doctor Session/API Key লাগে।

## অত্যন্ত গুরুত্বপূর্ণ সীমা

এটি **ব্যবস্থাপনা ও শিক্ষামূলক source-text comparison**-এর সফটওয়্যার। JSON-এ Symptom লেখা থাকলেও সেই লক্ষণ দিয়ে Remedy নির্ধারণ বৈজ্ঞানিকভাবে প্রমাণিত নয়। কোনো Source Match থেকে Clinical Acceptance বা Prescription, Potency, Dose কখনো স্বয়ংক্রিয় হবে না। উৎসের মূল তথ্য একেবারে হারিয়ে গেলে বা ইনডেক্স ভুল হলে Browser DB Backup নিতে হবে।

IndexedDB Browser-local: Site Data মুছলে হারাতে পারে; Persistent Storage API-ও পূর্ণ গ্যারান্টি নয়। Netlify Static ZIP-এ কোনো Server Function Deploy হয় না। রোগীর গোপনীয় তথ্য Public Staging-এ ব্যবহার করবেন না।

## Source & Tests

- `book-library/smart-book.js`
- `book-library/library.js`
- `book-library/index.html`
- `tests/v10-20-smart-book.test.mjs`

## Release package

`Rogilipi_V10_20_Complete_Source.zip`: মূল সোর্স, Function, Tests।
`Rogilipi_V10_20_Netlify_Static_Drop.zip`: Netlify Drop-এর জন্য সম্পূর্ণ static site, কিন্তু secure API Function ছাড়া।
