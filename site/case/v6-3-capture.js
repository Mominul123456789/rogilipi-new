/* Rogilipi V6.3: broader cross-condition, patient-confirmed symptom capture. */
(() => {
  'use strict';
  const previous = window.RogilipiSmartCapture;
  const intelligence = window.RogilipiSymptomIntelligence;
  if (!previous || !intelligence) return;
  function extract(chief, text, knownFacts = {}) {
    const initial = previous.extract(chief, text, knownFacts);
    const fields = initial.map(item => item.field);
    const extra = intelligence.extract(text, knownFacts, fields);
    const merged = [...initial];
    const seen = new Set([...Object.keys(knownFacts || {}), ...fields]);
    for (const item of extra) {
      if (seen.has(item.field)) continue;
      seen.add(item.field); merged.push(item);
    }
    return merged.slice(0, 18);
  }
  window.RogilipiSmartCapture = Object.freeze({ ...previous, extract, version: '6.3' });
})();
