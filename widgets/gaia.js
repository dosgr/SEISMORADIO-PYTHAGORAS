(()=>{
 const root=new URL('../',document.currentScript.src)
 if(customElements.get('gaia-radio'))return
 customElements.define('gaia-radio',class extends HTMLElement{
  connectedCallback(){
   if(this.shadowRoot)return
   const target=new URL(this.getAttribute('src'),root)
   if(target.origin!==root.origin||!['widgets/embed.php','widgets/radio.html'].some(path=>target.pathname===root.pathname+path))return
   const f=document.createElement('iframe');f.loading='lazy';f.title='SEISMORADIO PYTHAGORAS ∞ — GAIA HARMONIA v4.0.0';f.src=target;f.referrerPolicy='no-referrer'
   f.sandbox='allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads allow-forms'
   f.allowFullscreen=true;f.style.border='0';f.style.maxWidth='100%'
   f.style.width=this.getAttribute('width')==='100%'?'100%':(+this.getAttribute('width')||360)+'px'
   f.style.height=this.getAttribute('height')==='100vh'?'100vh':(+this.getAttribute('height')||300)+'px'
   this.attachShadow({mode:'open'}).append(f)
  }
 })
})()
