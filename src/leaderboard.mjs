// SPDX-License-Identifier: AGPL-3.0-only
import {rankUrl,rankRequest} from './voyage/rank-client.mjs';
const parameters=new URLSearchParams(location.search);
const selected=parameters.get('lang')==='en'?'en':'el';
const resultId=/^[0-9a-f]{24}$/.test(parameters.get('result')??'')?parameters.get('result'):'';
document.documentElement.lang=selected;
const English=selected==='en', t=(el,en)=>English?en:el;
const root=new URL('../',import.meta.url), app=document.querySelector('#standing-app');
const el=(tag,c,at=app)=>{const node=document.createElement(tag);node.textContent=c??'';at.append(node);return node;};
const link=(text,href,at)=>{const l=el('a',text,at);l.href=href;if(!String(href).startsWith('#')&&!String(href).includes('export.php?')){l.target='_blank';l.rel='noopener noreferrer';}return l;};
const nav=el('nav');
link(t('Επιστροφή στο παιχνίδι','Back to the game'),new URL(English?'en/':'./',root),nav);
link(t('Πώς παίζεται','How to Play'),new URL('docs/GUIDE-'+selected.toUpperCase()+'.html',root),nav);
link(English?'Ελληνικά':'English','?lang='+(English?'el':'en'),nav);
el('h1',t('Κατάταξη','Leaderboard'));
el('p',t('Κοινές προκλήσεις από αρχειακές σεισμικές καταγραφές. Οι λύσεις ελέγχονται στον server. Η ταυτότητα παίκτη ή μοντέλου είναι αυτοδηλωμένη.',
  'Shared challenges use archival seismic recordings. Solutions are checked by the server. Player and model identities are self-declared.'));
link(t('Έλεγχος εγκατάστασης','Installation check'),new URL('health.html?lang='+selected,root),nav);
const filters=el('form');filters.className='rank-filters';
function select(name,label,options,choice,at=filters) {
  const wrapper=el('label',label,at);const control=el('select','',wrapper);control.name=name;
  for(const [value,text] of options){const option=new Option(text,value,false,value===choice);control.append(option);}
  return control;
}
const whole=['',t('Όλα','All')];
const built=(values)=>values.map(value=>[value,value]);
const channel=select('channel',t('Κανάλι','Channel'),[whole,...built(['ambient','symphony','space','traditional','bouzouki'])],'');
const period=select('period',t('Περίοδος','Period'),[['all',t('Συνολικά','All time')],['day',t('24 ώρες','24 hours')],['week',t('7 ημέρες','7 days')],['month',t('30 ημέρες','30 days')]],'all');
const sort=select('sort',t('Κριτήριο','Sort by'),[['score',t('Πόντοι','Score')],['level',t('Μέγιστο επίπεδο','Highest level')],['solved',t('Λύσεις','Solved')],['recent',t('Πιο πρόσφατα','Most recent')]],'score');
const difficulty=select('difficulty',t('Δυσκολία','Difficulty'),[whole,...built(['relax','easy','normal','hard','expert','master','adaptive','infinity'])],'');
const topHeader=el('h2','Top 10');topHeader.id='top';
const top=el('section');top.className='top-grid';
const boards=[['human','mixed','visual','Top 10 Humans'],['ai-assisted','mixed','visual','Top 10 AI-assisted'],['agent','mixed','visual','Top 10 AI Agents'],
  ['human','infinity','visual','Top 10 Infinity — Humans'],['agent','infinity','visual','Top 10 Infinity — AI Agents']].map(([actor,challenge,access,title])=>{
  const card=el('article','',top);el('h3',title,card);
  const target=el('div','',card);return {actor,challenge,access,target};
});
const listing=el('h2',resultId?t('Κοινοποιημένη επίδοση','Shared result'):t('Πλήρης κατάταξη','Full leaderboard'));
listing.id='result';
if(resultId)link(t('Πλήρης κατάταξη','Full leaderboard'),'?lang='+selected);
const listFilters=el('form');listFilters.className='rank-filters';
const actor=select('actor',t('Τύπος παίκτη','Actor'),[whole,['human',t('Άνθρωπος','Human')],['ai-assisted',t('Με υποστήριξη AI','AI-assisted')],['agent','AI Agent']],'',listFilters);
const access={value:'visual'};
const challenge=select('challenge',t('Πρόκληση','Challenge'),[whole,...built(['mixed','copy','complete','melody','infinity'])],'',listFilters);
const version=select('version',t('Έκδοση','Version'),built(['1.0.1']),'1.0.1',listFilters);
const searchLabel=el('label',t('Αναζήτηση ονόματος','Find a name'),listFilters), search=el('input','',searchLabel);search.name='q';search.maxLength=48;search.type='search';
const startLabel=el('label',t('Αρχικό επίπεδο ∞','Infinity start level'),listFilters), start=el('input','',startLabel);start.name='startLevel';start.value='1';start.inputMode='numeric';start.maxLength=256;
const apply=el('button',t('Εφαρμογή φίλτρων','Apply filters'),listFilters);apply.type='submit';
const list=el('div'), counters=el('p'), pagination=el('div');counters.setAttribute('role','status');
const downloadHeading=el('h2',t('Λήψη πλήρους κατάταξης','Download Full Leaderboard'));downloadHeading.id='downloads';
const downloads=el('div');downloads.className='rank-links';
const filteredCSV=link(t('Φιλτραρισμένο CSV','Filtered CSV'),'#downloads',downloads);
const filteredJSON=link(t('Φιλτραρισμένο JSON','Filtered JSON'),'#downloads',downloads);
link(t('Πλήρες CSV','Full CSV'),rankUrl('export?format=csv'),downloads);
link(t('Πλήρες JSON','Full JSON'),rankUrl('export?format=json'),downloads);

