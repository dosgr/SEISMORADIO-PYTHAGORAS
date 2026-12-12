class Probe extends AudioWorkletProcessor{
 process(input,out){
  const [a,b]=input[0]
  if(a){this.port.postMessage([currentFrame,a,b??a]);out[0][0].set(a);out[0][1].set(b??a)}
  return true
 }
}
registerProcessor('probe',Probe)
