// SPDX-License-Identifier: AGPL-3.0-only
import {readFile,writeFile} from 'node:fs/promises';
import {makeClient,solution} from './sdk.mjs';
const base=process.env.PYTHAGORAS_API??'http://127.0.0.1:8788/rank/';
const mode=process.argv[2]??'mixed', level=process.argv[3]??'1';
const publicClient=makeClient(base);
const checkpoint=process.env.PYTHAGORAS_CHECKPOINT;
let session=checkpoint?await readFile(checkpoint,'utf8').then(JSON.parse,error=>{if(error.code!=='ENOENT')throw error;}):null;
if(!session)session=await (await publicClient('sessions',{method:'POST',body:{actor:'agent',access:'structured',name:process.env.PYTHAGORAS_AGENT_NAME,
  channel:'ambient',challenge:mode,level,difficulty:mode==='infinity'?'infinity':'normal',agent:{agentType:'reference solver',agentVersion:'1.0.0'}}})).json();
if(checkpoint)await writeFile(checkpoint,JSON.stringify(session),{mode:0o600});
const agent=makeClient(base,session.token);
for(let i=0;i<4;i++){
  const result=await (await agent('next')).json();
  if(result.finished)break;
  const answer=solution(result.puzzle);
  const attempt=await (await agent('submit',{method:'POST',body:{id:result.id,answer}})).json();
  console.log(attempt);
}
if(process.env.PYTHAGORAS_PUBLISH==='yes')console.log(await (await agent('publish',{method:'POST',body:{consent:true}})).json());
console.log(await (await publicClient('top?actor=agent&access=structured')).json());
