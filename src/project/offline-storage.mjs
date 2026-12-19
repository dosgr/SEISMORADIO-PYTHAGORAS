// SPDX-License-Identifier: AGPL-3.0-only
const root=new URL('../../',import.meta.url);
const build='genesis-502-widget1';
const prefix='atlas-offline:'+encodeURIComponent(root.href)+':';
const marker=new URL('offline-active',root);
const labels={
  el:{unsupported:'Η προετοιμασία χρειάζεται HTTPS ή localhost και υποστήριξη από τον browser.',
    ready:'Η εφαρμογή είναι έτοιμη για χρήση χωρίς Internet.',empty:'Δεν υπάρχει ολοκληρωμένη τοπική αποθήκευση.',
    failed:'Η αποθήκευση δεν ολοκληρώθηκε. Έλεγξε τη σύνδεση και τον ελεύθερο χώρο και δοκίμασε ξανά.',
    progress:'Επαλήθευση',space:'Απαιτούμενα αρχεία',checking:'Έλεγχος…',old:'Η προηγούμενη αποθήκευση παραμένει διαθέσιμη. Άνοιξε ξανά την εφαρμογή μετά την ενημέρωση.'},
  en:{unsupported:'Preparation needs HTTPS or localhost and browser support.',
    ready:'The application is ready for use without Internet.',empty:'No complete offline download is stored.',
    failed:'Offline preparation failed. Check your connection and free storage, then retry.',
    progress:'Verifying',space:'Required assets',checking:'Checking…',old:'The previous download remains available. Reopen the application after the update.'},
};
function strings(){return labels[document.documentElement.lang]??labels.en;}
function hex(bytes){return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,'0')).join('');}
const network=new Headers({'X-Atlas-Offline-Prepare':'1'});
const getNetwork=async(path,signal)=>{
  const response=await fetch(new URL(path,root),{cache:'no-store',headers:network,signal}).catch(error=>{
    if(error.name==='AbortError')throw error;
    throw Error(error.message+' for '+path);
  });
  if(!response.ok)throw Error('offline HTTP '+response.status+' for '+path);
  return response;
};

