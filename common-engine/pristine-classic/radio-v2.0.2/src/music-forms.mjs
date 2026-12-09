// SPDX-License-Identifier: AGPL-3.0-only
// Original style profiles informed by the references in docs/MUSIC-2.0.2.md.
export const scales={
 major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],harmonic:[0,2,3,5,7,8,11],
 melodic:[0,2,3,5,7,9,11],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],
 lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],
 pentMajor:[0,2,4,7,9],pentMinor:[0,3,5,7,10],pentEpirus:[0,2,5,7,9],hirajoshi:[0,2,3,7,8],
 hijaz:[0,1,4,5,7,8,10],usak:[0,2,3,5,7,8,10],sabah:[0,2,3,4,7,8,10],rast:[0,2,4,5,7,9,10],
 kurdi:[0,1,3,5,7,8,10],niavent:[0,2,3,5,7,8,11],nikriz:[0,2,3,6,7,9,10],
};
export const modalBends={usak:{1:-26},rast:{2:-21,6:-23}};
export const brightModes=new Set(['major','pentMajor','lydian','mixolydian']);
const meters={two:[1,1],three:[1,1,1],four:[1,1,1,1],six:[1.5,1.5],five:[1,1.5],
 seven:[1.5,1,1],nine:[1,1,1,1.5],nineBack:[1.5,1,1,1]};
