import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {choiceQuestion} from '../src/controllers/business.ts';
import {buildPrompt,instruction} from '../src/smart-ai.ts';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/controllers/case-controller.ts');
const choiceSource=source.slice(source.indexOf('  function choice('),source.indexOf('  function field('));
function model(collection,key,options,current=[],handled=false){
 const context=vm.createContext({compactPublic:false,window:{RogilipiCaseView:{business:{choiceQuestion}}},selected:()=>current,obj:()=>({[key+':other']:'নিজের উত্তর'}),uniq:values=>[...new Set(values)],html:v=>v});
 vm.runInContext(choiceSource,context);return context.choice('প্রশ্ন',collection,'id',key,options,true,'',handled);
}
test('descriptive choices get one Other option; fixed binary and existing free-text questions do not',()=>{
 assert.match(model('complaint','place',['মাথা']),/অন্যান্য/);
 const s=model('complaint','feeling',['চাপ','অন্যান্য'],['অন্যান্য']);assert.match(s,/"options":\["চাপ","অন্যান্য"\]/);assert.match(s,/feeling:other/);assert.match(s,/"rows":3/);
 assert.doesNotMatch(model('complaint','radiates',['হ্যাঁ','না','জানি না']),/অন্যান্য/);
 assert.doesNotMatch(model('physical','sleep',['স্বাভাবিক'],[],true),/অন্যান্য/);
 assert.doesNotMatch(model('physical','sleep',['অন্যান্য'],['অন্যান্য'],true),/"other":/);
});
test('routine intensity/priority inputs removed from the structured form, legacy labels preserved',()=>{
 assert.doesNotMatch(source,/choice\('তীব্রতা \(০–১০\)'|choice\('অগ্রাধিকার'|choice\('বাড়ে বা কমে কতটা \(০–১০\)'|choice\('কতটা তীব্র\?'/);
 assert.match(source,/intensity:'তীব্রতা'/);assert.match(source,/episodeDuration/);assert.match(source,/peculiarNote/);
});
test('new prompt includes historical sources and actual custom symptoms, not patient name or mobile',()=>{
 assert.match(instruction,/HOMEOPATHIC CASE ANALYSIS/);assert.match(instruction,/Boericke/);assert.match(instruction,/Lippe/);assert.match(instruction,/রোগীর জন্য ওষুধ নির্বাচন/);
 const prompt=buildPrompt({current:{patient:{name:'Synthetic Patient',phone:'01712345678'}}},{},[{title:'মাথাব্যথা',rows:[{label:'নিজের ভাষায়',value:'বাম কপালে চাপ Synthetic Patient 01712345678'}]}]);
 assert.match(prompt,/বাম কপালে চাপ/);assert.doesNotMatch(prompt,/Synthetic Patient|01712345678/);
});
test('the only Doctor Internal Inbox lives inside Prescription; Home has no duplicate Inbox links',()=>{
 const controller=read('src/controllers/rx-controller.ts'),rx=read('site/prescription/index.html'),home=read('site/index.html'),admin=read('site/admin/index.html'),script=read('site/admin/inbox.js');
 assert.doesNotMatch(controller,/function quickInboxHtml|v6QuickQuery|rxQuickPage/);
 assert.doesNotMatch(controller,/location\.replace\('\/admin\/'\)/);
 assert.match(rx,/id="doctorInternalInbox"/);assert.match(rx,/id="pendingCount"/);assert.match(rx,/\/admin\/inbox\.js/);
 assert.doesNotMatch(home,/href="\/admin\/"|Internal Inbox|কেস ইনবক্স/);
 assert.match(admin,/prescription\/#inbox/);assert.match(script,/location\.hash==='#inbox'/);
 assert.match(controller,/function openV9Inbox\(id\)/);assert.match(controller,/if\(!confirm\('এই অসমাপ্ত ওষুধের সারিটি/);assert.match(controller,/v9RestoreMaster/);
 assert.match(script,/pageSize=5/);assert.match(script,/function updateCount\(\)/);
});
