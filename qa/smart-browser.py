"""Actual shipped non-React controller in Chromium; synthetic patients only; no server auth."""
from pathlib import Path
import re, sys, base64, mimetypes
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent/'site'
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/rl-smart-shots');out.mkdir(exist_ok=True,parents=True)
# Use shipped CSS and scripts, inline in isolated synthetic document.
def local(u,parent):
 u=u.split('?')[0];return (root/u.lstrip('/')) if u.startswith('/') else parent/u

def prepare(pg):
 f=root/'prescription/index.html';h=f.read_text();scripts=[]
 def script(m):
  attr,body=m.groups();src=re.search(r'\bsrc="([^"]+)"',attr)
  if src:
   path=local(src.group(1),f.parent)
   if path.exists() and path.name in ['v9-patient-master.js','v10-24-patient-search.js','v10-clinical-display.js','treatment-records.js','rx-controller.js']:scripts.append((path.name,path.read_text()))
  elif 'PDFDocument=' in body and 'PDFLib' in body or 'window.RxPdf = ' in body:scripts.append(('pdf',body))
  return ''
 h=re.sub(r'<script\b([^>]*)>(.*?)</script>',script,h,flags=re.S|re.I)
 def css(m):
  path=local(m.group(1),f.parent);return '<style>'+path.read_text()+'</style>' if path.exists() else ''
 h=re.sub(r'<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>',css,h)
 h=re.sub(r'@import\s+url\([^;]+\);','',h)
 def inline(m):
  path=local(m.group(1),f.parent)
  if not path.exists():return m.group(0)
  return 'url("data:'+ (mimetypes.guess_type(path.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(path.read_bytes()).decode()+'")'
 h=re.sub(r"url\(['\"]?(/(?:assets|pwa)/[^)'\"]+)['\"]?\)",inline,h)
 pg.set_content(h,wait_until='domcontentloaded')
 pg.evaluate('''()=>{for(const key of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}})}}''')
 for name,js in scripts:
  if name=='rx-controller.js':
   pg.evaluate('''()=>{const s={id:'case-test',patient:{patientId:'patient-a',name:'নমুনা রোগী',age:'৩৯',gender:'পুরুষ',phone:'01000000000',visitDate:'2026-11-20',opening:'কাল্পনিক লক্ষণ'},selected:[],complaints:{},physical:{},mental:{},menstrual:{}};RogilipiMaster.submit({patientId:'patient-a',snapshot:s,labels:{selected:[],questions:{}}});const p=RogilipiMaster.caseForRx(RogilipiMaster.get('patient-a'));const a={id:'med-a',name:'Historical-Test-A',cleanRule:'Synthetic only',entrySaved:true,treatmentEntryId:'old',treatmentStatus:'stopped',addedAt:'2026-11-20'};const b={id:'med-b',name:'Current-Test-B',cleanRule:'Synthetic only',entrySaved:true,treatmentEntryId:'new',treatmentStatus:'active',addedAt:'2026-12-09'};const rx={id:'rx-a',date:'2026-12-09',caseWorking:p,caseOriginal:p,medicines:[a,b],treatmentEntries:[{id:'old',date:'2026-11-20',medicineIds:[a.id],medicineSnapshots:[a],advice:'Old advice test'},{id:'new',date:'2026-12-09',medicineIds:[b.id],medicineSnapshots:[b],advice:'Current advice test'}]};localStorage.setItem('rogilipi_rx_v3_draft',JSON.stringify(rx));localStorage.setItem('rogilipi_rx_v3_records',JSON.stringify([rx]));}''')
  pg.add_script_tag(content=js)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [320,390,430]:
  pg=browser.new_page(viewport={'width':w,'height':844},device_scale_factor=2,accept_downloads=True);pg.set_default_timeout(6000);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));prepare(pg)
  assert pg.locator('[data-v6-panel]').count()==4
  assert pg.locator('[data-action=smartView]:visible').count()==1
  assert pg.locator('[data-action=editCompleteCase]:visible').count()==1
  assert pg.locator('[data-action=smartDelete]:visible').count()==1
  assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  if w==390:pg.screenshot(path=str(out/'01-prescription.png'),full_page=True)
  pg.locator('[data-action=smartView]').click();assert pg.locator('[data-action=smartViewChoose]').count()==2
  if w==390:pg.screenshot(path=str(out/'02-view-choices.png'))
  pg.locator('[data-action=smartViewChoose][data-kind=patient]').click();v=pg.locator('#rlSmartPrint').inner_text();assert 'Historical-Test-A' in v and 'Current-Test-B' in v and 'Old advice test' in v and 'Current advice test' in v and 'কাল্পনিক লক্ষণ' not in v
  assert v.index('Current-Test-B')<v.index('Historical-Test-A');assert pg.locator('[data-action=smartViewExport]').count()==4
  if w==390:pg.screenshot(path=str(out/'03-prescription-view.png'))
  pg.locator('[data-action=smartViewClose]').first.click();assert pg.locator('.rl-smart-identity,.rl-smart-patient').first.is_visible()
  pg.locator('[data-action=smartView]').click();pg.locator('[data-action=smartViewChoose][data-kind=full]').click();assert 'কাল্পনিক লক্ষণ' in pg.locator('#rlSmartPrint').inner_text()
  if w==390:pg.screenshot(path=str(out/'04-full-view.png'))
  if w==390:
   with pg.expect_download(timeout=30000) as d:
    pg.locator('[data-action=smartViewExport][data-kind=PDF]').click()
   pdf=d.value;pdf.save_as(str(out/'synthetic-full.pdf'));assert (out/'synthetic-full.pdf').read_bytes()[:5]==b'%PDF-';pg.locator('#rlSmartView').wait_for(state='detached')
  else:pg.locator('[data-action=smartViewClose]').first.click()
  assert pg.evaluate("JSON.parse(localStorage.getItem('rogilipi_rx_v3_draft')).caseWorking.patientId==='patient-a'")
  pg.locator('[data-action=smartSearch]').click();pg.locator('#historySearch').fill('নমুনা');pg.wait_for_timeout(260);pg.locator('#patientSearchAccordion [data-action=loadRecord]').first.click();assert pg.locator('[data-action=smartView]').is_visible()
  pg.locator('input[data-med-field=name]').first.fill('nux-v');assert pg.locator('.remedy-results:visible').get_by_text('Nux vomica',exact=True).count()>=1
  if w==390:pg.screenshot(path=str(out/'05-medicine-search.png'))
  pg.locator('input[data-med-field=name]').first.fill('');pg.locator('[data-action=smartDelete]').click();assert pg.locator('dialog:visible').get_by_text('স্থায়ী ও সার্ভার ডিলেট',exact=False).count()==1
  if w==390:pg.screenshot(path=str(out/'06-delete.png'))
  pg.locator('dialog:visible button').last.click();assert not errs,errs
  pg.close();print('PASS',w,'px: single View, 2 documents, dated history including stopped medicine, return, alias search, delete confirmation',flush=True)
 browser.close()
