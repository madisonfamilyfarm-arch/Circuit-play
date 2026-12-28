/* keeps the whole game on the device so it opens with no internet */
const V="circuit-7360564d47",F=["./","index.html","babylon.js","icon.png","manifest.json"],VO=["voice-man.json","voice-woman.json","voice-boy.json","voice-girl.json"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim();const c=await caches.open(V);for(const u of VO)try{await c.add(new Request(u,{cache:"reload"}))}catch(x){}for(const w of await self.clients.matchAll())w.postMessage("saved")})()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 /* newest page when online, saved copy when not */
 if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put("index.html",k))}return r}).catch(()=>caches.match("index.html")));return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
