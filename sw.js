// SPDX-License-Identifier: AGPL-3.0-only
const BUILD='genesis-502-widget1';
const scope=new URL(self.registration.scope);
const prefix='atlas-offline:'+encodeURIComponent(scope.href)+':';
const marker=new URL('offline-active',scope);
// Preserve the previously verified snapshot until the whole upgrade validates.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const control=await caches.open(prefix+'control')
 const active=await control.match(marker)
 if(!active)return
 const prev=await active.json()
 if(prev.build===BUILD||!prev.cache?.startsWith(prefix+'data:'))return
 const prior=await caches.open(prev.cache),name=prefix+'data:'+BUILD+':'+Date.now()
 const next=await caches.open(name)
 try{
  const manifest=await(await fetch(new URL('offline-manifest.json',scope),{cache:'no-store'})).json()
  if(manifest.build!==BUILD||!manifest.files?.length)throw Error('version')
  let pos=0
  async function copy(){
   while(pos<manifest.files.length){
    const f=manifest.files[pos++],u=new URL(f.path,scope)
    if(!u.href.startsWith(scope.href))throw Error('scope')
    const valid=async r=>r?.ok&&Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')===f.sha256
    let r=await prior.match(u)
    if(!await valid(r)){r=await fetch(u,{cache:'no-store'});if(!await valid(r))throw Error(f.path)}
    await next.put(u,r)
   }
  }
  const done=await Promise.allSettled([copy(),copy(),copy()])
  if(done.some(x=>x.status==='rejected'))throw Error('incomplete')
  await next.put(new URL('offline-manifest.saved',scope),Response.json(manifest))
  await control.put(new URL('pending-'+BUILD,scope),Response.json({build:BUILD,cache:name,previous:prev.cache}))
 }catch(e){await caches.delete(name);throw e}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const c=await caches.open(prefix+'control'),u=new URL('pending-'+BUILD,scope),pending=await c.match(u)
 if(pending){
  const next=await pending.json(),prev=await c.match(marker)
  if(prev&&(await prev.json()).cache===next.previous&&await caches.has(next.cache)){
   await c.put(marker,Response.json({build:BUILD,cache:next.cache}))
   await caches.delete(next.previous)
  }else await caches.delete(next.cache)
  await c.delete(u)
 }
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||!url.href.startsWith(scope.href)||request.headers.has('X-Atlas-Offline-Prepare'))return;
  const path=url.pathname.slice(scope.pathname.length);
  if(/^(rank|api)\//.test(path)||path==='build.json'||path==='sw.js'||path==='offline-manifest.json')return;
  event.respondWith((async()=>{
    if(path.startsWith('src/gaia/neural/')){const hit=await caches.match(request,{cacheName:'harmonia-voices-4:'+scope.href});if(hit)return hit;
      if(/\.(onnx|bin)$/.test(path)){
       const r=await fetch(request)
       if(r.ok){
        const m=await (await fetch(new URL('harmonia-voices.json',scope))).json()
        const f=m.find(x=>x.path===path)
        const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('')
        if(!f||sum!==f.sha256)throw Error('voice integrity')
        await (await caches.open('harmonia-voices-4:'+scope.href)).put(request,r.clone()).catch(()=>{})
       }
       return r
      }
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
      return fetch(request,{cache:'no-store'});
    }
    return fetch(request);
  })());
});
