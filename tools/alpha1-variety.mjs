// SPDX-License-Identifier: AGPL-3.0-only
import {writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {snapshots} from '../future/agent/archive.mjs';
import {generatePhrase,createState} from '../src/phrase-score.mjs';
import {extract,channels,pitch} from '../src/voyage/model.mjs';
import {interactive,infinityProfile,routePuzzle,routeGrade,solveRoute,advance} from '../src/voyage/challenges.mjs';
const profiles=await snapshots();
const fmt=Number(process.argv[2]??1000000);
const started=performance.now(), differences=[];
function encode(p) {
 const seq=p.points;
 const lists=p.kind==='complete'?
   seq.flatMap((_,i)=>[[...seq.slice(i),...seq.slice(0,i)],[...seq.slice(i),...seq.slice(0,i)].reverse()]):
   p.kind==='copy'&&!p.ordered?[seq,[...seq].reverse()]:[seq];
 const signed=[];
 for(const order of lists)for(const sign of [-1,1]){
   const index=new Map(order.map((n,i)=>[n,i]));
   const h=p.kind==='complete'?p.missing.map(([a,b])=>[index.get(a),index.get(b)].sort((x,y)=>x-y).join(':')).sort().join(','):'';
   signed.push(order.map(n=>pitch(sign*(n-order[0])).toString(16)).join('')+'|'+h);
 }
 return signed.sort()[0];
}
function topology(p) {
 // This quotient forgets angles and uses equality of time-labelled vertices and missing-edge masks.
 if(p.kind==='complete'){
  const positions=new Map(p.points.map((n,i)=>[n,i])), order=p.points.length;
  const keys=[];
  for(let offset=0;offset<order;offset++)for(const sign of [-1,1]){
   const idx=n=>((positions.get(n)*sign+offset)%order+order)%order;
   keys.push(p.missing.map(([a,b])=>[idx(a),idx(b)].sort((a,b)=>a-b).join(':')).sort().join(','));
  }
  return order+'|'+keys.sort()[0];
 }
 const seen=new Map();
 return p.points.map(n=>{if(!seen.has(n))seen.set(n,seen.size);return seen.get(n);}).join(',');
}
for(const [i,channel] of channels.entries()){
 const letter=['priority','greece','global'];
 let state=createState(101+i,channel);
 const corpus=Array.from({length:192},(_,n)=>{
  const updated=generatePhrase(state,profiles[letter[Math.floor(n/16)%3]]);
  state=updated.state;return extract(updated.phrase);
 });
 for(const kind of advance){
  const tested=Math.floor(fmt/15)+(i*3+advance.indexOf(kind)<fmt%15?1:0);
  const quotient=new Set(), graph=new Set();let created=0;
  for(let n=0;n<tested;n++){
   const r=interactive(corpus[n%corpus.length],{kind,channel,seed:n,round:n%8,difficulty:['relax','easy','normal','hard','expert','master'][n%6]});
   if(!r)continue;
   created++;quotient.add(encode(r));graph.add(topology(r));
  }
  differences.push({channel,kind,tested,created,geometricClasses:quotient.size,abstractPatterns:graph.size});
 }
}
const difficulty=[];
for(const level of ['1','10','100','1000','10000','1000001','9007199254740993','1'+'0'.repeat(255)]){
 const profile=infinityProfile(level), duration=[];
 let tested=0,solved=0,maxBranching=0,maxGates=0;
 for(const channel of channels)for(const seed of [401,402]){
  const frame=generatePhrase(createState(seed,channel),profiles.priority).phrase;
  const puzzle=routePuzzle(extract(frame),{level,segment:(BigInt(profile.segments)-1n).toString(),seed});
  maxBranching=Math.max(maxBranching,puzzle.width);
  maxGates=Math.max(maxGates,puzzle.rows.flat().filter(move=>move.gate!==null).length);
  const time=performance.now();const solvedRoute=solveRoute(puzzle);duration.push(performance.now()-time);
  solved+=Number(routeGrade(puzzle,solvedRoute));tested++;
 }
 duration.sort((a,b)=>a-b);
 difficulty.push({level,...profile,tested,solved,maxBranching,maxGates,p95ms:Number(duration.at(-1).toFixed(2))});
}
const out={totalSamples:fmt,method:'Geometric quotient fixes transposition and pitch reflection; reflection/reversal/cycle normalization matches mode. Timing, scale, color, line style and artwork are excluded. Abstract topology retains equality of time-labelled visits or missing-edge masks on a cycle.',elapsedSeconds:+((performance.now()-started)/1000).toFixed(2),differences,difficulty};
await writeFile(new URL('../docs/ALPHA1-VARIETY.json',import.meta.url),JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify(out,null,2));
