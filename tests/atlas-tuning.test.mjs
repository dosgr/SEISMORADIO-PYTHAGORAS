import test from 'node:test';
import assert from 'node:assert/strict';
import {generatePhrase,createState} from '../src/orchestra/atlas.mjs';
import {extract} from '../src/voyage/model.mjs';
import {interactive,geometryAnswer,geometryGrade,routePuzzle,routeGrade,solveRoute} from '../src/voyage/challenges.mjs';
const seed=8;
const rows=[{id:'controlled-test',sha256:'c'.repeat(64),normal:{energy:.35,brightness:.55,transients:.62,pulse:.25,direction:.54}}];
test('Atlas advanced melody and Infinity keep their scale-specific solutions',()=>{
  let state=createState(seed,'laboratory'), witnessedWideGrid=false;
  for(let i=0;i<80;i++){
    const output=generatePhrase(state,rows);
    state=output.state;
    const model=extract(output.phrase);
    const high=interactive(model,{difficulty:'master',kind:'melody',round:i,seed});
    assert.deepEqual(high.grid,model.degreeCents);
    assert.ok(geometryGrade(high,geometryAnswer(high)));
    assert.ok(!geometryGrade(high,[high.grid.length,...high.points.slice(1)]));
    const easy=interactive(model,{difficulty:'easy',kind:'melody',round:i,seed});
    assert.equal(easy.grid,undefined);
    assert.ok(easy.points.every(point=>point<12));
    witnessedWideGrid ||= high.grid.length>12;
    if(i%8===0){
      const route=routePuzzle(model,{level:'256',seed});
      assert.equal(route.modulus,model.degreeCents.length);
      const answer=solveRoute(route);
      assert.ok(answer&&routeGrade(route,answer));
    }
  }
  assert.ok(witnessedWideGrid);
});

test('each relaxation profile yields gradeable Odyssey and advanced Infinity puzzles',async()=>{
  const {relaxationChannels}=await import('../src/orchestra/relaxation.mjs');
  const ids=[...Object.keys(relaxationChannels),'chimes','meditation','earth','sleep','focus'];
  for(const channel of ids){
    let state=createState(seed,channel);
    const copyKinds=new Set();
    for(let i=0;i<16;i++){
      const output=generatePhrase(state,rows);
      state=output.state;
      const model=extract(output.phrase);
      for(const kind of ['copy','complete','melody']){
        const challenge=interactive(model,{difficulty:'master',kind,round:i,seed,channel});
        if(!challenge){
          assert.notEqual(kind,'melody',channel);
          continue;
        }
        assert.ok(geometryGrade(challenge,geometryAnswer(challenge)),channel+' '+kind);
        copyKinds.add(kind);
      }
      if(i%8===0){
        const route=routePuzzle(model,{level:'4096',seed});
        const answer=solveRoute(route);
        assert.ok(answer&&routeGrade(route,answer),channel);
      }
    }
    assert.equal(copyKinds.size,3,channel);
  }
});
