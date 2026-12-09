import {readFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {createState,generatePhrase} from '../src/orchestra.mjs';
import {programs} from '../src/orchestra-catalog.mjs';

const snapshots=JSON.parse(await readFile(new URL('./archive-inputs.json',import.meta.url)));
const results=[];
for(const program of Object.keys(programs)){
  const start=performance.now();
  let elapsed=0,frames=0,maxMemory=0,furthestTail=0,maxScoreGap=0;
  let state=createState(8531162,'ambient',program);
  const target=7*86400;
  while(elapsed<target) {
    const rows=snapshots[Math.floor(elapsed/90)%snapshots.length];
    const result=generatePhrase(state,rows);
    const phrase=result.phrase;
    maxMemory=Math.max(maxMemory,result.state.memory.length);
    for(const note of phrase.notes.filter(note=>Number.isFinite(note.pitch))) {
      maxScoreGap=Math.max(maxScoreGap,elapsed+note.time-furthestTail);
      furthestTail=Math.max(furthestTail,elapsed+note.time+note.duration);
    }
    frames++;
    elapsed+=phrase.duration;
    state=result.state;
  }
  assert.ok(maxMemory<100);
  assert.ok(maxScoreGap<.1);
  results.push({program,channel:'ambient',frames,virtualSeconds:elapsed,maxMemory,maxScoreGap,
    elapsedSeconds:(performance.now()-start)/1000});
}
console.log(JSON.stringify({seed:8531162,scope:'Virtual time, one session per program, no audio rendering',results},null,2));
