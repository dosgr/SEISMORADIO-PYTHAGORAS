// SPDX-License-Identifier: AGPL-3.0-only

const profile = (el, en, sets, bpm, grammar, orchestras, scenes, density, register) =>
  ({el,en,sets,bpm,grammar,orchestras,scenes,density,register,category:'relax',legacy:'ambient',
    meters:grammar==='strikes'?[[1,1.5,1.5],[1,1,1,1]]:[[1,1,1,1],[1.5,1.5,1]],
    scene:scenes[0]});

export const relaxationChannels = {
  bambooHarmony:profile('Αρμονία μπαμπού','Bamboo Harmony',['bronzePentatonic','slendroStudy'],[46,63],'strikes',
    [['bamboo','woodBell','softReed','bamboo'],['woodBell','bamboo','monochord','kalimba']],['breeze','leaves'],.74,9),
  tibetanResonance:profile('Θιβετιανός συντονισμός','Tibetan Resonance',['sleep','septimal'],[39,50],'drone',
    [['bowl','gong','monochord','bowl'],['gong','bowl','softReed','bronze']],['brownAir','mountainWind'],.49,-3),
  crystalDreams:profile('Κρυστάλλινα όνειρα','Crystal Dreams',['sleep','justMinor','in'],[42,54],'drone',
    [['crystalBowl','crystalChime','ambientPad','glass'],['glass','crystalBowl','aeolianHarp','crystalChime']],['pinkAir','cosmos'],.57,6),
  seismicHandpan:profile('Σεισμικό handpan','Seismic Handpan',['doric','gaelicMinor','bronzePentatonic'],[55,72],'reflection',
    [['handpan','tongueDrum','monochord','kalimba'],['tongueDrum','handpan','ambientPad','woodBell']],['stream','breeze'],.90,6),
  japaneseZen:profile('Ιαπωνική έμπνευση Ζεν','Japanese Zen',['in','bronzePentatonic'],[41,57],'drone',
    [['shakuhachiStudy','kotoStudy','monochord','gong'],['kotoStudy','shakuhachiStudy','monochord','woodBell']],['leaves','stream'],.52,4),
  earthMeditation:profile('Γήινη γαλήνη','Earth Serenity',['sleep','septimal','ancientDiatonic'],[43,57],'drone',
    [['monochord','bowl','ambientPad','tongueDrum'],['bowl','tongueDrum','monochord','gong']],['waterfall','forest','night'],.63,0),
  cosmicMeditation:profile('Κοσμική γαλήνη','Cosmic Serenity',['stepped19','sleep','wholeTone'],[40,54],'drone',
    [['ambientPad','aeolianHarp','monochord','crystalChime'],['softReed','crystalBowl','ambientPad','glassBell']],['cosmos','brownAir'],.55,3),
  earthNature:profile('Γη και φύση','Earth & Nature',['bronzePentatonic','gaelicMajor'],[48,65],'reflection',
    [['kalimba','woodBell','softReed','tongueDrum'],['boneFlute','bamboo','monochord','aeolianHarp']],['waterfall','fire','forest','stream'],.66,6),
  oceanMeditation:profile('Ωκεάνια γαλήνη','Ocean Serenity',['sleep','ancientDiatonic'],[38,52],'drone',
    [['aeolianHarp','softReed','ambientPad','bowl'],['harp','glassBell','monochord','softReed']],['shore','brownAir'],.52,2),
  forestHarmony:profile('Αρμονία του δάσους','Forest Harmony',['bronzePentatonic','pelogStudy','lydian'],[47,65],'reflection',
    [['boneFlute','kalimba','monochord','bamboo'],['kalimba','woodBell','softReed','ceramic']],['birdsong','leaves','forest'],.74,8),
  rainMeditation:profile('Γαλήνη με βροχή','Rain Serenity',['justMinor','sleep'],[41,54],'drone',
    [['tongueDrum','aeolianHarp','ambientPad','softReed'],['aeolianHarp','bowl','monochord','glass']],['distantRain','pinkAir','stream'],.53,3),
  ancientSerenity:profile('Αρχαιοελληνική γαλήνη','Ancient Greek Serenity',['ancientDiatonic','ancientChromatic','ancientEnharmonic'],[45,60],'reflection',
    [['lyreStudy','harp','softReed','ceramic'],['boneFlute','lyreStudy','aeolianHarp','woodBell']],['breeze','leaves'],.67,4),
  celestialHarp:profile('Ουράνια άρπα','Celestial Harp',['lydian','justMinor','bronzePentatonic'],[45,65],'reflection',
    [['harp','aeolianHarp','ambientPad','crystalChime'],['aeolianHarp','harp','monochord','glassBell']],['cosmos','mountainWind'],.72,7),
  cosmicBells:profile('Κοσμικές καμπάνες','Cosmic Bells',['stepped24','septimal','slendroStudy'],[41,56],'strikes',
    [['bronze','crystalChime','ambientPad','gong'],['glassBell','bronze','monochord','woodBell']],['cosmos','whiteAir'],.63,4),
  infiniteResonance:profile('Άπειρος συντονισμός','Infinite Resonance',['stepped31','ancientEnharmonic','septimal'],[43,57],'drone',
    [['crystalBowl','monochord','ambientPad','gong'],['bowl','aeolianHarp','monochord','tongueDrum']],['pinkAir','night','fire'],.61,1),
};

export const relaxationPalettes = {
  chimes:['chimes','bambooHarmony','cosmicBells','crystalDreams'],
  meditation:['meditation','japaneseZen','oceanMeditation','ancientSerenity','tibetanResonance',
    'celestialHarp','earthMeditation','cosmicMeditation','infiniteResonance','rainMeditation'],
};

export const defaultRelaxationScenes = {
  chimes:['breeze','leaves','mountainWind'],
  meditation:['forest','stream','distantRain','shore'],
  earth:['stream','forest','waterfall','shore','night'],
  sleep:['shore','brownAir','night','pinkAir'],
  focus:['distantRain','stream','pinkAir','whiteAir'],
};

export const relaxationProgrammeScenes = {
  wind:['breeze','mountainWind','leaves','forest'],
  meditation:['shore','stream','brownAir','cosmos'],
  sleep:['brownAir','shore','night','pinkAir'],
  focus:['pinkAir','distantRain','stream','whiteAir'],
};
