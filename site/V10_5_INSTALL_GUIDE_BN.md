# Rogilipi V10.5.0 — Install & Update Guide (বাংলা)

## Update-এর আগে
1. Patient/Prescription backup নিন।
2. Knowledge Center থেকে Knowledge Base Backup export করুন; original source file-ও চাইলে যুক্ত করুন।
3. পুরোনো browser data মুছবেন না। একই domain/origin-এ deploy করুন।

## Build ও Test
```bash
npm run build
npm test
python scripts/test-browser-v10.py
python scripts/test-browser-v10-3.py
python scripts/test-browser-symptom-v10-5.py
```
Netlify Static Drop-এর জন্য `dist/` deploy করুন। Netlify Functions চালাতে Git-connected Netlify deploy ব্যবহার করুন।

## Case Taking-এ নতুন সুবিধা
- রোগীর free-text বক্তব্যে স্পষ্ট Sensation, Modalities, Time, Frequency, Concomitants, Causation, Side ও Impact থাকলে app suggestion দেখাবে।
- Suggestion ভুল হলে বাদ দিন; সঠিক হলে নিশ্চিত করুন। নিশ্চিত তথ্য বিদ্যমান Case Taking field-এ map হয়।
- রোগী-নিশ্চিত নতুন তথ্য থেকে স্থানীয় Knowledge Base-এ বইয়ের পৃষ্ঠা খোঁজা হয়। ফলের সংখ্যা দেখা গেলে বইয়ের জ্ঞানভান্ডার panel খুলুন।
- Offline mode-এ এই rule engine চলে; online AI ছাড়াও কাজ করে।

## সীমাবদ্ধতা
- এটি শব্দ/বাক্যভিত্তিক conservative extraction; সব বাংলা উপভাষা বা জটিল বাক্য বোঝে না।
- ভুল বা অস্পষ্ট extraction এড়াতে confirmation ছাড়া কোনো suggestion চূড়ান্ত Case Fact নয়।
- বইয়ের search result মূল source text; এটি নিজে থেকে diagnosis বা remedy recommendation নয়।
