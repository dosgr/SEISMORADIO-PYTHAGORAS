# Data and verification / Δεδομένα και επαλήθευση

SEISMORADIO filters data for informational and artistic use. It synthesizes music from measured features. The waveform displayed in the station panel is sampled from the real, filtered waveform. The separate spectrum visualizer shows the musical output.

## Network selection

| Path | Use | Network attribution |
| --- | --- | --- |
| NOA/EIDA and EIDA network partners | Greek archival snapshot, with a larger publication offset for NOA | [HL](https://doi.org/10.7914/SN/HL) · [HT](https://doi.org/10.7914/SN/HT) · [NOA services](https://eida.gein.noa.gr/) |
| EarthScope FDSN and SeedLink | Greek and global snapshot, EarthScope browser WSS or shared native collector | [GSN IU](https://doi.org/10.7914/SN/IU) · [Terms and citation](https://www.earthscope.org/how-to-cite/) · [FDSN](https://service.earthscope.org/fdsnws/dataselect/1/) |
| EPOS France CL | Greek snapshot and shared native SeedLink | [CL](https://doi.org/10.15778/RESIF.CL) · [EPOS](https://seismology.epos-france.fr/real-time-seedlink/) |
| GEOFON and SCEDC | Secondary snapshot if the initial group does not meet the availability target | [GE](https://doi.org/10.14470/TR560404) · [CI](https://doi.org/10.7914/SN/CI) |
| ORFEUS | European data federation and EIDA directory for Greek and global research | [ORFEUS EIDA](https://orfeus-eu.org/data/eida/) |

Κάθε αναγνωριστικό NSLC αποδίδει δίκτυο, σταθμό, τοποθεσία και κανάλι. Η εφαρμογή ελέγχει συνεχόμενη κάλυψη ενός ημιανοικτού παραθύρου 30 δευτερολέπτων, συχνότητα, ταυτότητα, αντικρουόμενα δείγματα και μηδενικό σήμα. Ο κατάλογος προέρχεται από τον SEISMO και περιλαμβάνει εναλλακτικούς σταθμούς. Ένας φυσικός σταθμός εμφανίζεται μία φορά ανά δίκτυο και κωδικό σταθμού. Η ηλικία συγκρίνεται με το τέλος του παραθύρου UTC. Πρόσφατο είναι κάτω από 3 λεπτά. Καθυστερημένο είναι κάτω από 15 λεπτά. Μετά από γήρανση ή αποτυχία ανανέωσης, η σήμανση γίνεται προσωρινά αποθηκευμένο. Τα τεκμήρια που συνοδεύουν το site εμφανίζονται ως ιστορικά ανεξαρτήτως ηλικίας.

## Measurement method

The input instrument counts are detrended by a causal DC blocker at 0.045 Hz and low-pass filtered at 4 Hz. Features use relative log RMS, first-difference RMS divided by signal RMS, the 98th percentile of first-difference magnitude relative to RMS, normalized half-second autocorrelation and the log-energy ratio between the last and first thirds. The causal baseline stores up to 20 strictly earlier windows for each station. Fallback startup parameters are expressed in the implementation. Digital counts depend on the recording instrument and gain. Relative intensity is neither earthquake magnitude nor physical ground velocity.

## Evidence

Το αρχείο JSON περιλαμβάνει τα έως 48 τελευταία προγραμματισμένα μέτρα, την κατάσταση του συνθέτη πριν από κάθε μέτρο, τον σπόρο συνεδρίας, την έκδοση αλγορίθμου, τα bytes miniSEED ανά σταθμό, το παράθυρο UTC, τον χρόνο παραλαβής, URL, SHA‑256, τα αρχικά χαρακτηριστικά καθώς και την ιστορία του baseline. Όπου είναι διαθέσιμος, καταγράφεται και ο SHA‑256 της πλήρους ομαδικής απόκρισης του παρόχου. Τα bytes ανά σταθμό προκύπτουν από αρχικές εγγραφές miniSEED, χωρίς επανακωδικοποίηση. Το αρχείο επανεισάγεται από την ενότητα επαλήθευσης. Ο επαληθευτής ξαναυπολογίζει τις τιμές και τις νότες.

The evidence proves consistency with the embedded inputs and recorded musical state. It does not cryptographically authenticate the provider or the observer's clock. FDSN archive requests can be redownloaded independently. SeedLink is a streaming route, so the exact framed bytes may need to be retained or compared later against decoded archive counts. Floating-point functions may differ by browser and sampler playback, so bit-identical PCM is not a guarantee of Phase 2.

## Field recordings

See [field research](FIELD-RESEARCH.el.md) for recent recordings, exact FDSN probes and the Samos case. The packaged fallback includes data from the contributing networks as archived by NSF National Geophysical Facility / EarthScope Consortium (NSF award 2435260), NOA/EIDA and EPOS France. Credit and direct retrieval information appear in `data/archive/fixture-manifest.json` and the test manifests. [NOA terms](https://eida.gein.noa.gr/) · [EarthScope data-license policy](https://www.earthscope.org/data/) · [EPOS terms](https://ws.resif.fr/terms_of_services/).
