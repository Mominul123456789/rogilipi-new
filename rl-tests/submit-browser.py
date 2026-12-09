from pathlib import Path
import http.server, threading, functools, re, json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent/'site'
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for admin in [False,True]:
  ctx=browser.new_context(viewport={'width':390,'height':844});page=ctx.new_page();page.set_default_timeout(8000); errors=[];dialogs=[];posts=[];fail=[True]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
  def route(r):
   url=r.request.url
   if url==base+'/case/':
    source=(root/'case/index.html').read_text()
    if admin: source=source.replace('content="public"','content="admin"',1)
    else: source=re.sub(r'<script\s+data-rl-admin-only\b[^>]*>\s*</script>','',source)
    r.fulfill(status=200,content_type='text/html',body=source)
   elif url==base+'/api/submit':
    posts.append(r.request.post_data_json)
    r.fulfill(status=503 if fail[0] else 200,json={'error':'QA failure'} if fail[0] else {'ok':True,'id':posts[-1]['requestId']})
   elif url.startswith(base):r.continue_()
   else:r.abort()
  page.route('**/*',route)
  page.goto(base+'/case/');page.locator('[data-expand]').first.click();page.locator('[data-open]:visible').first.click()
  name=page.locator('[data-collection="patient"][data-key="name"]');opening=page.locator('[data-collection="patient"][data-key="opening"]');submit=page.locator('[data-action="send-to-rx"]')
  assert submit.is_visible();name.fill('Synthetic QA Patient');opening.fill('Synthetic cough example')
  if not admin:
   consent=page.locator('#rlOnlineConsent');assert consent.is_visible();submit.click();assert not posts and len(dialogs)==1
   consent.check();submit.click();assert len(posts)==1 and len(dialogs)==2 and name.input_value()=='Synthetic QA Patient' and submit.is_enabled() and page.locator('#rlSuccessHeading').count()==0
   fail[0]=False;submit.click();page.locator('#rlSuccessHeading').wait_for();assert len(posts)==2 and posts[0]['requestId']==posts[1]['requestId'];assert submit.is_hidden();page.locator('#rlNewCase').click();assert name.input_value()=='' and not page.locator('#rlOnlineConsent').is_checked();assert page.url.endswith('/case/');print('PASS public: visible Submit, consent, failure preserves form, retry same ID, success, blank new case',flush=True)
  else:
   submit.click();page.locator('#rlSuccessHeading').wait_for();assert page.evaluate('RogilipiMaster.list().length')==1;assert page.evaluate('RogilipiMaster.list()[0].inbox')=='new';assert '/case/' in page.url;page.locator('#rlNewCase').click();page.wait_for_url('**/prescription/**');page.wait_for_function("document.body.innerText.includes('Synthetic QA Patient')");assert page.evaluate('RogilipiMaster.list().length')==1;assert not posts;print('PASS admin: local Doctor Inbox, success, automatic prescription handoff; no extra cloud upload',flush=True)
  assert not errors,errors
  ctx.close()
 browser.close()
server.shutdown()
