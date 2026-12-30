// Newest files from the net when there is one; the last copy when there is not. So the game also opens offline after it has been played once.
const C='subah-tak-1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('subah-tak-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// the first visit loads its files before this worker is awake: the page then sends their names here
self.addEventListener('message',e=>{if(Array.isArray(e.data))e.waitUntil(caches.open(C).then(k=>Promise.all(e.data.filter(u=>typeof u==='string'&&u.startsWith(self.registration.scope)).map(u=>k.match(u).then(h=>h||k.add(u)).catch(()=>{})))))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  e.respondWith(fetch(r).then(a=>{if(a.status===200){const c=a.clone();e.waitUntil(caches.open(C).then(k=>k.put(r,c)).catch(()=>{}))}return a}).catch(()=>caches.match(r,{ignoreSearch:true}).then(a=>a||Response.error())))});
