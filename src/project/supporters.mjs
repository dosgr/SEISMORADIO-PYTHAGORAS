// SPDX-License-Identifier: AGPL-3.0-only
export const categories=['hosting','sponsors','donors','scientific','community'];
const date=/^\d{4}-\d{2}-\d{2}$/;
const logo=/^[a-z0-9][a-z0-9_-]{0,80}\.(png|webp|jpg)$/i;
const isText=(value, max)=>typeof value==='string' && value.trim() && value.length<=max;
export function validateSupporters(data, app, today) {
  if(!Array.isArray(data))return [];
  return data.slice(0,200).flatMap(entry=>{
    if(!entry||entry.enabled!==true||!categories.includes(entry.category)||
       (!isText(entry.name,120)&&!(entry.category==='donors'&&entry.anonymous===true))||
       (Array.isArray(entry.apps)&&!entry.apps.includes(app)))return [];
    if([entry.start,entry.end].some(value=>value!=null&&!date.test(value))||
       (entry.start&&entry.start>today)||(entry.end&&entry.end<today))return [];
    let url=null;
    try {
      const parsed=new URL(entry.url);
      if(parsed.protocol==='https:'&&!parsed.username&&!parsed.password)url=parsed.href;
    } catch {}
    const anonymous=entry.category==='donors'&&entry.anonymous===true;
    return [{category:entry.category,name:anonymous?null:entry.name,anonymous,url:anonymous?null:url,
      logo:!anonymous&&logo.test(entry.logo)?entry.logo:null,
      description:Object.fromEntries(['el','en'].map(lang=>[lang,!anonymous&&isText(entry.description?.[lang],500)?entry.description[lang]:''])),
      order:Number.isFinite(entry.order)?entry.order:0}];
  }).sort((a,b)=>a.order-b.order);
}

export async function showSupporters(root) {
  if(!root)return;
  const base=new URL(root.dataset.supporters,document.baseURI);
  if(base.origin!==location.origin)return;
  const lang=document.documentElement.lang==='el'?'el':'en';
  try {
    const response=await fetch(base,{credentials:'same-origin'});
    if(!response.ok)return;
    const entries=validateSupporters(await response.json(),root.dataset.app,new Date().toISOString().slice(0,10));
    for(const entry of entries){
      const section=root.querySelector('[data-group="'+entry.category+'"]');
      const list=section.querySelector('ul');
      const item=document.createElement('li');
      const label=entry.anonymous?(lang==='el'?'Ανώνυμος δωρητής':'Anonymous donor'):entry.name;
      if(entry.logo){
        const image=document.createElement('img');
        image.src=new URL('logos/'+entry.logo,base).href;
        image.alt='';
        image.width=96;
        image.loading='lazy';
        item.append(image,' ');
      }
      const title=document.createElement(entry.url?'a':'strong');
      title.textContent=label;
      if(entry.url){title.href=entry.url;title.target='_blank';title.rel='noopener noreferrer';}
      item.append(title);
      if(entry.description[lang])item.append(' · '+entry.description[lang]);
      list.append(item);
    }
    if(entries.some(entry=>entry.category!=='hosting'))root.querySelector('[data-supporters-empty]').hidden=true;
  } catch {/* Leave the invitation visible when local configuration is unavailable. */}
}
