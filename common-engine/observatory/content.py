from pathlib import Path
import json,re
from html import escape as h

root=Path.cwd()
inventory=json.loads(Path('observatory/Music-Catalogue.json').read_text())
descriptions={
'amb ient':('Ήπια, αργή ατμόσφαιρα.','Soft, slow atmosphere.'),
'symphony':('Ορχηστρικό, κινηματογραφικό ύφος.','Cinematic orchestral textures.'),
'space':('Ηλεκτρονικά στρώματα και παλμοί.','Electronic layers and pulses.'),
'traditional':('Έμπνευση από ελληνικές παραδόσεις.','Inspired by Greek traditions.'),
'bouzouki':('Πενιές και ελληνικά ηχοχρώματα.','Greek plucked-string colours.'),
'ancient':('Σύγχρονη σπουδή με αρχαιοελληνική έμπνευση.','A modern study with ancient Greek inspiration.'),
'greekFolk':('Ορχηστρικές παραλλαγές λαϊκών ρυθμών.','Orchestral variations on folk rhythms.'),
'oriental':('Ισοκράτημα και ανατολικά τονικά περιγράμματα.','Drones and eastern modal contours.'),
'celtic':('Χορευτικά μοτίβα με κέλτικη έμπνευση.','Celtic-inspired dance patterns.'),
'chamber':('Μικρά σύνολα και αντιφωνίες.','Small ensembles and answering lines.'),
'jazz':('Συγκοπές και swing μικρού συνόλου.','Small-ensemble syncopation and swing.'),
'blues':('Κυκλική φόρμα δώδεκα μέτρων.','A recurring twelve-bar form.'),
'rock':('Επαναλαμβανόμενα ριφ και αλλαγές μέτρου.','Riffs and changing metres.'),
'world':('Μεταβαλλόμενα όργανα και τονικές παλέτες.','Changing instruments and modal palettes.'),
'chimes':('Αραιές κρούσεις και διαφορετικά υλικά μελωδών.','Sparse strikes in contrasting chime materials.'),
'meditation':('Εξελισσόμενοι συντονισμοί, παύσεις και ηχοτοπία.','Evolving resonances, pauses and soundscapes.'),
'earth':('Ήπιες μελωδικές φράσεις με φυσικά τοπία.','Gentle melodic phrases with nature-inspired textures.'),
'sleep':('Απαλή έναρξη και αραιές, χαμηλές φωνές.','Gentle attacks and sparse low voices.'),
'focus':('Επαναληπτικός μουσικός παλμός με βροχή.','A steady musical pulse with rain.'),
'laboratory':('Εναλλαγές μικροτονικών βαθμίδων.','Alternating microtonal pitch sets.'),
'universal':('Διαδοχικές ενότητες με διαφορετική ενορχήστρωση.','Successive sections with different orchestration.'),
'bambooHarmony':('Ξύλινες και μπαμπού κρούσεις.','Wooden and bamboo strikes.'),
'tibetanResonance':('Μπολ συντονισμού και διατηρούμενες νότες.','Resonant bowls and sustained notes.'),
'crystalDreams':('Διαυγείς γυάλινοι και κρυστάλλινοι συντονισμοί.','Clear glass and crystal resonances.'),
'seismicHandpan':('Ήπιες μελωδικές κρούσεις χειροπάνου.','Gentle melodic handpan strikes.'),
'japaneseZen':('Συνθετικές σπουδές αυλού και κότο.','Synthesized flute and koto studies.'),
'earthMeditation':('Βαθιές φωνές, παύσεις και φυσική ατμόσφαιρα.','Low voices, pauses and naturalistic ambience.'),
'cosmicMeditation':('Διαστημικές υφές και αργοί συντονισμοί.','Space textures and slow resonances.'),
'earthNature':('Υφές νερού, αέρα και φυσικού περιβάλλοντος.','Water, air and outdoor textures.'),
'oceanMeditation':('Παράκτιo ηχοτοπίο και αργές νότες.','Shore ambience and slow notes.'),
'forestHarmony':('Δασικό ηχοτοπίο και ήπιες ανταποκρίσεις.','Forest soundscape and gentle answering phrases.'),
'rainMeditation':('Βροχή και παρατεταμένοι συντονισμοί.','Rain and sustained resonances.'),
'ancientSerenity':('Ήπιοι σύγχρονοι συνδυασμοί με αρχαία έμπνευση.','Gentle modern combinations with ancient inspiration.'),
'celestialHarp':('Άρπες και φωτεινές μελωδικές απαντήσεις.','Harps and luminous melodic answers.'),
'cosmicBells':('Αραιές καμπάνες σε διαστημικό τοπίο.','Sparse bells in a cosmic soundscape.'),
'infiniteResonance':('Διαδοχικοί συντονισμοί και συνηχήσεις.','Successive resonances and sustained harmonies.'),
}
descriptions['ambient']=descriptions.pop('amb ient')
headings={
 'channels':('36 κανάλια της Infinite Orchestra','36 Infinite Orchestra channels'),
 'classic':('5 αυθεντικά κανάλια της Classic','5 original Classic channels'),
 'relax':('20 κανάλια Χαλάρωσης & Γαλήνης','20 Relaxation & Serenity channels'),
 'models':('29 συνθετικά όργανα και ηχοχρώματα','29 synthesized instruments and timbres'),
 'samples':('23 φωνές από τοπικά δείγματα','23 locally sampled voices'),
 'scenes':('15 συνθετικά ηχοτοπία','15 synthesized soundscapes'),
 'tones':('Κλίμακες, δρόμοι, συστήματα και κουρδίσματα','Scales, modes, pitch systems and tunings'),
 'rhythm':('Ρυθμοί και 22 ομαδοποιήσεις μέτρων','Rhythms and 22 metre groupings'),
 'programs':('Προγράμματα μουσικής εκτέλεσης','Musical performance programmes')}
