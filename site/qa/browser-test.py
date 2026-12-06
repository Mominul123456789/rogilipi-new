import http.server,threading,functools,sys,time,json
from playwright.sync_api import sync_playwright
from pathlib import Path
root=str(Path(__file__).resolve().parent.parent)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);ctx=browser.new_context();page=ctx.new_page();errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
 page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
 page.goto(url+'/prescription/',wait_until='load');page.wait_for_selector('[data-action="runRxAutoMedicine"]');assert page.locator('[data-action="runRxAutoMedicine"]').is_disabled();print('PASS no submitted case, button disabled',flush=True)
 page.evaluate('''()=>{const r=RogilipiMaster.submit({patientId:'DEMO-SAFE-01',snapshot:{id:'TEST-VISIT',patient:{name:'Synthetic Patient',patientId:'DEMO-SAFE-01',age:'40',opening:'কাশি'},physical:{},complaints:{},mental:{},menstrual:{},files:[]},labels:{selected:[],questions:{}}});sessionStorage.setItem('rogilipi_v4_pending_case',JSON.stringify({format:'rogilipi-v4-handoff',caseData:RogilipiMaster.caseForRx(r),createdAt:Date.now(),mode:'case-edit'}));}''')
 page.reload(wait_until='load');btn=page.locator('[data-action="runRxAutoMedicine"]');assert btn.count()==1 and btn.is_enabled();assert page.locator('[data-action="geminiHandoff"]').count()==0;print('PASS existing master submission/handoff and single Analyze button',flush=True)
 page.evaluate('''async()=>{await RogilipiKnowledgeEngine.indexBook({id:'QA-DEMO-BOOK',title:'Synthetic QA Source',author:'QA Author',edition:'2026 test',bookType:'clinical-reference',pages:[{page:8,originalEnglish:'A fictional documentary example contains cough and QA token.'}]});}''')
 btn.click();page.wait_for_selector('.master-report',timeout=60000);report=page.locator('.master-report');assert 'cough' in report.inner_text();assert 'Synthetic QA Source' in report.text_content();assert 'QA Author' in report.text_content();assert 'Synthetic Patient' not in report.text_content();assert page.locator('[data-auto-med-select]').count()==0;print('PASS one-click report, new IndexedDB book automatic inclusion, source and no remedy transfer',flush=True)
 page.evaluate('''async()=>{await navigator.serviceWorker.ready; if(!navigator.serviceWorker.controller) await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));}''');print('PASS service worker active',flush=True)
 ctx.set_offline(True);page.reload(wait_until='load');page.locator('[data-action="runRxAutoMedicine"]').click();page.wait_for_selector('.master-report',timeout=60000);assert 'Synthetic QA Source' in page.locator('.master-report').text_content();print('PASS offline reload + analysis with added book',flush=True)
 assert page.evaluate("RogilipiMaster.get('DEMO-SAFE-01').patient.name")=='Synthetic Patient';print('PASS old patient record intact',flush=True)
 print('PAGE ERRORS:',errors,flush=True);assert not errors,errors
 browser.close()
server.shutdown()
