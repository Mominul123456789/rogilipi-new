"""Concordance of historical names, not validated symptom-remedy relations."""
import json,re,unicodedata,collections,pathlib
P=pathlib.Path(__file__).resolve().parents[1]
f=P/'site/master-engine/corpus.json'; c=json.loads(f.read_text())
def norm(x):return ' '.join(re.findall(r'[^\W_]+',unicodedata.normalize('NFC',x).casefold()))
pages=collections.defaultdict(list)
for p in c['passages']:pages[(p['book_id'],p['pdf_page'])].append(p)
# Require a running header that actually contains the normalized name, not merely a chapter-range guess.
prior=P/'tests/attribution-audit.json'
original=json.loads(prior.read_text())['originalCandidateMap'] if prior.exists() else c['comparisonPageMap']; confirmed={}; rejected=[]
for key,v in original.items():
 b,pg=key.split(':');pg=int(pg);p=min(pages[b,pg],key=lambda x:x['start_char']); lines=[x.strip() for x in p['body'].splitlines() if x.strip()][:4]; target=norm(v['name']); found=False
 for i in range(min(3,len(lines))):
  for j in range(i+1,min(i+3,len(lines))+1):
   candidate=norm(' '.join(lines[i:j]));candidate=re.sub(r'^\d+ | \d+$','',candidate)
   if candidate==target:found=True
 if found and pg not in c['sourceTextAudit'][b]['unmatched_pages']:confirmed[key]={**v,'headerAudit':'exact_running_header_text'}
 else:rejected.append(key)
# Preserve original candidate map in audit output, never call it symptom-level verification.
name_candidates={norm(v['name']):v['name'] for v in original.values() if len(norm(v['name']))>=7 and ' ' in norm(v['name'])}
# Include long multi-word names from exact reference heading labels, excluding dictionary entries not yet checked.
for r in c['references']:
 if r['kind']!='remedy_heading' or r['book_id'] not in ('B06','B09'):continue
 k=norm(r['label']);
 if len(k)<10 or len(k.split())<2 or len(k.split())>4 or any(ch.isdigit() for ch in k):continue
 if r.get('text_concordance') not in ('label_text_match_only','excerpt_text_match'):continue
 # name itself must occur in passage text
 if any(' '+k+' ' in ' '+norm(p['body'])+' ' for p in pages[r['book_id'],r['pdf_page']]):name_candidates.setdefault(k,r['label'])
# Exact multiword names, unambiguous literal mentions only; all available pages across books.
byfirst=collections.defaultdict(list)
for k,v in name_candidates.items():byfirst[k.split()[0]].append((k,v))
mentions=collections.defaultdict(lambda:collections.Counter()); records=[]
for p in c['passages']:
 if p['pdf_page'] in c['sourceTextAudit'][p['book_id']]['unmatched_pages']:continue
 s=norm(p['body']);words=s.split();matches=set()
 for w in set(words)&byfirst.keys():
  for k,v in byfirst[w]:
   if ' '+k+' ' in ' '+s+' ':matches.add(k)
 if matches:
  records.append({'passageId':p['id'],'bookId':p['book_id'],'pdfPage':p['pdf_page'],'names':sorted(matches)})
  for k in matches:mentions[p['book_id']][k]+=1
c['comparisonPageMap']=confirmed;c['attributionAudit']={'method':'exact running header text, documentary context only','originalPages':len(original),'confirmedHeaders':len(confirmed),'excludedPages':len(rejected),'names':name_candidates,'passageMentions':records,'bookCounts':{b['book_id']:{'passagesWithName':sum(r['bookId']==b['book_id'] for r in records),'distinctNames':len(mentions[b['book_id']]),'headerPages':sum(k.startswith(b['book_id']+':') for k in confirmed)} for b in c['books']}}
f.write_text(json.dumps(c,ensure_ascii=False,separators=(',',':')))
report={k:v for k,v in c['attributionAudit'].items() if k not in ('names','passageMentions')};report.update({'nameVocabulary':len(name_candidates),'passageMentions':len(records),'excludedPageKeys':rejected,'originalCandidateMap':original,'note':'Exact name mentions do not establish symptom attribution, clinical validity or suitability. No new clinically verified relationships.'});(P/'tests/attribution-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print({k:v for k,v in report.items() if k not in ('excludedPageKeys','originalCandidateMap')})
