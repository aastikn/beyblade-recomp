const CACHE='bey-dec-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const H=(type)=>({'Content-Type':type,'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp','Cross-Origin-Resource-Policy':'same-origin','Cache-Control':'no-store'});
self.addEventListener('message',async e=>{
  const m=e.data; if(!m||m.t!=='put')return;
  const c=await caches.open(CACHE);
  await c.put(new Request(self.registration.scope+'app/'+m.f),new Response(m.bytes,{headers:H(m.type)}));
  e.source.postMessage({t:'ok',f:m.f});
});
self.addEventListener('message',async e=>{ if(e.data&&e.data.t==='clear'){await caches.delete(CACHE);e.source.postMessage({t:'cleared'});}});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(!u.href.startsWith(self.registration.scope+'app/'))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    let p=u.pathname.replace(/\/app\/?$/,'/app/index.html'); 
    const r=await c.match(new Request(u.origin+p));
    return r||new Response('locked',{status:404});
  })());
});
