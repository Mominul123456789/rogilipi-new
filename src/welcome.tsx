import React,{useEffect,useState,useSyncExternalStore} from 'react';
import {createRoot} from 'react-dom/client';
import {getMeta} from './storage/doctor-vault';

type WelcomeState={online:boolean;inApp:boolean;busy:boolean;help:boolean;status:string};
type WelcomeStore={subscribe:(listener:()=>void)=>()=>void;getSnapshot:()=>WelcomeState;install:()=>Promise<void>;takeOver:()=>void};
export function Welcome({store}:{store:WelcomeStore}){
 const s=useSyncExternalStore(store.subscribe,store.getSnapshot);
 const [enrolled,setEnrolled]=useState(false);
 // Marker affects shortcut visibility only; the vault independently checks its grant and passphrase.
 useEffect(()=>{let alive=true;void getMeta().then(meta=>{if(alive)setEnrolled(!!meta);}).catch(()=>{if(alive)setEnrolled(false);});return()=>{alive=false;};},[]);
 return <main><header><h1>ডা. মমিন’স হোমিওপ্যাথি</h1><img src="/pwa/icon-192.png" alt="রোগীলিপি" width={104} height={104}/><p>রোগীলিপি · Smart Homeopathic Case Taking &amp; Analysis Platform</p><span id="connection" role="status">{s.online?'● অনলাইন সংযোগ':'○ অফলাইন — সংযোগ ফিরে এলে কেস জমা দিন'}</span></header>
 <section aria-label="কাজ শুরু করুন"><a id="rl-case-start" className="primary" href={s.online?'/case/':'/case/?offline=1'}><img className="case-art" src="/assets/case-hero.webp" alt=""/><div><strong>রোগীর কেস টেকিং শুরু করুন</strong><small>১৯০টি রোগ অথবা নিজের রোগের নাম লিখুন</small></div><span aria-hidden="true">›</span></a>
 <a className="secondary" href="/login/?resume=1"><img className="doctor-art" src="/assets/doctor-3d.webp" alt=""/><div><strong>চিকিৎসকের লগইন</strong><small>Case Review · Prescription · Inbox</small></div><span aria-hidden="true">›</span></a>
 <a id="rl-local-doctor" className="secondary" href="/offline-doctor/" hidden={!enrolled}><span className="doctor-art" aria-hidden="true">✚</span><div><strong>অফলাইন চেম্বার</strong><small>ইন্টারনেট ছাড়াই চিকিৎসকের কার্যক্রম</small></div><span aria-hidden="true">›</span></a>
 <div className="install-card" id="rl-install-card" hidden={s.inApp}><button id="rl-install" type="button" aria-controls="rl-install-help" aria-expanded={s.help} disabled={s.busy} onClick={()=>void store.install()}><img className="install-icon" src="/assets/install-3d.webp" alt=""/><span><strong>অ্যাপ ইনস্টল করুন</strong><small>Play Store ছাড়াই</small><span className="install-cta">এখনই ইনস্টল করুন ›</span></span></button><div id="rl-install-help" hidden={!s.help}><p>Chrome-এর ⋮ মেনু থেকে <b>Install app</b> অথবা <b>Add to Home screen</b> নির্বাচন করুন। iPhone/iPad-এ Safari-এর Share মেনু থেকে Add to Home Screen নির্বাচন করুন। অপশন না থাকলে পূর্ণাঙ্গ ব্রাউজারে ওয়েবসাইট খুলুন।</p></div><p id="rl-install-status" role="status" aria-live="polite">{s.status}</p></div></section><footer>ডা. মমিন’স হোমিওপ্যাথি · Powered by রোগীলিপি</footer></main>;
}
export function mountWelcome(){const root=document.getElementById('react-welcome');const store=(window as Window&{RogilipiWelcome?:WelcomeStore}).RogilipiWelcome;if(!root||!store)return;store.takeOver();createRoot(root).render(<Welcome store={store}/>);}
