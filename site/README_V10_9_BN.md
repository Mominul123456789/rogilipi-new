# Rogilipi V10.9.0 — Book Intelligence & Knowledge Engine

## V10.9-এর মূল কাজ

### 1. Source-preserving Book Import Audit
- PDF/DOCX/EPUB/TXT/Markdown/ইমেজের জন্য Local Extraction Helper উন্নত।
- প্রতিটি extracted page/section-এ source page label, extraction method, text length, heuristic quality flag, warnings ও text fingerprint সংরক্ষণ।
- Original source file-এর SHA-256 fingerprint এবং আলাদা `.audit.json` report তৈরি।
- PDF-এ blank page, low-text page, OCR-applied page এবং repeated text শনাক্ত।
- `--ocr-if-low-text` দিয়ে কম text পাওয়া PDF page-এ OCR চেষ্টা; `--force-ocr` দিয়ে সব PDF page-এ OCR।
- Printed page marker `--- PAGE 14 ---` থাকলে তা Page JSON-এ সংরক্ষণ।
- OCR confidence বা clinical correctness দাবি করা হয় না; original source check আবশ্যক।

### 2. Duplicate Detection
- একই work (normalized title + author)-এর exact same content আগে Index থাকলে নতুন Version default-এ block হয়।
- আলাদা Version রাখতে চাইলে Knowledge Center-এর explicit checkbox ব্যবহার করতে হবে।
- একই import file-এর repeated page এবং existing books/editions-এর সঙ্গে exact identical page text শনাক্ত।
- কোনো source page বা edition স্বয়ংক্রিয়ভাবে delete/merge হয় না।
- Duplicate information page search result ও import report-এ দেখা যায়।

### 3. Source-Quoted Alias Search
- Structured Entity-তে optional `aliases` field আছে।
- Alias অবশ্যই ওই Entity-র source quote-এ হুবহু থাকতে হবে; না থাকলে import validation fail করবে।
- Accepted Entity search-এ name, description ও source-quoted aliases অনুসন্ধান হয়।

### 4. Cross-book Knowledge Match Candidates
- Accepted same-type entities-এর মধ্যে exact same name বা source-quoted alias overlap শনাক্ত।
- দুই বইয়ের Entity ও provenance আলাদা থাকে।
- কোনো automatic merge, clinical equivalence বা remedy relation তৈরি হয় না।
- Knowledge Center-এর Cross-book Name & Synonym Match panel-এ candidate source, edition, page ও quote-সহ দেখা যায়।

## আগের সুবিধা অক্ষত
- ২২ category, ১৯০ disease/condition, dynamic Case Taking ও Adaptive Follow-up।
- Patient Master, Doctor Inbox, Case-to-Repertory Workspace।
- Repertory/Materia Medica source-specific comparison।
- Remedy candidate handoff to Prescription Studio; clinician click ছাড়া কোনো Medicine Draft তৈরি হয় না।
- Bori/Liquid/LM Prescription Studio।
- Prescription Delete Anytime, Trash/Restore workflow।
- Versioned Knowledge Center, Source Check, Clinical Review, backup/restore।

Full regression result: **165/165 Node tests pass**; 2 Python importer tests pass; Knowledge Center, Case-to-Repertory and full Case/Prescription Chromium smoke tests pass with zero browser page errors.

## Limitations
- পূর্ণ Materia Medica/Repertory book corpus ZIP-এ অন্তর্ভুক্ত নয়; ব্যবহার-অধিকার থাকা বই চিকিৎসককে import করতে হবে।
- OCR text-density labels heuristic; OCR confidence score নয়।
- Duplicate matching exact normalized text/content; paraphrased/near-duplicate pages এখনও human review-এর বিষয়।
- Cross-book alias candidates clinical equivalence নয়; clinician review আবশ্যক।
- Full live AI extraction, Cloud Sync, multi-device EHR, server-side encryption ও production deployment এই release-এর অংশ নয়।

## Tests

```bash
npm run build
npm test
python -m unittest tests/test_import_book_v10_9.py
python scripts/test-knowledge-center-v10-9.py
python scripts/test-knowledge-center-v10-6.py
python scripts/test-case-repertory-v10-7.py
python scripts/test-browser-v10.py
```
