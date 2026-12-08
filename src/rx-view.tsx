import React from 'react';
import {launchAI} from './ai-dialog';
import {providers} from './smart-ai';
import {RxShell} from './rx-shell';
import {HistoryPanel,type HistoryModel} from './rx-history';
import {ProfileFields,SavedRules,AdviceFields,type Profile,type Rule,type Advice} from './rx-fields';
import * as business from './controllers/business';
import {FormTemplate} from './form-template';
import {paint,markup,dispose} from './region';
type Medicine={serial:string;name:string;type:string;dose:string;date:string;draft:boolean};
type Note={serial:string;date:string;draft:boolean;advice:string;followUp:string};
function Tabs({active}:{active:string}){return [{id:'case',icon:'▤',label:'রোগিলিপি'},{id:'rx',icon:'✎',label:'প্রেসক্রিপশন'},{id:'history',icon:'⌕',label:'রোগী খুঁজুন'}].map(t=><button key={t.id} type="button" className={'tab'+(active===t.id?' active':'')} data-tab={t.id} aria-current={active===t.id?'page':undefined}><span>{t.icon}</span> {t.label}</button>);}
function Medicines({rows}:{rows:Medicine[]}){return rows.length?rows.map((m,i)=><div className="rx-med" key={i}><span className="rx-med-num">{m.serial}</span><div><div className="rx-med-name">{m.name} <small style={{fontWeight:400,color:'#748678'}}>({m.type})</small></div><div className="rx-med-instruction">{m.dose}{m.date?' · তারিখ: '+m.date:''}{m.draft?' · [নতুন খসড়া]':''}</div></div></div>):<div className="empty" style={{padding:18,fontSize:11}}>নতুন ওষুধ যুক্ত করলে এখানে দেখা যাবে।</div>;}
function Notes({rows}:{rows:Note[]}){return rows.length?[<h3 key="title">পরামর্শ ও ফলোআপ — ধারাবাহিক রেকর্ড</h3>,...rows.map((v,i)=><div key={i} className="sheet-case-row"><b>{v.serial}. {v.date}{v.draft?' (খসড়া)':''}</b><span>{v.advice?'পরামর্শ: '+v.advice:''}{v.advice&&v.followUp?' · ':''}{v.followUp?'পরবর্তী সাক্ষাৎ: '+v.followUp:''}</span></div>)]:null;}
type Analysis={ready:boolean;open:boolean;content:string;actions:boolean};
function AnalysisPanel({a}:{a:Analysis}){return <section className="card soft master-analysis-panel"><button type="button" className="button button-green master-analyze" data-action="runRxAutoMedicine" aria-expanded={a.open} aria-controls="rxAutoMedicineResults" disabled={!a.ready}>ANALYZE <span aria-hidden="true">{a.open?'⌃':'⌄'}</span></button><div className="action-row" style={{marginTop:10}}>{Object.entries(providers).map(([key,p])=><button key={key} className="button button-line" type="button" data-action="smartAI" data-provider={key}>{p.name}</button>)}</div><div id="rxAutoMedicineResults" aria-live="polite" hidden={!a.open}>{a.open&&<div style={{display:'contents'}} ><FormTemplate html={a.content}/></div>}{a.open&&a.actions&&<div className="master-actions"><button type="button" className="button button-line" data-action="closeRxAnalysis">বন্ধ করুন</button><button type="button" className="button button-line" data-action="deleteRxAnalysis">ডিলিট</button></div>}</div></section>;}
function MedicineMenu({names,favorites,medId,count,total}:{names:string[];favorites:string[];medId:string;count:string;total:string}){return <><div className="remedy-count">{count}টি মিলেছে · মোট {total}টি ওষুধ</div>{names.length?names.map((name,i)=><button key={i} type="button" role="option" data-action="chooseMedicine" data-id={medId} data-name={name}>{favorites.includes(name)?'★ ':''}{name}</button>):<div className="remedy-empty">তালিকায় নেই—ওষুধের নাম নিজে লিখতে পারবেন।</div>}</>;}
const view={business,markup,dispose,launchAI,
 history(host:HTMLElement,model:HistoryModel){paint(host,r=><HistoryPanel key={r} model={model}/>);},
 profile(host:HTMLElement,profile:Profile){paint(host,r=><ProfileFields key={r} profile={profile}/>);},
 rules(host:HTMLElement,rules:Rule[]){paint(host,r=><SavedRules key={r} rules={rules}/>);},
 advice(host:HTMLElement,model:Advice){paint(host,r=><AdviceFields key={r} model={model}/>);},
 shell(){const host=document.createElement('div');host.id='rl-rx-shell';host.style.display='contents';document.body.replaceChildren(host);paint(host,()=> <RxShell/>);},
 menu(host:HTMLElement,names:string[],favorites:string[],medId:string,count:string,total:string){paint(host,r=><MedicineMenu key={r} names={names} favorites={favorites} medId={medId} count={count} total={total}/>);},tabs(host:HTMLElement,active:string){paint(host,()=> <Tabs active={active}/>);},medicines(host:HTMLElement,rows:Medicine[]){paint(host,()=> <Medicines rows={rows}/>);},notes(host:HTMLElement,rows:Note[]){paint(host,()=> <Notes rows={rows}/>);},analysis(host:HTMLElement,a:Analysis){paint(host,()=> <AnalysisPanel a={a}/>);}};
(window as unknown as {RogilipiRxView:typeof view}).RogilipiRxView=view;
