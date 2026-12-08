from pathlib import Path
from playwright.sync_api import sync_playwright
# Run after npm run build from any directory. Only synthetic fixture data is used.
root=Path(__file__).resolve().parent.parent/'site/react'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name in ('case-view','rx-view'):
  page=b.new_page(); errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  page.set_content('<div id="jump"></div><div id="catalog"></div><div id="wizard"></div><div id="tab"></div><div id="rx"></div><div id="med"></div><div id="notes"></div>');page.add_script_tag(content=(root/(name+'.js')).read_text());
  if name=='case-view':
   page.evaluate('''()=>{const v=RogilipiCaseView;const e=id=>document.getElementById(id);v.catalog(e('jump'),e('catalog'),['Head'],'সব',[{name:'Head',ci:0,image:'head',expanded:true,items:[{id:'0:0',name:'Headache'}]}],'<img onerror=x>');v.wizard(e('wizard'),[{title:'Patient',icon:'A',opened:true,html:'<input data-collection="patient" value="QA">'}]);}''')
   assert page.locator('[data-open="0:0"]').inner_text()=='◆Headache'
   assert page.locator('[data-custom-open] img').count()==0
   assert page.locator('#wizard input').input_value()=='QA'
   page.evaluate('''()=>{let c=0;document.addEventListener('click',e=>{if(e.target.closest('[data-jump]'))window.fixtureClicks=++c});}''');page.locator('[data-jump]').click();assert page.evaluate('window.fixtureClicks')==1
   page.evaluate('''()=>RogilipiCaseView.success(document.getElementById('wizard'),true)''');assert page.locator('#rlNewCase').count()==1
   page.evaluate('''()=>{RogilipiCaseView.dispose(document.getElementById('wizard'));RogilipiCaseView.wizard(document.getElementById('wizard'),[{title:'New',icon:'B',opened:true,html:'<input value="">'}]);}''');assert page.locator('#wizard input').input_value()==''
   print('PASS case React fixture: category, custom text escaping, accordion, native click delegation, success and reset')
  else:
   page.evaluate('''()=>{const v=RogilipiRxView,e=id=>document.getElementById(id);v.tabs(e('tab'),'rx');v.markup(e('rx'),'<div id="slot" style="display:contents"></div><input id="test" value="QA">');v.analysis(e('slot'),{ready:true,open:true,content:'<b>QA report</b>',actions:true});v.medicines(e('med'),[{serial:'1',name:'<img onerror=x>',type:'pill',dose:'QA dose',date:'QA date',draft:true}]);v.notes(e('notes'),[{serial:'1',date:'QA date',draft:true,advice:'QA advice',followUp:'QA followup'}]);}''')
   assert page.locator('[data-tab="rx"]').get_attribute('aria-current')=='page';assert page.locator('#rxAutoMedicineResults').inner_text().startswith('QA report');assert page.locator('#med img').count()==0
   page.evaluate('''()=>{let c=0;document.addEventListener('click',e=>{if(e.target.closest('[data-action="deleteRxAnalysis"]'))window.fixtureClicks=++c});}''');page.locator('[data-action="deleteRxAnalysis"]').click();assert page.evaluate('window.fixtureClicks')==1
   page.evaluate('''()=>{const v=RogilipiRxView,e=id=>document.getElementById(id);v.dispose(e('slot'));e('rx').insertAdjacentHTML('afterbegin','<aside id="legacy">QA</aside>');v.markup(e('rx'),'<div id="slot" style="display:contents"></div><input id="test" value="New">');v.analysis(e('slot'),{ready:false,open:false,content:'',actions:false});}''')
   assert page.locator('#legacy').count()==0;assert page.locator('#test').input_value()=='New';assert page.locator('[data-action="runRxAutoMedicine"]').is_disabled();assert page.locator('#rxAutoMedicineResults').is_hidden()
   print('PASS Rx React fixture: tabs, legacy editor boundary, analysis open/close, action delegation, medicine and advice preview, redraw cleanup')
  assert not errors,errors
  page.close()
 b.close()
