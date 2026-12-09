# The Infinite Orchestra ∞ — development source

The common modules in `src/` are copied byte-for-byte into each application.
They expose ES modules and have no installation-time packages or server runtime.
The applications supply the data acquisition, sample assets, proof decoding, audio
transport and playback controls. The `original` program keeps the established
section composer. Four additional programs control density, pacing, tuning,
synthetic resonators and soundscapes.

## Interfaces

- `createState(seed, channel, program)` accepts a 32-bit listener seed, a channel
  ID and a program ID. `generatePhrase(state, rows, expressive)` returns a new
  serializable state and a timed phrase. A row is a verified reading identified by
  station ID and SHA-256, with five normalized features. The generator does not
  independently authenticate those inputs. The application proof path decodes and
  verifies the original miniSEED.
- `phrase.plan` contains beat groups, duration and tempo. A rendered phrase may be
  stretched while composer memory stays in original score time. Pitched events
  carry MIDI pitch and cents. Resonator events also carry a material. Soundscape
  events are unpitched and carry a scene, noise seed and grain period.
- `renderOrchestraNote(context, note, start, layer)` handles synthetic resonator
  and soundscape events. The layer supplies dry and wet AudioNodes and a Set of
  active sources. The caller schedules ordinary instruments and owns the audio
  context. The return value identifies recognized event types.
- Each exact proof algorithm has a stable version ID. Preserve both the composer
  and its dependencies when changing an algorithm. The internal algorithm ID has
  no effect on the published versions of the applications.

## Reproduce

Run `node examples/compose.mjs`, `node --test tests/orchestra.test.mjs`,
or `node tests/measure.mjs 1000000`. Node is needed for these development tools
only. Prepared fixtures derive from verified public miniSEED packaged by
SEISMORADIO v2.0.2. The generator is deterministic for the same state and
measurements. The included prepared rows can be used without the application
repository.

This code derives from SEISMORADIO v2.0.2 and is licensed under GNU AGPL v3.
See each application’s NOTICE and source manifests for upstream samples and
seismic records. The resonator and noise parameters are original approximations.

## Ensemble continuation

Use `src/ensemble.mjs` to replay the Ensemble stage. It inherits the state API of
`orchestra.mjs` and adds channel-specific forms, tuned collections and a
consonance-filtered answering voice. The existing `orchestra.mjs` remains
available for replaying older evidence. The two applications use the same
engine files.

```js
import {createState, generatePhrase} from './src/ensemble.mjs';
let state = createState(18051, 'ambient', 'meditation');
const {state: next, phrase} = generatePhrase(state, verifiedRows);
state = next;
```

The live applications are responsible for authenticating miniSEED and
producing the input row records. For a self-contained reproduction with
prepared archival rows, use `tests/archive-inputs.json`. To measure the new
engine run `node tests/diversity-next.mjs`. For the earlier composer use
`node tests/measure.mjs`. The two diversity metrics are documented alongside
the results. The browser and audio scripts use the complete application asset
banks and local HTTP; no production API is required.

## Atlas v3.0.0

Use `src/atlas.mjs` as the shared entry point. It adds thirty-one channel
identities beside the five legacy channels. Use `src/atlas-catalog.mjs` for
channel, tuning and instrument definitions. See the included
`Music-Catalogue.json` for the machine-readable catalogue.

For deterministic replay keep the full input measurements and their order,
channel, programme, seed, score version and generation settings. The legacy
five channels use their Ensemble generators and score versions. Atlas events
also carry pitch offsets in cents. The example uses prepared public archival
measurements and needs no server. For tests run `node --test tests/*.test.mjs`.

## Atlas Earth runtime

The relaxation profiles, scene synthesizer and fixed playback trims are
separate modules in `src/`. `createState(seed,channel,program)` and
`generatePhrase(state,verifiedRows)` are the public composition interface.
The old Atlas algorithm ID remains supported through `generatePreviousAtlas`.
Note events define the reproducible score. Synthesizer PCM can differ across
browsers and sample rates. See the bilingual catalogue for the complete
inventory and the QA archive for measurements.
