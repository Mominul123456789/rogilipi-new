import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../site/case/index.html',import.meta.url),'utf8');
const source=readFileSync(new URL('../src/controllers/case-controller.ts',import.meta.url),'utf8');

test('patient guide defaults collapsed and includes the seven approved steps and contact guidance',()=>{
  const guide=html.match(/<details class="rl-intake-guide">([\s\S]*?)<\/details>/)[1];
  const bn=guide.match(/<div class="rl-guide-body rl-guide-bn" lang="bn">([\s\S]*?)<\/div>/)[1];
  const en=guide.match(/<div class="rl-guide-body rl-guide-en" lang="en" hidden>([\s\S]*?)<\/div>/)[1];
  assert.equal((bn.match(/<li>/g)||[]).length,7);
  assert.equal((en.match(/<li>/g)||[]).length,7);
  assert.match(bn,/জরুরি শারীরিক সমস্যায় নিকটস্থ হাসপাতালে যোগাযোগ/);
  assert.match(bn,/ব্যক্তিগত ও চিকিৎসাসংক্রান্ত তথ্য নির্ধারিত ফর্মে দিন/);
  assert.match(source,/\.rl-intake-guide>summary span/);
  assert.match(source,/\.rl-guide-bn'\)\)el.hidden=publicLang==='en'/);
});
test('guide links use only approved static URLs and open separately without referrer or medical data',()=>{
  const guide=html.match(/<details class="rl-intake-guide">([\s\S]*?)<\/details>/)[1];
  const links=[...guide.matchAll(/<a\b([^>]+)>/g)].map(m=>m[1]);
  assert.equal(links.length,3);
  assert.deepEqual(links.map(s=>s.match(/href="([^"]+)"/)[1]),[
    'https://rogilipi-new.netlify.app/',
    'https://www.facebook.com/share/1A2HKKdUPR/',
    'https://wa.me/8801916355278'
  ]);
  for(const link of links){assert.match(link,/target="_blank"/);assert.match(link,/rel="noopener noreferrer"/);assert.match(link,/referrerpolicy="no-referrer"/);}
  assert.doesNotMatch(guide,/<script|<form|onclick=|onload=/i);
});
test('expand all includes lazy general modules, retains clinical answers, and is public-only',()=>{
  function run(compactPublic){
    const state={generalModules:['stool'],patient:{name:'Test'},physical:{detail:'existing answer'}};
    const details=[{open:false},{open:false}];
    const openSteps=new Set([0]),activeOpen=new Set(['previous']);
    let draws=0,saves=0,refresh=0;
    const ctx=vm.createContext({compactPublic,state,openSteps,activeOpen,hybridSteps:['Identity','Symptoms','Generals','History','Reports'],window:{RogilipiExpandedGenerals:{allModules:['stool','skin','energy']}},root:{querySelectorAll:()=>details},drawWizard(){draws++;},refreshOpen(){refresh++;},queueDraftSave(){saves++;}});
    vm.runInContext(source.slice(source.indexOf('  function setPublicQuestionsExpanded('),source.indexOf('  function openPublicQuestion(')),ctx);
    ctx.setPublicQuestionsExpanded(true);
    if(!compactPublic){assert.equal(draws,0);assert.deepEqual([...openSteps],[0]);assert.deepEqual(state.generalModules,['stool']);return;}
    assert.deepEqual([...openSteps],[0,1,2,3,4]);
    assert.deepEqual(Array.from(state.generalModules),['stool','skin','energy']);
    assert.ok(details.every(d=>d.open));assert.equal(draws,1);assert.equal(saves,1);assert.equal(refresh,1);
    ctx.setPublicQuestionsExpanded(false);
    assert.equal(openSteps.size,0);assert.equal(activeOpen.size,0);assert.equal(draws,2);
    assert.deepEqual(state.physical,{detail:'existing answer'});
    assert.deepEqual(state.patient,{name:'Test'});
  }
  run(true);run(false);
  assert.match(source,/button\.hasAttribute\('data-rl-expand'\)\)\{setPublicQuestionsExpanded/);
});
