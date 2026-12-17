from pathlib import Path
def edit(path,*pairs):
 p=Path('app')/path
 s=p.read_text()
 for a,b in pairs:
  assert a in s,(path,a)
  s=s.replace(a,b)
 p.write_text(s)
for name in ['index.html','en/index.html']:
 edit(name,('step=".025" value=".7"','step=".025" value="1"'),('<button type="button" class="small-icon full" id="fullscreen"','<button type="button" class="small-icon" id="boost20" aria-pressed="true">BOOST +20%</button>\n          <button type="button" class="small-icon full" id="fullscreen"'))
edit('src/style.css',('#volume{width:clamp(55px,10vw,112px)}','''#volume{width:clamp(55px,10vw,112px)}
#boost20{font:600 .68rem var(--mono);letter-spacing:0;white-space:nowrap;width:auto;padding:0 7px;min-height:32px;flex:none}
#boost20[aria-pressed=false]{color:#a7bacd;background:#0f2030;border-color:#2c4157}
@media(max-width:700px){.controls .transport{flex-wrap:wrap;gap:8px}.controls .transport .listen-state{flex:1 1 calc(100% - 78px)}.transport #volume{flex:1}#boost20{min-height:40px}}'''))
edit('src/app.js',('volume:.7','volume:1'),("by('volume').value=prefs.volume;", """by('volume').value=prefs.volume;
const plus20=by('boost20');
plus20.setAttribute('aria-pressed',String(audio.plus20));
plus20.onclick=()=>{
  audio.setPlus20(!audio.plus20);
  plus20.setAttribute('aria-pressed',String(audio.plus20));
  try{localStorage.setItem('genesis.plus20',audio.plus20?'1':'0')}catch{}
};"""))
edit('src/audio.js',('this.volume=.7','this.volume=1;this.plus20=get("plus20","1")==="1"'),('this.volumeNode.connect(this.analyzer)',"""// Master caps absolute sample amplitude at .733. Even at +20% this stays below .88.
    this.outputTrim=context.createGain();
    this.outputTrim.gain.value=this.plus20?1.2:1;
    this.volumeNode.connect(this.outputTrim).connect(this.analyzer)"""),('high.connect(limiter).connect(this.volumeNode);',"""const guard=context.createWaveShaper();
      guard.curve=Float32Array.from({length:4097},(_,i)=>{
        const x=i/2048-1,a=Math.abs(x);
        return a<=.63?x:Math.sign(x)*(.63+.103*Math.tanh((a-.63)/.103));
      });
      high.connect(limiter).connect(guard).connect(this.volumeNode);"""),('  setVolume(volume,muted) {',"""  setPlus20(on) {
    this.plus20=!!on;
    if(this.outputTrim)this.outputTrim.gain.setTargetAtTime(on?1.2:1,this.context.currentTime,.022);
  }
  setVolume(volume,muted) {"""))
edit('src/genesis/select.mjs',("get('tempo')","get('tempo','4')"))
edit('src/genesis/ui.mjs',("import {lease}", "import {phraseVoice,voiceTempo} from './articulation.mjs'\nimport {lease}"),("get('tempo','0')","get('tempo','4')"),('get("tempo","0")','get("tempo","4")'),('max="8" step=".5" value="0"','max="8" step=".5" value="4"'),(' <label>Tempo',""" <label style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${t('Ταχύτητα φωνής AI','AI Voice Tempo')} <input id="gVoiceTempo" type="range" min="-4" max="4" step=".5" value="0" style="width:118px"><output id="gVoiceValue" for="gVoiceTempo"></output></label>
 <label>Tempo"""),(" const restart=async", """ const vt=$('VoiceTempo'),out=$('VoiceValue')
 vt.value=voiceTempo()
 const display=()=>out.value=(+vt.value>0?'+':'')+vt.value
 display()
 vt.oninput=vt.onchange=()=>{display();save('voiceTempo',vt.value)}
 const restart=async"""),('const list=cast([part],1,pick)','const list=cast([part],1,pick),vtAtClick=voiceTempo()'),('src.buffer.copyToChannel(pcm,0);src.connect','src.buffer.copyToChannel(pcm,0);const raw=src.buffer;raw.beats=v.syllables.map(x=>x.beats);src.connect'),('src.buffer=ctx.createBuffer(1,pcm.length,rate);src.buffer.copyToChannel(pcm,0);const raw=src.buffer;raw.beats=v.syllables.map(x=>x.beats);','const raw=ctx.createBuffer(1,pcm.length,rate);raw.copyToChannel(pcm,0);raw.beats=v.syllables.map(x=>x.beats);src.buffer=phraseVoice(ctx,raw,1,Infinity,vtAtClick);'))
for name in ['src/harmonia/sound.mjs','src/gaia/director.mjs']:
 edit(name,("import {fitVoice} from '../genesis/time.mjs'","import {phraseVoice} from '../genesis/articulation.mjs'"),('buffer.scoredAt=', 'buffer.beats=part.syllables.map(x=>x.beats);buffer.scoredAt='),*( [('fitVoice(c,raw,s.meta.speed||1)','phraseVoice(c,raw,s.meta.speed||1,phrase.duration-.14)')] if 'harmonia' in name else [('fitVoice(c,buffer,speed())','phraseVoice(c,buffer,speed(),frame.phrase.duration-.06)')]))
for name in ['build.json','sw.js','src/project/offline-storage.mjs']:
 edit(name,('genesis-500-final','genesis-500-controls1'))
