# Rogilipi V10.9.0 — QA Report (বাংলা)

<badge>Build & Regression Passed</badge>

## Automated Tests
- `npm run build`: সফল।
- `npm test`: **১৬৫/১৬৫ Node test পাস**।
- New V10.9 Knowledge Engine tests: **৬/৬ পাস**।
- Python Book Import tests: **২/২ পাস**।
- JavaScript syntax checks: Knowledge Engine ও Knowledge Center UI পাস।
- Python syntax check: Book Import helper ও test scripts পাস।

## Chromium Browser Tests
- `scripts/test-knowledge-center-v10-9.py`: পাস।
  - Cross-book name/alias match panel।
  - Exact duplicate same-work import block।
  - Explicit “force separate version” override।
  - Extraction metadata ও page label preservation।
- `scripts/test-knowledge-center-v10-6.py`: পাস।
  - Materia Medica Symptom/Modality search ও comparison।
- `scripts/test-case-repertory-v10-7.py`: পাস।
  - Case facts, identity exclusion, Symptom/Rubric, Repertory ও Materia Medica workflow।
- `scripts/test-browser-v10.py`: পাস।
  - ১৯০-condition Case Taking, Auto Save, Doctor Inbox, Prescription candidate handoff, Prescription editor, Delete/Restore ও Home navigation।
  - Browser page errors: **০**।

## V10.9 Data Integrity
- Original source file SHA-256 এবং extraction audit sidecar।
- Page label, extraction method, text length, heuristic quality flag ও warnings।
- Blank/low-text/OCR page report।
- Repeated page text detection; no automatic source deletion।
- Exact same-work content duplicate guard; explicit override required for separate version.
- Cross-book identical page matches remain source-specific.
- Source-quoted aliases only; unsupported aliases rejected.
- Accepted same-type cross-book name/alias candidates; no auto-merge.
- New clinical information remains Pending Review until source-check and clinician review.

## Regression Preservation
- ২২ category ও ১৯০ condition catalog।
- Existing dynamic Case Taking, Adaptive Follow-up, Patient Master ও Doctor Inbox।
- Case-to-Repertory Workspace এবং clinician-selected Prescription candidate handoff।
- Bori/Liquid/LM Prescription Studio।
- Prescription Delete Anytime, Trash/Restore workflow।
- Knowledge Center version history, Source Check, Clinical Review, backup/restore।

## Known Limitations
- Duplicate page matching detects exact normalized text; paraphrased/near-duplicate detection is not included.
- OCR/text-density flags are heuristic, not OCR confidence or source-correctness scores.
- EPUB section numbers and DOCX logical sections are not guaranteed printed page numbers.
- Full licensed Materia Medica/Repertory corpus is not bundled.
- Cross-book alias matches are candidates, not proof of clinical equivalence.
- Live AI extraction, Cloud Sync, multi-device EHR, server-side encryption and production deployment are not included.

## Reproducible Commands

```bash
npm run build
npm test
python -m unittest tests/test_import_book_v10_9.py
python scripts/test-knowledge-center-v10-9.py
python scripts/test-knowledge-center-v10-6.py
python scripts/test-case-repertory-v10-7.py
python scripts/test-browser-v10.py
```
