import assert from 'node:assert/strict';
import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';

const base=new URL(process.env.QA_URL);
const run=process.env.QA_SERVER_ROOT;
const app='pythagoras-lab';
const moved='pythagoras-migrated';
if(base.hostname!=='127.0.0.1'||!run)throw Error('Use an isolated loopback QA server');
const api=async(root,route,{method='GET',token,body}={})=>{
  const response=await fetch(new URL(root+'/rank/'+route,base),{method,
    headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},
    ...(body?{body:JSON.stringify(body)}:{})});
  const text=await response.text();
  return {status:response.status,data:response.headers.get('content-type')?.includes('application/json')?JSON.parse(text):text};
};
const get=route=>api(app,route);
const caps=await get('capabilities.php');
assert.equal(caps.status,200,JSON.stringify(caps));
assert.equal(caps.data.storage.protection,'outside-document-root');
assert.equal((await get('leaderboard.php')).data.counts.results,0);
assert.equal((await get('private-store/probe.txt')).status,403);
assert.equal((await get('lib/storage.php')).status,403);

for(const actor of ['human','ai-assisted','agent']){
  const session=await api(app,'sessions.php',{method:'POST',body:{actor,access:'visual',name:'Local audio QA '+actor,challenge:'copy'}});
  assert.equal(session.status,201,JSON.stringify(session));
  const {token}=session.data;
  const round=await api(app,'next.php',{token});
  assert.equal(round.status,200);
  const {id,puzzle}=round.data;
  const score=await api(app,'submit.php',{method:'POST',token,body:{id,answer:puzzle.demonstration}});
  assert.equal(score.data.ok,true);
  assert.equal((await api(app,'submit.php',{method:'POST',token,body:{id,answer:puzzle.demonstration}})).status,409);
  const publish=await api(app,'publish.php',{method:'POST',token,body:{consent:true}});
  assert.equal(publish.data.row.verified,'server-checked');
  assert.equal((await get('leaderboard.php?actor='+actor)).data.counts.results,1);
  const sharedId=publish.data.row.id;
  assert.equal((await get('leaderboard.php?result='+sharedId)).data.rows[0].id,sharedId);
  if(actor==='agent'){
    assert.equal((await api(app,'publish.php',{method:'DELETE',token})).data.removed,1);
    assert.equal((await get('leaderboard.php?result='+sharedId)).data.rows.length,0);
  }
}
assert.equal((await get('export.php?format=json')).data.rows.length,2);
assert.match((await get('export.php?format=csv')).data,/Local audio QA ai-assisted/);
const label=name=>'.pythagoras-v101-'+createHash('sha256').update(join(run,'htdocs',name)).digest('hex').slice(0,24);
const isolated=await api(moved,'capabilities.php');
assert.equal(isolated.status,200);
assert.equal((await api(moved,'leaderboard.php')).data.counts.results,0);
// All local test writers have finished. Copy the complete private directory
// to the relocated app's independent path and remove only its derived cache.
const privateCopy=join(run,'backup-copy');
await cp(join(run,label(app)),privateCopy,{recursive:true});
await mkdir(join(privateCopy,'cache'),{recursive:true});
const cfg=join(run,'htdocs',moved,'rank','config.php');
const settings=await readFile(cfg,'utf8');
await writeFile(cfg,settings.replace("'privatePath'=>null","'privatePath'=>'"+privateCopy+"'"));
assert.equal((await api(moved,'leaderboard.php')).data.counts.results,2);

const checks=[];
for(const folder of ['radio-lab',moved]){
  for(const name of ['','en/','src/orchestra/ensemble.mjs','src/share-panel.mjs']){
    const response=await fetch(new URL(folder+'/'+name,base));
    assert.equal(response.status,200);
    if(name.endsWith('.mjs'))assert.match(response.headers.get('content-type'),/javascript/);
    checks.push(folder+'/'+name);
  }
}
console.log(JSON.stringify({php:caps.data.php,rankVersion:caps.data.version,server:'Apache + proxy_fcgi / PHP-FPM',
  visualActors:['human','ai-assisted','agent'],submitDuplicate:409,verifiedPublish:true,withdraw:true,
  jsonAndCsv:true,privateCanary:403,privateLibraries:403,isolatedRelocation:true,migratedRows:2,checks},null,2));
