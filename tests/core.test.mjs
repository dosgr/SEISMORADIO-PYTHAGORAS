import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parse} from '../vendor/seismo-mseed.js';
import {analyze,select,status,sha} from '../src/seismic.js';
import {STYLE,VERSION,createState,generateBar} from '../src/score.js';
import {verifyProof,encodeProof} from '../src/proof.js';
import {unpack} from '../src/seedlink.js';

const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url)));
const json=async name=>JSON.parse(new TextDecoder().decode(await file(name)));
const catalog=await json('../data/stations.json');
const archive=await json('../data/archive/fixture-manifest.json');
const all=[];
function joined(parts) {return Uint8Array.from(parts.flatMap(part=>[...part.raw]));}
for(const source of archive.data) {
  const bytes=await file('../data/archive/'+source.file);
  assert.equal(await sha(bytes),source.sha256);
  const records=parse(bytes,false);
  for(const entry of source.channels) {
    const row=catalog.find(row=>row.id===entry.id&&row.provider===source.provider);
    assert.ok(row);
    all.push(await analyze(joined(records.filter(piece=>piece.id===entry.id)),row,Date.parse(source.window_start),[],
      {historic:true,received:Date.parse(source.capture_utc),url:source.source_url}));
  }
}
const inputs=records=>records.map(({id,normal,sha256})=>({id,normal,sha256}));
const greek=select(all,'greece'),global=select(all,'global'),priority=select(all,'priority');

test('strict validated archives, all modes and at least five international streams',()=>{
  assert.equal(greek.length,7);
  assert.ok(greek.every(record=>record.row.cc==='GR'));
  assert.ok(priority.filter(record=>record.row.cc==='GR').length>=3);
  assert.ok(global.filter(record=>record.row.cc!=='GR').length>=5);
  for(const record of all) {
    assert.equal(status(record),'historical');
    assert.equal(record.waveform.length,120);
    assert.ok(record.sha256.match(/^[a-f0-9]{64}$/));
  }
});
test('partial coverage is rejected and stale inputs retain honest status',async()=>{
  const r=greek[0], pieces=parse(r.bytes,false);
  await assert.rejects(analyze(pieces[0].raw,r.row,r.windowStart));
  assert.equal(status({...r,historic:false},r.windowEnd+11000),'recent');
  assert.equal(status({...r,historic:false},r.windowEnd+360000),'delayed');
  assert.equal(status({...r,historic:false},r.windowEnd+360000,true),'cached');
  assert.equal(status({...r,historic:false},r.windowEnd+960000),'cached');
});
test('quiet and elevated Samos observations affect controlled musical outputs',async()=>{
  const source=await json('fixtures/Samos-manifest.json');
  const before=await file('fixtures/HL-Samos-quiet.mseed'), during=await file('fixtures/HL-Samos-event.mseed');
  const allBefore=parse(before,false),allDuring=parse(during,false),states=[];
  // Validated 45-second windows in the upstream responses across the event and quiet time.
  for(const id of [...new Set(allBefore.map(n=>n.id))]) {
    const row=catalog.find(row=>row.id===id);
    if(!row)continue;
    const start1=Date.parse(source[0].channels.find(n=>n.id===id).start);
    const start2=Date.parse(source[1].channels.find(n=>n.id===id).start);
    const l=await analyze(joined(allBefore.filter(n=>n.id===id)),row,Math.ceil(start1/1000)*1000+15000);
    const r=await analyze(joined(allDuring.filter(n=>n.id===id)),row,Math.ceil(start2/1000)*1000+15000,[l.raw]);
    states.push([l,r]);
  }
  assert.ok(Object.keys(source).length);
  assert.ok(states.length>=5);
  assert.ok(states.filter(([l,r])=>r.raw.energy>l.raw.energy+.5).length>=4);
  const start=createState(3090,'symphony');
  assert.notDeepEqual(generateBar(start,inputs(states.map(([l])=>l))).bar,generateBar(start,inputs(states.map(([,r])=>r))).bar);
});
test('evidence verifies raw bytes, feature values and rule-based notes',async()=>{
  const before=createState(516,'space'),used=inputs(global);
  const bar=generateBar(before,used).bar;
  const bundle=encodeProof({format:'SEISMORADIO evidence v1',algorithm:VERSION,
    seed:516,frames:[{before,inputs:used,bar}],sources:global});
  assert.equal(await verifyProof(bundle),1);
  const previousFormat=['EARTH','FM','evidence','v1'].join(' ');
  assert.equal(await verifyProof({...bundle,format:previousFormat}),1);
  const malformed=structuredClone(bundle);
  malformed.frames[0].bar.notes[0].pitch++;
  await assert.rejects(verifyProof(malformed),/score/);
  const altered=structuredClone(bundle);
  altered.sources[0].sha256='0'.repeat(64);
  await assert.rejects(verifyProof(altered),/SHA/);
});
test('SeedLink framing retains only the original miniSEED bytes',()=>{
  const controls=Uint8Array.of(83,69,50,68,4,0,0,0,0,0,0,0,0,0,0,0,1,65,11,12,13,14);
  assert.deepEqual(unpack(controls),Uint8Array.of(11,12,13,14));
  assert.equal(unpack(controls.slice(0,-1)),null);
});
for(const channel of Object.keys(STYLE)) test(`24h virtual musical clock, retained and recovered frames — ${channel}`,()=>{
  let state=createState(101,channel),clock=0,notes=0;
  let previousBar;
  const fresh=inputs(priority),alternate=inputs(global);
  const samples=new Set();
  while(clock<86400) {
    const payload=clock<220||clock>550?fresh:alternate;
    const result=generateBar(state,payload);
    assert.ok(result.bar.notes.length>2);
    assert.ok(result.bar.duration>2&&result.bar.duration<5);
    assert.ok(result.bar.notes.every(({time,duration,pitch})=>time>=0&&duration>0&&pitch>=21&&pitch<=108));
    assert.equal(result.bar.index,state.bar);
    if(previousBar) assert.equal(result.bar.index-previousBar.index,1);
    if(state.bar<200)samples.add(JSON.stringify(result.bar.notes));
    previousBar=result.bar;state=result.state;clock+=result.bar.duration;notes+=result.bar.notes.length;
  }
  assert.ok(samples.size>=190);
  assert.ok(state.bar>21000&&notes>100000);
});
