# Υποστήριξη / Optional support

Η ελληνική και η αγγλική σελίδα χρησιμοποιούν το ίδιο αρχείο `src/support-config.js`. Το αρχείο περιέχει τις δημόσιες ρυθμίσεις δωρεών της εγκατεστημένης Σεισμορουλέτας. Τα λογότυπα και QR βρίσκονται στον φάκελο `assets/support/`. Η εφαρμογή δεν δημιουργεί πληρωμές. Ο επισκέπτης ανοίγει τον επίσημο πάροχο, σαρώνει QR ή αντιγράφει τη δημόσια διεύθυνση Bitcoin.

| Ρύθμιση | Χρήση |
| --- | --- |
| `support: true` | Εμφανίζει Donate και την αναπτυσσόμενη ενότητα όταν υπάρχει τουλάχιστον μία έγκυρη ενεργή επιλογή. |
| `professional: true` | Εμφανίζει την κάρτα επαγγελματικών υπηρεσιών με σύνδεσμο προς dos.gr. |
| `bitcoin.enabled` | Ενεργοποιεί αντιγραφή της δημόσιας διεύθυνσης και προαιρετικό QR. |
| `revolut.enabled`, `paypal.enabled`, `facebook.enabled` | Ενεργοποιούν τον αντίστοιχο σύνδεσμο HTTPS και προαιρετικό QR. |

Η κυκλοφορία έχει ενεργά Bitcoin, Revolut και Facebook Subscription. Το **PayPal** έχει τον πραγματικό δημόσιο προορισμό και το QR, αλλά η ρύθμιση `paypal.enabled` είναι `false`. Για ενεργοποίηση, άλλαξε μόνο αυτή την τιμή σε `true`, αποθήκευσε και ανανέωσε τη σελίδα. Για αλλαγή διεύθυνσης χρησιμοποίησε εγκεκριμένο δημόσιο HTTPS URL του παρόχου. Αν αλλάξεις διεύθυνση Bitcoin ή URL, αντικατάστησε και το QR με το αντίστοιχο. Χρησιμοποίησε μόνο δημόσια στοιχεία. Ποτέ κλειδιά πορτοφολιού, κωδικούς λογαριασμού, διαπιστευτήρια ή στοιχεία API.

Both locales read the same public settings from `src/support-config.js`. Set `support` to `false` to hide donations, or disable a single method with its `enabled` flag. The production PayPal link and QR ship with `paypal.enabled: false`; switching it to `true` enables that method. If changing a public destination, update its matching QR. No payment is submitted by SEISMORADIO. Facebook performs the recurring billing on its own page.

Τα εμπορικά σήματα και λογότυπα ανήκουν στους αντίστοιχους δικαιούχους. [Σεισμορουλέτα](https://dos.gr/seismo/) · [Δημόσιες ρυθμίσεις δωρεών](https://dos.gr/seismo/donate-config.js).
