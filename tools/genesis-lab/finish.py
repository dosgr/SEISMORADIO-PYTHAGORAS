exec(open('dev/update.py').read().split('for file in')[0])
patch('gaia/ensemble.mjs',(" if(['voices','grand'].includes(profile.group)){"," if(profile.id==='gaia-christmas-symphony')profile={...profile,group:'voices',i:9}\n if(['voices','grand'].includes(profile.group)){"),(' const index=profile.i,mixed=',""" if(profile.id==='gaia-christmas-symphony'){
   if(phrase.index%4===0)return
   profile={...profile,group:'voices',i:9}
 }
 const index=profile.i,mixed="""))
patch('gaia/ui.mjs',("profile&&profile.group!=='christmas'?[profile.group]:[]","profile?.id==='gaia-christmas-symphony'?['voices']:profile&&profile.group!=='christmas'?[profile.group]:[]"),("catalog[opt.value]?.group!==category","(catalog[opt.value]?.category||catalog[opt.value]?.group)!==category"))
patch('orchestra/orchestra-catalog.mjs',('export const resonators = {',"""export const resonators = {
  winterSax: {ratios:[1,2.003,2.997,4.006,5.01,6.01],amplitudes:[.94,.69,.34,.26,.115,.065],attack:.048,decay:[1,.92,.78,.62,.48,.39],mix:.22,breath:true},"""))
patch('gaia/score.mjs',('16251420 softReed','16251420 winterSax'),("   if(swing)for(const n of notes)if(n.role==='lead'&&n.time%unit>unit*.3)n.time=Math.min(duration-.05,n.time+.13*unit)","""   if(swing)for(const n of notes)if(n.role==='lead'){
     if(n.time%unit>unit*.3)n.time=Math.min(duration-.05,n.time+.13*unit)
     n.slide=-22;n.vibrato=9
   }
   if(profile.id.endsWith('-symphony')){
    for(let j=0;j<2;j++){add('horn','answer',degree((index+j)%5),bar*j+.08,bar*.72,46,.32);add('strings','texture',degree(4),bar*j,bar*.95,32,-.32)}
   }"""))
patch('harmonia/score.mjs',("if(orchestral&&!lang)add('strings','texture',degree(x),b*j,b*.96,43,-.35)","if(orchestral&&!lang){add('strings','texture',degree(x),b*j,b*.96,43,-.35);if(q<2)add('horn','answer',degree(x-2),b*j+.04,b*.76,42,.35)}"))
patch('genesis/gain.mjs',('const trims={',"""const trims={
 "atlas:gaia-christmas-traditional":1.95,"atlas:gaia-christmas-symphony":1.16,"atlas:gaia-christmas-jazz":1.73,"atlas:gaia-christmas-ambient":1.2,"atlas:gaia-christmas-songs":0.76,
 "harmonia:gaia-christmas-traditional":2.35,"harmonia:gaia-christmas-symphony":1.0,"harmonia:gaia-christmas-jazz":2.48,"harmonia:gaia-christmas-ambient":1.55,"harmonia:gaia-christmas-songs":0.76,"""))
patch('audio.js',('const timed=adjust(', 'const rate=speed();const timed=adjust('),('result.phrase,speed());const next','result.phrase,rate);const next'),('queue.push({algorithm:engine.version','queue.push({rate,algorithm:engine.version'),('  setProgram(program) {',"""  retimeBars(rate){
    // Leave scheduled sound intact. Only move notes beyond the scheduling horizon.
    if(!this.playing||this.hRun||!this.layer||this.layer.gaia)return;
    const f=this.produced.at(-1),now=this.context.currentTime;
    if(!f||f.generation!==this.generation||!f.rate||f.rate===rate)return;
    let at=0;
    const bars=f.phrase.plan||[],cut=now+(document.hidden?8:1.05);
    let j=0;
    while(j<bars.length&&f.start+at<=cut)at+=bars[j++].duration;
    if(j>=bars.length)return;
    const k=f.rate/rate;
    for(const n of f.phrase.notes)if(n.time>=at){n.time=at+(n.time-at)*k;n.duration*=k}
    for(const pending of this.pending)if(pending.time>=f.start+at)pending.time=f.start+at+(pending.time-f.start-at)*k;
    for(;j<bars.length;j++){bars[j].duration*=k;bars[j].bpm/=k}
    f.phrase.duration=at+(f.phrase.duration-at)*k;
    f.end=this.next=f.start+f.phrase.duration;f.rate=rate;
  }
  setProgram(program) {"""))
patch('genesis/ui.mjs',("import {get,cast,isIris}","import {get,cast,isIris,speed}"),("save('tempo',tempo.value);audio.queue=[];audio.tick()","save('tempo',tempo.value);audio.queue=[];audio.retimeBars(speed());cancelAnimationFrame(audio.tempoFrame);audio.tempoFrame=requestAnimationFrame(()=>audio.tick())"))
patch('harmonia/live.mjs',('  const now=c.currentTime,end=begin+active.length',"""  const now=c.currentTime,end=begin+active.length
  if(active.error){fail(active.error);return}"""))
patch('genesis/pool.mjs',('function evict(){','function evict(){'),("globalThis.addEventListener?.('pagehide',evict)","globalThis.addEventListener?.('pagehide',()=>{evict();pcm.clear();bytes=0})"))
