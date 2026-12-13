import {catalog,groups} from '../src/gaia/catalog.mjs'
import {atlasChannels,baseIds} from '../src/orchestra/atlas-catalog.mjs'
const lang=new URLSearchParams(location.search).get('lang')==='el'?'el':'en'
document.documentElement.lang=lang
const by=id=>document.getElementById(id),t=(el,en)=>lang==='el'?el:en
by('lead').textContent=t('Επιλέξτε εμφάνιση, αντιγράψτε τον κώδικα και επικολλήστε τον σε ένα πλαίσιο HTML της ιστοσελίδας σας. Η μουσική ξεκινά με πάτημα.','Choose a layout, copy the code and paste it into an HTML block on your website. Music starts on a click.')
by('copy').textContent=t('Αντιγραφή HTML','Copy HTML')
const opts=by('options')
function choice(label,id,values){
 const l=document.createElement('label'),s=document.createElement('select')
 l.textContent=label;s.id=id;l.append(s);opts.append(l)
 for(const [k,v] of Object.entries(values))s.add(new Option(v,k))
 return s
}
const type=choice('Widget','type',{sticker:'GAIA Sticker',mini:'Mini Radio',radio:'Radio',geometry:'Geometry',earth:'Earth',seismic:'Seismic',voices:'Human Voices',fauna:'Animal Symphony',nature:'Nature',songs:'AI Songs ∞ · Experimental',player:'Full Player',full:'Full Experience'})

const language=choice(t('Γλώσσα','Language'),'lang',{el:'Ελληνικά',en:'English'});language.value=lang
const musicEngine=choice(t('Μηχανή','Engine'),'engine',{atlas:'Infinite Orchestra v3',harmonia:'GAIA HARMONIA v4'})
const group=choice(t('Κατηγορία','Category'),'group',{all:t('Όλες','All'),classic:'Classic Engine',...groups})
const channel=choice(t('Αρχικό κανάλι','Initial channel'),'channel',{})
const lock=choice(t('Επιλογές','Choices'),'lock',{0:t('Αλλαγή καναλιών','Switch channels'),1:t('Ένα κανάλι','Single channel')})
const skin=choice(t('Θέμα','Theme'),'skin',{dark:'Midnight',light:'Daylight'})
const motion=choice(t('Κίνηση','Motion'),'motion',{sticker:'SVG',pulse:'SVG ∞'})
const sizes=['88x31','120x60','125x125','180x150','250x250','300x250','336x280','468x60','728x90','970x250','480x420','800x720','1200x900']
const size=choice(t('Διαστάσεις','Size'),'size',{responsive:'Responsive',screen:'100% × 100vh',...Object.fromEntries(sizes.map(x=>[x,x]))})
const format=choice(t('Κώδικας','Code'),'format',{iframe:'iframe',component:'Web Component'})
const url=p=>new URL(p,location.href)
function channels(){
 const prior=channel.value
 channel.replaceChildren()
 const g=group.value
 for(const id of [...baseIds,...Object.keys(atlasChannels),...Object.keys(catalog)]){
  if(g==='classic'&&!baseIds.includes(id))continue
  if(!['all','classic'].includes(g)&&catalog[id]?.group!==g)continue
  channel.add(new Option((catalog[id]||atlasChannels[id])?.[language.value]??id,id))
 }
 if([...channel.options].some(o=>o.value===prior))channel.value=prior
}
function reset(){
 const k=type.value,st=k==='sticker',lite=['radio','mini','voices','nature','fauna','songs'].includes(k)
 group.value=k==='fauna'?'animals':['voices','nature','songs'].includes(k)?k:'all'
 group.parentNode.hidden=!['radio','mini','fauna'].includes(k)
 for(const o of group.options)o.disabled=k==='fauna'&&!['animals','birds'].includes(o.value)
 channel.parentNode.hidden=st||k==='seismic'
 lock.parentNode.hidden=!lite||k==='mini'
 motion.parentNode.hidden=!st;skin.parentNode.hidden=st||k==='full';format.parentNode.hidden=st
 for(const o of size.options){
  const [w,h]=o.value.split('x').map(Number)
  o.disabled=st?!w:w<265||h<(lite?210:k==='seismic'?250:420)
 }
 size.value=st?'120x60':'responsive'
 channels();update()
}
function update(){
 const k=type.value,l=language.value,s=size.value,g=group.value
 let [width,height]=s.split('x')
 if(s==='responsive'||s==='screen'){
  width='100%';height=s==='screen'?'100vh':({songs:365,mini:255,radio:330,geometry:790,earth:590,seismic:420,player:730,full:920})[k]||270
 }
 const light=['mini','radio','seismic','voices','nature','fauna','songs'].includes(k)
 musicEngine.parentElement.hidden=g==='classic'||['sticker','seismic'].includes(k)
 const target=url(light?'radio.html':'embed.php')
 target.search=new URLSearchParams({widget:k,lang:l,channel:channel.value,group:g==='classic'?'all':g,engine:g==='classic'?'classic':musicEngine.value,skin:skin.value,lock:lock.value})
 const frame=document.createElement('iframe')
 frame.src=target;frame.title='SEISMORADIO PYTHAGORAS ∞ · '+type.selectedOptions[0].text
 frame.loading='lazy';frame.allowFullscreen=true;frame.referrerPolicy='no-referrer'
 frame.sandbox='allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads allow-forms'
 frame.style.cssText='border:0;width:'+(width==='100%'?width:width+'px')+';height:'+height+(height==='100vh'?'':'px')+';max-width:100%'
 let code=frame.outerHTML
 if(k==='sticker'){
  const a=document.createElement('a'),img=new Image();a.href=url(l==='el'?'../':'../en/');a.target='_blank';a.rel='noopener'
  img.src=url(motion.value+'.svg');img.width=+width;img.height=+height;img.alt='SEISMORADIO PYTHAGORAS ∞ · Lykourgos Kekempanos · Greece · dOs.Gr';a.append(img);code=a.outerHTML
  by('preview').replaceChildren(a)
 }else{
  by('preview').replaceChildren(frame)
  if(format.value==='component'){
   const tag=document.createElement('gaia-radio');tag.setAttribute('src',target);tag.setAttribute('width',width);tag.setAttribute('height',height)
   code='<script defer src="'+url('gaia.js')+'"></script>\n'+tag.outerHTML
  }
 }
 by('code').value=code;by('message').textContent=''
}
opts.onchange=e=>{if(e.target===type)return reset();if([group,language].includes(e.target))channels();update()}
by('copy').onclick=async()=>{try{await navigator.clipboard.writeText(by('code').value);by('message').textContent='✓'}catch{by('code').select();by('message').textContent='Ctrl / ⌘ + C'}}
reset()
