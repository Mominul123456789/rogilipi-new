from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent/'site/react'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name in ['case-view','rx-view']:
  page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<div id="host"></div><div id="other"></div><div id="third"></div>');page.add_script_tag(content=(root/(name+'.js')).read_text())
  if name=='case-view':
   page.evaluate('''()=>{const v=RogilipiCaseView,b=v.business,marker=m=>{const t=document.createElement('template');t.setAttribute('data-rl-question',JSON.stringify(m));return t.outerHTML;};const f=b.textQuestion('রোগীর নাম','patient','','name','<img onerror=x> & বাংলা',{});const c=b.choiceQuestion('QA','complaint','case1','location',['A','অন্যান্য','জানি না'],['অন্যান্য'],true,'hint','custom & <b>');window.native=[];document.addEventListener('input',e=>native.push([e.target.dataset.key,e.target.value]));document.addEventListener('click',e=>{if(e.target.dataset.choice)native.push([e.target.dataset.key,e.target.dataset.option]);});v.markup(document.querySelector('#host'),marker(f)+marker(c));}''')
   assert page.locator('[data-key=name]').input_value()=='<img onerror=x> & বাংলা'
   assert page.locator('[data-key="location:other"]').input_value()=='custom & <b>'
   assert page.locator('[data-option="অন্যান্য"]').get_attribute('aria-pressed')=='true'
   assert page.locator('#host template,#host img,#host script').count()==0
   page.locator('[data-key=name]').fill('QA revised');page.locator('[data-option=A]').click()
   assert page.evaluate('native')==[['name','QA revised'],['location','A']]
   print('PASS direct dynamic case field/choice JSX, original data keys, selected Other value, escaped text and native events')
  else:
   page.evaluate('''()=>{const v=RogilipiRxView;v.profile(document.querySelector('#host'),{name:'QA <img>',degree:'DHMS'});v.rules(document.querySelector('#other'),[{id:'rule1',typeName:'LM',label:'QA Rule',other:'QA text'}]);v.advice(document.querySelector('#third'),{advice:'QA advice',followUp:'৪৫ দিন পর',mode:'custom',options:['৭ দিন পর']});window.native=[];document.addEventListener('input',e=>native.push([e.target.dataset.rxField||e.target.dataset.profileField||e.target.dataset.manageRuleField,e.target.value]));}''')
   assert page.locator('[data-profile-field=name]').input_value()=='QA <img>'
   assert page.locator('[data-manage-rule-field=other]').input_value()=='QA text'
   assert page.locator('[data-rx-field=followUpChoice]').input_value()=='Others'
   assert page.locator('[data-rx-field=followUp]').input_value()=='৪৫ দিন পর'
   page.locator('[data-profile-field=name]').fill('QA revised');page.locator('[data-rx-field=advice]').fill('QA note');assert page.evaluate('native')==[['name','QA revised'],['advice','QA note']]
   page.evaluate('''()=>RogilipiRxView.advice(document.querySelector('#third'),{advice:'QA',followUp:'৭ দিন পর',mode:'preset',options:['৭ দিন পর']})''');assert page.locator('[data-rx-field=followUp]').count()==0
   assert page.locator('[data-rx-field=followUpChoice]').input_value()=='৭ দিন পর'
   print('PASS Rx direct profile, saved rules, follow-up (custom/preset), native input events and redraw')
  assert not errors,errors
  page.close()
 b.close()
