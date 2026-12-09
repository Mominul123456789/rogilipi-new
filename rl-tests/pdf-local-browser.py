"""Synthetic PDF renderer test, no actual patient data, no network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,base64,sys
from io import BytesIO
root=Path(__file__).resolve().parent.parent/'site'
s=(root/'prescription/index.html').read_text()
scripts=re.findall(r'<script\b[^>]*>(.*?)</script>',s,re.S|re.I)
lib=next(x for x in scripts if 'PDFDocument=' in x and 'PDFLib' in x)
renderer=next(x for x in scripts if 'window.RxPdf = ' in x)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page();page.set_content('<html lang="bn"><body></body></html>');page.add_script_tag(content=lib);page.add_script_tag(content=renderer)
 result=page.evaluate('''async()=>{const samples='এটি কেবল সফটওয়্যার পরীক্ষার জন্য কাল্পনিক বিবরণ। কোনো চিকিৎসার নির্দেশ নয়। ';const model={doctor:{name:'নমুনা চিকিৎসক',degree:'সফটওয়্যার পরীক্ষা',address:'কাল্পনিক ঠিকানা'},patient:{patientName:'নমুনা রোগী',age:'৩৯ বছর',address:'কাল্পনিক ঠিকানা '.repeat(12)},caseSections:[{title:'পরীক্ষামূলক কেস',rows:Array.from({length:8},(_,i)=>({label:'বিবরণ '+(i+1),value:samples.repeat(4)}))}],medicines:[{type:'নমুনা',items:[{name:'পরীক্ষামূলক এন্ট্রি',directions:samples.repeat(12)}]}],advice:samples.repeat(50),followUp:'কোনো চিকিৎসার নির্দেশ নয়'};const b=await RxPdf.create(model),bytes=new Uint8Array(await b.arrayBuffer()),d=await PDFLib.PDFDocument.load(bytes);let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return {pages:d.getPageCount(),base64:btoa(s)}}''')
 assert result['pages']>=3
 output=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/rogilipi-pdf-qa.pdf');output.write_bytes(base64.b64decode(result['base64']));print('PASS: synthetic multi-page PDF, pages=',result['pages'], 'bytes=',output.stat().st_size)
 browser.close()