export function mountOfflineStorage(){
  const panel=document.querySelector('[data-offline-storage]');
  if(!panel)return;
  const prepare=panel.querySelector('[data-prepare]'),check=panel.querySelector('[data-check]'),clear=panel.querySelector('[data-clear]');
  const display=panel.querySelector('output');
  const buttons=[prepare,check,clear];
  if(!navigator.serviceWorker||!window.caches||!crypto.subtle){
    for(const button of buttons)button.disabled=true;
    display.textContent=strings().unsupported;
    return;
  }
  const register=navigator.serviceWorker.register(new URL('sw.js',root),{scope:root.pathname,updateViaCache:'none'}).catch(()=>null);
  const control=caches.open(prefix+'control');
  let working=false,controller,serial=0;
  addEventListener('atlasconnection',()=>{if(document.body.dataset.networkMode==='offline')controller?.abort();});
  async function pointer(){
    const response=await (await control).match(marker);
    return response?response.json():null;
  }
  async function verify(cache,manifest,deep=false){
    for(const entry of manifest.files){
      const response=await cache.match(new URL(entry.path,root));
      if(!response)return false;
      if(deep && hex(await crypto.subtle.digest('SHA-256',await response.arrayBuffer()))!==entry.sha256)return false;
    }
    return true;
  }
  async function status(deep=false){
    const current=await pointer();
    if(!current||!await caches.has(current.cache)){
      display.textContent=strings().empty;return;
    }
    const cache=await caches.open(current.cache);
    const saved=await cache.match(new URL('offline-manifest.saved',root));
    if(!saved||!await verify(cache,await saved.json(),deep)){display.textContent=strings().empty;return;}
    display.textContent=current.build===build?strings().ready:strings().old;
  }
  async function run(task){
    if(working)return;
    working=true;
    for(const button of buttons)button.disabled=true;
    display.textContent=strings().checking;
    try{await task();}catch(error){display.textContent=strings().failed;console.info('Offline preparation:',error.message);}
    finally{working=false;for(const button of buttons)button.disabled=false;}
  }
  prepare.addEventListener('click',()=>run(async()=>{
    if(document.body.dataset.networkMode==='offline'||!navigator.onLine||!await register)throw Error('offline');
    controller=new AbortController();
    const signal=controller.signal;
    let cacheName;
    try {
      const manifest=await (await getNetwork('offline-manifest.json',signal)).json();
      if(manifest.build!==build||!Array.isArray(manifest.files)||!manifest.files.length)throw Error('offline manifest');
      const estimate=await navigator.storage?.estimate?.();
      if(estimate&&estimate.quota-estimate.usage<manifest.bytes)throw Error('offline quota');
      cacheName=prefix+'data:'+build+':'+Date.now()+':'+(++serial);
      const cache=await caches.open(cacheName);
      const before=await pointer()
      const prior=before?.cache?.startsWith(prefix+'data:')?await caches.open(before.cache):null
      let cursor=0,done=0;
      const size=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:1}).format(manifest.bytes/1048576);
      const progress=()=>{display.textContent=strings().progress+' '+done+'/'+manifest.files.length+' · '+strings().space+' '+size+' MiB';};
      progress();
      async function store(){
        while(cursor<manifest.files.length){
          const entry=manifest.files[cursor++];
          const url=new URL(entry.path,root);
          if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))throw Error('offline scope');
          const old=await prior?.match(url)
          if(old&&hex(await crypto.subtle.digest('SHA-256',await old.clone().arrayBuffer()))===entry.sha256){
            await cache.put(url,old);done++;progress();continue
          }
          const response=await getNetwork(entry.path,signal);
          const bytes=await response.arrayBuffer();
          if(bytes.byteLength!==entry.bytes||hex(await crypto.subtle.digest('SHA-256',bytes))!==entry.sha256)throw Error('offline integrity: '+entry.path);
          const headers=new Headers(response.headers);
          headers.delete('content-encoding');headers.delete('content-length');headers.delete('vary');
          await cache.put(url,new Response(bytes,{headers}));
          done++;progress();
        }
      }
      const jobs=Array.from({length:3},()=>store().catch(error=>{controller.abort();throw error;}));
      const settled=await Promise.allSettled(jobs);
      const failed=settled.find(result=>result.status==='rejected'&&result.reason.name!=='AbortError');
      if(failed)throw failed.reason;
      if(signal.aborted||!await verify(cache,manifest))throw Error('offline incomplete');
      await cache.put(new URL('offline-manifest.saved',root),Response.json(manifest));
      const previous=await pointer();
      await (await control).put(marker,Response.json({build,cache:cacheName}));
      cacheName=null;
      if(previous?.cache?.startsWith(prefix+'data:'))await caches.delete(previous.cache);
      display.textContent=strings().ready+' · '+size+' MiB';
    }finally{
      if(cacheName)await caches.delete(cacheName);
      controller=null;
    }
  }));
  check.addEventListener('click',()=>run(()=>status(true)));
  clear.addEventListener('click',()=>run(async()=>{
    await (await control).delete(marker);
    for(const name of await caches.keys())if(name.startsWith(prefix+'data:'))await caches.delete(name);
    await status();
  }));
  document.querySelector('#settings')?.addEventListener('toggle',async event=>{
    if(!event.target.open||working)return;
    await status().catch(()=>{});
    if(!navigator.onLine||document.body.dataset.networkMode==='offline')return;
    try {
      const manifest=await (await getNetwork('offline-manifest.json',AbortSignal.timeout(4000))).json();
      if(!working&&manifest.build===build)display.textContent+=' · '+strings().space+' '+(manifest.bytes/1048576).toFixed(1)+' MiB';
    }catch{}
  });
  status().catch(()=>{});
}
