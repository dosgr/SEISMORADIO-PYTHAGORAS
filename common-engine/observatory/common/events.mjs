// SPDX-License-Identifier: AGPL-3.0-only
export const HOUR = 3600000;
export const GREECE = [33, 18, 42, 31];
export const VIEWS = {
  world: [-85, -180, 85, 180], europe: [34, -26, 73, 52],
  asia: [-11, 25, 82, -167], africa: [-36, -26, 39, 61],
  north: [7, -170, 84, -19], south: [-57, -84, 15, -29],
  oceania: [-56, 110, 0, -108], antarctica: [-89, -180, -55, 180],
};
const periods = {1:'hour', 24:'day', 168:'week', 720:'month'};
const emsc = 'https://www.seismicportal.eu/fdsnws/event/1/query';
const usgs = 'https://earthquake.usgs.gov/fdsnws/event/1/query';
export const LIMIT = 3000;

export function inside(lat, lon, [south, west, north, east]) {
  return lat >= south && lat <= north && (west <= east ? lon >= west && lon <= east : lon >= west || lon <= east);
}

export function endpoint(source, zone, hours, now) {
  if (source === 'USGS' && zone === 'world' && periods[hours]) {
    return 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_'+periods[hours]+'.geojson';
  }
  const params = new URLSearchParams({
    format:source === 'USGS'?'geojson':'json', limit:LIMIT, orderby:'time',
    starttime:new Date(now-hours*HOUR).toISOString().slice(0,19),
    endtime:new Date(now).toISOString().slice(0,19),
  });
  if (zone === 'greece') ['minlatitude','minlongitude','maxlatitude','maxlongitude'].forEach((key,i)=>params.set(key,GREECE[i]));
  return (source === 'USGS'?usgs:emsc)+'?'+params;
}

const finite = value => typeof value === 'number' && Number.isFinite(value);
const date = value => finite(value)?value:typeof value === 'string'?Date.parse(value):NaN;
const text = (value, limit=120) => typeof value === 'string'?value.trim().slice(0,limit):'';

export function normalize(payload, source) {
  if (payload?.type !== 'FeatureCollection' || !Array.isArray(payload.features)) throw Error('Invalid event catalogue');
  const found = new Map();
  for (const feature of payload.features.slice(0, 25000)) {
    const p = feature?.properties;
    const coordinates = feature?.geometry?.coordinates;
    if (!p || feature.geometry?.type !== 'Point' || !Array.isArray(coordinates)) continue;
    const [lon,lat,rawDepth] = coordinates;
    const id = text(feature.id ?? p.unid,100);
    const magnitude = p.mag, time = date(p.time);
    if (!id || ![lon,lat,magnitude,time].every(finite) || Math.abs(lat)>90 || Math.abs(lon)>180 || magnitude< -5 || magnitude>11) continue;
    const updated = date(p.updated ?? p.lastupdate);
    const entry = {
      id, source, lat, lon, time, magnitude, updated:finite(updated)?updated:time,
      depth:finite(p.depth)?p.depth:finite(rawDepth)?(source==='EMSC'?-rawDepth:rawDepth):null,
      place:text(p.place ?? p.flynn_region), type:text(p.magType ?? p.magtype,24),
      status:text(p.status ?? p.evaluation_status ?? p.evaluationStatus,32),
    };
    if (!found.has(id) || found.get(id).updated <= entry.updated) found.set(id,entry);
  }
  return [...found.values()].sort((a,b)=>b.time-a.time);
}

export function selectEvents(rows, {now,hours,region,magnitude,depth,sort}) {
  const values = rows.filter(r=>r.time>=now-hours*HOUR && r.time<=now &&
    r.magnitude>=magnitude && (!region||inside(r.lat,r.lon,region)) &&
    (!depth||(r.depth!==null&&r.depth>=depth[0]&&r.depth<depth[1])));
  if(sort==='magnitude')values.sort((a,b)=>b.magnitude-a.magnitude||b.time-a.time);
  if(sort==='depth')values.sort((a,b)=>(a.depth??Infinity)-(b.depth??Infinity)||b.time-a.time);
  if(sort==='time')values.sort((a,b)=>b.time-a.time);
  return values;
}

export function officialLink(event) {
  const code=encodeURIComponent(event.id);
  return event.source==='USGS'?'https://earthquake.usgs.gov/earthquakes/eventpage/'+code+'/executive':
    'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&eventid='+code;
}

function inRing(x,y,ring){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i], [c,d]=ring[j];
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
  }
  return inside;
}
export function landCountry(event, features) {
  for(const feature of features){
    if(feature.bbox&&!inside(event.lat,event.lon,[feature.bbox[1],feature.bbox[0],feature.bbox[3],feature.bbox[2]]))continue;
    const {type,coordinates}=feature.geometry;
    const polygons=type==='Polygon'?[coordinates]:coordinates;
    if(polygons.some(([exterior,...holes])=>inRing(event.lon,event.lat,exterior)&&!holes.some(ring=>inRing(event.lon,event.lat,ring))))return feature.properties;
  }
  return null;
}
