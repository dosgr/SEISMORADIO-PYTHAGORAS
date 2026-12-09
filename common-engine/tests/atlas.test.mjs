import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createState,generatePhrase,channels} from '../src/atlas.mjs';
import {atlasChannels,baseIds,pitchSets} from '../src/atlas-catalog.mjs';
import * as ensemble from '../src/ensemble.mjs';
import {programs,resonators} from '../src/orchestra-catalog.mjs';
const snapshots=JSON.parse(await readFile(new URL('./archive-inputs.json',import.meta.url)));
test('all established channel phrases retain the previously verified algorithm',()=>{
  for(const channel of baseIds)
    assert.deepEqual(generatePhrase(createState(82,channel,'meditation'),snapshots[0]),
      ensemble.generatePhrase(ensemble.createState(82,channel,'meditation'),snapshots[0]));
});
test('all Atlas channels and programs produce playable, traceable events',()=>{
  const keys=Object.keys(programs);
  for(const channel of Object.keys(atlasChannels))for(const program of keys){
    let state=createState(193,channel,program);
    let elapsed=0;
    for(let i=0;i<32;i++){
      const rows=snapshots[Math.floor(i/4)%2];
      const next=generatePhrase(state,rows);
      const {phrase}=next;
      if(i%8===0)assert.deepEqual(next,generatePhrase(state,rows));
      elapsed+=phrase.duration;
      assert.ok(phrase.duration>0&&phrase.plan.length===4);
      assert.ok(Math.abs(phrase.duration-phrase.plan.reduce((n,bar)=>n+bar.duration,0))<.001);
      assert.ok(phrase.plan.every(bar=>bar.bpm>20&&bar.bpm<150));
      assert.ok(Object.hasOwn(pitchSets,phrase.mode));
      assert.ok(phrase.notes.some(n=>n.role==='lead'));
      for(const note of phrase.notes){
        assert.ok(note.time>=0&&note.time<phrase.duration&&note.duration>0);
        assert.ok(rows.some(row=>note.source===row.sha256&&note.station===row.id));
        if(note.instrument!=='soundscape')assert.ok(Number.isFinite(note.cents)&&note.pitch>=30&&note.pitch<=110);
        if(note.material)assert.ok(Object.hasOwn(resonators,note.material));
      }
      state=next.state;
    }
    assert.ok(elapsed>80);
  }
  assert.equal(channels.length,36);
});
test('Universal Orchestra visits distinct genres with bounded tempo and audible pivot notes',()=>{
  let state=createState(198,'universal'), last, pastBar, pivots=0;
  const genres=new Set();
  for(let i=0;i<256;i++){
    const {state:after,phrase}=generatePhrase(state,snapshots[Math.floor(i/8)%2]);
    genres.add(phrase.genre);
    if(last&&phrase.genre!==last.genre){
      assert.ok(Math.abs(last.tonic-phrase.tonic)<=2);
      if(last.arrangement.split('+')[2]!==phrase.arrangement.split('+')[2]){
        assert.ok(phrase.notes.some(n=>n.role==='pivot'));
        pivots++;
      }
    }
    for(const bar of phrase.plan){
      if(pastBar)assert.ok(Math.abs(bar.bpm-pastBar.bpm)<=2.80001);
      pastBar=bar;
    }
    last=phrase;
    state=after;
  }
  assert.ok(genres.size>=8&&pivots>=5);
});

test('meditation changes its instrument family, tuning and non-looping soundscape while retaining pivots',()=>{
  let state=createState(3204,'meditation'),previous;
  const identities=new Set(), tunings=new Set(), textures=new Set();
  for(let i=0;i<256;i++){
    const next=generatePhrase(state,snapshots[Math.floor(i/8)%2]);
    const phrase=next.phrase;
    const texture=phrase.notes.find(n=>n.role==='environment');
    assert.equal(texture.procedural,true);
    assert.ok(texture.duration>phrase.duration);
    identities.add(phrase.genre);tunings.add(phrase.tuning);textures.add(texture.scene);
    if(previous&&phrase.genre!==previous.genre)assert.ok(Math.abs(phrase.tonic-previous.tonic)<=2);
    previous=phrase;state=next.state;
  }
  assert.ok(identities.size>=6&&tunings.size>=6&&textures.size>=6);
});
test('seismic features drive texture parameters independently of the listener seed',()=>{
  const state=createState(307,'earthNature');
  const compare=(s,r)=>generatePhrase(s,r).phrase.notes.find(n=>n.procedural);
  const a=compare(state,snapshots[0]),b=compare(state,snapshots[1]),c=compare(createState(308,'earthNature'),snapshots[0]);
  for(const key of ['grain','brightness','pulse','velocity'])assert.notEqual(a[key],b[key],key);
  assert.notEqual(a.seed,c.seed);
});
