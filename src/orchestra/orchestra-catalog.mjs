// SPDX-License-Identifier: AGPL-3.0-only

// Ratios describe synthetic resonators. They are illustrative models, not
// measurements of named instruments or recordings of natural phenomena.
export const resonators = {
  winterSax: {ratios:[1,2.003,2.997,4.006,5.01,6.01],amplitudes:[.94,.69,.34,.26,.115,.065],attack:.048,decay:[1,.92,.78,.62,.48,.39],mix:.22,breath:true},
  bamboo: { ratios: [1, 2.76, 5.40], amplitudes: [1, .34, .12], decay: [.62, .20, .09] },
  bronze: { ratios: [1, 2.01, 2.71, 4.07, 5.43], amplitudes: [1, .45, .34, .20, .09], decay: [1, .74, .41, .26, .12] },
  glass: { ratios: [1, 2.32, 3.60, 5.11], amplitudes: [1, .33, .24, .12], decay: [1, .84, .38, .21] },
  ceramic: { ratios: [1, 1.59, 2.14, 3.32], amplitudes: [1, .40, .25, .10], decay: [.88, .53, .38, .17] },
  kalimba: { ratios: [1, 2.91, 5.42], amplitudes: [1, .27, .08], decay: [.9, .29, .11] },
  woodBell: { ratios: [1, 3.94, 8.67], amplitudes: [1, .22, .09], decay: [.68, .28, .10] },
  celesta: { ratios: [1, 2.02, 4.81], amplitudes: [1, .3, .17], decay: [.91, .51, .16] },
  softReed: { ratios: [1, 3, 5, 7], amplitudes: [1, .23, .07, .02], decay: [1, .72, .46, .22] },
  glassBell: { ratios: [1, 2.12, 4.34, 6.78], amplitudes: [1, .34, .12, .06], decay: [1, .65, .21, .08] },
  metalReed: { ratios: [1, 2, 3.015, 5.97], amplitudes: [1, .26, .16, .08], decay: [.89, .54, .29, .14] },
  reedPipe: { ratios: [1, 2, 3, 4, 5], amplitudes: [1, .27, .25, .08, .04], decay: [1, .64, .48, .24, .12] },

};

export const soundscapes = {
  breeze: { cutoff: 510, highpass: 84, q: .48, attack: 1.9, motion: .21 },
  distantRain: { cutoff: 3450, highpass: 1120, q: .43, attack: 1.2, motion: .35 },
  shore: { cutoff: 390, highpass: 54, q: .61, attack: 2.8, motion: .13 },
};

export const tunings = {
  equal: Array(12).fill(0),
  pythagorean: [1, 256/243, 9/8, 32/27, 81/64, 4/3, 729/512, 3/2, 128/81, 27/16, 16/9, 243/128]
    .map((ratio, semitone) => 1200 * Math.log2(ratio) - 100 * semitone),
  fiveLimit: [1, 16/15, 9/8, 6/5, 5/4, 4/3, 45/32, 3/2, 8/5, 5/3, 9/5, 15/8]
    .map((ratio, semitone) => 1200 * Math.log2(ratio) - 100 * semitone),
};

export const programs = {
  original: { en: 'Channel score', el: 'Παρτιτούρα καναλιού' },
  wind: { en: 'Seismic Wind Chimes', el: 'Σεισμικοί μελωδοί ανέμου',
    spacing: 1, duration: 1, dynamics: .88, materials: ['bamboo', 'bronze', 'ceramic'], scenes: ['breeze'] },
  meditation: { en: 'Infinite Serenity ∞', el: 'Γαλήνη ∞',
    spacing: 2, duration: 1.33, dynamics: .76, materials: ['ceramic', 'glass'], scenes: ['breeze', 'shore'] },
  sleep: { en: 'Night Shore', el: 'Νυχτερινή ακτή',
    spacing: 3, duration: 1.62, dynamics: .64, materials: ['ceramic'], scenes: ['shore'] },
  focus: { en: 'Rain for Focus', el: 'Βροχή για συγκέντρωση',
    spacing: 2, duration: 1.16, dynamics: .78, materials: ['bamboo', 'glass'], scenes: ['distantRain'] },
};

