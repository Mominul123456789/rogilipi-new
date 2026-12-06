# Rogilipi V10.5.0 — QA Report (বাংলা)

## Changes
- Cross-condition Symptom Intelligence dictionary added for explicit positive phrase facets.
- Negation handling and specific intolerance/functional-impairment exceptions tested.
- Patient-confirmed generic facts map into existing Case Taking fields; original evidence retained.
- Confirmed symptom facts trigger local Knowledge Base search; no network call is made by the Case Taking search helper.
- Netlify conversation-turn allowlist updated for new generic fields.

## Tests
- `npm test`: `npm test`: ১৩৭/১৩৭ passed.
- `python scripts/test-browser-symptom-v10-5.py`: passed; explicit facet capture, negation, local book match event.
- `python scripts/test-browser-v10.py`: passed; existing 190-condition case workflow.
- `python scripts/test-browser-v10-3.py`: passed; mobile case and prescription workflows, no page errors.
- Knowledge Center real IndexedDB test from V10.4 remains blocked in hosted Chromium by `ERR_BLOCKED_BY_ADMINISTRATOR`; run `scripts/test-browser-knowledge-v10-4.py` locally.

## Limitations
- Phrase rules are not a full Bengali NLP model; dialect and complex clauses may be missed.
- Suggestions require patient/doctor confirmation and do not diagnose.
- No source book content is bundled; no validated Repertory grade data or full Materia Medica graph is yet included.
- No production Cloud Sync or live AI credentials included.
