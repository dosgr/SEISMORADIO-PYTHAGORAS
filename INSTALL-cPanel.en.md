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
