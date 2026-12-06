// SPDX-License-Identifier: AGPL-3.0-only
import {rankRequest} from './voyage/rank-client.mjs';

const strings={
  noPHP:['Η κατάταξη και το απομακρυσμένο Agent API απαιτούν PHP. Η μουσική και το προσωπικό παιχνίδι λειτουργούν σε στατική φιλοξενία.',
    'Public rankings and the remote Agent API require PHP. Music and personal play work on static hosting.'],
  php_incompatible:['Ο διακομιστής χρειάζεται PHP 8.1+ 64-bit με JSON, PCRE, Filter, Hash, random_bytes, flock και fsync. Προτίμησε έκδοση PHP που υποστηρίζεται ακόμη.',
    'The server needs 64-bit PHP 8.1+ with JSON, PCRE, Filter, Hash, random_bytes, flock and fsync. Prefer a supported PHP release.'],
  storage_unwritable:['Η PHP δεν μπορεί να γράψει στον ιδιωτικό φάκελο. Δημιούργησε φάκελο στον λογαριασμό hosting εκτός public_html με δικαιώματα 0700 και δήλωσέ τον στο rank/config.php.',
    'PHP cannot write to private storage. Create a 0700 directory in your hosting account outside public_html and set its path in rank/config.php.'],
  storage_protection_failed:['Απέτυχε ο έλεγχος απομόνωσης των ιδιωτικών αρχείων. Έλεγξε το privatePath ή τον αποκλεισμό HTTP του rank/private-store/.',
    'Private storage protection did not pass. Check privatePath or the HTTP denial rule for rank/private-store/.'],
  storage_probe_unavailable:['Ο διακομιστής δεν μπόρεσε να επιβεβαιώσει τον αποκλεισμό του ιδιωτικού φακέλου μέσω HTTPS. Χρησιμοποίησε φάκελο εκτός web root ή έλεγξε τις ρυθμίσεις της φιλοξενίας.',
    'The server could not verify the private directory denial over HTTPS. Use storage outside the web root or check the hosting configuration.'],
  storage_path_invalid:['Στο rank/config.php βάλε απόλυτη διαδρομή ιδιωτικού φακέλου στον δικό σου λογαριασμό hosting.',
    'Set an absolute path in rank/config.php to a private directory in your hosting account.'],
  document_root_unknown:['Η PHP δεν εντόπισε έγκυρο DOCUMENT_ROOT. Ζήτησε από τη φιλοξενία να το ορίσει.',
    'PHP could not resolve DOCUMENT_ROOT. Ask the hosting provider to configure it.'],
  maintenance:['Η κοινόχρηστη υπηρεσία είναι σε συντήρηση. Το προσωπικό παιχνίδι λειτουργεί.','The shared service is under maintenance. Personal play still works.'],
  unavailable:['Η κατάταξη είναι προσωρινά μη διαθέσιμη. Το προσωπικό παιχνίδι λειτουργεί.',
    'The leaderboard is temporarily unavailable. Personal play still works.']
};

export function rankNotice(key,lang) {return (strings[key]??strings.unavailable)[lang==='en'?1:0];}
function currentLang() {return document.documentElement.lang==='en'?'en':'el';}
const t=(el,en)=>currentLang()==='en'?en:el;
let result;
async function probe() {
  try{return {data:await rankRequest('capabilities')};}
  catch(error) {
    const key=error.message==='ranking_unavailable'||error instanceof TypeError?'noPHP':error.message;
    return {key};
  }
}
function draw() {
  if(!result)return;
  const notice=document.querySelector('#rank-status');
  const output=document.querySelector('#health-output');
  if(notice){
    notice.hidden=Boolean(result.data);
    notice.textContent=result.key?rankNotice(result.key,currentLang()):'';
  }
  if(output){
    output.textContent=result.data?t('Η PHP και η ιδιωτική αποθήκευση είναι έτοιμες.','PHP and private storage are ready.'):rankNotice(result.key,currentLang());
    document.querySelector('#health-details').textContent=result.data?`PHP ${result.data.php} · ${result.data.storage.protection}`:'';
  }
}
const nav=document.querySelector('#health-links');
if(nav){
  document.documentElement.lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'el';
  for(const [text,href] of [[t('Παιχνίδι','Game'),t('./','en/')],[t('Οδηγίες εγκατάστασης','Installation guide'),t('INSTALL-cPanel.el.html','INSTALL-cPanel.en.html')],
    [t('English','Ελληνικά'),t('?lang=en','?lang=el')]]){
    const link=document.createElement('a');link.textContent=text;link.href=href;link.target='_blank';link.rel='noopener noreferrer';nav.append(link);
  }
  document.querySelector('#health-title').textContent=t('Έλεγχος εγκατάστασης','Installation check');
}
if(nav||document.querySelector('#rank-status')){
  result=await probe();
  draw();
  new MutationObserver(draw).observe(document.documentElement,{attributeFilter:['lang']});
}
