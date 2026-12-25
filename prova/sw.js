/* Sendō, versione installabile: apre anche senza internet e prende sempre l'ultima versione quando la rete c'è. */
const V="2026.12.25.10",PRE="sendo-prova-",C=PRE+V,FILES=["index.html", "privacy.html", "manifest.webmanifest", "fonts/bungee-latin-400-normal.woff2", "fonts/bungee-latin-ext-400-normal.woff2", "fonts/chakra-petch-latin-500-normal.woff2", "fonts/chakra-petch-latin-700-normal.woff2", "fonts/chakra-petch-latin-ext-500-normal.woff2", "fonts/chakra-petch-latin-ext-700-normal.woff2", "fonts/dela-gothic-one-103-400-normal.woff2", "fonts/dela-gothic-one-115-400-normal.woff2", "fonts/fonts.css", "fonts/press-start-2p-latin-400-normal.woff2", "fonts/press-start-2p-latin-ext-400-normal.woff2", "icons/apple-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/mask-512.png"];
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
  e.respondWith((async()=>{const c=await caches.open(C),m=await c.match(u.origin+u.pathname);if(m)return m;const r=await fetch(q);if(r.ok&&u.pathname.includes("/lotta/"))await c.put(u.origin+u.pathname,r.clone());return r;})());
});
