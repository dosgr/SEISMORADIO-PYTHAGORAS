// SPDX-License-Identifier: AGPL-3.0-only
import {mountGuide} from './guide-tutorial.mjs';

export function mountInformation(root){
  const panel=document.querySelector('#inline-information');
  const body=panel.querySelector('.inline-body');
  const home=panel.parentNode;
  const cards=[...document.querySelectorAll('.reading details')];
  let active=null, request=0;
  const words=(el,en)=>document.documentElement.lang==='en'?en:el;
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controls=(host,dedication)=>{
    const top=document.createElement('button'),bottom=document.createElement('button');
    for(const button of [top,bottom]){button.type='button';button.className='close-info';button.onclick=()=>close();}
    top.classList.add('close-info-top');top.textContent='×';top.setAttribute('aria-label',dedication?words('Κλείσιμο αφιέρωσης','Close dedication'):words('Κλείσιμο ενότητας','Close section'));
    bottom.textContent=top.getAttribute('aria-label');
    host.prepend(top);host.append(bottom);
    return [top,bottom];
  };
  function close(restore=true){
    if(!active)return;
    const last=active;active=null;request++;
    last.buttons.forEach(b=>b.remove());
    if(last.card)last.card.open=false;
    else{panel.hidden=true;body.replaceChildren();home.prepend(panel);}
    if(last.dedication)last.trigger.setAttribute('aria-expanded','false');
    document.body.classList.remove('reading-info');
    for(const e of last.inert)e.inert=false;
    if(restore){
      last.restoreTrigger.focus({preventScroll:true});
      const scroll=last.scroller;
      if(scroll)scroll.scrollTo({top:last.scroll,behavior:'instant'});
      else window.scrollTo({top:last.scroll,behavior:'instant'});
    }
  }
  function begin(trigger,host,card=null){
    if(active?.trigger===trigger){close();return null;}
    const preceding=active;
    const restoreTrigger=preceding&&panel.contains(trigger)?preceding.restoreTrigger:trigger;
    close(false);
    const scroller=document.fullscreenElement;
    const last={trigger,restoreTrigger,card,scroller,scroll:preceding?.scroller===scroller?preceding.scroll:scroller?.scrollTop??scrollY,buttons:[],inert:[],dedication:trigger.id==='dedication-link'};
    active=last;
    document.body.classList.add('reading-info');
    for(const id of ['a1-field','a1-legacy','py-workbench']){
      const e=document.getElementById(id);
      if(e&&!e.contains(host)){e.inert=true;last.inert.push(e);}
    }
    if(last.dedication)trigger.setAttribute('aria-expanded','true');
    return last;
  }
  function place(host,last){
    last.buttons=controls(host,last.dedication);
    last.buttons[0].focus({preventScroll:true});
    host.scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'});
  }
  function showCard(card,trigger){
    const host=card.querySelector('.reading-body');
    if(!host)return;
    const last=begin(trigger,host,card);
    if(!last)return;
    card.open=true;place(host,last);
  }
  for(const card of cards){
    const summary=card.querySelector('summary');
    summary.addEventListener('click',e=>{e.preventDefault();showCard(card,summary);});
  }
  function isInside(url){
    return url.origin===root.origin&&url.pathname.startsWith(root.pathname);
  }
  function infoURL(url){
    if(!isInside(url))return false;
    const path=url.pathname.slice(root.pathname.length);
    return /^(?:(?:en\/)?dedication\/(?:index\.html)?|docs\/.+\.(?:html|md)|(?:README(?:\.el)?|INSTALL-cPanel\.(?:el|en)|RELEASE-NOTES|leaderboard|health)\.html|(?:CHANGELOG|NOTICE|SECURITY)\.md|LICENSE(?:[\w.-]*)?)$/i.test(path);
  }
  function rebase(content,source){
    for(const e of content.querySelectorAll('script,iframe,object,embed,base,meta,link,style,form'))e.remove();
    const idMap=new Map();
    for(const e of content.querySelectorAll('[id]')){
      idMap.set(e.id,'reading-'+e.id);
      e.id=idMap.get(e.id);
    }
    for(const e of content.querySelectorAll('*')){
      for(const attr of [...e.attributes]){
        if(/^on/i.test(attr.name)||attr.name==='srcset'||attr.name==='srcdoc'){e.removeAttribute(attr.name);continue;}
        if(attr.name==='for'||attr.name==='aria-labelledby'||attr.name==='aria-describedby'){
          e.setAttribute(attr.name,attr.value.split(/ +/).map(x=>idMap.get(x)??x).join(' '));continue;
        }
        if(!['href','src','poster'].includes(attr.name))continue;
        if(!attr.value)continue;
        let url;
        try{url=new URL(attr.value,source);}catch{e.removeAttribute(attr.name);continue;}
        if(!['https:','http:','mailto:','tel:'].includes(url.protocol)){e.removeAttribute(attr.name);continue;}
        if(attr.name==='href'){
          if(attr.value.startsWith('#')){
            const destination=idMap.get(decodeURIComponent(url.hash.slice(1)));
            if(destination){e.setAttribute('href','#'+destination);e.removeAttribute('target');continue;}
          }
          if(isInside(url)){e.removeAttribute('target');e.removeAttribute('rel');}
          else if(['https:','http:'].includes(url.protocol)){e.target='_blank';e.rel='noopener noreferrer';}
        }
        e.setAttribute(attr.name,url.href);
      }
    }
  }
  function dynamicPage(url,last){
    const frame=document.createElement('iframe');frame.className='inline-frame';frame.title=last.trigger.textContent.trim();
    frame.src=url.href;
    frame.addEventListener('load',()=>{
      const doc=frame.contentDocument;
      if(!doc||active!==last)return;
      doc.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
    });
    body.replaceChildren(frame);
  }
  async function showPage(url,trigger){
    const last=begin(trigger,panel);
    if(!last)return;
    const serial=++request;
    const full=document.fullscreenElement;
    (full??document.querySelector('.sea-expanded')??home).prepend(panel);panel.hidden=false;
    body.textContent=words('Φόρτωση…','Loading…');place(panel,last);
    if(/\/(?:leaderboard|health)\.html$/.test(url.pathname)){dynamicPage(url,last);return;}
    try{
      const response=await fetch(url.href,{mode:'same-origin',redirect:'error'});
      if(!response.ok)throw Error('information');
      const html=/\.html$|\/$/.test(url.pathname);
      const data=await response.text();
      if(serial!==request)return;
      if(html){
        const doc=new DOMParser().parseFromString(data,'text/html');
        const content=doc.querySelector('#content,main');
        if(!content)throw Error('information');
        rebase(content,url);
        body.replaceChildren(...content.childNodes);
        mountGuide(body.querySelector('[data-guide-tutorial]'),doc.documentElement.lang);
        if(url.hash){
          const section=document.getElementById('reading-'+decodeURIComponent(url.hash.slice(1)));
          section?.scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'});
        }
      }else{
        const pre=document.createElement('pre');pre.textContent=data;body.replaceChildren(pre);
      }
    }catch{
      if(serial!==request)return;
      body.textContent=words('Δεν ήταν δυνατή η φόρτωση της ενότητας.','Could not load this section.');
      const link=document.createElement('a');link.href=url.href;
      link.textContent=words('Άνοιγμα ανεξάρτητης σελίδας','Open standalone page');
      link.dataset.standalone='';body.append(' ',link);
    }
  }
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('a[href]');
    if(!trigger||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||trigger.hasAttribute('download')||trigger.hasAttribute('data-standalone'))return;
    if(trigger.id.startsWith('language-')){close();return;}
    const href=trigger.getAttribute('href');
    if(href.startsWith('#')){
      const target=document.getElementById(href.slice(1));
      if(cards.includes(target)){event.preventDefault();showCard(target,trigger);}
      else if(active&&target?.closest('#inline-information')){event.preventDefault();target.scrollIntoView({block:'start'});}
      return;
    }
    const url=new URL(trigger.href);
    if(infoURL(url)){event.preventDefault();showPage(url,trigger);}
  },true);
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||!active)return;
    event.preventDefault();event.stopPropagation();close();
  },true);
  document.addEventListener('fullscreenchange',()=>{if(active&&!active.card){
    (document.fullscreenElement??home).prepend(panel);
  }});
}
