/* Rogilipi V10.7 — local Case-to-Repertory bridge.
   Uses only clinician/patient-entered clinical facts in this browser; never emits identifiers or sends facts to a server. */
(() => {
  'use strict';
  const panel = document.getElementById('rogilipiCaseRepertory');
  const engine = window.RogilipiKnowledgeEngine;
  if (!panel || !engine) return;
  const q = selector => panel.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const state = {
    facts: new Map(), selectedSymptoms: new Set(), selectedModalities: new Set(),
    selectedRubrics: new Set(), selectedRemedies: new Set(), autoAnalysis: null, symptomRows: [], modalityRows: [], rubricRows: [], repertoryRows: []
  };
  const setStatus = text => { q('[data-case-bridge-status]').textContent = text; };
  const factKey = fact => `${String(fact.field || fact.label || 'fact')}::${String(fact.value || '')}`;
  function normalizeFact(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const value = String(raw.value ?? '').trim();
    const field = String(raw.field ?? 'clinical-fact').slice(0,120);
    if (!value || value.length > 500 || /^(name|age|gender|phone|patientId|address|email|contact|heightFeet|heightInches|weight)$/i.test(field)) return null;
    return { field, label: String(raw.label || field).slice(0,180), value, evidence: String(raw.evidence || '').slice(0,220) };
  }
  function addFacts(rows, replace = false) {
    if (replace) {
      state.facts.clear();
      state.selectedSymptoms.clear(); state.selectedModalities.clear(); state.selectedRubrics.clear(); state.selectedRemedies.clear();
      state.symptomRows = []; state.modalityRows = []; state.rubricRows = [];
      q('[data-case-symptom-results]').innerHTML = '';
      q('[data-case-modality-results]').innerHTML = '';
      q('[data-case-rubric-suggestions]').innerHTML = '';
      q('[data-case-manual-rubric-results]').innerHTML = '';
      q('[data-case-repertory-results]').innerHTML = '';
      q('[data-case-materia-results]').innerHTML = '';
      q('[data-case-auto-results]').innerHTML = '';state.autoAnalysis=null;
    }
    for (const raw of Array.isArray(rows) ? rows : []) {
      const fact = normalizeFact(raw);
      if (fact) state.facts.set(factKey(fact), fact);
    }
    state.autoAnalysis=null;q('[data-case-auto-results]').innerHTML='';
    renderFacts();
    setStatus(state.facts.size ? `${state.facts.size}টি কেস-তথ্য স্থানীয়ভাবে যুক্ত` : 'কেসের উত্তর অপেক্ষায়');
  }
  function renderFacts() {
    const rows = [...state.facts.values()];
    q('[data-case-facts]').innerHTML = rows.length ? rows.map((fact, index) =>
      `<article class="rlk-result"><strong>${esc(fact.label)}</strong><p>${esc(fact.value)}</p>${fact.evidence?`<small>উত্তরের প্রসঙ্গ: ${esc(fact.evidence)}</small>`:''}<button type="button" data-case-use-fact="${index}" style="margin-top:6px;border:0;border-radius:8px;padding:7px 10px;background:#e7f3ec;color:#0b5c4b;font-weight:700">এই তথ্য দিয়ে Symptom খুঁজুন</button></article>`
    ).join('') : '<small>কেস টেকিং শুরু করলে রোগীর উত্তর এখানে আসবে। রোগীর নাম, মোবাইল বা Patient ID এখানে দেখানো হয় না।</small>';
  }
  function checkedIds(selector, dataName) {
    return [...panel.querySelectorAll(`${selector}:checked`)].map(input => input.dataset[dataName]);
  }
  async function searchTyped(type, inputSelector, resultSelector, kind) {
    const query = q(inputSelector).value.trim();
    if (!query) throw new Error('একটি লক্ষণ বা Modality লিখুন।');
    const bilingual = window.RogilipiBilingualReview;
    const lookup = bilingual ? await bilingual.searchAccepted(engine, query, type, 50) : null;
    const rows = lookup ? lookup.results : await engine.searchClinicalEntities(query, type, false);
    if (kind === 'symptom') state.symptomRows = rows;
    if (kind === 'modality') state.modalityRows = rows;
    const idAttr = kind === 'symptom' ? 'data-case-symptom-id' : 'data-case-modality-id';
    const selected = kind === 'symptom' ? state.selectedSymptoms : state.selectedModalities;
    q(resultSelector).innerHTML = rows.length ? (lookup?.hints?.length ? '<small>বাংলা–ইংরেজি শব্দগুলো শুধু অনুসন্ধান সহায়ক। মূল বইয়ের উদ্ধৃতি ও Review Status যাচাই করে নির্বাচন করুন।</small>' : '') + rows.map(row =>
      `<article class="rlk-result"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" ${idAttr}="${esc(row.id)}" ${selected.has(row.id)?'checked':''} style="width:auto;margin-top:4px"><span><strong>${esc(row.name)}</strong><small>${esc(row.sourceBookTitle)} · ${esc(row.sourceAuthor)} · ${esc(row.sourceEdition)} · পৃষ্ঠা ${esc(row.sourcePage)}</small></span></label><p>${esc(row.sourceQuote || row.description || '')}</p></article>`
    ).join('') : '<p class="rlk-result">এই শব্দে Accepted তথ্য পাওয়া যায়নি। ইংরেজি/বাংলা সমার্থক শব্দ বা বইয়ের মূল শব্দ দিয়ে আবার খুঁজুন।</p>';
    return rows;
  }
  async function findRubrics() {
    const symptomIds = [...state.selectedSymptoms];
    if (!symptomIds.length) throw new Error('আগে অন্তত একটি Accepted Symptom নির্বাচন করুন।');
    const rows = await engine.buildRubricSuggestionsFromSymptoms(symptomIds);
    state.rubricRows = rows;
    q('[data-case-rubric-suggestions]').innerHTML = rows.length ? `<p class="rlk-result">নিচের Rubric-গুলো নির্বাচিত Symptom-এর সঙ্গে একই বই/সংস্করণে স্পষ্টভাবে যুক্ত। প্রতিটি পৃষ্ঠা যাচাই করে Rubric নির্বাচন করুন।</p>` + rows.map(row =>
      `<article class="rlk-result"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" data-case-rubric-id="${esc(row.rubricEntityId)}" ${state.selectedRubrics.has(row.rubricEntityId)?'checked':''} style="width:auto;margin-top:4px"><span><strong>${esc(row.rubric)}</strong><small>${esc(row.sourceBookTitle)} · ${esc(row.sourceAuthor)} · ${esc(row.sourceEdition)} · ${row.linkedSymptomCount}টি যুক্ত Symptom</small></span></label><small>যুক্ত Symptom: ${row.linkedSymptoms.map(x=>esc(x.name)).join(' · ')}</small><div class="quote">${row.evidence.map(e=>`${esc(e.book)} · ${esc(e.edition)} · p.${esc(e.page)}\n${esc(e.quote)}`).join('\n\n')}</div></article>`
    ).join('') : '<p class="rlk-result">নির্বাচিত Symptom-এর সঙ্গে কোনো Accepted symptom-to-rubric relation পাওয়া যায়নি। Repertory-তে Rubric সরাসরি খুঁজে নিতে পারেন।';
    return rows;
  }
  async function searchManualRubrics() {
    const query = q('[data-case-rubric-query]').value.trim();
    if (!query) throw new Error('Rubric-এর নাম লিখুন।');
    const rows = await engine.searchClinicalEntities(query, 'rubric', false);
    q('[data-case-manual-rubric-results]').innerHTML = rows.length ? rows.map(row =>
      `<article class="rlk-result"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" data-case-rubric-id="${esc(row.id)}" ${state.selectedRubrics.has(row.id)?'checked':''} style="width:auto;margin-top:4px"><span><strong>${esc(row.name)}</strong><small>${esc(row.sourceBookTitle)} · ${esc(row.sourceAuthor)} · ${esc(row.sourceEdition)} · পৃষ্ঠা ${esc(row.sourcePage)}</small></span></label><p>${esc(row.sourceQuote || row.description || '')}</p></article>`
    ).join('') : '<p class="rlk-result">Accepted Rubric পাওয়া যায়নি। আগে Repertory বই Index, Source Check ও Clinical Review সম্পন্ন করুন।';
  }
  async function runRepertory() {
    const ids = [...state.selectedRubrics];
    if (!ids.length) throw new Error('আগে অন্তত একটি Rubric নির্বাচন করুন।');
    const rows = await engine.buildRepertoryCandidates(ids);
    state.repertoryRows = rows;
    q('[data-case-repertory-results]').innerHTML = rows.length ? `<p class="rlk-result">প্রতিটি বই/সংস্করণ ও Grade Scale আলাদা রাখা হয়েছে। Coverage হলো নির্বাচিত Rubric-এর সঙ্গে উৎসে পাওয়া সম্পর্কের পরিমাণ; এটি clinical score বা চিকিৎসার নিশ্চয়তা নয়। Prescription Studio-তে পাঠাতে চাইলে প্রার্থী Remedy নির্বাচন করুন; কোনো ওষুধ বা Dose স্বয়ংক্রিয়ভাবে তৈরি হবে না।</p>` + rows.map((row,index) =>
      `<article class="rlk-result"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" data-case-remedy-id="${index}" ${state.selectedRemedies.has(index)?'checked':''} style="width:auto;margin-top:4px"><span><strong>${esc(row.remedy)}</strong><small>${esc(row.version?.title || row.sources?.[0]?.book || 'Source')} · ${esc(row.version?.edition || row.sources?.[0]?.edition || '')} · ${row.matchedCount}/${row.selectedCount} Rubric মিলে · Source coverage ${(row.coverage*100).toFixed(0)}% · ${row.gradeTotal===null?'Grade total unavailable/conflict':`Grade total ${row.gradeTotal} (${esc(row.gradeScale)})`}</small></span></label><p>মিলেছে: ${row.matchedRubrics.map(x=>esc(x.name)).join(' · ')}</p><div class="quote">${row.sources.map(s=>`${esc(s.book)} · ${esc(s.edition)} · p.${esc(s.page)}\n${esc(s.quote)}`).join('\n\n')}</div></article>`
    ).join('') + `<button type="button" data-case-prepare-rx style="margin-top:9px;padding:10px 13px;border:0;border-radius:9px;background:#0b5c4b;color:white;font-weight:700">নির্বাচিত Remedy Prescription Studio-তে পাঠানোর জন্য প্রস্তুত করুন</button><p data-case-rx-handoff-status class="rlk-result" aria-live="polite"></p>` : '<p class="rlk-result">এই Rubric-গুলোর জন্য Accepted rubric-remedy relation পাওয়া যায়নি। Repertory-র আরও structured data যুক্ত করুন।';
  }
  async function runMateria() {
    const symptoms = [...state.selectedSymptoms];
    const modalities = [...state.selectedModalities];
    if (!symptoms.length && !modalities.length) throw new Error('অন্তত একটি Symptom বা Modality নির্বাচন করুন।');
    const rows = await engine.buildMateriaMedicaComparison(symptoms, modalities);
    q('[data-case-materia-results]').innerHTML = rows.length ? `<p class="rlk-result">নিচের ক্রম শুধু উৎসে নথিভুক্ত descriptor-link সংখ্যা অনুযায়ী; এটি চিকিৎসাগত র‍্যাঙ্কিং নয়। উৎসে যুক্ত নয় মানেই বিপরীত লক্ষণ নয়।</p>` + rows.map(row =>
      `<article class="rlk-result"><strong>${esc(row.remedy)}</strong><small>${esc(row.sourceBookTitle)} · ${esc(row.sourceAuthor)} · ${esc(row.sourceEdition)} · ${row.matchedCount}/${row.selectedCount} নির্বাচিত descriptor-এর সঙ্গে সম্পর্ক</small>${row.matchedSymptoms.length?`<p>Symptom: ${row.matchedSymptoms.map(x=>esc(x.name)).join(' · ')}</p>`:''}${row.matchedModalities.length?`<p>Modality: ${row.matchedModalities.map(x=>esc(x.name)).join(' · ')}</p>`:''}<div class="quote">${row.evidence.map(e=>`${esc(e.book)} · ${esc(e.edition)} · p.${esc(e.page)}\n${esc(e.quote)}`).join('\n\n')}</div></article>`
    ).join('') : '<p class="rlk-result">এই নির্বাচিত Symptom/Modality-এর সঙ্গে কোনো Accepted Materia Medica relation পাওয়া যায়নি।';
  }

  async function runAutoMedicine(){
    const analyzer=window.RogilipiAutoMedicine;
    if(!analyzer)throw Error('Auto Medicine Engine লোড হয়নি।');
    const analysis=await analyzer.analyzeCase([...state.facts.values()],engine);
    state.autoAnalysis=analysis;
    q('[data-case-auto-results]').innerHTML=analyzer.renderHtml(analysis,{selectable:true})+'<p data-auto-handoff-status style="font-size:12px"></p>';
  }
  function prepareAutoHandoff(index){
    const r=state.autoAnalysis?.results?.[Number(index)];if(!r)throw Error('Candidate পাওয়া যায়নি।');
    const payload={format:'rogilipi-v10.7-remedy-candidate-handoff',createdAt:Date.now(),candidates:[{
      remedy:r.remedy,sourceBookTitle:r.sourceBookTitle,sourceAuthor:r.sourceAuthor,sourceEdition:r.sourceEdition,
      matchedRubrics:r.matchedFacts.map(f=>f.label+': '+f.value).slice(0,30),
      evidence:r.evidence.slice(0,8).map(e=>({book:e.book,edition:e.edition,page:e.page,quote:e.quote}))
    }]};
    sessionStorage.setItem('rogilipi_v10_7_repertory_candidates',JSON.stringify(payload));
    const status=q('[data-auto-handoff-status]');if(status)status.textContent='চিকিৎসক-নির্বাচিত Remedy Candidate প্রস্তুত। এখন কেসটি Prescription Studio-তে Submit করুন; Potency বা Dose যোগ করা হয়নি।';
  }
  function preparePrescriptionHandoff() {
    const selected = [...state.selectedRemedies].map(index => state.repertoryRows[index]).filter(Boolean);
    if (!selected.length) throw new Error('Prescription Studio-তে পাঠানোর আগে অন্তত একটি Remedy নির্বাচন করুন।');
    const candidates = selected.slice(0, 20).map(row => ({
      remedy: String(row.remedy || '').slice(0,180),
      sourceBookTitle: String(row.version?.title || row.sources?.[0]?.book || '').slice(0,180),
      sourceAuthor: String(row.version?.author || row.sources?.[0]?.author || '').slice(0,160),
      sourceEdition: String(row.version?.edition || row.sources?.[0]?.edition || '').slice(0,120),
      matchedRubrics: (row.matchedRubrics || []).slice(0,30).map(item => String(item.name || '').slice(0,180)),
      evidence: (row.sources || []).slice(0,8).map(item => ({
        book: String(item.book || '').slice(0,180), edition: String(item.edition || '').slice(0,120),
        page: String(item.page || '').slice(0,40), quote: String(item.quote || '').slice(0,1200)
      }))
    }));
    const payload = { format: 'rogilipi-v10.7-remedy-candidate-handoff', createdAt: Date.now(), candidates };
    try {
      sessionStorage.setItem('rogilipi_v10_7_repertory_candidates', JSON.stringify(payload));
      const status = q('[data-case-rx-handoff-status]');
      if (status) status.textContent = `${candidates.length}টি Remedy candidate প্রস্তুত। এখন Case Taking-এর “সারাংশ ও জমা” থেকে রোগীলিপি Prescription Studio-তে পাঠান। Prescription Studio-তে নামগুলো Draft-এ যোগ করার আগে চিকিৎসক আলাদাভাবে নির্বাচন করবেন।`;
    } catch (error) { throw new Error('এই ব্রাউজারে Candidate handoff সংরক্ষণ করা যায়নি: ' + (error?.message || error)); }
  }

  panel.addEventListener('click', async event => {
    const autoPick=event.target.closest('[data-auto-med-select]');
    if(autoPick){try{prepareAutoHandoff(autoPick.dataset.autoMedSelect);}catch(error){q('[data-case-auto-results]').textContent=error.message;}return;}
    const factButton = event.target.closest('[data-case-use-fact]');
    if (factButton) {
      const fact = [...state.facts.values()][Number(factButton.dataset.caseUseFact)];
      if (fact) q('[data-case-symptom-query]').value = fact.value;
      q('[data-case-symptom-query]').focus();
      return;
    }
    const action = event.target.closest('[data-case-symptom-search],[data-case-modality-search],[data-case-build-rubrics],[data-case-rubric-search],[data-case-run-repertory],[data-case-run-materia],[data-case-prepare-rx],[data-case-auto-medicine]');
    if (!action) return;
    action.disabled = true;
    try {
      if (action.matches('[data-case-symptom-search]')) await searchTyped('symptom','[data-case-symptom-query]','[data-case-symptom-results]','symptom');
      if (action.matches('[data-case-modality-search]')) await searchTyped('modality','[data-case-modality-query]','[data-case-modality-results]','modality');
      if (action.matches('[data-case-build-rubrics]')) await findRubrics();
      if (action.matches('[data-case-rubric-search]')) await searchManualRubrics();
      if (action.matches('[data-case-run-repertory]')) await runRepertory();
      if (action.matches('[data-case-run-materia]')) await runMateria();
      if (action.matches('[data-case-prepare-rx]')) preparePrescriptionHandoff();
      if (action.matches('[data-case-auto-medicine]')) await runAutoMedicine();
    } catch (error) {
      const status = action.matches('[data-case-run-repertory]') ? '[data-case-repertory-results]' :
        action.matches('[data-case-run-materia]') ? '[data-case-materia-results]' :
        action.matches('[data-case-auto-medicine]') ? '[data-case-auto-results]' :
        action.matches('[data-case-prepare-rx]') ? '[data-case-rx-handoff-status]' :
        action.matches('[data-case-build-rubrics]') ? '[data-case-rubric-suggestions]' :
        action.matches('[data-case-rubric-search]') ? '[data-case-manual-rubric-results]' :
        action.matches('[data-case-modality-search]') ? '[data-case-modality-results]' : '[data-case-symptom-results]';
      q(status).textContent = error.message || String(error);
    } finally { action.disabled = false; }
  });
  panel.addEventListener('change', event => {
    const input = event.target;
    if (input.matches('[data-case-symptom-id]')) input.checked ? state.selectedSymptoms.add(input.dataset.caseSymptomId) : state.selectedSymptoms.delete(input.dataset.caseSymptomId);
    if (input.matches('[data-case-modality-id]')) input.checked ? state.selectedModalities.add(input.dataset.caseModalityId) : state.selectedModalities.delete(input.dataset.caseModalityId);
    if (input.matches('[data-case-rubric-id]')) input.checked ? state.selectedRubrics.add(input.dataset.caseRubricId) : state.selectedRubrics.delete(input.dataset.caseRubricId);
    if (input.matches('[data-case-remedy-id]')) input.checked ? state.selectedRemedies.add(Number(input.dataset.caseRemedyId)) : state.selectedRemedies.delete(Number(input.dataset.caseRemedyId));
  });
  window.addEventListener('rogilipi:case-facts', event => {
    if (event.detail?.replace) {
      state.selectedRemedies.clear(); state.repertoryRows = [];
      try { sessionStorage.removeItem('rogilipi_v10_7_repertory_candidates'); } catch {}
    }
    addFacts(event.detail?.facts, !!event.detail?.replace);
  });
  window.addEventListener('rogilipi:case-clinical-fact', event => addFacts([event.detail?.fact], false));
  window.addEventListener('rogilipi:confirmed-symptom-facts', event => addFacts(event.detail?.facts, false));
  renderFacts();
  setStatus('কেসের উত্তর অপেক্ষায়');
  window.RogilipiDirectCase?.mount(document.getElementById('rogilipiDirectCaseWorkspace'),()=>[...state.facts.values()]);
})();
