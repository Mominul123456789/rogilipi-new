import React from 'react';
import {QuestionView} from './question-fields';
import type {QuestionModel} from './controllers/business';
// Convert the existing escaped, application-authored form schema into React elements.
// Native event delegation and data-* field identifiers deliberately remain unchanged.
const blocked=new Set(['script','iframe','object','embed','base','link','meta','style','template']);
const booleans=new Set(['disabled','multiple','required','hidden','open','readOnly','autoFocus','noValidate','formNoValidate','controls','loop','muted','playsInline','reversed','allowFullScreen']);
const names:Record<string,string>={class:'className',for:'htmlFor',tabindex:'tabIndex',readonly:'readOnly',autofocus:'autoFocus',autocomplete:'autoComplete',maxlength:'maxLength',minlength:'minLength',inputmode:'inputMode',colspan:'colSpan',rowspan:'rowSpan',novalidate:'noValidate',formnovalidate:'formNoValidate',contenteditable:'contentEditable',spellcheck:'spellCheck',acceptcharset:'acceptCharset',srcset:'srcSet',crossorigin:'crossOrigin',datetime:'dateTime',cellpadding:'cellPadding',cellspacing:'cellSpacing',frameborder:'frameBorder',allowfullscreen:'allowFullScreen'};
const voids=new Set(['area','br','col','hr','img','input','source','track','wbr','param']);
function styles(el:HTMLElement):React.CSSProperties {const result:Record<string,string>={};for(const name of Array.from(el.style)){const key=name.startsWith('--')?name:name.replace(/^-ms-/,'ms-').replace(/-([a-z])/g,(_,c:string)=>c.toUpperCase());result[key]=el.style.getPropertyValue(name);}return result;}
function safeUrl(value:string){return !/^(?:javascript:|vbscript:|data:(?:text\/html|application\/xhtml\+xml))/i.test(value.replace(/[\u0000-\u0020]/g,''));}
function nodeView(node:Node,key:string):React.ReactNode {
 if(node.nodeType===Node.TEXT_NODE)return node.textContent;
 if(node.nodeType!==Node.ELEMENT_NODE)return null;
 const el=node as HTMLElement,tag=el.localName;
 // Only the local controller emits these typed field descriptors. React renders the
 // values as text/defaultValue; the marker and its JSON never enter the live DOM.
 if(tag==='template'&&el.hasAttribute('data-rl-question')){
  const model=JSON.parse(el.getAttribute('data-rl-question')||'null') as QuestionModel;
  return <QuestionView key={key} model={model}/>;
 }
 if(blocked.has(tag))return null;
 const props:Record<string,unknown>={key};
 for(const attr of Array.from(el.attributes)){
  const n=attr.name.toLowerCase();if(n.startsWith('on')||n==='srcdoc'||n==='dangerouslysetinnerhtml'||n==='ref'||n==='key'||n==='is'||n==='selected'||n==='checked'||n==='value'&&['input','textarea','select'].includes(tag))continue;
  if(['href','src','action','formaction','xlink:href'].includes(n)&&!safeUrl(attr.value))continue;
  if(n==='style'){props.style=styles(el);continue;}
  const mapped=names[n]||n;props[mapped]=booleans.has(mapped)?true:attr.value;
 }
 if(tag==='input') {const input=el as HTMLInputElement;if(input.type!=='file'&&input.hasAttribute('value'))props.defaultValue=input.value;if(input.hasAttribute('checked'))props.defaultChecked=true;}
 if(tag==='textarea'){props.defaultValue=(el as HTMLTextAreaElement).value;return React.createElement(tag,props);}
 if(tag==='select'){const select=el as HTMLSelectElement;props.defaultValue=select.multiple?Array.from(select.selectedOptions,o=>o.value):select.value;}
 if(voids.has(tag))return React.createElement(tag,props);
 return React.createElement(tag,props,Array.from(el.childNodes,(child,i)=>nodeView(child,`${key}.${i}`)));
}
export function FormTemplate({html}:{html:string}) {
 const template=document.createElement('template');template.innerHTML=html;
 return Array.from(template.content.childNodes,(node,i)=>nodeView(node,String(i)));
}
