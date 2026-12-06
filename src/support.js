// SPDX-License-Identifier: AGPL-3.0-only
const methods={
  bitcoin:{name:'Bitcoin (BTC)',kind:'bitcoinKind',logo:'bitcoin.svg',action:'copyAddress'},
  revolut:{name:'Revolut',kind:'once',logo:'revolut.png',action:'revolutAction',hosts:['revolut.me','revolut.com','www.revolut.com']},
  paypal:{name:'PayPal',kind:'once',logo:'paypal.png',action:'paypalAction',hosts:['paypal.me','www.paypal.me','paypal.com','www.paypal.com']},
  facebook:{name:'Facebook Subscription',kind:'monthly',logo:'facebook.svg',action:'facebookAction',hosts:['facebook.com','www.facebook.com']},
};

export function destination(value,hosts) {
  try {
    const url=new URL(value);
    if(url.protocol==='https:'&&hosts.includes(url.hostname)&&!url.username&&!url.password&&!url.port) return url.href;
  } catch { /* Invalid or absent public destination. */ }
  return null;
}

export function visibleMethods(config) {
  if(config?.support!==true) return [];
  return Object.entries(methods).flatMap(([key,method])=>{
    const option=config[key];
    if(option?.enabled!==true) return [];
    const value=typeof option.address==='string'?option.address.trim():'';
    const address=key==='bitcoin'&&/^(?:bc1[a-z0-9]{11,90}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/.test(value)?value:null;
    const url=method.hosts?destination(option.url,method.hosts):null;
    const qr=typeof option.qr==='string'&&/^assets\/support\/qr\/[a-z0-9_-]+\.png$/i.test(option.qr)?option.qr:null;
    return url||address?[{key,...method,address,url,qr}]:[];
  });
}

export function mountSupport(document,root,word,config) {
  const section=document.getElementById('donate'), trigger=document.getElementById('donate-button');
  const host=document.getElementById('payment-options');
  const create=(tag,text='')=>{
    const node=document.createElement(tag);
    node.textContent=text;
    return node;
  };
  const labels=node=>{
    node.dataset.copy=node.textContent;
    node.textContent=word(node.dataset.copy);
    return node;
  };
  const sync=()=>trigger.setAttribute('aria-expanded',String(section.open));
  document.getElementById('professional').hidden=config?.professional===false;
  const enabled=visibleMethods(config);
  section.hidden=document.getElementById('support-creativity').hidden=!enabled.length;
  trigger.addEventListener('click',()=>{
    section.open=!section.open;
    sync();
    if(section.open) section.querySelector('summary').focus();
  });
  section.addEventListener('toggle',sync);
  for (const method of enabled) {
    const card=create('article');
    card.className='payment-method';card.dataset.method=method.key;
    const title=create('h3');
    const logo=create('img');
    logo.src=new URL(`assets/support/logos/${method.logo}`,root);logo.alt='';logo.width=28;logo.height=28;logo.loading='lazy';
    title.append(logo,create('span',method.name));
    card.append(title,labels(create('p',method.kind)));
    if(method.qr) {
      const qr=create('img');qr.className='support-qr';
      qr.src=new URL(method.qr,root);qr.alt=`QR · ${method.name}`;qr.loading='lazy';qr.width=128;qr.height=128;
      card.append(qr);
    }
    if(method.key==='facebook') card.append(labels(create('p','monthlyNote')));
    if(method.address) {
      const address=create('code',method.address);address.dir='ltr';
      const button=labels(create('button',method.action));
      const status=create('p');status.setAttribute('role','status');
      button.type='button';button.className='support-action';
      button.addEventListener('click',async()=>{
        try {
          await navigator.clipboard.writeText(method.address);
          status.dataset.copy='copiedAddress';
        } catch {
          const range=document.createRange(),selection=document.getSelection();
          range.selectNodeContents(address);
          selection?.removeAllRanges();selection?.addRange(range);
          status.dataset.copy='copyManual';
        }
        status.textContent=word(status.dataset.copy);
      });
      card.append(address,button,status);
    } else {
      const link=labels(create('a',method.action));link.href=method.url;
      link.target='_blank';link.rel='noopener noreferrer';link.className='support-action';
      card.append(link);
    }
    host.append(card);
  }
  sync();
}
