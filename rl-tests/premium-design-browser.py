"""Chromium DOM test from actual shipped HTML/CSS and non-React controller fallback.
This environment denies navigation; local assets are inlined in a blank test document.
No React build, live authentication, network requests or real patient data involved.
"""
from pathlib import Path
import re, sys, base64, mimetypes
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent/'site'
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/rl-preview');out.mkdir(parents=True,exist_ok=True)
def uri(f):return 'data:'+ (mimetypes.guess_type(f.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(f.read_bytes()).decode()
def local(url,parent):
 url=url.split('?')[0];return (root/url.lstrip('/')) if url.startswith('/') else parent/url

def load(page,rel,run=True):
 f=root/rel;s=f.read_text();scripts=[]
 s=re.sub(r'<script\s+data-rl-admin-only\b[^>]*>\s*</script>','',s)
 def script(m):
  attr,body=m.groups();src=re.search(r'\bsrc="([^"]+)"',attr)
  if src:
   u=src.group(1);path=local(u,f.parent)
   if path.exists() and not u.startswith('/react/') and (rel.startswith('case/') or rel.startswith('welcome/') or (rel.startswith('prescription/') and path.name in ['v9-patient-master.js','v10-24-patient-search.js','treatment-records.js','rx-controller.js'])):scripts.append(path.read_text())
  elif body.strip() and rel.startswith('case/'):scripts.append(body)
  return ''
 s=re.sub(r'<script\b([^>]*)>(.*?)</script>',script,s,flags=re.S|re.I)
 def css(m):
  path=local(m.group(1),f.parent);return '<style>'+path.read_text()+'</style>' if path.exists() else ''
 s=re.sub(r'<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>',css,s)
 s=re.sub(r'@import\s+url\([^;]+\);','',s)
 s=s.replace("url('/assets/premium-icons.svg')",'url("'+uri(root/'assets/premium-icons.svg')+'")').replace('src="/pwa/icon-192.png"','src="'+uri(root/'pwa/icon-192.png')+'"')
 page.set_content(s,wait_until='domcontentloaded')
 if run:
  if rel.startswith('prescription/'):
   page.evaluate('''()=>{for(const key of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}})}}''')
  for js in scripts:page.add_script_tag(content=js)

def images(page):
 paths={f.name:uri(f) for f in (root/'case/category-pro').glob('*.webp')}
 page.evaluate('''paths=>document.querySelectorAll('#catalog img.dept-art').forEach(i=>{const p=i.getAttribute('src').split('/').pop();if(paths[p]){i.loading='eager';i.src=paths[p]}})''',paths)
 page.evaluate("Promise.all([...document.querySelectorAll('#catalog .dept-art')].map(i=>i.decode()))")
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 def screen(rel):
  pg=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=2);pg.set_default_timeout(5000);load(pg,rel);return pg
 page=screen('welcome/index.html');page.locator('#rl-install').wait_for();page.screenshot(path=str(out/'01-landing.png'));assert page.locator('#rl-case-start').get_attribute('href')=='/case/';page.close()
 page=screen('case/index.html');page.wait_for_function("document.querySelectorAll('#catalog .dept-card').length===22")
 assert page.locator('#catalog [data-open]').count()==190
 assert page.locator('#catalog [data-expand]').count()==22
 assert page.locator('#catalog [data-open]:visible').count()==0
 assert len(page.locator('#catalog').evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ')"))==3
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 images(page);page.screenshot(path=str(out/'02-categories.png'));page.screenshot(path=str(out/'02b-all-categories.png'),full_page=True)
 page.locator('#catalog [data-expand="0"]').click();assert page.locator('#catalog [data-open]:visible').count()==7
 assert page.locator('#catalog .dept-open').count()==1
 images(page);page.screenshot(path=str(out/'03-category-open.png'))
 page.locator('#catalog [data-expand="1"]').click();assert page.locator('#catalog .dept-open').count()==1 and page.locator('#catalog [data-open]:visible').count()==6
 page.locator('#catalog [data-expand="1"]').click();assert page.locator('#catalog .dept-open').count()==0
 page.locator('#search').fill('মাথাব্যথা');assert page.locator('#catalog [data-open]:visible').count()>0
 page.locator('#catalog [data-open]:visible').first.click();page.locator('[data-action="send-to-rx"]').wait_for();assert page.locator('#rlOnlineConsent').is_visible()
 assert page.locator('[data-action="send-to-rx"]').evaluate('e=>{const r=e.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0&&r.left>=0&&r.right<=innerWidth+1}')
 page.screenshot(path=str(out/'04-case-form.png'))
 page.locator('[data-jump="2"]').click();page.locator('[data-part="gen:core"] summary').click()
 other=page.locator('[data-collection="physical"][data-key="thirst"][data-option="অন্যান্য"]');text=page.locator('[data-entry][data-collection="physical"][data-key="thirst:other"]');assert other.count()==1 and text.count()==0
 other.click();text.wait_for();text.fill('কাল্পনিক অন্য তৃষ্ণার বিবরণ');assert text.input_value()=='কাল্পনিক অন্য তৃষ্ণার বিবরণ';assert page.locator('[data-key="waterPreference"][data-option]').count()>0
 print('PASS: General Other reveals one editable field, core follow-up opens',flush=True)
 page.locator('[data-jump="3"]').click();page.locator('[data-collection="mental"][data-key="mental"][data-option="অন্যান্য"]').click();page.locator('[data-entry][data-collection="mental"][data-key="mental:other"]').wait_for();print('PASS: Mental Other opens writable answer',flush=True)
 print('PASS: landing link, 22 category cards, all 190 diseases, three columns, open/close, search, consent and visible Submit',flush=True);page.close()
 page=screen('case/index.html');page.locator('#rlCustomDisease').fill('নমুনা নতুন সমস্যা');page.locator('#rlCustomDiseaseForm button').click();page.locator('[data-action="send-to-rx"]').wait_for();assert 'নমুনা নতুন সমস্যা' in page.locator('#overlay').inner_text();print('PASS: custom condition opens complete case',flush=True);page.close()
 page=screen('index.html');page.locator('.rl-home-welcome').wait_for();page.screenshot(path=str(out/'05-doctor-home-static.png'));assert page.locator('.cards .card').count()==5;print('PASS: book-free static doctor home has five real navigation destinations',flush=True);page.close()
 page=screen('prescription/index.html');page.locator('[data-v6-panel]').first.wait_for();assert page.locator('[data-v6-panel]').count()==4;page.screenshot(path=str(out/'06-prescription-fallback.png'),full_page=True);page.locator('[data-v6-panel=ai] summary').click();assert page.locator('[data-v6-panel][open]').count()==1;page.locator('[data-v6-panel=history] summary').click();assert page.locator('[data-v6-panel][open]').count()==1;print('PASS: prescription fallback four panels, one open at a time',flush=True);page.close()
 for width in [320,360,430,820]:
  page=screen('case/index.html');page.set_viewport_size({'width':width,'height':844});page.wait_for_function("document.querySelectorAll('#catalog .dept-card').length===22")
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  print('PASS: no document horizontal overflow at',width,'px',flush=True);page.close()
 browser.close()
