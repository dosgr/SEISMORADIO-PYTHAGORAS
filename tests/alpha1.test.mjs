// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshots} from '../future/agent/archive.mjs';
import {channels,extract} from '../src/voyage/model.mjs';
import {generatePhrase,createState} from '../src/phrase-score.mjs';
import {interactive,geometryAnswer,geometryGrade,routePuzzle,routeGrade,solveRoute,infinityProfile} from '../src/voyage/challenges.mjs';
const profiles=await snapshots();

test('score-derived copy, completion and melody solve across channels and difficulty',()=>{
  for(const channel of channels)for(const seed of Array.from({length:18},(_,i)=>123+i)){
    const model=extract(generatePhrase(createState(seed,channel),profiles.priority).phrase);
    for(const kind of ['copy','complete','melody'])for(const difficulty of ['relax','normal','master']){
      const p=interactive(model,{kind,channel,difficulty,seed});
      assert.ok(p);
      const answer=geometryAnswer(p);
      assert.equal(geometryGrade(p,answer),true);
      assert.equal(geometryGrade(p,answer.slice(1)),false);
      assert.ok(p.points.every(n=>model.notes.some(note=>note.pitch%12===n)));
      if(kind==='melody')assert.ok(p.times.every((time,i)=>model.notes.some(n=>n.pitch%12===p.points[i]&&n.time===time)));
    }
  }
});
test('Infinity changes forward branching, reachability state, gate structure and segment counts',()=>{
  const rank=['1','10','1000','1000001','9007199254740993','1'+'0'.repeat(255)];
  const model=extract(generatePhrase(createState(241,'space'),profiles.priority).phrase);
  const stats=[];
  for(const level of rank){
    const c=infinityProfile(level), p=routePuzzle(model,{level,segment:(BigInt(c.segments)-1n).toString()});
    const result=solveRoute(p);
    assert.ok(routeGrade(p,result));
    assert.equal(routeGrade(p,[]),false);
    stats.push({level,segments:c.segments,width:c.width,rows:c.rows,registers:c.registers,modulus:c.modulus});
  }
  assert.ok(stats[0].rows<stats[3].rows&&stats[0].width<stats[3].width&&stats[0].registers<stats[3].registers);
  assert.ok(BigInt(stats[3].segments)>100000n);
});
