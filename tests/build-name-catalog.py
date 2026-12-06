"""Rebuild historical title catalog; no symptom/medicine inference or treatment ranking.
Usage: python tests/build-name-catalog.py /path/Boericke.json /path/34030180R.pdf
"""
import sys,json,subprocess,hashlib,re,unicodedata,collections,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
source=json.loads(pathlib.Path(sys.argv[1]).read_text()); pdf=pathlib.Path(sys.argv[2]); path=root/'site/master-engine/corpus.json'; c=json.loads(path.read_text())
assert hashlib.sha256(pdf.read_bytes()).hexdigest()==source['source']['sha256']
def norm(s):return ' '.join(unicodedata.normalize('NFC',s).casefold().split())
def key(s):return ' '.join(re.findall(r'[^\W_]+',norm(s)))
raw=subprocess.check_output(['pdftotext','-f','15','-l','702','-layout',str(pdf),'-'],text=True).split('\f'); rows=[]; rejected=[]
for i,h in enumerate(source['remedy_heading_index']):
 pg=h['pdf_page']; li=h['layout_line']; lines=raw[pg-15].splitlines(); name=h['name_as_extracted']; original=lines[li-1] if li<=len(lines) else ''
 if norm(original).rstrip('.')!=norm(name).rstrip('.'):
  rejected.append(h['id']);continue
 nxt=source['remedy_heading_index'][i+1] if i+1<len(source['remedy_heading_index']) else None
 # Last detected heading boundary, not a claim of exhaustive chapter recognition.
 end=nxt['pdf_page'] if nxt else 702
 rows.append(dict(id=h['id'],name=name,bookId='B09',pdfPage=pg,printedPage=h.get('printed_page'),line=li,headingText=original.strip(),kind='materia_medica_heading',status='exact_pdf_text_line',commonName=h.get('common_name_as_extracted'),nextDetectedHeadingPage=end,nextDetectedHeadingLine=nxt['layout_line'] if nxt else None))
assert len(rows)==658 and not rejected
# Preserve source-labeled dictionary and chapter entries without treating them as verified distinct medicines.
for r in c['references']:
 if r['kind']!='remedy_heading' or r['book_id']=='B09' or r.get('text_concordance') not in ('label_text_match_only','excerpt_text_match'):continue
 d=json.loads(r.get('details_json') or '{}'); rows.append(dict(id=r['id'],name=r['label'],bookId=r['book_id'],pdfPage=r['pdf_page'],printedPage=r.get('printed_page'),headingText=r['excerpt'] if r['category']=='dictionary' else r['label'],kind=r['category'],status='existing_text_concordance',abbreviation=d.get('abbreviation')))
# Existing independently audited running headers: source page links, not inferred symptom relations.
for k,v in c['comparisonPageMap'].items():
 b,p=k.split(':');rows.append(dict(id='header:'+k,name=v['name'],bookId=b,pdfPage=int(p),headingText=v['name'],kind='running_header',status='existing_running_header_audit'))
# Exact same spelling is grouped; no automatic medical synonym merger. Keep every source.
groups={}
for r in rows:
 k=key(r['name']);
 if not k:continue
 g=groups.setdefault(k,{'key':k,'name':r['name'],'forms':[],'sources':[]})
 if r['name'] not in g['forms']:g['forms'].append(r['name'])
 g['sources'].append(r)
# The independently audited B09 alphabetical index is a different record type: reference labels, not unique medicines.
index_raw=subprocess.check_output(['pdftotext','-f','1041','-l','1056','-layout',str(pdf),'-'],text=True).split('\f')
idx=[]; rx=re.compile(r'(?P<name>[^\d\n][^\n]*?)\s{2,}(?P<pages>\d{1,3}(?:\s*,\s*\d{1,3})*)(?=\s{2,}|\s*$)')
for p,t in enumerate(index_raw[:16],1041):
 for l,line in enumerate(t.splitlines(),1):
  if 'LIST OF' in ' '.join(line.split()) or 'PAGE' in line:continue
  for j,m in enumerate(rx.finditer(line)):
   name=' '.join(m['name'].split()); nums=list(map(int,re.findall(r'\d+',m['pages'])))
   if not name or not any(ch.isalpha() for ch in name) or any(ch.isdigit() for ch in name) or len(name)>60 or not all(1<=n<=688 for n in nums):continue
   idx.append(dict(id=f'B09-index-{p}-{l}-{j}',name=name,bookId='B09',pdfPage=p,line=l,printedTargets=nums,targetPdfPages=[x+14 for x in nums],headingText=m.group().strip(),kind='latin_index_candidate',status='parsed_index_line_review_required'))
# Keep raw index candidates separate from heading totals (aliases/abbreviations/subentries).
counts=collections.Counter(r['bookId'] for r in rows); data={'schema':1,'note':'Historical source catalog. Normalized spelling groups are not unique remedy identities. Index candidates are not chapter headings. Not treatment selection.','books':c['books'],'counts':{'boerickeHeadings':658,'normalizedNameGroups':len(groups),'sourceLinks':len(rows),'latinIndexCandidates':len(idx),'perBookSourceLinks':dict(counts)},'groups':sorted(groups.values(),key=lambda g:g['key']),'latinIndexCandidates':idx,'rejected':rejected}
(root/'site/master-engine/name-catalog.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
print(json.dumps(data['counts'],ensure_ascii=False,indent=2))
