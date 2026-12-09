// SPDX-License-Identifier: AGPL-3.0-only
import {endpoint,normalize,LIMIT} from './events.mjs';

const root=new URL('../../',import.meta.url);
const saved=new Map();
let database;
function open(){
  database??=new Promise(resolve=>{
    if(!globalThis.indexedDB){resolve(null);return;}
    const request=indexedDB.open('seismoradio.observatory:'+root.pathname,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('snapshot');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=request.onblocked=()=>resolve(null);
  });
  return database;
}
async function persisted(key,value){
  const db=await open();
  if(!db)return null;
  try{
    return await new Promise(resolve=>{
      const tx=db.transaction('snapshot',value?'readwrite':'readonly');
      const store=tx.objectStore('snapshot');
      const request=value?store.put(value,key):store.get(key);
      request.onsuccess=()=>resolve(request.result??null);
      request.onerror=()=>resolve(null);
    });
  }catch{return null;}
}
export async function savedSnapshot(zone,hours){
  const key=zone+'/'+hours;
  return saved.get(key)??await persisted(key);
}
async function boundedJSON(response){
  const reader=response.body?.getReader();
  if(!reader)throw Error('Empty catalogue response');
  const decoder=new TextDecoder();
  let length=0, json='';
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      length+=value.byteLength;
      if(length>28_000_000)throw Error('Catalogue response too large');
      json+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(json+decoder.decode());
  }finally{await reader.cancel().catch(()=>{});}
}
export async function updateSnapshot(zone,hours,signal){
  const primary=zone==='greece'?'EMSC':'USGS';
  const fallback=zone==='greece'?'USGS':'EMSC';
  const now=Date.now();
  for(const source of [primary,fallback]){
    try{
      const timeout=new AbortController();
      const timer=setTimeout(()=>timeout.abort(),10000);
      let response, raw;
      try{
        const abort=AbortSignal.any([signal,timeout.signal]);
        response=await fetch(endpoint(source,zone,hours,now),{signal:abort,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
        if(!response.ok)throw Error('HTTP '+response.status);
        raw=response.status===204?{type:'FeatureCollection',features:[]}:await boundedJSON(response);
      }finally{clearTimeout(timer);}
      const events=normalize(raw,source);
      if(!events.length&&raw.features.length)throw Error('Unusable catalogue');
      const capped=raw.features.length>= (source==='USGS'&&zone==='world'&&[1,24,168,720].includes(hours)?25000:LIMIT);
      const snapshot={source,primary,at:now,events,capped,hours,zone};
      if(signal.aborted)throw signal.reason;
      const key=zone+'/'+hours;
      saved.set(key,snapshot);
      void persisted(key,snapshot);
      return snapshot;
    }catch(error){if(signal.aborted)throw error;}
  }
  throw Error('Catalogue unavailable');
}
