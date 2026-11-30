// Foulée : fonctionnement hors-ligne
const C='foulee-v6';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.hostname.endsWith('open-meteo.com'))return; // météo : toujours en ligne
  if(u.origin===location.origin){ // l'appli : réseau d'abord (mises à jour), sinon cache
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r})
      .catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));return}
  if(u.hostname.startsWith('fonts.g')||u.hostname==='cdnjs.cloudflare.com'){ // polices et carte (Leaflet) : cache d'abord
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res})))}
});