notes=[
('engines','♫',('Infinite Orchestra ∞ και Classic Engine v2','Infinite Orchestra ∞ and Classic Engine v2'),
('Η Infinite Orchestra v3 είναι προεπιλεγμένη για νέους επισκέπτες. Συνδυάζει 36 κανάλια, 29 συνθετικά όργανα, 23 φωνές τοπικών δειγμάτων, 15 ηχοτοπία και 22 ομαδοποιήσεις μέτρων. Από τον ίδιο player επιλέγεις την Classic Engine v2, με τον αρχικό συνθέτη, τα δείγματα και τα πέντε κλασικά κανάλια. Η επιλογή αποθηκεύεται στη συσκευή.',
 'Infinite Orchestra v3 is the default for new listeners. It combines 36 channels, 29 synthesized instruments, 23 sampled voices, 15 soundscapes and 22 metre groupings. The same player can switch to Classic Engine v2, which uses the original composer, samples and five original channels. The choice is saved on the device.')),
('universal-details','∞',('Universal Orchestra ∞','Universal Orchestra ∞'),
('Μια κατευθυνόμενη ακολουθία ενοτήτων επιτρέπει αλλαγές ύφους, κλίμακας, κουρδίσματος, μέτρου, φωνών και ατμόσφαιρας. Κάθε ενότητα αναπτύσσει μουσικά μοτίβα. Οι μεταβάσεις κρατούν κοινές μουσικές αναφορές και αλλάζουν σταδιακά την υφή. Η σύνθεση δημιουργείται στον browser.',
 'A directed sequence of sections changes style, scale, tuning, metre, voices and atmosphere. Each section develops motifs. Transitions retain musical reference points and change the texture gradually. The browser generates the composition.')),
('serenity-details','≈',('Απέραντη Γαλήνη ∞ και ηχοτοπία','Infinite Serenity ∞ and soundscapes'),
('Η Απέραντη Γαλήνη αλλάζει παλέτες, διαστήματα, κουρδίσματα, συνηχήσεις και παύσεις ανά μουσική ενότητα. Στα κανάλια Χαλάρωσης & Γαλήνης υπάρχουν μεταλλικοί, ξύλινοι, γυάλινοι, κρυστάλλινοι και μπαμπού μελωδοί, μπολ, handpan, καμπάνες και ατμοσφαιρικά ηχοχρώματα. Βροχή, νερό, άνεμος, δάσος και θάλασσα συντίθενται δυναμικά. Ο κατάλογος ξεχωρίζει τη σύνθεση από τις φωνές που χρησιμοποιούν δείγματα.',
 'Infinite Serenity changes palettes, intervals, tunings, resonances and rests by musical section. Relaxation & Serenity includes metal, wood, glass, crystal and bamboo chimes, bowls, handpan, bells and atmospheric timbres. Rain, water, wind, forest and ocean textures are synthesized dynamically. The catalogue distinguishes synthesis from sampled voices.')),
('personal-music','◉',('Σεισμογραφία, μνήμη και προσωπική μουσική','Seismograms, memory and personal music'),
('Οι πραγματικές κυματομορφές αναλύονται σε ενέργεια, φασματική φωτεινότητα, μεταβολές, παλμό και τάση. Η σύνθεση χρησιμοποιεί αυτά τα στοιχεία μαζί με μνήμη μοτίβων, ρυθμικούς κανόνες και σπόρο ελεγχόμενης τυχαιότητας. Η μουσική εξελίσσεται ανεξάρτητα ανά συνεδρία. Ίδια μηχανή, κατάσταση, παράμετροι και είσοδοι αναπαράγουν την παρτιτούρα. Τα αρχεία τεκμηρίων επιτρέπουν έλεγχο miniSEED και SHA‑256.',
 'Real waveforms are analysed for energy, spectral brightness, transients, pulse and trend. Composition combines those features with motif memory, rhythm rules and a controlled random seed. Music evolves independently per session. The same engine, state, parameters and inputs reproduce the score. Evidence exports allow miniSEED and SHA‑256 verification.')),
('offline-discovery','↧',('Offline και ιστορική βιβλιοθήκη','Offline and the historical library'),
('Η Αυτόματη λειτουργία χρησιμοποιεί πρόσφατες, αποθηκευμένες ή ιστορικές κυματομορφές ανάλογα με τη διαθεσιμότητα. Η Προετοιμασία για χρήση χωρίς Internet στις Ρυθμίσεις αποθηκεύει την εφαρμογή. Η βιβλιοθήκη έχει 2.462 παράθυρα 30 δευτερολέπτων από 16 σταθμούς, 1.006 ελληνικά και 1.456 διεθνή, περίπου 6,11 MiB. Είναι παράθυρα κυματομορφών και μπορεί να προέρχονται από το ίδιο γεγονός. Η γεννήτρια συνεχίζει να συνθέτει από αυτά.',
 'Automatic mode uses recent, saved or historical waveforms according to availability. Prepare for Offline Use in Settings saves the app. The library contains 2,462 thirty-second windows from 16 stations, 1,006 from Greece and 1,456 worldwide, about 6.11 MiB. Multiple windows can describe the same event. The engine continues composing from them.')),
('night-discovery','◐',('Νυχτερινή ακρόαση και χρονοδιακόπτης','Night listening and sleep timer'),
('Η νυχτερινή προβολή περιορίζει την κινούμενη απεικόνιση. Ρύθμισε χρονοδιακόπτη ύπνου για να τερματιστεί η αναπαραγωγή μετά το διάστημα που επιλέγεις. Η συμπεριφορά με κλειδωμένη οθόνη εξαρτάται από τη συσκευή.',
 'Night mode reduces animated visuals. Set the sleep timer to stop playback after the interval you choose. Playback on a locked screen depends on the device.')),
('voyage-music','△',('Πυθαγόρας, γεωμετρία και μουσικό παιχνίδι','Pythagoras, geometry and musical play'),
('Η σχέση μουσικών διαστημάτων με λόγους συχνοτήτων έχει αρχαίες ρίζες. Τα σύγχρονα μουσικά συστήματα και η αλγοριθμική γεωμετρία εδώ αποτελούν ξεχωριστή υλοποίηση. Η πραγματική παρτιτούρα καθορίζει ποιοι φθόγγοι και σχέσεις μετατρέπονται σε σχήματα. Άλλα κουρδίσματα και μικροτονικές βαθμίδες αλλάζουν το υλικό της πρόκλησης. Η Οδύσσεια έχει προσωπική πρόοδο, το Infinity διαδοχικά επίπεδα και η Ζωντανή Γεωμετρία ακολουθεί την παρτιτούρα. Ο αυτόματος πιλότος προβάλλει λύσεις, η Δημιουργία επιτρέπει εξαγωγή έργων και άνθρωποι ή AI agents μπορούν να χρησιμοποιούν τη συνηθισμένη διεπαφή. Το προσωπικό παιχνίδι λειτουργεί Offline. Η δημόσια κατάταξη απαιτεί σύνδεση.',
 'Musical intervals as frequency ratios have ancient roots. The modern tuning systems and algorithmic geometry are a separate implementation. The actual score determines which notes and relationships become shapes. Different tunings and microtonal degrees change challenge material. Odyssey keeps personal progress, Infinity provides successive levels, and Living Geometry follows the score. Autopilot shows solutions, Creation exports artwork, and people or AI agents can use the regular interface. Personal play works offline. Public ranking requires a connection.')),
]
education=[
('Τι καταγράφουμε;','What is recorded?','Ο σεισμός είναι εδαφική δόνηση από απότομη απελευθέρωση ενέργειας. Συνήθως η ρήξη αρχίζει στην εστία. Το επίκεντρο είναι το σημείο στην επιφάνεια από πάνω και το βάθος είναι η κατακόρυφη απόσταση ως την εστία. Οι σεισμογράφοι καταγράφουν την κίνηση του εδάφους στον χρόνο. Η κυματομορφή είναι το καταγεγραμμένο σήμα.',
 'An earthquake is shaking caused by a sudden release of energy. Rupture commonly starts at the focus. The epicentre is the point at the surface above it and depth is the vertical distance to the focus. Seismographs record how the ground moves over time. The waveform is the recorded signal.'),
('Μέγεθος, ένταση και αναθεωρήσεις','Magnitude, intensity and revisions','Το σεισμικό μέγεθος εκτιμά το μέγεθος στην πηγή. Η ένταση περιγράφει τη δόνηση και τις επιπτώσεις σε συγκεκριμένη θέση. Μετασεισμοί είναι επόμενοι σεισμοί στην περιοχή της κύριας ρήξης. Νέες μετρήσεις από περισσότερους σταθμούς μπορούν να αναθεωρήσουν θέση, βάθος και μέγεθος.',
 'Magnitude estimates earthquake size at its source. Intensity describes shaking and effects at a particular location. Aftershocks are subsequent earthquakes in the area of the main rupture. New observations from additional stations can revise location, depth and magnitude.'),
('Γιατί Ελλάδα και Μεσόγειος;','Why Greece and the Mediterranean?','Οι τεκτονικές πλάκες είναι μεγάλα τμήματα της λιθόσφαιρας που κινούνται. Στο Ελληνικό Τόξο η αφρικανική πλάκα βυθίζεται κάτω από την περιοχή του Αιγαίου. Η σύγκλιση και η παραμόρφωση συνδέονται με τη σεισμικότητα της Ανατολικής Μεσογείου. Ο Ειρηνικός περιβάλλεται από πολλές ενεργές ζώνες, γνωστές συλλογικά ως Δαχτυλίδι της Φωτιάς. Σεισμοί εμφανίζονται επίσης στο εσωτερικό πλακών.',
 'Tectonic plates are large, moving pieces of the lithosphere. At the Hellenic Arc the African plate subducts beneath the Aegean region. Convergence and deformation are associated with eastern Mediterranean seismicity. The Pacific is surrounded by active zones collectively known as the Ring of Fire. Earthquakes also occur within plates.'),
('Πώς διαβάζουμε τον χάρτη;','How should I read the map?','Ο χάρτης έχει ενημερωτικό και εκπαιδευτικό χαρακτήρα. Αφορά δημοσιευμένες εκτιμήσεις, με πιθανή καθυστέρηση και αναθεωρήσεις. Μια μεγάλη καταγραφή από μόνη της δεν προβλέπει νέο σεισμό. Για οδηγίες προστασίας, έγκαιρες ειδοποιήσεις, τσουνάμι και επίσημες εκτιμήσεις κινδύνου ακολουθούμε τους αρμόδιους φορείς.',
 'The map is for information and education. It shows published estimates, which may be delayed or revised. A large recorded event alone does not predict another earthquake. For protection guidance, early warnings, tsunami alerts and official risk assessments, follow the relevant authorities.')]
