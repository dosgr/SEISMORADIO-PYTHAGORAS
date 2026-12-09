// SPDX-License-Identifier: AGPL-3.0-only
import * as section from './section-score.mjs';
import { programs, tunings } from './orchestra-catalog.mjs';

export const version = 'infinite-orchestra-3.0.0';
export { channels } from './section-score.mjs';
export {stream};
const percussion = new Set(['drums', 'daouli', 'timpani']);
const materialTunings = ['equal', 'pythagorean', 'fiveLimit'];
const mod12 = value => (value % 12 + 12) % 12;

function hash(key) {
  let value = 2166136261;
  for (let i = 0; i < key.length; i++) value = Math.imul(value ^ key.charCodeAt(i), 16777619);
  return value >>> 0;
}

function stream(key) {
  let value = hash(key);
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let mix = Math.imul(value ^ (value >>> 15), value | 1);
    mix ^= mix + Math.imul(mix ^ (mix >>> 7), mix | 61);
    return ((mix ^ (mix >>> 14)) >>> 0) / 4294967296;
  };
}

function select(items, random) {
  return items[Math.floor(random() * items.length)];
}

export function createState(seed, channel, program = 'original') {
  if (!Object.hasOwn(programs, program)) throw new RangeError('Unknown program');
  return {...section.createState(seed, channel), listenerSeed: seed >>> 0, program};
}

function stretch(note, amount, dynamics, tonic, tuning) {
  const offset = percussion.has(note.instrument) ? 0 : tuning[mod12(note.pitch - tonic)];
  return {...note, time: note.time * amount, duration: note.duration * amount,
    cents: note.cents + offset, velocity: Math.max(12, Math.round(note.velocity * dynamics))};
}

// The original composer's clock remains in score time. Rendered seconds do
// not feed back into its repeat window or the selection of historical forms.
export function generatePhrase(before, rows, expressive = true) {
  return performPhrase(before, rows, expressive, section.generatePhrase);
}

// Shared performance layer; the legacy entry point above retains its original
// composition and tuning decisions for previously exported evidence.
export function performPhrase(before, rows, expressive, compose, selectTuning) {
  const {state, phrase} = compose(before, rows, expressive);
  if (!before.program || before.program === 'original') return {state, phrase};
  const profile = programs[before.program];
  if (!profile) throw new RangeError('Unknown program');
  const sectionKey = [before.listenerSeed, before.channel, before.program, phrase.section].join(':');
  const frameKey = [sectionKey, phrase.index, ...phrase.sources].join(':');
  const colors = stream(sectionKey + ':timbre');
  const gusts = stream(frameKey + ':gust');
  const environment = stream(frameKey + ':scene');
  // Keep the tonal reference stable across a whole musical section.
  const tuningId = selectTuning ? selectTuning(phrase, sectionKey) : ['hijaz', 'usak', 'rast', 'sabah', 'kurdi', 'nikriz'].includes(phrase.mode) ||
    !expressive ? 'equal' : select(materialTunings, stream(sectionKey + ':tuning'));
  const material = select(profile.materials, colors);
  const scene = select(profile.scenes, colors);
  const tuning = tunings[tuningId];
  const duration = phrase.duration * profile.duration;
  const sunken = before.program === 'sleep';
  let leadIndex = 0;
  const cadence = state.bar === state.form.bars ? phrase.notes.findLast(note => note.instrument === phrase.lead) : null;
  const notes = phrase.notes.filter(note => {
    if (percussion.has(note.instrument)) return before.program === 'wind';
    if (note.instrument !== phrase.lead) return true;
    return leadIndex++ % profile.spacing === 0 || note === cadence;
  }).map(note => stretch(note, profile.duration, profile.dynamics, phrase.tonic, tuning));

  const lead = notes.filter(note => note.instrument === phrase.lead);
  const activity = .42 * phrase.mapping.transients + .36 * phrase.mapping.energy + .22 * phrase.mapping.pulse;
  const firstBar = phrase.plan[0].duration * profile.duration;
  const hits = sunken ? 1 : Math.min(7, 2 + Math.floor(activity * 5 + gusts()));
  const station = rows[Math.floor(environment() * rows.length)];
  for (let i = 0; i < hits; i++) {
    const start = ((i + .16 + gusts() * .56) / hits) * (duration - .25);
    const anchor = lead[Math.floor(gusts() * lead.length)];
    const damp = 1.2 + gusts() * (sunken ? 3.6 : 2.2);
    notes.push({
      instrument: 'resonator', material, time: start, duration: Math.min(damp, duration - start + .4),
      pitch: Math.min(90, anchor.pitch + (gusts() > .52 ? 12 : 0)), cents: anchor.cents,
      velocity: Math.round(19 + (sunken ? 12 : 23) * activity + gusts() * 6),
      pan: (gusts() - .5) * .75, station: anchor.station, source: anchor.source,
    });
  }
  notes.push({
    instrument: 'soundscape', scene, time: 0, duration, seed: hash(frameKey + ':noise'),
    velocity: Math.round(13 + 13 * activity), pan: (environment() - .5) * .45,
    grain: Math.max(.8, firstBar * (.55 + environment())), station: station.id, source: station.sha256,
  });
  notes.sort((a, b) => a.time - b.time);
  return {state, phrase: {
    ...phrase, duration, notes, tuning: tuningId, program: before.program,
    plan: phrase.plan.map(bar => ({...bar, duration: bar.duration * profile.duration, bpm: bar.bpm / profile.duration})),
  }};
}
