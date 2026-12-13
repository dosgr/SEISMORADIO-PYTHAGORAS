# GAIA HARMONIA 4.0.0 · Πηγές και άδειες / Sources and licences

Λυκούργος Κεκεμπάνος (Λυκ) · Lykourgos Kekempanos (Λυκ) · dOs.Gr

## GAIA POESIS ∞

Το πρωτότυπο δίγλωσσο υλικό βρίσκεται στο images.mjs. Η προφορά προϋπολογίζεται για την αυτόματη παραγωγή. Τα χωριστά συμπιεσμένα λεξικά εξυπηρετούν το προσωπικό ρεφρέν. Οι αριθμοί περιγράφουν διαφορετικές επιφανειακές μορφές. Υπάρχουν κλιτοί τύποι, κύρια ονόματα και σπάνιες λέξεις. Δεν τεκμηριώνεται ανεξάρτητη καταμέτρηση λημμάτων, συνωνύμων ή όλων των κλίσεων. Δεν υπάρχει έτοιμη συλλογή στίχων άλλων τραγουδιών.

The authored bilingual scenes and grammatical slots in images.mjs use a compact precomputed pronunciation table. Separate compressed reference lists support personal choruses. Counts are unique spellings including inflections and some names. No general lemmatizer, full inflection paradigm, synonym count or exhaustive originality check is claimed.

| Resource | Derivation and terms |
|---|---|
| images.mjs, poesis.mjs, PHONI and associated code | Original material for this project, AGPL-3.0-only. Documentation CC BY-SA 4.0. See the project notices for pre-existing assets. |
| el.lex.gz | 125,000 Greek spelling to phone pairs. Modified subset of [LibreOffice el_GR](https://github.com/LibreOffice/dictionaries/tree/master/el_GR), v0.9, Steve Stavropoulos and contributors. Converted from ISO-8859-7, lowercase Greek entries, lengths 2–14, ordered by length then spelling, first 125,000 passing transcription checks. This favors short forms. Modification dated 13 December 2026 for GAIA. [Original notice](../src/harmonia/EL-NOTICE.txt) and [MPL 1.1](../src/harmonia/MPL-1.1.txt). The compressed file itself is editable UTF-8 source after gzip decompression. |
| en.lex.gz, English entries in phones.mjs | 117,485 compressed entries plus curated core transcriptions. [CMUdict](https://github.com/cmusphinx/cmudict) by Carnegie Mellon University. Alphabetic entries, one pronunciation per spelling, ARPABET converted to model symbols with selected overrides. [BSD notice and conditions](../src/harmonia/CMU.txt). |
| Greek entries in phones.mjs and el.lex.gz | [eSpeak NG](https://github.com/espeak-ng/espeak-ng) via espeakng-loader 0.2.4 at build time, selected Greek glide corrections. GPL tool excluded from runtime. The optional generator in Source is tools/poesis-lex.py. Supply cmudict.dict and el_GR.dic as arguments from the project directory. Regeneration against upstream revisions may vary. |
| Random streams | xoshiro128** algorithm by David Blackman and Sebastiano Vigna, [reference](https://prng.di.unimi.it/xoshiro128starstar.c). Separate seed expansion in poesis.mjs. Non-cryptographic. |

## GAIA PHONI ∞

Οι ελληνικές και αγγλικές φωνές είναι οι ήδη διανεμόμενες. Το αρχείο greek.onnx παραμένει αυτούσιο. Ο worker ελέγχει τις τρεις διαστάσεις του προσαρμογέα διάρκειας και τις κάνει μεταβλητές μόνο στο αντίγραφο μνήμης. Με άλλο αρχείο μοντέλου απαιτείται νέος έλεγχος. Δεν εισήχθη φωνή γνωστού τραγουδιστή.

The inherited Greek Piper Rapunzelina model receives variable syllable timing through three guarded in-memory dimension changes. The model file and learned weights are preserved. PHONI uses pitch-synchronous resynthesis, transitions, delayed vibrato, a phrase envelope and score rests. Kokoro uses af_heart, am_michael, bf_emma and bm_george with external durations and F0. These are voice profiles. There is no independent Greek male or duet voice, age selector or identity conversion.

- [Piper, Kokoro, ONNX Runtime Web, model cards and licences](GAIA-MODELS.md)
- [Recorded vowels and VocalSet](GAIA-VOICES.md)
- [Field recordings](GAIA-FIELD.md)
- [Instruments](INSTRUMENT-LICENSES.el.md)
- [LAME and JavaScript MP3 encoder](../vendor/lame/NOTICE.txt)
- The existing WAV, FLAC, Ogg FLAC, MIDI, JSON and MusicXML code remains in src/harmonia. The distribution keeps all existing notices and dependencies.

## Τεχνολογική αξιολόγηση / Feasibility review

Η έρευνα των εναλλακτικών βασίστηκε στην τεκμηρίωσή τους. Οι δοκιμές ήχου έγιναν στον πραγματικό συνδυασμό Piper, Kokoro και ONNX Runtime Web με WebAssembly. Δεν εκτελέστηκαν συγκριτικά benchmarks των παρακάτω εναλλακτικών.

| Candidate | Decision |
|---|---|
| [WebLLM](https://webllm.mlc.ai/) and WebGPU | Local inference is possible on compatible hardware. An additional GPU runtime and its model would require device qualification, memory checks and offline distribution. |
| [Transformers.js](https://huggingface.co/docs/transformers.js/en/index) and [ONNX Runtime Web](https://onnxruntime.ai/docs/get-started/with-javascript/web.html) | WASM and GPU execution paths merit testing for text. The existing WASM voice runtime is used. A text runtime alone supplies no Greek poetic grammar or metrical control. |
| [Qwen2.5 0.5B Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct) | A nominal 500 million weights at four bits require about 250 MB before quantization scales, cache and runtime. This is arithmetic, not measured download size. No sufficiently validated bilingual generation or hybrid verifier was established. Algorithmic writing ships alone. |
| [DiffSinger](https://github.com/openvpi/DiffSinger) and [OpenUtau](https://github.com/stakira/OpenUtau) | Dedicated singing approaches merit separate evaluation with an appropriate acoustic model, vocoder, matching phonemizer and licensed voicebank. No tested, redistributable Greek browser bundle was established for this build. |
| Singing voice conversion | Requires suitable source vocals and rights for a target identity. It would not by itself correct lyric timing. No cloning, remote services or new singer weights. |

Original concept, design and development by Lykourgos Kekempanos (Λυκ).

dOs.Gr — Research, Innovation & Open Source

Created in Greece. Open to the world.
