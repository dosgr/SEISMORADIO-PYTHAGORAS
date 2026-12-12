# GAIA AI Songs ∞ · Μοντέλα και άδειες / Models and licences

12 December 2026 · Experimental · Lykourgos Kekempanos (Λυκ) · DOS.GR · Greece

Η εφαρμογή διανέμει τα παρακάτω τοπικά αρχεία με τις επιμέρους άδειές τους. Οι μετατροπές αφορούν τη GAIA. Δεν υποδηλώνεται έγκριση από τους αρχικούς δημιουργούς. Η δημιουργία φωνής απαιτεί σύγχρονο browser με WebAssembly SIMD και διαθέσιμη μνήμη. Τοπική σύνθεση χωρίς υπηρεσία τρίτου φορέα. Οι συντελεστές VocalSet δεν είναι οι φωνές των νευρωνικών μοντέλων.

The distributions include the following local assets under their respective terms. Changes were made for GAIA, without endorsement by the original authors. Voice generation requires WebAssembly SIMD and sufficient browser memory. No remote inference is used. The VocalSet performers are separate from neural voice profiles.

## Ελληνικά / Greek
- [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices/tree/main/el/el_GR/rapunzelina/medium), el_GR-rapunzelina-medium.onnx and its phoneme map. Repository licence MIT, dataset CC0 per the [model card](../src/gaia/neural/PIPER-MODEL-CARD.md). [Piper MIT notice](../src/gaia/neural/PIPER-MIT.txt). Credit to Michael Hansen and the Piper voice contributors.
- Το greek.onnx διατηρεί τις προβλέψεις διάρκειας και εισάγει επιπλέον έλεγχο ανά συλλαβή. Το λεξικό των ημιστιχίων δημιουργήθηκε με τοπική φωνητική μεταγραφή eSpeak NG. Το πρόγραμμα μεταγραφής δεν περιλαμβάνεται.
- Modified graph greek.onnx adds duration conditioning by syllable and returns timing data. The lexicon contains eSpeak NG transcriptions of original half-lines. The transcriber is not bundled. legato.mjs performs local pitch-synchronous resynthesis.

## Αγγλικά / English
- [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad, [ONNX conversion](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), Apache 2.0. [Licence](../src/gaia/neural/Apache-2.0.txt). Quantized model, token vocabulary and styles af_heart, am_michael, bf_emma, bm_george.
- Το προσαρμοσμένο score.onnx δέχεται διάρκεια φωνημάτων και καμπύλη συχνότητας από τη νέα παρτιτούρα. Τα προφίλ αποτελούν διαφορετικά διανύσματα ύφους.
- Modified score.onnx takes external phoneme durations and F0 contours instead of the speech predictions. Four distinct style vectors are used. These are experimental profiles, with no assertion of four identified human singers.

## Εκτέλεση / Runtime
- Microsoft ONNX Runtime Web 1.22.0, single-threaded WASM execution. [MIT](../src/gaia/neural/ORT-LICENSE.txt) · [Third-party notices](../src/gaia/neural/ThirdPartyNotices.txt).
- Το Source περιλαμβάνει σενάρια μετατροπής στο tools/gaia. Τα μοντέλα έχουν ήδη δημιουργηθεί και δεν εκτελούνται στον server.
- Source includes conversion scripts in tools/gaia. The site already includes the processed weights. The server serves static files only for voice generation.
