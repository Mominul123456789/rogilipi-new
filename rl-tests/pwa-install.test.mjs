import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const boot=readFileSync(new URL('../site/welcome/boot.js',import.meta.url),'utf8');
function fixture({standalone=false,ios=false}={}){
 const handlers={},nodes={},modes=[];
 for(const id of ['rl-case-start','connection','rl-install-card','rl-install','rl-install-help','rl-install-status'])nodes[id]={hidden:id.endsWith('help')||id.endsWith('card'),textContent:'',attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,v){this[k]=v;}};
 const window={addEventListener(k,v){handlers[k]=v;},matchMedia(q){const m={matches:standalone&&q.includes('standalone'),addEventListener(k,v){this[k]=v;}};modes.push(m);return m;}};
 runInNewContext(boot,{window,document:{getElementById:k=>nodes[k]},navigator:{onLine:true,standalone:ios},addEventListener:window.addEventListener});
 return {handlers,nodes,modes,button:nodes['rl-install'],card:nodes['rl-install-card'],help:nodes['rl-install-help'],status:nodes['rl-install-status']};
}
test('install button offers browser menu fallback without a native prompt',async()=>{const f=fixture();assert.equal(f.card.hidden,false);assert.equal(f.help.hidden,true);await f.button.click();assert.equal(f.help.hidden,false);assert.equal(f.button.attributes['aria-expanded'],'true');await f.button.click();assert.equal(f.help.hidden,true);});
test('native install prompt runs only on click, one time, then hides on appinstalled',async()=>{const f=fixture();let prompts=0,prevented=0;f.handlers.beforeinstallprompt({preventDefault(){prevented++;},async prompt(){prompts++;},userChoice:Promise.resolve({outcome:'accepted'})});assert.equal(prevented,1);assert.equal(prompts,0);await f.button.click();assert.equal(prompts,1);assert.match(f.status.textContent,/গৃহীত/);await f.button.click();assert.equal(prompts,1);f.handlers.appinstalled();assert.equal(f.card.hidden,true);});
test('dismissed and failed prompts do not falsely report installation',async()=>{const f=fixture();f.handlers.beforeinstallprompt({preventDefault(){},async prompt(){},userChoice:Promise.resolve({outcome:'dismissed'})});await f.button.click();assert.match(f.status.textContent,/বাতিল/);assert.equal(f.card.hidden,false);f.handlers.beforeinstallprompt({preventDefault(){},async prompt(){throw Error('unavailable');}});await f.button.click();assert.equal(f.help.hidden,false);assert.equal(f.button.disabled,false);});
test('standalone or iOS home-screen app hides install card',()=>{assert.equal(fixture({standalone:true}).card.hidden,true);assert.equal(fixture({ios:true}).card.hidden,true);const f=fixture();f.modes[0].matches=true;f.modes[0].change();assert.equal(f.card.hidden,true);});
test('manifest identity and app entry remain unchanged; updated shell files pre-cached',()=>{const root=new URL('../',import.meta.url);const manifest=JSON.parse(readFileSync(new URL('site/pwa/manifest.webmanifest',root),'utf8'));assert.equal(manifest.id,'/case/');assert.equal(manifest.start_url,'/welcome/');assert.equal(manifest.scope,'/');assert.equal(manifest.display,'standalone');const sw=readFileSync(new URL('site/service-worker.js',root),'utf8');assert.match(sw,/rogilipi-public-shell-v5-install1/);for(const file of ['/welcome/','/welcome/boot.js','/welcome/style.css'])assert.ok(sw.includes(JSON.stringify(file)));});
