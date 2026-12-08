from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent/'site/react'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name,method in [('case-view','RogilipiCaseView'),('rx-view','RogilipiRxView')]:
  page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<div id="form"></div>');page.add_script_tag(content=(root/(name+'.js')).read_text());
  markup='''<label for="name">নাম</label><input id="name" data-collection="patient" data-key="name" value="QA &amp; test" required><textarea id="notes">বাংলা &amp; QA</textarea><select id="choice"><option value="A">A</option><option value="B" selected>B</option></select><select multiple id="multiple"><option value="1" selected>1</option><option value="2" selected>2</option></select><input id="checked" type="checkbox" checked><input id="unchecked" type="checkbox"><input id="file" type="file" multiple><details open><summary>details</summary><button type="button" data-action="qa" aria-pressed="false" style="color:red; padding:2px;">QA</button></details><div id="escaped">&lt;img onerror=x&gt;</div><a id="bad" href="javascript:alert(1)" onclick="alert(1)">bad</a><script>window.unwanted=1</script>'''
  page.evaluate('''([name,markup])=>{const v=window[name],host=document.getElementById('form');window.events=[];document.addEventListener('input',e=>window.events.push([e.target.id,e.target.value]));v.markup(host,markup);}''',[method,markup]);
  assert page.locator('#name').input_value()=='QA & test';assert page.locator('#name').get_attribute('required') is not None
  assert page.locator('#notes').input_value()=='বাংলা & QA';assert page.locator('#choice').input_value()=='B'
  assert page.locator('#multiple').evaluate('(el)=>[...el.selectedOptions].map(o=>o.value)')==['1','2']
  assert page.locator('#checked').is_checked() and not page.locator('#unchecked').is_checked()
  assert page.locator('#file').get_attribute('multiple') is not None
  assert page.locator('details').get_attribute('open') is not None
  assert page.locator('[data-action=qa]').evaluate('e=>e.style.padding')=='2px'
  assert page.locator('#escaped img').count()==0 and page.locator('#escaped').inner_text()=='<img onerror=x>'
  assert page.locator('#bad').get_attribute('href') is None and page.locator('#bad').get_attribute('onclick') is None
  assert page.evaluate('window.unwanted') is None
  page.locator('#name').fill('QA updated');assert page.evaluate('window.events.at(-1)')==['name','QA updated']
  page.evaluate('''([name,markup])=>window[name].markup(document.getElementById('form'),markup)''',[method,markup]);assert page.locator('#name').input_value()=='QA & test'
  assert not errors,errors
  print(f'PASS {name}: default text/textarea, single and multiple selects, checkbox/file attributes, native input events, redraw, escaped text and blocked active markup')
  page.close()
 b.close()
