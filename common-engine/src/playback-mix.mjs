// SPDX-License-Identifier: AGPL-3.0-only

// Fixed trims preserve the shape of the mix and do not chase pauses or transients.
// The stereo-linked peak guard is downstream of these gains.
const channelDb = {
  ambient:13,symphony:6,space:10,traditional:3,bouzouki:15,
  ancient:14,greekFolk:6,oriental:5,celtic:13,chamber:12,jazz:10,
  blues:12,rock:12,world:16,chimes:10,meditation:11,earth:11,
  sleep:12,focus:11,laboratory:14,universal:14,
  bambooHarmony:11,tibetanResonance:11,crystalDreams:11,seismicHandpan:11,
  japaneseZen:11,earthMeditation:11,cosmicMeditation:11,earthNature:11,
  oceanMeditation:10,forestHarmony:10,rainMeditation:11,ancientSerenity:11,
  celestialHarp:11,cosmicBells:10,infiniteResonance:11,
};
const programmeDb = {original:0,wind:0,meditation:1.5,sleep:2.5,focus:1};

export function playbackGain(channel,programme) {
  return 10**(((channelDb[channel]??0)+(programmeDb[programme]??0))/20);
}
