// SPDX-License-Identifier: AGPL-3.0-only
const scope=new URL('../',import.meta.url).pathname;
let database;
function open(){
  if(!globalThis.indexedDB)return Promise.resolve(null);
  database??=new Promise(resolve=>{
    const request=indexedDB.open('seismoradio.waveforms:'+scope,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('stations',{keyPath:'id'});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=request.onblocked=()=>resolve(null);
  });
  return database;
}
export async function writeWave(record){
  const db=await open();
  if(!db)return;
  try {
    const store=db.transaction('stations','readwrite').objectStore('stations');
    const previous=store.get(record.id);
    previous.onsuccess=()=>{
      if(!previous.result||previous.result.windowStart<record.windowStart)store.put(record);
    };
  }catch{}
}
export async function readWaves(){
  const db=await open();
  if(!db)return [];
  return new Promise(resolve=>{
    try {
      const request=db.transaction('stations').objectStore('stations').getAll(undefined,60);
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>resolve([]);
    }catch{resolve([]);}
  });
}
