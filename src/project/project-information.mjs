// SPDX-License-Identifier: AGPL-3.0-only
import {mountObservatory} from './observatory.mjs';
import {mountReleaseStatus} from './release-status.mjs';
import {showSupporters} from './supporters.mjs';
import localized from './information-locales.mjs';

const updates=document.querySelector('[data-repository][data-installed]');
const root=new URL('../../',import.meta.url);
let lang=document.documentElement.lang;
function setupSupporters() {
  const section=document.querySelector('[data-supporters]');
  if(!section)return;
  section.dataset.supporters=new URL('supporters/supporters.json',root).href;
  section.querySelector('[data-support-donate]')?.addEventListener('click',()=>{
    const button=document.getElementById('donate-button');
    if(button?.getAttribute('aria-expanded')==='false')button.click();
  });
  let loaded=false;
  const load=()=>{if(section.open&&!loaded){loaded=true;void showSupporters(section);}};
  section.addEventListener('toggle',load);
  load();
}
function updateLanguage() {
  if(document.documentElement.lang===lang)return;
  lang=document.documentElement.lang;
  const strings=localized[lang];
  if(!strings)return;
  // These are static templates authored in this repository. Remote responses
  // (release metadata and supporter entries) are rendered separately as text.
  for(const [id,html] of Object.entries(strings.details)){
    const section=document.getElementById(id);
    if(section)section.innerHTML=html;
  }
  for(const [target,label] of Object.entries(strings.links)){
    for(const link of document.querySelectorAll(`a[href="#${target}"]`))link.textContent=label;
  }
  setupSupporters();
  void updateDiscovery(lang);
  mountReleaseStatus(updates);
}
const observatory=document.getElementById('greece-seismology');
mountObservatory(observatory);
const discovery=new Map();
async function updateDiscovery(language) {
  try {
    if(!discovery.has(language)){
      const answer=await fetch(new URL('docs/observatory-content-'+language+'.json',root));
      if(!answer.ok)return;
      discovery.set(language,await answer.json());
    }
    const copy=discovery.get(language);
    if(document.documentElement.lang!==language)return;
    observatory.querySelector(':scope > summary').textContent=copy.title;
    observatory.querySelector('[data-observatory-copy]').innerHTML=copy.body;
    for(const [id,html] of Object.entries(copy.cards)){
      const card=document.getElementById(id);
      if(!card)continue;
      const template=document.createElement('template');template.innerHTML=html;
      template.content.firstElementChild.open=card.open;
      card.replaceWith(template.content);
    }
    const heading=document.getElementById('reading-title');
    if(heading&&!heading.hasAttribute('data-copy'))heading.textContent=language==='el'?'Ανακάλυψε την εφαρμογή':'Explore the application';
  }catch{}
}
function openTarget() {
  const id=location.hash.slice(1);
  if(!['supporters-information','greece-seismology','channels'].includes(id))return;
  const block=document.getElementById(id);
  if(!block)return;
  block.open=true;
  requestAnimationFrame(()=>block.scrollIntoView({block:'start'}));
}
mountReleaseStatus(updates);
setupSupporters();
new MutationObserver(updateLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
addEventListener('hashchange',openTarget);
openTarget();
