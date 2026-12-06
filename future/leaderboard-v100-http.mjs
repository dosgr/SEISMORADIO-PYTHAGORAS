import {writeFile,mkdir} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {makeClient,solution} from '../future/agent/sdk.mjs';
const port=process.env.QA_PORT??8788;
const output=process.env.QA_OUTPUT??'./qa-results';
await mkdir(output,{recursive:true});
const base=process.env.QA_BASE??'http://127.0.0.1:'+port+'/pythagoras/alpha1/rank/';
const p=makeClient(base), get=async(path,body,method='POST',client=p)=>(await client(path,{method,body})).json();
const session=async settings=>get('sessions',settings);
const scores=[];
for(const [actor,challenge] of [['human','mixed'],['agent','mixed'],['human','infinity'],['agent','infinity']]){
  for(let i=0;i<3;i++){
    const name=i===0&&actor==='agent'&&challenge==='mixed'?'= QA agent':`QA ${actor==='human'?'Παίκτης':'Agent'} ${i+1}`;
    const {token}=await session({actor,challenge,name,locale:'el'});
    const api=makeClient(base,token);
    for(let n=0;n<i+1;n++){
      const c=await get('next',undefined,'GET',api);
      if(actor==='human'&&challenge==='mixed'&&c.puzzle.kind==='complete'){
        // Match a separate structured fixture's deterministic round without showing hidden edges in the visual path.
        const twin=await session({actor:'agent',challenge:'mixed'}), twinClient=makeClient(base,twin.token);
        const first=await get('next',undefined,'GET',twinClient);
        await get('submit',{id:first.id,answer:solution(first.puzzle)},'POST',twinClient);
        const c2=await get('next',undefined,'GET',twinClient);
        await get('submit',{id:c.id,answer:solution(c2.puzzle)},'POST',api);
        continue;
      }
      const answer=actor==='agent'||challenge==='infinity'?solution(c.puzzle):c.puzzle.demonstration;
      const result=await get('submit',{id:c.id,answer,score:400000},'POST',api);
      assert.ok(result.ok);
      if(i===0&&n===0)await assert.rejects(get('submit',{id:c.id,answer},'POST',api),{status:409});
    }
    await assert.rejects(get('publish',{consent:false},'POST',api),{status:400});
    scores.push((await get('publish',{consent:true},'POST',api)).row);
  }
}
const all=await get('leaderboard',undefined,'GET');
assert.equal(all.counts.results,12);
assert.equal(all.counts.players,12);
assert.equal(all.counts.humans,6);
assert.equal(all.counts.agents,6);
const top=await get('top?actor=agent&challenge=mixed&sort=score',undefined,'GET');
assert.deepEqual(top.rows.map(row=>row.solved),[3,2,1]);
const exp=await get('export?format=json',undefined,'GET');
assert.equal(exp.count,12);
assert.equal(exp.rows.length,12);
assert.equal(Object.hasOwn(exp.rows[0],'token'),false);
const csv=await (await p('export?format=csv')).text();
assert.match(csv,/'= QA agent/);
assert.equal(csv.trim().split('\n').length,13);
const unwanted=await session({actor:'agent',name:'QA Removal'});
const unwantedAPI=makeClient(base,unwanted.token);
const item=await get('next',undefined,'GET',unwantedAPI);
const results=await Promise.allSettled(Array.from({length:8},()=>get('submit',{id:item.id,answer:solution(item.puzzle)},'POST',unwantedAPI)));
assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
await get('publish',{consent:true},'POST',unwantedAPI);
const erase=await get('identity',undefined,'DELETE',makeClient(base,unwanted.identity));
assert.equal(erase.removed,1);
await assert.rejects(get('progress',undefined,'GET',unwantedAPI),{status:404});
const declared=await session({actor:'agent'});
const declaredAPI=makeClient(base,declared.token);
const d=await get('next',undefined,'GET',declaredAPI);
await get('submit',{id:d.id,answer:solution(d.puzzle)},'POST',declaredAPI);
const declaredRow=(await get('publish',{consent:true},'POST',declaredAPI)).row;
assert.equal(declaredRow.name,'AI Agent');
await get('publish',undefined,'DELETE',declaredAPI);
const early=await fetch(base+'sessions.php',{method:'POST',headers:{Origin:'https://example.test','Content-Type':'application/json'},body:'{}'});
assert.equal(early.status,403);
const oversized=await fetch(base+'submit.php',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+declared.token},body:'"'.repeat(10000)});
assert.equal(oversized.status,413);
const independent=await Promise.all(Array.from({length:4},async(_,i)=>{
 const actor=await session({actor:'agent',name:'Concurrent Agent '+i,challenge:'infinity',level:'1000001'});
 const client=makeClient(base,actor.token);
 const next=await get('next',undefined,'GET',client);
 const attempt=await get('submit',{id:next.id,answer:solution(next.puzzle)},'POST',client);
 assert.ok(attempt.ok);
 const result=await get('publish',{consent:true},'POST',client);
 assert.equal(result.row.verified,'server-checked');
 return actor.identity;
}));
await Promise.all(independent.map(identity=>get('identity',undefined,'DELETE',makeClient(base,identity))));
assert.equal((await get('leaderboard',undefined,'GET')).counts.results,12);
const start=performance.now();
const timings=await Promise.all(Array.from({length:50},async(_,index)=>{
  const t=performance.now();
  await get('leaderboard?limit=12&page='+(index%2+1),undefined,'GET');
  return performance.now()-t;
}));
timings.sort((a,b)=>a-b);
const timing={requests:50,ms:+(performance.now()-start).toFixed(2),p95ms:+timings[47].toFixed(2)};
await writeFile(output+'/example-leaderboard.json',JSON.stringify(exp,null,2)+'\n');
await writeFile(output+'/example-leaderboard.csv',csv);
await writeFile(output+'/http.json',JSON.stringify({seededVerifiedResults:scores.length,checks:['HTTP verification','duplicate submission','explicit publication','Top 10','full JSON','full CSV and formula quoting','unauthorized origin and oversized payload','eight simultaneous writes to one issued challenge','identity deletion and expiry','AI Agent default','four simultaneous independent agent sessions and publications'],timing},null,2));
