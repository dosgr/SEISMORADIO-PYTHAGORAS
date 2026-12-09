// SPDX-License-Identifier: AGPL-3.0-only
import {GREECE,VIEWS,inside,selectEvents,landCountry,officialLink} from './events.mjs';
import {savedSnapshot,updateSnapshot} from './catalogue.mjs';

const root=new URL('../../',import.meta.url);
const labels={
  map:['Χάρτης σεισμικών γεγονότων','Earthquake map'],
  zone:['Προβολή','View'], greece:['🇬🇷 Ελλάδα','🇬🇷 Greece'], world:['🌍 Παγκόσμια','🌍 Worldwide'],
  region:['Γεωγραφική περιοχή','Geographic region'], all:['Ολόκληρος ο πλανήτης','Whole planet'], europe:['Ευρώπη','Europe'],asia:['Ασία','Asia'],
  africa:['Αφρική','Africa'],north:['Βόρεια Αμερική','North America'],south:['Νότια Αμερική','South America'],
  oceania:['Ωκεανία','Oceania'],antarctica:['Ανταρκτική','Antarctica'],period:['Χρονικό διάστημα','Time range'],
  '1':['Τελευταία ώρα','Past hour'],'6':['Τελευταίες 6 ώρες','Past 6 hours'],'24':['Τελευταίες 24 ώρες','Past 24 hours'],
  '48':['Τελευταίες 48 ώρες','Past 48 hours'],'168':['Τελευταίες 7 ημέρες','Past 7 days'],'720':['Τελευταίες 30 ημέρες','Past 30 days'],
  magnitude:['Μέγεθος','Magnitude'], any:['Όλοι οι διαθέσιμοι σεισμοί','All available events'], depth:['Βάθος','Depth'],
  anyDepth:['Όλα τα βάθη','All depths'], sort:['Ταξινόμηση','Sort by'],time:['Χρόνος','Time'],
  place:['Περιοχή','Place'],country:['Χώρα','Country'],coordinates:['Συντεταγμένες','Coordinates'],source:['Πηγή','Source'],
  refresh:['Ανανέωση','Refresh'], reset:['Επαναφορά','Reset view'], fullscreen:['Πλήρης οθόνη','Fullscreen'],
  boundaries:['Όρια πλακών','Plate boundaries'], plates:['Κύριες πλάκες','Major plates'],
  ring:['Ειρηνικός','Pacific Ring of Fire'], med:['Μεσόγειος','Mediterranean'],
  loading:['Ανάκτηση δημοσιευμένων καταγραφών…','Retrieving published events…'],
  unavailable:['Αδυναμία ενημέρωσης. Δεν υπάρχουν αποθηκευμένες καταγραφές για αυτά τα φίλτρα.','Update unavailable. No saved records match this request.'],
  ready:['Πρόσφατος δημοσιευμένος κατάλογος','Recently published catalogue'], fallback:['Εναλλακτική πηγή','Fallback source'],
  cached:['Αποθηκευμένα δεδομένα. Νεότεροι σεισμοί ενδέχεται να λείπουν.','Saved data. Newer earthquakes may be missing.'],
  offline:['Χωρίς σύνδεση','Offline'],updated:['Τελευταία επιτυχής ενημέρωση','Last successful update'],
  empty:['Ο διαθέσιμος κατάλογος δεν έχει γεγονότα που να ταιριάζουν στα φίλτρα.','The available catalogue has no events matching these filters.'],
  coverage:['Η προβολή Ελλάδας περιλαμβάνει Αιγαίο, Ιόνιο, Βαλκάνια και Ανατολική Μεσόγειο. Η κάλυψη μικρών σεισμών διαφέρει ανά χώρα και πηγή.',
    'The Greece view includes the Aegean, Ionian, Balkans and Eastern Mediterranean. Coverage of small events varies by country and source.'],
  coverageWorld:['Τα φίλτρα ηπείρων χρησιμοποιούν γεωγραφικά πλαίσια που περιλαμβάνουν και θαλάσσιες περιοχές. Η Ανταρκτική απεικονίζεται έως το όριο της προβολής.',
    'Continent filters use geographic boxes, including offshore areas. Antarctica is shown as far as the projection permits.'],
  capped:['Η πηγή έφτασε το όριο αποτελεσμάτων. Η λίστα μπορεί να είναι μερική.','The source reached its result limit. The list may be incomplete.'],
  legend:['Χρώμα και μέγεθος κύκλου = καταγεγραμμένο μέγεθος, όχι κίνδυνος ή τοπική ένταση. Οι αριθμοί σε ομάδες δηλώνουν πλήθος.',
    'Colour and circle size encode recorded magnitude only. Group labels show event counts.'],
  count:['Σύνολο φίλτρων','Filtered count'], strongest:['Μεγαλύτερος στα φίλτρα','Largest in filters'], latest:['Πιο πρόσφατος','Most recent'],
  largestGR:['Μεγαλύτερος στην ξηρά της Ελλάδας','Largest on Greek land'], largestWorld:['Μεγαλύτερος στον παγκόσμιο κατάλογο','Largest in world catalogue'],
  strongGR:['Καταγράφηκε M≥5 στην ξηρά της Ελλάδας','M≥5 recorded on Greek land'],
  strongNear:['Καταγράφηκε M≥5 στην ευρύτερη περιοχή','M≥5 recorded in the wider region'],
  previous:['Προηγούμενα','Previous'],next:['Επόμενα','Next'],select:['Επίλεξε επίκεντρο ή γραμμή του πίνακα.','Select an epicentre or a table row.'],
  minutes:['λεπτά πριν','minutes ago'],greeceTime:['Ώρα Ελλάδας','Greece time'],estimate:['Εκτίμηση','Estimate'],
  official:['Επίσημη καταγραφή','Official record'], unknown:['Δεν παρέχεται','Unavailable'],
  mapProblem:['Το χαρτογραφικό επίπεδο δεν φορτώθηκε. Ο πίνακας παραμένει διαθέσιμος.','The map layer failed to load. The table remains available.'],
};
const severity=[[-Infinity,'#5fe2af','<3'],[3,'#f8df78','3–<4'],[4,'#ffb169','4–<5'],[5,'#ff727d','5–<6'],[6,'#cb91ff','6–<7'],[7,'#ad79ff','7–<8'],[8,'#ff65c5','≥8']];
const hours=[1,6,24,48,168,720];
const interval=120000;
const mapAssets=new Map();
function asset(name){
  if(!mapAssets.has(name)){
    const download=fetch(new URL('assets/observatory/'+name+'.json',root)).then(r=>{
      if(!r.ok)throw Error('map asset');
      return r.json();
    }).catch(error=>{mapAssets.delete(name);throw error;});
    mapAssets.set(name,download);
  }
  return mapAssets.get(name);
}
let leaflet;
function loadLeaflet(){
  leaflet??=import(new URL('vendor/leaflet/leaflet.js',root)).then(()=>window.L).catch(error=>{leaflet=null;throw error;});
  return leaflet;
}
const el=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const tone=m=>severity.findLast(([threshold])=>m>=threshold)[1];
const strongest=rows=>rows.reduce((best,row)=>!best||row.magnitude>best.magnitude?row:best,null);
const freshest=rows=>rows.reduce((best,row)=>!best||row.time>best.time?row:best,null);
const nativeTime=(lang,zone)=>new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'long',timeZone:zone});

