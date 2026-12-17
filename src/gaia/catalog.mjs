// SPDX-License-Identifier: AGPL-3.0-only
export const groups={voices:'Human Voices',animals:'Animal Symphony',birds:'Avian Orchestra',nature:'Nature Orchestra',grand:'Grand Orchestra'}
export const catalog={}
function add(group,ids,el,en,bases){
 const names=el.split('|'),english=en.split('|'),scores=bases.split(' ')
 ids.split(' ').forEach((key,i)=>{
  const id='gaia-'+key
  catalog[id]={id,group,i,el:names[i],en:english[i],base:scores[i%scores.length]}
 })
}
add('voices','soprano alto tenor baritone bass duet angels women men choir chant hellas epic opera calm lullaby',
'Σοπράνο|Άλτο|Τενόρος|Βαρύτονος|Μπάσο|Ντουέτο|Αγγελικές φωνές|Γυναικεία χορωδία|Ανδρική χορωδία|Μικτή χορωδία|Βυζαντινή έμπνευση|Αρχαία Ελλάδα|Επική χορωδία|Οπερατική σκηνή|Γαλήνιες φωνές|Νανούρισμα',
'Soprano|Alto|Tenor|Baritone|Bass|Duet|Angelic voices|Women’s choir|Men’s choir|Mixed choir|Byzantine inspiration|Ancient Greece|Epic choir|Opera stage|Quiet voices|Lullaby',
'chamber ancient jazz blues ancient celtic chimes chamber oriental symphony oriental ancient symphony chamber meditation sleep')
add('animals','dogs cats wolves lions tigers elephants horses whales dolphins frogs cicadas crickets',
'Σκύλοι|Γάτες|Λύκοι|Λιοντάρια|Τίγρεις|Ελέφαντες|Άλογα|Φάλαινες|Δελφίνια|Βάτραχοι|Τζιτζίκια|Γρύλοι',
'Dogs|Cats|Wolves|Lions|Tigers|Elephants|Horses|Whales|Dolphins|Frogs|Cicadas|Crickets',
'blues jazz ancient symphony oriental world celtic space laboratory world greekFolk chamber')
add('birds','nightingale canary parrot owl blackbird goldfinch dove swallow cuckoo robin lark tropical',
'Αηδόνια|Καναρίνια|Παπαγάλοι|Κουκουβάγιες|Κότσυφες|Καρδερίνες|Περιστέρια|Χελιδόνια|Κούκοι|Κοκκινολαίμηδες|Κορυδαλλοί|Τροπική χορωδία · μικτό',
'Nightingales|Canaries|Parrots|Owls|Blackbirds|Goldfinches|Doves|Swallows|Cuckoos|Robins|Larks|Tropical chorus · mixed',
'ancient jazz world space chamber celtic ambient greekFolk traditional chamber laboratory world')
add('nature','drizzle rain storm thunder sea swell surf breeze wind river brook falls forest summer mediterranean night rainforest mountain',
'Απαλή βροχή|Δυνατή βροχή|Καταιγίδα|Βροντές|Ήρεμη θάλασσα|Απαλά κύματα|Δυνατά κύματα|Απαλός άνεμος|Δυνατός άνεμος|Ποτάμι|Ρυάκι|Καταρράκτης|Δάσος|Ελληνικό καλοκαίρι|Μεσογειακή φύση|Νυχτερινή φύση|Τροπικό δάσος|Ορεινή φύση',
'Drizzle|Heavy rain|Storm|Thunder|Calm sea|Gentle waves|Breaking surf|Breeze|Strong wind|River|Brook|Waterfall|Forest|Greek summer|Mediterranean|Night|Rainforest|Mountains',
'chamber jazz symphony ancient ambient celtic rock laboratory space world chamber symphony ancient greekFolk traditional space world celtic')
add('grand','grand','Μεγάλη ορχήστρα · μικτό','Grand orchestra · mixed','symphony')
groups.songs='AI Songs ∞ · Experimental'
const greek=['Λαϊκό','Έντεχνο','Ρεμπέτικο','Ζεϊμπέκικο','Χασάπικο','Δημοτικό','Νησιώτικο','Κρητικό','Ποντιακό','Ηπειρώτικο','Ελληνική μπαλάντα']
const styles='laiko entechno rebetiko zeibekiko hasapiko dimotiko nisiotiko cretan pontic epirus ballad pop rock hard-rock progressive-rock heavy-metal power-metal symphonic-metal blues jazz opera classical cinematic epic ambient electronic world'.split(' ')
const names='Laïko|Entechno|Rebetiko|Zeibekiko|Hasapiko|Dimotiko|Island folk|Cretan|Pontic|Epirote|Greek ballad|Pop|Rock|Hard Rock|Progressive Rock|Heavy Metal|Power Metal|Symphonic Metal|Blues|Jazz|Opera|Classical|Cinematic|Epic|Ambient|Electronic|World Music'.split('|')
styles.forEach((slug,i)=>{
 const id='gaia-song-'+slug,language=i<11?'el':'en'
 const label=language.toUpperCase()+' · '
 catalog[id]={id,group:'songs',i,language,base:i<5?'bouzouki':i<10?'traditional':i===24?'ambient':'symphony',el:label+(greek[i]||names[i]),en:label+names[i]}
})
groups.christmas='Christmas ∞'
add('christmas','christmas-traditional christmas-symphony christmas-jazz christmas-ambient christmas-songs',
 'Παραδοσιακά Χριστούγεννα|Χριστουγεννιάτικη Συμφωνία|Χριστουγεννιάτικη Τζαζ|Χριστουγεννιάτικη Ατμόσφαιρα|Χριστουγεννιάτικα Τραγούδια AI',
 'Traditional Christmas|Christmas Symphony|Christmas Jazz|Christmas Ambient|Christmas AI Songs',
 'chimes symphony jazz ambient symphony')
Object.assign(catalog['gaia-christmas-songs'],{category:'christmas',group:'songs',i:11,festive:true, get language(){return globalThis.document?.documentElement?.lang==='en'?'en':'el'}})
