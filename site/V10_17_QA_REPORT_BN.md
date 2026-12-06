# Rogilipi V10.17.0 — QA Report

## Scope
- Original PDF/DOCX/EPUB file stored as `pending_extraction`, not misrepresented as indexed.
- Explicit source book selection by Book ID (no title-only automatic match).
- Original File SHA-256 vs Page JSON manifest and extraction-audit SHA-256 verification.
- Reject mismatched or missing fingerprint before any index call.
- Preserve original blob, book identity and edition when verified Page JSON is indexed.
- Preserve old Case Taking, doctor handoff, Prescription and Delete/Restore workflow.

## Tests
## Final validation (2026-11-20)
- `npm run build`: PASS.
- `npm test`: **230/230 Node Automated Tests PASS**.
- New source-link / sample PDF tests: **7/7 PASS**.
- Synthetic 2-page PDF generated with ReportLab; `scripts/import-book.py` extracted **2/2 pages**, produced `.pages.json` and `.audit.json`; original PDF SHA-256 matches both documents.
- `scripts/test-source-link-v10-17.py`: PASS — mocked Chromium mobile UI; wrong hash blocked, correct hash accepted; original file, book ID and metadata preserved, zero JS page errors.
- `scripts/test-browser-v10.py`: PASS — 190 conditions, Case Taking, Doctor Inbox, Prescription candidate handoff, Delete/Restore, Home.
- `scripts/test-source-graph-v10-16.py`: PASS — verified source graph UI and filtering.
- `scripts/test-backup-preflight-v10-15.py`: PASS — invalid backup blocked and valid backup preview invoked.
- ZIP integrity verified separately at release packaging.


## Verification depth
- Node unit tests exercise real SHA-256 digests and source-link validation for mismatch, tampered audit, missing original, already-indexed source.
- A genuine **synthetic PDF** was created and parsed with the Python local extraction helper; its SHA-256 matches the generated Page JSON and audit.
- Chromium mobile UI test uses **mock Knowledge Engine**: verifies PDF staging, wrong Page JSON refusal, verified linking, original ID/Blob preservation, and zero browser errors.
- Existing automated and regression tests cover Case Taking, Repertory, Materia Medica and Prescription.

## Not verified
- Full real IndexedDB import/reload/restore on production-like origin cannot be claimed in this sandbox because Chromium external/localhost navigation is blocked.
- This update does not implement one-step client-side PDF parsing or OCR; the command-line helper remains necessary.
- No full licensed book corpus or live deployment was completed.
