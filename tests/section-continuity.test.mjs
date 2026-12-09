import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parse} from '../vendor/seismo-mseed.js';
import {analyze,select} from '../src/seismic.js';
import {channels,createState,generatePhrase,version,repeatWindow} from '../src/phrase-score.mjs';
import * as previous from '../src/phrase-score-2.0.0.mjs';
import * as previous201 from '../src/phrase-score-2.0.1.mjs';
import {encodeProof,verifyProof} from '../src/proof.js';
import {EarthAudio} from '../src/audio.js';

const file=name=>readFile(new URL('../'+name,import.meta.url));
const json=async name=>JSON.parse(await file(name));
const catalog=await json('data/stations.json');
const archive=await json('data/archive/fixture-manifest.json');
const records=[];
for(const manifest of archive.data) {
  const traces=parse(await file('data/archive/'+manifest.file),false);
  for(const entry of manifest.channels) {
    const row=catalog.find(candidate=>candidate.id===entry.id&&candidate.provider===manifest.provider);
    const bytes=Buffer.concat(traces.filter(trace=>trace.id===entry.id).map(trace=>trace.raw));
    records.push(await analyze(bytes,row,Date.parse(manifest.window_start),[],{historic:true,url:manifest.source_url}));
  }
}
const snapshots=['greece','priority','global'].map(mode=>select(records,mode));
const inputs=rows=>rows.map(({id,normal,sha256,windowStart})=>({id,normal,sha256,windowStart}));

for(const channel of channels) {
  test(channel+' keeps a lead, meter and theme through complete sections and seismic updates',()=>{
    let state=createState(101,channel),seconds=0,previousEnd=0,lastBpm=null,previousSection;
    const sections=[], used=new Map();
    let maxGap=0,bedOverlap=0,texture;
    const total=86400;
    while(seconds<total) {
      // Frequent changes between genuinely different recorded station selections.
      const rows=snapshots[Math.floor(seconds/11)%snapshots.length];
      const result=generatePhrase(state,inputs(rows));
      const {phrase}=result;
      if(phrase.section!==previousSection) {
        if(previousSection)sections.push(seconds-texture.start);
        const recipe=result.state.form.key;
        if(used.has(recipe))assert.ok(seconds-used.get(recipe)>=repeatWindow-.01);
        used.set(recipe,seconds);
        texture={start:seconds,lead:phrase.lead,mode:phrase.mode,theme:phrase.theme,style:phrase.style,tonic:phrase.tonic,rhythm:phrase.rhythm,meter:phrase.plan[0].beatGroups};
        previousSection=phrase.section;
      }
      assert.equal(phrase.lead,texture.lead);
      assert.equal(phrase.style,texture.style);
      assert.equal(phrase.tonic,texture.tonic);
      assert.equal(phrase.rhythm,texture.rhythm);
      assert.equal(phrase.mode,texture.mode);
      assert.deepEqual(phrase.theme,texture.theme);
      if(channel==='traditional'||channel==='bouzouki') assert.equal(phrase.lead,channel==='traditional'?'clarinet':'bouzouki');
      for(const bar of phrase.plan) {
        assert.deepEqual(bar.beatGroups,texture.meter);
        assert.equal(bar.break,false);
        if(lastBpm!==null)assert.ok(Math.abs(bar.bpm-lastBpm)<=1.15001);
        lastBpm=bar.bpm;
      }
      const sources=new Set(rows.map(row=>row.sha256));
      for(const note of phrase.notes) {
        assert.ok(note.pitch>=21&&note.pitch<=108&&note.time>=0&&note.time<phrase.duration&&note.duration>0);
        assert.ok(sources.has(note.source));
        maxGap=Math.max(maxGap,seconds+note.time-previousEnd);
        previousEnd=Math.max(previousEnd,seconds+note.time+note.duration);
      }
      assert.ok(phrase.notes.some(note=>note.instrument===phrase.lead));
      assert.ok(phrase.notes.some(note=>note.instrument!==phrase.lead));
      if(result.state.bar===result.state.form.bars) {
        const lastLead=phrase.notes.filter(note=>note.instrument===phrase.lead).at(-1);
        assert.equal(lastLead.pitch%12,result.state.form.tonic%12);
        bedOverlap++;
      }
      seconds+=phrase.duration;
      state=result.state;
    }
    assert.ok(sections.length>200&&bedOverlap>=sections.length);
    assert.ok(Math.min(...sections)>=180&&Math.max(...sections)<=300);
    assert.ok(maxGap<.025,'Unexpected score gap: '+maxGap);
    console.log(channel,'24h section range',Math.min(...sections).toFixed(1),Math.max(...sections).toFixed(1),'s; score gap',maxGap.toFixed(3),'s');
  });
}

