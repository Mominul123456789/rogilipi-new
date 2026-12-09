// Same original case page, with a server-selected role. Only static question assets are public.
const publicPaths=new Set(['/assets/premium-v6.css','/assets/premium-icons.svg','/assets/case-hero.webp','/assets/gold-cross.webp','/assets/install-3d.webp','/assets/doctor-3d.webp','/offline-doctor/','/offline-doctor/index.html','/offline-doctor/style.css','/react/offline-doctor.js','/welcome/','/welcome/index.html','/welcome/style.css','/welcome/boot.js','/react/public.js','/react/case-view.js','/pwa/nav.css','/pwa/manifest.webmanifest','/pwa/icon-192.png','/pwa/icon-512.png','/pwa/icon-maskable-512.png','/login','/login/','/login/index.html','/login/login.js','/intake/style.css','/service-worker.js','/robots.txt','/assets/v9-theme.css','/assets/v10-clinical-display.js','/assets/suite-nav.js',...['case-engine.css','v4.css','hybrid-ai.css','v10-ui.css','condition-questions.js','catalog-bootstrap.js','original-107-data.js','complaint-facets.js','hybrid-ai.js','conversation-ai.js','v6-clinical.js','smart-capture.js','condition-catalog-v62.js','v6-2-condition-engine.js','v6-6-190-question-bank.js','v6-2-capture.js','symptom-intelligence.js','v6-3-capture.js','expanded-generals-v65.js','v7-condition-blueprints.js','v8-question-engine.js','v10-question-policy.js','case-engine.js','icons-sprite.png','pain-general-3d.png'].map(x=>'/case/'+x)]);
const casePages=new Set(['/case/','/case/index.html']);
const oldIntake=new Set(['/intake','/intake/','/intake/index.html']);
const csp="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'";
function cookie(req,name){return (req.headers.get('cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='))?.slice(name.length+1)||'';}
async function isAdmin(req){try{const token=cookie(req,'__Host-rl-admin');const base=Netlify.env.get('SUPABASE_URL'),key=Netlify.env.get('SUPABASE_ANON_KEY'),uid=Netlify.env.get('ADMIN_UID');if(!token||!base||!key||!uid)return false;const r=await fetch(base+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+token},cache:'no-store'});if(!r.ok)return false;const user=await r.json();const claims=JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return user.id===uid&&claims.sub===uid&&['aal1','aal2'].includes(claims.aal)&&claims.exp>Date.now()/1000;}catch{return false;}}
function noStore(res){const h=new Headers(res.headers);h.set('Cache-Control','private, no-store');h.set('Vary','Cookie');return h;}
function redirect(url,path){return new Response(null,{status:302,headers:{Location:new URL(path,url).href,'Cache-Control':'private, no-store',Vary:'Cookie'}});}
function renderCasePage(source,admin){if(!source.includes('<meta name="rl-case-mode" content="public">'))throw Error('Case role marker missing');return admin?source.replace('<meta name="rl-case-mode" content="public">','<meta name="rl-case-mode" content="admin">'):source.replace(/<script\s+data-rl-admin-only\b[^>]*>\s*<\/script>/g,'');}
export default async function(req,context){
 const url=new URL(req.url),p=url.pathname;
 if(p.startsWith('/api/')||p.startsWith('/.netlify/functions/secure/'))return context.next();
 if(req.method==='GET'||req.method==='HEAD'){
  if(p==='/case'||oldIntake.has(p))return redirect(url,'/case/');
  if(publicPaths.has(p)||/^\/case\/(?:category-images|category-pro)\/(head|eyes|ent|lungs|digestive|liver|bowel|skin|bones|pain|kidneys|women|men|children|mental|fever|dental|heart|diabetes|allergy|injury|nutrition)\.webp$/.test(p))return context.next();
  const offlinePublic=casePages.has(p)&&url.searchParams.get('offline')==='1';
  const admin=!offlinePublic&&await isAdmin(req);
  if(casePages.has(p)){
   if(!admin&&!offlinePublic&&cookie(req,'__Host-rl-remember'))return redirect(url,'/login/?resume=1');
   const res=await context.next();const h=noStore(res);if(!admin)h.set('Content-Security-Policy',csp);if(offlinePublic)h.set('X-RL-Public-Offline','1');
   if(req.method==='HEAD'||!res.ok||res.status===204)return new Response(res.body,{status:res.status,headers:h});
   try{const body=renderCasePage(await res.text(),admin);for(const k of ['content-length','content-encoding','etag','last-modified'])h.delete(k);h.set('Content-Type','text/html; charset=utf-8');return new Response(body,{status:res.status,headers:h});}catch{return new Response('Case page unavailable',{status:503,headers:{'Cache-Control':'no-store'}});}
  }
  if(admin&&/^\/(?:master-engine|book-library)(?:\/|$)/.test(p))return new Response('Local book module removed',{status:410,headers:{'Cache-Control':'no-store'}});
  if(admin){const res=await context.next();const h=noStore(res);return new Response(res.body,{status:res.status,headers:h});}
  if((p==='/'||p==='/index.html'||p==='/admin/'||p==='/prescription/')&&cookie(req,'__Host-rl-remember'))return redirect(url,'/login/?resume=1');
  if(p==='/'||p==='/index.html')return redirect(url,'/welcome/');
 }
 return new Response('Admin login required',{status:403,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}});
}
export {renderCasePage};
