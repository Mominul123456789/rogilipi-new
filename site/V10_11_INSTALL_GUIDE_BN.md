# Rogilipi V10.11.0 — Installation & Usage (বাংলা)

## আপডেটের আগে
বর্তমান রোগীর তথ্য, Prescriptions এবং Knowledge Base আলাদাভাবে Export/Backup করুন। Browser-এর একই domain/profile রাখুন; browser storage পরিষ্কার করবেন না। Server-side AI দরকার হলে Git-based Netlify deploy করুন, কারণ Static Drop-এ Netlify Functions থাকে না।

## Local/Netlify Build

```bash
npm run build
npm test
```

Netlify: Build command `npm run build`; publish directory `dist`। Git deployment-এ `netlify/functions` রেখে দিন। Static Drop ZIP-এর ফাইলগুলো Netlify Manual Deploy-এ ব্যবহার করা যায়, কিন্তু এতে server function নেই।

## বই থেকে সম্পর্ক শনাক্ত করার নিয়ম
1. Knowledge Center-এ TXT/MD/Page JSON দিয়ে বই Index করুন। PDF/DOCX/EPUB/scan হলে `scripts/import-book.py` দিয়ে Page JSON তৈরি করুন।
2. `সংরক্ষিত বই ও সংস্করণ`-এ উপযুক্ত সংস্করণের **সম্পর্ক শনাক্ত** বাটন চাপুন।
3. বইয়ের মূল লাইনে নিচের মতো Label থাকলে Scanner candidate দেখাবে:

```text
Rubric: HEAD - PAIN | Remedy: Example A | Grade: 2 | Scale: Source-defined
Symptom: Throbbing headache | Rubric: HEAD - PAIN
Remedy: Example A | Symptom: Throbbing headache
Modality: Worse from warmth | Remedy: Example A
Remedy: Example A | Differential: Example B
```

4. প্রতিটি বই/পৃষ্ঠা ও quote দেখে নির্দিষ্ট checkbox নির্বাচন করুন; চাইলে সব Candidate নির্বাচন করুন।
5. **নির্বাচিত সম্পর্ক Pending Review-তে যোগ করুন** অথবা **Candidate JSON ডাউনলোড** করুন।
6. `Structured Repertory ও Materia Medica Knowledge`-এর Review Queue-তে মূল বইয়ের পৃষ্ঠা মিলিয়ে Source Checked করুন; Endpoint Entity দুটো Accepted করার পরে Relation গ্রহণ করুন।
7. তারপরই Accepted সম্পর্ক কেসের Repertory/Materia Medica অনুসন্ধানে প্রাসঙ্গিক হবে।

## সতর্কতা ও সীমা
- নমুনা `Example A/B` কোনো বাস্তব চিকিৎসার পরামর্শ নয়; ফরম্যাট বোঝানোর জন্য।
- বইয়ে Label/Relation না থাকলে Scan শূন্য দেখাতে পারে। এটি বইয়ের জ্ঞানের ঘাটতি নির্দেশ করে না।
- আলাদা সংস্করণ, grade scale ও উৎসের উদ্ধৃতি অক্ষত থাকে; relation auto-merge হয় না।
- মূল PDF/page ও OCR যাচাই না করে Candidate Accepted করবেন না।

## QA

```bash
npm test
python scripts/test-relations-v10-11.py
python scripts/test-knowledge-center-v10-10.py
python scripts/test-browser-v10.py
```
