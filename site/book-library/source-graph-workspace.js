/* Rogilipi V10.16 — read-only, source-cited graph explorer UI. */
(() => {
  'use strict';
  const section = document.getElementById('v1016SourceGraph');
  const graph = window.RogilipiSourceGraph;
  const engine = window.RogilipiKnowledgeEngine;
  if (!section || !graph || !engine) return;
  const el = id => document.getElementById(id);
  const esc = text => String(text ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  let last = null;
  const provenance = p => `<small>${esc(p.versionTitle)} · ${esc(p.author)} · ${esc(p.edition)} · পৃষ্ঠা ${esc(p.page)} · Source Checked</small><div class="quote">${esc(p.quote)}</div>`;
  function render(report) {
    last=report;
    const summary = el('v1016GraphSummary');
    summary.textContent = `যাচাইকৃত Entity ${report.counts.verifiedEntities} · Relation ${report.counts.verifiedRelations} · দেখানো ${report.counts.visibleMatches}টি নাম ও ${report.counts.visibleEdges}টি সম্পর্ক। অসম্পূর্ণ উৎসের Entity ${report.counts.excludedEntities} ও Relation ${report.counts.excludedRelations} এই অনুসন্ধানে বাদ দেওয়া হয়েছে।`;
    const target = el('v1016GraphResults');
    const nodes = new Map(report.nodes.map(row=>[row.id,row]));
    if (!report.matches.length) {target.innerHTML='<p class="muted">এই নামে কোনো যাচাইকৃত Entity পাওয়া যায়নি। আগে উৎস-পৃষ্ঠা পরীক্ষা ও Clinical Review সম্পন্ন করুন।</p>';return;}
    target.innerHTML = report.matches.map(match => {
      const matches = report.edges.filter(edge => edge.fromId === match.id || edge.toId === match.id);
      return `<article class="entry"><strong>${esc(match.entityType)}: ${esc(match.name)}</strong>${provenance(match.provenance)}<p class="muted">এই সংস্করণে যাচাইকৃত সম্পর্ক: ${matches.length}</p>${matches.map(edge=>{
        const otherId = edge.fromId === match.id ? edge.toId : edge.fromId;
        const other=nodes.get(otherId);
        return `<div class="entry" style="margin:8px 0;padding:9px"><b>${esc(edge.fromName)} → ${esc(edge.toName)}</b><small>Relation: ${esc(edge.relationType)}${edge.grade === null ? '' : ` · Grade ${edge.grade} (${esc(edge.gradeScale)})`}</small>${provenance(edge.provenance)}${other?`<small>সংশ্লিষ্ট Entity-এর উৎস: ${esc(other.provenance.versionTitle)} · ${esc(other.provenance.edition)} · পৃষ্ঠা ${esc(other.provenance.page)}</small>`:''}</div>`;
      }).join('') || '<p class="muted">এই বইয়ের সংস্করণে যাচাইকৃত সম্পর্ক নেই।</p>'}</article>`;
    }).join('');
  }
  async function search() {
    const query = el('v1016GraphSearch').value.trim();
    if (!query) {el('v1016GraphResults').textContent='Symptom, Rubric বা Remedy-এর নাম লিখুন।';return;}
    el('v1016GraphSearchBtn').disabled = true;
    try {render(await graph.buildSourceGraph(engine,{query,limit:15}));}
    catch (error) {el('v1016GraphResults').textContent=error.message||String(error);}
    finally {el('v1016GraphSearchBtn').disabled=false;}
  }
  el('v1016GraphSearchBtn').addEventListener('click',search);
  el('v1016GraphSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();search();}});
})();
