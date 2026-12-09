// SPDX-License-Identifier: AGPL-3.0-only
import {relaxationChannels} from './relaxation.mjs';

// These scores are original studies inspired by the named forms and instruments.
const edo=(division,degrees)=>degrees.map(step=>Math.round(step*120000/division)/100);
const ratios=values=>values.map(value=>Math.round(120000*Math.log2(value))/100);
export const pitchSets={
  doric:[0,200,300,500,700,900,1000],
  ancientDiatonic:ratios([1,9/8,32/27,4/3,3/2,27/16,16/9]),
  ancientChromatic:ratios([1,28/27,7/6,4/3,3/2,14/9,7/4]),
  ancientEnharmonic:ratios([1,36/35,16/15,4/3,3/2,54/35,8/5]),
  bronzePentatonic:ratios([1,9/8,5/4,3/2,5/3]),
  nasalHexatonic:[0,152,352,500,702,853],
  bayatiContour:[0,150,300,500,700,800,1000],
  rastContour:[0,200,350,500,700,900,1050],
  hijazContour:[0,100,400,500,700,800,1000],
  gaelicMajor:edo(12,[0,2,4,5,7,9,11]),
  gaelicMinor:edo(12,[0,2,3,7,8,10]),
  in:edo(12,[0,1,5,7,8]),
  slendroStudy:edo(5,[0,1,2,3,4]),
  pelogStudy:[0,136,302,683,813],
  ahirInspired:[0,100,400,500,700,900,1000],
  bhupaliInspired:[0,200,400,700,900],
  malkaunsInspired:[0,300,500,800,1000],
  justMinor:ratios([1,9/8,6/5,4/3,3/2,8/5,9/5]),
  septimal:[0,203.91,310.26,498.04,701.96,884.36,968.83],
  lydian:edo(12,[0,2,4,6,7,9,11]),
  jazzMinor:edo(12,[0,2,3,5,7,9,11]),
  jazzDominant:edo(12,[0,2,4,6,7,9,10]),
  blues:edo(12,[0,3,5,6,7,10]),
  octatonic:edo(12,[0,1,3,4,6,7,9,10]),
  wholeTone:edo(12,[0,2,4,6,8,10]),
  stepped19:edo(19,[0,2,3,5,6,8,11,13,14,16,17]),
  stepped24:edo(24,[0,2,3,4,6,8,10,11,13,14,16,17,18,20,22]),
  stepped31:edo(31,[0,3,5,8,10,13,15,18,20,23,26,28]),
  sleep:ratios([1,6/5,4/3,3/2,8/5]),
};

const style=(el,en,category,legacy,sets,meters,bpm,grammar,orchestras,scene=null)=>
  ({el,en,category,legacy,sets,meters,bpm,grammar,orchestras,scene});
