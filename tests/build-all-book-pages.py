"""Re-extract all available PDF text, retaining raw originals and prior recovered scan transcriptions separately. No inference of clinical relationships."""
import collections, hashlib, json, pathlib, re, sys, unicodedata, fitz
root=pathlib.Path(__file__).resolve().parents[1]; folder=root/'site/master-engine'
source_dir=pathlib.Path(sys.argv[1]); previous=pathlib.Path(sys.argv[2]);
corpus=json.loads((folder/'corpus.json').read_text())
old={ (p['book_id'],p['pdf_page']):p for p in map(json.loads,previous.open()) }
def normalize(t):return re.sub(r'\s+','',unicodedata.normalize('NFKC',t)).casefold()
pages=[]; summary=[]
for b in corpus['books']:
    bid=b['book_id']; path=source_dir/b['filename']; path=path if path.exists() else source_dir.parent/b['filename']
    with path.open('rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()==b['sha256'],path
    counts=collections.Counter(); chars=0; missing=[]
    with fitz.open(path) as doc:
        assert len(doc)==b['pdf_pages']
        for i,p in enumerate(doc,1):
            text=p.get_text(); prior=old.get((bid,i),{}); oldtext=prior.get('raw_text','')
            has_text=any(c.isalpha() or c.isdigit() for c in text)
            if has_text:
                status='pdf_text_layer'; body=text
            elif oldtext.strip():
                status='prior_recovered_text_unverified';body=oldtext
            else:
                counts['unavailable']+=1;missing.append(i);continue
            row=dict(book_id=bid,pdf_page=i,printed_page=prior.get('printed_page'),text=body,extraction=status,sha256=hashlib.sha256(body.encode()).hexdigest())
            if status=='pdf_text_layer' and oldtext.strip() and normalize(oldtext) not in normalize(text):
                row['prior_text']=oldtext;counts['prior_variant_retained']+=1
            pages.append(row);counts[status]+=1;chars+=len(body)
            if len(normalize(body))<100:counts['short_text']+=1
    summary.append(dict(book_id=bid,title=b['title'],total=b['pdf_pages'],available=counts['pdf_text_layer']+counts['prior_recovered_text_unverified'],pdf_text_layer=counts['pdf_text_layer'],prior_recovered=counts['prior_recovered_text_unverified'],short_text=counts['short_text'],prior_variants=counts['prior_variant_retained'],unavailable=counts['unavailable'],unavailable_pdf_pages=missing,characters=chars,source_sha256=b['sha256']))
    print(bid,dict(counts),flush=True)
(folder/'all-book-pages.json').write_text(json.dumps({'schema':1,'books':corpus['books'],'coverage':summary,'pages':pages},ensure_ascii=False,separators=(',',':')))
(root/'tests/all-book-coverage.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
print('total',len(pages),sum(s['unavailable'] for s in summary),sum(s['characters'] for s in summary),flush=True)
