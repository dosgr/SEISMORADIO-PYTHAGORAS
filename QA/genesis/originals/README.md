# SEISMORADIO PYTHAGORAS ∞ — GAIA GENESIS v5.0.2

Widget Hotfix & Stability Update · The Infinite Orchestra — The Next Generation

Use the complete GAIA-GENESIS-v5.0.2-cPanel.tar.gz for installation. The existing widget embeds work without editing their HTML. Music requires a click. Seismic starts its data worker without audio. AI Voices defaults to OFF. Close old tabs and reopen after upgrading. Earlier notes below are historical.

---

# SEISMORADIO PYTHAGORAS ∞ — GAIA HARMONIA v4.0.0

[Installation, listening and rollback](docs/HARMONIA-en.html) · [EL](docs/HARMONIA-el.html) · [EN](docs/HARMONIA-en.html)

HARMONIA starts with **∞ · 5 min** selected. Press Play once. A new piece starts every five minutes. Choose 3, 5, 10 or 15 minutes for a single work. When local storage is available, this browser remembers your choice across both languages for this installation.

The 127 choices include 122 catalogue channels and 5 Classic channels. For embeds use the widget builder and the local `widgets/gaia.js` SDK with the `<gaia-radio>` element. Existing agent and ranking rules still apply.

Private test in an empty HTTPS directory. Make a full backup. Check SHA-256 and extract only Final-cPanel-Install.tar.gz using File Manager. Files 644, directories 755. Keep Source outside the web root. Refresh the offline copy in Settings and prepare voices separately. · `harmonia-400-ui2`

---

## Historical documentation for earlier releases



# SEISMORADIO PYTHAGORAS ∞ v3.0.0 — GAIA POLYPHONY

127 choices · 27 AI Songs arrangements marked Experimental

[GAIA EN](docs/GAIA-EN.md) · [VocalSet](docs/GAIA-VOICES.md) · [Widgets](widgets/)

---

# SEISMORADIO-PYTHAGORAS v2.0.0 — The Geometry of Music

36 Infinite Orchestra channels, five original Classic Engine channels, 20 relaxation channels, an offline library of 2,462 authentic miniSEED windows and a bilingual earthquake observatory.

