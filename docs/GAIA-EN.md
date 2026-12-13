# SEISMORADIO PYTHAGORAS ∞ — GAIA HARMONIA v4.0.0

[Installation, listening and rollback](HARMONIA-en.html) · [EL](HARMONIA-el.html) · [EN](HARMONIA-en.html)

HARMONIA starts with **∞ · 5 min** selected. Press Play once. A new piece starts every five minutes. Choose 3, 5, 10 or 15 minutes for a single work. When local storage is available, this browser remembers your choice across both languages for this installation.

The 127 choices include 122 catalogue channels and 5 Classic channels. For embeds use the widget builder and the local `widgets/gaia.js` SDK with the `<gaia-radio>` element. Existing agent and ranking rules still apply.

---

## Historical documentation for earlier releases

# SEISMORADIO PYTHAGORAS ∞ · GAIA POLYPHONY
## v3.0.0 · User and installation guide

Lykourgos Kekempanos (Λυκ) · Λυκούργος Κεκεμπάνος · Greece · [dOs.Gr](https://dos.gr/) · [Seismoradio](https://pythagoras.dos.gr/)

127 choices include 5 Classic, 36 Atlas, 59 independent GAIA arrangements and 27 AI Songs Experimental arrangements. Historical v2 material remains in the older documents. Use this guide for the upgrade.

### Listening

Choose Infinite Orchestra and a GAIA group from the channel menu. Press Play. The five Classic choices remain in their own engine. Listening programmes are excluded from the count. [GAIA-CHANNELS.csv](GAIA-CHANNELS.csv)

Mix controls instruments and additional sources separately. Eight [VocalSet singers](GAIA-VOICES.md) perform vowels. Seven choices use [field recordings](GAIA-FIELD.md). Other animal, bird and nature sounds are synthesized. Grand mixes vowels, animal or bird calls, ambience and instruments.

Each GAIA channel generates an independent seismic score. The strip shows active pitch classes from that score. Geometry receives the new phrases. It does not transcribe field audio. Official verification and proof export remain limited to existing v2 modes.

### AI Songs ∞ · Experimental

1. Open AI Songs and choose EL for 11 Greek arrangements or EN for 16 international arrangements. The interface language does not translate sung lyrics.
2. Press Play. Instrumental music starts while the browser downloads approximately 74 MB for Greek or 100 MB for English on first use. Prefer Wi-Fi. The counter reports 12 Greek or 16 English vocal renders. Keep the tab active. Voice preparation may take tens of seconds or several minutes.
3. After preparation, the intro leads to verses, refrains, a bridge, solo and finale. The current line appears during playback. The next song is prepared during the current one. Instrumental music fills any delay.
4. Mix sets instrumental and song levels independently. Zero volume does not suspend computation. Pause or change channels to stop. Restarting begins preparation again. In Grand Orchestra use the extra selector to add Greek or English singing. The default retains the sampled choir without neural singing.
5. If synthesis fails, check connectivity, free memory, WebAssembly SIMD, Web Audio and the .onnx, .bin, .wasm and .mjs responses. Close other demanding tabs and retry with Pause and Play in a current Chromium browser. On constrained devices use VocalSet voices or instrumental channels. Neural assets are excluded from the core offline download.

Greek uses one female solo voice. English arrangements draw on two male and two female profiles including duets and four-part refrains. Modified speech models follow notes and durations. Expect occasional pronunciation, timbre and stress errors. The genres are interpretations distinguished by beat grouping, ensemble, motif, mode and harmony. A processed guitar sample approximates electric guitar. Regional styles and opera are stylizations. Original half-lines are recombined by rules and may recur. Seismic data affects the selection and score. Synthesis runs in the browser without sending audio or lyrics to an AI service. See [model credits and licences](GAIA-MODELS.md).

### Distribution and setup

Use cPanel-Install for the site. Source also contains development tools, QA evidence, screenshots and audio samples. Keep Source outside the public webroot. Verify both archives with `sha256sum -c SHA256SUMS` in the same folder. On Windows use `Get-FileHash -Algorithm SHA256` for each archive. In File Manager show hidden files, upload cPanel-Install privately and extract into an empty directory. The archive root directly contains index.html. Directories use 0755 and files use 0644. Move the archive outside the public directory. Reserve space for the archive, extraction and a separate backup. Check that the host allows static assets of at least 87 MB and serves .wasm as application/wasm. Service workers require HTTPS outside localhost. Keep the same origin for existing local preferences. Complete the migration steps below before replacement.


### Personal features and presence

Use the star, Previous, Shuffle and MY GAIA for search, recent listening and local summaries at five-second intervals. Reset keeps favorites. Private browsing may disable persistence. The share panel creates engine and channel links. The leaderboard initially shows a cross-channel overview. Choose period, difficulty, channel and expandable search filters to refine results.

Presence estimates active browsers. Anonymous IDs renew on a fresh page after three hours. Updates run approximately once per minute and sooner on changes. Entries expire after 180 seconds and are purged on the next request. Tabs sharing an ID count once per category. Listeners and players may overlap. The channel tally requires unmuted playback. PHP stores only recent state and temporary hashed rate keys in a private temporary directory. Personal listening history stays local. Embeds are excluded. Metrics disappear when unavailable. No country map is enabled.

### Offline and installation

Open Settings on HTTPS or localhost, prepare storage and wait for confirmation. Verify it before disconnecting. Use the browser installation menu or Add to Home Screen where available. Offline use relies on locally available historical data. Presence, current feeds, PHP embeds and shared rankings require a connection. Prepare again after updating. Screen-lock playback depends on the device.

### Embedding

Open /widgets/?lang=en. Choose the type, language and size. Where available, choose category, initial channel, lock and theme. Check the preview and paste the generated HTML into your page. Stickers are static SVG, PNG and animated SVG. Leave more height for complex views. Open /widgets/examples.html for working markup. AI Songs offers 27 Experimental choices. Full Experience renders the main application through widgets/embed.php. To self-host, install the full tree and generate snippets at your own HTTPS origin. Embeds follow that installation. Separate version pinning is unavailable.

### Private cPanel trial, migration and rollback

1. Verify SHA-256. Use an isolated private document root, Apache 2.4 with MIME, mod_headers and appropriate AllowOverride support. Use 64-bit PHP 8.1+ with flock, fsync, JSON, hash, random_bytes, filter and writable private storage. Presence expects the PHP process to create files as the script owner.
2. Before any future migration freeze writes. Back up the entire installation outside the web root, including hidden files, .htaccess, .user.ini, php.ini, cgi-bin, banners, Google verification files, PHP settings, support settings, rank/config.php and the actual private score store. The default .pythagoras-v101-* directory depends on the absolute application path. Check custom privatePath and rank/private-store. Export JSON and CSV for comparison.
3. Extract the cPanel archive into an empty directory with hidden files. It contains no production records. Avoid overlay extraction. Preserve local settings. The added block at the end of .htaccess confines external framing to two widget paths. widgets/.htaccess and embed.php set embedding policies. Retain stricter host rules. Do not remove protections to make an embed work.
4. Test both languages, health, playback, rankings, export, offline and widgets with isolated data. Only after acceptance and a separate deployment decision install at the original absolute path with the original local settings and private storage. Compare result counts and content before reopening writes.
5. For rollback freeze writes, preserve the latest scores, restore v2 and its configuration at the original path, reconnect verified storage without losing newer records, compare exports and close old tabs. Refresh the offline copy. Preserve browser preferences.

See QA in Source for test evidence and limits. No public deployment has been performed.