export function mountObservatory(section){
  if(!section||section.querySelector('[data-observatory]'))return;
  let lang=document.documentElement.lang==='el'?'el':'en';
  const w=key=>labels[key]?.[lang==='el'?0:1]??key;
  const local=(el,en)=>lang==='el'?el:en;
  const numbers=value=>new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(value);
  let snapshot,worldSnapshot,rows=[],page=0,selected,map,L,basemap,annotation,layer,plateLayer,political=null,worldPolitical=null;
  let visible=false,lastAttempt=0,controller,serial=0,boot,requestState='',lastFilter='',readingCache=false;
  const panel=el('section');panel.dataset.observatory='';
  const controls=el('div');controls.className='quake-controls';
  const input=(key,pairs,init)=>{
    const label=el('label'), title=el('span'), select=el('select');
    select.dataset.filter=key;label.append(title,select);controls.append(label);
    const translate=()=>{title.textContent=w(key);const current=select.value||init;
      select.replaceChildren(...pairs.map(([value,caption])=>new Option(typeof caption==='function'?caption():w(caption),value)));
      select.value=current;};
    translate();return {label,select,translate};
  };
  const button=(key,click,parent=controls)=>{
    const b=el('button',w(key));b.type='button';b.dataset.action=key;b.addEventListener('click',click);parent.append(b);return b;
  };
  const zone=input('zone',[['greece','greece'],['world','world']],'greece');
  const area=input('region',Object.keys(VIEWS).map(k=>[k,k==='world'?'all':k]),'world');
  const time=input('period',hours.map(x=>[x,String(x)]),'24');
  const magnitude=input('magnitude', [['all','any'],...[2,3,4,5,6,7,8].map(x=>[x,()=>x+'+'])],'all');
  const depth=input('depth',[['all','anyDepth'],['0:70',()=>'0–<70 km'],['70:300',()=>'70–<300 km'],['300:1000',()=>'300+ km']],'all');
  const sort=input('sort',[['time','time'],['magnitude','magnitude'],['depth','depth']],'time');
  const refresh=button('refresh',()=>void synchronize(true));const reset=button('reset',()=>fit());
  const full=button('fullscreen',async()=>{
    if(document.fullscreenElement===panel){await document.exitFullscreen();return;}
    if(panel.classList.contains('quake-expanded')){panel.classList.remove('quake-expanded');full.setAttribute('aria-pressed','false');return;}
    try {if(panel.requestFullscreen){await panel.requestFullscreen();return;}}catch{}
    panel.classList.add('quake-expanded');full.setAttribute('aria-pressed','true');
  });
  const layers=el('div');layers.className='quake-controls quake-layers';
  const chooseLayer=(key)=>{
    const wrapper=el('label'),box=el('input');box.type='checkbox';
    const title=el('span',w(key));wrapper.append(box,title);layers.append(wrapper);
    box.addEventListener('change',()=>void renderPlates());
    return {box,title,key};
  };
  const boundaries=chooseLayer('boundaries'),plates=chooseLayer('plates');
  const ring=button('ring',()=>regionShortcut('oceania',[12,172],2),layers);
  const med=button('med',()=>regionShortcut('europe',[37,20],5),layers);
  const status=el('p');status.className='quake-status';status.setAttribute('role','status');
  const coverage=el('p');coverage.className='quake-muted';
  const caveat=el('p');caveat.className='quake-muted';
  const stats=el('dl');stats.className='quake-stats';
  const visual=el('div');visual.className='quake-map';visual.setAttribute('role','region');
  const mapStatus=el('p');mapStatus.className='quake-muted';mapStatus.hidden=true;
  const legend=el('div');legend.className='quake-legend';
  const keyText=el('p');
  const detail=el('div');detail.className='quake-detail';detail.setAttribute('aria-live','polite');
  const pager=el('div');pager.className='quake-pagination';
  const prev=button('previous',()=>{page--;renderTable();},pager);
  const position=el('span');pager.append(position);
  const more=button('next',()=>{page++;renderTable();},pager);
  const table=el('table');const head=el('thead'),body=el('tbody');table.append(head,body);
  const scroll=el('div');scroll.className='quake-table';scroll.append(table);
  panel.append(controls,layers,status,coverage,caveat,stats,visual,mapStatus,legend,keyText,detail,scroll,pager);
  section.append(panel);
  const athens=()=>nativeTime(lang,'Europe/Athens');
  const utc=()=>nativeTime(lang,'UTC');
  const currentFilters=()=>({now:Date.now(),hours:Number(time.select.value),
    region:zone.select.value==='greece'?GREECE:area.select.value==='world'?null:VIEWS[area.select.value],
    magnitude:magnitude.select.value==='all'?-Infinity:Number(magnitude.select.value),
    depth:depth.select.value==='all'?null:depth.select.value.split(':').map(Number),sort:sort.select.value});
  const isOffline=()=>!navigator.onLine||document.body.dataset.networkMode==='offline';
  const eventTitle=r=>r?'M '+numbers(r.magnitude)+' · '+(r.place||w('unknown')):'—';
  const boundsFor=(key)=>key==='greece'?GREECE:VIEWS[key];
  const formatDepth=r=>r.depth===null?'—':numbers(r.depth)+' km';
  const currentView=()=>zone.select.value==='greece'?'greece':area.select.value;

  function translate(){
    for(const input of [zone,area,time,magnitude,depth,sort])input.translate();
    for(const command of [refresh,reset,full,ring,med,prev,more]) command.textContent=w(command.dataset.action);
    for(const layer of [plates,boundaries])layer.title.textContent=w(layer.key);
    visual.setAttribute('aria-label',w('map'));keyText.textContent=w('legend');mapStatus.textContent=w('mapProblem');
    coverage.textContent=w('coverage')+' '+w('coverageWorld');
    const headers=el('tr');for(const name of ['time','magnitude','place','depth','source']){const th=el('th',w(name));th.scope='col';headers.append(th);}
    head.replaceChildren(headers);
    legend.replaceChildren(...severity.map(([,color,label])=>{
      const item=el('span',label),dot=el('i');dot.style.background=color;dot.setAttribute('aria-hidden','true');item.prepend(dot);return item;
    }));
    render();
  }

  function fit(){
    if(!map)return;
    const [south,west,north,east]=boundsFor(currentView());
    map.fitBounds([[south,west],[north,west>east?east+360:east]],{animate:false});
  }
  async function baselayer(){
    if(!map)return;
    const region=currentView()==='greece', key=region?'region':'world';
    try{
      const data=await asset(key);
      if((currentView()==='greece')!==region)return;
      map.removeLayer(basemap);map.removeLayer(annotation);
      if(!region)worldPolitical=data.features;
      const makeLand=(features,shift=0)=>L.geoJSON(features,{pane:'quakeLand',interactive:false,
        coordsToLatLng:([x,y])=>L.latLng(y,x+shift),
        style:{color:'#406477',weight:1,fillColor:'#243d49',fillOpacity:1}});
      const background=[makeLand(data)];
      if(!region){
        background.push(makeLand(data.features.filter(f=>f.bbox[0]<-115),360));
        background.push(makeLand(data.features.filter(f=>f.bbox[2]>115),-360));
      }
      basemap=L.featureGroup(background).addTo(map);
      const places=data.features.filter(f=>f.properties.rank<=(region?6:3)).map(f=>f.properties);
      if(region)places.push(
        {el:'Αιγαίο',en:'Aegean Sea',label:[38.8,25.15]},{el:'Ιόνιο',en:'Ionian Sea',label:[38.2,19.5]},
        {el:'Κρήτη',en:'Crete',label:[35.06,24.8]},{el:'Ανατολική Μεσόγειος',en:'Eastern Mediterranean',label:[33.65,28.2]});
      annotation=L.layerGroup(places.map(p=>{
        const text=el('span',p[lang]);const icon=L.divIcon({html:text,className:'quake-label',iconSize:[100,18],iconAnchor:[50,9]});
        return L.marker(p.label,{icon,interactive:false,keyboard:false,zIndexOffset:-500});
      })).addTo(map);
      basemap.bringToBack();renderDetails();
    }catch{mapStatus.hidden=false;}
  }
  async function renderPlates(){
    if(!map)return;
    plateLayer.clearLayers();
    const flags=[boundaries.box.checked,plates.box.checked];
    for(const [i,name] of ['plates','plate-polygons'].entries()){
      if(!flags[i])continue;
      try{
        const data=await asset(name);
        if(![boundaries,plates][i].box.checked)continue;
        const paths=L.geoJSON(data,{pane:'quakePlates',style:{color:i?'#86acca':'#ffce87',weight:i?1:1.55,
          fillOpacity:i?.15:0,dashArray:i?'4 5':null},interactive:Boolean(i)});
        if(i)paths.eachLayer(line=>{const p=line.feature.properties;line.bindTooltip(el('span',p.PlateName??p.Plate??p.plate??p.Name??p.name??p.Code??p.code??''));});
        plateLayer.addLayer(paths);
      }catch{mapStatus.hidden=false;}
    }
    basemap?.bringToBack();
  }
  function regionShortcut(key,center,zoom){
    zone.select.value='world';area.select.value=key;
    boundaries.box.checked=true;
    void changeRequest(false);
    map?.setView(center,zoom);
    void renderPlates();
  }
  function initMap(){
    boot??=loadLeaflet().then(async library=>{
      if(!library)throw Error('map initialization');
      L=library;map=L.map(visual,{scrollWheelZoom:false,worldCopyJump:true,minZoom:1,maxZoom:10,preferCanvas:true,maxBounds:[[-88,-360],[88,360]]});
      map.createPane('quakeLand').style.zIndex=330;
      map.createPane('quakePlates').style.zIndex=380;
      L.control.scale({imperial:false}).addTo(map);
      map.attributionControl.setPrefix('Leaflet');
      map.attributionControl.addAttribution('Natural Earth · Bird / Ahlenius (PB2002)');
      basemap=L.layerGroup().addTo(map);annotation=L.layerGroup().addTo(map);
      plateLayer=L.layerGroup().addTo(map);layer=L.layerGroup().addTo(map);
      map.on('moveend',redraw);
      new ResizeObserver(()=>map.invalidateSize({pan:false})).observe(visual);
      fit();await baselayer();
      void asset('region').then(x=>{political=x.features;render();}).catch(()=>{});
      redraw();
    }).catch(()=>{mapStatus.hidden=false;});
    return boot;
  }
  const normalizedLon=(lon,center)=>lon+360*Math.round((center-lon)/360);
  function redraw(){
    if(!map)return;
    layer.clearLayers();
    const center=map.getCenter().lng;
    const grouped=new Map(), bounds=map.getBounds().pad(.15);
    const shown=rows.filter(r=>bounds.contains([r.lat,normalizedLon(r.lon,center)]));
    if(shown.length>220&&map.getZoom()<9){
      for(const row of shown){
        if(row===selected||row.magnitude>=7)continue;
        const p=map.latLngToContainerPoint([row.lat,normalizedLon(row.lon,center)]);
        const key=Math.floor(p.x/42)+','+Math.floor(p.y/42);
        const box=grouped.get(key)??[];box.push(row);grouped.set(key,box);
      }
    }
    const marker=r=>{
      const color=tone(r.magnitude);
      L.circleMarker([r.lat,normalizedLon(r.lon,center)],{radius:Math.max(4,4+r.magnitude*1.15),color,
        fillColor:color,fillOpacity:r===selected?.9:.64,weight:r===selected||r.magnitude>=7?3:1.3}).addTo(layer)
        .bindTooltip(el('span',eventTitle(r))).on('click',()=>choose(r,false));
    };
    if(!grouped.size)shown.forEach(marker);
    else {
      shown.filter(r=>r===selected||r.magnitude>=7).forEach(marker);
      for(const items of grouped.values()){
        if(items.length===1){marker(items[0]);continue;}
        const anchor=strongest(items);
        const point=[anchor.lat,normalizedLon(anchor.lon,center)];
        const label=el('span',String(items.length));label.style.borderColor=tone(anchor.magnitude);
        L.marker(point,{icon:L.divIcon({className:'quake-cluster',html:label,iconSize:[34,28],iconAnchor:[17,14]}),alt:String(items.length)})
          .addTo(layer).on('click',()=>map.setView(point,Math.min(map.getZoom()+2,10)));
      }
    }
  }
  function choose(row,move){
    selected=row;
    if(move&&map){const near=normalizedLon(row.lon,map.getCenter().lng);map.setView([row.lat,near],Math.max(map.getZoom(),5));}
    renderDetails();renderTable();redraw();
  }
  function renderDetails(){
    detail.replaceChildren();
    if(!selected){detail.append(el('p',w('select')));return;}
    const r=selected;
    detail.append(el('strong',eventTitle(r)));
    const realCountry=landCountry(r,(zone.select.value==='greece'?political:worldPolitical)??[])??null;
    const values=[['magnitude',numbers(r.magnitude)+(r.type?' '+r.type:'')],['depth',formatDepth(r)],
      ['country',realCountry?.[lang]??w('unknown')],['coordinates',r.lat.toFixed(4)+', '+r.lon.toFixed(4)],
      ['greeceTime',athens().format(r.time)],['UTC',utc().format(r.time)],['time',numbers(Math.max(0,Math.floor((Date.now()-r.time)/60000)))+' '+w('minutes')],
      ['source',r.source],['estimate',r.status==='reviewed'?local('Ελεγμένη','Reviewed'):r.status==='automatic'?local('Αυτόματη','Automatic'):r.status||w('unknown')]];
    const list=el('dl');
    for(const [key,value] of values)list.append(el('dt',w(key)),el('dd',value));
    const a=el('a',w('official'));a.href=officialLink(r);a.target='_blank';a.rel='noopener noreferrer';
    detail.append(list,a);
  }
  function renderTable(){
    const pages=Math.max(1,Math.ceil(rows.length/20));
    page=Math.min(Math.max(0,page),pages-1);
    position.textContent=(page+1)+' / '+pages;prev.disabled=page===0;more.disabled=page>=pages-1;
    body.replaceChildren(...rows.slice(page*20,page*20+20).map(r=>{
      const tr=el('tr'), place=el('td');
      if(selected===r)tr.className='quake-selected';
      const link=el('button',r.place||w('unknown'));link.type='button';link.onclick=()=>choose(r,true);place.append(link);
      const m=el('td',numbers(r.magnitude));m.style.color=tone(r.magnitude);
      tr.append(el('td',athens().format(r.time)),m,place,el('td',formatDepth(r)),el('td',r.source));
      return tr;
    }));
  }
  function render(){
    area.label.hidden=zone.select.value==='greece';
    const f=currentFilters();
    rows=selectEvents(snapshot?.events??[],f);
    if(selected&&!rows.includes(selected))selected=null;
    const brief=[['count',snapshot?rows.length:'—'],['strongest',eventTitle(strongest(rows))],['latest',eventTitle(freshest(rows))],
      ['updated',snapshot?athens().format(snapshot.at):'—']];
    const recentRegional=selectEvents(snapshot?.events??[],{...f,region:GREECE,depth:null,magnitude:5,sort:'magnitude'});
    const grStrong=recentRegional.find(r=>landCountry(r,political??[])?.code==='GRC');
    if(snapshot&&political&&zone.select.value==='greece'){
      const allGreece=selectEvents(snapshot.events,{...f,region:GREECE,magnitude:-Infinity,depth:null,sort:'magnitude'});
      brief.push(['largestGR',eventTitle(allGreece.find(row=>landCountry(row,political)?.code==='GRC'))]);
    }
    const global=zone.select.value==='world'?snapshot:worldSnapshot;
    if(global&&global.hours===f.hours){
      const inPeriod=selectEvents(global.events,{...f,region:null,magnitude:-Infinity,depth:null,sort:'magnitude'});
      brief.push(['largestWorld',eventTitle(inPeriod[0])]);
    }
    if(grStrong||recentRegional.length)brief.push([grStrong?'strongGR':'strongNear',eventTitle(grStrong??recentRegional[0])]);
    stats.replaceChildren(...brief.map(([key,value])=>{
      const card=el('div');if(key.startsWith('strong')&&key!=='strongest')card.className='quake-strong';
      const dt=el('dt',w(key)),dd=el('dd',String(value));card.append(dt,dd);return card;
    }));
    const prefix=isOffline()?w('offline')+' · ':'';
    const stale=Boolean(snapshot&&(isOffline()||requestState!=='ready'));
    const description=stale?w('cached'):requestState?w(requestState):'';
    const sample=snapshot?' · '+snapshot.source+(snapshot.source!==snapshot.primary?' · '+w('fallback'):''):'';
    status.textContent=prefix+description+sample+(snapshot?' · '+w('updated')+' '+athens().format(snapshot.at):'');
    caveat.textContent=(snapshot?.capped?w('capped')+' ':'')+(snapshot&&!rows.length?w('empty'):'');
    renderDetails();renderTable();redraw();
  }
  async function synchronize(force=false){
    if(isOffline()){
      controller?.abort();requestState='unavailable';render();return;
    }
    if(!force&&(!visible||document.hidden||!section.open))return;
    if(readingCache||controller||Date.now()-lastAttempt<(force?10000:interval))return;
    const selection=serial;
    const requestedZone=zone.select.value, requestedHours=Number(time.select.value);
    const pending=new AbortController();controller=pending;lastAttempt=Date.now();
    requestState='loading';render();
    try{
      const result=await updateSnapshot(requestedZone,requestedHours,pending.signal);
      if(selection!==serial)return;
      snapshot=result;if(requestedZone==='world')worldSnapshot=result;
      requestState='ready';
    }catch{if(selection===serial)requestState='unavailable';}
    finally{if(controller===pending)controller=null;if(selection===serial)render();}
  }
  async function changeRequest(move=true){
    const zoneKey=zone.select.value, h=Number(time.select.value);
    const key=zoneKey+'/'+h;
    if(move){fit();void baselayer();}
    if(key===lastFilter){render();return;}
    lastFilter=key;const check=++serial;readingCache=true;
    controller?.abort();controller=null;snapshot=null;selected=null;lastAttempt=0;page=0;
    requestState=isOffline()?'unavailable':'loading';render();
    const [prior,global]=await Promise.all([savedSnapshot(zoneKey,h),savedSnapshot('world',h)]).catch(()=>[null,null]);
    if(serial!==check)return;
    readingCache=false;
    snapshot=prior;worldSnapshot=global;render();
    if(!prior||Date.now()-prior.at>=interval)void synchronize();
    else{requestState='ready';lastAttempt=prior.at;render();}
  }
  const onOpen=()=>{
    if(!section.open){controller?.abort();return;}
    void initMap();void changeRequest(false).then(()=>synchronize());
  };
  section.addEventListener('toggle',onOpen);
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;if(visible&&section.open)void synchronize();
  },{rootMargin:'100px'});
  observer.observe(panel);
  for(const entry of [zone,area,time])entry.select.addEventListener('change',()=>void changeRequest());
  for(const entry of [magnitude,depth,sort])entry.select.addEventListener('change',()=>{page=0;render();});
  const connection=()=>{if(section.open){if(!isOffline())lastAttempt=0;void synchronize();}};
  for(const name of ['online','offline','atlasconnection'])addEventListener(name,connection);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)controller?.abort();else if(section.open)void synchronize();});
  document.addEventListener('fullscreenchange',()=>full.setAttribute('aria-pressed',String(document.fullscreenElement===panel)));
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'){panel.classList.remove('quake-expanded');full.setAttribute('aria-pressed','false');}});
  new MutationObserver(()=>{lang=document.documentElement.lang==='el'?'el':'en';translate();void baselayer();})
    .observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  setInterval(()=>{if(section.open&&visible&&!document.hidden)void synchronize();},interval);
  translate();onOpen();
}