// Additional modal-synthesis models. Ratios and damping are original approximations.
Object.assign(resonators,{
  boneFlute:{ratios:[1,2,3],amplitudes:[1,.19,.09],decay:[1,.9,.68]},
  oudPluck:{ratios:[1,2,3,4.02,6.03],amplitudes:[1,.35,.22,.11,.08],decay:[.89,.57,.45,.28,.13]},
  frameDrum:{ratios:[1,1.59,2.14,2.91],amplitudes:[1,.52,.33,.15],decay:[.52,.38,.20,.1]},
  vibes:{ratios:[1,4,9.1],amplitudes:[1,.24,.065],decay:[1,.38,.16]},
  electricPluck:{ratios:[1,2,3,4,5,7],amplitudes:[1,.43,.32,.20,.11,.05],decay:[1,.74,.56,.45,.28,.17]},
  bowl:{ratios:[1,2.67,4.31,6.75],amplitudes:[1,.32,.15,.07],decay:[1,.75,.49,.28]},
  handpan:{ratios:[1,2,3,4.91],amplitudes:[1,.43,.22,.055],decay:[.94,.7,.5,.21]},
  plucks:{ratios:[1,2.36,4.15,5.51],amplitudes:[1,.38,.14,.08],decay:[.66,.47,.23,.13]},
});
Object.assign(soundscapes,{
  forest:{cutoff:1270,highpass:147,q:.34,attack:3.1,motion:.37},
  stream:{cutoff:2380,highpass:386,q:.6,attack:2.4,motion:.25},
});

Object.assign(resonators,{
  crystalBowl:{ratios:[1,2.003,2.96,4.87],amplitudes:[1,.22,.11,.035],decay:[1,.88,.58,.35],attack:.22,mix:.17},
  crystalChime:{ratios:[1,2.74,5.33,8.7],amplitudes:[1,.24,.1,.035],decay:[.93,.74,.46,.20],attack:.046,mix:.14},
  tongueDrum:{ratios:[1,2.003,3.98,5.99],amplitudes:[1,.32,.11,.04],decay:[.91,.54,.31,.16],attack:.029,mix:.17},
  gong:{ratios:[1,1.47,2.11,2.83,4.63,5.81],amplitudes:[1,.45,.28,.13,.09,.04],decay:[1,.87,.71,.55,.31,.18],attack:.23,mix:.10},
  aeolianHarp:{ratios:[1,2.001,3.009,4.014,5.03],amplitudes:[1,.41,.19,.12,.064],decay:[1,.82,.68,.49,.3],attack:.44,mix:.14},
  monochord:{ratios:[1,2,3.001,4.004,6.011],amplitudes:[1,.24,.11,.07,.025],decay:[1,.71,.50,.31,.22],attack:.095,mix:.16},
  ambientPad:{ratios:[1,1.003,2,2.997,4.01],amplitudes:[1,.61,.18,.065,.028],decay:[1,.99,.91,.85,.66],attack:.62,mix:.09},
  shakuhachiStudy:{ratios:[1,2.008,3.04,4.05],amplitudes:[1,.24,.14,.05],decay:[1,.88,.68,.44],attack:.19,mix:.16,breath:true},
  kotoStudy:{ratios:[1,2,3.02,4.08,6.16],amplitudes:[1,.39,.18,.10,.043],decay:[.93,.53,.31,.20,.14],attack:.021,mix:.16},
  lyreStudy:{ratios:[1,2.004,3.006,4.014,5.08],amplitudes:[1,.27,.12,.08,.04],decay:[.94,.76,.53,.44,.28],attack:.028,mix:.16},
});

Object.assign(soundscapes,{
  mountainWind:{cutoff:740,highpass:86,q:.79,attack:2.5,motion:.54,color:'pink',rate:.61},
  leaves:{cutoff:3100,highpass:472,q:.75,attack:1.55,motion:.60,color:'white',rate:1.25},
  waterfall:{cutoff:2500,highpass:135,q:.42,attack:2.7,motion:.19,color:'pink',rate:.83},
  birdsong:{cutoff:1800,highpass:200,q:.46,attack:1.5,motion:.41,color:'pink',rate:1.1,detail:'birds'},
  night:{cutoff:320,highpass:105,q:.44,attack:2.8,motion:.16,color:'brown',rate:.56,detail:'night'},
  fire:{cutoff:2100,highpass:170,q:.5,attack:1.9,motion:.54,color:'pink',rate:.9,detail:'fire'},
  cosmos:{cutoff:685,highpass:75,q:1.4,attack:3.2,motion:.44,color:'brown',rate:.47},
  whiteAir:{cutoff:5900,highpass:180,q:.42,attack:3.4,motion:.12,color:'white',rate:1},
  pinkAir:{cutoff:3700,highpass:95,q:.43,attack:3.7,motion:.12,color:'pink',rate:.91},
  brownAir:{cutoff:520,highpass:62,q:.47,attack:3.9,motion:.13,color:'brown',rate:.74},
});
