#!/usr/bin/env python3
"""Build source-preserving Rogilipi Page JSON plus an extraction-quality audit.

Supported: PDF, DOCX, EPUB, TXT, Markdown and image files.
OCR is optional. OCR/text-density flags are heuristic only and never replace
checking every extracted page against the original source.
"""
import argparse
import hashlib
import json
import re
import zipfile
from collections import defaultdict
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree as ET


class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        value = data.strip()
        if value:
            self.parts.append(value)

    def text(self):
        return re.sub(r"\s+", " ", " ".join(self.parts)).strip()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def normalized_for_fingerprint(text: str) -> str:
    value = (text or "").casefold()
    value = re.sub(r"[\u200b-\u200f\ufeff]", "", value)
    value = re.sub(r"[^\w]+", " ", value, flags=re.UNICODE)
    return re.sub(r"\s+", " ", value).strip()


def text_fingerprint(text: str) -> str:
    return hashlib.sha256(normalized_for_fingerprint(text).encode("utf-8")).hexdigest()


def quality_label(text: str, min_text_chars: int) -> str:
    count = len((text or "").strip())
    if count == 0:
        return "empty"
    if count < min_text_chars:
        return "low_text"
    return "text_present"


def page_record(number, text, source, min_text_chars=80, source_page_label=None,
                extraction_method=None, warnings=None):
    text = (text or "").strip()
    quality = quality_label(text, min_text_chars)
    return {
        "page": number,
        "sourcePageLabel": source_page_label or str(number),
        "originalEnglish": text,
        "translatedBangla": "",
        "sourceType": source,
        "extractionMethod": extraction_method or source,
        "extractionQuality": quality,
        "extractionWarnings": list(warnings or []),
        "textLength": len(text),
        "textFingerprint": text_fingerprint(text) if text else "",
        "formattingSpans": [],
    }


def ocr_image(image, lang):
    try:
        import pytesseract
        return pytesseract.image_to_string(image, lang=lang)
    except Exception as exc:
        raise RuntimeError(
            "OCR চালাতে Tesseract এবং pytesseract প্রয়োজন। "
            "requirements-book-import.txt ও Tesseract ইনস্টল করুন।"
        ) from exc


def extract_pdf(path, use_ocr=False, lang="eng+ben", min_text_chars=80,
                ocr_if_low_text=False, force_ocr=False):
    from pypdf import PdfReader

    reader = PdfReader(str(path))
    if reader.is_encrypted:
        raise ValueError("Encrypted PDF is not supported")

    rows = []
    ocr_doc = None
    needs_ocr = force_ocr or use_ocr or ocr_if_low_text
    if needs_ocr:
        try:
            import fitz
            ocr_doc = fitz.open(str(path))
        except Exception as exc:
            raise RuntimeError("PDF OCR-এর জন্য PyMuPDF ইনস্টল/চালু করা যায়নি।") from exc

    try:
        for index, page in enumerate(reader.pages):
            number = index + 1
            extracted = (page.extract_text() or "").strip()
            chosen = extracted
            source = "PDF extracted text; verify against original page"
            method = "pypdf text extraction"
            warnings = []

            should_ocr = force_ocr or (ocr_if_low_text and len(extracted) < min_text_chars) or (use_ocr and not extracted)
            if should_ocr:
                try:
                    import fitz
                    from PIL import Image
                    pix = ocr_doc[index].get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
                    image = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                    ocr_text = ocr_image(image, lang).strip()
                    if (force_ocr and ocr_text) or len(ocr_text) > len(extracted):
                        chosen = ocr_text
                        source = "OCR text; verify against original page"
                        method = f"Tesseract OCR ({lang})"
                    elif not extracted and not ocr_text:
                        warnings.append("No text extracted by PDF parser or OCR.")
                    elif ocr_text:
                        warnings.append("OCR was attempted; PDF text extraction retained because it was longer.")
                except Exception as exc:
                    warnings.append(f"OCR failed: {str(exc)[:180]}")
                    if not extracted:
                        raise RuntimeError(f"পৃষ্ঠা {number}-এ OCR ব্যর্থ: {exc}") from exc

            if not chosen:
                warnings.append("Blank or image-only page; inspect original page.")
            elif len(chosen) < min_text_chars:
                warnings.append(f"Low text volume ({len(chosen)} characters); inspect original page.")
            rows.append(page_record(
                number, chosen, source, min_text_chars,
                source_page_label=f"PDF page {number}",
                extraction_method=method, warnings=warnings
            ))
    finally:
        if ocr_doc is not None:
            ocr_doc.close()
    return rows


