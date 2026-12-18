// SPDX-License-Identifier: AGPL-3.0-only
import {catalog} from '../gaia/catalog.mjs'
import {categories} from '../orchestra/atlas-catalog.mjs'
const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text||''})
const fold=x=>x.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ς','σ')
export function navigation(select){
 const trigger=make('button'),panel=make('section'),search=make('input'),list=make('div')
 trigger.id='stationButton';trigger.type='button';trigger.setAttribute('aria-controls','stationPanel')
 trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-haspopup','dialog')
 panel.id='stationPanel';panel.hidden=true;panel.setAttribute('role','dialog')
 search.type='search';panel.append(search,list)
 select.hidden=true;select.style.display='none';select.after(trigger);document.body.append(panel)
 const lang=()=>document.documentElement.lang==='el'?'el':'en'
 function update(){
  const title=select.parentNode.querySelector('span').textContent
  trigger.textContent=select.selectedOptions[0]?.textContent||title
  trigger.setAttribute('aria-label',title+' · '+trigger.textContent)
  panel.setAttribute('aria-label',title)
  search.placeholder=lang()==='el'?'Αναζήτηση καναλιών':'Search channels'
  search.setAttribute('aria-label',search.placeholder)
 }
 function close(focus=false){
  if(panel.hidden)return
  panel.hidden=true;trigger.setAttribute('aria-expanded','false')
  if(focus)trigger.focus({preventScroll:true})
 }
 function position(){
  if(panel.hidden)return
  const r=trigger.getBoundingClientRect(),width=Math.min(innerWidth-16,Math.max(330,r.width))
  const below=innerHeight-r.bottom-12,above=r.top-12,up=above>below&&below<310
  const height=Math.min(450,Math.max(0,innerHeight-16),Math.max(210,up?above:below))
  Object.assign(panel.style,{width:width+'px',maxHeight:height+'px',left:Math.max(8,Math.min(innerWidth-width-8,r.left))+'px',top:Math.max(8,Math.min(innerHeight-height-8,up?r.top-height-4:r.bottom+4))+'px'})
 }
 function draw(){
  const l=lang(),cmp=new Intl.Collator(l,{sensitivity:'base',numeric:true}).compare,groups=new Map(),q=fold(search.value.trim())
  const engine=document.getElementById('music-engine')
  if(engine.value!=='classic'&&!document.body.dataset.widget){
   const classic=[...select.options].filter(o=>o.parentNode===select&&!o.disabled&&!o.hidden).map(o=>({opt:{textContent:o.textContent+' · Classic',value:o.value,classic:true}})).filter(x=>fold(x.opt.textContent).includes(q))
   if(classic.length)groups.set('Classic Engine',classic)
  }
  for(const opt of select.options){
   if(opt.disabled||opt.hidden||opt.closest('optgroup')?.disabled)continue
   const parent=opt.closest('optgroup'),name=parent?.label||categories.original[l]
   const item=catalog[opt.value],sub=parent?.dataset.gaia==='songs'?item.language:''
   if(!fold([name,opt.textContent,item?.el,item?.en,sub].join(' ')).includes(q))continue
   if(!groups.has(name))groups.set(name,[])
   groups.get(name).push({opt,sub,item})
  }
  list.replaceChildren();list.scrollTop=0
  function section(root,name,rows){
   const el=make('details'),head=make('summary',name+' ('+rows.length+')')
   el.open=!!q;el.classList.toggle('chosen',rows.some(r=>r.opt.selected))
   el.append(head);root.append(el);return el
  }
  function options(root,rows,locale){
   const compare=new Intl.Collator(locale,{numeric:true,sensitivity:'base'}).compare
   const title=x=>x.sub?x.item[x.sub]:x.opt.textContent
   for(const {opt} of rows.sort((a,b)=>compare(title(a),title(b)))){
    const btn=make('button',opt.textContent);btn.type='button';btn.dataset.station=(opt.classic?'classic:':'')+opt.value
    if(opt.selected)btn.setAttribute('aria-current','true')
    btn.onclick=()=>{close(true);if(opt.classic){
     engine.dataset.requested=opt.value;engine.value='classic';engine.dispatchEvent(new Event('change',{bubbles:true}));return
    }if(!opt.selected){select.value=opt.value;select.dispatchEvent(new Event('change',{bubbles:true}))}}
    root.append(btn)
   }
  }
  for(const name of [...groups.keys()].sort(cmp)){
   const rows=groups.get(name),root=section(list,name,rows)
   if(rows[0].sub){
    const labels={el:l==='el'?'Ελληνικά':'Greek',en:l==='el'?'Αγγλικά':'English'}
    for(const k of Object.keys(labels).sort((a,b)=>cmp(labels[a],labels[b]))){
     const subset=rows.filter(x=>x.sub===k)
     if(subset.length)options(section(root,labels[k],subset),subset,k)
    }
   }else options(root,rows,l)
  }
  if(!groups.size)list.append(make('p',l==='el'?'Κανένα αποτέλεσμα':'No matches'))
  position()
 }
 trigger.onclick=()=>{
  if(!panel.hidden)return close(true)
  ;(document.fullscreenElement||document.body).append(panel)
  update();search.value='';panel.hidden=false;trigger.setAttribute('aria-expanded','true');draw();search.focus({preventScroll:true})
 }
 search.oninput=draw
 panel.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();close(true);return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  const nodes=[...panel.querySelectorAll('input,summary,button')].filter(n=>n.getClientRects().length)
  e.preventDefault();nodes[(nodes.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+nodes.length)%nodes.length].focus()
 }
 for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{if(!panel.contains(e.target)&&!trigger.contains(e.target))close()},true)
 addEventListener('resize',position);addEventListener('scroll',position,{passive:true})
 select.addEventListener('change',()=>{update();close()})
 new MutationObserver(()=>{update();close()}).observe(select,{childList:true,subtree:true})
 update()
}
