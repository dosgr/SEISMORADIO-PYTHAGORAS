# SEISMORADIO-PYTHAGORAS v2.0.0 — The Geometry of Music

36 κανάλια Infinite Orchestra, πέντε αυθεντικά κανάλια Classic Engine, 20 κανάλια χαλάρωσης, Offline βιβλιοθήκη 2.462 πραγματικών παραθύρων miniSEED και δίγλωσσο σεισμολογικό παρατηρητήριο.

[Ελληνικά](https://pythagoras.dos.gr/) · [English](https://pythagoras.dos.gr/en/) · [GitHub](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS)

[Καθαρή εγκατάσταση και επαναφορά](docs/CLEAN-EL.md) · [Παρατηρητήριο](docs/OBSERVATORY-EL.md) · [Οδηγός Offline](docs/OFFLINE-EL.md) · [Μουσικός κατάλογος](docs/Music-Catalogue-EL-EN.md) · [English](README.md)

## Τεκμηρίωση προηγούμενων εκδόσεων

# SEISMORADIO PYTHAGORAS ∞ — The Geometry of Music v2.0.0

21 κανάλια, 5 προγράμματα, νέα κοινή μουσική μηχανή Atlas. [Οδηγίες εγκατάστασης και χρήσης](docs/ATLAS-EL.md).

Το παρακάτω ιστορικό περιγράφει την προηγούμενη εγκατάσταση και τα αρχικά κανάλια.


**Η γεωμετρία της μουσικής**

[Παίξε στα ελληνικά](https://pythagoras.dos.gr/) · [Play in English](https://pythagoras.dos.gr/en/) · [English README](README.md) · [Release v1.0.1](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v1.0.1)

Άκου τη Γη σε πέντε μουσικά κανάλια. Παίξε με τους φθόγγους, τις συμμετρίες και τον ρυθμό της δικής σου μοναδικής, τυχαία παραγόμενης μουσικής παρτιτούρας. Η Οδύσσεια εξελίσσει το ψηφιδωτό σου, ενώ η λειτουργία Infinity συνεχίζει με νέες προκλήσεις.

[![Κύκλος παιχνιδιού σε κινητό](docs/screenshots/v1.0.1/v101-portrait-390.png)](https://pythagoras.dos.gr/)

## Τι άλλαξε

- Η Συμπλήρωση απορρίπτει τις γραμμές που υπάρχουν ήδη χωρίς να χρεώνει κίνηση, διατηρεί την επιλεγμένη κορυφή και φωτίζει τον **Έλεγχο** όταν ολοκληρωθεί το σχήμα.
- Η Μελωδία παρουσιάζει κάθε βήμα με φως και ήχο. Στην προσωπική λειτουργία μπορείς να επαναλάβεις την επίδειξη και να δεις σε ποια θέση έγινε το πρώτο λάθος.
- Ο κύκλος καταλαμβάνει περίπου το 92% της περιοχής παιχνιδιού σε κινητά portrait. Οι μεγαλύτεροι στόχοι αφής, οι διαφορετικοί τύποι γραμμών και η ορατή εστίαση κάνουν πιο σαφή τον χειρισμό. Δεν έχει πραγματοποιηθεί πλήρης αξιολόγηση WCAG.
- Η αφιέρωση, οι οδηγοί και οι πληροφορίες ανοίγουν μέσα στην ίδια σελίδα. Στη δοκιμή η μουσική και η εξέλιξη του γύρου διατηρήθηκαν. Οι ανεξάρτητες σελίδες της αφιέρωσης παραμένουν διαθέσιμες.
- Η προαιρετική κατάταξη διαθέτει επαλήθευση γύρων, Top 10, φίλτρα, CSV/JSON και απόσυρση αποτελέσματος. Η συμμετοχή «Άνθρωπος», «Με υποστήριξη AI» ή «AI Agent» είναι αυτοδηλωμένη. Εργαλεία AI που χειρίζονται browser μπορούν να δοκιμάσουν τα κοινά χειριστήρια. Το εξειδικευμένο δημόσιο Agent API και τα SDK ανήκουν στον μελλοντικό σχεδιασμό.

[Οπτική καθοδήγηση](docs/screenshots/v1.0.1/guidance-complete.png) · [Οδηγός σε fullscreen](docs/screenshots/v1.0.1/fullscreen-guide.png) · [Ενσωματωμένη αφιέρωση](docs/screenshots/v1.0.1/dedication-el.png)

## Εγκατάσταση, παιχνίδι και δοκιμές

1. Κατέβασε το [ZIP εγκατάστασης cPanel](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/download/v1.0.1/SEISMORADIO-PYTHAGORAS-v1.0.1-cPanel-Install.zip).
2. Για καθαρή αναβάθμιση, κράτησε αντίγραφο της προηγούμενης εγκατάστασης και ακολούθησε τις οδηγίες εγκατάστασης και επαναφοράς. Αποσυμπίεσε στον τελικό φάκελο με τα κρυφά αρχεία και έλεγξε το `health.html?lang=el`.
3. Η κοινή κατάταξη χρειάζεται PHP 8.1+ 64-bit. Το τελικό ZIP δοκιμάστηκε με Apache και PHP 8.3.6-FPM. Η μουσική και το προσωπικό παιχνίδι λειτουργούν σε στατική φιλοξενία.

[Εγκατάσταση EL](INSTALL-cPanel.el.md) · [Installation EN](INSTALL-cPanel.en.md) · [Διαχείριση](docs/ADMIN-EL.md) · [Πώς παίζεται](docs/GUIDE-EL.md) · [Για AI Agents](docs/AGENTS-EL.md) · [Μελλοντικές δυνατότητες](docs/FUTURE-EL.md) · [Κατάταξη](docs/RANKING-EL.md)

[Αναφορά QA και περιορισμοί](docs/QA-v1.0.1.el.md) · [QA EN](docs/QA-v1.0.1.en.md) · [Changelog](CHANGELOG.md) · [Πηγές δεδομένων](docs/DATA.md) · [Επιστημονική τεκμηρίωση](docs/RESEARCH-EL.md)

## Αφιέρωση και άδειες

[Αφιέρωση](https://pythagoras.dos.gr/dedication/) · [Dedication](https://pythagoras.dos.gr/en/dedication/)

**Ιδέα & δημιουργία: Λυκούργος Κεκεμπάνος | Lyk.Gr — Με τη συνδρομή GPT.**\
**(ↄ) Copyleft 2026–27 — AGPL v3 / CC BY-SA 4.0**

[Άδεια κώδικα AGPL v3](LICENSE) · [Άδεια πρωτότυπου περιεχομένου CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · [Πηγές και άδειες τρίτων](docs/ASSETS.md) · [dOs.Gr](https://dos.gr/) · [Lyk.Gr](https://lyk.gr/)

[Atlas Earth · οδηγός](docs/ATLAS-EARTH-EL.md) · [Atlas Earth guide](docs/ATLAS-EARTH-EN.md)

[Αυτόνομη λειτουργία](docs/OFFLINE-EL.md) · [Offline use](docs/OFFLINE-EN.md)


## Citation / Βιβλιογραφική αναφορά

[![Zenodo Version DOI (v2.0.0-archive.1)](https://zenodo.org/badge/DOI/10.5281/zenodo.25023556.svg)](https://doi.org/10.5281/zenodo.25023556)
[![Zenodo Concept DOI (all versions)](https://zenodo.org/badge/DOI/10.5281/zenodo.24962170.svg)](https://doi.org/10.5281/zenodo.24962170)

Για παραπομπή σε συγκεκριμένη αρχειακή έκδοση, χρησιμοποίησε το DOI της έκδοσης που χρησιμοποίησες. Το [Version DOI](https://doi.org/10.5281/zenodo.25023556) αντιστοιχεί στην έκδοση `v2.0.0-archive.1`. Το [Concept DOI](https://doi.org/10.5281/zenodo.24962170) καλύπτει όλες τις αρχειακές εκδόσεις. [Εγγραφή στο Zenodo](https://zenodo.org/records/25023556) · [CITATION.cff](CITATION.cff).

### Archival & Preservation / Αρχειοθέτηση

Versions ending in `-archive.1` are documented archival source variants with original neutral support icons. Each ZIP contains the original release, commit, and per-file checksums in `ARCHIVAL-VARIANT.md`.

Οι εκδόσεις με κατάληξη `-archive.1` είναι τεκμηριωμένα αρχειακά αντίγραφα με ουδέτερα γραφικά υποστήριξης. Το αρχικό release, το commit και τα αποτυπώματα ανά αρχείο περιγράφονται στο `ARCHIVAL-VARIANT.md`.

- [v1.0.0](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v1.0.0) · [v1.0.0-archive.1 — 10.5281/zenodo.24962171](https://doi.org/10.5281/zenodo.24962171)
- [v1.0.1](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v1.0.1) · [v1.0.1-archive.1 — 10.5281/zenodo.24962251](https://doi.org/10.5281/zenodo.24962251)
- [v2.0.0](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v2.0.0) · [v2.0.0-archive.1 — 10.5281/zenodo.25023556](https://doi.org/10.5281/zenodo.25023556)

Η `v2.0.0-archive.1` είναι η τεκμηριωμένη αρχειακή παραλλαγή του πηγαίου κώδικα της επίσημης έκδοσης [v2.0.0](https://github.com/dosgr/SEISMORADIO-PYTHAGORAS/releases/tag/v2.0.0) στο GitHub. Χρησιμοποιεί ουδέτερα εικονίδια υποστήριξης και παραλείπει τους συνδέσμους και τους κωδικούς QR για πληρωμές. Οι διαφορές περιγράφονται στο `ARCHIVAL-VARIANT.md`.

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
