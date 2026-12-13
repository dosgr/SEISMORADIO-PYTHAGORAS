# SEISMORADIO PYTHAGORAS ∞ — GAIA HARMONIA v4.0.0 — Natural Music Engine

[v4.0.0](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v4.0.0) · [Ελληνικά](https://pythagoras.dos.gr/) · [English](https://pythagoras.dos.gr/en/) · [README EL](README.el.md) · [README EN](README.md)

[Guide / Οδηγίες](docs/HARMONIA-en.md) · [cPanel](INSTALL-cPanel.en.md) · [Developers / SDK](docs/INTEGRATION.md) · [AI agents](docs/AGENTS-EN.md) · [Credits / Άδειες](CREDITS.md) · [Science](GAIA-SCIENCE.md) · [History](CHANGELOG.md)

1. Test the complete cPanel Install in an empty staging directory over HTTPS with Apache, AllowOverride, PHP 8.1+ 64-bit. Use the release asset ending in Final-cPanel-Install.tar.gz. Verify SHA256SUMS. Keep Source, tests and reports outside the web root.
2. Back up the entire current site privately, including hidden files, hosting settings, .htaccess, .well-known, verification files, rank/config.php and the actual private ranking directory. Isolate staging from live score storage.
3. In File Manager upload and extract the TAR.GZ. The archive has index.html, en/, src/ and .htaccess at its root. Set directories to 755 and files to 644. Merge custom configuration selectively. Keep existing private data intact. Check both language paths under the chosen directory, rankings, presence, widgets, MIME types and private directory access denial.
4. Close other tabs. Refresh the offline copy in Settings, about 33 MB. After service worker activation or a reload, choose Offline voices EL + EN separately, about 165 MB. There is a dedicated voice removal button. Test in airplane mode. Use the browser installation menu where available.
5. To roll back, first save current scores and the Harmonia backup. Restore the backed-up files and settings at the original path with the correct private store. Verify access controls and ranking, then renew the offline cache. Preserve site data.

    sha256sum --ignore-missing -c SHA256SUMS

Check health.html, both language paths within the installation and access denial to private storage. Files 644 and directories 755. Keep Source off the public web.

<details>
<summary>Previous versions · Προηγούμενες εκδόσεις</summary>

# GAIA 3.0.0

[127 choices · 27 AI Songs arrangements marked Experimental](docs/GAIA-EN.md)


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

---

## Earlier infrastructure notes


# Upload & Extract installation · v1.0.1

## Clean installation and rollback

In cPanel File Manager, display hidden files. Back up the entire previous installation outside the public document root. Extract this ZIP into a clean document root with index.html, .htaccess and rank/ at the top level. Do not copy previous sessions, ranking data or rank configuration. Open /health.html and verify v1.0.1, protected storage and an initially empty leaderboard. To roll back, move the new files outside the document root and restore the old directory to its original location. If a custom proxy is present, check that Apache/PHP-FPM receives Authorization for normal rankings. Relative paths work in subfolders without a build. On a different domain, adjust deployment.baseUrl in src/deployment.mjs for runtime sharing. Static canonical and OG metadata point to the official address unless regenerated through tools/build_pages.py. The optional seismic relay is off by default.

[Ελληνικά](INSTALL-cPanel.el.html) · [Installation check](health.html?lang=en)

## cPanel / WHM and shared hosting

1. Download `SEISMORADIO-PYTHAGORAS-v1.0.1-cPanel-Install.zip`.
2. Open the document root of `pythagoras.dos.gr` in File Manager. Upload and extract the ZIP there. Put `index.html`, `en/` and `rank/` directly in that folder. Show hidden files so you can verify the `.htaccess` files survived extraction.
3. Open the site and follow **Installation check**. It reports PHP and private-storage status. On compatible hosting the first check creates the private directories and tests writing, reading and atomic replacement.
4. Try `?recordings=archive`, select **Play** and run a round. For rankings, try a **Leaderboard run**, opt-in publication and withdrawal. Public tables start empty until someone publishes a result.

The host needs **64-bit PHP 8.1+**, with JSON, PCRE, Hash, Filter, `random_bytes`, `flock`, `fsync` and ordinary file functions available. Use a currently supported PHP release, such as 8.3 or 8.4. These functions are supplied by standard PHP packages. If PHP fails the check, select a compatible version in the hosting panel. A writable private directory on a local filesystem with working flock and atomic rename is required. Large exports also use PHP's writable temporary directory. Static hosting still plays the music, personal game and local records. The shared leaderboard uses PHP.

The runtime works on a domain, subdomain or subdirectory and uses relative app and API URLs. The release ZIP contains official canonical/hreflang/Open Graph values for `https://pythagoras.dos.gr/`. Adjust the two language pages' absolute SEO URLs for a different site if desired. The optional GitHub development command is `python3 tools/build_pages.py --base-url https://example.org/folder/`. It is unnecessary for installation.

## Private storage and troubleshooting

**Default.** PHP places a `.pythagoras-…` directory in the parent of the public document root. It also detects an enclosing `public_html` when an addon domain's document root is nested below it. On hosting that allows writing there, opening the page is enough.

**If hosting restricts the default path**, create an empty 0700 directory in your hosting account outside the roots of **all** virtual hosts and aliases. Set its absolute path as `privatePath` in `rank/config.php`. The app creates private directories with mode 0700 and files with mode 0600. The hosting `open_basedir` setting must allow the selected directory.

**Protected web-root fallback.** If the account can only write within the web root, leave `privatePath` set to `null`, set `allowProtectedWebroot` to `true` and set `publicOrigin` to the exact HTTPS origin, such as `https://example.org`. The app tries outside storage first, then considers only `rank/private-store/`. Before storing records it performs an HTTPS check that compares a known public file with a harmless private canary, which must receive HTTP 403 or 404. A publicly served canary or an unavailable self-check prevents initialization. This mode needs trusted TLS, PHP outbound access to the same hostname and a free PHP worker for the second request. Successful verification expires after five minutes. Prefer storage outside the web root.

- **Apache / LiteSpeed:** Keep `.htaccess` under `rank/private-store/` with `Require all denied` and verify the host honors it. Optional aliases for the old extensionless API are handled by mod_rewrite when available. The packaged clients use direct `.php` endpoints.
- **Nginx / PHP-FPM:** Nginx ignores `.htaccess`. Use the host's normal PHP location. Add `location ^~ /rank/private-store/ { deny all; }` and equivalent rules for `rank/lib/` and `rank/corpus/`. Match the installed URL prefix. The `^~` rules take precedence over a generic PHP regex location. PHP requests must receive a `SCRIPT_FILENAME` pointing to an existing file.
- **Plesk / DirectAdmin / Virtualmin:** Use the site's document root and active PHP configuration, then open the app's installation check. Whether `.htaccess` applies depends on which web server handles that request.
- **Origins and tokens:** For an HTTPS proxy with origin errors, set the exact public HTTPS origin in `publicOrigin`. SDKs send Bearer and a compatible fallback header for hosting that drops Authorization. The installation uses the existing HTTP/HTTPS ports.

## Backup and migration

1. Set `maintenance=true` in `rank/config.php` and let outstanding requests finish. Shared endpoints return 503 while personal play continues.
2. Back up the entire private data directory with File Manager and keep the package private. `owners/` and `sessions/` contain public best scores and private credential hashes. `cache/` and `rate/` may be recreated. Preserve ownership and private permissions.
3. Extract the same app version at the new location. Copy data outside HTTP access, point `privatePath` at it and update `publicOrigin` if set. Turn maintenance off, open **Installation check**, then verify a leaderboard read, export and session resume.
4. The file store migrates the PHP edition's data. Earlier SQLite prototype results belong to a separate benchmark. Browser preferences and local personal records stay scoped to the origin and local path. Export artworks before moving if you want to carry them over. Credentials copied with the complete private store remain usable within the session's validity window.

The application opens at the subdomain root, with English at `en/`. To try another subdirectory, use a separate extraction and run the installation check.

[Supported PHP releases](https://www.php.net/supported-versions.php) · [Apache authorization](https://httpd.apache.org/docs/2.4/mod/mod_authz_core.html) · [Nginx access rules](https://nginx.org/en/docs/http/ngx_http_access_module.html)


</details>
