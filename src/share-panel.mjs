import {catalog} from './gaia/catalog.mjs';
// SPDX-License-Identifier: AGPL-3.0-only
// Only the application address and selected channel leave this component.
import {allChannels} from './orchestra/atlas-catalog.mjs';
const messages={
  el:{heading:'Μοιραστείτε την εμπειρία!',native:'Κοινοποίηση συσκευής',copy:'Αντιγραφή συνδέσμου',
    more:'Περισσότερες επιλογές',image:'Λήψη εικόνας',qr:'Κωδικός QR',copied:'Ο σύνδεσμος αντιγράφηκε.',
    error:'Ο σύνδεσμος είναι διαθέσιμος για αντιγραφή.',size:'Αναλογία εικόνας',email:'Email',
    prepare:'Ετοίμασε εικόνα για κοινοποίηση',send:'Κοινοποίησε την εικόνα',saved:'Η εικόνα είναι έτοιμη για λήψη.',
    manual:'Για Instagram, TikTok, Messenger, Threads, Viber ή Mastodon, χρησιμοποίησε την κοινοποίηση της συσκευής ή αποθήκευσε την εικόνα και ανέβασέ την από την εφαρμογή.'},
  en:{heading:'Share the experience!',native:'Device share',copy:'Copy link',
    more:'More options',image:'Download image',qr:'QR code',copied:'Link copied.',
    error:'The link is available to copy.',size:'Image aspect ratio',email:'Email',
    prepare:'Prepare image for sharing',send:'Share the image',saved:'The image is ready to download.',
    manual:'For Instagram, TikTok, Messenger, Threads, Viber or Mastodon use device sharing, or save the image and upload it from the platform app.'},
};
const ratios={'1:1':[1080,1080],'4:5':[1080,1350],'9:16':[1080,1920],'16:9':[1280,720]};
const channelIds=new Set([...allChannels,...Object.keys(catalog)]);

export function channelLink(root,lang,channel){
  const url=new URL(lang==='en'?'en/':'./',root);
  url.hash='';
  url.search='';
  if(channelIds.has(channel))url.searchParams.set('channel',channel);
  if(typeof document!=='undefined'&&document.getElementById('music-engine')?.value==='classic')url.searchParams.set('engine','classic');
  else if(typeof document!=='undefined'&&document.getElementById('music-engine')?.value==='harmonia')url.searchParams.set('engine','harmonia');
  else if(channelIds.has(channel))url.searchParams.set('engine','atlas');
  return url.href;
}

function el(tag,text){
  const element=document.createElement(tag);
  if(text)element.textContent=text;
  return element;
}

const icons={
  Facebook:'M14 8h3V4h-3c-3 0-5 2-5 5v2H6v4h3v7h4v-7h4l1-4h-5V9c0-1 .4-1 1-1z',
  X:'M4 3h4.5l4.6 6.1L18 3h2l-6 7.6L21 21h-4.5l-5.2-6.9L6 21H4l6.3-8.5zM7 5l10.6 14H18L7.6 5z',
  Telegram:'M3 11l18-7-4 16-5-4-3 3v-6l8-6-10 5z',
  WhatsApp:'M12 2a9 9 0 0 0-8 13l-1 5 5-1a9 9 0 1 0 4-17zm0 2a7 7 0 1 1-4 13l-2 1 .5-2a7 7 0 0 1 5.5-12zm-3 4c1 0 1 2 2 2l-1 1c1 2 2 2 3 2l1-1 2 1c0 3-3 3-5 1-2-1-4-4-3-6z',
  LinkedIn:'M5 8h3v12H5zm1.5-5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM10 8h3v1.5c2-3 7-2 7 2v8.5h-3v-7c0-3-4-3-4 0v7h-3z',
  Reddit:'M19 11a5 5 0 0 0-3-2l1-4 2 .7a1.7 1.7 0 1 0 .4-1.6l-3.5-1-1.4 6A10 10 0 0 0 5 11a2 2 0 1 0-2 3c0 4 4 6 9 6s9-2 9-6a2 2 0 1 0-2-3zM8 12a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm8 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-7 4h6v1H9z',
  Bluesky:'M12 11C10 8 7 5 4 4c-2-.5-2 2-2 4 0 4 1 6 5 7-3 1-2 5 1 5 2 0 4-3 4-4 0 1 2 4 4 4 3 0 4-4 1-5 4-1 5-3 5-7 0-2 0-4-2-4-3 1-6 4-8 7z',
  Pinterest:'M12 2a10 10 0 0 0-3.1 19.5l.5-2.8 1.1-4.9c-.2-.4-.4-1.1-.4-1.8 0-1.7.9-3 2-3 .9 0 1.3.8 1.3 1.5 0 1-.7 2.4-1 3.8-.2 1 .5 1.7 1.4 1.7 1.7 0 2.9-2 2.9-4.6 0-2-1.2-3.6-3.7-3.6-2.7 0-4.3 2-4.3 4.1 0 .8.2 1.3.5 1.7l-.2 1c-.1.4-.5.4-.7.3-1.2-.5-2-1.8-2-3.3 0-2.5 2-5.7 6.3-5.7 3.4 0 5.7 2.5 5.7 5.3 0 3.5-1.8 6.1-4.6 6.1-.9 0-1.8-.5-2.1-.9l-.6 2.5c-.2.9-.5 1.6-.8 2.3A10 10 0 1 0 12 2z',
  Email:'M3 5h18v14H3zm2 2 7 5 7-5zm14 3-7 5-7-5v7h14z',
  SMS:'M3 4h18v13H9l-5 4v-4H3zm4 5h10V7H7zm0 4h8v-2H7z',
};

