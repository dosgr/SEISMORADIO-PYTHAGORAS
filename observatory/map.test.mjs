import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {endpoint, normalize,selectEvents,inside,GREECE,VIEWS,landCountry,officialLink} from '../radio/src/project/events.mjs';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const now=Date.parse('2025-02-10T22:04:00Z');
const emsc=read('./upstream/EMSC.data');
const usgs=read('./upstream/USGS-HIST.data');
test('real historical catalogues normalize separate depths and official links',()=>{
  const a=normalize(emsc,'EMSC'),b=normalize(usgs,'USGS');
  assert.equal(a.length,22);assert.equal(b.length,2);
  assert.equal(a[0].depth,12.4);
  assert.equal(a[0].type,'ml');
  assert.equal(b[0].status,'reviewed');
  assert.match(officialLink(a[0]),/eventid=20250210_0000403/);
  assert.ok(a.every(x=>inside(x.lat,x.lon,GREECE)));
});
test('revision of the same official ID replaces original magnitude and coordinates',()=>{
  const latest=structuredClone(emsc.features[0]);latest.properties.mag=4.2;
  latest.geometry.coordinates[0]=23;latest.properties.lastupdate='2025-02-12T00:00:00Z';
  const revised=normalize({type:'FeatureCollection',features:[latest,...emsc.features]},'EMSC');
  assert.equal(revised.length,22);assert.equal(revised[0].magnitude,4.2);assert.equal(revised[0].lon,23);
});
test('magnitude, region, depth, time, antimeridian and ordering compose',()=>{
  const options={now,hours:24,region:GREECE,magnitude:3,depth:[0,70],sort:'magnitude'};
  const values=selectEvents(normalize(emsc,'EMSC'),options);
  assert.ok(values.length>0&&values.length<22);
  assert.ok(values.every(x=>x.magnitude>=3&&x.depth<70));
  assert.ok(values[0].magnitude>=values.at(-1).magnitude);
  assert.equal(inside(55,-176,VIEWS.asia),true);
  assert.equal(inside(55,0,VIEWS.asia),false);
  assert.match(endpoint('USGS','world',720,now),/all_month/);
  assert.match(endpoint('EMSC','greece',6,now),/minlatitude=33/);
});
test('Natural Earth assigns Athens to Greece without assigning the open ocean',()=>{
  const {features}=read('./map-data/region.json');
  assert.equal(landCountry({lat:37.9838,lon:23.7275},features).code,'GRC');
  assert.equal(landCountry({lat:34,lon:22},features),null);
});
