/* Rogilipi Master Knowledge Engine v2
 * Local-first, versioned source indexing. Original sources remain distinct;
 * source checking is separate from clinical approval.
 */
(function (root) {
  'use strict';
  const DB_NAME = 'rogilipi_source_library_v1';
  const DB_VERSION = 4;
  const BOOKS = 'books';
  const KNOWLEDGE = 'knowledge';
  const VERSIONS = 'bookVersions';
  const ENTITIES = 'clinicalEntities';
  const RELATIONS = 'clinicalRelations';
  const now = () => new Date().toISOString();
  let idCounter = 0;
  const makeId = prefix => `${String(prefix || 'id')}::${Date.now().toString(36)}-${(++idCounter).toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  const clean = value => String(value ?? '').normalize('NFC').replace(/\u0000/g, '').trim();
  const escapeText = value => clean(value).slice(0, 100000);
  const STOP = new Set(('এবং অথবা কিন্তু যদি তবে যে যা এই সেই একটি একজন থেকে দ্বারা জন্য সঙ্গে উপর নিচে মধ্যে হয় হয় করা করে করতে হবে আছে নেই না কি কী কেন কেমন কত কোন কোনো সকল সব খুব more less the and or but if then this that with from for of to in on by is are was were be been as an a').split(/\s+/));
  const CONCEPTS = [
    ['headache', /মাথাব্যথা|মাথা ব্যথা|headache|migraine|cephalalgia/i],
    ['sleep', /ঘুম|নিদ্রা|sleep|insomnia|dream/i],
    ['thirst', /তৃষ্ণা|পিপাসা|thirst/i],
    ['appetite', /ক্ষুধা|রুচি|appetite|hunger/i],
    ['thermal', /গরম|ঠান্ডা|শীত|তাপ|heat|cold|thermal|chilly/i],
    ['sweat', /ঘাম|sweat|perspiration/i],
    ['location', /স্থান|অবস্থান|location|region|side/i],
    ['sensation', /অনুভূতি|জ্বালা|ব্যথা|চুলকানি|burning|stitching|throbbing|sensation/i],
    ['aggravation', /বাড়ে|বাড়ে|বৃদ্ধি|খারাপ|worse|aggravation|aggravated/i],
    ['amelioration', /কমে|আরাম|উপশম|better|amelioration|ameliorated/i],
    ['concomitant', /সঙ্গে|একই সঙ্গে|সহযোগী|concomitant|associated/i],
    ['mental', /মন|মানসিক|ভয়|ভয়|রাগ|উদ্বেগ|mental|mind|anxiety|fear/i],
    ['skin', /ত্বক|চর্ম|চুলকানি|eczema|skin|itching|rash/i],
    ['digestive', /পেট|হজম|বমি|ডায়রিয়া|ডায়রিয়া|constipation|digestive|stomach/i],
    ['respiratory', /শ্বাস|কাশি|ফুসফুস|breath|cough|respiratory/i]
  ];
  const ALIASES = [
    ['headache', ['headache', 'মাথাব্যথা', 'মাথা ব্যথা', 'migraine', 'cephalalgia']],
    ['sleep', ['sleep', 'ঘুম', 'নিদ্রা', 'insomnia', 'sleeplessness']],
    ['thirst', ['thirst', 'তৃষ্ণা', 'পিপাসা']],
    ['appetite', ['appetite', 'hunger', 'ক্ষুধা', 'রুচি']],
    ['thermal', ['গরম', 'ঠান্ডা', 'শীত', 'heat', 'cold', 'chilly', 'thermal']],
    ['sweat', ['ঘাম', 'sweat', 'perspiration']],
    ['aggravation', ['বাড়ে', 'বাড়ে', 'বৃদ্ধি', 'worse', 'aggravation', 'aggravated']],
    ['amelioration', ['কমে', 'আরাম', 'উপশম', 'better', 'amelioration', 'ameliorated']],
    ['burning', ['জ্বালা', 'জ্বালাপোড়া', 'burning']],
    ['itching', ['চুলকানি', 'itching', 'itch']],
    ['anxiety', ['উদ্বেগ', 'দুশ্চিন্তা', 'anxiety']],
    ['fear', ['ভয়', 'ভয়', 'fear']],
    ['stomach', ['পেট', 'stomach', 'abdomen', 'abdominal']],
    ['vomiting', ['বমি', 'vomiting', 'nausea']],
    ['cough', ['কাশি', 'cough']],
    ['breathing', ['শ্বাসকষ্ট', 'শ্বাস', 'breathlessness', 'dyspnea', 'breathing']]
  ];
  function normalizeText(value) {
    return clean(value).toLocaleLowerCase().replace(/[“”‘’]/g, "'").replace(/[\u200b-\u200f\ufeff]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
  }
  function tokenize(value) {
    return [...new Set(normalizeText(value).split(' ').filter(word => word.length > 1 && !STOP.has(word)))].slice(0, 1200);
  }
  function expandQueryTerms(query) {
    const normalized = normalizeText(query);
    const original = tokenize(query);
    const expanded = new Set();
    for (const [concept, aliases] of ALIASES) {
      if (aliases.some(alias => normalized.includes(normalizeText(alias)))) {
        expanded.add(concept);
        for (const alias of aliases) for (const token of tokenize(alias)) if (!original.includes(token)) expanded.add(token);
      }
    }
    return { original, expanded: [...expanded].slice(0, 80) };
  }
  function hashText(value) {
    const text = normalizeText(value);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
    return `${(hash >>> 0).toString(16)}-${text.length}`;
  }
  function workIdentity(book) {
    return hashText(`${normalizeText(book?.title || '')}|${normalizeText(book?.author || '')}`);
  }
  function classify(book, text = '') {
    const explicit = clean(book?.bookType || book?.category).toLowerCase();
    const allowed = ['materia-medica', 'repertory', 'organon', 'case-taking', 'clinical-reference', 'other'];
    if (allowed.includes(explicit)) return explicit;
    const hay = `${book?.title || ''} ${book?.author || ''} ${text.slice(0, 2500)}`.toLowerCase();
    if (/repertory|রেপার্টরি|rubric|রুব্রিক/.test(hay)) return 'repertory';
    if (/materia medica|মেটেরিয়া মেডিকা|মেটেরিয়া মেডিকা|keynote|কী-নোট/.test(hay)) return 'materia-medica';
    if (/organon|অর্গানন|aphorism|অ্যাফোরিজম/.test(hay)) return 'organon';
    if (/case taking|case-taking|কেস টেকিং|history taking|রোগীর ইতিহাস/.test(hay)) return 'case-taking';
    if (/clinical|medicine|medical|রোগ|চিকিৎসা|examination/.test(hay)) return 'clinical-reference';
    return 'other';
  }
  function extractConcepts(text) {
    const value = clean(text);
    return CONCEPTS.filter(([, pattern]) => pattern.test(value)).map(([id]) => id);
  }
  // Source-faithful structure detection: only headings explicitly printed in the text.
  function extractSourceHeadingsFromText(text) {
    const lines = String(text || '').split(/\r?\n/).slice(0, 350);
    const results = [];
    const pattern = /^(?:#{1,4}\s*)?(?:(?:chapter|unit|part|section|lesson)\s+\d+[a-z]?|(?:chapter|unit|part|section|lesson)\s+[ivxlcdm]+|(?:অধ্যায়|অধ্যায়|পরিচ্ছেদ|পাঠ|অংশ)\s*[০-৯\d]+)(?:\s*[:.\-–—]\s*|\s+)?[^\n]{0,120}$/iu;
    for (let i = 0; i < lines.length && results.length < 12; i++) {
      const line = lines[i].trim();
      if (line.length < 4 || line.length > 145 || !pattern.test(line)) continue;
      results.push({ title: line.slice(0, 145), line: i + 1, quote: line.slice(0, 145), detection: 'explicit_source_heading' });
    }
    return results;
  }
  function buildChapterMapFromData(pages = [], options = {}) {
    const items = [];
    for (const page of pages) {
      const raw = Array.isArray(page.headings) && page.headings.length ? page.headings : extractSourceHeadingsFromText(page.originalEnglish || page.text || '');
      for (const heading of raw) {
        const title = clean(typeof heading === 'string' ? heading : heading.title || heading.text || '').slice(0, 145);
        if (!title || !normalizeText(page.text || page.originalEnglish || '').includes(normalizeText(title))) continue;
        items.push({
          title, sourcePageId: page.id || '', sourceVersionId: page.versionId || '',
          page: String(page.page || ''), sourcePageLabel: page.sourcePageLabel || page.page || '',
          sourceBookTitle: page.title || '', sourceEdition: page.edition || '',
          line: Number(heading.line || 0), detection: 'explicit_source_heading'
        });
      }
    }
    return items.slice(0, Math.max(1, Math.min(1000, Number(options.limit || 300))));
  }
  async function getChapterMap(versionId, options = {}) {
    const pages = await getVersionPages(versionId);
    return buildChapterMapFromData(pages, options);
  }

  // Conservative offline suggestions; only explicitly labeled source lines qualify.
  // These are not clinical rules and never create automatic remedy relations.
  function extractReviewCandidatesFromData(pages = [], options = {}) {
    const labelMap = { rubric:'rubric', remedy:'remedy', symptom:'symptom', modality:'modality',
      'রুব্রিক':'rubric', 'ঔষধ':'remedy', 'ওষুধ':'remedy', 'লক্ষণ':'symptom', 'মোডালিটি':'modality' };
    const pattern = /^(rubric|remedy|symptom|modality|রুব্রিক|ঔষধ|ওষুধ|লক্ষণ|মোডালিটি)\s*[:：]\s*(.{2,180})$/iu;
    const out = [], seen = new Set();
    const limit = Math.max(1, Math.min(1000, Number(options.limit || 250)));
    for (const page of pages) {
      const lines = String(page.originalEnglish || page.text || '').split(/\r?\n/).slice(0, 1500);
      for (const line of lines) {
        const quote = line.trim(), match = quote.match(pattern);
        // Relationship lines contain multiple typed fields; do not import them
        // as one malformed standalone Entity (handled by V10.11 extractor).
        if (quote.includes('|') || !match || quote.length < 8 || quote.length > 240) continue;
        const type = labelMap[match[1].toLocaleLowerCase()];
        const name = clean(match[2]);
        if (!type || name.length < 2 || name.length > 180) continue;
        const pageText = String(page.text || page.originalEnglish || '');
        if (!normalizeText(pageText).includes(normalizeText(quote))) continue;
        const key = `${page.versionId || ''}::${type}::${normalizeText(name)}::${page.id || page.page || ''}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          type, name, description: '', language: 'source language',
          page: String(page.page || ''), sourcePageId: page.id || '', quote,
          sourceVersionId: page.versionId || '', sourcePageLabel: page.sourcePageLabel || page.page || '',
          sourceBookTitle: page.title || '', sourceEdition: page.edition || '', extractionMethod: 'offline_explicit_label'
        });
        if (out.length >= limit) return out;
      }
    }
    return out;
  }
  async function getOfflineReviewCandidates(versionId, options = {}) {
    return extractReviewCandidatesFromData(await getVersionPages(versionId), options);
  }
  function buildStructuredReviewPayloadFromCandidates(versionId, candidates = []) {
    const rows = candidates.filter(row => row && row.sourceVersionId === versionId && row.sourcePageId && row.quote && row.name);
    if (!rows.length) throw new Error('এই সংস্করণের উৎস-উদ্ধৃত Candidate পাওয়া যায়নি।');
    const payload = {
      format: 'rogilipi-structured-knowledge', schemaVersion: 1, sourceVersionId: versionId,
      extractionMethod: 'offline_explicit_label',
      entities: rows.slice(0, 1000).map(row => ({
        type: row.type, name: row.name, description: '', language: row.language || 'source language',
        page: row.page, sourcePageId: row.sourcePageId, quote: row.quote
      })), relations: []
    };
    validateStructuredPayload(payload);
    return payload;
  }

  // Trigram-shingle Jaccard is only a near-duplicate review signal; no page is merged/deleted.
  function shingleSet(text) {
    const words = normalizeText(text).split(' ').filter(Boolean).slice(0, 1500);
    if (words.length < 14) return new Set();
    const shingles = new Set();
    for (let i = 0; i < words.length - 2; i++) shingles.add(`${words[i]} ${words[i+1]} ${words[i+2]}`);
    return shingles;
  }
  function jaccardShingles(left, right) {
    if (!left.size || !right.size) return 0;
    let shared = 0;
    for (const item of left) if (right.has(item)) shared++;
    return shared / (left.size + right.size - shared);
  }
  function findNearDuplicatePagesFromData(incomingPages = [], existingPages = [], options = {}) {
    const threshold = Number.isFinite(options.threshold) ? Math.max(0.60, Math.min(0.98, options.threshold)) : 0.75;
    const maxExisting = Math.max(1, Math.min(20000, Number(options.maxExistingPages || 8000)));
    const maxIncoming = Math.max(1, Math.min(20000, Number(options.maxIncomingPages || 10000)));
    const maxResults = Math.max(1, Math.min(500, Number(options.maxResults || 80)));
    const existing = existingPages.slice(0, maxExisting);
    const incoming = incomingPages.slice(0, maxIncoming);
    const all = [], inverted = new Map();
    const add = (row, origin, index) => {
      const sourceText = String(row.text || row.originalEnglish || '');
      const shingles = shingleSet(sourceText);
      if (!shingles.size) return;
      const entry = { row, origin, index, shingles, fingerprint: hashText(sourceText) };
      const position = all.length;
      all.push(entry);
      for (const shingle of shingles) {
        const positions = inverted.get(shingle) || [];
        if (positions.length < 160) positions.push(position);
        inverted.set(shingle, positions);
      }
    };
    existing.forEach((row, index) => add(row, 'existing', index));
    const results = [], found = new Set();
    let compared = 0, matchCount = 0;
    for (let i = 0; i < incoming.length; i++) {
      const row = incoming[i];
      const text = String(row.text || row.originalEnglish || '');
      const shingles = shingleSet(text);
      if (!shingles.size) continue;
      const shared = new Map();
      for (const shingle of shingles) for (const pos of inverted.get(shingle) || []) shared.set(pos, (shared.get(pos) || 0) + 1);
      const candidates = [...shared].filter(([, count]) => count >= 3).sort((a, b) => b[1] - a[1]).slice(0, 120);
      for (const [pos, common] of candidates) {
        const other = all[pos];
        if (other.fingerprint === hashText(text)) continue; // exact duplicates handled by V10.9
        if (common / Math.max(shingles.size, other.shingles.size) < threshold * .72) continue;
        compared++;
        const score = jaccardShingles(shingles, other.shingles);
        if (score < threshold) continue;
        const key = `${i}:${other.origin}:${other.index}`;
        if (found.has(key)) continue;
        found.add(key); matchCount++;
        if (results.length < maxResults) results.push({
          similarity: Number(score.toFixed(3)), incomingPage: String(row.page || i+1),
          incomingPageLabel: String(row.sourcePageLabel || row.page || i+1), incomingIndex: i,
          existing: {
            source: other.origin, bookId: other.row.bookId || '', versionId: other.row.versionId || '',
            page: String(other.row.page || other.index+1), pageLabel: String(other.row.sourcePageLabel || other.row.page || other.index+1),
            title: other.row.title || '', author: other.row.author || '', edition: other.row.edition || ''
          }
        });
      }
      add(row, 'incoming', i);
    }
    return { threshold, matchedPairs: matchCount, candidateComparisons: compared, matches: results,
      truncatedResults: matchCount > results.length,
      truncatedInput: existingPages.length > maxExisting || incomingPages.length > maxIncoming,
      examinedIncomingPages: incoming.length, examinedExistingPages: existing.length };
  }

  function pageRecord(book, page, index, versionId) {
    const original = escapeText(page.originalEnglish || page.text || page.original || '');
    const translated = escapeText(page.translatedBangla || page.translation || '');
    const text = [original, translated].filter(Boolean).join('\n\n');
    const normalized = normalizeText(text);
    const pageNo = String(page.page ?? page.pageNumber ?? index + 1).slice(0, 40);
    const sourceType = clean(page.sourceType || book.sourceType || 'uploaded text').slice(0, 100);
    return {
      id: `${versionId}::${pageNo}::${hashText(text)}`,
      bookId: book.id,
      workId: book.workId || workIdentity(book),
      versionId,
      title: clean(book.title || 'শিরোনাম নেই').slice(0, 180),
      author: clean(book.author || 'লেখক উল্লেখ নেই').slice(0, 160),
      edition: clean(book.edition || 'সংস্করণ উল্লেখ নেই').slice(0, 120),
      bookType: classify(book, text),
      page: pageNo,
      originalEnglish: original,
      translatedBangla: translated,
      text,
      normalized,
      tokens: tokenize(text),
      concepts: extractConcepts(text),
      headings: extractSourceHeadingsFromText(original),
      duplicateGroup: hashText(text),
      textFingerprint: clean(page.textFingerprint || hashText(text)).slice(0, 100),
      sourcePageLabel: clean(page.sourcePageLabel || page.printedPageLabel || page.pageLabel || pageNo).slice(0, 80),
      extractionMethod: clean(page.extractionMethod || sourceType).slice(0, 100),
      extractionQuality: clean(page.extractionQuality || (text.trim().length < 40 ? 'low_text' : 'text_present')).slice(0, 40),
      extractionWarnings: Array.isArray(page.extractionWarnings) ? page.extractionWarnings.map(x => clean(x).slice(0, 180)).slice(0, 12) : [],
      sourceType,
      sourceCheckStatus: 'pending',
      clinicalReviewStatus: 'pending_review',
      reviewStatus: 'pending_review',
      indexedAt: now()
    };
  }
  function createIndex(store, name, keyPath, options = {}) {
    if (!store.indexNames.contains(name)) store.createIndex(name, keyPath, options);
  }
  function openDb() {
    return new Promise((resolve, reject) => {
      if (!root.indexedDB) return reject(new Error('এই ব্রাউজারে IndexedDB পাওয়া যায়নি।'));
      const request = root.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = event => {
        const db = request.result, tx = request.transaction;
        const bookStore = db.objectStoreNames.contains(BOOKS) ? tx.objectStore(BOOKS) : db.createObjectStore(BOOKS, { keyPath: 'id' });
        const knowledgeStore = db.objectStoreNames.contains(KNOWLEDGE) ? tx.objectStore(KNOWLEDGE) : db.createObjectStore(KNOWLEDGE, { keyPath: 'id' });
        const versionStore = db.objectStoreNames.contains(VERSIONS) ? tx.objectStore(VERSIONS) : db.createObjectStore(VERSIONS, { keyPath: 'id' });
        const entityStore = db.objectStoreNames.contains(ENTITIES) ? tx.objectStore(ENTITIES) : db.createObjectStore(ENTITIES, { keyPath: 'id' });
        const relationStore = db.objectStoreNames.contains(RELATIONS) ? tx.objectStore(RELATIONS) : db.createObjectStore(RELATIONS, { keyPath: 'id' });
        createIndex(knowledgeStore, 'bookId', 'bookId');
        createIndex(knowledgeStore, 'workId', 'workId');
        createIndex(knowledgeStore, 'versionId', 'versionId');
        createIndex(knowledgeStore, 'duplicateGroup', 'duplicateGroup');
        createIndex(knowledgeStore, 'bookType', 'bookType');
        createIndex(knowledgeStore, 'reviewStatus', 'reviewStatus');
        createIndex(versionStore, 'bookId', 'bookId');
        createIndex(versionStore, 'workId', 'workId');
        createIndex(entityStore, 'entityType', 'entityType');
        createIndex(entityStore, 'normalizedName', 'normalizedName');
        createIndex(entityStore, 'sourceBookId', 'sourceBookId');
        createIndex(entityStore, 'sourceVersionId', 'sourceVersionId');
        createIndex(entityStore, 'sourcePageId', 'sourcePageId');
        createIndex(entityStore, 'reviewStatus', 'reviewStatus');
        createIndex(relationStore, 'relationType', 'relationType');
        createIndex(relationStore, 'fromEntityId', 'fromEntityId');
        createIndex(relationStore, 'toEntityId', 'toEntityId');
        createIndex(relationStore, 'sourceBookId', 'sourceBookId');
        createIndex(relationStore, 'sourceVersionId', 'sourceVersionId');
        createIndex(relationStore, 'reviewStatus', 'reviewStatus');
        if (event.oldVersion > 0 && event.oldVersion < 3) {
          const booksCursor = bookStore.openCursor();
          booksCursor.onsuccess = () => {
            const cursor = booksCursor.result;
            if (!cursor) return;
            const book = cursor.value;
            const versionId = book.currentVersionId || `${book.id}::legacy-v1`;
            const version = {
              id: versionId, bookId: book.id, workId: book.workId || workIdentity(book),
              title: book.title || '', author: book.author || '', edition: book.edition || '',
              bookType: book.bookType || 'other', pageCount: Number(book.indexedPageCount || 0),
              contentHash: '', createdAt: book.indexedAt || book.createdAt || now(),
              migrated: true, sourceFileName: book.sourceFileName || ''
            };
            versionStore.put(version);
            book.workId = version.workId;
            book.currentVersionId = versionId;
            book.versionCount = Math.max(1, Number(book.versionCount || 1));
            cursor.update(book);
            cursor.continue();
          };
          const knowledgeCursor = knowledgeStore.openCursor();
          knowledgeCursor.onsuccess = () => {
            const cursor = knowledgeCursor.result;
            if (!cursor) return;
            const row = cursor.value;
            row.versionId = row.versionId || `${row.bookId}::legacy-v1`;
            row.workId = row.workId || hashText(`${normalizeText(row.title || '')}|${normalizeText(row.author || '')}`);
            row.sourceCheckStatus = row.reviewStatus === 'verified' ? 'checked' : 'pending';
            row.clinicalReviewStatus = 'pending_review';
            cursor.update(row);
            cursor.continue();
          };
        }
      };
      request.onsuccess = () => { const db = request.result; db.onversionchange = () => db.close(); resolve(db); };
      request.onerror = () => reject(request.error || new Error('Knowledge Database খুলতে সমস্যা হয়েছে।'));
      request.onblocked = () => reject(new Error('অন্য ট্যাবের পুরোনো Library বন্ধ করে আবার চেষ্টা করুন।'));
    });
  }
  async function requestResult(request) {
    return new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
  }
  async function getAll(storeName) {
    const db = await openDb();
    try { const tx = db.transaction(storeName, 'readonly'); return await requestResult(tx.objectStore(storeName).getAll()); }
    finally { db.close(); }
  }
  async function saveBook(book) {
    const db = await openDb();
    try {
      const tx = db.transaction(BOOKS, 'readwrite');
      tx.objectStore(BOOKS).put(book);
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
      return book;
    } finally { db.close(); }
  }

  function analyzeBookImportFromData(book, existingVersions = [], existingPages = []) {
    if (!book || !Array.isArray(book.pages)) throw new Error('বইয়ের Page Data পাওয়া যায়নি।');
    const workId = book.workId || workIdentity(book);
    const rows = book.pages.map((page, index) => pageRecord(book, page, index, '__import_analysis__')).filter(row => row.text.trim());
    if (!rows.length || rows.length > 10000) throw new Error('বইয়ে গ্রহণযোগ্য ১–১০,০০০ পৃষ্ঠা থাকতে হবে।');
    const contentHash = hashText(rows.map(row => row.normalized).join('\n'));
    const pageGroups = new Map();
    rows.forEach((row, index) => {
      const list = pageGroups.get(row.duplicateGroup) || [];
      list.push({ index, page: row.page, title: row.title, quote: row.text.slice(0, 220) });
      pageGroups.set(row.duplicateGroup, list);
    });
    const duplicateGroupsWithinImport = [...pageGroups.entries()]
      .filter(([, list]) => list.length > 1)
      .map(([fingerprint, occurrences]) => ({ fingerprint, count: occurrences.length, occurrences }));
    const existingVersionMatches = existingVersions.filter(version =>
      version.workId === workId && version.contentHash && version.contentHash === contentHash
    );
    const existingPageGroups = new Map();
    for (const row of existingPages) {
      if (!row?.duplicateGroup) continue;
      const list = existingPageGroups.get(row.duplicateGroup) || [];
      list.push({
        bookId: row.bookId, versionId: row.versionId, title: row.title,
        author: row.author, edition: row.edition, page: row.page
      });
      existingPageGroups.set(row.duplicateGroup, list);
    }
    const crossBookMatches = [];
    const seenFingerprints = new Set();
    for (const row of rows) {
      if (seenFingerprints.has(row.duplicateGroup)) continue;
      seenFingerprints.add(row.duplicateGroup);
      const matches = existingPageGroups.get(row.duplicateGroup) || [];
      if (matches.length) crossBookMatches.push({
        fingerprint: row.duplicateGroup, incomingPage: row.page,
        matchCount: matches.length, existingSources: matches.slice(0, 5)
      });
    }
    const repeatedPageOccurrences = duplicateGroupsWithinImport.reduce((sum, group) => sum + group.count - 1, 0);
    const exactWorkDuplicate = existingVersionMatches[0] || null;
    return {
      workId, contentHash, indexedPages: rows.length,
      uniquePageFingerprints: pageGroups.size,
      repeatedPageOccurrences,
      duplicateGroupsWithinImport,
      crossBookDuplicatePageGroups: crossBookMatches.length,
      crossBookDuplicatePageOccurrences: crossBookMatches.reduce((sum, group) => sum + group.matchCount, 0),
      crossBookMatches: crossBookMatches.slice(0, 50),
      exactWorkDuplicate: exactWorkDuplicate ? {
        versionId: exactWorkDuplicate.id, bookId: exactWorkDuplicate.bookId,
        title: exactWorkDuplicate.title, author: exactWorkDuplicate.author,
        edition: exactWorkDuplicate.edition, pageCount: exactWorkDuplicate.pageCount
      } : null
    };
  }
  async function analyzeBookImport(book) {
    const workId = book?.workId || workIdentity(book || {});
    const [versions, pages] = await Promise.all([getWorkVersions(workId), getAll(KNOWLEDGE)]);
    const analysis = analyzeBookImportFromData(book, versions, pages);
    const incoming = book.pages.map((page, index) => pageRecord(book, page, index, '__import_analysis__')).filter(page => page.text.trim());
    analysis.nearDuplicateAudit = findNearDuplicatePagesFromData(incoming, pages, { threshold: 0.75 });
    return analysis;
  }

  async function indexBook(book, options = {}) {
    if (!book || !book.id || !Array.isArray(book.pages)) throw new Error('বইয়ের Page Data পাওয়া যায়নি।');
    book.workId = book.workId || workIdentity(book);
    const analysis = options.analysis || await analyzeBookImport(book);
    if (analysis.exactWorkDuplicate && options.allowExactDuplicate !== true) {
      return { duplicate: true, duplicateOf: analysis.exactWorkDuplicate, analysis };
    }
    const versionId = book.versionId || makeId(`${book.id}::edition`);
    const rows = book.pages.map((page, i) => pageRecord(book, page, i, versionId)).filter(row => row.text.trim());
    if (!rows.length) throw new Error('এই বইয়ে অনুসন্ধানযোগ্য লেখা নেই। PDF/DOCX হলে আগে Text Extraction করুন।');
    const repeatedByIndex = new Map();
    for (const group of analysis.duplicateGroupsWithinImport || []) {
      for (let occurrence = 0; occurrence < group.occurrences.length; occurrence++) {
        const item = group.occurrences[occurrence];
        repeatedByIndex.set(item.index, { count: group.count, occurrence: occurrence + 1, fingerprint: group.fingerprint });
      }
    }
    const crossSourceByFingerprint = new Map((analysis.crossBookMatches || []).map(group => [group.fingerprint, group]));
    const nearByIndex = new Map();
    for (const match of analysis.nearDuplicateAudit?.matches || []) {
      const list = nearByIndex.get(match.incomingIndex) || [];
      list.push({ similarity: match.similarity, existing: match.existing });
      nearByIndex.set(match.incomingIndex, list);
    }
    rows.forEach((row, index) => {
      const near = nearByIndex.get(index);
      if (near) { row.nearDuplicateReview = true; row.nearDuplicateMatches = near.slice(0, 5); }
      const repeated = repeatedByIndex.get(index);
      if (repeated) {
        row.duplicateWithinImport = true;
        row.duplicateOccurrence = repeated.occurrence;
        row.duplicateOccurrenceCount = repeated.count;
      }
      const crossSource = crossSourceByFingerprint.get(row.duplicateGroup);
      if (crossSource) {
        row.duplicateInOtherSource = true;
        row.duplicateSourceMatches = crossSource.existingSources.slice(0, 5);
      }
    });
    const previousVersions = await getWorkVersions(book.workId);
    const version = {
      id: versionId, bookId: book.id, workId: book.workId,
      title: clean(book.title || 'শিরোনাম নেই'), author: clean(book.author || 'লেখক উল্লেখ নেই'),
      edition: clean(book.edition || 'সংস্করণ উল্লেখ নেই'), bookType: classify(book, rows.map(x => x.text).join('\n').slice(0, 5000)),
      pageCount: rows.length, contentHash: analysis.contentHash,
      importAudit: { repeatedPageOccurrences: analysis.repeatedPageOccurrences, crossBookDuplicatePageGroups: analysis.crossBookDuplicatePageGroups,
        nearDuplicatePairs: analysis.nearDuplicateAudit?.matchedPairs || 0 },
      createdAt: now(), sourceFileName: clean(book.sourceFileName || book.extractionFileName || ''),
      sourceFileSha256: clean(book.sourceFileSha256 || ''),
      extractionAuditSummary: book.extractionReport ? {
        pageCount: Number(book.extractionReport.pageCount || 0),
        blankPageCount: Array.isArray(book.extractionReport.blankPages) ? book.extractionReport.blankPages.length : 0,
        lowTextPageCount: Array.isArray(book.extractionReport.lowTextPages) ? book.extractionReport.lowTextPages.length : 0,
        ocrPageCount: Array.isArray(book.extractionReport.ocrPages) ? book.extractionReport.ocrPages.length : 0,
        duplicatePageOccurrences: Number(book.extractionReport.duplicatePageOccurrences || 0),
        warnings: Array.isArray(book.extractionReport.warnings) ? book.extractionReport.warnings.slice(0, 20) : []
      } : null,
      sourceType: clean(book.sourceType || 'uploaded book'), reviewStatus: 'pending_review'
    };
    const db = await openDb();
    try {
      const tx = db.transaction([BOOKS, KNOWLEDGE, VERSIONS], 'readwrite');
      const bookStore = tx.objectStore(BOOKS), knowledgeStore = tx.objectStore(KNOWLEDGE), versionStore = tx.objectStore(VERSIONS);
      for (const row of rows) knowledgeStore.add(row);
      versionStore.add(version);
      book.versionId = versionId;
      book.currentVersionId = versionId;
      book.versionCount = previousVersions.length + 1;
      book.knowledgeStatus = 'indexed';
      book.indexedPageCount = rows.length;
      book.indexedAt = version.createdAt;
      book.updatedAt = version.createdAt;
      book.clinicalReviewStatus = 'pending_review';
      bookStore.put(book);
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
    } finally { db.close(); }
    return { duplicate: false, indexedPages: rows.length, duplicateGroups: new Set(rows.map(x => x.duplicateGroup)).size, topics: [...new Set(rows.map(x => x.bookType))], versionId, versionCount: previousVersions.length + 1, analysis };
  }
  async function getVersions(bookId) {
    const db = await openDb();
    try {
      const tx = db.transaction(VERSIONS, 'readonly'), store = tx.objectStore(VERSIONS);
      return await requestResult(store.index('bookId').getAll(bookId));
    } finally { db.close(); }
  }
  async function getWorkVersions(workId) {
    const db = await openDb();
    try {
      const tx = db.transaction(VERSIONS, 'readonly'), store = tx.objectStore(VERSIONS);
      const rows = await requestResult(store.index('workId').getAll(workId));
      return rows.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    } finally { db.close(); }
  }
  async function getVersionPages(versionId) {
    const db = await openDb();
    try {
      const tx = db.transaction(KNOWLEDGE, 'readonly'), store = tx.objectStore(KNOWLEDGE);
      return await requestResult(store.index('versionId').getAll(versionId));
    } finally { db.close(); }
  }
  async function getVersionById(versionId) {
    const db = await openDb();
    try { const tx = db.transaction(VERSIONS, 'readonly'); return await requestResult(tx.objectStore(VERSIONS).get(versionId)); }
    finally { db.close(); }
  }
  const ENTITY_TYPES = new Set(['rubric', 'remedy', 'symptom', 'modality', 'condition']);
  const RELATION_TYPES = new Set(['rubric_remedy', 'symptom_rubric', 'remedy_symptom', 'modality_remedy', 'remedy_differential']);
  const RELATION_DIRECTIONS = Object.freeze({
    rubric_remedy: ['rubric', 'remedy'], symptom_rubric: ['symptom', 'rubric'],
    remedy_symptom: ['remedy', 'symptom'], modality_remedy: ['modality', 'remedy'],
    remedy_differential: ['remedy', 'remedy']
  });
  function validateStructuredPayload(payload) {
    if (!payload || payload.format !== 'rogilipi-structured-knowledge' || payload.schemaVersion !== 1) throw new Error('Structured Knowledge JSON-এর format/schemaVersion সঠিক নয়।');
    if (typeof payload.sourceVersionId !== 'string' || !payload.sourceVersionId.trim()) throw new Error('sourceVersionId আবশ্যক। Version History থেকে এটি কপি করুন।');
    if (!Array.isArray(payload.entities) || payload.entities.length < 1 || payload.entities.length > 10000) throw new Error('entities array-এ ১–১০,০০০টি record থাকতে হবে।');
    if (!Array.isArray(payload.relations) || payload.relations.length > 20000) throw new Error('relations array সর্বোচ্চ ২০,০০০টি হতে পারে।');
    for (const entity of payload.entities) {
      if (!entity || !ENTITY_TYPES.has(entity.type) || typeof entity.name !== 'string' || entity.name.trim().length < 2 || entity.name.length > 220 || entity.page === undefined || typeof entity.quote !== 'string' || entity.quote.trim().length < 8 || entity.quote.length > 1200) throw new Error('প্রতিটি entity-তে সঠিক type, name, page ও source quote থাকতে হবে।');
      if (entity.aliases !== undefined && (!Array.isArray(entity.aliases) || entity.aliases.length > 30 || entity.aliases.some(alias => typeof alias !== 'string' || alias.trim().length < 2 || alias.length > 120 || !normalizeText(entity.quote).includes(normalizeText(alias))))) throw new Error('প্রতিটি Alias একই source quote-এ স্পষ্টভাবে থাকতে হবে; সর্বোচ্চ ৩০টি Alias দিন।');
    }
    for (const relation of payload.relations) {
      if (!relation || !RELATION_TYPES.has(relation.type) || !relation.from || !relation.to || !ENTITY_TYPES.has(relation.from.type) || !ENTITY_TYPES.has(relation.to.type) || typeof relation.from.name !== 'string' || typeof relation.to.name !== 'string' || relation.page === undefined || typeof relation.quote !== 'string' || relation.quote.trim().length < 8 || relation.quote.length > 1200) throw new Error('প্রতিটি relation-এ type, from, to, page ও source quote থাকতে হবে।');
      const [fromType, toType] = RELATION_DIRECTIONS[relation.type];
      if (relation.from.type !== fromType || relation.to.type !== toType) throw new Error('Relation-এর from/to দিক সঠিক নয়।');
      if (relation.grade !== undefined && relation.grade !== null && (!Number.isInteger(relation.grade) || relation.grade < 1 || relation.grade > 9)) throw new Error('Repertory grade ১–৯-এর পূর্ণসংখ্যা হতে হবে, অথবা null দিন।');
      if (relation.grade !== undefined && relation.grade !== null && (relation.type !== 'rubric_remedy' || !String(relation.gradeScale || '').trim())) throw new Error('Grade শুধু rubric_remedy-তে এবং মূল বইয়ের Grade Scale উল্লেখ থাকলে ব্যবহার করা যাবে।');
    }
    return true;
  }
  async function importStructuredKnowledge(payload) {
    validateStructuredPayload(payload);
    const version = await getVersionById(payload.sourceVersionId);
    if (!version) throw new Error('sourceVersionId-এর বইয়ের সংস্করণ পাওয়া যায়নি। আগে বই Index করুন।');
    const pages = await getVersionPages(payload.sourceVersionId);
    const pageFor = (page, pageId) => pages.find(row => pageId ? row.id === pageId : String(row.page) === String(page));
    const quoteMatches = (page, quote) => normalizeText(page?.text || '').includes(normalizeText(quote));
    const existingEntities = await getAll(ENTITIES);
    const entityRows = [];
    const entityLookup = new Map();
    const registerEntity = row => {
      const key = `${row.entityType}::${row.normalizedName}`;
      // Preserve name-only fallback for legacy Structured JSON; prefer the exact
      // page and quote when identical names occur on several source pages.
      entityLookup.set(key, row.id);
      if (row.sourcePageId) {
        entityLookup.set(`${key}::${row.sourcePageId}`, row.id);
        entityLookup.set(`${key}::${row.sourcePageId}::${hashText(row.sourceQuote || '')}`, row.id);
      }
    };
    for (const entity of existingEntities) if (entity.sourceVersionId === payload.sourceVersionId) registerEntity(entity);
    for (const entity of payload.entities) {
      const page = pageFor(entity.page, entity.sourcePageId);
      if (!page) throw new Error(`পৃষ্ঠা ${entity.page} এই সংস্করণে পাওয়া যায়নি।`);
      if (!quoteMatches(page, entity.quote)) throw new Error(`পৃষ্ঠা ${entity.page}-এর quote মূল Index করা পাঠে মেলেনি। OCR/পৃষ্ঠা যাচাই করুন।`);
      const normalizedName = normalizeText(entity.name);
      const key = `${entity.type}::${normalizedName}`;
      const id = `${payload.sourceVersionId}::entity::${hashText(`${key}|${page.id}|${entity.quote}`)}`;
      const row = {
        id, entityType: entity.type, name: clean(entity.name).slice(0, 220), normalizedName,
        description: clean(entity.description || '').slice(0, 1000), language: clean(entity.language || 'source language').slice(0, 60),
        aliases: [...new Set((entity.aliases || []).map(alias => clean(alias).slice(0, 120)).filter(Boolean))],
        sourceBookId: version.bookId, sourceVersionId: version.id, sourcePageId: page.id, sourcePage: page.page,
        sourceBookTitle: version.title, sourceAuthor: version.author, sourceEdition: version.edition,
        sourceQuote: clean(entity.quote).slice(0, 1200), extractionMethod: clean(payload.extractionMethod || 'structured_json').slice(0, 60),
        reviewStatus: 'pending_review', createdAt: now(), reviewedAt: null
      };
      entityRows.push(row); registerEntity(row);
    }
    const relationRows = [];
    for (const relation of payload.relations) {
      const page = pageFor(relation.page, relation.sourcePageId);
      if (!page) throw new Error(`Relation-এর পৃষ্ঠা ${relation.page} এই সংস্করণে পাওয়া যায়নি।`);
      if (!quoteMatches(page, relation.quote)) throw new Error(`Relation-এর quote পৃষ্ঠা ${relation.page}-এর পাঠে মেলেনি।`);
      const fromKey = `${relation.from.type}::${normalizeText(relation.from.name)}`;
      const toKey = `${relation.to.type}::${normalizeText(relation.to.name)}`;
      const resolveEndpoint = key => entityLookup.get(`${key}::${page.id}::${hashText(relation.quote)}`)
        || entityLookup.get(`${key}::${page.id}`) || entityLookup.get(key);
      const fromEntityId = resolveEndpoint(fromKey), toEntityId = resolveEndpoint(toKey);
      if (!fromEntityId || !toEntityId) throw new Error(`Relation-এর from/to entity আগে entities array-তে যুক্ত করুন: ${relation.from.name} → ${relation.to.name}`);
      const id = `${payload.sourceVersionId}::relation::${hashText(`${relation.type}|${fromEntityId}|${toEntityId}|${page.id}|${relation.quote}|${relation.grade ?? ''}`)}`;
      relationRows.push({
        id, relationType: relation.type, fromEntityId, toEntityId,
        grade: relation.grade ?? null, gradeScale: clean(relation.gradeScale || 'source-defined / unspecified').slice(0, 100),
        sourceBookId: version.bookId, sourceVersionId: version.id, sourcePageId: page.id, sourcePage: page.page,
        sourceBookTitle: version.title, sourceAuthor: version.author, sourceEdition: version.edition,
        sourceQuote: clean(relation.quote).slice(0, 1200), extractionMethod: clean(payload.extractionMethod || 'structured_json').slice(0, 60),
        reviewStatus: 'pending_review', createdAt: now(), reviewedAt: null
      });
    }
    const [oldEntities, oldRelations] = await Promise.all([getAll(ENTITIES), getAll(RELATIONS)]);
    const entityIds = new Set(oldEntities.map(row => row.id)), relationIds = new Set(oldRelations.map(row => row.id));
    const newEntities = [];
    for (const row of entityRows) if (!entityIds.has(row.id)) { entityIds.add(row.id); newEntities.push(row); }
    const newRelations = [];
    for (const row of relationRows) if (!relationIds.has(row.id)) { relationIds.add(row.id); newRelations.push(row); }
    const db = await openDb();
    try {
      const tx = db.transaction([ENTITIES, RELATIONS], 'readwrite');
      const es = tx.objectStore(ENTITIES), rs = tx.objectStore(RELATIONS);
      newEntities.forEach(row => es.add(row)); newRelations.forEach(row => rs.add(row));
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
    } finally { db.close(); }
    return { entities: newEntities.length, relations: newRelations.length, skippedDuplicates: entityRows.length - newEntities.length + relationRows.length - newRelations.length, version };
  }
  async function getClinicalKnowledge(options = {}) {
    const [entities, relations] = await Promise.all([getAll(ENTITIES), getAll(RELATIONS)]);
    const status = options.reviewStatus || '';
    const versionId = options.sourceVersionId || '';
    return {
      entities: entities.filter(row => (!status || row.reviewStatus === status) && (!versionId || row.sourceVersionId === versionId)),
      relations: relations.filter(row => (!status || row.reviewStatus === status) && (!versionId || row.sourceVersionId === versionId))
    };
  }
  async function setEntityReviewStatus(id, status, reviewer = '', notes = '') {
    if (!['pending_review', 'accepted', 'rejected'].includes(status)) throw new Error('Entity review status সঠিক নয়।');
    const db = await openDb();
    try {
      const tx = db.transaction([ENTITIES, KNOWLEDGE, RELATIONS], 'readwrite'), store = tx.objectStore(ENTITIES), pages = tx.objectStore(KNOWLEDGE), relations = tx.objectStore(RELATIONS); let updated = null, blocked = '', invalidatedRelations = 0;
      const request = store.get(id);
      request.onsuccess = () => {
        const row = request.result; if (!row) return;
        const save = () => { row.reviewStatus = status; row.reviewer = clean(reviewer).slice(0, 120); row.reviewNotes = clean(notes).slice(0, 1000); row.reviewedAt = status === 'pending_review' ? null : now(); store.put(row); updated = row; };
        if (status !== 'accepted') {
          const wasAccepted = row.reviewStatus === 'accepted';
          save();
          if (wasAccepted) {
            const fromReq = relations.index('fromEntityId').getAll(id);
            const toReq = relations.index('toEntityId').getAll(id);
            let fromReady = false, toReady = false;
            const demote = () => {
              if (!fromReady || !toReady) return;
              const candidates = [...(fromReq.result || []), ...(toReq.result || [])];
              const ids = new Set(planEntityReviewRevocationFromData(id, candidates));
              const written = new Set();
              for (const relation of candidates) {
                if (!ids.has(relation.id) || written.has(relation.id)) continue;
                written.add(relation.id);
                relations.put(invalidateReview(relation, 'endpoint_entity_unaccepted'));
                invalidatedRelations++;
              }
            };
            fromReq.onsuccess = () => { fromReady = true; demote(); };
            toReq.onsuccess = () => { toReady = true; demote(); };
          }
          return;
        }
        const pageRequest = pages.get(row.sourcePageId);
        pageRequest.onsuccess = () => {
          const page = pageRequest.result;
          if (!page || page.versionId !== row.sourceVersionId) blocked = 'Entity-এর সঠিক বই/সংস্করণের উৎস-পৃষ্ঠা পাওয়া যায়নি।';
          else if (page.sourceCheckStatus !== 'checked') blocked = 'Entity গ্রহণের আগে মূল বইয়ের সঙ্গে এই পৃষ্ঠার Text মিলিয়ে নিন।';
          else if (!normalizeText(page.text || page.originalEnglish || '').includes(normalizeText(row.sourceQuote || '')) || !normalizeText(row.sourceQuote || '')) blocked = 'Entity-এর মূল উদ্ধৃতি এই উৎস-পৃষ্ঠার পাঠে মেলেনি।';
          else save();
        };
      };
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
      if (blocked) throw new Error(blocked); if (!updated) throw new Error('Entity পাওয়া যায়নি।'); return { ...updated, invalidatedRelations };
    } finally { db.close(); }
  }
  async function setRelationReviewStatus(id, status, reviewer = '', notes = '') {
    if (!['pending_review', 'accepted', 'rejected'].includes(status)) throw new Error('Relation review status সঠিক নয়।');
    const db = await openDb();
    try {
      const tx = db.transaction([RELATIONS, ENTITIES, KNOWLEDGE], 'readwrite'), store = tx.objectStore(RELATIONS), entities = tx.objectStore(ENTITIES), pages = tx.objectStore(KNOWLEDGE); let updated = null, blocked = '';
      const request = store.get(id);
      request.onsuccess = () => {
        const row = request.result; if (!row) return;
        const save = () => { row.reviewStatus = status; row.reviewer = clean(reviewer).slice(0, 120); row.reviewNotes = clean(notes).slice(0, 1000); row.reviewedAt = status === 'pending_review' ? null : now(); store.put(row); updated = row; };
        if (status !== 'accepted') { save(); return; }
        const pageRequest = pages.get(row.sourcePageId), fromRequest = entities.get(row.fromEntityId), toRequest = entities.get(row.toEntityId);
        let pageReady = false, fromReady = false, toReady = false;
        const finish = () => {
          if (!pageReady || !fromReady || !toReady) return;
          const page = pageRequest.result, from = fromRequest.result, to = toRequest.result;
          if (!page || page.versionId !== row.sourceVersionId || (row.sourceBookId && page.bookId !== row.sourceBookId)) blocked = 'Relation-এর সঠিক বই/সংস্করণের উৎস-পৃষ্ঠা পাওয়া যায়নি।';
          else if (page.sourceCheckStatus !== 'checked') blocked = 'Relation গ্রহণের আগে মূল বইয়ের সঙ্গে উৎস-পৃষ্ঠা মিলিয়ে নিন।';
          else if (!normalizeText(row.sourceQuote || '') || !normalizeText(page.text || page.originalEnglish || '').includes(normalizeText(row.sourceQuote || ''))) blocked = 'Relation-এর মূল উদ্ধৃতি উৎস-পৃষ্ঠায় পাওয়া যায়নি।';
          else if (!from || !to || from.sourceVersionId !== row.sourceVersionId || to.sourceVersionId !== row.sourceVersionId) blocked = 'Relation-এর Entity ও Source Version মেলেনি।';
          else if (from.reviewStatus !== 'accepted' || to.reviewStatus !== 'accepted') blocked = 'Relation গ্রহণের আগে from ও to Entity দুটিই গ্রহণ করুন।';
          else if (!RELATION_DIRECTIONS[row.relationType] || from.entityType !== RELATION_DIRECTIONS[row.relationType][0] || to.entityType !== RELATION_DIRECTIONS[row.relationType][1]) blocked = 'Relation-এর from/to Entity Type এবং Relation Direction সঠিক নয়।';
          else save();
        };
        pageRequest.onsuccess = () => { pageReady = true; finish(); };
        fromRequest.onsuccess = () => { fromReady = true; finish(); };
        toRequest.onsuccess = () => { toReady = true; finish(); };
      };
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
      if (blocked) throw new Error(blocked); if (!updated) throw new Error('Relation পাওয়া যায়নি।'); return updated;
    } finally { db.close(); }
  }

  function findCrossReferenceCandidatesFromData(entities = [], options = {}) {
    const acceptedOnly = options.includePending !== true;
    const rows = entities.filter(row => row && (!acceptedOnly || row.reviewStatus === 'accepted') && row.sourceVersionId);
    const termIndex = new Map();
    const termsFor = row => [...new Set([row.name, ...(row.aliases || [])].map(normalizeText).filter(value => value.length >= 3))];
    rows.forEach((row, index) => {
      for (const term of termsFor(row)) {
        const list = termIndex.get(`${row.entityType}::${term}`) || [];
        list.push(index);
        termIndex.set(`${row.entityType}::${term}`, list);
      }
    });
    const candidates = new Map();
    let comparisons = 0;
    const maxComparisons = 250000;
    for (const [indexedTerm, indexes] of termIndex) {
      if (indexes.length < 2) continue;
      const [entityType, ...termParts] = indexedTerm.split('::');
      const term = termParts.join('::');
      const bounded = indexes.length > 300 ? indexes.slice(0, 300) : indexes;
      for (let i = 0; i < bounded.length; i++) {
        const left = rows[bounded[i]];
        for (let j = i + 1; j < bounded.length; j++) {
          if (++comparisons > maxComparisons) break;
          const right = rows[bounded[j]];
          if (left.sourceVersionId === right.sourceVersionId) continue;
          const key = [left.id, right.id].sort().join('::');
          const exactName = normalizeText(left.name) === normalizeText(right.name);
          const candidate = candidates.get(key) || {
            entityType,
            matchType: exactName ? 'same_name' : 'shared_source_quoted_alias',
            matchedTerms: [],
            left: {
              id: left.id, name: left.name, aliases: left.aliases || [],
              sourceVersionId: left.sourceVersionId, sourceBookTitle: left.sourceBookTitle,
              sourceAuthor: left.sourceAuthor, sourceEdition: left.sourceEdition,
              sourcePage: left.sourcePage, sourceQuote: left.sourceQuote
            },
            right: {
              id: right.id, name: right.name, aliases: right.aliases || [],
              sourceVersionId: right.sourceVersionId, sourceBookTitle: right.sourceBookTitle,
              sourceAuthor: right.sourceAuthor, sourceEdition: right.sourceEdition,
              sourcePage: right.sourcePage, sourceQuote: right.sourceQuote
            }
          };
          if (!candidate.matchedTerms.includes(term)) candidate.matchedTerms.push(term);
          if (exactName) candidate.matchType = 'same_name';
          candidates.set(key, candidate);
        }
        if (comparisons > maxComparisons) break;
      }
      if (comparisons > maxComparisons) break;
    }
    return [...candidates.values()].sort((a, b) =>
      (a.matchType === 'same_name' ? 0 : 1) - (b.matchType === 'same_name' ? 0 : 1) ||
      a.entityType.localeCompare(b.entityType) ||
      a.left.name.localeCompare(b.left.name)
    ).slice(0, Math.max(1, Math.min(500, Number(options.limit || 100))));
  }
  async function findCrossReferenceCandidates(options = {}) {
    const entities = await getAll(ENTITIES);
    return findCrossReferenceCandidatesFromData(entities, options);
  }

  function searchClinicalEntitiesFromData(rows = [], query = '', type = '', includePending = false) {
    const q = normalizeText(query);
    if (!q) return [];
    const queryTokens = tokenize(query);
    return rows.map(row => {
      if ((type && row.entityType !== type) || (!includePending && row.reviewStatus !== 'accepted')) return null;
      const searchable = normalizeText(`${row.normalizedName || row.name || ''} ${row.description || ''} ${(row.aliases || []).join(' ')}`);
      if (!searchable) return null;
      if (searchable.includes(q)) return { row, score: 100 };
      if (queryTokens.length < 2) return null;
      const matched = queryTokens.filter(token => searchable.includes(token)).length;
      const ratio = matched / queryTokens.length;
      return ratio >= 0.6 ? { row, score: 50 + ratio * 40 } : null;
    }).filter(Boolean)
      .sort((a, b) => b.score - a.score || String(b.row.reviewedAt || b.row.createdAt).localeCompare(String(a.row.reviewedAt || a.row.createdAt)))
      .slice(0, 100).map(item => item.row);
  }
  async function searchClinicalEntities(query, type = '', includePending = false) {
    return searchClinicalEntitiesFromData(await getAll(ENTITIES), query, type, includePending);
  }
  async function buildRepertoryCandidates(selectedRubricIds = []) {
    const selected = new Set(selectedRubricIds);
    const { entities, relations } = await getClinicalKnowledge({ reviewStatus: 'accepted' });
    const rubrics = entities.filter(row => row.entityType === 'rubric' && selected.has(row.id));
    const remedyById = new Map(entities.filter(row => row.entityType === 'remedy').map(row => [row.id, row]));
    const versionById = new Map((await getAll(VERSIONS)).map(row => [row.id, row]));
    const grouped = new Map();
    for (const relation of relations) {
      if (relation.relationType !== 'rubric_remedy' || !selected.has(relation.fromEntityId)) continue;
      const rubric = rubrics.find(item => item.id === relation.fromEntityId && item.sourceVersionId === relation.sourceVersionId);
      const remedy = remedyById.get(relation.toEntityId);
      if (!rubric || !remedy || remedy.sourceVersionId !== relation.sourceVersionId) continue;
      const key = `${relation.sourceVersionId}::${remedy.id}::${relation.gradeScale}`;
      const row = grouped.get(key) || { remedy: remedy.name, remedyEntityId: remedy.id, sourceVersionId: relation.sourceVersionId, gradeScale: relation.gradeScale, matchedRubrics: [], rubricGrades: {}, gradeConflicts: [], sources: [] };
      if (!row.matchedRubrics.some(item => item.id === rubric.id)) row.matchedRubrics.push({ id: rubric.id, name: rubric.name });
      if (Number.isInteger(relation.grade)) {
        if (row.rubricGrades[rubric.id] === undefined) row.rubricGrades[rubric.id] = relation.grade;
        else if (row.rubricGrades[rubric.id] !== relation.grade && !row.gradeConflicts.includes(rubric.name)) row.gradeConflicts.push(rubric.name);
      }
      row.sources.push({ book: relation.sourceBookTitle, author: relation.sourceAuthor, edition: relation.sourceEdition, page: relation.sourcePage, quote: relation.sourceQuote });
      grouped.set(key, row);
    }
    const rows = [...grouped.values()].map(row => {
      const version = versionById.get(row.sourceVersionId) || null;
      const selectedForVersion = rubrics.filter(item => item.sourceVersionId === row.sourceVersionId).length;
      const gradeValues = Object.values(row.rubricGrades);
      return { ...row, matchedCount: row.matchedRubrics.length, selectedCount: selectedForVersion, coverage: selectedForVersion ? row.matchedRubrics.length / selectedForVersion : 0, gradeTotal: row.gradeConflicts.length ? null : (gradeValues.length ? gradeValues.reduce((a, b) => a + b, 0) : null), version };
    });
    return rows.sort((a, b) => String(a.version?.title || '').localeCompare(String(b.version?.title || '')) || String(a.version?.edition || '').localeCompare(String(b.version?.edition || '')) || b.matchedCount - a.matchedCount);
  }


  // Map selected, clinician-confirmed source Symptom entries to explicitly
  // linked Repertory Rubrics. Never infer a rubric from free text or mix editions.
  function buildRubricSuggestionsFromSymptomsFromData(entities = [], relations = [], selectedSymptomIds = []) {
    const selected = new Set(selectedSymptomIds);
    const acceptedEntities = entities.filter(row => row && row.reviewStatus === 'accepted');
    const acceptedRelations = relations.filter(row => row && row.reviewStatus === 'accepted');
    const entityById = new Map(acceptedEntities.map(row => [row.id, row]));
    const grouped = new Map();
    for (const relation of acceptedRelations) {
      if (relation.relationType !== 'symptom_rubric') continue;
      const symptom = entityById.get(relation.fromEntityId);
      const rubric = entityById.get(relation.toEntityId);
      if (!symptom || !rubric || symptom.entityType !== 'symptom' || rubric.entityType !== 'rubric') continue;
      if (!selected.has(symptom.id) || !relation.sourceVersionId ||
          symptom.sourceVersionId !== relation.sourceVersionId ||
          rubric.sourceVersionId !== relation.sourceVersionId) continue;
      const key = `${relation.sourceVersionId}::${rubric.id}`;
      const row = grouped.get(key) || {
        rubric: rubric.name, rubricEntityId: rubric.id, sourceVersionId: relation.sourceVersionId,
        sourceBookTitle: rubric.sourceBookTitle || relation.sourceBookTitle || '',
        sourceAuthor: rubric.sourceAuthor || relation.sourceAuthor || '',
        sourceEdition: rubric.sourceEdition || relation.sourceEdition || '',
        linkedSymptoms: [], evidence: []
      };
      if (!row.linkedSymptoms.some(item => item.id === symptom.id)) {
        row.linkedSymptoms.push({ id: symptom.id, name: symptom.name });
      }
      row.evidence.push({
        book: relation.sourceBookTitle || '', author: relation.sourceAuthor || '',
        edition: relation.sourceEdition || '', page: relation.sourcePage || '',
        quote: relation.sourceQuote || '', grade: relation.grade ?? null,
        gradeScale: relation.gradeScale || ''
      });
      grouped.set(key, row);
    }
    return [...grouped.values()].map(row => ({
      ...row,
      linkedSymptomCount: row.linkedSymptoms.length,
      evidenceCount: row.evidence.length
    })).sort((a, b) =>
      b.linkedSymptomCount - a.linkedSymptomCount ||
      String(a.sourceBookTitle).localeCompare(String(b.sourceBookTitle)) ||
      String(a.rubric).localeCompare(String(b.rubric))
    );
  }
  async function buildRubricSuggestionsFromSymptoms(selectedSymptomIds = []) {
    if (!Array.isArray(selectedSymptomIds) || !selectedSymptomIds.length) return [];
    const { entities, relations } = await getClinicalKnowledge({ reviewStatus: 'accepted' });
    return buildRubricSuggestionsFromSymptomsFromData(entities, relations, selectedSymptomIds);
  }

  // Source-specific comparison using accepted, cited knowledge only.
  // Explicit links are reported; no efficacy, contradiction, or prescribing inference is made.
  function buildMateriaMedicaComparisonFromData(entities = [], relations = [], selectedSymptomIds = [], selectedModalityIds = []) {
    const acceptedEntities = entities.filter(row => row && row.reviewStatus === 'accepted');
    const acceptedRelations = relations.filter(row => row && row.reviewStatus === 'accepted');
    const entityById = new Map(acceptedEntities.map(row => [row.id, row]));
    const symptomIds = new Set(selectedSymptomIds);
    const modalityIds = new Set(selectedModalityIds);
    const selectedSymptoms = acceptedEntities.filter(row => row.entityType === 'symptom' && symptomIds.has(row.id));
    const selectedModalities = acceptedEntities.filter(row => row.entityType === 'modality' && modalityIds.has(row.id));
    const selectedByVersion = new Map();
    for (const item of [...selectedSymptoms, ...selectedModalities]) {
      const list = selectedByVersion.get(item.sourceVersionId) || [];
      list.push(item);
      selectedByVersion.set(item.sourceVersionId, list);
    }
    const grouped = new Map();
    const ensureCandidate = (remedy, relation) => {
      if (!remedy || remedy.entityType !== 'remedy' || !relation.sourceVersionId ||
          remedy.sourceVersionId !== relation.sourceVersionId) return null;
      const key = `${relation.sourceVersionId}::${remedy.id}`;
      if (!grouped.has(key)) grouped.set(key, {
        remedy: remedy.name, remedyEntityId: remedy.id, sourceVersionId: relation.sourceVersionId,
        sourceBookTitle: remedy.sourceBookTitle || '', sourceAuthor: remedy.sourceAuthor || '',
        sourceEdition: remedy.sourceEdition || '', matchedSymptoms: [], matchedModalities: [],
        evidence: [], differential: []
      });
      return grouped.get(key);
    };
    const evidenceRecord = (relation, from, to) => ({
      relationType: relation.relationType, from: from?.name || '', to: to?.name || '',
      grade: relation.grade ?? null, gradeScale: relation.gradeScale || '',
      book: relation.sourceBookTitle || '', author: relation.sourceAuthor || '',
      edition: relation.sourceEdition || '', page: relation.sourcePage || '',
      quote: relation.sourceQuote || ''
    });
    for (const relation of acceptedRelations) {
      const from = entityById.get(relation.fromEntityId), to = entityById.get(relation.toEntityId);
      if (!from || !to || from.sourceVersionId !== relation.sourceVersionId || to.sourceVersionId !== relation.sourceVersionId) continue;
      if (relation.relationType === 'remedy_symptom' && from.entityType === 'remedy' &&
          to.entityType === 'symptom' && symptomIds.has(to.id)) {
        const row = ensureCandidate(from, relation);
        if (row && !row.matchedSymptoms.some(item => item.id === to.id)) {
          row.matchedSymptoms.push({ id: to.id, name: to.name });
          row.evidence.push(evidenceRecord(relation, from, to));
        }
      }
      if (relation.relationType === 'modality_remedy' && from.entityType === 'modality' &&
          to.entityType === 'remedy' && modalityIds.has(from.id)) {
        const row = ensureCandidate(to, relation);
        if (row && !row.matchedModalities.some(item => item.id === from.id)) {
          row.matchedModalities.push({ id: from.id, name: from.name });
          row.evidence.push(evidenceRecord(relation, from, to));
        }
      }
    }
    for (const relation of acceptedRelations) {
      if (relation.relationType !== 'remedy_differential') continue;
      const from = entityById.get(relation.fromEntityId), to = entityById.get(relation.toEntityId);
      if (!from || !to || from.entityType !== 'remedy' || to.entityType !== 'remedy' ||
          from.sourceVersionId !== relation.sourceVersionId || to.sourceVersionId !== relation.sourceVersionId) continue;
      const row = grouped.get(`${relation.sourceVersionId}::${from.id}`);
      if (row) row.differential.push({
        remedy: to.name, book: relation.sourceBookTitle || '', edition: relation.sourceEdition || '',
        page: relation.sourcePage || '', quote: relation.sourceQuote || ''
      });
    }
    return [...grouped.values()].map(row => {
      const selected = selectedByVersion.get(row.sourceVersionId) || [];
      const matchedIds = new Set([...row.matchedSymptoms.map(x => x.id), ...row.matchedModalities.map(x => x.id)]);
      return {
        ...row, matchedCount: matchedIds.size, selectedCount: selected.length,
        notLinkedInThisSource: selected.filter(item => !matchedIds.has(item.id))
          .map(item => ({ id: item.id, name: item.name, entityType: item.entityType })),
        evidenceCount: row.evidence.length
      };
    }).sort((a, b) => b.matchedCount - a.matchedCount ||
      String(a.sourceBookTitle).localeCompare(String(b.sourceBookTitle)) ||
      String(a.remedy).localeCompare(String(b.remedy)));
  }
  async function buildMateriaMedicaComparison(selectedSymptomIds = [], selectedModalityIds = []) {
    const { entities, relations } = await getClinicalKnowledge({ reviewStatus: 'accepted' });
    return buildMateriaMedicaComparisonFromData(entities, relations, selectedSymptomIds, selectedModalityIds);
  }

  async function search(query, limit = 35) {
    const { original, expanded } = expandQueryTerms(query);
    if (!original.length && !expanded.length) return [];
    const rows = await getAll(KNOWLEDGE);
    const matches = [];
    for (const row of rows) {
      const normalized = row.normalized || normalizeText(row.text);
      const tokenSet = new Set(row.tokens || tokenize(row.text));
      let score = 0;
      for (const term of original) {
        if (normalized.includes(term)) score += normalized.includes(original.join(' ')) ? 5 : 3;
        if (tokenSet.has(term)) score += 4;
      }
      for (const term of expanded) {
        if (normalized.includes(term)) score += 1;
        if (tokenSet.has(term)) score += 1;
        if ((row.concepts || []).includes(term)) score += 2;
      }
      if (score) {
        const sourceText = row.originalEnglish || row.translatedBangla || row.text || '';
        const lower = normalizeText(sourceText);
        const firstTerm = [...original, ...expanded].find(term => lower.includes(term));
        const position = firstTerm ? lower.indexOf(firstTerm) : 0;
        const start = Math.max(0, position - 130);
        matches.push({
          id: row.id, bookId: row.bookId, workId: row.workId, versionId: row.versionId,
          title: row.title, author: row.author, edition: row.edition, page: row.page,
          snippet: sourceText.slice(start, start + 950), score, bookType: row.bookType,
          concepts: row.concepts || [], sourceCheckStatus: row.sourceCheckStatus || 'pending',
          clinicalReviewStatus: row.clinicalReviewStatus || 'pending_review',
          reviewStatus: row.reviewStatus || 'pending_review', sourceType: row.sourceType || 'uploaded text',
          sourcePageLabel: row.sourcePageLabel || row.page,
          extractionMethod: row.extractionMethod || row.sourceType || 'not recorded',
          extractionQuality: row.extractionQuality || 'not recorded',
          extractionWarnings: row.extractionWarnings || [],
          duplicateGroup: row.duplicateGroup,
          duplicateWithinImport: row.duplicateWithinImport === true,
          duplicateOccurrence: row.duplicateOccurrence || null,
          duplicateOccurrenceCount: row.duplicateOccurrenceCount || null,
          duplicateInOtherSource: row.duplicateInOtherSource === true,
          duplicateSourceMatches: row.duplicateSourceMatches || [],
          nearDuplicateReview: row.nearDuplicateReview === true,
          nearDuplicateMatches: row.nearDuplicateMatches || []
        });
      }
    }
    return matches.sort((a, b) => b.score - a.score).slice(0, Math.max(1, Math.min(100, limit)));
  }
  async function stats() {
    const [books, rows, versions, entities, relations] = await Promise.all([getAll(BOOKS), getAll(KNOWLEDGE), getAll(VERSIONS), getAll(ENTITIES), getAll(RELATIONS)]);
    return {
      books: books.length, versions: versions.length,
      indexedBooks: books.filter(book => book.knowledgeStatus === 'indexed').length,
      pendingFiles: books.filter(book => book.unprocessed || book.knowledgeStatus === 'pending_extraction').length,
      indexedPages: rows.length,
      duplicatePageGroups: new Set(rows.filter(row => row.duplicateWithinImport || row.duplicateInOtherSource).map(row => row.duplicateGroup)).size,
      duplicateDetectedBooks: books.filter(book => book.knowledgeStatus === 'duplicate_detected').length,
      pendingReview: rows.filter(row => (row.clinicalReviewStatus || 'pending_review') !== 'clinically_reviewed').length,
      sourceCheckedPages: rows.filter(row => row.sourceCheckStatus === 'checked').length,
      clinicallyReviewedPages: rows.filter(row => row.clinicalReviewStatus === 'clinically_reviewed').length,
      pendingEntities: entities.filter(row => row.reviewStatus === 'pending_review').length,
      acceptedEntities: entities.filter(row => row.reviewStatus === 'accepted').length,
      pendingRelations: relations.filter(row => row.reviewStatus === 'pending_review').length,
      acceptedRelations: relations.filter(row => row.reviewStatus === 'accepted').length,
      topics: [...new Set(rows.map(row => row.bookType))]
    };
  }
  // Plan revocation without rewriting a source passage. A source page downgrade
  // invalidates its accepted entities AND any accepted links referencing them;
  // a same-page accepted relation is also invalid even when both endpoints are elsewhere.
  function planSourceReviewRevocationFromData(pageId, entities = [], relations = []) {
    const entityIds = new Set(entities.filter(row => row.sourcePageId === pageId && row.reviewStatus === 'accepted').map(row => row.id));
    const relationIds = new Set(relations.filter(row => row.reviewStatus === 'accepted' &&
      (row.sourcePageId === pageId || entityIds.has(row.fromEntityId) || entityIds.has(row.toEntityId))).map(row => row.id));
    return { entityIds: [...entityIds], relationIds: [...relationIds] };
  }
  function planEntityReviewRevocationFromData(id, relations = []) {
    return [...new Set(relations.filter(row => row.reviewStatus === 'accepted' &&
      (row.fromEntityId === id || row.toEntityId === id)).map(row => row.id))];
  }
  function invalidateReview(row, cause) {
    const next = { ...row, previousReviewStatus: row.reviewStatus,
      reviewStatus: 'pending_review', reviewInvalidatedAt: now(),
      reviewInvalidationReason: cause, reviewedAt: null };
    return next;
  }

  async function setSourceCheckStatus(pageId, status = 'checked') {
    if (!['pending', 'checked', 'needs_check'].includes(status)) throw new Error('Source-check status সঠিক নয়।');
    const db = await openDb();
    try {
      // One transaction prevents partially unchecking a page while stale
      // accepted relations remain visible to Repertory/Materia Medica.
      const tx = db.transaction([KNOWLEDGE, ENTITIES, RELATIONS], 'readwrite');
      const pageStore = tx.objectStore(KNOWLEDGE), entityStore = tx.objectStore(ENTITIES), relationStore = tx.objectStore(RELATIONS);
      let updated = null, invalidatedEntities = 0, invalidatedRelations = 0;
      const request = pageStore.get(pageId);
      request.onsuccess = () => {
        const row = request.result;
        if (!row) return;
        row.sourceCheckStatus = status;
        row.sourceCheckedAt = status === 'checked' ? now() : null;
        if (status !== 'checked') row.sourceCheckRevokedAt = now();
        pageStore.put(row); updated = row;
        if (status === 'checked') return; // Rechecking NEVER silently reaccepts prior clinical entries.
        const entitiesReq = entityStore.index('sourcePageId').getAll(pageId);
        const relationsReq = relationStore.getAll();
        let haveEntities = false, haveRelations = false;
        const finish = () => {
          if (!haveEntities || !haveRelations) return;
          const entities = entitiesReq.result || [], relations = relationsReq.result || [];
          const plan = planSourceReviewRevocationFromData(pageId, entities, relations);
          const affectedEntities = new Set(plan.entityIds), affectedRelations = new Set(plan.relationIds);
          // The source-page query returns only entities from that page; all accepted
          // relations are scanned, so links cited on OTHER pages are also demoted.
          entities.filter(item => affectedEntities.has(item.id)).forEach(item => {
            entityStore.put(invalidateReview(item, 'source_page_unchecked')); invalidatedEntities++;
          });
          relations.filter(item => affectedRelations.has(item.id)).forEach(item => {
            relationStore.put(invalidateReview(item, 'source_page_unchecked_or_endpoint_invalid')); invalidatedRelations++;
          });
        };
        entitiesReq.onsuccess = () => { haveEntities = true; finish(); };
        relationsReq.onsuccess = () => { haveRelations = true; finish(); };
      };
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
      if (!updated) throw new Error('উৎস-পৃষ্ঠা পাওয়া যায়নি।');
      return { ...updated, invalidatedEntities, invalidatedRelations };
    } finally { db.close(); }
  }
  async function setClinicalReviewStatus(pageId, status, reviewer = '', notes = '') {
    if (!['pending_review', 'clinically_reviewed', 'needs_review'].includes(status)) throw new Error('Clinical review status সঠিক নয়।');
    const db = await openDb();
    try {
      const tx = db.transaction(KNOWLEDGE, 'readwrite'), store = tx.objectStore(KNOWLEDGE);
      let updated = null;
      const request = store.get(pageId);
      request.onsuccess = () => {
        const row = request.result;
        if (!row) return;
        row.clinicalReviewStatus = status; row.clinicalReviewedAt = status === 'pending_review' ? null : now();
        row.clinicalReviewer = clean(reviewer).slice(0, 120); row.clinicalReviewNotes = clean(notes).slice(0, 2000);
        store.put(row); updated = row;
      };
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
      if (!updated) throw new Error('উৎস-পৃষ্ঠা পাওয়া যায়নি。');
      return updated;
    } finally { db.close(); }
  }
  // Backward-compatible API: this marks source text checked, never clinically approved.
  async function setReviewStatus(bookId, page, status) {
    const target = status === 'verified' ? 'checked' : status === 'needs_review' ? 'needs_check' : 'pending';
    const rows = await getAll(KNOWLEDGE), matches = rows.filter(row => row.bookId === bookId && String(row.page) === String(page));
    for (const row of matches) await setSourceCheckStatus(row.id, target);
    return matches.length;
  }
  async function removeBook(bookId) {
    const db = await openDb();
    try {
      const tx = db.transaction([BOOKS, KNOWLEDGE, VERSIONS, ENTITIES, RELATIONS], 'readwrite');
      const knowledgeStore = tx.objectStore(KNOWLEDGE), allReq = knowledgeStore.index('bookId').getAll(bookId);
      allReq.onsuccess = () => { for (const row of allReq.result || []) knowledgeStore.delete(row.id); };
      const versionStore = tx.objectStore(VERSIONS), versionReq = versionStore.index('bookId').getAll(bookId);
      versionReq.onsuccess = () => { for (const row of versionReq.result || []) versionStore.delete(row.id); };
      const entityStore = tx.objectStore(ENTITIES), entityReq = entityStore.index('sourceBookId').getAll(bookId);
      entityReq.onsuccess = () => { for (const row of entityReq.result || []) entityStore.delete(row.id); };
      const relationStore = tx.objectStore(RELATIONS), relationReq = relationStore.index('sourceBookId').getAll(bookId);
      relationReq.onsuccess = () => { for (const row of relationReq.result || []) relationStore.delete(row.id); };
      tx.objectStore(BOOKS).delete(bookId);
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
    } finally { db.close(); }
  }
  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      if (!root.FileReader) return reject(new Error('এই ব্রাউজারে Backup File Reader পাওয়া যায়নি।'));
      const reader = new root.FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }
  async function exportBackup(options = {}) {
    const includeOriginalFiles = options.includeOriginalFiles !== false;
    const [books, knowledge, versions, entities, relations] = await Promise.all([getAll(BOOKS), getAll(KNOWLEDGE), getAll(VERSIONS), getAll(ENTITIES), getAll(RELATIONS)]);
    const serialBooks = [];
    for (const book of books) {
      const copy = { ...book };
      if (copy.originalFile && typeof copy.originalFile.arrayBuffer === 'function') {
        copy.originalFileMeta = { name: copy.originalFile.name || copy.sourceFileName || copy.title, type: copy.originalFile.type || copy.sourceMime || 'application/octet-stream', lastModified: copy.originalFile.lastModified || 0 };
        copy.originalFileDataUrl = includeOriginalFiles ? await blobToDataUrl(copy.originalFile) : null;
        delete copy.originalFile;
      }
      serialBooks.push(copy);
    }
    return { format: 'rogilipi-knowledge-backup', schemaVersion: 4, exportedAt: now(), includesOriginalFiles: includeOriginalFiles, books: serialBooks, knowledge, versions, entities, relations };
  }
  function dataUrlToFile(dataUrl, meta = {}) {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null;
    const comma = dataUrl.indexOf(',');
    const header = dataUrl.slice(0, comma), base64 = dataUrl.slice(comma + 1);
    const mime = (header.match(/^data:([^;]+)/) || [])[1] || meta.type || 'application/octet-stream';
    const binary = root.atob(base64), bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return root.File ? new root.File([bytes], meta.name || 'source-book', { type: mime, lastModified: Number(meta.lastModified || Date.now()) }) : new root.Blob([bytes], { type: mime });
  }
  // V10.15: read-only backup preflight. It validates only NEW rows being
  // merged, preserving existing library records and their historical status.
  // A failed preflight must never mutate IndexedDB or patient information.
  function preflightKnowledgeBackupFromData(payload, existing = {}, options = {}) {
    const issues = [];
    const maxIssues = Math.max(10, Math.min(500, Number(options.maxIssues || 100)));
    let errorCount = 0, warningCount = 0;
    const issue = (level, code, type, id) => {
      if (level === 'error') errorCount++; else warningCount++;
      if (issues.length < maxIssues) issues.push({ level, code, type, id: String(id || '').slice(0, 180) });
    };
    const collections = [
      ['books', 'book'], ['versions', 'version'], ['knowledge', 'page'],
      ['entities', 'entity'], ['relations', 'relation']
    ];
    if (!payload || payload.format !== 'rogilipi-knowledge-backup' || ![1,2,3,4].includes(Number(payload.schemaVersion)) ||
        !Array.isArray(payload.books) || !Array.isArray(payload.versions) || !Array.isArray(payload.knowledge) ||
        (payload.entities !== undefined && !Array.isArray(payload.entities)) ||
        (payload.relations !== undefined && !Array.isArray(payload.relations))) {
      return { format: 'rogilipi-backup-preflight', safeToMerge: false, readOnly: true,
        counts: { errors: 1, warnings: 0 }, issues: [{ level: 'error', code: 'invalid_backup_format', type: 'backup', id: '' }],
        additions: { books: 0, versions: 0, pages: 0, entities: 0, relations: 0 }, skippedExisting: 0 };
    }
    const inbound = {}, current = {}, additions = {};
    for (const [key, type] of collections) {
      const input = Array.isArray(payload[key]) ? payload[key] : [];
      const existingRows = Array.isArray(existing[key]) ? existing[key] : [];
      const existingById = new Map(existingRows.filter(x => x && typeof x.id === 'string').map(x => [x.id, x]));
      const ids = new Set();
      for (const row of input) {
        if (!row || typeof row.id !== 'string' || !row.id.trim()) { issue('error','row_id_missing',type,''); continue; }
        if (ids.has(row.id)) issue('error','duplicate_id_in_backup',type,row.id);
        ids.add(row.id);
        if (existingById.has(row.id)) {
          const old = existingById.get(row.id);
          const signature = x => type === 'book' ? `${x.title}|${x.author}|${x.workId || ''}` :
            type === 'version' ? `${x.bookId}|${x.title}|${x.edition}` :
            type === 'page' ? `${x.versionId}|${x.bookId}|${x.page}|${hashText(x.text || x.originalEnglish || '')}` :
            type === 'entity' ? `${x.sourceVersionId}|${x.sourcePageId}|${x.entityType}|${x.name}|${hashText(x.sourceQuote || '')}` :
              `${x.sourceVersionId}|${x.sourcePageId}|${x.fromEntityId}|${x.toEntityId}|${x.relationType}|${hashText(x.sourceQuote || '')}`;
          if (signature(old) !== signature(row)) issue('warning','existing_id_content_differs_skipped',type,row.id);
        }
      }
      inbound[key] = input.filter(row => row && typeof row.id === 'string' && row.id.trim() && !existingById.has(row.id));
      current[key] = new Map(existingRows.filter(row => row && typeof row.id === 'string').map(row => [row.id,row]));
      for (const row of inbound[key]) current[key].set(row.id,row);
      additions[key] = inbound[key].length;
    }
    const versionById = current.versions, bookById = current.books;
    const pageById = current.knowledge, entityById = current.entities;
    const textContainsQuote = (page, quote) => !!page && !!normalizeText(quote) &&
      normalizeText(page.text || page.originalEnglish || '').includes(normalizeText(quote));
    for (const version of inbound.versions) {
      if (!bookById.has(version.bookId)) issue('error','version_book_missing','version',version.id);
    }
    for (const page of inbound.knowledge) {
      const version = versionById.get(page.versionId);
      if (!version) issue('error','page_version_missing','page',page.id);
      else if (version.bookId !== page.bookId) issue('error','page_book_mismatch','page',page.id);
      if (page.sourceCheckStatus === 'checked' && !String(page.text || page.originalEnglish || '').trim())
        issue('error','checked_page_empty','page',page.id);
    }
    for (const entity of inbound.entities) {
      const version = versionById.get(entity.sourceVersionId), page = pageById.get(entity.sourcePageId);
      if (!version) issue('error','entity_version_missing','entity',entity.id);
      if (!page) issue('error','entity_page_missing','entity',entity.id);
      if (version && page && (page.versionId !== version.id || page.bookId !== version.bookId))
        issue('error','entity_source_mismatch','entity',entity.id);
      if (page && !textContainsQuote(page, entity.sourceQuote)) issue('error','entity_quote_mismatch','entity',entity.id);
      if (entity.reviewStatus === 'accepted' && page && page.sourceCheckStatus !== 'checked')
        issue('error','accepted_entity_unchecked_page','entity',entity.id);
    }
    for (const relation of inbound.relations) {
      const version = versionById.get(relation.sourceVersionId), page = pageById.get(relation.sourcePageId);
      const from = entityById.get(relation.fromEntityId), to = entityById.get(relation.toEntityId);
      if (!version) issue('error','relation_version_missing','relation',relation.id);
      if (!page) issue('error','relation_page_missing','relation',relation.id);
      if (version && page && (page.versionId !== version.id || page.bookId !== version.bookId))
        issue('error','relation_source_mismatch','relation',relation.id);
      if (page && !textContainsQuote(page, relation.sourceQuote)) issue('error','relation_quote_mismatch','relation',relation.id);
      if (!from || !to) issue('error','relation_endpoint_missing','relation',relation.id);
      else {
        if (from.sourceVersionId !== relation.sourceVersionId || to.sourceVersionId !== relation.sourceVersionId)
          issue('error','relation_endpoint_version_mismatch','relation',relation.id);
        const direction = RELATION_DIRECTIONS[relation.relationType];
        if (!direction || from.entityType !== direction[0] || to.entityType !== direction[1])
          issue('error','relation_direction_invalid','relation',relation.id);
        if (relation.reviewStatus === 'accepted' && (from.reviewStatus !== 'accepted' || to.reviewStatus !== 'accepted'))
          issue('error','accepted_relation_endpoint_pending','relation',relation.id);
      }
      if (relation.reviewStatus === 'accepted' && page && page.sourceCheckStatus !== 'checked')
        issue('error','accepted_relation_unchecked_page','relation',relation.id);
    }
    return {
      format: 'rogilipi-backup-preflight', schemaVersion: 1, readOnly: true,
      safeToMerge: errorCount === 0,
      counts: { errors: errorCount, warnings: warningCount, shownIssues: issues.length,
        omittedIssues: Math.max(0, errorCount + warningCount - issues.length) },
      additions: { books: additions.books, versions: additions.versions, pages: additions.knowledge,
        entities: additions.entities, relations: additions.relations },
      skippedExisting: collections.reduce((sum,[key]) => sum + (Array.isArray(payload[key]) ? payload[key].length : 0) - additions[key],0),
      issues,
      note: 'Preflight verifies structural source links, not clinical accuracy. Existing records are never overwritten.'
    };
  }
  async function preflightKnowledgeBackup(payload, options = {}) {
    const [books, versions, knowledge, entities, relations] = await Promise.all([
      getAll(BOOKS), getAll(VERSIONS), getAll(KNOWLEDGE), getAll(ENTITIES), getAll(RELATIONS)
    ]);
    return preflightKnowledgeBackupFromData(payload, { books, versions, knowledge, entities, relations }, options);
  }

  async function importBackup(payload) {
    if (!payload || payload.format !== 'rogilipi-knowledge-backup' || !Array.isArray(payload.books) || !Array.isArray(payload.knowledge) || !Array.isArray(payload.versions)) throw new Error('Knowledge Backup ফাইলের ফরম্যাট সঠিক নয়।');
    const payloadEntities = Array.isArray(payload.entities) ? payload.entities : [], payloadRelations = Array.isArray(payload.relations) ? payload.relations : [];
    const [existingBooks, existingRows, existingVersions, existingEntities, existingRelations] = await Promise.all([getAll(BOOKS), getAll(KNOWLEDGE), getAll(VERSIONS), getAll(ENTITIES), getAll(RELATIONS)]);
    const preflight = preflightKnowledgeBackupFromData(payload, {books:existingBooks,knowledge:existingRows,versions:existingVersions,entities:existingEntities,relations:existingRelations});
    if (!preflight.safeToMerge) throw new Error(`Knowledge Backup যাচাইয়ে ${preflight.counts.errors}টি সমস্যা পাওয়া গেছে। আগে Preview Backup দিয়ে রিপোর্ট দেখুন; কোনো ডেটা পরিবর্তন হয়নি।`);
    const bookIds = new Set(existingBooks.map(x => x.id)), rowIds = new Set(existingRows.map(x => x.id)), versionIds = new Set(existingVersions.map(x => x.id));
    const entityIds = new Set(existingEntities.map(x => x.id)), relationIds = new Set(existingRelations.map(x => x.id));
    const books = payload.books.filter(x => x?.id && !bookIds.has(x.id)).map(x => {
      const copy = { ...x };
      if (copy.originalFileDataUrl) copy.originalFile = dataUrlToFile(copy.originalFileDataUrl, copy.originalFileMeta || {});
      delete copy.originalFileDataUrl; delete copy.originalFileMeta;
      return copy;
    });
    const rows = payload.knowledge.filter(x => x?.id && !rowIds.has(x.id));
    const versions = payload.versions.filter(x => x?.id && !versionIds.has(x.id));
    const entities = payloadEntities.filter(x => x?.id && !entityIds.has(x.id));
    const relations = payloadRelations.filter(x => x?.id && !relationIds.has(x.id));
    const db = await openDb();
    try {
      const tx = db.transaction([BOOKS, KNOWLEDGE, VERSIONS, ENTITIES, RELATIONS], 'readwrite');
      const bs = tx.objectStore(BOOKS), ks = tx.objectStore(KNOWLEDGE), vs = tx.objectStore(VERSIONS), es = tx.objectStore(ENTITIES), rs = tx.objectStore(RELATIONS);
      books.forEach(x => bs.add(x)); rows.forEach(x => ks.add(x)); versions.forEach(x => vs.add(x)); entities.forEach(x => es.add(x)); relations.forEach(x => rs.add(x));
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); });
    } finally { db.close(); }
    return { books: books.length, pages: rows.length, versions: versions.length, entities: entities.length, relations: relations.length, skippedExisting: payload.books.length - books.length }; 
  }

  // V10.18.2: Book list / version history consistency repair. Recovery is
  // opt-in and adds a missing metadata row ONLY when its version and indexed
  // pages are present. It does not alter indexed pages, reviews or case data.
  function planBookListRecoveryFromData(data = {}) {
    const books = Array.isArray(data.books) ? data.books : [];
    const versions = Array.isArray(data.versions) ? data.versions : [];
    const pages = Array.isArray(data.pages) ? data.pages : [];
    const savedIds = new Set(books.map(row => String(row?.id || '')));
    const byBook = new Map();
    for (const version of versions) {
      if (!version?.id || !version.bookId || savedIds.has(String(version.bookId))) continue;
      if (!byBook.has(version.bookId)) byBook.set(version.bookId, []);
      byBook.get(version.bookId).push(version);
    }
    const recoverable = [], skipped = [];
    for (const [bookId, history] of byBook.entries()) {
      const ordered = history.sort((a,b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      // Never reconstruct a book from history alone: require the actual indexed
      // original-page records and their version link.
      const latest = ordered.find(version => pages.some(page => page.bookId === bookId && page.versionId === version.id));
      if (!latest) {
        skipped.push({ bookId, reason:'indexed_pages_missing', title: clean(ordered[0]?.title || '') });
        continue;
      }
      const indexedPageCount = pages.filter(page => page.bookId === bookId && page.versionId === latest.id).length;
      recoverable.push({
        id: bookId, title: clean(latest.title || 'শিরোনাম নেই'),
        author: clean(latest.author || 'লেখক উল্লেখ নেই'), edition: clean(latest.edition || 'সংস্করণ উল্লেখ নেই'),
        bookType: clean(latest.bookType || 'other'), workId: clean(latest.workId || workIdentity(latest)),
        createdAt: clean(ordered[ordered.length-1]?.createdAt || latest.createdAt || now()),
        updatedAt: now(), currentVersionId: latest.id, versionId: latest.id, versionCount: ordered.length,
        indexedPageCount, indexedAt: clean(latest.createdAt || now()), knowledgeStatus:'indexed',
        clinicalReviewStatus:'pending_review', sourceFileName: clean(latest.sourceFileName || ''),
        sourceFileSha256: clean(latest.sourceFileSha256 || ''),
        // Original upload bytes cannot be recreated from the version record.
        recoveredBookListRecord: true, recoveryNote:'Rebuilt missing book catalog metadata from saved source version and indexed pages; original file not recreated.'
      });
    }
    return { recoverable, skipped };
  }
  async function recoverMissingBookListRecords() {
    const [books, versions, pages] = await Promise.all([getAll(BOOKS), getAll(VERSIONS), getAll(KNOWLEDGE)]);
    const plan = planBookListRecoveryFromData({books,versions,pages});
    if (!plan.recoverable.length) return {restored:0,skipped:plan.skipped.length};
    const db = await openDb();
    try {
      const tx = db.transaction(BOOKS, 'readwrite');
      for (const book of plan.recoverable) tx.objectStore(BOOKS).add(book);
      await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error || Error('Book catalog recovery failed'));tx.onabort=()=>reject(tx.error || Error('Book catalog recovery aborted'));});
      return { restored:plan.recoverable.length, skipped:plan.skipped.length };
    } finally { db.close(); }
  }

  // V10.14: read-only provenance/integrity audit. Never approves, edits, merges
  // or deletes clinical content. Report intentionally omits book excerpts and
  // patient information, so it can be exported for technical troubleshooting.
  function auditKnowledgeIntegrityFromData(data = {}, options = {}) {
    const books = Array.isArray(data.books) ? data.books : [];
    const versions = Array.isArray(data.versions) ? data.versions : [];
    const pages = Array.isArray(data.pages) ? data.pages : [];
    const entities = Array.isArray(data.entities) ? data.entities : [];
    const relations = Array.isArray(data.relations) ? data.relations : [];
    const bookIds = new Set(books.map(x => x.id));
    const versionById = new Map(versions.map(x => [x.id,x]));
    const pageById = new Map(pages.map(x => [x.id,x]));
    const entityById = new Map(entities.map(x => [x.id,x]));
    const countsByCode = {};
    const issues = [];
    const maxIssues = Math.max(10, Math.min(1000, Number(options.maxIssues || 250)));
    let errorCount=0, warningCount=0;
    const issue = (level, code, kind, row, sourcePage = null) => {
      if (level==='error') errorCount++; else warningCount++;
      countsByCode[code] = (countsByCode[code] || 0) + 1;
      if (issues.length < maxIssues) issues.push({level,code,kind,
        id:String(row?.id || '').slice(0,180),
        sourceVersionId:String(row?.sourceVersionId || row?.versionId || row?.id || '').slice(0,180),
        sourcePage:String(sourcePage?.page ?? row?.sourcePage ?? row?.page ?? '').slice(0,80),
        sourceBookTitle:String(row?.sourceBookTitle || row?.title || '').slice(0,180)});
    };
    const hasQuote = (page, quote) => !!page && !!normalizeText(quote) &&
      normalizeText(page.text || page.originalEnglish || '').includes(normalizeText(quote));
    for (const version of versions) {
      if (!bookIds.has(version.bookId)) issue('error','version_book_missing','version',version);
    }
    for (const page of pages) {
      const version=versionById.get(page.versionId);
      if (!version) issue('error','page_version_missing','page',page);
      else if (version.bookId !== page.bookId) issue('error','page_book_mismatch','page',page);
      if (page.sourceCheckStatus === 'checked' && !String(page.text || page.originalEnglish || '').trim())
        issue('error','checked_page_empty','page',page);
    }
    for (const entity of entities) {
      const version=versionById.get(entity.sourceVersionId), page=pageById.get(entity.sourcePageId);
      const accepted=entity.reviewStatus==='accepted';
      if (!version) issue('error','entity_version_missing','entity',entity,page);
      if (!page) issue('error','entity_source_page_missing','entity',entity);
      else {
        if (page.versionId !== entity.sourceVersionId || (version && page.bookId !== version.bookId))
          issue('error','entity_source_edition_mismatch','entity',entity,page);
        if (!hasQuote(page,entity.sourceQuote)) issue(accepted?'error':'warning','entity_quote_mismatch','entity',entity,page);
        if (accepted && page.sourceCheckStatus !== 'checked') issue('error','accepted_entity_unchecked_page','entity',entity,page);
      }
    }
    for (const relation of relations) {
      const accepted=relation.reviewStatus==='accepted';
      const version=versionById.get(relation.sourceVersionId), page=pageById.get(relation.sourcePageId);
      const from=entityById.get(relation.fromEntityId),to=entityById.get(relation.toEntityId);
      if (!version) issue('error','relation_version_missing','relation',relation,page);
      if (!page) issue('error','relation_source_page_missing','relation',relation);
      else {
        if (page.versionId !== relation.sourceVersionId || (version && page.bookId !== version.bookId))
          issue('error','relation_source_edition_mismatch','relation',relation,page);
        if (!hasQuote(page,relation.sourceQuote)) issue(accepted?'error':'warning','relation_quote_mismatch','relation',relation,page);
        if (accepted && page.sourceCheckStatus !== 'checked') issue('error','accepted_relation_unchecked_page','relation',relation,page);
      }
      if (!from || !to) issue('error','relation_endpoint_missing','relation',relation,page);
      else {
        if (from.sourceVersionId !== relation.sourceVersionId || to.sourceVersionId !== relation.sourceVersionId)
          issue('error','relation_endpoint_edition_mismatch','relation',relation,page);
        const direction=RELATION_DIRECTIONS[relation.relationType];
        if (!direction || from.entityType!==direction[0] || to.entityType!==direction[1])
          issue('error','relation_direction_invalid','relation',relation,page);
        if (accepted && (from.reviewStatus!=='accepted' || to.reviewStatus!=='accepted'))
          issue('error','accepted_relation_endpoint_not_accepted','relation',relation,page);
      }
    }
    return {
      format:'rogilipi-knowledge-integrity-audit', schemaVersion:1,
      readOnly:true, integrityOk:errorCount===0,
      counts:{books:books.length,versions:versions.length,pages:pages.length,
        entities:entities.length,relations:relations.length,errors:errorCount,
        warnings:warningCount,displayedIssues:issues.length,
        omittedIssues:Math.max(0,errorCount+warningCount-issues.length)},
      countsByCode, issues,
      note:'Technical provenance audit only. It does not verify medical validity or replace comparison against the printed book.'
    };
  }
  async function auditKnowledgeIntegrity(options = {}) {
    const [books,versions,pages,entities,relations]=await Promise.all([
      getAll(BOOKS),getAll(VERSIONS),getAll(KNOWLEDGE),getAll(ENTITIES),getAll(RELATIONS)
    ]);
    return {...auditKnowledgeIntegrityFromData({books,versions,pages,entities,relations},options),generatedAt:now()};
  }

  root.RogilipiKnowledgeEngine = Object.freeze({
    DB_NAME, DB_VERSION, normalizeText, tokenize, expandQueryTerms, hashText, workIdentity, classify, extractConcepts,
    pageRecord, extractSourceHeadingsFromText, buildChapterMapFromData, getChapterMap,
    extractReviewCandidatesFromData, getOfflineReviewCandidates, buildStructuredReviewPayloadFromCandidates,
    shingleSet, jaccardShingles, findNearDuplicatePagesFromData,
    openDb, getAll, saveBook, planBookListRecoveryFromData, recoverMissingBookListRecords, analyzeBookImport, analyzeBookImportFromData, indexBook, getVersions, getWorkVersions, getVersionPages, getVersionById,
    validateStructuredPayload, importStructuredKnowledge, getClinicalKnowledge, setEntityReviewStatus, setRelationReviewStatus, searchClinicalEntities, findCrossReferenceCandidates, findCrossReferenceCandidatesFromData, searchClinicalEntitiesFromData, buildRepertoryCandidates,
    search, stats, setSourceCheckStatus, setClinicalReviewStatus, setReviewStatus, removeBook,
    buildMateriaMedicaComparison, buildMateriaMedicaComparisonFromData,
    buildRubricSuggestionsFromSymptoms, buildRubricSuggestionsFromSymptomsFromData,
    auditKnowledgeIntegrity, auditKnowledgeIntegrityFromData,
    planSourceReviewRevocationFromData, planEntityReviewRevocationFromData,
    exportBackup, importBackup, preflightKnowledgeBackup, preflightKnowledgeBackupFromData
  });
})(window);
