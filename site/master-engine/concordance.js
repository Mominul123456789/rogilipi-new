/* Uniform documentary concordance for all books. No treatment score or inference
   of a remedy-symptom relation. Exact source text, page and editorial audit state. */
(function(root){'use strict';
const clean=s=>String(s??'').replace(/([A-Za-z])-\s*\n\s*([a-z])/g,'$1$2').replace(/\s+/g,' ').trim();
const cmp=(a,b)=>String(a).localeCompare(String(b));
const has=(s,t)=>t&&(' '+s+' ').includes(' '+t+' ');
function create(corpus,archive,audit,normalize){
 const books=new Map(corpus.books.map(b=>[b.book_id,b]));
 const pages=new Map(archive.pages.map(p=>[p.book_id+':'+p.pdf_page,p]));
 const auditById=new Map((audit?.rows||[]).map(r=>[r.id,r]));
 const refs=corpus.references.map(r=>({r,checked:auditById.get(r.id),text:normalize([r.label,r.excerpt].join(' '))}));
 const byToken=new Map();
 refs.forEach((r,i)=>{for(const w of new Set(r.text.split(' '))){if(!byToken.has(w))byToken.set(w,[]);byToken.get(w).push(i);}});
 function context(e){if(e.pageKind!=='PDF')return {...e,context:null};const p=pages.get(e.bookId+':'+e.page);if(!p)return {...e,context:null};const page=clean(p.text),q=clean(e.quote),i=page.indexOf(q);if(i<0||!q)return {...e,context:null};
  const j=i+q.length;return {...e,context:{before:page.slice(Math.max(0,i-240),i),after:page.slice(j,j+240),start:i,end:j,ambiguous:page.indexOf(q,j)>=0,sha256:p.sha256,extraction:p.extraction}};
 }
 function searchRefs(f){if(f.state==='unresolved')return [];const candidate=new Set();for(const t of f.terms||[]){if(!t)continue;const words=t.split(' '),shortest=words.map(w=>byToken.get(w)||[]).sort((a,b)=>a.length-b.length)[0]||[];for(const i of shortest)if(has(refs[i].text,t))candidate.add(i);}
 const groups=new Map();for(const i of candidate){const {r,checked,text}=refs[i];if((f.anchor||[]).length&&!f.anchor.some(t=>has(text,t)))continue;if((f.constraints||[]).some(ts=>!ts.some(t=>has(text,t))))continue;let b=groups.get(r.book_id);if(!b){b={bookId:r.book_id,book:books.get(r.book_id)?.title||r.book_id,count:0,items:[]};groups.set(r.book_id,b);}b.count++;if(b.items.length<5)b.items.push({id:r.id,kind:r.kind,label:r.label,excerpt:r.excerpt,page:r.pdf_page,audit:checked?.status||'not_audited',relationVerified:false});}
 return [...groups.values()].sort((a,b)=>cmp(a.book,b.book));}
 function attach(report){const sources=report.sources.map(s=>({...s,books:s.books.map(b=>({...b,items:b.items.map(context)})),references:searchRefs(report.features[s.feature])}));return {...report,sources,referenceCoverage:{books:books.size,structuredReferences:refs.length,auditedReferences:auditById.size}};}
 return {attach,context,searchRefs};
}
root.RogiConcordance={create};if(typeof module!=='undefined')module.exports=root.RogiConcordance;
})(typeof self!=='undefined'?self:globalThis);
