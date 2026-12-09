import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('royal AI theme uses real new images with explicit offline public asset paths',()=>{
 const css=read('site/assets/premium-v6.css'),html=read('site/case/index.html'),gate=read('netlify/edge-functions/gate.js'),sw=read('site/service-worker.js');
 assert.match(css,/Royal AI edition/);assert.match(css,/mix-blend-mode:normal!important/);assert.match(html,/class="rl-case-flow"/);
 for(const f of ['case-hero.webp','gold-cross.webp']){assert.ok(gate.includes("'/assets/"+f+"'"));assert.ok(sw.includes('/assets/'+f));}
 for(const f of fs.readdirSync(new URL('../site/case/category-pro/',import.meta.url))){const a=fs.readFileSync(new URL('../site/case/category-pro/'+f,import.meta.url));const b=fs.readFileSync(new URL('../site/case/category-images/'+f,import.meta.url));assert.notDeepEqual(a,b);assert.equal(a.subarray(8,12).toString(),'WEBP');}
});
test('AI reports are separate encrypted records, with escaped presentation and confirmed trash',()=>{
 const s=read('src/controllers/rx-controller.ts');
 assert.match(s,/archive\.scope!==key/);assert.match(s,/await helper\.encryptRxBackup\(archive,pass\)/);assert.match(s,/localStorage\.setItem\(key,JSON\.stringify\(sealed\)\)/);
 assert.match(s,/safe\(r\.text\)/);assert.match(s,/action==='aiReportTrash'&&!confirm/);assert.match(s,/aiReportView\.key!==key/);
});
