// SPDX-License-Identifier: AGPL-3.0-only
import {parse, windowSamples} from '../vendor/seismo-mseed.js';

export const WINDOW = 30;
export const AGE = {fresh:180000, delayed:900000};
export const FIELDS = ['energy','brightness','transients','pulse','direction'];
const bytesToHex = bytes => Array.from(bytes, c => c.toString(16).padStart(2,'0')).join('');
export const sha = async bytes => bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
export const encode = bytes => btoa(Array.from(bytes,c=>String.fromCharCode(c)).join(''));
export const decode = text => Uint8Array.from(atob(text),c=>c.charCodeAt(0));
export const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
const logEnergy = (a,b) => Math.log((a + 1e-8)/(b + 1e-8));
const logistic = x => 1/(1+Math.exp(-x));
const q = (x,p) => {
  const pos=(x.length-1)*p, lo=Math.floor(pos), hi=Math.ceil(pos);
  return x[lo]+(x[hi]-x[lo])*(pos-lo);
};
export async function boundedBytes(response, limit=524288) {
  if (!response.ok || response.status===204 || !response.body) throw Error(`HTTP ${response.status}`);
  const reader=response.body.getReader(), chunks=[];
  let count=0;
  try {
    for (;;) {
      const part=await reader.read();
      if (part.done) break;
      count+=part.value.length;
      if (count>limit) throw Error('size');
      chunks.push(part.value);
    }
  } finally {await reader.cancel().catch(()=>{});}
  if (!count) throw Error('empty');
  const bytes=new Uint8Array(count);
  let offset=0;
  for (const chunk of chunks) {bytes.set(chunk,offset); offset+=chunk.length;}
  return bytes;
}

export function utcQuery(row,start) {
  const [network,station,location,channel]=row.id.split('.');
  const params=new URLSearchParams({network,station,location:location||'--',channel,
    starttime:new Date(start).toISOString(),endtime:new Date(start+WINDOW*1000).toISOString(),nodata:'204'});
  return `${row.url}?${params}`;
}

export function features(values,hz,history=[]) {
  // 0.045 Hz one-pole DC block followed by a 4 Hz low-pass. Baseline uses only earlier windows.
  const a=Math.exp(-2*Math.PI*.045/hz), b=1-Math.exp(-2*Math.PI*4/hz);
  let low=0, high=0, last=values[0], e=0, diff=0, first=0, end=0, autoc=0;
  const x=new Float64Array(values.length), slope=[];
  const lag=Math.round(hz/2), n=values.length, third=Math.floor(n/3);
  for (let i=0;i<n;i++) {
    high=a*(high+values[i]-last); last=values[i];
    low+=b*(high-low); x[i]=low;
    e+=low*low;
    if (i<third) first+=low*low;
    if (i>=n-third) end+=low*low;
    if (i>0) { const delta=low-x[i-1]; diff+=delta*delta; slope.push(Math.abs(delta)); }
    if (i>=lag) autoc+=low*x[i-lag];
  }
  if (!e) throw Error('flat');
  slope.sort((s,t)=>s-t);
  const rms=Math.sqrt(e/n);
  const raw={energy:Math.log1p(rms),brightness:Math.sqrt(diff/e)*hz,
             transients:q(slope,.98)/(rms+.01)*hz,pulse:autoc/e,direction:logEnergy(end,first)*.5};
  const normal={};
  const scales={energy:1.0,brightness:4.5,transients:12,pulse:.5,direction:.65};
  const centers={energy:6,brightness:2.1,transients:7,pulse:0,direction:0};
  for (const key of FIELDS) {
    // At startup compare adjacent sub-windows rather than treating absolute counts as comparable.
    const samples=history.map(item=>item[key]).sort((l,r)=>l-r);
    const center=samples.length?q(samples,.5):centers[key];
    const spread=samples.length>2?Math.max(scales[key]*.24,(q(samples,.9)-q(samples,.1))*.6):scales[key];
    normal[key]=clamp(logistic((raw[key]-center)/spread));
  }
  const stride=Math.ceil(n/120), waveform=[];
  for (let i=0;i<n;i+=stride) {
    let peak=0;
    for (let j=i;j<Math.min(n,i+stride);j++) if (Math.abs(x[j])>Math.abs(peak)) peak=x[j];
    waveform.push(Math.round(peak));
  }
  return {normal,raw,waveform};
}

export async function analyze(bytes,row,start, earlier=[], source={}) {
  const first=parse(bytes,false)[0];
  const actual={...row,hz:first.hz};
  const samples=windowSamples(bytes,actual,start,WINDOW);
  if (samples.count!==samples.values.length) throw Error('incomplete');
  const {normal,raw,waveform}=features(samples.values,first.hz,earlier);
  return {id:row.id,row,windowStart:start,windowEnd:start+WINDOW*1000,
    lastSample:samples.lastSampleMs,received:source.received??Date.now(),
    url:source.url??utcQuery(row,start),transport:source.transport??'FDSN',
    historic:Boolean(source.historic),providerSha256:source.providerSha256??null,sha256:await sha(bytes),size:bytes.length,hz:first.hz,
    normal,raw,waveform,baseline:earlier,bytes};
}

export function status(record,now=Date.now(),offline=false) {
  if (record.historic) return 'historical';
  if (offline || record.cached) return 'cached';
  const elapsed=now-record.windowEnd;
  return elapsed<AGE.fresh?'recent':elapsed<AGE.delayed?'delayed':'cached';
}

export function select(records,mode) {
  const used=new Set();
  return [...records].filter(item=>mode!=='greece'||item.row.cc==='GR').sort((a,b)=>{
    const date=(b.historic?0:1)-(a.historic?0:1);
    const timeRank = Math.abs(b.windowEnd-a.windowEnd)>300000 ? b.windowEnd-a.windowEnd : 0;
    const greek=(b.row.cc==='GR')-(a.row.cc==='GR');
    return date || (mode==='priority'?greek:0) || timeRank ||
      (mode==='global' ? a.row.globalRank-b.row.globalRank : a.row.rank-b.row.rank);
  }).filter(item=>{
    const key=item.id.split('.').slice(0,2).join('.');
    if (used.has(key)) return false;
    used.add(key);
    return true;
  }).slice(0,7);
}
