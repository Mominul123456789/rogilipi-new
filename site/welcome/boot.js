const refresh=()=>{document.getElementById('rl-case-start').href=navigator.onLine?'/case/':'/case/?offline=1';document.getElementById('connection').textContent=navigator.onLine?'● অনলাইন সংযোগ':'○ অফলাইন — সংযোগ ফিরে এলে কেস জমা দিন';};refresh();addEventListener('online',refresh);addEventListener('offline',refresh);if('serviceWorker' in navigator)navigator.serviceWorker.register('/service-worker.js',{scope:'/'}).catch(()=>{});

// Native PWA installation, with browser-menu fallback; no automatic install.
(()=>{
  const card=document.getElementById('rl-install-card');
  const button=document.getElementById('rl-install');
  const help=document.getElementById('rl-install-help');
  const status=document.getElementById('rl-install-status');
  if(!card||!button||!help||!status)return;
  const standalone=window.matchMedia('(display-mode: standalone)');
  const fullscreen=window.matchMedia('(display-mode: fullscreen)');
  const minimal=window.matchMedia('(display-mode: minimal-ui)');
  let pending=null,installed=false,busy=false;
  const inApp=()=>installed||standalone.matches||fullscreen.matches||minimal.matches||navigator.standalone===true;
  const showHelp=(open)=>{help.hidden=!open;button.setAttribute('aria-expanded',String(open));};
  const render=()=>{card.hidden=inApp();button.disabled=busy;};
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();if(inApp())return;pending=event;showHelp(false);status.textContent='';render();});
  window.addEventListener('appinstalled',()=>{installed=true;pending=null;showHelp(false);status.textContent='';render();});
  for(const mode of [standalone,fullscreen,minimal]){if(mode.addEventListener)mode.addEventListener('change',render);else if(mode.addListener)mode.addListener(render);}
  button.addEventListener('click',async()=>{
    if(inApp()||busy)return;
    if(!pending){showHelp(help.hidden);return;}
    const request=pending;pending=null;busy=true;showHelp(false);status.textContent='';render();
    try{await request.prompt();const choice=await request.userChoice;
      if(!inApp())status.textContent=choice?.outcome==='accepted'?'ইনস্টলেশনের অনুরোধ গৃহীত হয়েছে।':'ইনস্টল বাতিল হয়েছে। চাইলে আবার চেষ্টা করুন।';
    }catch{if(!inApp()){status.textContent='সরাসরি ইনস্টল উইন্ডো খোলা যায়নি। নিচের পদ্ধতি ব্যবহার করুন।';showHelp(true);}}
    finally{busy=false;render();}
  });
  render();
})();
