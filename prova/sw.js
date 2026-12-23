/* Sendō, versione installabile: apre anche senza internet e prende sempre l'ultima versione quando la rete c'è. */
const V="2026.12.23.3",PRE="sendo-prova-",C=PRE+V,FILES=["index.html", "privacy.html", "manifest.webmanifest", "fonts/bungee-latin-400-normal.woff2", "fonts/bungee-latin-ext-400-normal.woff2", "fonts/chakra-petch-latin-500-normal.woff2", "fonts/chakra-petch-latin-700-normal.woff2", "fonts/chakra-petch-latin-ext-500-normal.woff2", "fonts/chakra-petch-latin-ext-700-normal.woff2", "fonts/dela-gothic-one-103-400-normal.woff2", "fonts/dela-gothic-one-115-400-normal.woff2", "fonts/fonts.css", "fonts/press-start-2p-latin-400-normal.woff2", "fonts/press-start-2p-latin-ext-400-normal.woff2", "icons/apple-180.png", "icons/badge-96.png", "icons/icon-192.png", "icons/icon-512.png", "icons/mask-512.png"];
const abs=p=>new URL(p,self.registration.scope).href;
self.addEventListener("install",e=>{e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(FILES.map(f=>new Request(abs(f),{cache:"reload"})));await self.skipWaiting();})());});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PRE)&&k!==C)await caches.delete(k);await self.clients.claim();})());});
/* pagine: prima la rete (al massimo 3 secondi), poi la copia sul telefono */
async function page(name){
  const c=await caches.open(C),old=await c.match(abs(name));
  const net=fetch(abs(name)+"?t="+Date.now(),{cache:"no-store"}).then(async r=>{if(r.ok&&!r.redirected){await c.put(abs(name),r.clone());return r;}throw 0;});
  if(!old)return net;
  net.catch(()=>{});
  return Promise.race([net.catch(()=>old.clone()),new Promise(r=>setTimeout(()=>r(old.clone()),3000))]);
}
self.addEventListener("fetch",e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  if(u.pathname.endsWith("/version.json"))return;
  if(q.mode==="navigate"){e.respondWith(page(u.pathname.endsWith("/privacy.html")?"privacy.html":"index.html"));return;}
  e.respondWith((async()=>{const c=await caches.open(C),m=await c.match(u.origin+u.pathname);return m||fetch(q);})());
});
/* fine del recupero: notifica vera, ripetuta finché non la fermi (al massimo 6 volte), solo se l'app non è sullo schermo */
const TAG="sendo-rest";let R=null,shown=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const seen=async()=>(await self.clients.matchAll({type:"window",includeUncontrolled:true})).some(c=>c.visibilityState==="visible"&&c.url.startsWith(self.registration.scope));
async function restClear(){if(R){R.stop=true;clearTimeout(R.tm);R.ok();R=null;}for(const n of await self.registration.getNotifications({tag:TAG}))n.close();}
async function restShow(job){
  if(shown===job.end||Date.now()>job.end+20000)return;shown=job.end;
  for(let i=0;i<6&&!job.stop;i++){
    if(await seen())return;
    if(i&&!(await self.registration.getNotifications({tag:TAG})).length)return;
    await self.registration.showNotification("Recupero finito",{body:job.lab?"Prossima serie: "+job.lab:"Tocca a te: prossima serie!",tag:TAG,renotify:true,requireInteraction:true,vibrate:[500,250,500,250,500,250,900],icon:abs("icons/icon-192.png"),badge:abs("icons/badge-96.png"),lang:"it",timestamp:job.end,actions:[{action:"stop",title:"Ferma"}]});
    await wait(4500);
  }
}
self.addEventListener("message",e=>{
  const d=e.data||{};
  if(d.t==="rest-x"){e.waitUntil(restClear());return;}
  if(d.t!=="rest"&&d.t!=="rest-now")return;
  if(d.t==="rest"&&R&&R.end===d.end){e.waitUntil(R.p);return;}
  if(d.t==="rest-now"){const j=R&&R.end===d.end?R:{end:d.end,lab:String(d.lab||"").slice(0,80),ok(){}};clearTimeout(j.tm);R=j;e.waitUntil(restShow(j).then(()=>{if(j.ok)j.ok();}));return;}
  const old=R;if(old){old.stop=true;clearTimeout(old.tm);old.ok();}
  const j={end:d.end,lab:String(d.lab||"").slice(0,80)};R=j;
  j.p=new Promise(ok=>{j.ok=ok;j.tm=setTimeout(()=>restShow(j).catch(()=>{}).then(ok),Math.max(0,d.end-Date.now()));});
  e.waitUntil(j.p);
});
self.addEventListener("notificationclick",e=>{e.notification.close();
  e.waitUntil((async()=>{await restClear();const cs=(await self.clients.matchAll({type:"window",includeUncontrolled:true})).filter(c=>c.url.startsWith(self.registration.scope));
    for(const c of cs)c.postMessage({t:"rest-ok"});
    if(e.action==="stop")return;
    if(cs[0]&&cs[0].focus)try{await cs[0].focus();return;}catch(_){}
    if(!cs[0])await self.clients.openWindow(abs("index.html#registra"));})());});