test('updated measurements change performance details without changing the active form',()=>{
  for(const channel of channels) {
    const first=generatePhrase(createState(43,channel),inputs(snapshots[0]));
    const a=generatePhrase(first.state,inputs(snapshots[0]));
    const b=generatePhrase(first.state,inputs(snapshots[2]));
    assert.deepEqual(a.state.form,b.state.form);
    assert.notDeepEqual(a.phrase.mapping,b.phrase.mapping);
    assert.notDeepEqual(a.phrase.notes.map(({pitch,velocity,duration})=>[pitch,velocity,duration]),
      b.phrase.notes.map(({pitch,velocity,duration})=>[pitch,velocity,duration]));
    assert.deepEqual(b,generatePhrase(first.state,inputs(snapshots[2])));
  }
});

test('measurement refresh keeps the committed timeline and does not extend late notes',()=>{
  globalThis.document={hidden:false};
  const audio=new EarthAudio(()=>{});
  audio.context={currentTime:0,state:'running'};
  audio.layer={nodes:new Set()};
  audio.queue=[];
  audio.state=createState(101,'bouzouki');
  audio.next=.1;
  audio.playing=true;
  const voiced=[];
  audio.note=(note,time)=>voiced.push({note,time});
  audio.setRows(snapshots[0]);
  audio.tick();
  const first=audio.produced[0];
  const committedTime=audio.next;
  const pending=audio.pending.slice();
  audio.setRows(snapshots[2]);
  assert.deepEqual(audio.pending,pending);
  assert.equal(audio.next,committedTime);
  assert.deepEqual(audio.queue[0].before.form,first.after.form);
  audio.context.currentTime=1;
  const late={...first.phrase.notes[0],duration:1.75};
  audio.pending=[{time:.5,note:late}];
  voiced.length=0;
  audio.tick();
  assert.ok(voiced.length);
  assert.ok(Math.abs(voiced[0].time+voiced[0].note.duration-2.25)<.00001);
  delete globalThis.document;
});

test('current, 2.0.1 and 2.0.0 phrase evidence still verify from original miniSEED',async()=>{
  for(const engine of [{createState,generatePhrase,version},previous201,previous]) {
    const rows=snapshots[0];
    const before=engine.createState(516,'traditional');
    const chosen=inputs(rows);
    const phrase=engine.generatePhrase(before,chosen).phrase;
    const bundle=encodeProof({format:'SEISMORADIO evidence v2',algorithm:engine.version,
      frames:[{before,inputs:chosen,phrase}],sources:rows});
    assert.equal(await verifyProof(bundle),1);
  }
});

test('orchestra sound events verify from original miniSEED and reject a changed event',async()=>{
  const orchestra=await import('../src/orchestra/orchestra.mjs');
  const rows=snapshots[0];
  const before=orchestra.createState(516,'traditional','meditation');
  const chosen=inputs(rows);
  const phrase=orchestra.generatePhrase(before,chosen).phrase;
  const bundle=encodeProof({format:'SEISMORADIO evidence v2',algorithm:orchestra.version,
    frames:[{before,inputs:chosen,phrase}],sources:rows});
  assert.equal(await verifyProof(bundle),1);
  bundle.frames[0].phrase.notes.find(note=>note.instrument==='soundscape').seed++;
  await assert.rejects(verifyProof(bundle),/score/);
});

test('ensemble evidence reconstructs both extended tuning and counterline from original miniSEED',async()=>{
  const ensemble=await import('../src/orchestra/ensemble.mjs');
  const rows=snapshots[0], inputsForProof=inputs(rows);
  let before=ensemble.createState(273,'space','meditation');
  for(let i=0;i<20;i++)before=ensemble.generatePhrase(before,inputsForProof).state;
  const {phrase}=ensemble.generatePhrase(before,inputsForProof);
  const proof=encodeProof({format:'SEISMORADIO evidence v2',algorithm:ensemble.version,
    sources:rows,frames:[{before,inputs:inputsForProof,phrase}]});
  assert.equal(await verifyProof(proof),1);
  proof.frames[0].phrase.tuning='unverifiable';
  await assert.rejects(verifyProof(proof),/score/);
});

test('Atlas proof validates a Universal Orchestra transition from original miniSEED',async()=>{
  const atlas=await import('../src/orchestra/atlas.mjs');
  const rows=snapshots[0], records=inputs(rows);
  let before=atlas.createState(198,'universal');
  for(let i=0;i<8;i++)before=atlas.generatePhrase(before,records).state;
  const {phrase}=atlas.generatePhrase(before,records);
  const proof=encodeProof({format:'SEISMORADIO evidence v2',algorithm:atlas.version,
    sources:rows,frames:[{before,inputs:records,phrase}]});
  assert.equal(await verifyProof(proof),1);
  proof.frames[0].phrase.genre='modified';
  await assert.rejects(verifyProof(proof),/score/);
});
