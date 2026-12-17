# GAIA GENESIS v5.0.0 · Release QA
17 December 2026 · genesis-500-controls1 · [EL](https://pythagoras.dos.gr/) · [EN](https://pythagoras.dos.gr/en/)

Ο δημιουργός ενέκρινε και εγκατέστησε την έκδοση. Η αρχική αναφορά Controls καταγράφει το προηγούμενο στάδιο αξιολόγησης. Η δημόσια δοκιμή έγινε με καθαρό προφίλ Chromium σε Linux. Τα αρχεία RC2 και PreControls προέρχονται από προγενέστερες δοκιμές. Δεν αποτελούν μετρήσεις των νέων χειριστηρίων.

The creator approved and deployed this build. The attached GENESIS-Controls-QA.md preserves the earlier review status. Production checks used fresh Chromium on Linux. RC2 and PreControls materials illustrate earlier candidates. Use Controls-live.csv and Controls-levels.csv for final measurements.

| Έλεγχος / Check | Result | Παρατήρηση / Evidence |
|---|---|---|
| Δημόσια εφαρμογή / Public site | PASS | Both languages HTTP 200, build.json 5.0.0 genesis-500-controls1. Volume 100%, BOOST on, musical +4, voice 0. |
| Κατάλογος / Catalogue | PASS | Classic 5 plus 127 shared by Atlas and Harmonia, 14 voice choices, five Christmas titles. |
| Αναπαραγωγή / Playback | PASS sampled | Christmas AI Songs, geometry and Auto Pilot tree. RANDOM changed seed 395516268 → 1997779517 on the same channel. Iris F1 «Ο άνεμος φυσά» and CHiAKi “The wind is calling” previews. Acoustic and vocoder HTTP 200. |
| Παρουσία / Presence | PASS production | Repeated presence.php HTTP 200 through normal use. Observed 4 online, 3 listeners, 0 players and 5 online, 3 listeners, 1 player during a local game. Counts are temporary estimates. Earlier static-only HTTP 501 reproduced a server limitation. |
| Κατάταξη και widgets / Ranking and widgets | PASS sampled | Public leaderboard and widget pages HTTP 200. No ranked submission. |
| PWA | PASS sampled | Active worker, offline preparation 31.8 MiB with current build cache. Earlier local offline reload. |
| Αιτήματα / Requests | WARN | Four external EPOS France dataselect cancellations (ERR_ABORTED). Playback continued. No application JS exception, HTTP 4xx/5xx or model load failure observed in completed public sample. |
| Controls · διαδρομές / routes | PASS | 259/259 starts with signal. Five programs × 259 × 25 tempo positions = 32,375 score comparisons. These were not full-length renders. |
| Controls · στάθμη / levels | PASS sampled | Gain ratio 1.20000005, stress peak 0.87959 sample amplitude. 132 Original excerpts at +4, median −17.18 LUFS-I, range −23.13 to −13.28, max −1.02 dBTP. Differences remain audible in principle. |
| Controls · φωνές / voices | PASS sampled | 84/84 previews with signal at −4, 0, +4 in EL and EN. Greek CHiAKi 2.759 / 2.519 / 2.259 s. No restart in sampled duet transitions. |
| Όρια / Limits | NOT TESTED | Prior installed profile migration, all embeds and ranking writes, hardware coverage, perceptual grading, extended soak and private server configuration. No guarantee of uninterrupted playback on every device. |

Η μέτρηση στάθμης δεν πιστοποιεί φυσικότητα ή ίση ακουστότητα όλων των φράσεων. Η τοπική δοκιμή 501 αφορούσε στατικό server χωρίς PHP. Στην παραγωγή η κανονική λειτουργία της εφαρμογής έδωσε 200. Παραμένει ανεπιβεβαίωτη η μετάβαση από παλαιότερη εγκατεστημένη cache.

The complete approved packages retain their original bytes. 687/687 installation file hashes match the corresponding Source app/ files. The Git tree omits the large acoustic model and carries four updated front documents with originals preserved in QA/genesis/originals/. Use the named release archives for reproduction.
