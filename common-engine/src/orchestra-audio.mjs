// SPDX-License-Identifier: AGPL-3.0-only
import {renderProceduralScene} from './relaxation-audio.mjs';
import { resonators, soundscapes } from './orchestra-catalog.mjs';

const noise = new WeakMap();

function noiseBuffer(context) {
  if (!noise.has(context)) {
    const buffer = context.createBuffer(1, context.sampleRate * 6, context.sampleRate);
    const samples = buffer.getChannelData(0);
    let seed = 134810235;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[i] = seed / 2147483648 - 1;
    }
    noise.set(context, buffer);
  }
  return noise.get(context);
}

export function renderOrchestraNote(context, note, start, layer) {
  if (note.instrument !== 'resonator' && note.instrument !== 'soundscape') return false;
  const isStrike = note.instrument === 'resonator';
  const model = isStrike ? resonators[note.material] : soundscapes[note.scene];
  if (!model) return false;
  if (!isStrike && note.procedural) {
    renderProceduralScene(context,note,start,layer,model);
    return true;
  }
  const count = isStrike ? model.ratios.length+Number(Boolean(model.breath)) : 1;
  if (layer.nodes.size + count > 96) return true;
  const pan = context.createStereoPanner();
  const wet = context.createGain();
  pan.pan.value = note.pan;
  wet.gain.value = isStrike ? .38 : .14;
  pan.connect(layer.dry);
  pan.connect(wet).connect(layer.wet);

  let remaining = count;
  function connect(source, gain, stop, filter) {
    if (!filter) source.connect(gain);
    gain.connect(pan);
    layer.nodes.add(source);
    source.onended = () => {
      layer.nodes.delete(source);
      source.disconnect();
      gain.disconnect();
      filter?.disconnect();
      if (--remaining === 0) {
        pan.disconnect();
        wet.disconnect();
      }
    };
    source.stop(stop);
  }
  const end = start + note.duration;
  const amount = (note.velocity / 100) ** 1.5;
  if (isStrike) {
    const fundamental = 440 * 2 ** ((note.pitch - 69 + note.cents / 100) / 12);
    model.ratios.forEach((ratio, i) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.frequency.value = Math.min(context.sampleRate * .44, fundamental * ratio);
      gain.gain.setValueAtTime(.00001, start);
      const softness=note.soft??0;
      const attack=Math.min(note.duration*.34,(model.attack??.012)+softness*.055);
      const brightness=1-softness*i*.11;
      gain.gain.exponentialRampToValueAtTime(Math.max(.00002, amount * model.amplitudes[i] * (model.mix??.18) * brightness), start + attack);
      gain.gain.exponentialRampToValueAtTime(.00001, start + Math.max(attack+.012, note.duration * model.decay[i]));
      osc.start(start);
      connect(osc, gain, end + .02);
    });
    if(model.breath){
      const noise = context.createBufferSource(),breath = context.createBiquadFilter(),gain=context.createGain();
      noise.buffer=noiseBuffer(context);noise.loop=false;
      breath.type='bandpass';breath.frequency.value=Math.min(4400,fundamental*3.4);breath.Q.value=.75;
      const length=Math.min(5.2,note.duration);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(amount*.020,start+Math.min(.20,length*.28));
      gain.gain.linearRampToValueAtTime(0,start+length);
      noise.connect(breath).connect(gain);noise.start(start,note.variant*.13);
      connect(noise,gain,start+length,breath);
    }
  } else {
    const source = context.createBufferSource();
    const high = context.createBiquadFilter();
    const low = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = noiseBuffer(context);
    source.loop = true;
    high.type = 'highpass';
    high.frequency.value = model.highpass;
    low.type = 'lowpass';
    low.frequency.value = model.cutoff;
    low.Q.value = model.q;
    source.connect(high).connect(low);
    const attack = Math.min(model.attack, note.duration * .22);
    const bed = amount * .15;
    envelope.gain.setValueAtTime(.00001, start);
    envelope.gain.linearRampToValueAtTime(bed, start + attack);
    for (let time = attack + note.grain; time < note.duration - attack; time += note.grain) {
      envelope.gain.linearRampToValueAtTime(bed * (1 + Math.sin(time / note.grain * 1.7) * model.motion), start + time);
    }
    envelope.gain.linearRampToValueAtTime(.00001, end);
    source.start(start, (note.seed / 4294967296) * source.buffer.duration);
    low.connect(envelope);
    connect(source, envelope, end + .02, {disconnect() {high.disconnect(); low.disconnect();}});
  }
  return true;
}
