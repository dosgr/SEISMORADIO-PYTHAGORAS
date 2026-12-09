// SPDX-License-Identifier: AGPL-3.0-only
// Names describe composition references. Several sets are deliberately
// approximated, and none of these tables represents a complete tradition.
import * as base from './music-forms.mjs';

export const collections = {
  aeolianFlatFive:[0,2,3,5,6,8,10],
  locrian:[0,1,3,5,6,8,10],
  harmonicMajor:[0,2,4,5,7,8,11],
  doubleHarmonic:[0,1,4,5,7,8,11],
  hungarianMinor:[0,2,3,6,7,8,11],
  lydianDominant:[0,2,4,6,7,9,10],
  lydianAugmented:[0,2,4,6,8,9,11],
  dorianFlatTwo:[0,1,3,5,7,9,10],
  acousticHexatonic:[0,2,4,6,7,10],
  wholeTone:[0,2,4,6,8,10],
  octatonicHW:[0,1,3,4,6,7,9,10],
  octatonicWH:[0,2,3,5,6,8,9,11],
  bluesHexatonic:[0,3,5,6,7,10],
  anhemitonicIV:[0,2,5,7,10],
  anhemitonicV:[0,3,5,8,10],
  inSenStudy:[0,1,5,7,10],
  miyakoStudy:[0,1,5,7,8],
  ritsuStudy:[0,2,5,7,9],
  gongStudy:[0,2,4,7,9],
  yoStudy:[0,2,5,7,9],
  slendroStudy:[0,2,5,7,10],
  pelogStudy:[0,1,3,7,8],
  bayatiStudy:[0,2,3,5,7,8,10],
  sabaStudy:[0,2,3,4,6,8,10],
  rastStudy:[0,2,4,5,7,9,11],
  hicazkarStudy:[0,1,4,5,7,8,11],
  huseyniStudy:[0,2,3,5,7,9,10],
  segahStudy:[0,2,4,5,7,9,10],
  quarterToneArch:[0,1,3,5,7,8,10],
  nineteenDorian:[0,2,3,5,7,9,10],
};

const edoDegrees=(steps,divisions)=>Object.fromEntries(steps.map((step,i)=>{
  const cents=step*1200/divisions;
  return [i,cents-100*Math.round(cents/100)];
}));

export const modalBends = {...base.modalBends,
  bayatiStudy:{1:-50},sabaStudy:{1:-50},rastStudy:{2:-50,6:-50},
  huseyniStudy:{1:-35,5:-35},segahStudy:{1:-30,4:-36},
  slendroStudy:edoDegrees([0,1,2,3,4],5),
  pelogStudy:{1:28,2:14,3:-24,4:36},
  quarterToneArch:{1:50,2:50,5:50},
  nineteenDorian:edoDegrees([0,3,5,8,11,14,16],19),
};

export const tonalReferences = {
  bayatiStudy:'Bayati-informed contour, approximate quarter-tone inflection',
  sabaStudy:'Saba-informed descent on lower degrees',
  rastStudy:'Rast-informed opening and descent, approximate neutral thirds',
  hicazkarStudy:'Hicazkar-inspired augmented seconds',
  huseyniStudy:'Hüseyni-inspired upper emphasis',
  segahStudy:'Segâh-inspired color, without a historical intonation claim',
  inSenStudy:'Japanese-inspired pentatonic collection',
  miyakoStudy:'Miyako-bushi-inspired pentatonic collection',
  slendroStudy:'Equal five-step approximation, not an ensemble-specific sléndro',
  pelogStudy:'Synthetic pélog-inspired collection, not an ensemble tuning',
  quarterToneArch:'Selected quarter-tone deviations from a seven-note arch',
  nineteenDorian:'Seven selected steps of 19-EDO',
};

