(() => {
  'use strict';
  const publicCase = document.querySelector('meta[name="rl-case-mode"]')?.content === 'public';
  const path = location.pathname;
  const active = path.includes('/case/') ? 'case' : path.includes('/book-library/') ? 'knowledge' : 'prescription';
  const el = document.createElement('nav');
  el.className = 'v10-global-bar';
  el.setAttribute('aria-label','রোগীলিপি প্রধান নেভিগেশন');
  el.innerHTML = `<a href="/" class="v10-brand">✚ রোগীলিপি</a>
    <div class="v10-nav-links"><a href="/">⌂ হোম</a><a href="/case/" ${active==='case'?'aria-current="page"':''}>▤ কেস টেকিং</a>
    <a href="/prescription/" ${active==='prescription'?'aria-current="page"':''}>✎ প্রেসক্রিপশন</a><a href="/book-library/" ${active==='knowledge'?'aria-current="page"':''}>📚 Knowledge</a><a href="/admin/">Online Inbox</a><a href="/login/" id="rlLogout">লগআউট</a></div>`;
  if(publicCase)el.innerHTML='<a href="/case/" class="v10-brand">✚ রোগীলিপি</a><div class="v10-nav-links"><a href="/case/" aria-current="page">▤ কেস টেকিং</a><a href="/login/">Admin Login</a></div>';
  const css = document.createElement('style');
  css.textContent = `.v10-global-bar{box-sizing:border-box;min-height:56px;background:#092f27;color:#e8fff0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:8px clamp(12px,3vw,30px);font:500 14px/1.3 system-ui,'Hind Siliguri',sans-serif;position:relative;z-index:100;box-shadow:0 3px 10px #08291e22}.v10-global-bar *{box-sizing:border-box}.v10-global-bar a{color:inherit;text-decoration:none!important;white-space:nowrap;cursor:pointer}.v10-global-bar .v10-brand{font-size:17px;font-weight:800}.v10-global-bar .v10-brand b{font-size:11px;background:#ecb96b;color:#243e30;border-radius:50px;padding:3px 6px;margin-left:4px}.v10-nav-links{display:flex;gap:5px;flex-wrap:wrap;align-items:center}.v10-nav-links a{padding:8px 11px;border-radius:10px;display:inline-block}.v10-nav-links a[aria-current=page],.v10-nav-links a:hover{background:#205543;color:#fff}@media(max-width:490px){.v10-global-bar{justify-content:center}.v10-nav-links{width:100%;justify-content:center}.v10-nav-links a{font-size:12px;padding:6px 8px}}`;
  document.head.appendChild(css);
  document.body.prepend(el);
  el.querySelector("#rlLogout")?.addEventListener("click",async e=>{e.preventDefault();try{const r=await fetch("/api/logout",{method:"POST"});if(r.ok)location.replace("/login/");}catch{alert("লগআউট হয়নি।");}});
})();
