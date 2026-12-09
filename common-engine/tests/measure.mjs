import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {channels, createState, generatePhrase} from '../src/orchestra.mjs';
import {programs} from '../src/orchestra-catalog.mjs';
import {readFile} from 'node:fs/promises';
const snapshots = JSON.parse(await readFile(new URL('./archive-inputs.json', import.meta.url)));

const target = Number(process.argv[2] ?? 1000000);
if (!Number.isSafeInteger(target) || target < 2500 || target % 2500) throw new RangeError('Use a positive multiple of 2500');
const started = performance.now();
const stats = {};
let total = 0;
for (const program of Object.keys(programs)) {
  const signatures = new Set();
  const result = {phrases: 0, unique: 0, maxRun: 0, simulatedSeconds: 0, peakMemoryEntries: 0,
    adjacentRepeats: 0, resultsByChannel: {}};
  for (const channel of channels) {
    const initial = total;
    const channelKeys = new Set();
    for (let listener = 0; listener < 100; listener++) {
      const sessionPhrases = Math.floor(target / (100 * channels.length * Object.keys(programs).length));
      let state = createState(1000 + listener, channel, program);
      let previous;
      for (let i = 0; i < sessionPhrases; i++) {
        const {state: after, phrase} = generatePhrase(state, snapshots[(i >>> 4) % snapshots.length]);
        state = after;
        const notes = phrase.notes.filter(note => Number.isFinite(note.pitch));
        const first = notes.find(note => note.instrument === phrase.lead).pitch;
        // Intervals and onset groups for lead, accompanying voices and strikes.
        // Excludes gain, timbre/material names, global transposition and tempo.
        const payload = notes.map(note => [
          note.instrument === phrase.lead ? 0 : note.instrument === 'resonator' ? 2 : 1,
          note.pitch - first, Math.round(note.time / phrase.duration * 48),
        ].join(':')).join('|');
        const key = createHash('sha256').update(payload).digest('hex').slice(0, 24);
        signatures.add(key);
        channelKeys.add(key);
        if (previous === key) result.adjacentRepeats++;
        previous = key;
        result.peakMemoryEntries = Math.max(result.peakMemoryEntries, state.memory.length);
        result.simulatedSeconds += phrase.duration;
        total++;
      }
      result.maxRun = Math.max(result.maxRun, sessionPhrases);
    }
    result.resultsByChannel[channel] = {phrases: total - initial, uniqueSignatures: channelKeys.size};
    result.phrases += total - initial;
  }
  result.unique = signatures.size;
  stats[program] = result;
}
console.log(JSON.stringify({total, elapsedSeconds:(performance.now() - started)/1000,
  maxRssKiB:process.resourceUsage().maxRSS, node:process.version,
  snapshots:snapshots.map(rows=>rows.map(({id,sha256})=>({id,sha256}))), stats}, null, 2));
