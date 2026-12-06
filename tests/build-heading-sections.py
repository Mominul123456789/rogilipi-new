"""Source-only heading spans, not verified symptom relationships."""
import json,pathlib,sys,subprocess,re,hashlib
root=pathlib.Path(__file__).resolve().parents[1]; folder=root/'site/master-engine'
cat=json.loads((folder/'name-catalog.json').read_text()); c=json.loads((folder/'corpus.json').read_text())
rows=sorted((s for g in cat['groups'] for s in g['sources'] if s['kind']=='materia_medica_heading'),key=lambda s:(s['pdfPage'],s['line']))
pdf=pathlib.Path(sys.argv[1]); src=subprocess.check_output(['pdftotext','-f','15','-l','702','-layout',str(pdf),'-'],text=True).split('\f')
assert len(src)>=688 and len(rows)==658
norm=lambda s:' '.join(s.casefold().split()).rstrip('.')
sections=[]
for i,s in enumerate(rows):
 p,l=s['pdfPage'],s['line']; nxt=rows[i+1] if i+1<len(rows) else None
 assert norm(src[p-15].splitlines()[l-1])==norm(s['headingText']),s
 end=nxt['pdfPage'] if nxt else 702; pieces=[]
 for pg in range(p,end+1):
  lines=src[pg-15].splitlines(); a=l if pg==p else 0; z=nxt['line']-1 if nxt and pg==end else len(lines)
  if a>=z:continue
  txt='\n'.join(lines[a:z]);
  if txt.strip():pieces.append(dict(pdfPage=pg,lineStart=a+1,lineEnd=z,text=txt))
 sections.append(dict(id=s['id'],name=s['name'],bookId='B09',headingPage=p,headingLine=l,segments=pieces))
assert all(s['segments'] for s in sections)
(folder/'heading-sections.json').write_text(json.dumps(dict(schema=1,sourceSha256=hashlib.sha256(pdf.read_bytes()).hexdigest(),note='Text between detected headings, not exhaustive verified chapters or symptom assertions.',sections=sections),ensure_ascii=False,separators=(',',':')))
print('Sections:',len(sections),'page segments:',sum(len(s['segments']) for s in sections))
