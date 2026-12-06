"""Compare stored passages with source PDF text layers, not scan-image transcription."""
import collections, hashlib, json, pathlib, re, unicodedata, fitz
root=pathlib.Path(__file__).resolve().parent.parent
corpus=json.loads((root/'site/master-engine/corpus.json').read_text())
def norm(t): return re.sub(r'\s+','',unicodedata.normalize('NFKC',t)).casefold()
result=[]
for b in corpus['books']:
 path=pathlib.Path('/mnt/data/rogi_sources')/b['filename']
 if not path.exists(): path=pathlib.Path('/mnt/data')/b['filename']
 ps=[p for p in corpus['passages'] if p['book_id']==b['book_id']]; pagegroups=collections.defaultdict(list)
 for p in ps: pagegroups[p['pdf_page']].append(p)
 row=dict(book=b['book_id'],title=b['title'],passages=len(ps),included_pages=len(pagegroups),hash_matches=False,passages_text_match=0,passages_unmatched=0,unmatched_pages=[],missing_text_pages=0,excluded_pages_with_100_chars=[])
 if not path.exists(): row['error']='source unavailable';result.append(row);continue
 with path.open('rb') as f: row['hash_matches']=hashlib.file_digest(f,'sha256').hexdigest()==b['sha256']
 with fitz.open(path) as doc:
  row['pdf_pages']=len(doc)
  for i,page in enumerate(doc,1):
   raw=page.get_text(); t=norm(raw)
   if i not in pagegroups:
    if len(t)>=100: row['excluded_pages_with_100_chars'].append(i)
    if not t: row['missing_text_pages']+=1
    continue
   for p in pagegroups[i]:
    if norm(p['body']) in t: row['passages_text_match']+=1
    else: row['passages_unmatched']+=1;row['unmatched_pages'].append(i)
 row['unmatched_pages']=sorted(set(row['unmatched_pages']));result.append(row);print(b['book_id'],row['passages_text_match'],row['passages_unmatched'],len(row['excluded_pages_with_100_chars']),flush=True)
 (root/'tests/source-text-audit.json').write_text(json.dumps(result,indent=2,ensure_ascii=False))
