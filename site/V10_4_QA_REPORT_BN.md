# Rogilipi V10.4.0 — QA Report (বাংলা)

## Baseline
- V10.3.0 source tree থেকে কাজ করা হয়েছে।
- V10.3 baseline-এ `npm test`: ১২২/১২২ passed।

## V10.4 changes
- Knowledge DB schema v3: `bookVersions` store ও source version indexes।
- পুরোনো DB migration: existing books/pages থেকে legacy version metadata তৈরি; old knowledge rows রাখা।
- Re-index করলে পুরোনো edition/page index delete না করে নতুন version যোগ।
- Same normalized title + author-এর editions Work ID দিয়ে group।
- Source text checking ও clinical review status আলাদা।
- Bangla/English alias expansion for selected symptom concepts।
- Knowledge Base JSON export/restore/merge; optional original file data inclusion।
- PDF/DOCX/EPUB pending source record-এর সঙ্গে matching Page JSON link।

## Automated checks
- `node --check` for changed JavaScript files: passed.
- `node --test tests/knowledge-engine.test.mjs`: ৯/৯ passed.
- Full `npm test`: run after packaging; final result below.
- `npm test`: ১২৬/১২৬ passed.
- `python scripts/test-browser-v10.py`: passed.
- `python scripts/test-browser-v10-3.py`: passed (mobile case and prescription workflows; no page errors).
- `scripts/import-book.py`: generated text PDF ও DOCX fixture থেকে Page JSON extraction test passed.
- `scripts/test-browser-knowledge-v10-4.py`: integration test script added. In this hosted build environment, Chromium navigation to local HTTP/file origins is blocked by environment policy (`ERR_BLOCKED_BY_ADMINISTRATOR`); live IndexedDB integration could not be executed here. Run it on local Ubuntu/Chrome where localhost navigation is permitted.

## Not yet implemented
- ২৫টি proposed books' full text is not bundled.
- Full Repertory rubric-to-remedy-grade dataset.
- Full Materia Medica remedy knowledge graph and clinically validated differential engine.
- Automated AI extraction of all clinical entities from arbitrary prose. Current indexing preserves text and extracts limited concept tags; uploaded structured Page JSON can be expanded later.
- Live production AI configuration, Cloud Sync, server-side encrypted multi-device records.

## Clinical limitation
These tests assess software behavior, source provenance and search mechanics only. They do not validate homeopathic efficacy, diagnosis, treatment outcomes or clinical correctness.
