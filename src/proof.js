// SPDX-License-Identifier: AGPL-3.0-only
import {arrangeProgram,replayTempo} from './genesis/performance.mjs';
import {analyze,decode,encode,sha} from './seismic.js';
import {generateBar,VERSION} from './score.js';
import {generatePhrase,version} from './phrase-score.mjs';
import {generatePhrase as generatePreviousPhrase,version as previousVersion} from './phrase-score-2.0.0.mjs';

import {generatePhrase as generate201,version as version201} from './phrase-score-2.0.1.mjs';

import {generatePhrase as generateOrchestra,version as orchestraVersion} from './orchestra/orchestra.mjs';

import {generatePhrase as generateEnsemble,version as ensembleVersion} from './orchestra/ensemble.mjs';
import {generatePhrase as generateAtlas,version as atlasVersion,generatePreviousAtlas,previousVersion as previousAtlasVersion} from './orchestra/atlas.mjs';

const generators=new Map([[atlasVersion,generateAtlas],[previousAtlasVersion,generatePreviousAtlas],[ensembleVersion,generateEnsemble],[orchestraVersion,generateOrchestra],[version,generatePhrase],[version201,generate201],[previousVersion,generatePreviousPhrase]]);

const frameKey=(row,phrases)=>phrases?[row.id,row.windowStart,row.sha256].join(':'):row.sha256;

export function encodeProof(proof) {
  return {...proof,sources:proof.sources.map(row=>({...row,bytes:encode(row.bytes)}))};
}
export async function verifyProof(proof) {
  const formats=['SEISMORADIO evidence v1',['EARTH','FM','evidence','v1'].join(' ')];
  const phrases=proof?.format==='SEISMORADIO evidence v2';
  const phraseGenerator=phrases?generators.get(proof.algorithm):null;
  const supported=phrases?Boolean(phraseGenerator):formats.includes(proof?.format)&&proof.algorithm===VERSION;
  if(!supported||
     !Array.isArray(proof.sources)||!Array.isArray(proof.frames)||proof.frames.length>60||
     proof.sources.length>(phrases?336:280)||!proof.frames.length) throw Error('format');
  const records=new Map();
  for(const entry of proof.sources) {
    if(typeof entry.bytes!=='string'||entry.bytes.length>340000||!Array.isArray(entry.baseline)||
       entry.baseline.length>20) throw Error('size');
    const bytes=decode(entry.bytes);
    if(await sha(bytes)!==entry.sha256) throw Error('SHA-256');
    const actual=await analyze(bytes,entry.row,entry.windowStart,entry.baseline,entry);
    if(JSON.stringify(actual.normal)!==JSON.stringify(entry.normal)) throw Error('features');
    records.set(frameKey(actual,phrases),actual);
  }
  for(const frame of proof.frames) {
    const actual=frame.inputs.map(item=>{
      const record=records.get(frameKey(item,phrases));
      if(!record||record.id!==item.id||JSON.stringify(record.normal)!==JSON.stringify(item.normal))
        throw Error('input');
      return {id:record.id,normal:record.normal,sha256:record.sha256,...(phrases?{windowStart:record.windowStart}:{})};
    });
    const expected=phrases?phraseGenerator(frame.before,actual).phrase:generateBar(frame.before,actual).bar;
    let played=expected;
    if(phrases&&frame.performance)played=replayTempo(expected,frame.performance,proof.algorithm===version);
    if(JSON.stringify(played)!==JSON.stringify(phrases?frame.phrase:frame.bar)) throw Error('score');
  }
  return proof.frames.length;
}
