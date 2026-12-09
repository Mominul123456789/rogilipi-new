import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {textQuestion,choiceQuestion,nextChoice,followUpView} from '../src/controllers/business.ts';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('question model keeps field address, value, labels and input semantics',()=>{
 const m=textQuestion('নাম','patient','','name','<img onerror=x> & বাংলা',{rows:3,hint:'QA',placeholder:'x'});
 assert.deepEqual(m,{kind:'field',label:'নাম',collection:'patient',id:'',key:'name',value:'<img onerror=x> & বাংলা',placeholder:'x',type:'text',rows:3,hint:'QA'});
 assert.equal(textQuestion('date','patient','','visitDate',null,{type:'date'}).value,'');
});
test('choice model retains options and the exact existing other-answer key',()=>{
 const m=choiceQuestion('QA','complaint','a','symptom',['অন্য','অন্যান্য','জানি না'],['অন্যান্য'],true,'hint','custom');
 assert.equal(m.other.key,'symptom:other');assert.equal(m.other.value,'custom');assert.deepEqual(m.current,['অন্যান্য']);
 assert.equal(choiceQuestion('QA','physical','','x',['A'],['A'],false,'','x').other,undefined);
});
test('choice state transition matches previous controller including exclusive abstentions',()=>{
 const previous=(value,option,many)=>{const a=['জানি না','প্রযোজ্য নয়','উত্তর দিতে চাই না','কোনো লক্ষণ নেই','বিশেষ কিছু নেই','বিশেষ পরিবর্তন নেই','বিশেষ অসুবিধা নেই','বিশেষ প্রভাব নেই','উপসর্গ নেই','পূর্বলক্ষণ নেই','স্বাভাবিক'];if(!many)return value.includes(option)?'':option;if(value.includes(option))return value.filter(x=>x!==option);if(a.some(x=>option===x||option.startsWith(x+' —')))return [option];return [...value.filter(x=>!a.some(y=>x===y||x.startsWith(y+' —'))),option];};
 const options=['A','B','অন্যান্য','জানি না','স্বাভাবিক — Normal','প্রযোজ্য নয়','বিশেষ পরিবর্তন নেই'];
 for(const value of [[],...options.map(x=>[x]),['A','B'],['A','জানি না']])for(const option of options)for(const many of [true,false])assert.deepEqual(nextChoice(value,option,many),previous(value,option,many));
});
test('followup form selection preserves preset, custom and legacy values',()=>{const opts=['৭ দিন পর','১৪ দিন পর'];assert.deepEqual(followUpView('','',opts),{custom:false,selected:''});assert.deepEqual(followUpView('৭ দিন পর','preset',opts),{custom:false,selected:'৭ দিন পর'});assert.deepEqual(followUpView('৪৫ দিন পর','',opts),{custom:true,selected:'Others'});assert.deepEqual(followUpView('','custom',opts),{custom:true,selected:'Others'});});
test('case field descriptors are rendered as React, lazy questions use the same bridge',()=>{const c=read('src/controllers/case-controller.ts');assert.match(c,/business\.choiceQuestion\(/);assert.match(c,/business\.textQuestion\(/);assert.match(c,/business\.nextChoice\(/);assert.match(c,/RogilipiCaseView\.markup\(host,content\)/);assert.match(read('src/form-template.tsx'),/<QuestionView key=\{key\} model=\{model\}/);assert.doesNotMatch(read('src/question-fields.tsx'),/dangerouslySetInnerHTML/);});
test('Clean Rx form uses escaped controller templates, React markup boundary and native field contracts',()=>{const c=read('src/controllers/rx-controller.ts');assert.match(c,/RogilipiRxView\.markup\(host,html\)/);for(const marker of ['data-profile-field','data-med-field="cleanRule"','data-rx-field="advice"','data-rx-field="followUp"','cleanSaveRule','cleanApplyRule','safe(combinedRule(m))'])assert.ok(c.includes(marker),marker);assert.match(c,/function validateInputChange/);assert.doesNotMatch(read('src/form-template.tsx'),/dangerouslySetInnerHTML=/);});