const grids={
 legato:[[0,.32,.67],[.08,.44,.74]],floating:[[.05,.35,.60,.82],[0,.54]],
 broken:[[0,.24,.61,.76],[.12,.38,.64,.85]],arpeggio:[[0,.17,.37,.53,.74],[0,.22,.46,.72]],
 march:[[0,.26,.52,.78],[0,.39,.66]],dance:[[0,.25,.51,.73],[.09,.36,.63,.79]],
 asymmetric:[[0,.29,.48,.76],[0,.35,.66,.82]],free:[[.04,.21,.56,.78],[.12,.48,.73]],
};
function style(id,mood,energy,bpm,meter,modes,grids,voicing,free=false) {
 return {id,mood,energy,bpm,meters:meter.split(' '),modes:modes.split(' '),grids:grids.split(' '),voicing,free};
}
const styles={
 ambient:[
  style('still-water','calm',.18,[53,61],'four','pentMinor pentMajor dorian hirajoshi','floating legato','pedal'),
  style('nocturne','nostalgic',.28,[56,66],'three','minor harmonic melodic dorian','legato broken','tonal'),
  style('glassy-atmosphere','mysterious',.41,[60,69],'four six','lydian hirajoshi phrygian pentEpirus','floating arpeggio','open'),
  style('soft-folk','cheerful',.59,[66,81],'three six','pentMajor major mixolydian dorian','dance arpeggio','tonal'),
  style('dark-drone','melancholic',.31,[54,64],'four','minor phrygian harmonic pentMinor','legato floating','pedal'),
  style('minimal-mosaic','dynamic',.73,[72,86],'five seven','dorian melodic mixolydian pentMinor','broken asymmetric','open'),
  style('moonlit-strings','dramatic',.48,[60,72],'three four','harmonic melodic pentEpirus phrygian','floating broken','open'),
 ],
 symphony:[
  style('chamber-elegy','melancholic',.25,[58,70],'three four','minor dorian harmonic melodic','legato floating','tonal'),
  style('pastoral','cheerful',.38,[68,80],'six','major lydian mixolydian pentMajor','dance arpeggio','open'),
  style('procession','epic',.80,[82,98],'four','minor harmonic dorian phrygian','march broken','open'),
  style('suspense','mysterious',.55,[67,84],'five seven','phrygian hirajoshi nikriz harmonic','asymmetric broken','pedal'),
  style('concert-overture','dynamic',.86,[91,111],'four six','melodic harmonic major mixolydian','march arpeggio','tonal'),
  style('lyrical-interlude','nostalgic',.33,[60,74],'three six','dorian pentMinor melodic lydian','floating legato','open'),
  style('fateful-march','dramatic',.69,[74,91],'two four','minor phrygian harmonic nikriz','march asymmetric','pedal'),
 ],
 space:[
  style('orbital-drift','calm',.23,[72,86],'four','dorian lydian pentMinor hirajoshi','floating legato','pedal'),
  style('analogue-sequence','dynamic',.74,[92,113],'four seven','dorian minor melodic phrygian','arpeggio broken','open'),
  style('retro-future','nostalgic',.52,[88,102],'four','mixolydian major minor melodic','dance arpeggio','tonal'),
  style('deep-space','mysterious',.38,[72,91],'five six','hirajoshi pentEpirus phrygian harmonic','floating asymmetric','pedal'),
  style('nebula-offbeat','dramatic',.79,[96,119],'five seven','minor phrygian nikriz melodic','broken asymmetric','open'),
  style('solar-pulse','epic',.86,[101,122],'four six','dorian lydian harmonic pentMinor','march arpeggio','tonal'),
  style('sunrise-grid','cheerful',.63,[88,105],'four six','pentMajor mixolydian dorian lydian','dance broken','open'),
 ],
 traditional:[
  style('epirus-lament','melancholic',.17,[53,62],'four','pentMajor pentMinor pentEpirus','free floating','pedal',true),
  style('epirus-skaros','nostalgic',.27,[56,66],'four','nikriz pentEpirus pentMinor','free legato','pedal',true),
  style('tsamiko','epic',.65,[73,91],'three','dorian minor pentMinor pentEpirus','march legato','open'),
  style('kalamatianos','cheerful',.73,[89,112],'seven','major mixolydian dorian pentMajor','asymmetric dance','tonal'),
  style('thrace-zonaradiko','dynamic',.81,[89,111],'six','dorian minor phrygian mixolydian','dance arpeggio','open'),
  style('balkan-paidoushka','dynamic',.80,[90,115],'five','dorian minor phrygian mixolydian','asymmetric broken','open'),
  style('macedonia-nine','dramatic',.64,[76,96],'nine nineBack','dorian phrygian minor pentMinor','dance asymmetric','pedal'),
  style('island-syrtos','cheerful',.70,[88,110],'two','mixolydian major dorian pentMajor','broken dance','tonal'),
 ],
 bouzouki:[
  style('taximi','mysterious',.20,[51,63],'four','hijaz usak sabah rast kurdi niavent nikriz','free floating','pedal',true),
  style('piraeus-rebetiko','nostalgic',.48,[68,87],'nine','hijaz usak sabah rast kurdi niavent','broken asymmetric','pedal'),
  style('old-laiko','dramatic',.62,[76,96],'four nine','hijaz niavent rast usak sabah harmonic','legato arpeggio','tonal'),
  style('zeibekiko','melancholic',.43,[63,84],'nine nineBack','hijaz usak sabah niavent kurdi','asymmetric legato','open'),
  style('hasapiko','calm',.37,[64,83],'two','rast usak niavent hijaz minor','march legato','tonal'),
  style('hasaposerviko','dynamic',.86,[109,132],'two','rast hijaz kurdi niavent mixolydian','dance arpeggio','open'),
  style('karsilamas','cheerful',.74,[86,105],'nine','hijaz rast usak sabah nikriz','dance asymmetric','pedal'),
 ],
};
export const channelVoices={
 ambient:{tonic:50,leads:['piano','harp'],bass:'cello',bed:'strings',color:'harp',alternate:'piano'},
 symphony:{tonic:48,leads:['cello','violin','horn'],bass:'cello',bed:'strings',color:'violin',alternate:'harp'},
 space:{tonic:45,leads:['glass','pluck'],bass:'bass',bed:'orbit',color:'piano',alternate:'pluck'},
 traditional:{tonic:55,leads:['clarinet'],bass:'laouto',bed:'violin',color:'santouri',alternate:'flogera'},
 bouzouki:{tonic:50,leads:['bouzouki'],bass:'guitar',bed:'accordion',color:'baglamas',alternate:'tzouras'},
};
export const recipes=Object.fromEntries(Object.entries(styles).map(([channel,variants])=>[channel,
 variants.flatMap(profile=>profile.meters.flatMap(m=>profile.modes.flatMap(mode=>profile.grids.map(grid=>({
   profile,mode,meter:meters[m],grid:grids[grid],rhythm:m+':'+grid,key:[profile.id,mode,m,grid].join('|'),
 }))))),
]));
