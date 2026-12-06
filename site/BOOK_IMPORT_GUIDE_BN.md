# Rogilipi Book Import — বাংলা নির্দেশিকা (V10.9)

## সরাসরি কোন ফাইল Index হয়?

- TXT, Markdown এবং Page JSON সরাসরি Knowledge Center-এ আপলোড করলে পৃষ্ঠা/section অনুযায়ী Knowledge Index তৈরি হয়।
- PDF, DOCX, EPUB এবং স্ক্যান করা ছবি মূল ফাইল হিসেবে Library-তে রাখা যায়। এগুলোর লেখা বের করতে `scripts/import-book.py` দিয়ে Page JSON তৈরি করুন, তারপর JSON আপলোড করুন।
- Helper-generated JSON-এ মূল ফাইলের SHA-256, extraction method, page label, text fingerprint, text-volume flag এবং আলাদা `.audit.json` sidecar থাকে।
- Printed page number থাকলে `--- PAGE 14 ---`-এর মতো marker ব্যবহার করুন। helper marker-এর page number সংরক্ষণ করবে।

## Ubuntu/Linux-এ প্রস্তুতি

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-book-import.txt
```

Scanned PDF বা ছবির OCR দরকার হলে Tesseract ইনস্টল করুন। Ubuntu-তে উদাহরণ:

```bash
sudo apt install tesseract-ocr tesseract-ocr-eng tesseract-ocr-ben
```

## PDF / DOCX / EPUB থেকে Page JSON

```bash
python scripts/import-book.py "mybook.pdf" \
  --title "বইয়ের নাম" --author "লেখক" --edition "সংস্করণ" \
  --book-type materia-medica --output mybook-pages.json
```

Scanned বা কম text বের হওয়া PDF পৃষ্ঠায় OCR চেষ্টা করুন:

```bash
python scripts/import-book.py "scanned-book.pdf" \
  --title "বইয়ের নাম" --ocr-if-low-text --min-text-chars 80 \
  --ocr-lang eng+ben --output scanned-pages.json
```

প্রতিটি PDF পৃষ্ঠায় OCR চালাতে:

```bash
python scripts/import-book.py "scanned-book.pdf" \
  --force-ocr --ocr-lang eng+ben --output scanned-pages.json
