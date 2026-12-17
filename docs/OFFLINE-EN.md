# SEISMORADIO PYTHAGORAS ∞ — GAIA HARMONIA v4.0.0

[Installation, listening and rollback](HARMONIA-en.html) · [EL](HARMONIA-el.html) · [EN](HARMONIA-en.html)

HARMONIA starts with **∞ · 5 min** selected. Press Play once. A new piece starts every five minutes. Choose 3, 5, 10 or 15 minutes for a single work. When local storage is available, this browser remembers your choice across both languages for this installation.

The 127 choices include 122 catalogue channels and 5 Classic channels. For embeds use the widget builder and the local `widgets/gaia.js` SDK with the `<gaia-radio>` element. Existing agent and ranking rules still apply.

Private test in an empty HTTPS directory. Make a full backup. Check SHA-256 and extract only Final-cPanel-Install.tar.gz using File Manager. Files 644, directories 755. Keep Source outside the web root. Refresh the offline copy in Settings and prepare voices separately. · `harmonia-400-ui2`

---

## Historical documentation for earlier releases

# Classic Engine and offline use

SEISMORADIO v3.0.0 and SEISMORADIO PYTHAGORAS ∞ v2.0.0. Internal build `atlas-earth-offline-20261209`.

## Music engine

Choose **Infinite Orchestra v3** or **Classic Engine v2** on the player. Infinite Orchestra is the default for new listeners and provides 36 channels. Classic reuses the published composer, local samples and gain for the original five channels. The two composers keep separate playback states. The choice is saved per installation and the switch crossfades. The new supporting features work with both engines.

Classic sources · [SEISMORADIO v2.0.2](https://github.com/dosgr/SEISMORADIO/tree/v2.0.2) · [PYTHAGORAS v1.0.1](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/tree/v1.0.1)

## Offline

New page loads start in **Online / Automatic** mode. The player first uses usable recent waveforms, then locally retained verified waveforms, then the bundled historical archive. Data provenance and network status are shown separately. Already scheduled notes keep playing. The replacement inputs affect upcoming phrases. Manual **Offline Mode** suspends remote acquisition and update checks until you select Automatic or load the app again.

For a remote installation, open the app over HTTPS at least once. In Settings choose **Prepare for Offline Use** and wait for confirmation. The size estimate covers the files before browser overhead. Use **Check offline storage** to reverify the download. **Delete offline copy** clears this installation’s package cache and preserves preferences, creations and game progress. Browser quotas or eviction can remove the package. Prepare each installation URL separately. To update a prepared installation, close its tabs, reopen it with network access and prepare the new build.

To run locally without a previous online visit, extract the ZIP under a local HTTP server and open it through localhost. If Python 3 is already available, run `python3 -m http.server 8000` in the extracted folder and open `http://localhost:8000/`. Direct `file://` execution is unsupported. PHP 8.3‑FPM is needed for server-side ranking features.

Pythagoras keeps personal play and downloads available offline. Public ranking and online sharing require a connection. An interrupted ranking action needs confirmation from the ranking server and never posts an offline personal score automatically.

## Historical waveform catalogue

`data/library/index.json` gives the miniSEED 2 sources, stations, times, precise FDSN requests, licensing/citations, byte offsets and SHA‑256 hashes. The 30-second windows do not overlap at the same station. They decode to waveform samples, with score features extracted at runtime. Event catalogue references describe context. A window is not necessarily a separate earthquake.
