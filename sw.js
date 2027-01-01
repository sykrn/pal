// Makes PAL work offline. New game: add its files to FILES and raise the number in CACHE.
const CACHE='pal-v12';
const FILES=['./','manifest.webmanifest','assets/lilita.woff2','assets/nunito.woff2','assets/icon-192.png','pulaukode/','pulaukode/cover.jpg','assets/three.min.js','rimbaangka/','rimbaangka/cover.jpg','odiseiqubit/','odiseiqubit/en.html','odiseiqubit/cover.jpg','assets/saira.woff2','assets/plex.woff2','assets/plex-b.woff2','assets/plex-mono.woff2','keretabaca/','keretabaca/cover.jpg','keretabaca/atlas.webp','keretabaca/suara.mp3','keretabaca/telinga/kerja.js','keretabaca/telinga/ort.mjs','assets/andika.woff2','assets/andika-b.woff2','assets/grandstander.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Other projects share this domain, so only PAL's own old caches are removed.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pal-v')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
  // The on-device listener (55 MB) is optional and kept by the game itself in its own cache.
  if(/\/telinga\/.*\.(onnx|wasm|json)$/.test(q.url))return;
  e.respondWith((async()=>{const c=await caches.open(CACHE),old=await c.match(q,{ignoreSearch:true});
    const net=fetch(q,{cache:'no-cache'}).then(r=>{if(r.ok&&r.status===200&&!r.redirected)e.waitUntil(c.put(q,r.clone()));return r});
    if(!old)return net;
    // Pages: newest version first, saved copy when offline or slower than 4 seconds. Other files: saved copy at once.
    net.catch(()=>{});e.waitUntil(net.catch(()=>{}));
    if(q.mode!=='navigate')return old;
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(()=>r(old),4000))])})())});
