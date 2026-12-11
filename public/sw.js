const V='tt-v4',SHELL=['/play.html','/i18n.js','/econ.js','/manifest.webmanifest','/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/api/'))return;
  const cdn=/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.host),put=r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{});return r};
  if(cdn)e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(put)));
  else if(u.origin===location.origin)e.respondWith(fetch(e.request).then(put).catch(()=>caches.match(e.request).then(m=>m||caches.match('/play.html'))));
});