```

পুরোনো `--ocr` option এখনো সমর্থিত; এটি শুধু PDF parser-এ কোনো text না পাওয়া পৃষ্ঠায় OCR চালায়। Extraction audit আলাদা path-এ চাইলে `--audit-output mybook-audit.json` দিন। না দিলে Page JSON-এর পাশেই `.audit.json` তৈরি হবে।

তারপর Rogilipi → Knowledge Center → Page JSON নির্বাচন করে আপলোড করুন।

## V10.9 Import Audit ও Duplicate Handling

- একই বই/লেখক/কাজের একই normalized content আগে Index থাকলে exact duplicate detection হবে।
- Exact duplicate নতুন Version হিসেবে Index হবে না, যদি না আপনি “Exact duplicate হলেও আলাদা Version তৈরি” checkbox নির্বাচন করেন।
- একই ফাইলে repeated page text এবং অন্য বই/সংস্করণে একই page text শনাক্ত হবে।
- Duplicate detection কোনো page/source স্বয়ংক্রিয়ভাবে মুছে দেয় না। আলাদা edition, translation বা print source-এর provenance অক্ষত থাকে।
- Import report-এ repeated page count, cross-book identical page group এবং extraction quality দেখানো হয়।
- একই নাম বা source-quote-এ উল্লেখিত alias একাধিক বইয়ে থাকলে Cross-book Match Candidate দেখাবে। এটি automatic merge বা clinical equivalence নয়।

## গুরুত্বপূর্ণ

- এই helper আপনার কম্পিউটারেই চলে; এটি কোনো বই বা রোগীর তথ্য অনলাইনে পাঠায় না।
- OCR বা DOCX extraction-এর page boundary মূল মুদ্রিত পৃষ্ঠার সঙ্গে নাও মিলতে পারে। EPUB section index-ও printed page number নয়। বইয়ের মূল কপির সঙ্গে লেখা ও পৃষ্ঠা যাচাই করুন।
- Text-density flag কেবল heuristic; এটি OCR confidence বা source correctness score নয়।
- Index হওয়া মানেই চিকিৎসাগতভাবে যাচাইকৃত নয়। নতুন Clinical Rule, Rubric বা Remedy Relation চিকিৎসক যাচাই না করা পর্যন্ত অনুমোদিত নিয়ম হিসেবে ব্যবহার করা হবে না।
- একই লেখা একাধিক বইয়ে থাকলে উৎস আলাদা থাকবে; স্বয়ংক্রিয়ভাবে কোনো সংস্করণ মুছে ফেলা হবে না।
- কপিরাইট ও লাইসেন্সের শর্ত মেনে কেবল ব্যবহারের অধিকার থাকা বই আপলোড করুন।

## Structured Repertory / Materia Medica Data

বইয়ের পৃষ্ঠা Index হওয়ার পর Knowledge Center-এর `Structured Repertory ও Materia Medica Knowledge` অংশে Structured JSON import করা যায়। Template: `book-library/structured-knowledge-template.json`।

সমর্থিত Entity:
- `rubric`: Repertory-এর মূল Rubric
- `remedy`: বইয়ে উল্লেখিত Remedy
- `symptom`: বইয়ে স্পষ্টভাবে বর্ণিত Symptom
- `modality`: বইয়ে স্পষ্টভাবে বর্ণিত aggravation/amelioration condition
- `condition`: বইয়ে স্পষ্টভাবে উল্লেখিত condition
- `aliases`: ঐ Entity-এর source quote-এ হুবহু থাকা alternate name/synonym; alias source quote-এ না থাকলে import হবে না।

Relation-এর দিক:
- `rubric_remedy`: rubric → remedy
- `symptom_rubric`: symptom → rubric
- `remedy_symptom`: remedy → symptom
- `modality_remedy`: modality → remedy
- `remedy_differential`: remedy → remedy

প্রতিটি Entity/Relation-এর `page` ও `quote` সংশ্লিষ্ট Indexed source page-এ থাকতে হবে। Import করা তথ্য প্রথমে Pending Review থাকবে। মূল পৃষ্ঠা মিলিয়ে Source Checked করুন; Entity গ্রহণের পর Relation গ্রহণ করুন। তারপর Materia Medica Differential Comparison-এ Accepted Symptom/Modality নির্বাচন করে উৎসভিত্তিক তুলনা চালাতে পারবেন।

Cross-book Name & Synonym Match শুধু Accepted Entity-এর মধ্যে একই নাম/উৎস-উদ্ধৃত alias candidate খোঁজে। আলাদা বইয়ের Entity কখনো নিজে থেকে merge হয় না। ভিন্ন বই বা সংস্করণের Grade/Relation একত্র করা হয় না। কোনো উৎসে একটি লক্ষণ Remedy-র সঙ্গে যুক্ত না থাকলে সেটি বিরোধী লক্ষণ বা clinical contradiction হিসেবে গণ্য হবে না।

## V10.10 — Chapter Map, Near-duplicate ও Offline Candidate Scan

- Page JSON Import করার পর Book List থেকে **অধ্যায় মানচিত্র** খুললে মূল বইয়ের `CHAPTER`, `Section`, `অধ্যায়`-জাতীয় স্পষ্ট heading পাওয়া যায়। Printed heading না থাকলে নতুন heading অনুমান করা হয় না।
- **Near-duplicate Review**-এ 3-word shingle similarity দিয়ে কাছাকাছি পৃষ্ঠাগুলো Review Candidate হিসেবে আসে। Threshold 0.75; এটি text similarity, কোনো remedy/clinical equivalence নয়। বড় corpus-এর আংশিক scan হলে রিপোর্টে উল্লেখ থাকবে।
- **Offline Candidate Scan**-এ বইয়ের মূল source-এ `Remedy:`, `Rubric:`, `Symptom:`, `Modality:` এবং বাংলা লেবেলযুক্ত লাইন থেকে নতুন Entity Candidate তৈরি হয়। Free-form clinical prose থেকে এখনো পুরো স্বয়ংক্রিয় extraction হয় না।
- **Pending Review Queue-এ যোগ করুন**-এ নতুন Candidate `pending_review` থাকে। এরপর মূল বইয়ের Source Check ও চিকিৎসকের Entity Review স্বাভাবিকভাবেই থাকবে।
- কোনো Candidate নিজে থেকে Accepted Relation, Prescription বা Dose হয়ে যাবে না।
- PDF/DOCX/EPUB-এর জন্য V10.9 Local Extraction Helper দিয়ে Page JSON তৈরি করার ধাপ বহাল আছে।

## V10.11: একই বইয়ের স্পষ্ট Relationship Candidate সংগ্রহ

V10.10-এর `Remedy:` বা `Symptom:` একক Label স্ক্যানের পাশাপাশি এখন এক লাইনে দুইটি Label থাকলে Relation Candidate শনাক্ত করা যায়। সমর্থিত নমুনা:

```text
Rubric: HEAD - PAIN | Remedy: Example A | Grade: 2 | Scale: Source-defined
Symptom: Throbbing headache | Rubric: HEAD - PAIN
Remedy: Example A | Symptom: Throbbing headache
Modality: worse from warmth | Remedy: Example A
Remedy: Example A | Differential: Example B
```

Knowledge Center → সংরক্ষিত বইয়ের উপযুক্ত সংস্করণ → **সম্পর্ক শনাক্ত** → উদ্ধৃতি যাচাই → checkbox নির্বাচন → **Pending Review-তে যোগ করুন**। আগের সব বইয়ের Data ও source page অপরিবর্তিত থাকে। Grade/Scale মূল উৎসে লেখা না থাকলে Grade স্বয়ংক্রিয়ভাবে অনুমান করা হয় না। Relation-এর from/to-দিক ভুল হলে Import প্রত্যাখ্যাত হয়।

**মনে রাখবেন:** এখানে `Example A` বাস্তব চিকিৎসার পরামর্শ নয়। মূল বইয়ে এই স্পষ্ট Label বিন্যাস না থাকলে Scanner কোনো সম্পর্ক নাও পেতে পারে; এটি সম্পূর্ণ prose/table understanding নয়। Relation import হওয়ার পরও আগে মূল পৃষ্ঠা যাচাই, তারপর Entity গ্রহণ এবং সব শেষে Relation গ্রহণ করতে হবে।

## V10.12 — অনুচ্ছেদ ও Markdown Table থেকে Relationship Candidate

Book Library-তে Page JSON Index হয়ে গেলে ওই বইয়ের পাশে **অনুচ্ছেদ ও Table যাচাই** চাপুন। `RogilipiProseTableExtractor` নির্বাচিত বইয়ের Indexed source page থেকে সীমিত, সুস্পষ্ট affirmative English বাক্যরীতি ও Markdown Table Header/Row শনাক্ত করে।

সমর্থিত টেবিলের উদাহরণ:

```text
| Rubric | Remedy | Grade | Scale |
|---|---|---|---|
| HEAD - PAIN | Example Remedy | 2 | Source-defined 1-3 |
```

কোনো Table Row-এ Grade থাকলে Scale-ও বইয়ে স্পষ্ট থাকতে হবে। অনুমিত Grade বা ভিন্ন বইয়ের Grade এক করা হয় না। প্রত্যেক Candidate-এর Source Page, Line, Header এবং Quote মিলিয়ে তারপর চিকিৎসক Checkbox দিয়ে নির্বাচন করবেন। **এটি Scan করলেই Accepted হয় না**; নির্বাচিতগুলো Pending Review Queue-তে পাঠানো যায়। Source Checked ও আলাদা Entity/Relation Review-এর পরই Accepted Knowledge হবে।

গুরুত্বপূর্ণ: প্রচলিত সমস্ত গদ্য, multi-line অনুচ্ছেদ, complex PDF/HTML table বা স্বাভাবিক বাংলা prose বুঝতে এই offline parser সক্ষম নয়। অনুমান করে সম্পর্ক তৈরি না হওয়াই প্রত্যাশিত নিরাপদ আচরণ। সাধারণ গদ্যের জন্য আগে থেকে থাকা source-verified AI candidate pipeline ব্যবহার করা যেতে পারে, কিন্তু তার জন্য Netlify Functions ও server-side AI configuration প্রয়োজন।

## V10.13 — Bilingual Search ও Clinical Review Readiness

- বাংলা/ইংরেজি/Banglish লক্ষণ লিখে Accepted Symptom খুঁজতে Knowledge Center → **V10.13 বাংলা–ইংরেজি Symptom Search** ব্যবহার করুন। এটি সীমিত lexical keyword helper; চিকিৎসাগত সমতুল্যতা, নতুন Rubric, Remedy Relation বা Prescription তৈরি করে না।
- **V10.13 Clinical Review Readiness**-এর Filter দিয়ে Ready/Blocked Pending Items দেখুন। Ready মানেই Accepted নয়।
- মূল বইয়ের সাথে Page Text ও উদ্ধৃতি মেলানোর পর Source Check করুন। এরপর প্রয়োজনমতো Entity এবং তারপর Relation গ্রহণ করুন।
- গ্রহণের আগে Source Page, Source Version ও Quote আবার যাচাই হয়; তথ্য না মিললে Approval আটকে যায়।
- চিকিৎসক ঐচ্ছিক Review Note দিতে পারেন; এটি কোনো অতিরিক্ত Confirmation Dialog নয়।

## V10.14 — Knowledge Integrity Audit

Knowledge Center-এর **V10.14 — Knowledge Integrity & Source Audit** অংশে **Knowledge Integrity Audit চালান** চাপুন। এটি সংরক্ষিত বই/সংস্করণ, Index করা পৃষ্ঠা, Structured Entity ও Relation-এর উৎস-সংযোগ পরীক্ষা করে। Book বা Source Page অনুপস্থিত, উদ্ধৃতির অমিল, ভুল Edition, accepted entity/relation-এর source check বাকি থাকা ও Relation direction-এর ত্রুটি দেখায়।

- `Audit JSON Export` দিয়ে শুধুমাত্র technical metadata ও error code-এর রিপোর্ট ডাউনলোড করা যায়; পুরো বইয়ের উদ্ধৃতি বা রোগীর পরিচয় Export হয় না।
- Audit নিজে কোনো তথ্য পরিবর্তন, Delete, Merge বা Accept করে না।
- Audit-এ Error না থাকলেও মূল বইয়ের পাঠ বা রোগীর চিকিৎসার উপযুক্ততা প্রমাণ হয় না।
- বাস্তব Browser IndexedDB-তে synthetic input নিয়ে Import → Source Review → Backup/Restore পরীক্ষা করতে Ubuntu-তে `python scripts/test-real-indexeddb-v10-14.py` চালাতে হবে। এই পরিবেশে Localhost Browser Navigation প্রশাসনিকভাবে Block ছিল।

## V10.16: Source Verification Withdrawal & Graph

যে পৃষ্ঠার source checking-এ পরে ভুল পাওয়া যাবে, Knowledge Center-এর বই অনুসন্ধানে সেই Checked পৃষ্ঠা থেকে **উৎস যাচাই প্রত্যাহার** করা যায়। পৃষ্ঠা, তার Accepted Entity, একই পৃষ্ঠার Accepted Relation এবং সেই Entity-এর সঙ্গে যুক্ত অন্যান্য পৃষ্ঠার Relation একই IndexedDB transaction-এ Pending Review-এ ফেরত যায়। পুরোনো বইয়ের মূল পাঠ, reviewer metadata বা পুরোনো Prescription record মুছে ফেলা হয় না। পৃষ্ঠা আবার Checked করলেও আগের Clinical Approval নিজে থেকে ফেরত আসে না।

**Source-Verified Knowledge Graph** শুধুমাত্র accepted, checked-source ও exact-quote-matching Entity/Relation দেখায়। ভিন্ন বই/Edition-এর তথ্য মিশিয়ে নতুন Relation তৈরি করে না। নতুন Version/Page ID collision হলে Import abort হয়; পূর্বের stored source overwrite হয় না।

## V10.17: সংরক্ষিত মূল PDF-এর সঙ্গে Page JSON যুক্ত করুন

1. PDF/DOCX/EPUB upload করলে ফাইল `Pending Extraction` হিসেবে সংরক্ষিত হয়; এটি এখনও Searchable নয়।
2. Ubuntu/Linux-এ `scripts/import-book.py` দিয়ে একই মূল ফাইল থেকে Page JSON তৈরি করুন।
3. Knowledge Center-এ সেই মূল বইয়ের পাশে **এই বইয়ের Extracted Page JSON যুক্ত করুন** চাপুন।
4. Generated Page JSON ফাইল দিয়ে Import করুন; মূল PDF-এর SHA-256 মিললে একই Book ID ও Source File রেখে Page Index হবে।
5. ভুল বইয়ের JSON হলে SHA-256 mismatch দেখিয়ে Import বন্ধ হবে।
6. Index হওয়ার পর Source Check ও clinician Review আলাদাভাবে করুন।

`examples/v10-17-source-link/`-এ কৃত্রিম PDF এবং matching Page JSON-এর নমুনা আছে। এই দুই ধাপের ব্যবস্থা পূর্ণ automatic PDF ingestion নয়।