function withIcon(anchor,name){
  const ns='http://www.w3.org/2000/svg';
  const picture=document.createElementNS(ns,'svg');
  const shape=document.createElementNS(ns,'path');
  picture.setAttribute('viewBox','0 0 24 24');picture.setAttribute('aria-hidden','true');
  shape.setAttribute('fill','currentColor');shape.setAttribute('fill-rule','evenodd');shape.setAttribute('d',icons[name]);
  picture.append(shape);anchor.prepend(picture);
}

function targets(url,title,imageUrl){
  const u=encodeURIComponent(url), t=encodeURIComponent(title), both=encodeURIComponent(title+' '+url);
  return [
    ['Facebook','https://www.facebook.com/sharer/sharer.php?u='+u],
    ['X','https://twitter.com/intent/tweet?url='+u+'&text='+t],
    ['Telegram','https://t.me/share/url?url='+u+'&text='+t],
    ['WhatsApp','https://wa.me/?text='+both],
    ['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+u],
    ['Reddit','https://www.reddit.com/submit?url='+u+'&title='+t],
    ['Pinterest','https://www.pinterest.com/pin/create/button/?url='+u+'&media='+encodeURIComponent(imageUrl)+'&description='+t],
    ['Bluesky','https://bsky.app/intent/compose?text='+both],
    ['Email','mailto:?subject='+t+'&body='+u],
    ['SMS','sms:?body='+u],
  ];
}

async function shareImage({root,lang,title,url,channel,ratio}) {
  const logo=new Image();
  logo.src=new URL('assets/apple-touch-icon.png',root);
  const background=new Image();
  background.src=new URL('assets/earth-day.webp',root);
  await Promise.all([logo.decode(),background.decode()]);
  const [w,h]=ratios[ratio];
  const canvas=el('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#061521';ctx.fillRect(0,0,w,h);
  const scale=Math.max(w/background.width,h/background.height);
  ctx.globalAlpha=.38;
  ctx.drawImage(background,(w-background.width*scale)/2,(h-background.height*scale)/2,background.width*scale,background.height*scale);
  ctx.globalAlpha=1;
  const wash=ctx.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,'#06152111');wash.addColorStop(.9,'#061521f5');
  ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
  const pad=w*.09;
  ctx.drawImage(logo,pad,h*.12,w*.10,w*.10);
  ctx.fillStyle='#ecf8fc';ctx.font='700 '+Math.round(w*.052)+'px system-ui';
  ctx.fillText(title,pad,h*.63,w-pad*2);
  ctx.fillStyle='#7bf0d2';ctx.font='500 '+Math.round(w*.036)+'px system-ui';
  ctx.fillText(channel,pad,h*.72,w-pad*2);
  ctx.fillStyle='#ffffff';ctx.font=Math.round(w*.024)+'px system-ui';
  ctx.fillText(new URL(url).host+new URL(url).pathname,pad,h*.86,w-pad*2);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG encoding failed')),'image/png'));
}

export function mountSharePanel(root,control){
  const panel=document.querySelector('[data-share-panel]');
  if(!panel||!control)return;
  let previousLanguage;
  let selectedRatio='4:5';
  const refresh=()=>{
    const lang=document.documentElement.lang==='en'?'en':'el';
    const words=messages[lang];
    const title=document.querySelector('meta[property="og:site_name"]')?.content||document.title;
    const url=channelLink(root,lang,control.value);
    const open=panel.querySelector('details')?.open??false;
    panel.replaceChildren(el('h2',words.heading));
    const status=el('p');status.setAttribute('role','status');
    const actions=el('div');actions.className='share-controls';
    function button(label,action){
      const b=el('button',label);b.type='button';b.addEventListener('click',action);actions.append(b);
    }
    const field=el('input');field.type='url';field.value=url;field.readOnly=true;
    field.setAttribute('aria-label',lang==='el'?'Σύνδεσμος καναλιού':'Channel link');field.hidden=true;
    button(words.copy,async()=>{
      try{await navigator.clipboard.writeText(url);status.textContent=words.copied;}
      catch{field.hidden=false;field.focus();field.select();status.textContent=words.error;}
    });
    if(navigator.share)button(words.native,async()=>{
      try{await navigator.share({title,url});}
      catch(error){if(error.name!=='AbortError'){field.hidden=false;status.textContent=words.error;}}
    });
    const qr=el('div');
    button(words.qr,async()=>{
      try {
        const {default:qrcode}=await import('../vendor/qrcode-generator.mjs');
        const code=qrcode(0,'M');
        code.addData(url,'Byte');code.make();
        const canvas=el('canvas');
        const cell=4, quiet=4, count=code.getModuleCount();
        canvas.width=canvas.height=(count+quiet*2)*cell;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
        for(let r=0;r<count;r++)for(let c=0;c<count;c++)if(code.isDark(r,c))ctx.fillRect((c+quiet)*cell,(r+quiet)*cell,cell,cell);
        canvas.setAttribute('role','img');canvas.setAttribute('aria-label',words.qr);
        qr.replaceChildren(canvas);
        field.hidden=false;
      } catch {field.hidden=false;status.textContent=words.error;}
    });
    const ratio=el('select');ratio.setAttribute('aria-label',words.size);
    for(const id of Object.keys(ratios))ratio.add(new Option(id,id));
    ratio.value=selectedRatio;
    actions.append(ratio);
    let imageFile=null;
    const sendButton=el('button',words.send);
    sendButton.type='button';
    sendButton.hidden=true;
    ratio.addEventListener('change',()=>{
      selectedRatio=ratio.value;imageFile=null;sendButton.hidden=true;
    });
    function downloadImage(file){
      const entry=el('a');entry.href=URL.createObjectURL(file);entry.download=file.name;
      entry.click();setTimeout(()=>URL.revokeObjectURL(entry.href),1000);
    }
    const makeFile=async()=>{
      const blob=await shareImage({root,lang,title,url,channel:control.selectedOptions[0].textContent,ratio:ratio.value});
      return new File([blob],'seismoradio-'+control.value.toLowerCase().replace(/[^a-z]/g,'')+'.png',{type:'image/png'});
    };
    button(words.image,async()=>{
      try {
        downloadImage(await makeFile());
      } catch {field.hidden=false;status.textContent=words.error;}
    });
    if(navigator.share&&navigator.canShare){
      button(words.prepare,async()=>{
        try {
          imageFile=await makeFile();
          sendButton.hidden=!navigator.canShare({files:[imageFile]});
          if(sendButton.hidden){downloadImage(imageFile);status.textContent=words.saved;}
          else sendButton.focus();
        } catch { status.textContent=words.error; }
      });
      sendButton.addEventListener('click',async()=>{
        if(!imageFile)return;
        try {await navigator.share({files:[imageFile],title});}
        catch(error){if(error.name!=='AbortError')downloadImage(imageFile);}
      });
      actions.append(sendButton);
    }
    const more=el('details');more.open=open;more.append(el('summary',words.more));
    const socials=el('div');socials.className='share-controls';
    for(const [name,href] of targets(url,title,new URL('assets/og-'+lang+'.png',root).href)){
      const anchor=el('a',name);anchor.href=href;anchor.title=name;anchor.dataset.platform=name;withIcon(anchor,name);
      if(href.startsWith('https:'))anchor.addEventListener('click',event=>{
        if(document.body.dataset.networkMode==='offline'||!navigator.onLine){
          event.preventDefault();status.textContent=lang==='el'?'Η διαδικτυακή κοινοποίηση απαιτεί σύνδεση.':'Online sharing requires a connection.';
        }
      });
      if(href.startsWith('https:')){anchor.target='_blank';anchor.rel='noopener noreferrer';}
      socials.append(anchor);
    }
    more.append(socials,el('p',words.manual));
    panel.append(actions,field,qr,more,status);
    previousLanguage=lang;
  };
  refresh();
  control.addEventListener('change',refresh);
  control.addEventListener('atlas-channel-options',refresh);
  new MutationObserver(()=>{
    if(document.documentElement.lang!==previousLanguage)refresh();
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
