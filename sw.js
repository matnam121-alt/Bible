const C='bible-suite-v15',F=['./','index.html','memorize.html','quiz.html','review.html','theme.css','common.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* 온라인이면 항상 최신(변경 없으면 304로 가볍게 확인), 오프라인/느린 망이면 저장본 사용 */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),cached=await c.match(e.request,{ignoreSearch:true});
    try{
      const r=await Promise.race([fetch(e.request,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(j,cached?4000:20000))]);
      if(r&&r.ok)c.put(e.request,r.clone());
      return r;
    }catch(err){return cached||c.match('index.html')}
  })());
});
