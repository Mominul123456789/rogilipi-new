from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent/'site/react'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name in ['case-view','rx-view']:
  page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<main id="host"></main><div id="draft"></div><div id="mode"></div>');page.add_script_tag(content=(root/(name+'.js')).read_text())
  if name=='case-view':
   page.evaluate('''()=>{const v=RogilipiCaseView,h=document.querySelector('#host');v.shell(h,true);v.wizard(document.querySelector('#wizardSteps'),[{title:'QA',icon:'A',opened:true,html:'<div id="caseSearchItems"></div><input id="name" value="QA">'}]);v.search(document.querySelector('#caseSearchItems'),[{id:'1',name:'<img onerror=x>'}],'custom');v.draftShell(document.querySelector('#draft'));v.drafts(document.querySelector('#savedDraftList'),[{id:'a',patientName:'QA',updatedAt:'2026-12-08',selectedCount:1}],[{id:'b',patientName:'QA2',updatedAt:'2026-12-08',selectedCount:1,deletedAt:'2026-12-08'}]);v.mode(document.querySelector('#mode'),'ai');}''')
   assert page.locator('#rlOnlineConsent').count()==1;assert page.locator('[data-add="1"]').inner_text()=='<img onerror=x>';assert page.locator('#caseSearchItems img').count()==0
   assert page.locator('[data-resume=a]').count()==1;assert page.locator('[data-restore-draft=b]').count()==1;assert page.locator('[data-mode=ai]').get_attribute('aria-pressed')=='true'
   page.locator('#rlOnlineConsent').check();page.evaluate('''()=>{const v=RogilipiCaseView;v.shell(document.querySelector('#host'),true);v.wizard(document.querySelector('#wizardSteps'),[{title:'QA2',icon:'B',opened:true,html:'<input id="name" value="">'}]);}''');assert not page.locator('#rlOnlineConsent').is_checked();assert page.locator('#name').input_value()==''
   page.evaluate('''()=>RogilipiCaseView.shell(document.querySelector('#host'),false)''');assert page.locator('#rlOnlineConsent').count()==0
   print('PASS case direct JSX: consent role, search escaping, drafts/recycle actions, mode and nested root reset')
  else:
   page.evaluate('''()=>{const v=RogilipiRxView;v.shell();v.markup(document.querySelector('#rxTab'),'<div id="menu"></div>');v.menu(document.querySelector('#menu'),['QA','<img onerror=x>'],['QA'],'med1','2','2');v.markup(document.querySelector('#pvPatientRow'),'<div>QA Patient</div>');}''')
   for id in ['react-nav','caseTab','rxTab','historyTab','rxReportUpload','profileDialog','caseImport','backupImport']: assert page.locator('#'+id).count()==1
   assert page.locator('#rxReportUpload').get_attribute('multiple') is not None;assert page.locator('[data-name=QA]').inner_text()=='★ QA';assert page.locator('#menu img').count()==0;assert page.locator('#pvPatientRow').inner_text()=='QA Patient'
   page.evaluate('''()=>RogilipiRxView.markup(document.querySelector('#rxTab'),'<div id="menu"></div>')''');assert page.locator('[data-action=chooseMedicine]').count()==0
   page.evaluate('''()=>RogilipiRxView.menu(document.querySelector('#menu'),[],[],'med1','0','2')''');assert page.locator('.remedy-empty').count()==1
   print('PASS Rx direct JSX: shell IDs and file attributes, medicine selection and escaping, preview and nested root reset')
  assert not errors,errors
  page.close()
 b.close()
