import {readFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {atlasChannels} from '../src/atlas-catalog.mjs';
import {channels,createState,generatePhrase} from '../src/atlas.mjs';
const snapshots=JSON.parse(await readFile(new URL('./archive-inputs.json',import.meta.url)));
const at=performance.now();
const result=[];
const cpu=process.cpuUsage();
for(const channel of channels){
  const program=channel==='sleep'?'sleep':channel==='focus'?'focus':'original';
  let state=createState(101090,channel,program);
  let virtualSeconds=0,frames=0,largestGap=0,endOfSound=0;
  let largestSectionLeap=0,last,peakMemory=0,stepLeap=0;
  const seen=new Set(),bars=new Set();
  while(virtualSeconds<10800){
    const rows=snapshots[Math.floor(virtualSeconds/120)%2];
    const {state:after,phrase}=generatePhrase(state,rows);
    if(last&&last.genre!==phrase.genre)largestSectionLeap=Math.max(largestSectionLeap,Math.abs(last.tonic-phrase.tonic));
    const plan=phrase.plan;
    if(last)stepLeap=Math.max(stepLeap,Math.abs(last.plan.at(-1).bpm-plan[0].bpm));
    for(const note of phrase.notes.filter(n=>Number.isFinite(n.pitch))){
      const onset=virtualSeconds+note.time;
      largestGap=Math.max(largestGap,onset-endOfSound);
      endOfSound=Math.max(endOfSound,onset+note.duration);
    }
    frames++;
    virtualSeconds+=phrase.duration;
    seen.add(phrase.genre??phrase.style);
    for(const bar of plan)bars.add(bar.beatGroups.join('+'));
    peakMemory=Math.max(peakMemory,after.memory?.length??0);
    last=phrase;
    state=after;
  }
  result.push({channel,program,virtualSeconds,frames,largestGap,largestSectionLeap,stepLeap,peakMemory,
    identities:[...seen],meters:[...bars],atlas:Object.hasOwn(atlasChannels,channel)});
}
console.log(JSON.stringify({wallSeconds:(performance.now()-at)/1000,cpu:process.cpuUsage(cpu),maxRssKiB:process.resourceUsage().maxRSS,result},null,2));
