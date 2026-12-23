const C='system-v4-14-cache';
const F=['./','./index.html','./manifest.webmanifest','./black-bulls-emblem.png','./shadow-hero-art.jpg','./hero-character.webp','./tile-bg-1.webp','./tile-bg-2.webp','./tile-bg-3.webp','./tile-bg-4.webp','./tile-bg-5.webp','./tile-bg-6.webp','./tile-bg-7.webp','./tile-bg-8.webp','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).then(r=>{let copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)))});
