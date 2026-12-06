importScripts('./universal.js','./all-books.js','./concordance.js','./catalog-context.js');
let corpusPromise,archivePromise,auditPromise,catalogPromise;
function load(file){return fetch(file).then(r=>{if(!r.ok)throw Error(file+' unavailable');return r.json();});}
self.onmessage=async ({data})=>{try{
 corpusPromise ||= load('./corpus.json').catch(e=>{corpusPromise=null;throw e;});
 archivePromise ||= load('./all-book-pages.json').catch(e=>{archivePromise=null;throw e;});
 auditPromise ||= load('./structured-source-audit.json').catch(e=>{auditPromise=null;throw e;});
 const archive=await archivePromise;
 const corpus=RogiAllBooks.merge(await corpusPromise,archive);
 const audit=await auditPromise;
 catalogPromise ||= load('./name-catalog.json').catch(e=>{catalogPromise=null;throw e;});
 const catalogue=await catalogPromise;
 const names=RogiCatalogContext.create(catalogue,{},RogiUniversal.n);
 const local={...(data.localStructured||{}),pages:data.localPages||[]};
 const concordance=RogiConcordance.create(corpus,archive,audit,RogiUniversal.n);
 const report=concordance.attach(RogiUniversal.analyze(corpus,data.facts||[],local,undefined,names.observe));
 report.catalogContexts=names.finish().map(g=>({...g,entries:g.entries.map(e=>({...e,items:e.items.map(concordance.context)}))}));
 report.catalogCoverage=names.coverage;
 report.allBookCoverage=archive.coverage;
 self.postMessage({id:data.id,report:{universal:report}});
 }catch(e){self.postMessage({id:data.id,error:String(e.message||e)});}};
