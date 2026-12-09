import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {generatePhrase,createState,channels} from '../src/orchestra/ensemble.mjs';
import {programs} from '../src/orchestra/orchestra-catalog.mjs';
import {extract,structure} from '../src/voyage/model.mjs';
import {interactive,geometryAnswer,geometryGrade,routePuzzle,routeGrade,solveRoute} from '../src/voyage/challenges.mjs';
import {artwork} from '../src/voyage/art.mjs';
const [archive]=JSON.parse(await readFile(new URL('./fixtures/ensemble-archive-inputs.json',import.meta.url)));
const rows=[{id:'sample',sha256:'c'.repeat(64), normal:{energy:.35,brightness:.55,transients:.62,pulse:.25,direction:.54}}];

test('frequency-accurate melody display keeps a unique integer answer for each visible cue',()=>{
  const {phrase}=generatePhrase(createState(3,'space','original'),archive);
  assert.equal(phrase.mode,'slendroStudy');
  const model=extract(phrase);
  assert.ok(model.exact.some(note=>Math.abs(note.angle-Math.round(note.angle))>.3));
  const microtonal=interactive(model,{kind:'melody',channel:'space',difficulty:'master',round:2,seed:9});
  assert.equal(microtonal.frequencies.length,microtonal.points.length);
  assert.ok(geometryGrade(microtonal,microtonal.points));
  let cases=0;
  for(const channel of channels)for(const program of Object.keys(programs)){
    let state=createState(31,channel,program);
    for(let i=0;i<60;i++){
      const result=generatePhrase(state,rows);
      state=result.state;
      const model=extract(result.phrase);
      const shape=structure(model,channel,15);
      assert.ok(shape.exact.every(n=>Number.isFinite(n.angle)));
      const svg=artwork(shape);
      assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
      for(const difficulty of ['relax','easy','normal','hard','expert','master'])for(const kind of ['copy','complete','melody']){
        const game=interactive(model,{kind,channel,difficulty,round:i,seed:9});
        assert.ok(game,kind+'/'+channel);
        const answer=geometryAnswer(game);
        assert.ok(answer.every(n=>Number.isInteger(n)&&n>=0&&n<12));
        assert.ok(geometryGrade(game,answer));
        assert.equal(geometryGrade(game,[-1,...answer]),false);
        if(game.frequencies){
          assert.equal(game.frequencies.length,game.points.length);
          assert.ok(game.frequencies.every(n=>n>0&&Number.isFinite(n)));
        }
        cases++;
      }
      if(i%20===0){
        const route=routePuzzle(model,{level:'1049002',seed:i});
        const answer=solveRoute(route);
        assert.ok(answer&&routeGrade(route,answer));
      }
    }
  }
  assert.equal(cases,27000);
  console.log(`Geometry QA: ${cases} copy, complete and melody challenges; archival >30-cent melody; 75 Infinity routes`);
});
