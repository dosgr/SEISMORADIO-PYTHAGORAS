**SEISMORADIO PYTHAGORAS ∞** · The Infinite Orchestra — The Next Generation
**Infinite Music. One Planet. ∞** · `genesis-502-widget1`

[Ελληνικά](https://pythagoras.dos.gr/) · [English](https://pythagoras.dos.gr/en/) · [Install / Εγκατάσταση](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/blob/v5.0.2/docs/GENESIS-v5.0.2.md) · [GAIA SDK ∞](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/blob/v5.0.2/docs/WIDGETS-v5.0.2.md)

## Ελληνικά

Η έκδοση διορθώνει την εκκίνηση των widgets. Το Mini Radio, το Human Voices και το AI Songs μπορούν να εμφανίσουν τίτλο πριν δημιουργηθεί η μηχανή ήχου. Η ένδειξη τραγουδιού ελέγχει αν υπάρχει το `audio` πριν διαβάσει το `audio.aiEnabled`. Το Seismic ξεκινά αυτόματα χωρίς ήχο. Διαδοχικά πατήματα PLAY κατά την ασύγχρονη εισαγωγή της μονάδας δεν δημιουργούν δεύτερο player. Παραμένουν τα υπάρχοντα iframe και Web Components σε HTTPS, με προαιρετικές AI φωνές και ασφαλή προεπιλογή OFF.

Διατηρούνται τα 132 κανάλια, οι τρεις μηχανές, οι 14 επιλογές φωνής και οι βελτιστοποιήσεις της v5.0.1. Από τα 690 αρχεία εγκατάστασης, 675 παραμένουν ίδια byte προς byte, 15 άλλαξαν και κανένα δεν αφαιρέθηκε. Οι μουσικοί αλγόριθμοι, οι μηχανές, τα μοντέλα και τα σεισμικά δεδομένα παραμένουν ίδια.

**Έλεγχοι ανάπτυξης** — 12/12 widgets, 72 συνδυασμοί σε Chromium, Firefox και WebKit, 1.043 έλεγχοι παραγωγής κώδικα ενσωμάτωσης, 259 διαδρομές μηχανών και καναλιών, 14 φωνές με 56 προεπισκοπήσεις, 32 δοκιμές Node και 2.590 συγκρίσεις παρτιτούρας. Η τοπική αναβάθμιση της cache ελέγχθηκε από v5.0.0 και v5.0.1.

Για εγκατάσταση κατέβασε το επίσημο cPanel TAR.GZ. Για τον πλήρη κώδικα με το ενσωματωμένο μεγάλο μοντέλο κατέβασε το Source TAR.GZ. Έλεγξε το SHA256SUMS. Τα αυτόματα αρχεία του GitHub παραλείπουν το acoustic.onnx. Τα παραδοτέα ανάπτυξης διατηρούν τις αρχικές σημειώσεις παράδοσης.

## English

This release restores widget startup. Mini Radio, Human Voices and AI Songs can show their titles before an audio engine exists. Song status checks for the audio instance before reading `audio.aiEnabled`. Seismic starts its data feed automatically without an audio engine. Repeated PLAY taps during asynchronous module loading no longer create duplicate players. Existing HTTPS iframe and Web Component markup remains compatible. AI voices default to OFF.

All 132 channels, three music engines, 14 voice choices and v5.0.1 optimizations remain available. Of 690 installation files, 675 are byte-identical, 15 changed and none were removed. Music engines, musical algorithms, AI models and seismic data are unchanged.

**Development QA** — 12/12 widgets across 72 browser and language cases in Chromium, Firefox and WebKit. The suite covered 1,043 embed serialization checks, 259 engine and channel routes, 56 previews for 14 voices, 32 Node tests and 2,590 score comparisons. Local cache migration passed from both v5.0.0 and v5.0.1.

Use the official cPanel TAR.GZ for deployment and the Source TAR.GZ for complete source with the embedded large model. Verify SHA256SUMS. GitHub’s automatic archives omit acoustic.onnx. The original development reports retain their handoff labels.

## Μετρήσεις ανάπτυξης / Development measurements

| Μέτρηση / Metric | v5.0.1 | v5.0.2 |
|---|---:|---:|
| Αρχικοποίηση / Startup | 303.7 ms | 299.9 ms |
| PLAY → πρώτο σήμα / First signal | 829.75 ms | 837.45 ms |
| RAM (RSS) | 870 MiB | 874 MiB |
| CPU | 296.17% | 300.32% |

Διάμεσοι έξι εναλλασσόμενων εκτελέσεων ανά έκδοση στα 1280 px. Το δείγμα δεν τεκμηριώνει γενική επιτάχυνση.
Medians from six alternating runs per version at 1280 px. The sample does not establish a general speed improvement.

## Νέος έλεγχος παραγωγής / Public site verification

Chromium 159, Linux, HTTPS. 12/12 τύποι σε EL και EN. Μετρήθηκε σήμα Web Audio πριν και μετά την παύση στις 20 μουσικές περιπτώσεις. Το Seismic εμφάνισε επτά σταθμούς ανά γλώσσα. Τα παραδείγματα έδωσαν τρία ταυτόχρονα σήματα σε δύο κύκλους. Οι αρχικές παράλληλες λήψεις συνάντησαν HTTP 429. Οι επηρεασμένες δοκιμές πέρασαν διαδοχικά χωρίς αλλαγή κώδικα. Δεν επανεμφανίστηκαν οι εξαιρέσεις αρχικοποίησης. Η εξωτερική ενσωμάτωση απαιτεί HTTPS.

Chromium 159 on Linux passed all 24 HTTPS cases after sequential retests of rate-limited requests. Each of the 20 musical cases produced Web Audio output and resumed after pause. Seismic showed seven stations per language. The SDK examples produced three simultaneous signals twice. The original initialization exceptions did not recur. Initial parallel requests returned HTTP 429, so burst capacity remains unverified. Offline playback passed after preparing a fresh cache. Physical Android/iOS devices and continuous access to every external seismic source remain unverified.

[QA](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/tree/v5.0.2/QA/genesis/v5.0.2) · [SHA256SUMS](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/download/v5.0.2/SHA256SUMS)

Λυκούργος Κεκεμπάνος (Λυκ) · Lykourgos Kekempanos (Λυκ)
Developed in Greece — Powered by dOs.Gr · (ↄ) Copyleft 2026–2027
Software AGPL v3 · Documentation CC BY-SA 4.0 · Ισχύουν οι επιμέρους άδειες τρίτων / Third-party terms remain in effect.
