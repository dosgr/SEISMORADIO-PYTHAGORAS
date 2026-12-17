// SPDX-License-Identifier: AGPL-3.0-only
const BUILD='genesis-500-controls1';
const scope=new URL(self.registration.scope);
const prefix='atlas-offline:'+encodeURIComponent(scope.href)+':';
const marker=new URL('offline-active',scope);
self.addEventListener('install',()=>{});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||!url.href.startsWith(scope.href)||request.headers.has('X-Atlas-Offline-Prepare'))return;
  const path=url.pathname.slice(scope.pathname.length);
  if(/^(rank|api)\//.test(path)||path==='build.json'||path==='sw.js'||path==='offline-manifest.json')return;
  event.respondWith((async()=>{
    if(path.startsWith('src/gaia/neural/')){const hit=await caches.match(request,{cacheName:'harmonia-voices-4:'+scope.href});if(hit)return hit;
      if(/\/(ort-wasm-simd-threaded\.(mjs|wasm)|ort\.wasm\.min\.mjs)$/.test(path)){
       const c=await caches.open(prefix+'ort-1.22');const saved=await c.match(request)
       if(saved)return saved
       const r=await fetch(request)
       if(r.ok){const m=await (await fetch(new URL('harmonia-voices.json',scope))).json()
        const f=m.find(x=>x.path===path)
        const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('')
        if(f&&f.sha256===sum)await c.put(request,r.clone()).catch(()=>{})
       }
       return r
      }
    }
    const control=await caches.open(prefix+'control');
    const active=await control.match(marker);
    if(!active)return fetch(request);
    const pointer=await active.json();
    if(typeof pointer.cache!=='string'||!pointer.cache.startsWith(prefix+'data:'))return fetch(request);
    url.search='';url.hash='';
    if(!path||path.endsWith('/'))url.pathname+='index.html';
    const cache=await caches.open(pointer.cache);
    const entry=await cache.match(url);
    if(pointer.build===BUILD&&entry)return entry;
    if(pointer.build!==BUILD){
      try{return await fetch(request);}catch{if(entry)return entry;return Response.error();}
    }
    return fetch(request);
  })());
});
