// SPDX-License-Identifier: AGPL-3.0-only
import {solveInfinity,pitch} from '../../src/voyage/model.mjs';
export function solve(challenge) {
  const p=challenge.puzzle;
  if(p.mode==='infinity')return solveInfinity(p);
  if(p.mode==='harmony')return [...p.pitches].sort((a,b)=>a-b);
  if(p.mode==='memory')return p.sequence;
  if(p.mode==='rhythm')return p.beats;
  if(p.mode==='quiz')return [pitch(p.root+p.shift)];
  throw Error('Unsupported challenge');
}
export function client(base,token='') {
  return async(method,path,data)=>{
    const response=await fetch(new URL(path,base),{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      ...(data===undefined?{}:{body:JSON.stringify(data)}),signal:AbortSignal.timeout(10000)});
    const result=await response.json();
    if(!response.ok)throw Error(response.status+' '+result.error);
    return result;
  };
}
