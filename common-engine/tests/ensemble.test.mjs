import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createState,generatePhrase,channels} from '../src/ensemble.mjs';
import {programs} from '../src/orchestra-catalog.mjs';
import * as tonal from '../src/tonal-library.mjs';

const snapshots=JSON.parse(await readFile(new URL('./archive-inputs.json',import.meta.url)));
test('expanded forms and counterlines produce bounded, deterministic phrases on every program',()=>{
  const keys=new Set();
  for(const channel of channels)for(const program of Object.keys(programs)){
    let state=createState(42,channel,program);
    let sawAnswer=false;
    for(let i=0;i<80;i++){
      const rows=snapshots[i%2];
      const result=generatePhrase(state,rows);
      if(i%20===0)assert.deepEqual(generatePhrase(state,rows),result);
      const {phrase}=result;
      keys.add(phrase.mode);
      sawAnswer ||= phrase.answers>0;
      assert.ok(phrase.duration>0&&Number.isFinite(phrase.duration));
      assert.ok(Math.abs(phrase.plan.reduce((x,b)=>x+b.duration,0)-phrase.duration)<.001);
      assert.ok(result.state.memory.length<=60);
      assert.ok(phrase.notes.every(n=>n.time>=0&&n.time<phrase.duration&&n.duration>0));
      for(const note of phrase.notes.filter(n=>n.role==='answer')){
        const allowed=tonal.scales[phrase.mode];
        assert.ok(allowed.includes((note.pitch-phrase.tonic+120)%12));
        assert.ok(Number.isFinite(note.cents));
      }
      state=result.state;
    }
    assert.ok(sawAnswer);
  }
  assert.ok([...keys].some(key=>Object.hasOwn(tonal.collections,key)),'new collections should be exercised');
});
