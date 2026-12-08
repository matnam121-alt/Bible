const C='bible-suite-v4',F=['./','index.html','memorize.html','quiz.html','review.html','theme.css','common.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>{
    const n=fetch(e.request).then(x=>{if(x&&x.ok){const c=x.clone();caches.open(C).then(k=>k.put(e.request,c))}return x}).catch(()=>r);
    return r||n.then(x=>x||caches.match('index.html'));
  }));
});