def extract_docx(path, min_text_chars=80):
    from docx import Document

    doc = Document(str(path))
    chunks, page, buf = [], 1, []

    def flush():
        nonlocal page, buf
        value = "\n".join(part for part in buf if part.strip()).strip()
        if value:
            chunks.append(page_record(
                page, value,
                "DOCX extracted text; printed page boundaries may differ",
                min_text_chars,
                source_page_label=f"DOCX logical section {page}",
                extraction_method="python-docx paragraph/table extraction",
                warnings=["DOCX page layout is not reliably preserved; verify printed page location."]
            ))
            page += 1
        buf = []

    for para in doc.paragraphs:
        text = para.text or ""
        parts = text.split("\f")
        for index, part in enumerate(parts):
            if part.strip():
                buf.append(part.strip())
            if index < len(parts) - 1:
                flush()

    for table in doc.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if cells:
                buf.append(" | ".join(cells))
    flush()
    return chunks


def extract_epub(path, min_text_chars=80):
    with zipfile.ZipFile(path) as archive:
        container = ET.fromstring(archive.read("META-INF/container.xml"))
        rootfile = container.find(".//{*}rootfile")
        if rootfile is None:
            raise ValueError("EPUB package file পাওয়া যায়নি")
        opf_path = rootfile.attrib["full-path"]
        opf = ET.fromstring(archive.read(opf_path))
        base = Path(opf_path).parent
        manifest = {
            item.attrib["id"]: str(base / item.attrib["href"])
            for item in opf.findall(".//{*}manifest/{*}item")
        }
        rows = []
        for index, ref in enumerate(opf.findall(".//{*}spine/{*}itemref"), 1):
            href = manifest.get(ref.attrib.get("idref"))
            if not href:
                continue
            href = href.replace("\\", "/")
            if href not in archive.namelist():
                continue
            parser = TextExtractor()
            parser.feed(archive.read(href).decode("utf-8", "replace"))
            text = parser.text()
            if text:
                rows.append(page_record(
                    index, text,
                    "EPUB spine section; not a printed page number",
                    min_text_chars,
                    source_page_label=f"EPUB section {index}",
                    extraction_method="EPUB spine/HTML text extraction",
                    warnings=["EPUB section index is not a printed page number; verify location in the original edition."]
                ))
        return rows


def extract_text(path, min_text_chars=80):
    text = path.read_text(encoding="utf-8-sig")
    marker = re.compile(r"(?m)^--- PAGE (\d+) ---\s*$")
    matches = list(marker.finditer(text))
    rows = []
    if matches:
        for index, match in enumerate(matches):
            end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
            value = text[match.end():end].strip()
            number = int(match.group(1))
            if value:
                rows.append(page_record(
                    number, value, "text import; explicit page marker; verify source pagination",
                    min_text_chars, source_page_label=f"Source page {number}",
                    extraction_method="plain text explicit page markers",
                    warnings=["Explicit page marker was preserved; verify against the printed source."]
                ))
        return rows
    for index, value in enumerate(text.split("\\f"), 1):
        if value.strip():
            rows.append(page_record(
                index, value.strip(), "text import; verify source pagination",
                min_text_chars, source_page_label=f"Text section {index}",
                extraction_method="plain text form-feed split",
                warnings=["No explicit printed page number found; verify source pagination."]
            ))
    if not rows and text.strip():
        rows.append(page_record(
            1, text.strip(), "text import; no page markers",
            min_text_chars, source_page_label="Text section 1",
            extraction_method="plain text whole-file import",
            warnings=["No explicit page markers found; this is not a verified printed page."]
        ))
    return rows


def extract_image(path, use_ocr=False, lang="eng+ben", min_text_chars=80):
    if not use_ocr:
        raise ValueError("ছবি থেকে লেখা বের করতে --ocr বা --force-ocr ব্যবহার করুন")
    from PIL import Image
    text = ocr_image(Image.open(path), lang).strip()
    return [page_record(
        1, text, "OCR text; verify against original image", min_text_chars,
        source_page_label="Image page 1", extraction_method=f"Tesseract OCR ({lang})",
        warnings=["OCR output must be checked against the original image."]
    )]