export const atlasChannels={
  ancient:style('Αρχαιοελληνική έμπνευση','Ancient Greek Inspired','tradition','traditional',
    ['ancientDiatonic','ancientChromatic','ancientEnharmonic'],[[1.5,1,1],[1,1.5],[1,1,1]], [54,75],'drone',
    [['reedPipe','harp','cello','boneFlute'],['harp','woodBell','cello','reedPipe']]),
  greekFolk:style('Ελληνική λαϊκή ορχήστρα','Greek Folk Orchestra','tradition','traditional',
    ['hijazContour','doric','nasalHexatonic'],[[1.5,1,1],[1,1,1,1.5],[1.5,1.5,1]],[83,116],'dance',
    [['clarinet','santouri','laouto','daouli'],['violin','bouzouki','laouto','daouli']]),
  oriental:style('Ανατολικές μελωδίες','Eastern Modal Studies','tradition','bouzouki',
    ['bayatiContour','rastContour','hijazContour','nasalHexatonic'],[[1,1.5,1],[1,1,1,1],[1.5,1,1,1]],[61,86],'drone',
    [['reedPipe','oudPluck','cello','frameDrum'],['clarinet','santouri','laouto','frameDrum']]),
  celtic:style('Κέλτικη έμπνευση','Celtic Studies','tradition','traditional',
    ['gaelicMajor','gaelicMinor','doric'],[[1.5,1.5],[1.5,1.5,1.5],[1,1,1]],[84,112],'dance',
    [['flogera','harp','cello','frameDrum'],['violin','harp','cello','frameDrum']]),
  chamber:style('Μουσική δωματίου','Chamber Music','orchestra','symphony',
    ['gaelicMajor','justMinor','gaelicMinor','lydian'],[[1,1,1],[1,1,1,1],[1.5,1.5]],[60,94],'chamber',
    [['violin','piano','cello','harp'],['clarinet','celesta','cello','strings'],['piano','violin','cello','timpani']]),
  jazz:style('Τζαζ δωματίου','Chamber Jazz','modern','symphony',
    ['lydian','jazzMinor','jazzDominant','gaelicMajor'],[[1,1,1,1],[1,1,1]],[93,127],'swing',
    [['piano','vibes','bass','drums'],['clarinet','piano','bass','drums']]),
  blues:style('Μπλουζ δώδεκα μέτρων','Twelve-Bar Blues','modern','bouzouki',
    ['blues'],[[1,1,1,1]],[68,103],'blues',
    [['guitar','piano','bass','drums'],['electricPluck','harp','bass','drums']]),
  rock:style('Προοδευτικό ροκ','Progressive Rock','modern','space',
    ['octatonic','jazzMinor','doric','stepped19'],[[1.5,1,1],[1,1.5,1.5,1],[1,1,1,1]],[92,135],'riff',
    [['electricPluck','orbit','bass','drums'],['electricPluck','strings','bass','drums']]),
  world:style('Ηχοχρώματα του κόσμου','World Timbres','tradition','traditional',
    ['bhupaliInspired','malkaunsInspired','ahirInspired','in','slendroStudy','pelogStudy'],[[1.5,1.5,1],[1,1,1,1],[1,1.5,1]],[62,102],'dance',
    [['kalimba','reedPipe','cello','frameDrum'],['boneFlute','vibes','laouto','frameDrum']]),
  chimes:style('Σεισμικοί μελωδοί ανέμου','Seismic Wind Chimes','relax','ambient',
    ['bronzePentatonic','slendroStudy','septimal','in'],[[1.5,1.5,1],[1,1,1,1],[1,1.5,1]],[42,62],'strikes',
    [['bamboo','bronze','cello','glassBell'],['glass','woodBell','orbit','ceramic']],'breeze'),
  meditation:style('Απέραντη Γαλήνη ∞','Infinite Serenity ∞','relax','ambient',
    ['bronzePentatonic','sleep','in','justMinor','malkaunsInspired'],[[1,1,1,1],[1.5,1.5,1],[1,1.5,1]],[41,59],'drone',
    [['boneFlute','bowl','cello','harp'],['handpan','bowl','strings','glassBell']],'forest'),
  earth:style('Γήινη χαλάρωση και γαλήνη','Earth Relaxation & Serenity','relax','ambient',
    ['bronzePentatonic','gaelicMinor','in','pelogStudy'],[[1,1,1,1],[1,1,1],[1.5,1.5,1]],[47,67],'reflection',
    [['harp','handpan','cello','bowl'],['piano','softReed','strings','woodBell']],'stream'),
  sleep:style('Βαθύς ύπνος','Deep Sleep','relax','ambient',
    ['sleep','bronzePentatonic','in'],[[1,1,1,1],[1.5,1.5,1]],[38,48],'drone',
    [['bowl','glassBell','orbit','strings'],['softReed','harp','cello','bowl']],'shore'),
  focus:style('Βροχή και συγκέντρωση','Rain & Focus','relax','space',
    ['justMinor','lydian','bronzePentatonic','doric'],[[1,1,1,1],[1,1,1],[1.5,1.5]],[64,79],'ostinato',
    [['piano','handpan','cello','plucks'],['vibes','harp','orbit','handpan']],'distantRain'),
  laboratory:style('Μικροτονικό εργαστήρι','Microtonal Laboratory','modern','space',
    ['stepped19','stepped24','stepped31','septimal','wholeTone'],[[1,1.5,1,1],[1.5,1.5,1],[1,1,1]],[53,81],'reflection',
    [['vibes','glassBell','cello','bowl'],['handpan','plucks','orbit','softReed']]),
  universal:{el:'Οικουμενική ορχήστρα ∞',en:'Universal Orchestra ∞',category:'orchestra',legacy:'symphony'},
};
Object.assign(atlasChannels,relaxationChannels);
export const atlasIds=Object.keys(atlasChannels);
export const baseIds=['ambient','symphony','space','traditional','bouzouki'];
export const allChannels=[...baseIds,...atlasIds];
export const categories={
  original:{el:'Αρχικά κανάλια',en:'Original channels'},orchestra:{el:'Ορχήστρες',en:'Orchestras'},
  tradition:{el:'Μουσικές παραδόσεις',en:'Music traditions'},modern:{el:'Σύγχρονοι ήχοι',en:'Modern sounds'},
  relax:{el:'Χαλάρωση & Γαλήνη · Ύπνος και συγκέντρωση',en:'Relaxation & Serenity · Sleep & Focus'},
};
