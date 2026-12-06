import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const root=new URL(process.env.QA_URL??'http://127.0.0.1:8899/');
const request=async(path,{method='GET',token,body}={})=>{
 const resp=await fetch(new URL(path,root),{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const raw=await resp.text();
 return {status:resp.status,result:resp.headers.get('content-type')?.includes('json')?JSON.parse(raw):raw};
};
const get=p=>request('rank/'+p+'.php');
const caps=(await get('capabilities')).result;
assert.equal(caps.version,'1.0.1');assert.match(caps.php,/^8\.3/);
assert.equal(caps.storage.protection,'outside-document-root');
assert.equal((await get('leaderboard')).result.counts.results,0);
const previous=(await request('previous/rank/capabilities.php')).result;
assert.equal(previous.version,'1.0.0');
const retired={};
for(const route of ['/ai-agents.json','/rank/openapi.json','/rank/schemas.json','/rank/ai-agents.json','/agent/sdk.mjs','/future/legacy-openapi.json']){
 const {status}=await request(route);
 assert.ok([403,404].includes(status),route+' '+status);retired[route]=status;
}
for(const body of [{actor:'agent',access:'structured'},{actor:'human',agent:{model:'x'}}]){
 const rejection=await request('rank/sessions.php',{method:'POST',body});
 assert.equal(rejection.status,403);assert.equal(rejection.result.error,'agent_api_deferred');
}
for(const actor of ['human','ai-assisted','agent']){
 const c=await request('rank/sessions.php',{method:'POST',body:{actor,access:'visual',name:'QA '+actor,challenge:'copy'}});
 assert.equal(c.status,201);
 const {token}=c.result;
 const original=await request('rank/next.php',{token});
 assert.equal(original.status,200);assert.equal(Object.hasOwn(original.result,'score'),false);
 const {puzzle,id}=original.result;
 const res=await request('rank/submit.php',{method:'POST',token,body:{id,answer:puzzle.demonstration}});
 assert.equal(res.result.ok,true);
 assert.equal((await request('rank/submit.php',{method:'POST',token,body:{id,answer:puzzle.demonstration}})).status,409);
 const post=await request('rank/publish.php',{method:'POST',token,body:{consent:true}});
 assert.equal(post.result.row.verified,'server-checked');
 assert.equal(post.result.row.actor,actor);
 assert.equal((await request('rank/leaderboard.php?actor='+actor+'&q=QA')).result.counts.results,1);
 assert.equal((await request('rank/top.php?actor='+actor)).result.rows.length,1);
 if(actor==='agent')assert.equal((await request('rank/publish.php',{method:'DELETE',token})).result.removed,1);
}
assert.equal((await request('rank/export.php?format=json')).result.rows.length,2);
assert.match((await request('rank/export.php?format=csv')).result,/QA ai-assisted/);
assert.equal((await request('previous/rank/leaderboard.php')).result.counts.results,0);
const canary=await request('rank/private-store/probe.txt');
assert.equal(canary.status,403);
await writeFile(process.env.QA_RESULT??'leaderboard-http-results.json',JSON.stringify({passed:true,php:caps.php,layer:'Apache proxy_fcgi / PHP-FPM, CGIPassAuth On',retired,initialResults:0,previousResults:0,checks:['three visual self-declared cohorts','claims are not identity validation','server-side grading','duplicate request rejected','publish and remove','top 10 and filters','CSV / JSON','private canary 403','structured access and legacy metadata rejected']},null,2));
