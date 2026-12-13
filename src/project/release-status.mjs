// SPDX-License-Identifier: AGPL-3.0-only
const duration = 24 * 60 * 60 * 1000;
const stable = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\+[\w-]+(?:\.[\w-]+)*)?$/;

export function compareStable(a, b) {
  const versions = [a,b].map(value=>typeof value === 'string' && value.length < 100 && stable.exec(value));
  if (versions.some(version=>!version)) throw new TypeError('Expected stable semantic versions');
  for (let i=1;i<=3;i++) {
    const difference=BigInt(versions[0][i])-BigInt(versions[1][i]);
    if (difference) return difference>0n ? 1 : -1;
  }
  return 0;
}

export function validatedRelease(release, repo) {
  compareStable(release.tag_name, release.tag_name);
  if (release.draft !== false || release.prerelease !== false) throw new TypeError('Not a stable release');
  const root = 'https://github.com/' + repo + '/releases/';
  const start = root + 'download/' + encodeURIComponent(release.tag_name) + '/';
  const assets = (Array.isArray(release.assets) ? release.assets : []).filter(asset =>
    typeof asset?.name === 'string' && /^[\w.-]{1,160}$/.test(asset.name) &&
    asset.browser_download_url === start + asset.name);
  return {tag:release.tag_name, page:root + 'tag/' + encodeURIComponent(release.tag_name),
    install:assets.find(asset=>/install\.(?:zip|tar\.gz)$/i.test(asset.name))?.browser_download_url,
    checksums:assets.find(asset=>/sha256(?:sums|\.txt)$/i.test(asset.name))?.browser_download_url};
}

const messages = {
  el: {title:'Ενημερώσεις έκδοσης', check:'Έλεγχος τώρα', auto:'Αυτόματος έλεγχος', current:'Εγκατεστημένη',
    latest:'Δημοσιευμένη', newer:'Διαθέσιμη νεότερη έκδοση', same:'Χρησιμοποιείτε την τελευταία έκδοση',
    ahead:'Η εγκατεστημένη έκδοση είναι νεότερη', failed:'Αδυναμία ελέγχου ενημερώσεων', waiting:'Έλεγχος…',
    changes:'Αλλαγές στο GitHub', download:'Πακέτο εγκατάστασης', checked:'Τελευταίος έλεγχος'},
  en: {title:'Release updates', check:'Check now', auto:'Automatic checks', current:'Installed',
    latest:'Published', newer:'New version available', same:'You have the latest release',
    ahead:'The installed version is newer', failed:'Unable to check for updates', waiting:'Checking…',
    changes:'Changes on GitHub', download:'Installation package', checked:'Last checked'},
};

function html(tag, text) {
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}

export function mountReleaseStatus(container) {
  if (!container) return;
  const {repository,installed} = container.dataset;
  if (!['dosgr/SEISMORADIO','dosgr/SEISMORADIO-PYTHAGORAS'].includes(repository)) return;
  const words = messages[document.documentElement.lang] ?? messages.en;
  const storage = 'seismoradio.updates:' + repository+':'+new URL('../../',import.meta.url).pathname;
  const read = key => {try{return JSON.parse(localStorage.getItem(storage+key));}catch{return null;}};
  const write = (key,value) => {try{localStorage.setItem(storage+key,JSON.stringify(value));}catch{}};
  const details = html('details','');
  const summary=html('summary',words.title);
  const automatic=document.createElement('input');
  automatic.type='checkbox';
  automatic.checked=read(':automatic')!==false;
  const label=html('label',' '+words.auto);
  label.prepend(automatic);
  const button=html('button',words.check);
  button.type='button';
  const status=html('p',words.current+' '+installed);
  status.setAttribute('aria-live','polite');
  const links=html('p','');
  details.append(summary,status,links,label,' ',button);
  container.replaceChildren(details);
  function show(payload,checked) {
    const release=validatedRelease(payload,repository);
    const relation=compareStable(installed,release.tag);
    const message=relation<0?words.newer:relation===0?words.same:words.ahead;
    const date=new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'medium',timeStyle:'short'}).format(checked);
    status.textContent=words.current+' '+installed+' · '+words.latest+' '+release.tag+' · '+message+' · '+words.checked+' '+date;
    summary.textContent=relation<0?words.title+' ↑ '+release.tag:words.title;
    links.replaceChildren();
    for(const [url,text] of [[release.page,words.changes],[release.install,words.download],[release.checksums,'SHA-256']]) {
      if(!url)continue;
      const link=html('a',text);
      link.href=url;
      link.target='_blank';
      link.rel='noopener noreferrer';
      if(links.childNodes.length) links.append(' · ');
      links.append(link);
    }
  }
  async function check(force=false) {
    if(button.disabled)return;
    if(document.body.dataset.networkMode==='offline'||!navigator.onLine){
      if(force)status.textContent=document.documentElement.lang==='el'?'Ο έλεγχος απαιτεί σύνδεση.':'Checking for updates requires a connection.';
      return;
    }
    const now=Date.now();
    const cache=read(':success');
    if(!force&&cache&&now>=cache.at&&now-cache.at<duration){
      try{show(cache.payload,cache.at);return;}catch{}
    }
    const last=read(':attempt');
    if(Number.isFinite(last) && now>=last && now-last < (force?60000:duration)){
      status.textContent=words.failed+' · '+installed;
      return;
    }
    write(':attempt',now);
    button.disabled=true;
    status.textContent=words.waiting;
    const controller=new AbortController();
    const stop=()=>{if(document.body.dataset.networkMode==='offline'||!navigator.onLine)controller.abort();};
    addEventListener('atlasconnection',stop);
    const timeout=setTimeout(()=>controller.abort(),6000);
    try {
      const response=await fetch('https://api.github.com/repos/'+repository+'/releases/latest',{
        credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
      });
      if(!response.ok)throw new Error('GitHub unavailable');
      const data=await response.json();
      const payload={tag_name:data.tag_name,draft:data.draft,prerelease:data.prerelease,
        assets:Array.isArray(data.assets)?data.assets.slice(0,40).map(({name,browser_download_url})=>({name,browser_download_url})):[]};
      show(payload,now);
      write(':success',{at:now,payload});
    } catch {status.textContent=words.failed+' · '+installed;}
    finally {removeEventListener('atlasconnection',stop);clearTimeout(timeout);button.disabled=false;}
  }
  button.addEventListener('click',()=>check(true));
  automatic.addEventListener('change',()=>{
    write(':automatic',automatic.checked);
    if(automatic.checked)check();
  });
  if(automatic.checked)check();
}
