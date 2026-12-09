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
 s=re.sub(r'src="(/assets/(?:case-hero|gold-cross|install-3d|doctor-3d)\.webp)"',lambda m:'src="'+uri(root/m.group(1).lstrip('/'))+'"',s)
 s=s.replace("url('/assets/grok-app.png')",'url('+uri(root/'assets/grok-app.png')+')');s=s.replace("url('/pwa/icon-192.png')", "url('"+uri(root/'pwa/icon-192.png')+"')");page.set_content(s,wait_until='domcontentloaded')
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
 for w in [320,390,430]:
  pg=browser.new_page(viewport={'width':w,'height':844},device_scale_factor=2);pg.set_default_timeout(5000);load(pg,'welcome/index.html');assert pg.locator('#rl-install').is_visible();assert pg.locator('header img').evaluate('i=>i.complete&&i.naturalWidth>0');assert not pg.locator('#rl-local-doctor').is_visible();assert pg.locator('section > a:visible').count()==2;assert pg.locator('#rl-open-queue').count()==0;assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth');pg.locator('#rl-install').click();assert pg.locator('#rl-install-help').is_visible();pg.locator('#rl-install').click();assert not pg.locator('#rl-install-help').is_visible();
  if w==390:pg.screenshot(path=str(out/'01-landing.png'),full_page=True)
  pg.close();print('PASS: landing three primary actions, hidden offline link, no sync box, install help, no overflow',w,flush=True)
 for w in [320,390,430]:
  pg=browser.new_page(viewport={'width':w,'height':844},device_scale_factor=2);pg.set_default_timeout(5000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));load(pg,'prescription/index.html');pg.locator('[data-v6-panel]').first.wait_for();assert pg.locator('[data-v6-panel]').count()==4;assert pg.locator('.rl-clean-bottom').count()==1;assert pg.locator('.rl-clean-bottom > *').count()==5;assert not pg.locator('.tabbar').is_visible();assert not pg.locator('.mobile-preview-toggle').is_visible();assert not pg.locator('#rlChamberChoice').is_visible();assert pg.locator('#saveStatus').is_visible();assert pg.locator('.rl-clean-med input[data-med-field="cleanRule"]').count()==1;assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth');pg.locator('[data-med-field="name"]').first.fill('QA sample medicine');pg.locator('[data-med-field="cleanRule"]').first.fill('QA sample instructions');pg.locator('[data-action="cleanSaveRule"][data-kind="medicine"]').first.click();pg.locator('.rl-clean-med .rl-inline-rules summary').first.click();assert pg.locator('.rl-rule-use').first.inner_text()=='QA sample instructions';pg.locator('.rl-clean-med .rl-inline-rules summary').first.click();pg.locator('[data-action="cleanAddMed"]').click();assert pg.locator('.rl-clean-med').count()==2;pg.locator('.rl-output-menu').first.locator('summary').click();assert pg.locator('.rl-output-menu').first.locator('[data-action="copyPatient"]').is_visible();pg.locator('.rl-output-menu').first.locator('summary').click();pg.locator('.rl-clean-bottom [data-action="mobilePreview"]').click();assert pg.locator('.preview-pane').is_visible();pg.locator('.rl-preview-back').click();assert pg.locator('#rxTab').is_visible();pg.locator('.rl-top-menu summary').click();pg.locator('.rl-top-menu [data-tab="history"]').click();assert pg.locator('#historyTab').is_visible();pg.locator('.rl-top-menu summary').click();pg.locator('.rl-top-menu [data-tab="rx"]').click();assert pg.locator('#rxTab').is_visible();pg.locator('[data-v6-panel="ai"] summary').click();assert pg.locator('[data-v6-panel="ai"] button[data-provider]').count()==4;assert pg.locator('[data-v6-panel][open]').count()==1;assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth');
  if w==390:
   pg.wait_for_timeout(2600);pg.evaluate('window.scrollTo(0,0)');pg.set_viewport_size({'width':w,'height':pg.evaluate('document.documentElement.scrollHeight')+20});pg.screenshot(path=str(out/'02-prescription.png'),full_page=True)
  assert not errors,errors;print('PASS: compact Rx, one rule input, save/reuse, add, export menu, preview/back, history navigation, four AI buttons, no JS errors or overflow',w,flush=True);pg.close()
 browser.close()
