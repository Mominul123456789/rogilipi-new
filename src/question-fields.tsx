import React from 'react';
import type {QuestionField, ChoiceField, QuestionModel} from './controllers/business';
export function TextQuestion({model:m}:{model:QuestionField}){
 const attrs={'data-entry':'1','data-collection':m.collection,'data-id':m.id,'data-key':m.key,placeholder:m.placeholder,defaultValue:m.value};
 return <label className="input-field"><span>{m.label}</span>{m.hint&&<small>{m.hint}</small>}{m.rows?<textarea rows={m.rows} {...attrs}/>:<input type={m.type} {...attrs}/>}</label>;
}
export function ChoiceQuestion({model:m}:{model:ChoiceField}){
 return <div className="qgroup"><div className="qtitle">{m.title}</div>{m.hint&&<div className="qhint">{m.hint}</div>}<div className="chips">{m.options.map((v,i)=>{const picked=m.current.includes(v);return <button key={i} type="button" className={'chip'+(picked?' picked':'')} aria-pressed={picked} data-choice="1" data-collection={m.collection} data-id={m.id} data-key={m.key} data-many={m.many?'1':'0'} data-option={v}>{picked?'✓ ':''}{v}</button>;})}</div>{m.other&&<TextQuestion model={m.other}/>}</div>;
}
export function QuestionView({model}:{model:QuestionModel}){return model.kind==='field'?<TextQuestion model={model}/>:<ChoiceQuestion model={model}/>;}
