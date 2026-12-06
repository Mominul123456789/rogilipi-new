/* Rogilipi V10.16 — source-provenance graph, deliberately read-only.
 * No synthetic remedy link, cross-edition merge or clinical inference.
 */
(function (root) {
  'use strict';
  const norm = value => String(value ?? '').normalize('NFC').toLocaleLowerCase()
    .replace(/[\u200b-\u200f\ufeff]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
  const directions = Object.freeze({
    rubric_remedy:['rubric','remedy'], symptom_rubric:['symptom','rubric'],
    remedy_symptom:['remedy','symptom'], modality_remedy:['modality','remedy'],
    remedy_differential:['remedy','remedy']
  });
  const safeQuote = (page, quote) => !!page && !!norm(quote) && norm(page.text || page.originalEnglish || '').includes(norm(quote));
  const source = (item, version, page) => ({
    versionId:item.sourceVersionId, versionTitle:version.title || item.sourceBookTitle || '',
    edition:version.edition || item.sourceEdition || '', author:version.author || item.sourceAuthor || '',
    page:page.sourcePageLabel || page.page || '', pageId:page.id,
    quote:String(item.sourceQuote || ''), extractionMethod:page.extractionMethod || '',
    sourceCheckStatus:page.sourceCheckStatus || 'pending'
  });
  function buildSourceGraphFromData(data = {}, options = {}) {
    const versions = new Map((data.versions || []).filter(row => row && row.id).map(row => [row.id,row]));
    const pages = new Map((data.pages || data.knowledge || []).filter(row => row && row.id).map(row => [row.id,row]));
    const entities = (data.entities || []).filter(row => row && row.reviewStatus === 'accepted');
    const relations = (data.relations || []).filter(row => row && row.reviewStatus === 'accepted');
    const acceptedNodes = new Map();
    let excludedEntities = 0, excludedRelations = 0;
    for (const row of entities) {
      const version = versions.get(row.sourceVersionId), page = pages.get(row.sourcePageId);
      if (!version || !page || page.sourceCheckStatus !== 'checked' ||
          page.versionId !== row.sourceVersionId || page.bookId !== version.bookId ||
          (row.sourceBookId && row.sourceBookId !== version.bookId) || !safeQuote(page,row.sourceQuote)) {
        excludedEntities++; continue;
      }
      acceptedNodes.set(row.id, {
        id:row.id, name:String(row.name || ''), entityType:row.entityType,
        sourceVersionId:row.sourceVersionId, provenance:source(row,version,page)
      });
    }
    const edges = [];
    for (const row of relations) {
      const version = versions.get(row.sourceVersionId), page = pages.get(row.sourcePageId);
      const from = acceptedNodes.get(row.fromEntityId), to = acceptedNodes.get(row.toEntityId);
      const direction = directions[row.relationType];
      if (!version || !page || !from || !to || page.sourceCheckStatus !== 'checked' ||
          page.versionId !== row.sourceVersionId || page.bookId !== version.bookId ||
          (row.sourceBookId && row.sourceBookId !== version.bookId) ||
          from.sourceVersionId !== row.sourceVersionId || to.sourceVersionId !== row.sourceVersionId ||
          !direction || from.entityType !== direction[0] || to.entityType !== direction[1] ||
          !safeQuote(page,row.sourceQuote)) { excludedRelations++; continue; }
      edges.push({
        id:row.id, fromId:from.id, toId:to.id, fromName:from.name, toName:to.name,
        relationType:row.relationType, sourceVersionId:row.sourceVersionId,
        grade:Number.isInteger(row.grade)?row.grade:null,
        gradeScale:String(row.gradeScale || ''), provenance:source(row,version,page)
      });
    }
    const term = norm(options.query || '');
    const focusId = String(options.focusId || '');
    const limit = Math.max(1,Math.min(100,Number(options.limit || 30)));
    const allNodes = [...acceptedNodes.values()];
    let visibleNodes = allNodes;
    if (focusId) visibleNodes = allNodes.filter(row => row.id === focusId);
    else if (term) visibleNodes = allNodes.filter(row => norm(row.name).includes(term));
    visibleNodes = visibleNodes.slice(0,limit);
    const ids = new Set(visibleNodes.map(row => row.id));
    const visibleEdges = edges.filter(edge => ids.has(edge.fromId) || ids.has(edge.toId))
      .slice(0,Math.max(limit * 10,50));
    const involved = new Set([...ids,...visibleEdges.flatMap(edge => [edge.fromId,edge.toId])]);
    return {
      format:'rogilipi-verified-source-graph', readOnly:true,
      counts:{verifiedEntities:allNodes.length, verifiedRelations:edges.length,
        excludedEntities,excludedRelations, visibleMatches:visibleNodes.length,
        visibleEdges:visibleEdges.length},
      matches:visibleNodes, nodes:allNodes.filter(row => involved.has(row.id)), edges:visibleEdges,
      note:'Shows accepted entries with independently checked source pages and exact source quotes. It does not infer new relations, efficacy or prescription suitability.'
    };
  }
  async function buildSourceGraph(engine, options = {}) {
    if (!engine || typeof engine.getAll !== 'function') throw new Error('Knowledge Engine পাওয়া যায়নি।');
    const [versions,pages,entities,relations] = await Promise.all([
      engine.getAll('bookVersions'),engine.getAll('knowledge'),
      engine.getAll('clinicalEntities'),engine.getAll('clinicalRelations')
    ]);
    return buildSourceGraphFromData({versions,pages,entities,relations},options);
  }
  root.RogilipiSourceGraph = Object.freeze({buildSourceGraphFromData,buildSourceGraph});
})(window);
