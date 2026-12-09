/** Strictly typed, framework-independent business functions shared by React controllers. */
export type Answer = string | string[];
export type Answers = Record<string,Answer>;
export interface Patient {name?:string; patientId?:string; opening?:string}
export interface CaseValidation {patient:Patient; selected:readonly string[]; publicCase:boolean; answerCount:number}
export function validateIdentity(patient:Patient,publicCase:boolean):string|null {
 return !patient.name?.trim()&&(publicCase||!patient.patientId?.trim())?'কেস জমার আগে রোগীর নাম লিখুন।':null;
}
export function validateComplaint(patient:Patient,selected:readonly string[]):string|null {
 return !selected.length&&!String(patient.opening||'').trim()?'প্রধান অভিযোগ বা সমস্যা নির্বাচন করুন।':null;
}
export function validateAnswerCount(count:number):string|null {return count<1?'অন্তত একটি কেস টেকিং প্রশ্নের উত্তর দিন।':null;}
export interface RxRecord {id:string;caseWorking?:{patientId?:string}|null;date?:string}
export function duplicatePatient<T extends RxRecord>(records:readonly T[],state:T):T|undefined {
 const id=state.caseWorking?.patientId?.trim().toLowerCase();return records.find(r=>r.id!==state.id&&!!id&&r.caseWorking?.patientId?.trim().toLowerCase()===id);
}
export function upsertRecord<T extends RxRecord>(records:readonly T[],row:T):T[]{return [row,...records.filter(r=>r.id!==row.id)];}
export function assignAnswer(container:Answers,key:string,value:string):void {container[key]=value;}
export function readJson<T>(storage:Pick<Storage,'getItem'>,key:string,fallback:T):T {try{const raw=storage.getItem(key);return raw?JSON.parse(raw) as T:fallback;}catch{return fallback;}}
export function writeJson(storage:Pick<Storage,'setItem'>,key:string,value:unknown):boolean {try{storage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
export interface SharedSnapshot {
 patient:Record<string,unknown>;selected:string[];customConditions:Record<string,string>;
 complaints:Record<string,unknown>;physical:Record<string,unknown>;menstrual:Record<string,unknown>;mental:Record<string,unknown>;
 generalModules:string[];hybrid:{answers:Record<string,unknown>;conversation?:{messages?:unknown[]}|null};
}
export function publicPayload(requestId:string,full:SharedSnapshot,selectedNames:string[],questionLabels:Record<string,string>){
 const {patient,selected,customConditions,complaints,physical,menstrual,mental,generalModules}=full;
 const conversation=full.hybrid.conversation;
 return {requestId,consent:true,version:'shared-case-v1',snapshot:{patient,selected,customConditions,complaints,physical,menstrual,mental,generalModules,hybrid:{answers:full.hybrid.answers,conversation:conversation?{messages:conversation.messages}:null}},labels:{selected:selectedNames,questions:questionLabels}};
}

export function hasMeaningfulAnswer(value:unknown):boolean {
 if(Array.isArray(value))return value.some(hasMeaningfulAnswer);
 if(value && typeof value==='object')return Object.values(value).some(hasMeaningfulAnswer);
 return String(value??'').trim().length>0;
}
export function countMeaningfulAnswers(opening:unknown,groups:readonly unknown[]):number {
 let count=String(opening||'').trim()?1:0;
 for(const group of groups)if(group&&typeof group==='object')count+=Object.values(group).filter(hasMeaningfulAnswer).length;
 return count;
}
export function toggleSelection<T>(values:readonly T[],value:T,checked:boolean):T[]{return checked?[...new Set([...values,value])]:values.filter(v=>v!==value);}
export function normalizeMedicineField(field:string,value:string):string {
 const digits:Record<string,string>={'১':'1','২':'2','৩':'3'};
 return ['morning','noon','night'].includes(field)?value.replace(/[১২৩]/g,c=>digits[c]):value;
}
export function followUpPatch(field:string,value:string):Record<string,string>{
 if(field==='followUpChoice')return {followUpMode:value==='Others'?'custom':'preset',followUp:value==='Others'?'':value};
 return field==='followUp'?{followUp:value,followUpMode:'custom'}:{[field]:value};
}

export interface QuestionAddress {collection:string;id:string;key:string}
export interface QuestionField extends QuestionAddress {kind:'field';label:string;value:string;placeholder:string;type:string;rows:number;hint:string}
export interface ChoiceField extends QuestionAddress {kind:'choice';title:string;options:string[];current:string[];many:boolean;hint:string;other?:QuestionField}
export type QuestionModel=QuestionField|ChoiceField;
export function textQuestion(label:string,collection:string,id:string,key:string,value:unknown,options:{placeholder?:string;type?:string;rows?:number;hint?:string}={}):QuestionField {
 return {kind:'field',label,collection,id,key,value:String(value??''),placeholder:options.placeholder??'',type:options.type??'text',rows:options.rows??0,hint:options.hint??''};
}
export function choiceQuestion(title:string,collection:string,id:string,key:string,options:string[],current:string[],many:boolean,hint:string,otherValue:unknown,otherHandled=false):ChoiceField {
 return {kind:'choice',title,collection,id,key,options,current,many,hint,...(!otherHandled&&current.some(v=>/^(?:অন্যান্য|অন্য|Other)(?:$|[\s/—:(])/i.test(v))?{other:textQuestion('নিজের ভাষায় অন্য উত্তর',collection,id,key+':other',otherValue,{rows:3,placeholder:'রোগীর নিজের ভাষায় বিস্তারিত লিখুন'})}:{})};
}
const abstentions=['জানি না','প্রযোজ্য নয়','উত্তর দিতে চাই না','কোনো লক্ষণ নেই','বিশেষ কিছু নেই','বিশেষ পরিবর্তন নেই','বিশেষ অসুবিধা নেই','বিশেষ প্রভাব নেই','উপসর্গ নেই','পূর্বলক্ষণ নেই','স্বাভাবিক'];
const abstains=(value:string)=>abstentions.some(x=>value===x||value.startsWith(x+' —'));
export function nextChoice(value:readonly string[],option:string,many:boolean):Answer {
 if(!many)return value.includes(option)?'':option;
 if(value.includes(option))return value.filter(x=>x!==option);
 if(abstains(option))return [option];
 return [...value.filter(x=>!abstains(x)),option];
}
export function followUpView(value:string,mode:string,options:readonly string[]){const custom=mode==='custom'||!!(value&&!options.includes(value));return {custom,selected:custom?'Others':value};}
