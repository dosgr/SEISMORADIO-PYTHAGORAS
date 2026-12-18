## SEISMORADIO PYTHAGORAS ∞ · The Infinite Orchestra — The Next Generation

**Infinite Music. One Planet. ∞** · `genesis-501-turbo1`

[Ελληνικά](https://pythagoras.dos.gr/) · [English](https://pythagoras.dos.gr/en/) · [Εγκατάσταση / Installation](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/blob/v5.0.1/docs/GENESIS-v5.0.1.md)

### Ελληνικά

- **GAIA TURBO ∞**. Το PLAY ξεκινά τη μουσική χωρίς να περιμένει φωνητική σύνθεση. Ο διακόπτης AI Voices ξεκινά στο OFF σε καθαρό προφίλ. Τα οργανικά δείγματα και οι ηχογραφήσεις φύσης παραμένουν διαθέσιμα.
- **GAIA NAVIGATION ∞**. Αναζήτηση και αλφαβητική ταξινόμηση ανά γλώσσα σε πτυσσόμενες κατηγορίες. Διατηρούνται τα 132 κανάλια, οι Classic, Atlas και GAIA HARMONIA, τα πέντε προγράμματα και τα πέντε κανάλια GAIA CHRISTMAS.
- **GAIA PHONI ∞**. Με ON η επιλεγμένη φωνή προετοιμάζεται ασύγχρονα ενώ η μουσική συνεχίζει. Οι 14 επιλογές περιλαμβάνουν συνδυασμούς φωνών. Η επαναχρησιμοποίηση φράσεων και ενός αδρανούς worker περιορίζει την επανάληψη εργασίας. Η πρώτη σύνθεση μπορεί ακόμη να αργεί.
- **Mobile Player**. Κυκλικό PLAY/PAUSE με ένδειξη προετοιμασίας, 68 px σε υπολογιστή, 76 px στην αφή και 72 px σε πολύ στενή οθόνη. Παραμένουν τα BOOST +20%, Tempo +4 και ανεξάρτητο AI Voice Tempo.
- **PWA**. Προετοίμασε ξανά την offline αποθήκευση. Κλείσε όλες τις παλιές καρτέλες και άνοιξε ξανά την εφαρμογή. Στην τοπική δοκιμή μετάβασης η άμεση επανεκκίνηση είχε μία λήξη χρόνου ενώ η επανάληψη με αναμονή τεσσάρων δευτερολέπτων πέτυχε.

### English

- **GAIA TURBO ∞** starts music independently of singing. AI Voices defaults to OFF in a fresh profile. Instrument samples and field recordings remain available without neural voice downloads.
- **GAIA NAVIGATION ∞** adds language-aware alphabetical groups, expandable menus and station search. All 132 channels, Classic, Atlas and GAIA HARMONIA, five programs and five Christmas stations remain available.
- **GAIA PHONI ∞** prepares the selected voice asynchronously during playback. Its 14 choices include ensemble profiles. Phrase reuse and a single idle worker reduce repeat work. Initial synthesis can still take time.
- **Mobile Player** keeps the circular control and shows loading feedback. PLAY/PAUSE measures 68 px on desktop, 76 px for touch and 72 px on narrow screens. BOOST +20%, Tempo +4 and independent AI Voice Tempo remain available.
- **PWA**. Prepare offline storage again. Close all old tabs before reopening. One immediate local upgrade timed out. A repeat with a four-second wait succeeded.

### Μετρήσεις / Measurements

Harmonia · Christmas AI Songs · τοπικό Chromium / local Chromium · διάμεσος τριών εκκινήσεων / median of three starts per configuration

| v5.0.0 → v5.0.1 | Desktop | 768 px simulation |
|---|---:|---:|
| PLAY → audio (ms) | 4396 → 783 | 3784 → 556 |
| app.js ready (ms) | 449 → 346 | 304 → 263 |
| DOMContentLoaded (ms) | 247 → 266 | 230 → 208 |
| RSS (MiB) | 1130 → 861 | 1099 → 862 |
| Startup frame rate (Hz) | 49.71 → 39.68 | 53.38 → 42.13 |

Οι νέες προεπιλογές αλλάζουν το φορτίο. Μόνο 4/28 πρώτες προεπισκοπήσεις φωνής ήταν ταχύτερες. Τα διαστήματα μέτρησης καρέ είχαν διαφορετική διάρκεια. Οι μετρήσεις αφορούν την ανάπτυξη, όχι εγγυημένες επιδόσεις παραγωγής.

Defaults changed the workload. Only 4/28 first voice previews were faster. Frame sampling windows differed in length. These development measurements do not guarantee production performance.

### Πλήρη αρχεία / Complete downloads

[GAIA-GENESIS-v5.0.1-cPanel.tar.gz](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/download/v5.0.1/GAIA-GENESIS-v5.0.1-cPanel.tar.gz) · [GAIA-GENESIS-v5.0.1-Source.tar.gz](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/download/v5.0.1/GAIA-GENESIS-v5.0.1-Source.tar.gz) · [SHA256SUMS](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/download/v5.0.1/SHA256SUMS)

Για πλήρη μοντέλα χρησιμοποίησε τα δύο επίσημα TAR.GZ. Τα αυτόματα αρχεία GitHub παραλείπουν το μεγάλο acoustic.onnx. Τα πολυμέσα, το QA και οι μετρήσεις προέρχονται από τις δοκιμές ανάπτυξης και έγκρισης. Οι προεπισκοπήσεις A/B περιέχουν και τη v5.0.0.

Use the official TAR.GZ assets for complete models. GitHub auto-generated archives omit the large acoustic.onnx. Media, QA and benchmarks document development and approval runs, including v5.0.0 in the A/B previews. Original pre-release labels are retained for provenance.

Vocal: CHiAKi (DiffSinger) 1.8 · Suzukaze Chiaki / Chiaki.C. · Iris adapted from VocalSet (Wilkins, Seetharaman, Wahl & Pardo, CC BY 4.0). Third-party terms apply.

Λυκούργος Κεκεμπάνος (Λυκ) · Lykourgos Kekempanos (Λυκ)  
Developed in Greece — Powered by dOs.Gr · (ↄ) Copyleft 2026–2027  
Software AGPL v3 · Documentation CC BY-SA 4.0
