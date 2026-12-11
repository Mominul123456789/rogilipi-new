import React, {useEffect,useState, type FormEvent} from 'react';
import {createRoot} from 'react-dom/client';
import {queueDialog} from './offline-queue-ui';
import {mountWelcome} from './welcome';
const publicCase = document.querySelector<HTMLMetaElement>('meta[name="rl-case-mode"]')?.content === 'public';
const path = location.pathname;
const active = path.includes('/case/')?'case':'prescription';
async function post(action:string,body:Record<string,unknown>={}){const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});const d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||'অনুরোধ সম্পন্ন হয়নি');return d;}
function Navigation(){
 async function logout(e:React.MouseEvent<HTMLAnchorElement>){e.preventDefault();try{await post('logout');location.replace('/login/');}catch{alert('লগআউট হয়নি।');}}
 return <nav className="v10-global-bar" aria-label="রোগীলিপি প্রধান নেভিগেশন"><a href={publicCase?'/welcome/':'/'} className="v10-brand rl-clinic-brand">ডা. মমিন'স হোমিওপ্যাথি</a><div className="v10-nav-links">{publicCase?<><a href="/case/" aria-current="page">▤ কেস টেকিং</a><a href="/login/?resume=1">Admin Login</a><button type="button" onClick={()=>void queueDialog()}>অপেক্ষমাণ কেস</button></>:<><a href="/">⌂ হোম</a><a href="/case/" aria-current={active==='case'?'page':undefined}>▤ কেস টেকিং</a><a href="/prescription/" aria-current={active==='prescription'?'page':undefined}>✎ প্রেসক্রিপশন</a><a href="/offline-doctor/">Offline Doctor</a><a href="/login/" id="rlLogout" onClick={logout}>লগআউট</a></>}</div></nav>;
}
const query=new URLSearchParams(location.search);
(window as Window & {RogilipiOfflineQueue?:{save:(payload:unknown)=>Promise<boolean>}}).RogilipiOfflineQueue={save:queueDialog};
document.getElementById('rl-open-queue')?.addEventListener('click',()=>void queueDialog());
mountWelcome();
const fragment=new URLSearchParams(location.hash.slice(1));
const recoveryHash=fragment.get('token_hash')||'';
const recoveryType=fragment.get('type')==='recovery';
if(recoveryHash&&recoveryType) history.replaceState(null,'',location.pathname);
function Login(){const [busy,setBusy]=useState(false),[status,setStatus]=useState(''),[visible,setVisible]=useState(false),[mode,setMode]=useState<'login'|'recover'|'reset'>(recoveryHash&&recoveryType?'reset':'login');
 useEffect(()=>{if(query.get('resume')==='1'&&mode==='login'){setBusy(true);post('session').then(()=>location.replace('/')).catch(()=>setStatus('সেশনের মেয়াদ শেষ। আবার লগইন করুন।')).finally(()=>setBusy(false));}},[]);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(busy)return;const form=e.currentTarget;const values=Object.fromEntries(new FormData(form));setBusy(true);setStatus('');try{if(mode==='recover'){await post('recover',{email:values.email});setStatus('ইমেইলটি নিবন্ধিত হলে রিকভারি লিংক পাঠানো হবে।');}else if(mode==='reset'){if(values.password!==values.confirm)throw Error('দুটি পাসওয়ার্ড এক নয়');await post('reset-password',{tokenHash:recoveryHash,password:values.password});setMode('login');setStatus('পাসওয়ার্ড পরিবর্তন হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।');}else{await post('login',{...values,remember:values.remember==='on'});location.replace('/');}form.reset();}catch(error){setStatus(error instanceof Error?error.message:'অনুরোধ সম্পন্ন হয়নি');}finally{setBusy(false);}}
 return <><header><span className="rl-login-mark" aria-hidden="true">✚</span><strong>ডা. মমিন’স হোমিওপ্যাথি</strong><small>রোগীলিপি · চিকিৎসকের প্রবেশ</small></header><main><section><h2>{mode==='recover'?'পাসওয়ার্ড রিকভারি':mode==='reset'?'নতুন পাসওয়ার্ড':'স্বাগতম, চিকিৎসক'}</h2><form key={mode} id="login" onSubmit={submit}>{mode!=='reset'&&<label>ইমেইল<input name="email" type="email" autoComplete="username" required/></label>}{mode!=='recover'&&<><label>পাসওয়ার্ড<input name="password" type={visible?'text':'password'} autoComplete={mode==='reset'?'new-password':'current-password'} minLength={mode==='reset'?12:undefined} required/></label><button type="button" className="password-toggle" aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?'◉ পাসওয়ার্ড লুকান':'◉ পাসওয়ার্ড দেখুন'}</button></>}{mode==='reset'&&<label>আবার লিখুন<input name="confirm" type={visible?'text':'password'} autoComplete="new-password" minLength={12} required/></label>}{mode==='login'&&<label><input name="remember" type="checkbox" defaultChecked/> এই ব্যক্তিগত ডিভাইসে ৭ দিন লগইন রাখুন</label>}<button disabled={busy}>{busy?'অপেক্ষা করুন…':mode==='login'?'লগইন':mode==='recover'?'রিকভারি লিংক পাঠান':'পাসওয়ার্ড পরিবর্তন'}</button></form><p id="status" role="status">{status}</p>{mode!=='reset'&&<button type="button" className="password-toggle" onClick={()=>{setMode(mode==='login'?'recover':'login');setStatus('');setVisible(false);}}>{mode==='login'?'পাসওয়ার্ড ভুলে গেছেন?':'লগইনে ফিরুন'}</button>}<p><a href="/welcome/">হোম</a> · <a href="/case/">Case Taking</a></p></section></main></>;
}
const login=document.getElementById('react-login');if(login)createRoot(login).render(<Login/>);
const nav=document.getElementById('react-nav');if(nav)createRoot(nav).render(<Navigation/>);
if(!publicCase&&!login&&!path.startsWith('/welcome/')){const renew=()=>{if(!navigator.onLine)return;const refresh=async()=>{await post('session');};if(navigator.locks)void navigator.locks.request('rl-admin-session',{ifAvailable:true},lock=>lock?refresh():Promise.resolve()).catch(()=>{});else void refresh().catch(()=>{});};renew();window.setInterval(renew,4*60*1000);window.addEventListener('online',renew);}
if('serviceWorker' in navigator && (publicCase||login)) navigator.serviceWorker.register('/service-worker.js',{scope:'/'}).catch(()=>{});
