# Infinite Orchestra ∞ · installation and use

Extract the app ZIP in a clean folder on your host. Keep `.htaccess`,
`src`, `vendor`, `assets`, `data` and `en` beside `index.html`.
Open the app over HTTPS and press Play. Each app has its own complete copy
of the music engine and assets. Music, personal Odyssey and artwork export
work on static hosting. Add `?recordings=archive` to test using bundled
historical recordings. The recent earthquakes control queries the EMSC
catalogue independently of the recordings used for music.

## Listen

The five original channels remain available. Other channels are grouped
as Orchestras, Music traditions, Modern sounds, and Relaxation & Serenity.
Select a channel and a performance program. Universal Orchestra moves between
related orchestral forms over 32-bar sections. Microtonal Laboratory uses
selected steps of 19-, 24- and 31-EDO alongside other systems. Cultural labels
identify compositional inspirations. The apps provide neither earthquake
prediction nor early warning.

## Play

Easy and Normal retain the 12-position circle. Expert and Master personal
Melody in the new channels may use the actual tuning degrees, labelled in
cents. In local Infinity routes above level 255, the tuning can determine
the modular register size. Shared ranking uses the original five archival
categories. Personal results can stay in the browser; ranking publication is
optional. A shareable result link appears after publication. Artwork may
be exported from the creation and mosaic views.

## PHP, relocation and rollback

Enable PHP 8.3-FPM in the cPanel MultiPHP Manager for shared rankings.
Pythagoras includes an installation check. The PHP ranking must have a
writable private storage directory outside the web document trees. Before
moving a ranking, pause writes, copy the full private directory and update
`privatePath` in the relocated installation if needed. A new path with the
default configuration creates an independent store. Rollback restores the
previous application and its corresponding storage backup together, with
writes paused. Never make the ranking files publicly readable.

The optional local supporter registry is `supporters/supporters.json`.
Add only confirmed, consented acknowledgements. Version checks query the
public GitHub release endpoint and provide release links. The administrator
installs all updates manually.

[Αυτόνομη λειτουργία](OFFLINE-EL.md) · [Offline use](OFFLINE-EN.md)