const studies = {
  ambient:[
    ['porcelain-garden',.20,[51,63],[1,1,1,1],'inSenStudy miyakoStudy ritsuStudy slendroStudy','pedal'],
    ['parallel-light',.35,[56,72],[1.5,1.5,1],'anhemitonicIV anhemitonicV nineteenDorian acousticHexatonic','open'],
    ['quiet-slope',.32,[55,67],[1,1,1],'harmonicMajor dorianFlatTwo pentEpirus pelogStudy','open'],
  ],
  symphony:[
    ['chamber-arches',.45,[66,82],[1,1,1,1,1],'harmonicMajor hungarianMinor dorianFlatTwo lydianDominant','tonal'],
    ['silver-procession',.62,[76,96],[1.5,1.5,1,1],'octatonicWH octatonicHW melodic lydianAugmented','open'],
    ['long-elegy',.26,[55,73],[1.5,1,1.5],'aeolianFlatFive harmonicMajor nineteenDorian lydian','pedal'],
  ],
  space:[
    ['orbit-of-five',.60,[80,108],[1.5,1,1.5,1,1],'wholeTone lydianAugmented acousticHexatonic nineteenDorian','open'],
    ['stellar-fragments',.81,[92,120],[1,1,1.5,1,1],'octatonicHW quarterToneArch locrian bluesHexatonic','pedal'],
    ['rings-in-shadow',.31,[67,84],[1.5,1,1,1.5],'octatonicWH wholeTone pelogStudy slendroStudy','pedal'],
  ],
  traditional:[
    ['epirus-valley',.25,[52,70],[1,1,1,1],'anhemitonicIV anhemitonicV pentEpirus huseyniStudy','pedal'],
    ['asymmetric-feast',.80,[94,124],[1.5,1,1,1,1],'huseyniStudy dorianFlatTwo mixolydian gongStudy','open'],
    ['thracian-echoes',.63,[78,102],[1,1,1.5,1],'bayatiStudy sabaStudy nikriz anhemitonicIV','pedal'],
  ],
  bouzouki:[
    ['piraeus-study',.35,[58,78],[1,1.5,1,1],'hicazkarStudy sabaStudy bayatiStudy huseyniStudy','pedal'],
    ['modal-crossroads',.48,[67,89],[1.5,1,1,1],'rastStudy segahStudy huseyniStudy hungarianMinor','pedal'],
    ['late-night-laiko',.54,[75,93],[1,1,1,1],'doubleHarmonic niavent bluesHexatonic hicazkarStudy','open'],
  ],
};
const phrasing = {
  arc:[[0,.29,.62],[.06,.40,.66,.84]],
  pickup:[[.08,.27,.54,.79],[0,.37,.69]],
  sustained:[[.03,.41,.76],[0,.57]],
};
export const scales={...base.scales,...collections};
export const brightModes=new Set([...base.brightModes,'harmonicMajor','acousticHexatonic']);
export const channelVoices=base.channelVoices;
export const recipes=Object.fromEntries(Object.entries(studies).map(([channel,forms])=>[channel,[
  ...base.recipes[channel],
  ...forms.flatMap(([id,energy,bpm,meter,modes,voicing])=>{
    const profile={id,mood:energy<.4?'calm':energy>.7?'dynamic':'reflective',energy,bpm,voicing,free:false};
    return modes.split(' ').flatMap(mode=>Object.entries(phrasing).map(([name,grid])=>({
      profile,mode,meter,grid,rhythm:id+':'+name,key:[id,mode,name].join('|'),
    })));
  }),
]]));

export const modalSubjects={
  bayatiStudy:[[0,1,2,3],[2,1,0,1]], sabaStudy:[[2,3,2,1],[1,2,3,2]],
  rastStudy:[[0,1,2,3],[2,3,4,3]], segahStudy:[[1,2,1,0],[1,3,2,1]],
  huseyniStudy:[[2,3,4,3],[3,4,5,4]], hicazkarStudy:[[0,1,2,1],[3,2,1,2]],
};
export const modalCadences={
  bayatiStudy:[[3,2,1,0]], sabaStudy:[[3,2,1,0]], rastStudy:[[4,2,1,0]],
  segahStudy:[[3,2,1,0]], huseyniStudy:[[4,3,1,0]], hicazkarStudy:[[3,2,1,0]],
};
