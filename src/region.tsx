import React from 'react';
import {FormTemplate} from './form-template';
import {createRoot, type Root} from 'react-dom/client';
import {flushSync} from 'react-dom';
// The legacy controllers use synchronous DOM reads and delegated native events.
// Each redraw deliberately recreates the old HTML subtree, as innerHTML did.
const roots=new WeakMap<HTMLElement,{root:Root,revision:number}>();
export function paint(host:HTMLElement|null,view:(revision:number)=>React.ReactNode){
 if(!host)return;
 let entry=roots.get(host);
 if(!entry){entry={root:createRoot(host),revision:0};roots.set(host,entry);}
 for(const child of Array.from(host.querySelectorAll<HTMLElement>('[data-rl-react="true"]')).reverse())dispose(child);
 const rev=++entry.revision;
 flushSync(()=>entry!.root.render(view(rev)));
 host.dataset.rlReact='true';
}
export function dispose(host:HTMLElement|null){if(!host)return;const entry=roots.get(host);if(entry){for(const child of Array.from(host.querySelectorAll<HTMLElement>('[data-rl-react="true"]')).reverse())dispose(child);flushSync(()=>entry.root.unmount());roots.delete(host);delete host.dataset.rlReact;}}
// Transitional boundary for already escaped, application-generated templates only.
// Do not pass raw patient data or network HTML. React owns the wrapper, old code
// may update its descendants (report preview, medicine suggestions, etc.).
export function markup(host:HTMLElement|null,html:string){
 if(!host)return;
 if(roots.has(host))for(const n of Array.from(host.childNodes))if(!(n instanceof HTMLElement&&n.dataset.rlMarkup==='true')){if(n instanceof HTMLElement){for(const child of Array.from(n.querySelectorAll<HTMLElement>('[data-rl-react="true"]')).reverse())dispose(child);dispose(n);}n.remove();}
 paint(host,rev=><div key={rev} data-rl-markup="true" style={{display:'contents'}} ><FormTemplate html={html}/></div>);
}
