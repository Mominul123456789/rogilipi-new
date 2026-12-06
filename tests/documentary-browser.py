"""Synthetic renderer-only DOM test, no real patient or server request."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':384,'height':853})
    page.set_content('<main id="result"></main>')
    page.add_style_tag(content=(root/'site/master-engine/master.css').read_text())
    page.evaluate('''() => {Object.defineProperty(document,'currentScript',{configurable:true,value:{src:'https://fixture.invalid/master-engine/integration.js'}})}''')
    page.add_script_tag(content=(root/'site/master-engine/integration.js').read_text())
    f=[dict(group='QA',label='লক্ষণ',value='নমুনা A',state='mapped'),dict(group='QA',label='লক্ষণ',value='নমুনা B',state='mapped')]
    item=dict(kind='literal_name_mention',book='QA fictional source',page=5,pageKind='PDF',quote='Fictional reference text, no patient data.')
    r={'universal':{'features':f,'sources':[],'catalogContexts':[{'feature':0,'entries':[{'key':'alpha','name':'Example Alpha','count':1,'sourceKinds':{'literal_name_mention|text_match':1},'items':[item]}]}]}}
    page.evaluate('(data)=>{document.querySelector("#result").innerHTML=RogiMasterEngine.render(data)}',r)
    panel=page.locator('.master-name-comparison');assert not panel.evaluate('(e)=>e.open')
    panel.locator(':scope > summary').click();assert panel.evaluate('(e)=>e.open')
    assert panel.locator('tbody tr').count()==1
    assert panel.locator('td').count()==2
    assert panel.locator('.master-unavailable').count()==1
    panel.locator('td details summary').click();assert panel.get_by_text('Fictional reference text, no patient data.').is_visible()
    assert page.locator('.master-table-scroll').evaluate('(e)=>e.scrollWidth>e.clientWidth')
    panel.locator(':scope > summary').click();assert not panel.evaluate('(e)=>e.open')
    print('PASS Chromium renderer-only test: mobile viewport, horizontal scroll, collapsed/expanded comparison, evidence and missing information. No live authentication, Worker, deployment, or clinical test.')
    browser.close()
