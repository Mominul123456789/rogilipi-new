/* Documentary lookup, not clinical matching or prescription. The source labels
 * are literal catalogue strings; no automatic medical alias equivalence. */
(function(root){'use strict';
function create(catalog,sections,normalize){
 const groupByHeading=new Map(), byFirst=new Map(), groups=new Map();
 for(const g of catalog.groups||[]){groups.set(g.key,g);for(const s of g.sources||[])if(s.kind==='materia_medica_heading')groupByHeading.set(s.id,g.key);
  const terms=new Set([g.name,...(g.forms||[])].map(normalize).filter(x=>x.length>=4));
  for(const term of terms){const w=term.split(' ')[0];if(!byFirst.has(w))byFirst.set(w,[]);byFirst.get(w).push({key:g.key,term});}
 }
 const headingMap=new Map((sections.sections||[]).map(s=>[s.id,s]));
 const matches=new Map();
 function add(i,key,item){const g=groups.get(key);if(!g)return;let list=matches.get(i);if(!list){list=new Map();matches.set(i,list);}let hit=list.get(key);if(!hit){hit={key,name:g.name,items:[],seen:new Set(),count:0,sourceKinds:{},sourceBooks:{}};list.set(key,hit);}const id=[item.bookId,item.page,item.quote,item.kind,item.status].join('|');if(hit.seen.has(id))return;hit.seen.add(id);hit.count++;const category=item.kind+'|'+item.status;hit.sourceKinds[category]=(hit.sourceKinds[category]||0)+1;hit.sourceBooks[item.bookId]=(hit.sourceBooks[item.bookId]||0)+1;if(hit.items.length<8)hit.items.push(item);}
 function observe(i,row,status){const text=normalize(row.quote),tokens=new Set(text.split(' ')),keys=new Set();for(const w of tokens)for(const {key,term} of byFirst.get(w)||[])if((' '+text+' ').includes(' '+term+' '))keys.add(key);if(row.attribution==='accepted_relation'&&row.remedy){const name=String(row.remedy),key=normalize(name);if(key){if(!groups.has(key))groups.set(key,{key,name,sources:[],forms:[name]});add(i,key,{kind:'reviewed_import_relation',bookId:row.bookId,book:row.book,author:row.author||'',page:row.page,pageKind:row.pageKind,quote:row.quote,status});}}for(const key of keys)add(i,key,{kind:'literal_name_mention',bookId:row.bookId,book:row.book,author:row.author||'',page:row.page,pageKind:row.pageKind,quote:row.quote,status,sourceTextAudit:row.sourceTextAudit});}
 function addHeadings(results){for(const r of results||[])for(const h of r.headings||[]){const key=groupByHeading.get(h.id),s=headingMap.get(h.id);if(!key||!s)continue;for(const p of h.excerpts||[])add(r.feature,key,{kind:'heading_context',bookId:s.bookId,book:'Boericke',page:p.pdfPage,pageKind:'PDF',lineStart:p.lineStart,lineEnd:p.lineEnd,quote:p.quote,status:p.status});}}
 function finish(){return [...matches].sort((a,b)=>a[0]-b[0]).map(([feature,map])=>({feature,entries:[...map.values()].map(({seen,...v})=>v).sort((a,b)=>a.name.localeCompare(b.name))}));}
 return {observe,addHeadings,finish,coverage:{catalogueGroups:groups.size,headingSections:headingMap.size}};
}
root.RogiCatalogContext={create};if(typeof module!=='undefined')module.exports=root.RogiCatalogContext;
})(typeof self!=='undefined'?self:globalThis);
