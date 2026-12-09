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
 const context=vm.createContext({window:{RogilipiCaseView:{business:{choiceQuestion}}},selected:()=>current,obj:()=>({[key+':other']:'নিজের উত্তর'}),uniq:values=>[...new Set(values)],html:v=>v});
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
test('active inbox uses a bounded paginated panel and retains original local actions',()=>{
 const s=read('src/controllers/rx-controller.ts');assert.match(s,/pending\.slice\(inboxPage\*20,inboxPage\*20\+20\)/);assert.match(s,/max-height:320px;overflow:auto/);assert.match(s,/function openV9Inbox\(id\)\{\s*inboxOpen=false/);assert.match(s,/inboxNext/);assert.match(s,/if\(!confirm\('এই অসমাপ্ত ওষুধের সারিটি/);assert.match(s,/v9RestoreMaster/);
});
