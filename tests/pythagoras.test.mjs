import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshots} from '../future/agent/archive.mjs';
import {createSession} from '../future/agent/session.mjs';
import {solve} from '../future/agent/reference.mjs';
import {createState,generatePhrase} from '../src/phrase-score.mjs';
import {extract,channels,grade,levelOf,makePuzzle,modes,pitch,signature,structure} from '../src/voyage/model.mjs';
import {artwork,image} from '../src/voyage/art.mjs';

const rows=await snapshots();
const model=(channel,seed,profile)=>extract(generatePhrase(createState(seed,channel),rows[profile]).phrase);
test('Geometry and audition share the stored score, with deterministic and sensitive seeds',()=>{
  for(const name of channels) {
    const m=model(name,101,'priority');
    const s=structure(m,name,808);
    assert.deepEqual(s,structure(model(name,101,'priority'),name,808));
    assert.notEqual(signature(s),signature(structure(m,name,809)));
    assert.notDeepEqual(model(name,101,'priority'),model(name,101,'global'));
    assert.notDeepEqual(model(name,101,'priority'),model(name,102,'priority'));
    assert.ok(s.sequence.every(n=>m.lead.includes(n)));
    assert.ok(image([{shape:s,rotation:0}]).includes('<svg'));
    assert.notEqual(artwork(s,[],0),artwork(s,[],1));
    const transposed={...s,tonic:pitch(s.tonic+1),sequence:s.sequence.map(n=>pitch(n+1)),chords:s.chords.map(n=>pitch(n+1))};
    assert.equal(signature(s),signature(transposed));
  }
});
test('Every puzzle is solvable and invalid guesses fail across channels and archive selections',()=>{
  for(const channel of channels)for(const source of Object.keys(rows))for(const mode of modes){
    const m=model(channel,101,source), p=makePuzzle(m,{mode,level:'1000001'});
    assert.deepEqual(grade(p,solve({puzzle:p.public})),{ok:true,accuracy:1});
    assert.equal(grade(p,[]).ok,false);
    if(mode==='quiz')assert.equal(new Set(p.public.choices).size,4);
    if(mode==='harmony'){
      const at=p.public.at+.004;
      const actual=new Set(m.notes.filter(n=>n.time<=at&&n.time+n.duration>at).map(n=>pitch(n.pitch)));
      assert.ok(p.answer.every(n=>actual.has(n)));
    }
  }
});
test('BigInt levels grow structurally, with bounded segments and validated page IDs',()=>{
  const m=model('space',101,'greece');
  const get=level=>makePuzzle(m,{mode:'infinity',level}).public;
  assert.ok(get('1').steps.length<get('1000001').steps.length);
  assert.ok(new Set(get('1000001').steps.map(s=>s.op)).size>1);
  assert.equal(get('1'+'0'.repeat(255)).pages,16);
  assert.equal(get('1'+'0'.repeat(255)).steps.length,30);
  assert.throws(()=>levelOf('1'+'0'.repeat(256)));
  assert.throws(()=>makePuzzle(m,{mode:'infinity',page:-1}));
  assert.equal(levelOf('9007199254740993'),9007199254740993n);
});
test('Agent checkpoint replay regrades answers, advances segments and rejects duplicate submissions',()=>{
  const config={mode:'infinity',level:'1000001'}, a=createSession(rows,config);
  const first=a.next();
  assert.equal(Object.hasOwn(first,'answer'),false);
  assert.deepEqual(first,a.next());
  assert.equal(a.submit(first.id,[]).ok,false);
  assert.throws(()=>a.submit(first.id,[]));
  const second=a.next();
  assert.equal(a.submit(second.id,solve(second)).ok,true);
  const checkpoint=a.checkpoint(), restored=createSession(rows,checkpoint.settings,checkpoint);
  assert.deepEqual(a.progress(),restored.progress());
  assert.deepEqual(a.next(),restored.next());
});
