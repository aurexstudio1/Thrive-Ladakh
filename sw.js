const CACHE='thrive-ladakh-v1';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const EXTRA=['https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'];
const HOSTS=['fonts.googleapis.com','fonts.gstatic.com','cdnjs.cloudflare.com','images.unsplash.com'];

self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{
  await c.addAll(FILES);
  await Promise.allSettled(EXTRA.map(u=>c.add(u)));
}).then(()=>self.skipWaiting()))});

self.addEventListener('activate',e=>{e.waitUntil(caches.keys()
  .then(k=>Promise.all(k.filter(n=>n.startsWith('thrive-ladakh-')&&n!==CACHE).map(n=>caches.delete(n))))
  .then(()=>self.clients.claim()))});

self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET')return;
  const own=url.origin===location.origin&&url.pathname.startsWith('/Thrive-Ladakh/');
  if(!own&&!HOSTS.includes(url.hostname))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const save=r=>{if(r.ok)e.waitUntil(c.put(req,r.clone()));return r};
    if(own){ // newest version when online, saved copy when offline
      try{return save(await fetch(req))}
      catch{return await c.match(req,{ignoreSearch:true})||(req.mode==='navigate'&&await c.match('./index.html'))||Response.error()}
    }
    const hit=await c.match(req);
    if(hit)return hit;
    try{return save(await fetch(req.url,{mode:'cors'}))}
    catch{return await c.match(req,{ignoreSearch:url.hostname==='images.unsplash.com'})||Response.error()}
  })());
});
