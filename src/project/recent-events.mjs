// SPDX-License-Identifier: AGPL-3.0-only
const portal='https://www.seismicportal.eu/fdsnws/event/1/query';
const region={minlat:'33',maxlat:'42',minlon:'18',maxlon:'31'};
const messages={
  el:{title:'Πρόσφατοι σεισμοί στην Ελλάδα και γύρω περιοχές',button:'Ζήτησε τον πιο πρόσφατο κατάλογο EMSC',
    source:'EMSC · Seismic Portal',waiting:'Ανάκτηση καταλόγου…',empty:'Δεν βρέθηκαν καταχωρίσεις στο επιλεγμένο διάστημα.',
    failed:'Ο κατάλογος δεν είναι διαθέσιμος αυτή τη στιγμή.',retrieved:'Ανάκτηση',magnitude:'Μέγεθος',depth:'Βάθος',
    note:'Τελευταίες 72 ώρες, έως 25 καταχωρίσεις του καταλόγου. Τα στοιχεία μπορεί να αναθεωρηθούν. Η υπηρεσία δέχεται το αίτημα μόνο όταν πατήσεις το κουμπί.'},
  en:{title:'Recent earthquakes in and around Greece',button:'Request the latest EMSC catalogue',
    source:'EMSC · Seismic Portal',waiting:'Retrieving catalogue…',empty:'No entries returned for this time range.',
    failed:'The catalogue is currently unavailable.',retrieved:'Retrieved',magnitude:'Magnitude',depth:'Depth',
    note:'Last 72 hours, up to 25 catalogue entries. Events may be revised. The source receives a request when you press the button.'},
};
const el=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
export function queryUrl(now) {
  const url=new URL(portal);
  url.search=new URLSearchParams({format:'json',...region,limit:'25',orderby:'time',
    starttime:new Date(now-72*60*60*1000).toISOString().slice(0,19)});
  return url.href;
}
export function eventRows(data){
  if(data?.type!=='FeatureCollection'||!Array.isArray(data.features))throw Error('catalogue response');
  return data.features.slice(0,50).flatMap(feature=>{
    const row=feature?.properties;
    const time=Date.parse(row?.time), magnitude=row?.mag, depth=row?.depth;
    if(!row||!Number.isFinite(time)||!Number.isFinite(magnitude)||magnitude< -4||magnitude>10)return [];
    return [{time,magnitude,depth:Number.isFinite(depth)&&depth>=0&&depth<1000?depth:null,
      region:typeof row.flynn_region==='string'?row.flynn_region.trim().slice(0,130):''}];
  }).sort((a,b)=>b.time-a.time).slice(0,25);
}
let cache;
export function mountRecentEvents(region){
  if(!region||region.querySelector('[data-recent-events]'))return;
  const lang=document.documentElement.lang==='en'?'en':'el';
  const w=messages[lang];
  const body=el('section');body.dataset.recentEvents='';
  const action=el('button',w.button);action.type='button';
  const status=el('p');status.setAttribute('role','status');
  const results=el('ol');
  const source=el('a',w.source);source.href='https://www.seismicportal.eu/';
  source.target='_blank';source.rel='noopener noreferrer';
  body.append(el('h3',w.title),el('p',w.note),action,status,results,source);
  region.append(body);
  const number=new Intl.NumberFormat(lang,{maximumFractionDigits:2});
  const date=new Intl.DateTimeFormat(lang,{dateStyle:'short',timeStyle:'short',timeZone:'UTC'});
  const render=({at,rows})=>{
    results.replaceChildren(...rows.map(event=>el('li',
      [date.format(event.time)+' UTC',event.region,w.magnitude+' '+number.format(event.magnitude),
        event.depth===null?'':w.depth+' '+number.format(event.depth)+' km'].filter(Boolean).join(' · '))));
    status.textContent=rows.length?w.retrieved+' '+date.format(at)+' UTC':w.empty;
  };
  action.onclick=async()=>{
    if(cache&&Date.now()-cache.at<5*60*1000){render(cache);return;}
    if(document.body.dataset.networkMode==='offline'||!navigator.onLine){
      status.textContent=lang==='el'?'Ο κατάλογος απαιτεί σύνδεση.':'The live catalogue requires a connection.';
      return;
    }
    action.disabled=true;status.textContent=w.waiting;
    const abort=new AbortController();
    const stop=()=>{if(document.body.dataset.networkMode==='offline'||!navigator.onLine)abort.abort();};
    addEventListener('atlasconnection',stop);
    const timeout=setTimeout(()=>abort.abort(),7000);
    try{
      const response=await fetch(queryUrl(Date.now()),{credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal});
      if(!response.ok&&response.status!==204)throw Error('catalogue unavailable');
      const rows=response.status===204?[]:eventRows(await response.json());
      cache={at:Date.now(),rows};render(cache);
    }catch{status.textContent=w.failed;}
    finally{removeEventListener('atlasconnection',stop);clearTimeout(timeout);action.disabled=false;}
  };
  if(cache)render(cache);
}
