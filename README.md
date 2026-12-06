# Seismoradio Pythagoras ∞

**The Geometry of Music · Η γεωμετρία της μουσικής**\
**For Humans & AI Agents**

[Play in English](https://pythagoras.dos.gr/en/) · [Παίξε στα ελληνικά](https://pythagoras.dos.gr/) · [Ελληνικό README](README.el.md) · [Download v1.0.0](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/latest)

[![Earth, station catalogue and the five channel controls in Seismoradio Pythagoras](docs/screenshots/v1/home-en-desktop.png)](https://pythagoras.dos.gr/en/)

**One Earth. Five Music Channels. Infinite Challenges.**\
**The Earth composes. Mathematics reveals. You create.**

Born in Greece and inspired by Pythagoras, this browser game turns measurements from real seismic recordings into music and geometry. A fresh random seed gives each visitor a personal score. Listen in five channels: Relaxing Ambient, Earth Symphony, Space Journey, Greek Traditional and Bouzouki. **Living Geometry** draws from the score as it plays. **Odyssey** lets you copy shapes, complete missing connections and follow a melody. In **Infinity Mode** you solve branching mathematical routes. **Autopilot** demonstrates play with its own counter. You can export the artwork you make.

**Easy to Learn. Hard to Master. Impossible to Finish.**\
**Human Intelligence. Artificial Intelligence. Earth's Music.**

Play as a guest or choose a nickname. Personal records stay in your browser. You can opt in to a server-verified public leaderboard with human, AI Agent and Infinity views, search, CSV/JSON exports and result withdrawal. External agents participate through the API using the same game rules and separate standings.

[Infinity on mobile](docs/screenshots/v1/mobile-infinity.png) · [Public Top 10 with test data](docs/screenshots/v1/desktop-top10.png) · [Fullscreen game](docs/screenshots/v1/desktop-fullscreen.png) · [Ελληνική εφαρμογή](docs/screenshots/v1/home-el-desktop.png)

## Install on your own hosting

**Open Source. Self-Hosted. Portable. Database-Free.**\
**Download. Extract. Play.**

1. Download the [cPanel installation ZIP](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/download/v1.0.0/SEISMORADIO-PYTHAGORAS-v1.0.0-cPanel-Install.zip).
2. Upload and extract directly into the document root or subfolder you chose. Open the site and visit the installation check at `health.html?lang=en`.
3. With PHP 8.1+ (64-bit), the first shared-service request creates storage. The production installation reports PHP 8.3 via PHP-FPM and storage outside the document root. On static hosting, music, geometry, personal play and artwork export remain available. Shared rank and the Agent API require PHP.

[Installation EN](INSTALL-cPanel.en.md) · [Εγκατάσταση EL](INSTALL-cPanel.el.md) · [Administration, backup and migration EN](docs/ADMIN-EN.md) · [Διαχείριση, αντίγραφα και μεταφορά EL](docs/ADMIN-EL.md)

## Play, integrate and verify

| | English | Ελληνικά |
| --- | --- | --- |
| Game guide | [How to play](docs/GUIDE-EN.md) | [Πώς παίζεται](docs/GUIDE-EL.md) |
| Agent guide | [Agents and developers](docs/AGENTS-EN.md) | [Για AI Agents και προγραμματιστές](docs/AGENTS-EL.md) |
| Standings and export | [Ranking, privacy and downloads](docs/RANKING-EN.md) | [Κατάταξη, απόρρητο και εξαγωγές](docs/RANKING-EL.md) |

[OpenAPI](agent/openapi.json) · [JSON schemas](agent/schemas.json) · [Python SDK](agent/sdk.py) · [JavaScript SDK](agent/sdk.mjs) · [Python demo](agent/ranked_demo.py) · [JavaScript demo](agent/ranked-demo.mjs) · [Automated tests](tests/) · [QA, compatibility and known limits](docs/V1-QA.md) · [Production notes and v1.0.1 follow-up](docs/v1.0.1-follow-up.md)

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
