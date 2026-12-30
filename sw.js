/* keeps the whole game on the device so it opens with no internet */
const V="circuit-bf16e3a367",K="circuit-big-bd84042b49",F=["./","index.html","icon.png","manifest.json"],VO=["people.json","maps.json","stuff.json","voice-man.json","voice-woman.json","voice-boy.json","voice-girl.json"];
/* the big files that rarely change live in their own box, so an update does not download them again */
const big=async u=>{const c=await caches.open(K);if(await c.match(u))return;await c.add(new Request(u,{cache:"no-cache"}))};
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(Promise.all([caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))),big("babylon.js")]))});
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k!==K&&k!=="circuit-fresh")await caches.delete(k);await self.clients.claim()})()));
/* the page asks for the voices once it is open, so a slow download never holds up an update */
self.addEventListener("message",e=>{if(e.data==="voices")e.waitUntil((async()=>{let ok=true;for(const u of VO)try{await big(u)}catch(x){ok=false}if(ok)for(const w of await self.clients.matchAll())w.postMessage("saved")})())});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.endsWith("/version.json")||u.searchParams.has("u"))return;
 /* newest page when online, saved copy when not */
 if(e.request.mode==="navigate"){e.respondWith((async()=>{/* a page the Update button just fetched wins for 20 minutes, until the website has caught up */try{const c=await caches.open("circuit-fresh"),r=await c.match("fresh.html");if(r){if(Date.now()-(+r.headers.get("x-at")||0)<12e5){const k=r.clone();e.waitUntil(caches.open(V).then(q=>q.put("index.html",k)));return r}await c.delete("fresh.html")}}catch(x){}return null})().then(q=>q||fetch(e.request.url,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put("index.html",k)))}return r}).catch(()=>caches.match("index.html"))));return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
