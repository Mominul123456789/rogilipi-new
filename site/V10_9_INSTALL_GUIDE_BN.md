# Rogilipi V10.9.0 — Installation & Knowledge Import Guide

## Deploy
1. Existing patient records এবং Knowledge Center-এর JSON backup নিন।
2. আগের Live Domain ও Browser Profile অপরিবর্তিত রাখুন।
3. Complete Source ZIP extract করুন।
4. Git-based Netlify deploy ব্যবহার করুন, server-side Functions প্রয়োজন হলে।
5. Build command: `npm run build`
6. Publish directory: `dist`
7. `netlify/` folder repository-তে রাখুন। Static Drop ZIP-এ server functions থাকে না।
8. এই ZIP নিজে থেকে production website-এ deploy করে না।

## Local Book Extraction Setup (Ubuntu/Linux)

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-book-import.txt
```

Scanned PDF/image OCR-এর জন্য:

```bash
sudo apt install tesseract-ocr tesseract-ocr-eng tesseract-ocr-ben
```

## PDF Page JSON + Audit

Normal text PDF:

```bash
python scripts/import-book.py "mybook.pdf" \
  --title "Materia Medica" --author "Author" --edition "4th edition" \
  --book-type materia-medica --output mybook-pages.json
```

Scan/low-text pages:

```bash
python scripts/import-book.py "scanned.pdf" \
  --ocr-if-low-text --min-text-chars 80 --ocr-lang eng+ben \
  --output scanned-pages.json
```

Force OCR on all PDF pages:

```bash
python scripts/import-book.py "scanned.pdf" \
  --force-ocr --ocr-lang eng+ben --output scanned-pages.json
```

The helper creates both `mybook-pages.json` and `mybook-pages.audit.json` by default. The audit contains the original file SHA-256, extraction method, page labels, text fingerprints, blank/low-text/OCR pages and repeated-page groups. Use `--audit-output path.json` to choose another audit path.

## Import into Knowledge Center
1. Open Knowledge Center.
2. Enter book title, author, edition and book type.
3. Upload the generated Page JSON.
4. Review the Import Audit summary.
5. If the same work/content was already indexed, the import is skipped by default.
6. Only if it is genuinely a separate version/edition, select “Exact duplicate হলেও আলাদা Version তৈরি” and import again.
7. Review repeated page and cross-book duplicate notices; source pages are never automatically deleted.

## Structured Aliases
- Open `book-library/structured-knowledge-template.json`.
- For each Entity, optional `aliases` may contain alternate names printed in the same source quote.
- Every alias must occur in that exact quote. Unsupported alias text will fail validation.
- Aliases improve search; they do not create automatic equivalence or merge records.

## Cross-book Match Review
- Accept and source-check the relevant Entities first.
- Open “Cross-book Name & Synonym Match”.
- Inspect both source books, editions, pages and quotes.
- A match is a review candidate only. The system keeps source-specific Entity records separate.

## Data preservation
- Duplicate detection does not delete source pages or versions.
- Keep Knowledge Base JSON backups before changing domains or browser profiles.
- Browser-local records do not automatically sync to another device.
- OCR/text extraction flags are heuristics; check the original source page before clinical use.
