import json,re,unicodedata,collections,pathlib
base=pathlib.Path(__file__).resolve().parents[1]/'site/master-engine'
c=json.loads((base/'corpus.json').read_text()); a=json.loads((base/'all-book-pages.json').read_text())
def normalize(s):
    s=re.sub(r'([A-Za-z])-\s*\n\s*([a-z])',r'\1\2',str(s or ''))
    return ' '.join(unicodedata.normalize('NFKC',s).casefold().split())
pages={(p['book_id'],p['pdf_page']):p for p in a['pages']}
rows=[]; counts=collections.defaultdict(collections.Counter)
for r in c['references']:
    b=r['book_id']; p=pages.get((b,r['pdf_page'])); q=normalize(r.get('excerpt')); label=normalize(r.get('label'))
    if not p: status='page_unavailable'
    elif q and q in normalize(p['text']): status='excerpt_in_pdf_text' if p['extraction']=='pdf_text_layer' else 'excerpt_in_prior_unverified_text'
    elif q and q in normalize(p.get('prior_text')): status='excerpt_in_prior_unverified_text'
    elif label and label in normalize(p['text']): status='label_only'
    else: status='not_located'
    counts[b][status]+=1
    rows.append(dict(id=r['id'],book_id=b,pdf_page=r['pdf_page'],kind=r['kind'],status=status,page_sha256=p['sha256'] if p else None,relation_verified=False))
out=dict(schema='source-reference-audit-v1',note='Text concordance only; no assertion of remedy-symptom relationship, clinical validity, or completeness.',counts={b['book_id']:dict(counts[b['book_id']]) for b in c['books']},rows=rows)
(base/'structured-source-audit.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(json.dumps(out['counts'],ensure_ascii=False)); print(collections.Counter(r['status'] for r in rows))