[Ελληνικά](https://pythagoras.dos.gr/) · [English](https://pythagoras.dos.gr/en/) · [GitHub](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS)

[Clean installation and rollback](docs/CLEAN-EN.md) · [Observatory](docs/OBSERVATORY-EN.md) · [Offline guide](docs/OFFLINE-EN.md) · [Music catalogue](docs/Music-Catalogue-EL-EN.md) · [Ελληνικά](README.el.md)

## Previous release documentation

# SEISMORADIO PYTHAGORAS ∞ — The Geometry of Music v2.0.0

21 channels, 5 programs and the shared Atlas music engine. [Installation and user guide](docs/ATLAS-EN.md).

The historical material below describes the previous deployment and the original channels.


**The Geometry of Music · Η γεωμετρία της μουσικής**\
**For Humans & AI Agents**

[Play in English](https://pythagoras.dos.gr/en/) · [Παίξε στα ελληνικά](https://pythagoras.dos.gr/) · [Ελληνικό README](README.el.md) · [Release v1.0.1](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v1.0.1)

[![Seismoradio Pythagoras gameplay after completing a shape](docs/screenshots/v1.0.1/desktop-result.png)](https://pythagoras.dos.gr/en/)

**One Earth. Five Music Channels. Infinite Challenges.**\
**The Earth composes. Mathematics reveals. You create.**

Born in Greece and inspired by Pythagoras, this browser game turns measurements from real seismic recordings into music and geometry. A fresh random seed gives each visitor a personal score. Listen in five channels: Relaxing Ambient, Earth Symphony, Space Journey, Greek Traditional and Bouzouki. **Living Geometry** draws from the score as it plays. **Odyssey** lets you copy shapes, complete missing connections and follow a melody. In **Infinity Mode** you solve branching mathematical routes. **Autopilot** demonstrates play with its own counter. You can export the artwork you make.

**Easy to Learn. Hard to Master. Impossible to Finish.**\
**Human Intelligence. Artificial Intelligence. Earth's Music.**

## What changed in v1.0.1

- In Complete, existing edges no longer consume a move. The selected point stays selected, the remaining moves are visible, and **Check** is highlighted when the drawing is ready.
- Melody has audible and visual step-by-step cues, replay in personal play, and feedback identifying the first mismatch.
- On mobile, the circle takes about 92% of the portrait playfield. Larger touch targets, line styles, visible focus, and reduced-motion support improve guidance. This release has not been assessed for full WCAG compliance.
- The dedication, guide and other information open in the current page. During the tested navigation, music and the active round continued. Direct Greek and English dedication pages remain available.
- The optional leaderboard supports verified browser rounds, filters, Top 10, CSV/JSON export and withdrawal. Human, AI-assisted and AI Agent categories are self-declared. An AI tool that can operate a browser can attempt to play through the ordinary controls. A specialised public Agent API, SDKs and structured sessions are on the roadmap.

[Mobile portrait](docs/screenshots/v1.0.1/v101-portrait-390.png) · [Complete guidance](docs/screenshots/v1.0.1/guidance-complete.png) · [Fullscreen guide](docs/screenshots/v1.0.1/fullscreen-guide.png) · [In-page dedication](docs/screenshots/v1.0.1/dedication-en.png)

## Install on your own hosting

**Open Source. Self-Hosted. Portable. Database-Free.**\
**Download. Extract. Play.**

1. Download the [cPanel installation ZIP](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/download/v1.0.1/SEISMORADIO-PYTHAGORAS-v1.0.1-cPanel-Install.zip).
2. For a clean upgrade, back up the previous installation and follow the installation guide. Upload and extract into the chosen document root or subfolder with the hidden files intact. Check `health.html?lang=en`. The shipped default creates independent storage for the new version.
3. With PHP 8.1+ (64-bit), the first shared-service request creates storage. The final archive was tested with Apache and PHP 8.3.6-FPM and private storage outside the document root. On static hosting, music, geometry, personal play and artwork export remain available. Shared rankings require PHP.

[Installation EN](INSTALL-cPanel.en.md) · [Εγκατάσταση EL](INSTALL-cPanel.el.md) · [Administration, backup and migration EN](docs/ADMIN-EN.md) · [Διαχείριση, αντίγραφα και μεταφορά EL](docs/ADMIN-EL.md)

## Play, integrate and verify

| | English | Ελληνικά |
| --- | --- | --- |
| Game guide | [How to play](docs/GUIDE-EN.md) | [Πώς παίζεται](docs/GUIDE-EL.md) |
| Agent guide | [Agents and developers](docs/AGENTS-EN.md) | [Για AI Agents και προγραμματιστές](docs/AGENTS-EL.md) |
| Standings and export | [Ranking, privacy and downloads](docs/RANKING-EN.md) | [Κατάταξη, απόρρητο και εξαγωγές](docs/RANKING-EL.md) |

[QA and limitations EN](docs/QA-v1.0.1.en.md) · [Δοκιμές και περιορισμοί EL](docs/QA-v1.0.1.el.md) · [Changelog](CHANGELOG.md) · [Future roadmap](docs/FUTURE-EN.md) · [Automated tests](tests/)

The receiver labels recent, delayed, cached and archived seismic records. Tests can use controlled fixtures. The scientific documentation explains how the recordings inform procedural synthesis and geometry. The application cannot be used for earthquake prediction or early warning.

[Data sources and methods](docs/DATA.md) · [Research and bibliography](docs/RESEARCH-EL.md) · [Security and privacy](SECURITY.md)

## Dedication and credits

The work is dedicated to children and volunteers. [Dedication EN](https://pythagoras.dos.gr/en/dedication/) · [Αφιέρωση EL](https://pythagoras.dos.gr/dedication/)

**Born in Greece. Powered by Earth. Inspired by Pythagoras.**

**Idea & creation: Lykourgos Kekempanos | Lyk.Gr — With the assistance of GPT.**\
**Ιδέα & δημιουργία: Λυκούργος Κεκεμπάνος | Lyk.Gr — Με τη συνδρομή GPT.**\
**(ↄ) Copyleft 2026–27 — AGPL v3 / CC BY-SA 4.0**

[AGPL v3 for the code](LICENSE) · [CC BY-SA 4.0 for original content](https://creativecommons.org/licenses/by-sa/4.0/) · [Third-party assets and terms](docs/ASSETS.md) · [Notices](NOTICE.md)

[dOs.Gr](https://dos.gr/) · [Lyk.Gr](https://lyk.gr/) · [Donate](https://pythagoras.dos.gr/#support-creativity)

[Atlas Earth · οδηγός](docs/ATLAS-EARTH-EL.md) · [Atlas Earth guide](docs/ATLAS-EARTH-EN.md)

[Αυτόνομη λειτουργία](docs/OFFLINE-EL.md) · [Offline use](docs/OFFLINE-EN.md)

## Earthquake observatory

Open **Earthquakes in Greece and Worldwide** before or during listening. The map uses a local vector basemap, EMSC in the Greek region and USGS worldwide. See [the observatory guide](docs/OBSERVATORY-EN.md) and [the Greek guide](docs/OBSERVATORY-EL.md).


## Citation / Βιβλιογραφική αναφορά

[![Zenodo Version DOI (v2.0.0-archive.1)](https://zenodo.org/badge/DOI/10.5281/zenodo.25023556.svg)](https://doi.org/10.5281/zenodo.25023556)
[![Zenodo Concept DOI (all versions)](https://zenodo.org/badge/DOI/10.5281/zenodo.24962170.svg)](https://doi.org/10.5281/zenodo.24962170)

Cite the DOI of the archived version you used. The [Version DOI](https://doi.org/10.5281/zenodo.25023556) identifies `v2.0.0-archive.1`. The [Concept DOI](https://doi.org/10.5281/zenodo.24962170) covers all archived versions. [Zenodo record](https://zenodo.org/records/25023556) · [CITATION.cff](CITATION.cff).

### Archival & Preservation / Αρχειοθέτηση

Versions ending in `-archive.1` are documented archival source variants with original neutral support icons. Each ZIP contains the original release, commit, and per-file checksums in `ARCHIVAL-VARIANT.md`.

Οι εκδόσεις με κατάληξη `-archive.1` είναι τεκμηριωμένα αρχειακά αντίγραφα με ουδέτερα γραφικά υποστήριξης. Το αρχικό release, το commit και τα αποτυπώματα ανά αρχείο περιγράφονται στο `ARCHIVAL-VARIANT.md`.

- [v1.0.0](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v1.0.0) · [v1.0.0-archive.1 — 10.5281/zenodo.24962171](https://doi.org/10.5281/zenodo.24962171)
- [v1.0.1](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v1.0.1) · [v1.0.1-archive.1 — 10.5281/zenodo.24962251](https://doi.org/10.5281/zenodo.24962251)
- [v2.0.0](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v2.0.0) · [v2.0.0-archive.1 — 10.5281/zenodo.25023556](https://doi.org/10.5281/zenodo.25023556)

`v2.0.0-archive.1` is the documented archival source variant of the official GitHub release [v2.0.0](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v2.0.0). It uses neutral support icons and omits payment destinations and their QR codes. The differences are documented in `ARCHIVAL-VARIANT.md`.

Kekempanos, L. (2026). *SEISMORADIO PYTHAGORAS ∞ – Σεισμοράδιο Πυθαγόρας ∞ — The Geometry of Music* (Version v2.0.0-archive.1) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25023556

```bibtex
@software{kekempanos2026seismoradiopythagoras,
  author = {Kekempanos, Lykourgos},
  title = {SEISMORADIO PYTHAGORAS ∞ – Σεισμοράδιο Πυθαγόρας ∞ — The Geometry of Music},
  year = {2026},
  version = {v2.0.0-archive.1},
  doi = {10.5281/zenodo.25023556},
  publisher = {Zenodo}
}
```
