[Πλήρεις αναφορές / All credits](HARMONIA-credits.html)

# GAIA ∞

[Neural model credits / Νευρωνικά μοντέλα](GAIA-MODELS.md)

[Voice licensing / Άδειες φωνών](GAIA-VOICES.md) · [Field recordings / Ηχογραφήσεις πεδίου](GAIA-FIELD.md). GAIA stickers and procedural synthesis are original additions.

# Earth imagery and graphics · Εικόνες και γραφικά της Γης

| Local file / Αρχείο | Source and transformations / Προέλευση και μετασχηματισμοί |
| --- | --- |
| `assets/earth-day.webp`, `earth-day-low.webp` | [Blue Marble: Next Generation, January 2004, with topography and bathymetry](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/). NASA Earth Observatory and Reto Stöckli. [Original 5400×2700 raster](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/january/world.topo.bathy.200401.3x5400x2700.jpg). Resized and encoded as WebP / Αλλαγή μεγέθους και μετατροπή σε WebP. |
| `assets/earth-night.webp`, `earth-night-low.webp` | [Black Marble, 2016, grayscale](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/). NASA Earth Observatory imagery by Joshua Stevens, using Suomi NPP VIIRS data from Miguel Román, NASA Goddard Space Flight Center. [Original 3600×1800 raster](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_01deg_gray.jpg). Resized and encoded as WebP / Αλλαγή μεγέθους και μετατροπή σε WebP. |
| `assets/earth-clouds.webp`, `earth-clouds-low.webp` | [Blue Marble: Clouds](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/). NASA Goddard Space Flight Center, Reto Stöckli, Robert Simmon and MODIS teams. [Original 2048×1024 raster](https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57747/cloud_combined_2048.jpg), obtained through the [Penn State mirror](https://phys23p.sl.psu.edu/phys_anim/astro/parallax/cloud_combined_2048.jpg) when the original endpoint returned 503. Converted to a grayscale WebP luminance mask / Μετατροπή σε ασπρόμαυρη μάσκα φωτεινότητας WebP. |
| `assets/earth-fallback.webp` | Original orthographic rendering of the above maps, centered at 38°N, 24°E. / Πρωτότυπη ορθογραφική απόδοση των χαρτών, κεντραρισμένη στις 38° Β, 24° Α. |
| `assets/og-el.png`, `assets/og-en.png` | Game screenshots and original titles, 1200×630 each. / Στιγμιότυπα και πρωτότυποι δίγλωσσοι τίτλοι, 1200×630. Rebuild / Αναπαραγωγή με `tools/make-release-og.py`. |
| `assets/favicon.svg`, `assets/favicon.ico`, `assets/apple-touch-icon.png` | Original SEISMORADIO globe-and-waveform icon / Πρωτότυπο εικονίδιο SEISMORADIO με υδρόγειο και κυματομορφή. |

All source textures use a north-up equirectangular projection with the antimeridian at the left and right edges, Greenwich at the midpoint and increasing longitude from left to right. Packaged high and low sizes are 2048×1024 and 1024×512. The 2D composite is 640×640. The cloud and night layers are historical visual assets, independent of the station feed.

Όλες οι υφές χρησιμοποιούν ισαπέχουσα κυλινδρική προβολή. Ο Βορράς βρίσκεται επάνω, η ραφή είναι στον 180ό μεσημβρινό και ο μεσημβρινός του Γκρίνουιτς βρίσκεται στο οριζόντιο μέσο. Οι εικόνες νεφών και νυχτερινού φωτισμού είναι ιστορικά οπτικά στοιχεία, ανεξάρτητα από τα σεισμογραφικά δεδομένα.

NASA imagery is credited and used under the [NASA Images and Media Usage Guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/). The original SEISMORADIO graphics and graphic layouts are offered under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The NASA layers remain subject to the source usage terms. The DejaVu Sans font was used for raster text under the [DejaVu Fonts license](https://dejavu-fonts.github.io/License.html).

Οι εικόνες της NASA χρησιμοποιούνται με αναφορά προέλευσης βάσει των [οδηγιών χρήσης εικόνων της NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/). Τα πρωτότυπα γραφικά και η σύνθεση του SEISMORADIO διατίθενται με [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Για τις εικόνες προέλευσης ισχύουν οι όροι της NASA.

## Rebuilding · Αναπαραγωγή

Run `python3 tools/make_visuals.py --originals /path/to/texture-cache` from the project directory with Pillow, NumPy and DejaVu Sans installed. The original source SHA-256 values used for these assets:

```text
1684c4f8f51970dcb4a7451302bf3be17bed657aed9fece6f80d7b191e8afa3d  day.jpg
4d2158f59123dadf0696a1cf8909c45018a1de8d0daab40da04122a5aa7f27c6  night.jpg
6480a5c2a404ddd95a9a34c1a3694d6cbdb30ebf1385a71bdf5b39a2798360e4  clouds.jpg
```

## SEISMORADIO 2.0
Τα δείγματα και η κρουστική απόκριση της νέας μηχανής τεκμηριώνονται στο [INSTRUMENT-LICENSES.el.md](INSTRUMENT-LICENSES.el.md).