tonenames={
 'major':('Μείζων','Major'),'minor':('Ελάσσων','Minor'),'dorian':('Δώριος','Dorian'),'phrygian':('Φρύγιος','Phrygian'),
 'mixolydian':('Μιξολύδιος','Mixolydian'),'lydian':('Λύδιος','Lydian'),'hijaz':('Χιτζάζ','Hijaz'),
 'ousak':('Ουσάκ','Ousak'),'sabah':('Σαμπάχ','Sabah'),'rast':('Ραστ','Rast'),'niavent':('Νιαβέντ','Niavent'),
 'segah':('Σεγκιάχ','Segah'),'zor':('Ζορ','Zor'),'equal':('Ίσος συγκερασμός','Equal temperament'),
 'pythagorean':('Πυθαγόρειο κούρδισμα','Pythagorean tuning'),'fiveLimit':('Καθαρό κούρδισμα ορίου 5','Five-limit just intonation'),
 'stepped19':('19 ίσες διαιρέσεις','19 equal divisions'),'stepped24':('24 ίσες διαιρέσεις','24 equal divisions'),
 'stepped31':('31 ίσες διαιρέσεις','31 equal divisions')}
tonenames.update(json.loads(Path('observatory/tone-locales.json').read_text()))
def name(id,i):
    fallback=re.sub(r'([a-z])([A-Z])',r'\1 \2',id).capitalize()
    return tonenames.get(id,(fallback,fallback))[i]
