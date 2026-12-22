import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/controllers/case-controller.ts');
const ctx=vm.createContext({});
vm.runInContext(source.slice(source.indexOf('  function selectDraftPage('),source.indexOf('  let allDraftRows=')),ctx);
const rows=Array.from({length:12},(_,i)=>Object.freeze({id:String(i),patientName:i%2?'রহিম':'KARIM'}));
Object.freeze(rows);
const ids=p=>Array.from(p.items,d=>d.id);
test('doctor drafts show 5 per page, last page and out-of-range clamp',()=>{
 assert.deepEqual(ids(ctx.selectDraftPage(rows,'',1)),['0','1','2','3','4']);
 assert.deepEqual(ids(ctx.selectDraftPage(rows,'',2)),['5','6','7','8','9']);
 const last=ctx.selectDraftPage(rows,'',9);
 assert.deepEqual(ids(last),['10','11']);assert.equal(last.current,3);
 assert.equal(last.total,12);assert.equal(last.pages,3);
});
test('draft search filters patient name, ignores case, handles Bangla, resets empty/clamped page',()=>{
 const a=ctx.selectDraftPage(rows,' karim ',2);
 assert.equal(a.total,6);assert.deepEqual(ids(a),['10']);
 assert.deepEqual(ids(ctx.selectDraftPage(rows,'রহিম',1)),['1','3','5','7','9']);
 const empty=ctx.selectDraftPage(rows,'unknown',5);
 assert.equal(empty.total,0);assert.equal(empty.current,1);assert.equal(empty.pages,1);
 assert.equal(empty.items.length,0);assert.equal(rows.length,12);
});
test('doctor-only compact class, draft shell and existing actions preserved',()=>{
 assert.match(source,/if\(!publicCase\)document\.body\.classList\.add\('rl-compact-doctor'\)/);
 assert.match(source,/if\(!publicCase\)\{\s*if\(window\.RogilipiCaseView\)\{window\.RogilipiCaseView\.draftShell/);
 for(const action of ['get','trash','restore','permanentlyDelete'])assert.ok(source.includes('window.RogilipiDrafts.'+action+'('));
 for(const id of ['savedDraftSearch','savedDraftPrev','savedDraftNext','savedBinTab'])assert.ok(read('src/case-view.tsx').includes(id));
 assert.match(read('site/case/index.html'),/body\.rl-compact-doctor \.hero\{display:none!important\}/);
 assert.match(source,/if\(compactPublic&&!requirePublicFields\(\)\)return/);
});
