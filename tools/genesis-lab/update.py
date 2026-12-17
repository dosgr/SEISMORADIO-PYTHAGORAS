from pathlib import Path
def patch(file,*pairs):
 p=Path('app/src')/file
 s=p.read_text()
 for a,b in pairs:
  assert a in s,(file,a)
  s=s.replace(a,b)
 p.write_text(s)
for file in ['harmonia/sound.mjs','gaia/director.mjs','genesis/ui.mjs']:
 patch(file,('// SPDX-License-Identifier: AGPL-3.0-only',"// SPDX-License-Identifier: AGPL-3.0-only\nimport {lease} from '../genesis/pool.mjs'"),('new Worker(new URL(', 'lease(new URL('),("import.meta.url),{type:'module'})","import.meta.url))"))
patch('harmonia/sound.mjs',('finally{worker.terminate()','finally{worker.park()'))
patch('genesis/ui.mjs',('worker?.terminate()','worker?.park()'),('tempo.onchange=()=>{tempo.oninput();save', 'const showTempo=tempo.oninput;tempo.oninput=tempo.onchange=()=>{showTempo();if(get("tempo","0")===tempo.value)return;save'))
patch('gaia/director.mjs',('worker.terminate()','worker.park()'))
patch('genesis/select.mjs',('export const speed=()=>Math.pow(2,Math.max(-4,Math.min(8,Number(get(\'tempo\'))||0))/16)',"""export const ratio=v=>2**(Math.max(-4,Math.min(8,v))/(v>0?8:16))
export const speed=()=>ratio(Number(get('tempo'))||0)"""))
patch('app.js',("closest('label').hidden=classicRadio()","closest('label').hidden=false"),("group.label='GAIA · '+name","group.label=key==='christmas'?'GAIA CHRISTMAS ∞':'GAIA · '+name"),('if(entry.group===key)','if((entry.category||entry.group)===key)'))
patch('audio.js',("import {speed,adjust,get}", "import {arrangeProgram} from './genesis/performance.mjs'\nimport {speed,adjust,get}"),("if(this.engine==='atlas'&&this.activeEngine===this.engine&&this.layer&&this.playing&&this.channel===this.activeChannel) this.transition();","if(this.layer&&this.playing&&this.activeEngine==='atlas')for(const bus of [this.layer.dry,this.layer.wet])bus.gain.setTargetAtTime(trim('atlas',this.gaiaChoice?.()?.id||this.channel)*playbackGain(this.channel,program),this.context.currentTime,.12);"),("adjust(result.phrase,speed())","adjust(this.activeEngine==='classic'?arrangeProgram(result.phrase,this.program):result.phrase,speed())"),('document.hidden?16:4.7','document.hidden?10:1.15'),('document.hidden?12:2.4','document.hidden?8:1.05'),('if(this.next<now-.06) {','if(this.next<now-.06) {this.lateTicks=(this.lateTicks||0)+1;'))
patch('gaia/ui.mjs',("plan.bpm+' BPM","plan.bpm.toFixed(1)+' BPM"),('profile?[profile.group]:[]',"profile&&profile.group!=='christmas'?[profile.group]:[]"))
patch('harmonia/ui.mjs',("f.plan[0].bpm+' BPM","f.plan[0].bpm.toFixed(1)+' BPM"))
patch('harmonia/score.mjs',("import {catalog}", "import {arrangeProgram} from '../genesis/performance.mjs'\nimport {catalog}"),('speed>1.415','speed>2'),('frames.push({genre:', 'frames.push(arrangeProgram({genre:'),('offset:boundaries[i]})','offset:boundaries[i]},program))'))
patch('harmonia/live.mjs',("const valid=()", """function changeProgram(){
  if(!active)return
  for(const s of [active,upcoming]){
   if(!s||s.meta.program===a.program)continue
   const other=plan({...s.meta,program:'original'})
   for(let i=s===active?index:0;i<s.frames.length;i++){
    const f=s.frames[i],base=other.frames[i]
    if(!base)continue
    f.raw??=f.notes.filter(n=>!['environment','reflection'].includes(n.role))
    f.notes=arrangeProgram({...f,notes:f.raw},a.program).notes
    f.program=a.program
   }
   s.meta.program=a.program
  }
 }
 const valid=()"""),("import {retime}", "import {arrangeProgram} from '../genesis/performance.mjs'\nimport {retime}"),("  retime(active","  changeProgram();retime(active"),('   const other=plan({...s.meta,program:\'original\'})',''),(',base=other.frames[i]',''),('    if(!base)continue',''),('Math.max(1.6,Math.min(4,1.8+active.meta.q*.6))','1.15'),('  while(a.pending.length','  a.pending.sort((x,y)=>x.time-y.time)\n  while(a.pending.length'),('if(row.end<now)continue','if(row.end<now){a.lateTicks=(a.lateTicks||0)+1;continue}'),('  if(!valid())return\n  a.bank=bank','  if(!valid())return\n  if(s.error)throw Error(s.error)\n  a.bank=bank'))
patch('gaia/score.mjs',("import {resonators}","import {arrangeProgram} from '../genesis/performance.mjs'\nimport {resonators}"),('return {genre:profile.base','return arrangeProgram({genre:profile.base'),('?.length]}\n}', '?.length]},program)\n}'))