def card(id, icon, title, inside):
    return f'<details id="{id}" class="discovery-card"><summary><span aria-hidden="true" class="reading-icon">{icon}</span><span>{h(title)}</span></summary><div class="reading-body">{inside}</div></details>'
def table(headers, rows):
    return '<div class="catalogue-scroll" tabindex="0"><table><thead><tr>'+''.join(f'<th scope="col">{h(str(c))}</th>' for c in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{h(str(c))}</td>' for c in row)+'</tr>' for row in rows)+'</tbody></table></div>'
def catalogue(i):
    identifier='el' if i==0 else 'en'
    channels=inventory['channels']
    out=[]
    for category in ['classic','channels','relax']:
        rows=[]
        for key,x in channels.items():
            if category=='classic' and x['category']!='original':continue
            if category=='relax' and x['category']!='relax':continue
            rows.append((x['el'],x['en'],descriptions[key][i]))
        out.append(card('catalogue-'+category,'♫',headings[category][i],table(('Ελληνικά','English',('Χαρακτήρας','Character')[i]),rows)))
    for category, data in [('models','modelNames'),('samples','instrumentNames'),('scenes','sceneNames')]:
        out.append(card('catalogue-'+category,'≈',headings[category][i],table(('Ελληνικά','English'),inventory[data].values())))
    sets=([(key,name(key,i),', '.join(map(str,row['semitones']))) for key,row in inventory['legacyPitch'].items() if row['active']]+
          [(key,name(key,i),', '.join(map(str,row))) for key,row in inventory['pitchSets'].items()]+
          [(key,name(key,i),', '.join(map(str,row))) for key,row in inventory['tunings'].items()])
    out.append(card('catalogue-tones','♪',headings['tones'][i],'<p>'+('Οι συλλογές Classic δηλώνονται σε ημιτόνια, οι διευρυμένες σε cents. Οι δρόμοι είναι υλοποιημένες συνθετικές προσεγγίσεις.', 'Classic collections list semitone steps. Expanded pitch sets and tuning offsets use cents. Named modes are implemented compositional approximations.')[i]+'</p>'+table(('ID',('Ονομασία','Name')[i],('Βαθμίδες','Steps')[i]),sets)))
    metres=[]
    for meter in inventory['rhythmMeters']:
        total=sum(meter);den=4 if all(x==1 for x in meter) else 8
        shown=' + '.join(str(int(x if den==4 else x*2)) for x in meter)
        metres.append((f'{round(total if den==4 else total*2)}/{den}',shown))
    out.append(card('catalogue-rhythm','≋',headings['rhythm'][i],'<p>'+('Παράγονται χορευτικά μέτρα, ισοκράτημα, παλμοί, swing, μπλουζ δώδεκα μέτρων, ριφ και ostinato.','The engine generates dance metres, drones, pulses, swing, twelve-bar blues, riffs and ostinatos.')[i]+'</p>'+table((('Μέτρο','Metre')[i],('Ομάδες','Groups')[i]),metres)))
    programs=[
      ('Η κανονική ενορχήστρωση του καναλιού.','The channel’s normal arrangement.'),
      ('Αραιές κρούσεις και συντονιστές ανέμου.','Sparse strikes and wind resonators.'),
      ('Αραιότερη, πιο ήπια υφή και μακρύτερες διάρκειες.','Sparser, softer textures and longer durations.'),
      ('Χαμηλότερη δυναμική και ήχοι ακτής.','Lower dynamics and shore textures.'),
      ('Ήπια, σταθερή ροή με βροχή.','Gentle, steady flow with rain.')]
    out.append(card('catalogue-programs','↗',headings['programs'][i],table(('Ελληνικά','English',('Χαρακτήρας','Character')[i]),[(row['el'],row['en'],programs[j][i]) for j,row in enumerate(inventory['programs'].values())])))
    return ''.join(out)

def updatedEducation(i):
    summary=('🌍 Σεισμοί στην Ελλάδα και στον κόσμο','🌍 Earthquakes in Greece and Worldwide')[i]
    sources=[
      ('Γεωδυναμικό Ινστιτούτο','NOA Geodynamic Institute','https://bbnet.gein.noa.gr/bbnet2/index/'+('gr','en')[i]+'/1'),
      ('Επίσημες οδηγίες αντισεισμικής προστασίας','Official earthquake protection guidance','https://civilprotection.gov.gr/'+('','en/')[i]+'odigies-prostasias/seismoi'),
      ('ΟΑΣΠ','EPPO','https://oasp.gr/'),('EMSC SeismicPortal','EMSC SeismicPortal','https://www.seismicportal.eu/'),
      ('USGS','USGS','https://earthquake.usgs.gov/earthquakes/map/')]
    educational=''.join(f'<h3>{h(row[i])}</h3><p>{h(row[i+2])}</p>' for row in education)
    links='<ul>'+''.join(f'<li><a href="{url}" target="_blank" rel="noopener noreferrer">{text}</a></li>' for row in sources for url,text in [(row[2],row[i])])+'</ul>'
    title=('Καταγραφές και επίσημες πηγές','Recordings and official sources')[i]
    short=('Ο χάρτης ενημερώνεται όταν ανοίγεις την ενότητα. Τα σεισμικά γεγονότα του χάρτη και οι κυματομορφές που χρησιμοποιεί η μουσική έχουν διαφορετικό ρόλο.',
           'The map updates when you open this section. Map events and the waveforms used in the music serve different purposes.')[i]
    return summary, f'<p>{short}</p><details class="quake-education"><summary>{title}</summary>{educational}{links}</details>'

for folder in ['radio','pythagoras']:
    if folder=='pythagoras':
        p=root/folder/'src/words.json';strings=json.loads(p.read_text())
        strings['channelsTitle']=['Μουσικά κανάλια και όργανα','Music channels and instruments']
        for k,v in strings.items():
            if isinstance(v,list):strings[k]=[str(x).replace('Τα πέντε μουσικά κανάλια','Μουσικά κανάλια').replace('The five music channels','Music channels') for x in v]
        p.write_text(json.dumps(strings,ensure_ascii=False,indent=2)+'\n')
    for i,filename in enumerate(['index.html','en/index.html']):
        p=root/folder/filename;source=p.read_text()
        title,body=updatedEducation(i)
        source=re.sub(r'(<details id="greece-seismology">).*?</details>',lambda m:m[1]+f'<summary>{title}</summary><div data-observatory-copy>{body}</div></details>',source,flags=re.S)
        source=re.sub(r'(<a href="#greece-seismology">).*?</a>',lambda m:m[1]+title+'</a>',source)
        if folder=='pythagoras':
            source=re.sub(r'<details id="channels">.*?</details>',card('channels','♫',headings['channels'][i],catalogue(i)),source,count=1,flags=re.S)
            pivot='</div><div class="reading-column">'
            relevant=[row for row in notes if row[0]!='voyage-music']
            additions=[card(key,icon,names[i],f'<p>{h(text[i])}</p>') for key,icon,names,text in relevant]
            source=source.replace(pivot,''.join(additions[:3])+pivot+''.join(additions[3:]),1)
            key,icon,names,text=notes[-1]
            source=source.replace('<details id="pythagoras">',card(key,icon,names[i],f'<p>{h(text[i])}</p>')+'<details id="pythagoras">',1)
        else:
            title2=('Ανακάλυψε την εφαρμογή','Explore the application')[i]
            source=source.replace('<section class="reading"',f'<h2 id="reading-title">{title2}</h2><section class="reading"',1)
            pivot='<details id="about">'
            additions=card('channels','♫',('Μουσικός κατάλογος','Music catalogue')[i],catalogue(i))
            additions+=''.join(card(key,icon,names[i],f'<p>{h(text[i])}</p>') for key,icon,names,text in notes if key!='voyage-music')
            source=source.replace(pivot,additions+pivot,1)
        relative='./' if i==0 else '../'
        newCss=f'<link rel="stylesheet" href="{relative}vendor/leaflet/leaflet.css"><link rel="stylesheet" href="{relative}src/project/observatory.css">'
        source=source.replace('</head>',newCss+'\n</head>',1)
        p.write_text(source)
    p=root/folder/'src/project/information-locales.mjs'
    locale=json.loads(p.read_text().split('export default ',1)[1].strip().rstrip(';'))
    for i,tag in enumerate(['el','en']):
        title,body=updatedEducation(i)
        locale[tag]['details'].pop('greece-seismology',None)
        locale[tag]['links']['greece-seismology']=title
        menuTitle=headings['channels'][i] if folder=='pythagoras' else ('Μουσικός κατάλογος','Music catalogue')[i]
        cards={'channels':card('channels','♫',menuTitle,catalogue(i))}
        cards.update({key:card(key,icon,names[i],f'<p>{h(text[i])}</p>') for key,icon,names,text in notes if key!='voyage-music' or folder=='pythagoras'})
        (root/folder/f'docs/observatory-content-{tag}.json').write_text(json.dumps({'title':title,'body':body,'cards':cards},ensure_ascii=False))
    p.write_text('// SPDX-License-Identifier: AGPL-3.0-only\nexport default '+json.dumps(locale,ensure_ascii=False,indent=2)+';\n')
