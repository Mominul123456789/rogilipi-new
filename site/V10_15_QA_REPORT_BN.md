# Rogilipi V10.15.0 — QA Report

## Scope
- Read-only Knowledge Backup Preview and Source Link validation.
- Merge-safe restore: do not overwrite same-ID records, reject missing references/invalid quote/reversed relation before IndexedDB write.
- Existing Case Taking, Knowledge Integrity, Repertory/Materia Medica, and Prescription regression preservation.

## New Tests
- Valid source-checked structured backup.
- Malformed format, repeated ID, missing Book/Version/Page.
- Wrong quote, edition mismatch, accepted-on-unchecked page.
- Pending endpoint / invalid relation direction.
- Existing-ID content mismatch warning and no-overwrite behavior.
- Merge referencing previously stored source records.
- UI read-only Preview and blocking invalid Restore.

## Verified results
- `npm test`: **209/209 automated Node tests passed**, including 8 new V10.15 backup-preflight tests.
- Chromium UI smoke tests passed: V10.15 Backup Preview/Restore, V10.14 Integrity Audit, V10.13 bilingual Review, V10.9 Knowledge Center, Case-to-Repertory, complete Case Taking/Prescription/Home workflow.
- Browser page JavaScript errors: **0** in the complete Case Taking/Prescription regression.

## Browser verification
- Chromium V10.15 UI smoke test uses **mock Knowledge Engine**, not real IndexedDB.
- Real IndexedDB E2E test script is shipped but **unverified here**: Chromium navigation to localhost/file URL is restricted by the execution environment.

## Known limits
- Preflight establishes source-link structural consistency only, not clinical correctness.
- The 25-book corpus, live Cloud Sync, Android APK, server-side encryption and live deployment are not included.
- Static Netlify Drop cannot execute server-side Netlify Functions.

## Reproduce

```bash
npm run build
npm test
python scripts/test-backup-preflight-v10-15.py
python scripts/test-browser-v10.py
python scripts/test-real-indexeddb-v10-15.py --chromium /usr/bin/chromium
```
