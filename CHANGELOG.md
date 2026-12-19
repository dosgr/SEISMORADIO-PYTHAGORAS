## GAIA GENESIS v5.0.2 — Widget Hotfix & Stability Update

19 Δεκεμβρίου 2026 · genesis-502-widget1

## Ελληνικά

- Η αρχική εμφάνιση των widgets δέχεται την απουσία μηχανής ήχου. Το Seismic ξεκινά τον worker με τους σταθμούς χωρίς PLAY.
- Διαδοχικά πατήματα κατά τη φόρτωση της μονάδας ήχου δεν δημιουργούν δεύτερο player. Το Radio διαβάζει την επιλογή AI κατά την εκκίνηση με ασφαλή προεπιλογή OFF.
- Ενημερώθηκαν αναγνωριστικά έκδοσης, αναφορές πόρων, offline έλεγχοι ακεραιότητας και σημειώσεις εγκατάστασης. Διατηρήθηκαν τα κλειδιά προτιμήσεων και η υπάρχουσα cache φωνών.
- Χωρίς αλλαγές σε μουσική, κανάλια, μοντέλα, σεισμικά δεδομένα, οπτική σχεδίαση, παραμέτρους ενσωμάτωσης, PHP ή .htaccess.

## English

- Song status now supports widgets without an audio instance. Seismic starts its data worker immediately.
- Repeated taps during lazy module loading no longer create duplicate players. Radio reads saved AI opt-in on playback and defaults to OFF.
- Updated build, resource versions, offline hashes and installation notes. Preference keys and compatible voice caches remain in place.
- The music engines, 132 channels, models, seismic recordings, visual design, embed parameters, PHP and .htaccess remain unchanged.

Software AGPL v3 · Documentation CC BY-SA 4.0 · Separate third-party terms remain in effect.

## 5.0.1 · 2026-12-18 · GAIA GENESIS ∞ · genesis-501-turbo1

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

[Μετρήσεις / Measurements](docs/RELEASE-v5.0.1.md)

## 5.0.0 · 2026-12-17 · GAIA GENESIS ∞ · genesis-500-controls1

### Ελληνικά

- Τα πέντε χριστουγεννιάτικα κανάλια αυξάνουν τον κατάλογο από 127 σε 132. Το γεωμετρικό δέντρο συνοδεύει τις νέες ενορχηστρώσεις. Ενημερώθηκαν αναγνωριστικά για MY GAIA και στατιστικά.
- Οι τρεις μηχανές διατηρούν 259 διαθέσιμες διαδρομές συνολικά. Νέα παρτιτούρα με RANDOM στο ίδιο κανάλι, παραλλαγές από σεισμικά χαρακτηριστικά και τοπική τυχαιότητα, ομαλή μετάβαση στο επόμενο διαθέσιμο μουσικό τμήμα.
- 14 επιλογές για τραγούδι, μεταξύ τους Iris, υβριδικές φωνές, ντουέτο, χορωδία και CHiAKi. Βελτιώσεις στην επεξεργασία μεμονωμένων ελληνικών γραμμάτων και στην άρθρωση.
- Νέα προφίλ με BOOST +20% ενεργό και Tempo +4. Τοπικές προτιμήσεις, εξομάλυνση 22 ms και ανεξάρτητη Ταχύτητα φωνής AI από −4 έως +4 ανά 0,5. Οι ήδη προγραμματισμένοι ήχοι ολοκληρώνονται.
- Διορθώθηκε η διάταξη του τίτλου σε πλάτος tablet και ανανεώθηκε η ταυτότητα offline cache. Τα Controls αλλάζουν 14 αρχεία και προσθέτουν ένα στην προηγούμενη υποψήφια έκδοση. Η αύξηση στο συμπιεσμένο πακέτο είναι 2.207 bytes.

### English

- Five Christmas stations bring the catalogue from 127 to 132. Live geometry adds the tree for the seasonal arrangements. Statistics and MY GAIA recognize the new IDs.
- The three engines expose 259 playback routes. RANDOM creates a new score on the same station. Seismic features and device entropy add variation. Arrangement changes respect queued music.
- Fourteen singing choices include Iris, hybrids, duet, choir and CHiAKi. Revised handling of isolated Greek letters and articulation.
- Fresh profiles enable BOOST +20% and Tempo +4. Controls feature local preferences, 22 ms gain smoothing and independent AI Voice Tempo from −4 to +4 in half steps. Queued audio finishes before phrase changes.
- Adjusted the title at tablet widths and updated the offline cache identity. Compared with the preceding candidate, Controls changes 14 files and adds one, increasing the compressed installation by 2,207 bytes.

## 4.0.0 · 2026-12-13 · Official stable release · GAIA HARMONIA

GAIA HARMONIA v4.0.0 · Continuous five-minute default after Play, local duration preference, six EL/EN help panels, unified credits, version metadata and refreshed offline cache. Composition, lyric and voice code unchanged from the private v4 build.

POESIS and PHONI integrated into Harmonia. Added lyric timing, local fingerprints, personalized chorus and seven seed streams. Legacy recipes remain available.

