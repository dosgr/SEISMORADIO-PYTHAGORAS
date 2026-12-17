# SPDX-License-Identifier: AGPL-3.0-only
from pathlib import Path
import csv,statistics,json
header='## 7. Δοκιμή διάρκειας σε χωριστές συνεδρίες'
report=Path('GENESIS-Final-QA.md')
s=report.read_text().split(header)[0].rstrip()+'\n\n'+header+'''

**Εκκρεμεί το αδιάλειπτο δίωρο.** Μετά τις αποσυνδέσεις διατηρήθηκαν χωριστά και τα δύο πρωτογενή αρχεία της τελικής εφαρμογής. Δεν αθροίζουμε τους χρόνους για να πιστοποιήσουμε μία συνεχή δοκιμή. Ο οδηγός παρατήρησε πραγματική αναπαραγωγή σε Linux Chromium με αρχειακά δεδομένα, ελληνική Iris F1, Harmonia Christmas AI Songs και ενεργό Αυτόματο Πιλότο. Το ρολόι ήχου δεν επιταχύνθηκε. Ο service worker ήταν απενεργοποιημένος. Ο οδηγός διάβαζε την κατάσταση κάθε περίπου 10 s και αποθήκευε αμέσως κάθε εγγραφή. Το qa/endurance.csv χωρίζει τις σωζόμενες μετρήσεις σε παράθυρα περίπου πέντε λεπτών.

| Αρχείο στο qa/ | Δείγματα | Χρόνος παρατήρησης s | Τελευταία ένδειξη ήχου s | Κύκλοι | Σφάλματα | late / missed | Μέση CPU | Κορυφή RSS MiB | Καμβάς | Μηδενικά παράθυρα |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
'''
with open('qa/endurance.csv','w') as f:
 w=csv.writer(f);w.writerow('session block samples wall_s audio_clock_s cycles faults late missed meanCPU peakRSS_MiB canvas silent'.split())
 for p in ['interrupted-100min','continuous']:
  rows=[json.loads(l) for l in Path('qa/'+p+'.log').read_text().splitlines() if l.startswith('[')]
  def stats(rows):
   wall,cpu,ram,state=zip(*rows)
   playing,error,clock,generation,late,missing,signal,tree,title,nodes=zip(*state)
   return [len(rows),wall[-1],round(clock[-1],2),len(set(generation)),sum(not a or bool(b) for a,b in zip(playing,error)),max(late),max(missing),round(statistics.mean(cpu),2),max(ram),sum(tree),sum(x==0 for x in signal)]
  for i in range(0,len(rows),30):w.writerow([p,i//30+1,*stats(rows[i:i+30])])
  a=stats(rows)
  s+='| '+p+'.log | '+' | '.join(map(str,[*a[:5],str(a[5])+' / '+str(a[6]),str(a[7])+'%',*a[8:]]))+' |\n'
s+="""
Το finalsoak.log είναι δεύτερο αντίγραφο της πρώτης γραμμής. Τα long.log και initial-soak.log προέρχονται από προγενέστερες δοκιμές ανάπτυξης. Οι μετρήσεις των 256 δειγμάτων ανά παρατήρηση δεν αποκλείουν μικρές διακοπές ενδιάμεσα. Στη μεγαλύτερη συνεδρία η διάμεση RSS των πρώτων δέκα δειγμάτων ήταν 898 MiB και των τελευταίων 1.083,5 MiB. Η αύξηση χρειάζεται παρακολούθηση σε πραγματική συσκευή.

## 8. Εγκατάσταση στο test10 και παραλαβή

Το τελικό cPanel έχει το index.html και το .htaccess στη ρίζα. Μετά από πλήρες αντίγραφο ασφαλείας, αποσυμπίεσε μόνο το cPanel στον κενό φάκελο test10 του document root για το pythagoras.dos.gr. Χρησιμοποίησε ιδιωτική πρόσβαση έως την έγκριση. Επιβεβαίωσε ότι δεν προέκυψε δεύτερος ένθετος φάκελος. Έλεγξε πρώτα το /test10/build.json για genesis-500-final και στη συνέχεια το /test10/ και το /test10/en/. Για δοκιμή χωρίς ζωντανή πηγή πρόσθεσε ?recordings=archive&engine=harmonia&channel=gaia-christmas-songs. Προτίμησε ξεχωριστό προφίλ browser επειδή το test9 και το test10 έχουν κοινή προέλευση. Μη διαγράψεις δεδομένα άλλων εγκαταστάσεων. Στην τοπική προσομοίωση με κατάληξη test10/en/ (qa/test10.log) ενεργοποιήθηκε το Web Audio στο Christmas Jazz και ολοκληρώθηκε η αγγλική προεπισκόπηση. Οι εξωτερικές κλήσεις αποκλείστηκαν και το τοπικό HTTP δεν υποστήριζε PHP POST. Δεν έγινε καμία απομακρυσμένη εγκατάσταση.

Τα εννέα αρχικά παραδοτέα ανακτήθηκαν σε χωριστό κατάλογο και συγκρίθηκαν με SHA-256 και ταυτότητα αποθηκευμένου αντιγράφου (qa/download-first.log). Το εξωτερικό GENESIS-Final-SHA256SUMS.txt καλύπτει όλα τα άλλα παραδοτέα. Αποθήκευσε και δικό σου ανεξάρτητο αντίγραφο με τα αθροίσματα πριν από την εγκατάσταση.
"""
report.write_text(s)
