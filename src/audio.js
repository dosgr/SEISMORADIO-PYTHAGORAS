// SPDX-License-Identifier: AGPL-3.0-only
import {trim} from './genesis/gain.mjs'
import {arrangeProgram} from './genesis/performance.mjs'
import {speed,adjust,get} from './genesis/select.mjs'
import * as atlas from './orchestra/atlas.mjs';
import * as classic from './phrase-score.mjs';
const engines={classic,atlas};
import {renderOrchestraNote} from './orchestra/orchestra-audio.mjs';

import {atlasChannels} from './orchestra/atlas-catalog.mjs';
import {relaxationPalettes} from './orchestra/relaxation.mjs';
import {playbackGain} from './orchestra/playback-mix.mjs';

const bankURL=new URL('../assets/bank/',import.meta.url);
const phraseBankURL=new URL('../assets/lab-bank/',import.meta.url);
const sustained=new Set(['strings','cello','violin','horn','clarinet','flogera','accordion','orbit','air']);
const styles={
 ambient:['piano','harp','cello','strings'],symphony:['cello','violin','horn','strings','harp','timpani'],
 space:['glass','pluck','piano','orbit','bass','drums'],traditional:['clarinet','violin','flogera','laouto','santouri','daouli'],
 bouzouki:['bouzouki','baglamas','tzouras','guitar','accordion'],
};
const noteMix={piano:.23,harp:.17,cello:.22,strings:.15,horn:.18,violin:.22,clarinet:.27,
  flogera:.17,laouto:.14,santouri:.14,daouli:.17,bouzouki:.25,baglamas:.19,tzouras:.21,
  guitar:.14,accordion:.14,bass:.21,drums:.20,orbit:.17,glass:.17,pluck:.18,timpani:.20};