link(t('Πεδία και άδεια δεδομένων','Fields and data license'),new URL('docs/RANKING-'+selected.toUpperCase()+'.html',root),downloads);
el('p',t('Οι μετρητές αφορούν δημόσια διαπιστευτήρια συμμετοχής. Ένα άτομο μπορεί να χρησιμοποιεί περισσότερους browsers.','Counts refer to public participant credentials. A person may use more than one browser.'));
const manage=el('section');el('h2',t('Διαχείριση των δικών σου αποτελεσμάτων','Manage your results'),manage);
const erase=el('button',t('Απόσυρση όλων των δικών μου αποτελεσμάτων','Remove all my published results'),manage);
const notice=el('p','',manage);notice.setAttribute('role','status');
erase.onclick=async()=>{
  const prefix='pythagoras.1.0.1:'+root.pathname+':';
  try{
    const token=JSON.parse(localStorage.getItem(prefix+'identity')??'null')?.token;
    if(!token){notice.textContent=t('Δεν βρέθηκε διαπιστευτήριο σε αυτόν τον browser.','No participant credential in this browser.');return;}
    if(!confirm(t('Να αποσυρθούν όλες οι δημόσιες επιδόσεις σου; Τα ήδη ληφθέντα αντίγραφα παραμένουν.',
      'Remove all your public results? Copies already downloaded will remain.')))return;
    const result=await rankRequest('identity',{method:'DELETE',token});
    localStorage.removeItem(prefix+'identity');localStorage.removeItem(prefix+'rank');
    notice.textContent=t('Αποσύρθηκαν εγγραφές','Entries removed')+' · '+result.removed;refresh();
  }catch{notice.textContent=t('Η υπηρεσία είναι προσωρινά μη διαθέσιμη.','The service is temporarily unavailable.');}
};
let page=1, stamp=0;
function base(){
  return Object.fromEntries([...new FormData(filters)].filter(([,v])=>v));
}
function empty(target,text=t('Δεν υπάρχουν δημοσιευμένες επιδόσεις.','No published results yet.')){target.replaceChildren();el('p',text,target);}
function table(target,rows){
  target.replaceChildren();
  if(!rows.length){empty(target);return;}
  const wrap=el('div','',target);wrap.className='rank-overflow';
  const table=el('table','',wrap), head=el('thead','',table), h=el('tr','',head), body=el('tbody','',table);
  for(const text of ['#',t('Όνομα','Name'),t('Πόντοι','Score'),t('Επίπεδο','Level'),t('Λύσεις','Solved'),
    t('Επιτυχία','Accuracy'),t('Κανάλι','Channel'),t('Δυσκολία','Difficulty'),t('Ημερομηνία','Date')])el('th',text,h);
  for(const item of rows){
    const tr=el('tr','',body);
    const name=item.defaultName&&item.actor==='human'?t('Επισκέπτης','Guest'):item.name;
    for(const text of [item.rank,name,item.score,item.maxLevel,`${item.solved}/${item.attempts}`,
      new Intl.NumberFormat(selected,{style:'percent',maximumFractionDigits:0}).format(item.accuracy),item.channel,item.difficulty,
      new Intl.DateTimeFormat(selected,{dateStyle:'short'}).format(new Date(item.achievedAt))])el('td',text,tr);
    if(item.agent){
      const lines=[item.agent.model,item.agent.modelVersion,item.agent.agentVersion,item.agent.agentType].filter(Boolean);
      tr.children[1].title=t('Αυτοδηλωμένα στοιχεία','Self-declared details')+': '+lines.join(' · ');
    }
  }
}
async function refresh(){
  const stampId=++stamp, unavailable=t('Η κατάταξη δεν είναι διαθέσιμη. Δες PHP και ιδιωτική αποθήκευση στον Έλεγχο εγκατάστασης.','Leaderboard unavailable. Check PHP and private storage in Installation check.');
  const shared=base();
  const own=Object.fromEntries([...new FormData(listFilters)].filter(([,v])=>v));
  if(own.challenge==='infinity')Object.assign(shared,{difficulty:'infinity'});
  else delete own.startLevel;
  const query=new URLSearchParams(resultId?{result:resultId}:{...shared,...own,page:String(page)});
  for(const [node,format] of [[filteredCSV,'csv'],[filteredJSON,'json']]){
    const download=new URLSearchParams(query);download.delete('page');download.set('format',format);
    node.href=rankUrl('export?'+download);
  }
  await Promise.all([
    ...boards.map(async item=>{
      const infinity=item.challenge==='infinity';
      const params=new URLSearchParams({...base(),actor:item.actor,challenge:item.challenge,access:item.access,
        ...(infinity?{difficulty:'infinity',startLevel:start.value||'1'}:{})});
      if(!infinity&&params.get('difficulty')==='infinity')params.delete('difficulty');
      try{const data=await rankRequest('top?'+params);if(stampId===stamp)table(item.target,data.rows);}
      catch{if(stampId===stamp)empty(item.target,unavailable);}
    }),
    (async()=>{
      try{
        const data=await rankRequest('leaderboard?'+query);
        if(stampId!==stamp)return;
        table(list,data.rows);
        const {players,humans,agents,assisted,results}=data.counts;
        counters.textContent=t('Παίκτες / Άνθρωποι / Με AI / Agents / Αποτελέσματα','Players / Humans / AI-assisted / Agents / Results')+` · ${players} / ${humans} / ${assisted} / ${agents} / ${results}`;
        pagination.replaceChildren();
        const previous=el('button',t('Προηγούμενη','Previous'),pagination), next=el('button',t('Επόμενη','Next'),pagination);
        previous.disabled=page<=1;next.disabled=page*data.limit>=results;
        previous.onclick=()=>{page--;refresh();};next.onclick=()=>{page++;refresh();};
      }catch{if(stampId===stamp){empty(list,unavailable);counters.textContent='';pagination.replaceChildren();}}
    })()
  ]);
}
filters.onchange=()=>{page=1;refresh();};filters.onsubmit=e=>{e.preventDefault();page=1;refresh();};
listFilters.onsubmit=e=>{e.preventDefault();page=1;refresh();};
for(const control of [actor,access,challenge,version])control.onchange=()=>{page=1;refresh();};
refresh();

if(!resultId){
 const label=el('h2',t('Γενική κατάταξη','Overall standings'));
 const advanced=el('details');el('summary',t('Φίλτρα παιχνιδιού και αναζήτηση','Game filters and search'),advanced);
 advanced.append(listFilters);
 topHeader.before(label,counters,advanced,list,pagination);
 listing.hidden=true;
}
