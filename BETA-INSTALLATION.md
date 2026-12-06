# Seismoradio Pythagoras ∞ v1.0.1-beta.1

1. Δημιουργήστε τον ξεχωριστό κατάλογο beta1 μέσα στο document root του pythagoras.dos.gr.
2. Ανεβάστε και αποσυμπιέστε **μέσα** στον φάκελο beta1. Το index.html πρέπει να βρίσκεται απευθείας στο beta1/index.html. Ενεργοποιήστε PHP 8.3 64-bit ως PHP-FPM, με τυπικό HTTPS και κανονική προώθηση του Authorization όπου μεσολαβεί proxy.
3. Ανοίξτε https://pythagoras.dos.gr/beta1/health.html?lang=el και ελέγξτε έκδοση 1.0.1-beta.1 και αποθήκευση outside-document-root. Την πρώτη φορά δημιουργείται αυτόματα ξεχωριστός ιδιωτικός φάκελος με όνομα από την απόλυτη διαδρομή εγκατάστασης. Αν ο έλεγχος δεν περάσει, διορθώστε τα δικαιώματα χρήστη PHP σύμφωνα με τον οδηγό διαχείρισης. Κρατήστε το rank/config.php του ZIP και μην αντιγράψετε ρύθμιση ή αποθήκη της επίσημης έκδοσης.
4. Ανοίξτε https://pythagoras.dos.gr/beta1/ για ελληνικά ή https://pythagoras.dos.gr/beta1/en/ για αγγλικά. Οι προτιμήσεις, η τοπική Οδύσσεια και τα διαπιστευτήρια συνδέονται με το μονοπάτι /beta1/. Η δοκιμαστική κατάταξη έχει δική της σεζόν. Δεν απαιτούνται SQL, MariaDB, Node.js, cron ή άλλη υπηρεσία.

Extract directly in the separate beta1 directory. Use PHP 8.3 64-bit and run the health check. With the shipped configuration the private store is keyed by the physical install path and created outside the document root. Keep production credentials and private storage separate. Beta pages advertise noindex.