export class EarthAudio {
  constructor(onChange) {
    this.onChange=onChange;
    this.rows=[];this.produced=[];this.activity=[];
    this.bank=new Map();this.layers=new Set();this.pending=[];this.channelStates=new Map();
    this.engine='atlas';this.activeEngine='atlas';this.stateKey=null;this.channel='ambient';this.program='original';this.volume=1;this.plus20=get("plus20","1")==="1";this.muted=false;this.bufferSeconds=150;
    this.playing=false;this.token=0;this.initialSeed=crypto.getRandomValues(new Uint32Array(1))[0];
    this.quality='samples';this.savedWindow=48;this.generation=0;
  }
  async prepare() {
    if(this.context) {await this.context.resume();return;}
    const Audio=window.AudioContext||window.webkitAudioContext;
    this.context=new Audio({latencyHint:'playback'});
    const context=this.context;
    this.input=context.createGain();this.input.gain.value=.86;
    this.volumeNode=context.createGain();
    this.analyzer=context.createAnalyser();
    this.analyzer.fftSize=256;this.analyzer.smoothingTimeConstant=.82;
    this.room=context.createConvolver();this.room.normalize=false;this.room.buffer=this.impulse();
    const wet=context.createGain();wet.gain.value=.18;
    this.room.connect(wet).connect(this.input);
    const high=context.createBiquadFilter();high.type='highpass';high.frequency.value=26;high.Q.value=.7;
    this.input.connect(high);
    // Master caps absolute sample amplitude at .733. Even at +20% this stays below .88.
    this.outputTrim=context.createGain();
    this.outputTrim.gain.value=this.plus20?1.2:1;
    this.volumeNode.connect(this.outputTrim).connect(this.analyzer).connect(context.destination);
    this.setVolume(this.volume,this.muted);
    await context.resume();
    try {
      const response=await fetch(new URL('room.wav',phraseBankURL));
      if(response.ok) this.room.buffer=await context.decodeAudioData(await response.arrayBuffer());
    } catch { /* The local impulse remains available if the room file fails. */ }
    try {
      await context.audioWorklet.addModule(new URL('master-worklet.js',import.meta.url));
      const worklet=new AudioWorkletNode(context,'earth-master',{outputChannelCount:[2]});
      this.master=worklet;worklet.port.postMessage(get('boost','1')==='1');high.connect(worklet).connect(this.volumeNode);
      worklet.port.onmessage=()=>this.tick();
    } catch {
      const limiter=context.createDynamicsCompressor();
      limiter.threshold.value=-5;limiter.knee.value=3;limiter.ratio.value=5;
      const guard=context.createWaveShaper();
      guard.curve=Float32Array.from({length:4097},(_,i)=>{
        const x=i/2048-1,a=Math.abs(x);
        return a<=.63?x:Math.sign(x)*(.63+.103*Math.tanh((a-.63)/.103));
      });
      high.connect(limiter).connect(guard).connect(this.volumeNode);
    }
    this.timer=setInterval(()=>this.tick(),200);
  }
  impulse() {
    const c=this.context, len=Math.floor(c.sampleRate*2.7), buffer=c.createBuffer(2,len,c.sampleRate);
    for(let channel=0;channel<2;channel++) {
      const output=buffer.getChannelData(channel);
      let seed=38155+channel*121, low=0;
      for(let i=0;i<len;i++) {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        low+=(seed/2147483648-1-low)*.40;
        const t=i/c.sampleRate;
        output[i]=low*Math.exp(-t*3)*Math.min(t/.11,1)*.025;
      }
      const offsets=channel?[.033,.056,.091,.143]:[.028,.049,.079,.114];
      offsets.forEach((time,i)=>output[Math.round(time*c.sampleRate)]+=.58/(i+1));
    }
    return buffer;
  }
  async loadBank(channel,signal) {
    if(this.loadedChannel===channel) return this.bank;
    const indexes=[phraseBankURL,bankURL];
    const fetchIndex=async root=>{
      const response=await fetch(new URL('index.json',root),{signal});
      if(!response.ok) throw Error('instrument index');
      return response.json();
    };
    const [newIndex,oldIndex]=await Promise.all(indexes.map(fetchIndex));
    const atlas=atlasChannels[channel];
    const identities=channel==='universal'?Object.keys(atlasChannels):relaxationPalettes[channel]??[channel];
    const variants=identities.flatMap(id=>atlasChannels[id]?.orchestras??[]);
    const voices=atlas?[...new Set(variants.flat())]:styles[channel];
    const entries=voices.flatMap(instrument=>{
      const modern=newIndex[instrument];
      const samples=modern??oldIndex[instrument]??[];
      return samples.map(sample=>({sample,instrument,root:modern?phraseBankURL:bankURL}));
    });
    const result=new Map();
    let cursor=0;
    const load=async()=>{
      while(cursor<entries.length&&!signal.aborted) {
        const {sample,instrument,root}=entries[cursor++];
        const response=await fetch(new URL(sample.file,root),{signal});
        if(!response.ok) throw Error(sample.file);
        const buffer=await this.context.decodeAudioData(await response.arrayBuffer());
        const list=result.get(instrument)??[];
        list.push({...sample,buffer});
        result.set(instrument,list);
      }
    };
    await Promise.all(Array.from({length:3},load));
    for(const samples of result.values()) {
      samples.sort((a,b)=>a.root-b.root||(a.layer??0)-(b.layer??0)||a.file.localeCompare(b.file));
    }
    return result;
  }
  setPlus20(on) {
    this.plus20=!!on;
    if(this.outputTrim)this.outputTrim.gain.setTargetAtTime(on?1.2:1,this.context.currentTime,.022);
  }
  setVolume(volume,muted) {
    this.volume=volume; this.muted=muted;
    if(this.context) this.volumeNode.gain.setTargetAtTime(muted?0:volume**1.5,this.context.currentTime,.065);
  }
  setChannel(channel) {
    if(this.channel===channel) return;
    this.channel=channel;
    if(this.playing) this.start(channel);
  }
  setRows(rows) {
    const signature=rows.map(row=>[row.id,row.windowStart,row.sha256].join(':')).join(',');
    if(signature===this.signature) return;
    this.signature=signature;this.rows=rows;
    if(!this.layer&&this.playing&&this.activeChannel===this.channel&&rows.length) this.transition(.28);
    if(this.layer) {
      this.queue=[]; // The generated reserve is uncommitted. Keep audible notes and committed musical state.
      this.fill();
    }
  }
  async start(channel=this.channel, align=false) {
    const token=++this.token;
    this.channel=channel;
    this.playing=true;
    this.onChange('loadingAudio');
    this.controller?.abort();
    const controller=new AbortController();
    this.controller=controller;
    this.preparing??=this.prepare().catch(error=>{this.preparing=null;throw error;});
    await this.preparing;
    await this.context.resume();
    if(token!==this.token||!this.playing) return;
    let bank;
    try {
      bank=await this.loadBank(channel,controller.signal);
    } catch {
      if(token!==this.token||!this.playing) return;
      bank=new Map();
    }
    if(token!==this.token||!this.playing) return;
    if(align && this.layer && (channel!==this.activeChannel||this.engine!==this.activeEngine)) {
      const now=this.context.currentTime;
      const frame=this.produced.findLast(item=>item.start<=now&&item.end>now&&item.generation===this.generation);
      let boundary=frame?.start;
      for(const bar of frame?.phrase.plan ?? []) {
        boundary+=bar.duration;
        if(boundary>now+.08)break;
      }
      const delay=boundary-now-.07;
      if(delay>0 && delay<2.2)await new Promise(resolve=>setTimeout(resolve,delay*1000));
      if(token!==this.token||!this.playing)return;
    }
    this.bank=bank;
    this.activeChannel=channel;
    this.activeEngine=this.engine;
    this.loadedChannel=bank.size?channel:null;
    this.quality=bank.size?'samples':'synthetic';
    this.transition();
    this.onChange(this.rows.length?'playing':'waitingData');
    this.tick();
  }
  resetOdyssey(seed,state=null,channelStates=[]) {
    this.initialSeed=seed;
    this.state=state;
    this.stateKey=state?this.engine+':'+state.channel:null;
    this.channelStates=new Map(channelStates);
    this.produced=[];
    this.queue=[];
    this.pending=[];
  }
  transition(fade=.95) {
    const now=this.context.currentTime;
    if(this.layer) this.release(this.layer,fade);
    const targetGain=this.activeEngine==='classic'?trim('classic',this.channel):trim('atlas',this.gaiaChoice?.()?.id||this.channel)*playbackGain(this.channel,this.program);
    const layer={dry:this.context.createGain(),wet:this.context.createGain(),nodes:new Set()};
    for(const [node,target] of [[layer.dry,this.input],[layer.wet,this.room]]) {
      node.gain.value=.001;node.gain.setTargetAtTime(targetGain,now,.45);node.connect(target);
    }
    this.layer=layer;this.layers.add(layer);this.generation++;
    this.queue=[];this.pending=[];this.next=now+.10;
    const key=this.activeEngine+':'+this.channel;
    if(this.stateKey!==key||!this.state) {
      if(this.state&&this.stateKey)this.channelStates.set(this.stateKey,this.state);
      this.state=this.channelStates.get(key)??engines[this.activeEngine].createState(this.initialSeed,this.channel,this.program);
      this.stateKey=key;
      this.channelStates.delete(key);
    }
  }
  release(layer,fade=.25) {
    const stop=this.context.currentTime+fade;
    for(const node of [layer.dry,layer.wet]) node.gain.setTargetAtTime(0,this.context.currentTime,fade*.18);
    for(const node of layer.nodes) {try{node.stop(stop+.05);}catch{}}
    setTimeout(()=>{
      layer.dry.disconnect();layer.wet.disconnect();this.layers.delete(layer);
    },Math.round((fade+.2)*1000));
  }
  clearForMode() {
    this.setRows([]);this.activity=[];
    if(this.layer&&this.playing) {
      this.release(this.layer,.28);
      this.layer=null;this.pending=[];this.queue=[];
      this.onChange('waitingData');
    }
  }
  pause(fade=.25) {
    ++this.token;this.playing=false;this.controller?.abort();this.pending=[];
    if(this.layer){this.release(this.layer,fade);this.layer=null;}
    this.activity=[];this.queue=[];this.onChange('paused');
  }
  retimeBars(rate){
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
    if(f.performance.bars.length>=256)return;
    f.performance.bars.push([j,rate]);
    for(const n of f.phrase.notes)if(n.time>=at){n.time=at+(n.time-at)*k;n.duration*=k}
    for(const pending of this.pending)if(pending.time>=f.start+at)pending.time=f.start+at+(pending.time-f.start-at)*k;
    for(;j<bars.length;j++){bars[j].duration*=k;bars[j].bpm/=k}
    f.phrase.duration=at+(f.phrase.duration-at)*k;
    f.end=this.next=f.start+f.phrase.duration;f.rate=rate;f.revision=(f.revision||0)+1;
  }
  setProgram(program) {
    if(this.program===program) return;
    this.program=program;
    this.queue=[];
    if(this.layer&&this.playing&&this.activeEngine==='atlas')for(const bus of [this.layer.dry,this.layer.wet])bus.gain.setTargetAtTime(trim('atlas',this.gaiaChoice?.()?.id||this.channel)*playbackGain(this.channel,program),this.context.currentTime,.12);
    this.tick();
  }
  fill() {
    if(!this.rows.length||!this.state||!this.layer) return;
    const queue=this.queue;
    const engine=engines[this.activeEngine];
    let state=queue.at(-1)?.after||(this.activeEngine==='classic'?this.state:
      {...this.state,program:this.program,listenerSeed:this.initialSeed});
    let time=queue.at(-1)?.end??this.next;
    while(time-this.next<this.bufferSeconds&&queue.length<130) {
      const inputs=this.rows.map(({id,normal,sha256,windowStart})=>({id,normal,sha256,windowStart}));
      const result=engine.generatePhrase(state,inputs);
      const rate=speed();const timed=adjust(this.activeEngine==='classic'?arrangeProgram(result.phrase,this.program):result.phrase,rate);const next=time+timed.duration;
      queue.push({rate,performance:{rate,program:this.program,bars:[]},algorithm:engine.version,before:state,after:result.state,phrase:timed,inputs,start:time,end:next,records:this.rows});
      state=result.state;time=next;
    }
  }
  tick() {
    if(!this.layer||!this.playing||!this.rows.length||this.context.state!=='running') return;
    const now=this.context.currentTime;
    if(this.next<now-.06) {this.lateTicks=(this.lateTicks||0)+1;this.next=now+.08;this.queue=[];}
    this.fill();
    const horizon=document.hidden?10:1.15;
    while(this.queue.length&&this.queue[0].start<now+horizon) {
      const frame=this.queue.shift();
      for(const note of frame.phrase.notes) this.pending.push({note,time:frame.start+note.time});
      frame.generation=this.generation;
      if(frame.cycleClips){frame.clips=frame.cycleClips[frame.phrase.line];delete frame.cycleClips}
      this.produced.push(frame);
      if(this.produced.length>this.savedWindow) this.produced.shift();
      this.state=frame.after;this.next=frame.end;
      this.onFrame?.({...frame,generation:this.generation});
      this.optionalFrame?.(frame);
    }
    this.pending.sort((a,b)=>a.time-b.time);
    const noteHorizon=document.hidden?8:1.05;
    while(this.pending.length&&this.pending[0].time<now+noteHorizon) {
      const item=this.pending[0];
      const start=Math.max(item.time,now+.008);
      const duration=item.note.duration-(start-item.time);
      if(duration<=.04) {
        this.pending.shift();
        continue;
      }
      if(this.layer.nodes.size>=96) break;
      this.pending.shift();
      this.note({...item.note,duration},start,this.layer);
    }
    this.fill();
    this.activity=this.activity.filter(item=>item.t>now-1.6);
  }
  sampleFor(note) {
    const values=this.bank.get(note.instrument);
    if(!values?.length) return null;
    const root=values.reduce((a,b)=>Math.abs(a.root-note.pitch)<=Math.abs(b.root-note.pitch)?a:b).root;
    const nearest=values.filter(entry=>entry.root===root);
    const layers=[...new Set(nearest.map(entry=>entry.layer??0))];
    const layer=layers[note.velocity>=68?layers.length-1:0];
    const choices=nearest.filter(entry=>(entry.layer??0)===layer);
    return choices[note.variant%choices.length];
  }
  note(note,start,layer) {
    const engine=this.context;
    const origin=Math.max(start,engine.currentTime+.008);
    if(renderOrchestraNote(engine,note,origin,layer)) return;
    const duration=note.duration, end=origin+duration;
    const sustain=sustained.has(note.instrument);
    const sample=this.sampleFor(note);
    let node;
    if(sample){
      node=engine.createBufferSource();node.buffer=sample.buffer;
      node.playbackRate.value=note.instrument==='drums'?1:2**((note.pitch-sample.root)/12);
      if(sample.loopStart&&sample.loopEnd<sample.buffer.duration){node.loop=sustain;node.loopStart=sample.loopStart;node.loopEnd=sample.loopEnd;}
    }else{
      node=engine.createOscillator();node.type=note.instrument==='bass'?'sine':'triangle';
      node.frequency.value=440*2**((note.pitch-69)/12);
    }
    node.detune.setValueAtTime(note.cents+note.slide,origin);
    node.detune.linearRampToValueAtTime(note.cents,origin+Math.min(.11,duration*.38));
    const lfo=note.vibrato>0&&duration>.26?engine.createOscillator():null;
    const lfoGain=lfo?engine.createGain():null;
    if(lfo){
      lfo.frequency.value=5.1+note.variant*.27;
      lfoGain.gain.setValueAtTime(.001,origin);
      lfoGain.gain.linearRampToValueAtTime(note.vibrato,origin+Math.min(.40,duration*.62));
      lfo.connect(lfoGain).connect(node.detune);lfo.start(origin);lfo.stop(end+.65);
    }
    const voice=engine.createGain(),pan=engine.createStereoPanner(),send=engine.createGain();
    const amount=(noteMix[note.instrument]??.16)*(note.velocity/100)**1.6;
    const attack=Math.min(duration*.35,sample?(sustain?.039:.008):sustain?.12:.014);
    voice.gain.setValueAtTime(.0001,origin);
    voice.gain.linearRampToValueAtTime(amount,origin+attack);
    if(note.articulation==='tremolo') {
      for(let i=1;i<Math.floor(duration*17);i++)
        voice.gain.linearRampToValueAtTime(amount*(i%2?.72:1),origin+i/17);
    }
    voice.gain.setTargetAtTime(.0001,end,sustain?.105:.087);
    pan.pan.value=note.pan;
    send.gain.value=note.instrument==='bass'?0.08:sustain?.48:.35;
    node.connect(voice).connect(pan).connect(layer.dry);
    pan.connect(send).connect(layer.wet);
    layer.nodes.add(node);
    if(lfo) layer.nodes.add(lfo);
    node.onended=()=>{
      layer.nodes.delete(node);
      if(lfo) {layer.nodes.delete(lfo);try{lfo.stop();}catch{}}

      node.disconnect();voice.disconnect();pan.disconnect();send.disconnect();lfo?.disconnect();lfoGain?.disconnect();
    };
    node.start(origin);node.stop(end+.61);
    this.activity.push({id:note.station,instrument:note.instrument,t:origin,velocity:note.velocity});
  }
  proof() {
    const sources=new Map();
    const algorithm=engines[this.activeEngine].version;
    const frames=this.produced.filter(frame=>frame.algorithm===algorithm).slice(-48).map(frame=>{
      for(const item of frame.records) sources.set([item.id,item.windowStart,item.sha256].join(':'),item);
      return {before:frame.before,inputs:frame.inputs,phrase:frame.phrase,performance:frame.performance};
    });
    return {format:'SEISMORADIO evidence v2',algorithm,seed:this.initialSeed,
      generated:new Date().toISOString(),frames,sources:[...sources.values()]};
  }
}
