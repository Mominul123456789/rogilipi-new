/* Rogilipi V10.12 — conservative offline paragraph / Markdown-table relationship candidates.
 * This does not interpret arbitrary clinical prose; only predefined, affirmative and
 * explicit grammatical assertions or source-labeled table rows are supported.
 * Results are review candidates, not clinically accepted relations or prescriptions.
 */
(function(root){
'use strict';
const LABELS=Object.freeze({rubric:'rubric','রুব্রিক':'rubric',remedy:'remedy','ওষুধ':'remedy','ঔষধ':'remedy',symptom:'symptom','লক্ষণ':'symptom',modality:'modality','মোডালিটি':'modality',differential:'differential','পার্থক্য':'differential',grade:'grade','গ্রেড':'grade',scale:'scale','স্কেল':'scale'});
const RELATIONS=Object.freeze({
 'rubric|remedy':'rubric_remedy','symptom|rubric':'symptom_rubric',
 'remedy|symptom':'remedy_symptom','modality|remedy':'modality_remedy',
 'remedy|differential':'remedy_differential'
});
const normalize=s=>String(s||'').normalize('NFC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
function normalizedLabel(s){return LABELS[normalize(s)]||null;}
function endpoint(name){const v=String(name||'').trim();return v.length>=2&&v.length<=160&&!/[|<>\r\n]/.test(v)&&!/(?:\b(?:or|and|either|unknown|unspecified|n\/a)\b)/i.test(v)?v:null;}
function parseCells(line){
 const value=String(line||'').trim();
 if(!value.includes('|')||value.length>900)return null;
 let text=value;if(text.startsWith('|'))text=text.slice(1);if(text.endsWith('|'))text=text.slice(0,-1);
 const parts=text.split('|').map(x=>x.trim());
 return parts.length>=2&&parts.length<=4&&parts.every(x=>x.length&&x.length<=180)?parts:null;
}
function parseHeader(line){
 const cells=parseCells(line);if(!cells)return null;
 const labels=cells.map(normalizedLabel);
 if(labels.some(x=>!x)||new Set(labels).size!==labels.length)return null;
 const endpoints=labels.filter(x=>!['grade','scale'].includes(x));
 if(endpoints.length!==2)return null;
 const pair=Object.keys(RELATIONS).find(k=>k.split('|').every(x=>endpoints.includes(x)));
 if(!pair)return null;
 if(labels.includes('grade')&&!labels.includes('scale'))return null;
 if(labels.includes('scale')&&!labels.includes('grade'))return null;
 if(labels.includes('grade')&&RELATIONS[pair]!=='rubric_remedy')return null;
 return { labels, type:RELATIONS[pair] };
}
function parseTableRow(headerLine,rowLine){
 const header=parseHeader(headerLine),cells=parseCells(rowLine);
 if(!header||!cells||cells.length!==header.labels.length||/^\s*\|?[\s:|-]+\|/.test(String(rowLine))&&cells.every(c=>/^:?-{3,}:?$/.test(c)))return null;
 if(cells.every(c=>/^:?-{3,}:?$/.test(c)))return null;
 const data={};header.labels.forEach((k,i)=>data[k]=cells[i]);
 const [fromType,toType]=Object.keys(RELATIONS).find(k=>RELATIONS[k]===header.type).split('|');
 const left=endpoint(data[fromType]),right=endpoint(data[toType]);
 if(!left||!right|| (fromType==='remedy'&&toType==='differential'&&normalize(left)===normalize(right)))return null;
 let grade=null,gradeScale='source-defined / unspecified';
 if(data.grade!==undefined){if(!/^[1-9]$/.test(data.grade)||!data.scale||data.scale.length>100)return null;grade=Number(data.grade);gradeScale=data.scale;}
 return {type:header.type,from:{type:fromType,name:left},to:{type:toType==='differential'?'remedy':toType,name:right},grade,gradeScale,quote:String(rowLine||'').trim(),headerLine:String(headerLine||'').trim(),format:'source_table_row'};
}
const RULES=[
 {type:'rubric_remedy',from:'rubric',to:'remedy',pattern:/^(?:The\s+)?rubric\s+(.+?)\s+lists\s+(?:the\s+)?remedy\s+(.+?)\.$/i},
 {type:'symptom_rubric',from:'symptom',to:'rubric',pattern:/^(?:The\s+)?symptom\s+(.+?)\s+is\s+listed\s+under\s+(?:the\s+)?rubric\s+(.+?)\.$/i},
 {type:'remedy_symptom',from:'remedy',to:'symptom',pattern:/^(?:The\s+)?remedy\s+(.+?)\s+is\s+associated\s+with\s+(?:the\s+)?symptom\s+(.+?)\.$/i},
 {type:'modality_remedy',from:'modality',to:'remedy',pattern:/^(?:The\s+)?modality\s+(.+?)\s+is\s+recorded\s+for\s+(?:the\s+)?remedy\s+(.+?)\.$/i},
 {type:'remedy_differential',from:'remedy',to:'remedy',pattern:/^(?:The\s+)?remedy\s+(.+?)\s+is\s+compared\s+with\s+(?:the\s+)?remedy\s+(.+?)\.$/i}
];
function parseProse(line){
 const quote=String(line||'').trim();
 if(quote.length<25||quote.length>900||quote.includes('|'))return null;
 // Negative, uncertain or quoted hypothetical claims are never converted into links.
 if(/\b(?:not|never|no|may|might|could|possibly|perhaps|hypothetical|unknown|uncertain|allegedly|denies|without)\b|[?!]|\b(?:if|unless)\b/i.test(quote))return null;
 for(const rule of RULES){
  const match=quote.match(rule.pattern);if(!match)continue;
  const left=endpoint(match[1]),right=endpoint(match[2]);
  if(!left||!right|| (rule.type==='remedy_differential'&&normalize(left)===normalize(right)))return null;
  return {type:rule.type,from:{type:rule.from,name:left},to:{type:rule.to,name:right},grade:null,gradeScale:'source-defined / unspecified',quote,headerLine:'',format:'explicit_prose_sentence'};
 }
 return null;
}
function extractFromPages(pages=[],options={}){
 const pageLimit=Math.max(1,Math.min(10000,Number(options.pageLimit||2000)));
 const resultLimit=Math.max(1,Math.min(1000,Number(options.limit||250)));
 const candidates=[],seen=new Set();let inspectedLines=0,skippedAmbiguous=0,truncatedResults=false,truncatedInput=pages.length>pageLimit;
 outer: for(const page of pages.slice(0,pageLimit)){
  if(!page||!page.id||!page.versionId||page.page===undefined)continue;
  const text=String(page.originalEnglish||page.text||'');
  const allLines=text.split(/\r?\n/);if(allLines.length>2000)truncatedInput=true;
  const lines=allLines.slice(0,2000);
  let header=null,headerIndex=-1;
  for(let i=0;i<lines.length;i++){
   const line=lines[i].trim();if(!line){header=null;continue;}
   inspectedLines++;
   const nextHeader=parseHeader(line);
   if(nextHeader){header=line;headerIndex=i;continue;}
   if(header && (i-headerIndex>50 || !line.includes('|')))header=null;
   let result=null;
   if(header && line.includes('|'))result=parseTableRow(header,line);
   if(!result)result=parseProse(line);
   if(!result){if(line.includes('|')||/^\s*(?:the\s+)?(?:rubric|remedy|symptom|modality)\b/i.test(line))skippedAmbiguous++;continue;}
   if(!text.includes(result.quote) || (result.headerLine&&!text.includes(result.headerLine)))continue;
   const key=[page.versionId,page.id,result.type,normalize(result.from.name),normalize(result.to.name),result.quote].join('::');
   if(seen.has(key))continue;seen.add(key);
   candidates.push({...result,page:String(page.page),sourcePageId:String(page.id),sourceVersionId:String(page.versionId),sourcePageLabel:String(page.sourcePageLabel||page.page),sourceBookTitle:String(page.title||''),sourceEdition:String(page.edition||''),sourceLine:i+1,headerSourceLine:result.headerLine?headerIndex+1:null,extractionMethod:'offline_prose_table_explicit_v1012'});
   if(candidates.length>=resultLimit){truncatedResults=true;break outer;}
  }
 }
 return {candidates,scannedPages:Math.min(pages.length,pageLimit),totalPages:pages.length,inspectedLines,skippedAmbiguous,truncatedInput,truncatedResults};
}
function buildPayload(versionId,candidates=[],sourcePages=[]){
 if(!versionId||!Array.isArray(candidates)||!candidates.length||candidates.length>1000||!Array.isArray(sourcePages)||!sourcePages.length)throw new Error('একই সংস্করণের ১–১০০০টি উৎস-যাচাইকৃত Candidate নির্বাচন করুন।');
 const pages=new Map(sourcePages.filter(p=>p&&p.versionId===versionId).map(p=>[String(p.id),p]));
 const entities=[],relations=[],seenEntity=new Set(),seenRelation=new Set();
 for(const row of candidates){
  const page=pages.get(String(row.sourcePageId||''));
  if(!page||row.sourceVersionId!==versionId||String(page.page)!==String(row.page))throw new Error('বইয়ের সঠিক সংস্করণ/পৃষ্ঠা ছাড়া Relation Import করা যাবে না।');
  const lines=String(page.originalEnglish||page.text||'').split(/\r?\n/);
  const line=lines[Number(row.sourceLine)-1]?.trim();
  if(!line||line!==row.quote)throw new Error('মূল উৎস-পৃষ্ঠার উদ্ধৃতির সঙ্গে Candidate মেলেনি।');
  let parsed=null;
  if(row.format==='source_table_row'){
   const hline=lines[Number(row.headerSourceLine)-1]?.trim();
   if(!hline||hline!==row.headerLine||Number(row.headerSourceLine)>=Number(row.sourceLine)||Number(row.sourceLine)-Number(row.headerSourceLine)>50||lines.slice(Number(row.headerSourceLine),Number(row.sourceLine)-1).some(x=>!String(x).trim().includes('|')))throw new Error('Table header মূল উৎস-পৃষ্ঠায় পাওয়া যায়নি।');
   parsed=parseTableRow(hline,line);
  }else if(row.format==='explicit_prose_sentence') parsed=parseProse(line);
  if(!parsed||parsed.type!==row.type||parsed.from.type!==row.from?.type||parsed.to.type!==row.to?.type||parsed.from.name!==row.from?.name||parsed.to.name!==row.to?.name||parsed.grade!==row.grade||parsed.gradeScale!==row.gradeScale)throw new Error('Candidate-এর Relation বা Grade মূল উৎসের সঙ্গে মেলেনি।');
  const sourcePageId=String(page.id),quote=parsed.quote,pageNo=String(page.page);
  for(const endpoint of [parsed.from,parsed.to]){
   const key=[endpoint.type,normalize(endpoint.name),sourcePageId,quote].join('::');
   if(seenEntity.has(key))continue;seenEntity.add(key);
   entities.push({type:endpoint.type,name:endpoint.name,description:'',language:'source language',page:pageNo,sourcePageId,quote});
  }
  const key=[sourcePageId,quote,parsed.type,normalize(parsed.from.name),normalize(parsed.to.name)].join('::');
  if(seenRelation.has(key))continue;seenRelation.add(key);
  relations.push({type:parsed.type,from:parsed.from,to:parsed.to,grade:parsed.grade,gradeScale:parsed.gradeScale,page:pageNo,sourcePageId,quote});
 }
 if(!relations.length)throw new Error('উৎস-যাচাইকৃত Relation পাওয়া যায়নি।');
 return {format:'rogilipi-structured-knowledge',schemaVersion:1,sourceVersionId:versionId,extractionMethod:'offline_prose_table_explicit_v1012',entities,relations};
}
root.RogilipiProseTableExtractor=Object.freeze({parseHeader,parseTableRow,parseProse,extractFromPages,buildPayload});
})(window);
