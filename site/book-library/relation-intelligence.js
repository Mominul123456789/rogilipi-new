/* Rogilipi V10.11 — explicit source-line Relationship Candidate Extractor.
 * Offline and deterministic: never infers a relation from prose and never
 * accepts a candidate clinically. Source verification and doctor review remain separate.
 */
(function (root) {
  'use strict';
  const LABELS = Object.freeze({
    rubric: 'rubric', 'রুব্রিক': 'rubric',
    remedy: 'remedy', 'ওষুধ': 'remedy', 'ঔষধ': 'remedy',
    symptom: 'symptom', 'লক্ষণ': 'symptom',
    modality: 'modality', 'মোডালিটি': 'modality',
    differential: 'differential', 'পার্থক্য': 'differential',
    grade: 'grade', 'গ্রেড': 'grade',
    scale: 'scale', 'স্কেল': 'scale'
  });
  const PAIRS = Object.freeze({
    'rubric|remedy': { type: 'rubric_remedy', from: 'rubric', to: 'remedy' },
    'symptom|rubric': { type: 'symptom_rubric', from: 'symptom', to: 'rubric' },
    'remedy|symptom': { type: 'remedy_symptom', from: 'remedy', to: 'symptom' },
    'modality|remedy': { type: 'modality_remedy', from: 'modality', to: 'remedy' },
    'remedy|differential': { type: 'remedy_differential', from: 'remedy', to: 'differential' }
  });
  const normalize = text => String(text || '').normalize('NFC').trim().toLocaleLowerCase().replace(/\s+/g, ' ');

  function parseLine(line) {
    const quote = String(line || '').trim();
    if (quote.length < 18 || quote.length > 900 || !quote.includes('|')) return null;
    const segments = quote.split('|');
    if (segments.length < 2 || segments.length > 4) return null;
    const fields = {};
    for (const segment of segments) {
      const match = segment.trim().match(/^([^:：]{2,28})\s*[:：]\s*(.{1,220})$/u);
      if (!match) return null;
      const key = LABELS[normalize(match[1])];
      const value = match[2].trim();
      if (!key || Object.prototype.hasOwnProperty.call(fields, key) || !value) return null;
      fields[key] = value;
    }
    const endpoints = Object.keys(fields).filter(key => !['grade', 'scale'].includes(key));
    if (endpoints.length !== 2) return null;
    const pair = Object.keys(PAIRS).find(item => {
      const [left, right] = item.split('|');
      return endpoints.includes(left) && endpoints.includes(right);
    });
    if (!pair) return null;
    const schema = PAIRS[pair];
    const left = fields[schema.from], right = fields[schema.to];
    if (!left || !right || left.length < 2 || right.length < 2 || left.length > 180 || right.length > 180) return null;
    if (fields.grade !== undefined && schema.type !== 'rubric_remedy') return null;
    if (fields.scale !== undefined && schema.type !== 'rubric_remedy') return null;
    let grade = null, gradeScale = 'source-defined / unspecified';
    if (fields.grade !== undefined) {
      if (!/^[1-9]$/.test(fields.grade) || !fields.scale || fields.scale.length > 100) return null;
      grade = Number(fields.grade);
      gradeScale = fields.scale;
    } else if (fields.scale !== undefined) {
      return null;
    }
    // Differential uses its own printed label, but structurally points to another Remedy.
    return {
      type: schema.type, from: {type: schema.from, name: left},
      to: {type: schema.to === 'differential' ? 'remedy' : schema.to, name: right},
      grade, gradeScale, quote
    };
  }

  function extractFromPages(pages = [], options = {}) {
    const pageLimit = Math.max(1, Math.min(10000, Number(options.pageLimit || 5000)));
    const resultLimit = Math.max(1, Math.min(1000, Number(options.limit || 250)));
    const candidates = [], seen = new Set();
    const scanning = pages.slice(0, pageLimit);
    let scannedLines = 0, skippedAmbiguous = 0, truncatedResults = false;
    outer: for (const page of scanning) {
      const text = String(page?.originalEnglish || page?.text || '');
      const lines = text.split(/\r?\n/).slice(0, 2000);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line.includes('|')) continue;
        scannedLines++;
        const parsed = parseLine(line);
        if (!parsed) { skippedAmbiguous++; continue; }
        // The quote is literally printed on this Indexed source page.
        if (!text.includes(line)) continue;
        if (!page?.id || !page?.versionId || page?.page === undefined) continue;
        const key = [page.versionId, page.id, parsed.type, normalize(parsed.from.name), normalize(parsed.to.name), parsed.quote].join('::');
        if (seen.has(key)) continue;
        seen.add(key);
        candidates.push({
          ...parsed,
          page: String(page.page), sourcePageId: String(page.id),
          sourceVersionId: String(page.versionId),
          sourcePageLabel: String(page.sourcePageLabel || page.page),
          sourceBookTitle: String(page.title || ''), sourceEdition: String(page.edition || ''),
          sourceLine: i + 1, extractionMethod: 'offline_explicit_relation'
        });
        if (candidates.length >= resultLimit) { truncatedResults = true; break outer; }
      }
    }
    return {
      candidates,
      scannedPages: scanning.length, totalPages: pages.length,
      scannedLines, skippedAmbiguous,
      truncatedInput: pages.length > pageLimit || pages.some(page => String(page?.originalEnglish || page?.text || '').split(/\r?\n/).length > 2000),
      truncatedResults
    };
  }

  function buildPayload(versionId, candidates = []) {
    if (!versionId || !Array.isArray(candidates) || !candidates.length || candidates.length > 1000) {
      throw new Error('একই সংস্করণের ১–১০০০টি সম্পর্ক নির্বাচন করুন।');
    }
    const entities = [], relations = [], entityKeys = new Set(), relationKeys = new Set();
    for (const row of candidates) {
      if (!row || row.sourceVersionId !== versionId || !row.sourcePageId || !row.quote || !row.from || !row.to) {
        throw new Error('ভিন্ন বই বা উৎসবিহীন সম্পর্ক নির্বাচন করা যাবে না।');
      }
      const parsed = parseLine(row.quote);
      if (!parsed || parsed.type !== row.type || parsed.from.name !== row.from.name || parsed.to.name !== row.to.name) {
        throw new Error('Relationship Candidate মূল উৎস-লাইনের সঙ্গে মেলেনি।');
      }
      const page = String(row.page), quote = parsed.quote, sourcePageId = row.sourcePageId;
      for (const endpoint of [parsed.from, parsed.to]) {
        const key = [endpoint.type, normalize(endpoint.name), sourcePageId, quote].join('::');
        if (entityKeys.has(key)) continue;
        entityKeys.add(key);
        entities.push({
          type: endpoint.type, name: endpoint.name,
          description: '', language: 'source language', page, sourcePageId, quote
        });
      }
      const key = [row.type, normalize(parsed.from.name), normalize(parsed.to.name), sourcePageId, quote].join('::');
      if (relationKeys.has(key)) continue;
      relationKeys.add(key);
      relations.push({
        type: row.type, from: parsed.from, to: parsed.to, grade: parsed.grade,
        gradeScale: parsed.gradeScale, page, sourcePageId, quote
      });
    }
    if (!relations.length) throw new Error('কোনো উৎস-সমর্থিত সম্পর্ক পাওয়া যায়নি।');
    return {
      format: 'rogilipi-structured-knowledge', schemaVersion: 1,
      sourceVersionId: versionId, extractionMethod: 'offline_explicit_relation',
      entities, relations
    };
  }
  root.RogilipiRelationExtractor = Object.freeze({parseLine, extractFromPages, buildPayload});
})(window);
