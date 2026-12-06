# Rogilipi V10.12 — QA Report

## Intended test scope
- Explicit grammatical prose extraction with five source relation types.
- Markdown table header + row verification, exact Grade and Grade Scale handling.
- Source Page ID, edition, line number, quote and header integrity; no mixed-version or invented endpoints.
- Uncertain/negated/ambiguous sentence rejection.
- Clinician selection required prior to pending structured import; no automatic clinical acceptance.
- Existing Case Taking, Prescription, and V10.11 explicit relation extractor regressions.

## Important limitations
- A parser can produce false candidates on complex medical writing; source checking and clinician review remain necessary.
- Test fixtures are not real medical books or clinical outcome validation.
- Real production IndexedDB corpus, Cloud Sync, AI production service and live deployment are not verified here.

Final test results will be recorded after validation.

## Final checks — 2026-11-20
- `npm test` (includes `npm run build`): **187/187 Node tests passed**, 0 failures.
- 7 V10.12 unit/regression tests passed covering table headers, Grade Scale, five constrained sentence patterns, negated/ambiguous statements, exact source/page matching, cross-version rejection, and published UI assets.
- `python scripts/test-prose-table-v10-12.py`: Chromium mobile UI PASS; synthetic fixture, 3 candidate links, 2 clinician-selected and staged; no JavaScript page errors.
- `python scripts/test-relations-v10-11.py`: previous explicit label relationship UI PASS.
- `python scripts/test-case-repertory-v10-7.py`: case-fact bridge and Repertory/Materia Medica UI PASS.
- `python scripts/test-browser-v10.py`: prior 190-condition Case Taking, Doctor Inbox and Prescription Edit/Delete/Restore regression PASS; no browser page errors.
- Important: Chromium UI test uses a *mock IndexedDB/Knowledge Engine*; true real-book IndexedDB import and production AI integration are not claimed verified.
