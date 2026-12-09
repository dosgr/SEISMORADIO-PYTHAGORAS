// SPDX-License-Identifier: AGPL-3.0-only
class EarthMaster extends AudioWorkletProcessor {
  constructor() {
    super();
    this.peak=0;
    this.next=0;
  }
  process(inputs,outputs) {
    const input=inputs[0], output=outputs[0];
    for(let i=0;i<output[0].length;i++) {
      const left=input[0]?.[i]||0, right=input[1]?.[i]??left;
      const peak=Math.max(Math.abs(left),Math.abs(right));
      this.peak=Math.max(peak,this.peak*.99955);
      const gain=Math.min(1,.83/(this.peak+.0001));
      output[0][i]=left*gain;
      if(output[1]) output[1][i]=right*gain;
    }
    if(currentTime>=this.next) {this.port.postMessage(currentTime);this.next=currentTime+.25;}
    return true;
  }
}
registerProcessor('earth-master',EarthMaster);
