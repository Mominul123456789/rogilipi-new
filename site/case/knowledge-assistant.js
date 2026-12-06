/* Local, source-grounded Knowledge Center search for the Case Taking page. */
(() => {
  'use strict';
  const panel = document.getElementById('rogilipiKnowledgeSearch');
  if (!panel || !window.RogilipiKnowledgeEngine) return;
  const input = panel.querySelector('[data-knowledge-query]');
  const button = panel.querySelector('[data-knowledge-search]');
  const results = panel.querySelector('[data-knowledge-results]');
  const status = panel.querySelector('[data-knowledge-auto-status]');
  const summary = panel.querySelector('[data-knowledge-summary]');
  const details = panel.querySelector('details');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function search() {
    const query = input.value.trim();
    if (!query) { results.textContent = 'একটি লক্ষণ, Remedy বা বিষয় লিখুন।'; return; }
    button.disabled = true; button.textContent = 'খোঁজা হচ্ছে…';
    try {
      const rows = await window.RogilipiKnowledgeEngine.search(query, 12);
      results.innerHTML = rows.length ? rows.map(row => `<article class="rlk-result"><strong>${esc(row.title)}</strong><small>${esc(row.author)} · ${esc(row.edition)} · পৃষ্ঠা ${esc(row.page)} · ${esc(row.bookType)}</small><p>${esc(row.snippet)}</p><small>${row.sourceCheckStatus === 'checked' ? 'মূল পৃষ্ঠার সঙ্গে মিলিয়ে দেখা হয়েছে' : 'মূল পৃষ্ঠার সঙ্গে মিলিয়ে দেখা বাকি'} · Clinical Review: ${esc(row.clinicalReviewStatus || 'pending_review')} · এটি মূল বইয়ের উদ্ধৃতি, স্বয়ংক্রিয় চিকিৎসাগত সিদ্ধান্ত নয়</small></article>`).join('') : '<p>Index করা বইয়ে কোনো মিল পাওয়া যায়নি।</p>';
    } catch (error) { results.textContent = `অনুসন্ধান করা যায়নি: ${String(error.message || error)}`; }
    finally { button.disabled = false; button.textContent = 'বইয়ে খুঁজুন'; }
  }
  window.addEventListener('rogilipi:confirmed-symptom-facts', async event => {
    const facts = Array.isArray(event.detail?.facts) ? event.detail.facts : [];
    const query = facts.map(row => `${row.label || ''} ${row.value || ''}`).join(' ').trim().slice(0, 350);
    if (!query) return;
    input.value = query;
    try {
      const rows = await window.RogilipiKnowledgeEngine.search(query, 6);
      if (rows.length) {
        status.textContent = `নিশ্চিত লক্ষণের সঙ্গে বইয়ের ${rows.length}টি প্রাসঙ্গিক পৃষ্ঠা পাওয়া গেছে। দেখতে নিচের অংশ খুলুন।`;
        summary.textContent = `📚 বইয়ের জ্ঞানভান্ডার থেকে খুঁজুন · ${rows.length}টি প্রাসঙ্গিক পৃষ্ঠা`;
        results.innerHTML = rows.map(row => `<article class="rlk-result"><strong>${esc(row.title)}</strong><small>${esc(row.author)} · ${esc(row.edition)} · পৃষ্ঠা ${esc(row.page)} · ${esc(row.bookType)}</small><p>${esc(row.snippet)}</p><small>${row.sourceCheckStatus === 'checked' ? 'মূল পৃষ্ঠার সঙ্গে মিলিয়ে দেখা হয়েছে' : 'মূল পৃষ্ঠার সঙ্গে মিলিয়ে দেখা বাকি'} · Clinical Review: ${esc(row.clinicalReviewStatus || 'pending_review')}</small></article>`).join('');
        details.dataset.hasSuggestedMatches = 'true';
      } else {
        status.textContent = 'নিশ্চিত লক্ষণের সঙ্গে Index করা বইয়ে এখনো কোনো সরাসরি মিল পাওয়া যায়নি।';
        summary.textContent = '📚 বইয়ের জ্ঞানভান্ডার থেকে খুঁজুন';
        details.dataset.hasSuggestedMatches = 'false';
      }
    } catch (error) { status.textContent = `বই অনুসন্ধান করা যায়নি: ${String(error.message || error)}`; }
  });
  button.addEventListener('click', search);
  input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); search(); } });
})();
