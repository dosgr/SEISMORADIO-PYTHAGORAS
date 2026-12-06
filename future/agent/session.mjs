// SPDX-License-Identifier: AGPL-3.0-only
import {createState,generatePhrase} from '../../src/phrase-score.mjs';
import {channels,difficulties,extract,grade,levelOf,makePuzzle,modes,structure} from '../../src/voyage/model.mjs';
import {profiles} from './archive.mjs';

export const capabilities={version:'0.1.0',track:'structured',actor:'external-agent',source:'historical-miniSEED',
  channels,profiles,modes,difficulties:Object.keys(difficulties),levelFormat:'positive decimal string',
  limits:{levelDigits:256,roundsPerSession:256,sessions:32,maxBodyBytes:16384,maxRestoreBytes:1048576,restoresPerMinute:4,idleMinutes:20}};
export function configOf({channel='ambient',profile='priority',difficulty='normal',mode='harmony',seed=101,level='1'}={}) {
  if(!channels.includes(channel)||!profiles.includes(profile)||!modes.includes(mode)||!Object.hasOwn(difficulties,difficulty)||
    !Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid session configuration');
  levelOf(level);
  if(mode==='infinity'||difficulty==='infinity'){mode='infinity';difficulty='infinity';}
  return {channel,profile,difficulty,mode,seed,level};
}
export function createSession(rows,config={},saved) {
  const settings=configOf(config);
  if(!rows[settings.profile]?.length)throw Error('Missing archive profile');
  let score=createState(settings.seed,settings.channel), history=[], attempt=0, page=0, rank=settings.level, pending=null, streak=0, model;
  function next() {
    if(pending)return pending.challenge;
    if(attempt>=capabilities.limits.roundsPerSession)throw Error('Session round limit reached');
    if(!model||settings.mode!=='infinity'||page===0){
      const built=generatePhrase(score,rows[settings.profile]);score=built.state;model=extract(built.phrase);
    }
    const p=makePuzzle(model,{mode:settings.mode,seed:settings.seed,difficulty:settings.difficulty,level:rank,page,streak});
    const challenge={id:String(attempt+1),actor:'external-agent',track:'structured',
      puzzle:p.public,score:{index:model.index,sources:model.sources,notes:model.notes,beats:model.beats,meter:model.meter},
      geometry:structure(model,settings.channel,settings.seed,page)};
    pending={p,challenge};
    return challenge;
  }
  function submit(id,answer) {
    if(pending?.challenge.id!==id||!pending)throw Error('Challenge was not issued or already submitted');
    if(!Array.isArray(answer)||answer.length>128||!answer.every(Number.isFinite))throw Error('Answer must be a numeric array');
    const result={id,...grade(pending.p,answer)};
    if(result.ok) {
      streak=Math.min(5,streak+1);
      const puzzle=pending.challenge.puzzle;
      if(puzzle.mode==='infinity'){
        if(page+1<puzzle.pages)page++;
        else {page=0;rank=(levelOf(rank)+1n).toString();}
      }
    }else streak=Math.max(1,streak-1);
    history.push({...result,answer:[...answer]});attempt++;pending=null;
    return result;
  }
  if(saved){
    if(saved.version!==1||!Array.isArray(saved.answers)||saved.answers.length>capabilities.limits.roundsPerSession)throw Error('Invalid checkpoint');
    for(const answer of saved.answers){const challenge=next();submit(challenge.id,answer);}
  }
  function progress() {return {settings,attempts:attempt,solved:history.filter(row=>row.ok).length,rank,page,actor:'external-agent'};}
  return {next,submit,progress,checkpoint:()=>({version:1,settings,answers:history.map(row=>row.answer)}),
    export:()=>({progress:progress(),results:[...history]})};
}
