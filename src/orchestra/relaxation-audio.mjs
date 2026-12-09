// SPDX-License-Identifier: AGPL-3.0-only

const buffers = new WeakMap();

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function getTexture(context, color) {
  if (!buffers.has(context)) buffers.set(context,new Map());
  const bank = buffers.get(context);
  if (!bank.has(color)) {
    const buffer = context.createBuffer(1, context.sampleRate * 12, context.sampleRate);
    const data = buffer.getChannelData(0);
    const draw = random(187549);
    let p0 = 0, p1 = 0, p2 = 0, brown = 0;
    for (let i=0; i<data.length; i++) {
      const white = draw() * 2 - 1;
      p0 = .99765 * p0 + white * .099046;
      p1 = .963 * p1 + white * .2965164;
      p2 = .57 * p2 + white * 1.0526913;
      brown = .99 * brown + .034 * white;
      data[i] = color==='brown'?brown:color==='pink'?(p0+p1+p2+.1848*white)*.28:white*.62;
    }
    bank.set(color, buffer);
  }
  return bank.get(color);
}

const detailProfiles = {
  birds:{from:880,to:1940,span:.38,spacing:4.7,texture:false,amp:.004},
  night:{from:1950,to:2680,span:.14,spacing:6.4,texture:false,amp:.0020},
  fire:{from:550,to:1940,span:.12,spacing:1.55,texture:true,amp:.0033},
};

export function renderProceduralScene(context,note,start,layer,model) {
  const draw = random(note.seed);
  const buffer = getTexture(context,model.color??'pink');
  const end = start+note.duration;
  const pan = context.createStereoPanner();
  const bed = context.createGain();
  const amount = (note.velocity/100)**1.55;
  pan.pan.value=note.pan;
  bed.gain.setValueAtTime(0,start);
  bed.gain.linearRampToValueAtTime(amount*(note.quiet?.26:.48),start+Math.min(model.attack,note.duration*.32));
  bed.gain.setValueAtTime(amount*(note.quiet?.26:.48),end-Math.min(1.7,note.duration*.35));
  bed.gain.linearRampToValueAtTime(0,end);
  bed.connect(pan).connect(layer.dry);
  let live=0;
  function track(source,nodes,when) {
    live++;
    layer.nodes.add(source);
    source.onended=()=>{
      layer.nodes.delete(source);
      source.disconnect();
      for(const node of nodes)node.disconnect();
      if(--live===0){bed.disconnect();pan.disconnect();}
    };
    source.stop(when);
  }

  for(let at=start;at<end-.04&&layer.nodes.size<95;){
    const grain=context.createBufferSource(),high=context.createBiquadFilter(),low=context.createBiquadFilter(),fade=context.createGain();
    const length=Math.min(end-at,Math.min(6.6,Math.max(3,3.8+note.grain*.38+draw())));
    const rate=(model.rate??1)*(.87+draw()*.22);
    grain.buffer=buffer;grain.playbackRate.value=rate;
    const offset=draw()*Math.max(0,buffer.duration-length*rate-.04);
    high.type='highpass';high.frequency.value=model.highpass;
    low.type='lowpass';low.Q.value=model.q;
    const tint=.78+.38*(note.brightness??.5);
    low.frequency.setValueAtTime(model.cutoff*tint*(.70+draw()*.35),at);
    low.frequency.exponentialRampToValueAtTime(model.cutoff*tint*(.86+draw()*.5),at+length);
    const edge=Math.min(length*.46,1.48);
    fade.gain.setValueAtTime(0,at);
    fade.gain.linearRampToValueAtTime(.48+draw()*model.motion,at+edge);
    fade.gain.linearRampToValueAtTime(.54+draw()*model.motion,at+length-edge);
    fade.gain.linearRampToValueAtTime(0,at+length);
    grain.connect(high).connect(low).connect(fade).connect(bed);
    grain.start(at,offset);
    track(grain,[high,low,fade],at+length);
    at+=length-edge*(.72+(note.pulse??.5)*.22);
  }
  const detail=detailProfiles[model.detail];
  if(detail&&!note.quiet){
    for(let time=start+1.4+draw()*1.8;time<end-.7&&layer.nodes.size<95;time+=detail.spacing*(.85+draw()*.62)){
      const length=detail.span*(.74+draw()*.49),gain=context.createGain();
      const frequency=detail.from+(detail.to-detail.from)*draw();
      let source;
      let filters=[];
      if(detail.texture){
        source=context.createBufferSource();source.buffer=buffer;
        const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=frequency;
        source.connect(filter).connect(gain);filters=[filter];
        source.start(time,draw()*8);
      }else{
        source=context.createOscillator();source.frequency.setValueAtTime(frequency,time);
        source.frequency.exponentialRampToValueAtTime(frequency*(.75+draw()*.59),time+length);
        source.connect(gain);source.start(time);
      }
      gain.gain.setValueAtTime(0,time);
      gain.gain.linearRampToValueAtTime(detail.amp,time+length*.22);
      gain.gain.linearRampToValueAtTime(0,time+length);
      gain.connect(pan);
      track(source,[gain,...filters],time+length);
    }
  }
  if(!live){bed.disconnect();pan.disconnect();}
}
