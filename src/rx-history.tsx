import React from 'react';
import {FormTemplate} from './form-template';
export interface HistoryRow {key:string;name:string;short:string;age:string;phone:string;address:string;completed:boolean;date:string;medicineCount:string|null;action:'loadRecord'|'v9OpenInbox';id:string}
export interface HistoryModel {totalPatients:string;inboxHtml:string;open:boolean;filter:string;status:string;sort:string;total:string;rows:HistoryRow[];pagerHtml:string;deleted:{id:string;title:string}[]}
// The inbox and pagination retain their current markup boundary; all search fields,
// patient rows and the Rx recycle bin are direct JSX with native event contracts.
export function HistoryPanel({model:m}:{model:HistoryModel}){return <>
 <button className="button button-line" data-tab="rx">← প্রেসক্রিপশনে ফিরুন</button>
 <div className="pane-head"><div><h2>রোগী খুঁজুন</h2><p>একজন রোগীর একটি স্থায়ী Prescription Page; সব তারিখের চিকিৎসা একই রেকর্ডে থাকবে।</p></div><span className="pill">{m.totalPatients} জন রোগী</span></div>
 <FormTemplate html={m.inboxHtml}/>
 <details className="card soft v10-search-accordion" id="patientSearchAccordion" open={m.open}><summary>⌕ রোগী খুঁজুন — নাম / ID / মোবাইল / রোগ</summary><div className="v10-search-body">
 <label className="field">সব রোগীর রেকর্ডে খুঁজুন<input id="historySearch" type="search" defaultValue={m.filter} placeholder="নাম / মোবাইল / রোগ / ID / ঠিকানা" autoComplete="off"/></label>
 <div className="v1024-filters"><label className="field">অবস্থা<select id="patientStatusFilter" defaultValue={m.status}><option value="all">সব রোগী</option><option value="active">চলমান</option><option value="completed">সম্পন্ন</option></select></label><label className="field">সাজান<select id="patientSort" defaultValue={m.sort}><option value="newest">সর্বশেষ আগে</option><option value="oldest">পুরোনো আগে</option></select></label></div>
 <div className="action-row" style={{marginTop:11}}><button className="button button-small button-line" data-action="exportBackup">↓ ব্যাকআপ</button><button className="button button-small button-line" data-action="importBackup">↑ ব্যাকআপ আনুন</button></div><small className="v1024-result-summary">মোট {m.total} জন মিলেছে · প্রতি পৃষ্ঠায় সর্বোচ্চ ১০ জন</small>
 <div className="history-list">{m.rows.length?m.rows.map(r=><div className="history-item" key={r.key}><div><strong>{r.name}</strong><small>{r.short&&<><b className="v1024-short-id">{r.short}</b> · </>}{r.age} · {r.phone} · {r.address}</small><small>{r.completed?'✓ Completed':'● চলমান'} · সর্বশেষ {r.date}{r.medicineCount!==null?' · '+r.medicineCount+'টি ওষুধ':''}</small></div><div className="history-actions">{r.short&&<button data-action="copySmartId" data-id={r.short} aria-label="Smart ID কপি">⧉ ID কপি</button>}<button data-action={r.action} data-id={r.id}>খুলুন</button></div></div>):<div className="empty"><strong>কোনো রোগী পাওয়া যায়নি</strong><small>নাম, ID বা মোবাইল দিয়ে আবার খুঁজুন।</small></div>}</div><FormTemplate html={m.pagerHtml}/></div></details>
 {m.deleted.length>0&&<details className="card soft" style={{marginTop:14}}><summary>Recycle Bin — {m.deleted.length}টি</summary><div className="history-list">{m.deleted.map(r=><div className="history-item" key={r.id}><strong>{r.title}</strong><button data-action="restoreRx" data-id={r.id}>↶ ফিরিয়ে আনুন</button></div>)}</div></details>}
 </>;}
