/* Rogilipi V10.17: source-file-to-extracted-page manifest binding.
 * This module never sends source bytes to a server or modifies a record.
 */
(function (root) {
  'use strict';
  const SHA256 = /^[a-f0-9]{64}$/;
  function normalizedHash(value) { return String(value || '').trim().toLowerCase(); }
  function requireSha256(value, label) {
    const hash = normalizedHash(value);
    if (!SHA256.test(hash)) throw new Error(`${label}: 64-character SHA-256 fingerprint প্রয়োজন।`);
    return hash;
  }
  function validateSourceLink(original, manifest, originalHash) {
    if (!original || !original.id || !original.originalFile) throw new Error('নির্বাচিত বইয়ের মূল PDF/DOCX/EPUB ফাইল পাওয়া যায়নি।');
    if (original.knowledgeStatus === 'indexed' && !original.unprocessed) throw new Error('এই বই ইতিমধ্যে Index হয়েছে; নতুন সংস্করণের জন্য আলাদা মূল বই যোগ করুন।');
    if (!manifest || !Array.isArray(manifest.pages) || !manifest.pages.length) throw new Error('Extracted Page JSON-এ pages array নেই।');
    const expected = requireSha256(originalHash || original.sourceFileSha256, 'মূল বই');
    const declared = requireSha256(manifest.sourceFileSha256 || manifest.extractionReport?.fileSha256, 'Page JSON');
    if (expected !== declared) throw new Error('মূল বই ও Page JSON-এর SHA-256 মেলেনি। অন্য বইয়ের তথ্য ভুল করে যুক্ত হওয়া থেকে রক্ষা করতে Import বন্ধ করা হয়েছে।');
    const auditHash = manifest.extractionReport?.fileSha256;
    if (auditHash && requireSha256(auditHash, 'Extraction Audit') !== declared) throw new Error('Page JSON-এর Source SHA-256 এবং Extraction Audit-এর SHA-256 এক নয়।');
    return { bookId: original.id, originalSha256: expected, pageCount: manifest.pages.length, verified: true };
  }
  async function fileSha256(file, subtle = root.crypto?.subtle) {
    if (!file || typeof file.arrayBuffer !== 'function') throw new Error('মূল বইয়ের File Blob পাওয়া যায়নি।');
    if (!subtle || typeof subtle.digest !== 'function') throw new Error('এই ব্রাউজারে SHA-256 পাওয়া যায়নি। HTTPS বা নিরাপদ Localhost ব্যবহার করুন।');
    const digest = await subtle.digest('SHA-256', await file.arrayBuffer());
    return Array.from(new Uint8Array(digest), item => item.toString(16).padStart(2,'0')).join('');
  }
  const api = { normalizedHash, requireSha256, validateSourceLink, fileSha256 };
  root.RogilipiSourceLink = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
