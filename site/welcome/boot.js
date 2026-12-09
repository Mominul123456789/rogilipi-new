// Register install events before React loads. The same state drives the static
// fallback and the React welcome screen; no install is triggered automatically.
(()=>{
  const standalone=window.matchMedia('(display-mode: standalone)');
  const fullscreen=window.matchMedia('(display-mode: fullscreen)');
  const minimal=window.matchMedia('(display-mode: minimal-ui)');
  let pending=null,installed=false;
  const inApp=()=>installed||standalone.matches||fullscreen.matches||minimal.matches||navigator.standalone===true;
  let state={online:navigator.onLine,inApp:inApp(),busy:false,help:false,status:''};
  const listeners=new Set();
  const subscribe=fn=>{listeners.add(fn);return ()=>listeners.delete(fn);};
  const update=(patch={})=>{state={...state,...patch,online:navigator.onLine,inApp:inApp()};for(const fn of listeners)fn();};
  window.addEventListener('online',()=>update());window.addEventListener('offline',()=>update());
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();if(inApp())return;pending=event;update({help:false,status:''});});
  window.addEventListener('appinstalled',()=>{installed=true;pending=null;update({help:false,status:''});});
  for(const mode of [standalone,fullscreen,minimal]){const refresh=()=>update();if(mode.addEventListener)mode.addEventListener('change',refresh);else if(mode.addListener)mode.addListener(refresh);}
  async function install(){
    if(inApp()||state.busy)return;
    if(!pending){update({help:!state.help});return;}
    const request=pending;pending=null;update({busy:true,help:false,status:''});
    try{await request.prompt();const choice=await request.userChoice;
      if(!inApp())update({status:choice?.outcome==='accepted'?'ইনস্টলেশনের অনুরোধ গৃহীত হয়েছে।':'ইনস্টল বাতিল হয়েছে। চাইলে আবার চেষ্টা করুন।'});
    }catch{if(!inApp())update({status:'সরাসরি ইনস্টল উইন্ডো খোলা যায়নি। নিচের পদ্ধতি ব্যবহার করুন।',help:true});}
    finally{update({busy:false});}
  }
  // Static fallback remains functional if the React bundle cannot load.
  const link=document.getElementById('rl-case-start'),connection=document.getElementById('connection'),card=document.getElementById('rl-install-card'),button=document.getElementById('rl-install'),help=document.getElementById('rl-install-help'),status=document.getElementById('rl-install-status');
  const render=()=>{if(link)link.href=state.online?'/case/':'/case/?offline=1';if(connection)connection.textContent=state.online?'● অনলাইন সংযোগ':'○ অফলাইন — সংযোগ ফিরে এলে কেস জমা দিন';if(card)card.hidden=state.inApp;if(button){button.disabled=state.busy;button.setAttribute('aria-expanded',String(state.help));}if(help)help.hidden=!state.help;if(status)status.textContent=state.status;};
  const stop=subscribe(render);button?.addEventListener('click',install);render();
  window.RogilipiWelcome={subscribe,getSnapshot:()=>state,install,takeOver(){stop();button?.removeEventListener?.('click',install);}};
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/service-worker.js',{scope:'/'}).catch(()=>{});
})();