[Zenodo v4.0.0-archive.1 · 10.5281/zenodo.25167863](https://doi.org/10.5281/zenodo.25167863) · [DataCite](https://api.datacite.org/dois/10.5281/zenodo.25167863) · [OpenAIRE](https://api.openaire.eu/graph/v3/research-products?pid=10.5281%2Fzenodo.25167863)

The archival variant preserves the music engines, models, dedications and QR codes. It uses four neutral CC0 icons and a revised offline manifest. Η αρχειακή παραλλαγή διατηρεί τις μηχανές, τα μοντέλα, τις αφιερώσεις και τα QR. Οι διαφορές τεκμηριώνονται στην αναφορά [ARCHIVAL-VARIANT.md](https://zenodo.org/records/25167863/files/ARCHIVAL-VARIANT.md).

[Release notes · Σημειώσεις έκδοσης](RELEASE-NOTES.md) · [Integration](docs/INTEGRATION.md)

## 4.0.0-preview · 2026-12-12 · Private review

Opt-in Harmonia engine, long forms, local score library, exports, optional voice cache and widget selection. See docs/HARMONIA-en.md and docs/HARMONIA-el.md. Prior release entries follow.

## 3.0.0 · GAIA POLYPHONY · 2026-12-12

- Bilingual player registration, query links and Media Session titles for 59 independent GAIA arrangements plus 27 experimental song arrangements. Same 36 Atlas choices and five Classic choices.
- Frame-driven vowel sampling from 8 VocalSet performers and 24 excerpts. Procedural calls, environments and alternating mixed sections. Category gains.
- Browser favorites, recent selections, local listening summary, direct links, search and shuffle. Optional anonymous PHP presence with short-lived counters.
- Initial unfiltered ranking overview and collapsible filters. PHP ranking and scoring code unchanged.
- GAIA style layer, screen layouts, improved text-link affordance and shared offline build marker.
- Sticker, eleven active embed views, builder and Web Component. Explicit embedding paths, frame policy, lazy loading, bilingual installation and test records.
- On-device neural lyrics in Greek and English. Greek solo and English ensembles remain experimental. Physical-device testing and listening review are pending. See GAIA-EN.md and GAIA-EL.md in docs.
- Original records follow.

## 2.0.0 — 2026-12-09

### atlas-earth-offline-20261209

- Restored the tagged Classic composer as a selectable engine.
- Added verified preparation for offline use and bundled genuine historical waveforms.
- Renamed the relaxation category and added a short cue for the existing Play button.

### Atlas Earth · επίσημη έκδοση / stable release

- Added 15 relaxation channels in both applications, for 36 total and 20 in the dedicated relaxation group.
- Added ten modal instruments and ten procedural texture models. Infinite Meditation changes palettes by section.
- Balanced playback with fixed per-channel gain, preserved earlier Atlas evidence and added a night display with a sleep timer.
- Added social link icons, a native image-sharing action with download fallback and optional static SEO configuration.
- Preserved the existing ranked format. The personal game uses the expanded engine and the existing public ranking keeps its original cohorts.


- Shared Atlas composer with 16 additional channels and Universal Orchestra genre transitions.
- Repeatable score proof algorithm, with verification of previous Orchestra, Ensemble and earlier evidence.
- Earthquake catalogue requests from EMSC, official Greek information links, bilingual updates and supporters.
- Local Web Share, QR, download and public channel URLs.
- Degree-based expert melody and Infinity routes in personal play. Archived ranking identities and scores retain their existing format. Published results have shareable links.

# Changelog

## v1.0.1

[Δοκιμές EL](docs/QA-v1.0.1.el.md) · [QA EN](docs/QA-v1.0.1.en.md) · [Release notes](RELEASE-NOTES.md)


- Complete rejects duplicate and existing edges without using a move. Shows the next action and highlights Check.
- Melody plays and displays every step individually, with replay and mismatch feedback.
- Bilingual same-page reading sections preserve active audio, local progress and standalone links.
- Normal browser ranking supports self-declared human, AI-assisted and agent participation. Structured agent sessions are deferred.
- Clean storage namespace and optional seismic relay disabled by default.


## v1.0.0
- Official GitHub repository, stable release, active footer link in both languages and documented production follow-up.

- Official bilingual names, score introduction and metadata.
- Standalone bilingual dedications, independent information columns and expanded guides.
- Secondary navigation opens separately from audio and play. PHP backend and verified player rankings continue.

## 1.0.0-alpha.1

- Integrated stage for copy, completion, melody, tutorial and Infinity, supporting drag, touch and keyboard.
- A personal Odyssey alternates challenges while listening continues, and successful rounds add tiles to the mosaic.
- Optional Unicode display names and guest defaults. External agents, human participants and autopilot have separate roles.
- Durable SQLite ranking, explicit publication, withdrawal, reproducible archival challenges, separate cohorts and public CSV/JSON exports.
- Branching modular Infinity with predecessor gates, up to 22 steps per segment, and large integer segment and level identifiers.
- Bilingual guides, agent contracts, SDKs and independent installation under /pythagoras/alpha1/.

## 1.0.0-alpha.1 · PHP file backend

- Upload & Extract shared hosting deployment. Existing music and play engine remain browser-based.
- Direct PHP Agent API, independent PHP verifier, archival score corpus and the same public leaderboard/SDK workflows.
- Private sharded files, flock, atomic replacement, cache invalidation, storage budgets, install check and optional protected web-root fallback.
- Bilingual installation and migration, static-mode messaging and concurrent, failure, scale and privacy tests.

### atlas-earth-observatory-20261209-release

- Added the bilingual Greece and Worldwide earthquake map, filters, source status and local cache.
- Updated the discovery section with the actual music catalogue and Offline guidance.