def build_audit(path, rows, min_text_chars):
    groups = defaultdict(list)
    for row in rows:
        if row["textFingerprint"]:
            groups[row["textFingerprint"]].append(row["page"])
    duplicate_groups = [
        {"fingerprint": fingerprint, "pages": pages, "count": len(pages)}
        for fingerprint, pages in groups.items() if len(pages) > 1
    ]
    blank_pages = [row["page"] for row in rows if row["extractionQuality"] == "empty"]
    low_text_pages = [row["page"] for row in rows if row["extractionQuality"] == "low_text"]
    ocr_pages = [row["page"] for row in rows if "OCR" in row["extractionMethod"]]
    warnings = []
    if blank_pages:
        warnings.append("Some pages are blank/image-only; inspect them in the original file.")
    if low_text_pages:
        warnings.append("Some pages have low extracted text volume; consider --ocr-if-low-text or manual review.")
    if duplicate_groups:
        warnings.append("Repeated page text was detected; all page records are preserved and none was auto-deleted.")
    return {
        "format": "rogilipi-extraction-audit",
        "schemaVersion": 1,
        "fileName": path.name,
        "fileBytes": path.stat().st_size,
        "fileSha256": sha256_file(path),
        "extractedAt": datetime.now(timezone.utc).isoformat(),
        "pageCount": len(rows),
        "pagesWithText": sum(bool(row["originalEnglish"].strip()) for row in rows),
        "blankPages": blank_pages,
        "lowTextPages": low_text_pages,
        "ocrPages": ocr_pages,
        "duplicatePageGroups": duplicate_groups,
        "duplicatePageOccurrences": sum(group["count"] - 1 for group in duplicate_groups),
        "minTextCharsThreshold": min_text_chars,
        "warnings": warnings,
        "pages": [
            {
                "page": row["page"],
                "sourcePageLabel": row["sourcePageLabel"],
                "textLength": row["textLength"],
                "textFingerprint": row["textFingerprint"],
                "extractionMethod": row["extractionMethod"],
                "extractionQuality": row["extractionQuality"],
                "extractionWarnings": row["extractionWarnings"],
            }
            for row in rows
        ],
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("file")
    parser.add_argument("--title", default="")
    parser.add_argument("--author", default="")
    parser.add_argument("--edition", default="")
    parser.add_argument("--book-type", default="auto", choices=[
        "auto", "materia-medica", "repertory", "organon",
        "case-taking", "clinical-reference", "other"
    ])
    parser.add_argument("--output", required=True)
    parser.add_argument("--audit-output", default="")
    parser.add_argument("--ocr", action="store_true", help="Legacy: OCR only pages with no extractable PDF text.")
    parser.add_argument("--ocr-if-low-text", action="store_true", help="OCR PDF pages whose extracted text is shorter than --min-text-chars.")
    parser.add_argument("--force-ocr", action="store_true", help="OCR every PDF page; use for heavily scanned/garbled PDFs.")
    parser.add_argument("--ocr-lang", default="eng+ben")
    parser.add_argument("--min-text-chars", type=int, default=80)
    args = parser.parse_args()

    if args.min_text_chars < 1 or args.min_text_chars > 5000:
        raise SystemExit("--min-text-chars must be between 1 and 5000.")
    path = Path(args.file)
    if not path.is_file():
        raise SystemExit(f"Input file not found: {path}")
    ext = path.suffix.lower()

    if ext == ".pdf":
        rows = extract_pdf(path, args.ocr, args.ocr_lang, args.min_text_chars,
                           args.ocr_if_low_text, args.force_ocr)
    elif ext == ".docx":
        rows = extract_docx(path, args.min_text_chars)
    elif ext == ".epub":
        rows = extract_epub(path, args.min_text_chars)
    elif ext in {".txt", ".md"}:
        rows = extract_text(path, args.min_text_chars)
    elif ext in {".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff"}:
        rows = extract_image(path, args.ocr or args.ocr_if_low_text or args.force_ocr, args.ocr_lang, args.min_text_chars)
    else:
        raise SystemExit("Supported: PDF, DOCX, EPUB, TXT, MD and images")

    if not rows:
        raise SystemExit("কোনো পাঠ্য পাওয়া যায়নি। Scanned PDF হলে --ocr-if-low-text বা --force-ocr ব্যবহার করুন; OCR-এর ফল মূল পৃষ্ঠার সঙ্গে যাচাই করুন।")

    audit = build_audit(path, rows, args.min_text_chars)
    data = {
        "title": args.title or path.stem,
        "author": args.author or "Unknown author",
        "edition": args.edition or "Edition not specified",
        "bookType": args.book_type,
        "sourceFileName": path.name,
        "sourceFileSha256": audit["fileSha256"],
        "extractionReport": audit,
        "pages": rows,
    }
    out = Path(args.output)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    audit_path = Path(args.audit_output) if args.audit_output else out.with_suffix(".audit.json")
    audit_path.write_text(json.dumps(audit, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Written {len(rows)} source sections/pages to {out}.")
    print(f"File SHA-256: {audit['fileSha256']}")
    print(f"Blank pages: {len(audit['blankPages'])}; low-text pages: {len(audit['lowTextPages'])}; OCR pages: {len(audit['ocrPages'])}.")
    print(f"Repeated page text occurrences: {audit['duplicatePageOccurrences']}.")
    print(f"Extraction audit: {audit_path}")
    print("Check every page, page label, OCR result and quote against the original source before clinical use.")


if __name__ == "__main__":
    main()
