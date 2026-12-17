from chrome import *
with chrome() as p:
 print(p.evaluate("""async()=>{
 const {phraseVoice}=await import('/src/genesis/articulation.mjs'),{EarthAudio}=await import('/src/audio.js')
 const fs=48000,ctx=new OfflineAudioContext(2,fs*4,fs)
 await ctx.audioWorklet.addModule('/src/master-worklet.js')
 const a=new EarthAudio(()=>{});a.context=ctx;a.outputTrim=ctx.createGain()
 const m=new AudioWorkletNode(ctx,'earth-master',{outputChannelCount:[2]})
 const pair=ctx.createChannelMerger(2);m.connect(a.outputTrim).connect(pair,0,0);m.connect(pair,0,1);pair.connect(ctx.destination)
 const b=ctx.createBuffer(1,fs*4,fs),x=b.getChannelData(0)
 for(let i=0;i<x.length;i++)x[i]=(i<fs*3?.03:4)*Math.sin(2*Math.PI*220*i/fs)
 const s=ctx.createBufferSource();s.buffer=b;s.connect(m);s.start()
 const t=ctx.suspend(2).then(()=>{a.setPlus20(true);return ctx.resume()})
 const z=await ctx.startRendering();await t;const y=z.getChannelData(0)
 const rms=(n,ch)=>Math.sqrt(z.getChannelData(ch).slice(n*fs,n*fs+fs/2).reduce((a,v)=>a+v*v,0)/(fs/2))
 const peak=y.reduce((a,v)=>Math.max(a,Math.abs(v)),0)
 const ratio=rms(2.4,0)/rms(2.4,1);if(rms(1,0)!==rms(1,1))throw Error('off')
 if(peak>.88||Math.abs(ratio-1.2)>.001)throw Error([ratio,peak])
 const raw=ctx.createBuffer(1,fs*2,fs);raw.copyToChannel(x.subarray(0,fs*2),0);raw.beats=[.3,.4,.4,.4,.5]
 const results=[]
 for(let i=-4;i<=4;i+=.5){
 const v=phraseVoice(ctx,raw,1,2.1,i),f=v.getChannelData(0)
 const c=[];for(let j=1;j<f.length;j++)if(f[j-1]<=0&&f[j]>0)c.push(j)
 const hz=fs*(c.length-3)/(c.at(-2)-c[1])
 if(Math.abs(hz-220)>1||v.duration>2.101)throw Error([i,hz,v.duration])
 results.push([i,hz,v.duration])
 }
 return {ratio,peak,results}
}"""),flush=True)
