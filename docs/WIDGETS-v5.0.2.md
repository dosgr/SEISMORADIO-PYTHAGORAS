# GAIA SDK ∞ · Widgets · v5.0.2

[Δημιουργία / Builder](https://pythagoras.dos.gr/widgets/?lang=el) · [English builder](https://pythagoras.dos.gr/widgets/?lang=en) · [Παραδείγματα / Examples](https://pythagoras.dos.gr/widgets/examples.html)

## Ελληνικά

Χρησιμοποίησε σελίδα HTTPS. Επίλεξε τύπο, γλώσσα και διαθέσιμες ρυθμίσεις στον Builder. Αντίγραψε ολόκληρη την έξοδο HTML. Αν το CMS αφαιρεί τα script, επίλεξε iframe. Η πολιτική της σελίδας σου πρέπει να επιτρέπει το pythagoras.dos.gr ως πηγή πλαισίων και, για το Web Component, ως πηγή script. Για δική σου εγκατάσταση χρησιμοποίησε τον Builder της εγκατάστασής σου.

Το Sticker είναι σύνδεσμος. Το Seismic εμφανίζει αυτόματα τους σταθμούς, ακόμη και από το αρχείο όταν λείπουν πρόσφατα δεδομένα. Έλεγξε τη χρονική σήμανση και τη διαθεσιμότητα. Τα δέκα μουσικά widgets περιμένουν πάτημα PLAY. Επιβεβαίωσε παύση και συνέχιση. Οι AI φωνές είναι προαιρετικές. Η προτίμηση μπορεί να διαφέρει μέσα σε πλαίσια λόγω απομόνωσης αποθηκευτικού χώρου από τον browser.

## English

Use an HTTPS host. Choose the type, language and available options in the Builder. Paste the complete generated HTML. Choose iframe if your editor removes scripts. Allow the widget origin in the parent frame policy and allow its script for the custom element. Self-hosters should use their own installation’s Builder.

Sticker links to the app. Seismic starts without audio and can use historical records. Read station timestamps and availability before interpreting the feed. Press PLAY in each musical widget, then check pause and resume. AI Voices is opt-in. Browser storage partitioning may separate embedded preferences from the main site.

## Existing markup / Υφιστάμενη σύνταξη

```html
<iframe title="Mini Radio" loading="lazy" src="https://pythagoras.dos.gr/widgets/radio.html?widget=mini&amp;channel=gaia-cats&amp;lock=1" width="320" height="245"></iframe>
<script defer src="https://pythagoras.dos.gr/widgets/gaia.js"></script>
<gaia-radio src="widgets/radio.html?widget=voices&amp;group=voices&amp;channel=gaia-choir&amp;lang=el" width="320" height="290"></gaia-radio>
```

[QA](../QA/genesis/v5.0.2/GENESIS-v5.0.2-Widget-Hotfix-Report.md) · [Εγκατάσταση / Install](GENESIS-v5.0.2.md) · CC BY-SA 4.0
