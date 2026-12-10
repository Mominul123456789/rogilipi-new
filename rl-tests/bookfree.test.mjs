import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('no bundled book modules, no dangling book assets in active app; four AI providers remain',()=>{
 for(const p of ['site/master-engine','site/book-library'])assert.equal(fs.existsSync(new URL('../'+p,import.meta.url)),false);
 for(const p of ['site/index.html','site/case/index.html','site/prescription/index.html','src/admin.tsx','src/public.tsx','site/assets/suite-nav.js','src/offline-doctor.tsx','src/controllers/rx-controller.ts'])assert.doesNotMatch(read(p),/\/(?:master-engine|book-library)\/|RogiMasterEngine|prepareBooks\(/);
 const rx=read('src/controllers/rx-controller.ts');for(const p of ['chatgpt','gemini','claude','grok'])assert.ok(rx.includes("'"+p+"'"));assert.match(rx,/launchAI\(provider,record,legacy/);
 const off=read('src/offline-doctor.tsx');assert.match(off,/await prepareShell\(\)/);assert.match(off,/await enroll\(pass,grant\)/);assert.match(off,/await putRecord\(s.key,next,current.revision\)/);assert.match(off,/api\('offline-record'/);
});
test('activation cleans old book cache but never clears unrelated clinical storage',async()=>{
 const handlers={},deleted=[];const keys=['rogilipi-doctor-books-v5','rogilipi-public-shell-v6-royal-ai2','rogilipi-public-shell-v6-royal-ai3','rogilipi-public-shell-v6-royal-ai4','rogilipi-public-shell-v6-clean-rx1','rogilipi-public-shell-v6-clean-brand2','rogilipi-public-shell-v6-clean-brand2-chatgpt1','rogilipi-public-shell-v6-smart-controls1','unrelated-patient-cache'];const ctx={self:{addEventListener:(k,v)=>handlers[k]=v,clients:{claim:async()=>{}}},caches:{keys:async()=>keys,delete:async k=>{deleted.push(k);}},URL};vm.runInNewContext(read('site/service-worker.js'),ctx);let wait;handlers.activate({waitUntil:p=>wait=p});await wait;assert.deepEqual(deleted,keys.slice(0,8));assert.doesNotMatch(read('site/service-worker.js'),/indexedDB|localStorage|sessionStorage/);
});
