// SPDX-License-Identifier: AGPL-3.0-only
import {geometryAnswer,linkKey,solveRoute} from '../../src/voyage/challenges.mjs';
export function makeClient(base,token='') {
  const root=new URL(base.endsWith('/')?base:base+'/');
  return async function request(path,{method='GET',body}={}){
    const url=new URL(path,root);
    if(!url.pathname.endsWith('/')&&!/\.[a-z]+$/i.test(url.pathname))url.pathname+='.php';
    const res=await fetch(url,{method,signal:AbortSignal.timeout(10000),headers:{
      Accept:'application/json',...(token?{Authorization:'Bearer '+token,'X-Pythagoras-Token':token}:{}),...(body?{'Content-Type':'application/json'}:{})},
      ...(body?{body:JSON.stringify(body)}:{})});
    if(!res.ok){const error=Error((await res.json().catch(()=>({}))).error??'HTTP '+res.status);error.status=res.status;throw error;}
    return res;
  };
}
export function solution(puzzle) {
  if(puzzle.kind==='infinity')return solveRoute(puzzle);
  if(puzzle.kind==='complete'&&!puzzle.missing) {
    const points=puzzle.points;
    const all=points.slice(1).map((n,i)=>[points[i],n]);
    if(points.length>=3)all.push([points.at(-1),points[0]]);
    const given=new Set(puzzle.visible.map(edge=>linkKey(...edge)));
    return all.filter(edge=>!given.has(linkKey(...edge))).flat();
  }
  return geometryAnswer(puzzle);
}
