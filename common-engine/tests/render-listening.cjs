const {createServer}=require('node:http');
const {readFile,mkdir,writeFile}=require('node:fs/promises');
const {join,resolve,sep}=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=resolve(__dirname,'../..');
const output=resolve(process.argv[2]||join(root,'continuation/audio-render'));
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/')return res.end('<!doctype html><title>Listening QA</title>');
    const file=resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!file.startsWith(root+sep))return res.writeHead(404).end();
    res.setHeader('content-type',file.endsWith('.mjs')||file.endsWith('.js')?'text/javascript':'application/octet-stream');
    res.end(await readFile(file));
  }catch{res.writeHead(404).end();}
});

(async()=>{
  await mkdir(output,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const options=process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{};
  const browser=await chromium.launch({...options,args:['--no-sandbox']});
  try {
    const page=await browser.newPage();
    await page.goto('http://127.0.0.1:'+server.address().port);
    const {channels,programs}=await page.evaluate(async()=>{
      const {channels}=await import('/radio/src/orchestra/atlas.mjs');
      const {programs}=await import('/radio/src/orchestra/orchestra-catalog.mjs');
      return {channels,programs:Object.keys(programs)};
    });
    const report=[];
    const atlasSweep=process.env.QA_ATLAS_SWEEP==='1';
    const all=process.env.QA_ALL_CHANNELS==='1';
    const selection=process.env.QA_CHANNELS?.split(',')??(all?channels:atlasSweep?channels.slice(5):channels.slice(0,5));
    const selectedPrograms=process.env.QA_PROGRAMS?.split(',')??(all||atlasSweep?['original']:programs);
    for(const channel of selection)for(const program of selectedPrograms){
      const out=await page.evaluate(async({channel,program,enabledTrim,seconds})=>{
        const {EarthAudio}=await import('/radio/src/audio.js');
        const {createState,generatePhrase}=await import('/radio/src/orchestra/atlas.mjs');
        const [rows]=await (await fetch('/engine/tests/archive-inputs.json')).json();
        const sampleRate=44100;
        const {playbackGain}=await import('/radio/src/orchestra/playback-mix.mjs');
        const trim=enabledTrim?playbackGain(channel,program):1;
        const context=new OfflineAudioContext(2,seconds*sampleRate,sampleRate);
        const engine=new EarthAudio(()=>{});
        engine.context=context;
        window.listeningBanks??=new Map();
        if(!window.listeningBanks.has(channel)) {
          window.listeningBanks.clear();
          window.listeningBanks.set(channel,await engine.loadBank(channel,new AbortController().signal));
        }
        engine.bank=window.listeningBanks.get(channel);
        const input=context.createGain();
        input.gain.value=.86*trim;
        const high=context.createBiquadFilter();high.type='highpass';high.frequency.value=26;high.Q.value=.7;
        const reverb=context.createConvolver();reverb.normalize=false;
        try {
          const room=await fetch('/radio/assets/lab-bank/room.wav');
          reverb.buffer=await context.decodeAudioData(await room.arrayBuffer());
        } catch {reverb.buffer=engine.impulse();}
        const wet=context.createGain();wet.gain.value=.18;
        reverb.connect(wet).connect(input);input.connect(high);
        let master='earth-master';
        try{
          await context.audioWorklet.addModule('/radio/src/master-worklet.js');
          high.connect(new AudioWorkletNode(context,'earth-master',{outputChannelCount:[2]})).connect(context.destination);
        }catch{
          master='compressor';
          const limiter=context.createDynamicsCompressor();
          limiter.threshold.value=-5;limiter.knee.value=3;limiter.ratio.value=5;
          high.connect(limiter).connect(context.destination);
        }
        let state=createState(18051,channel,program);
        // Keep a comparable span inside the first developed form, after the opening.
        for(let i=0;i<(channel==='universal'?7:5);i++)state=generatePhrase(state,rows).state;
        const frames=[];
        let starts=.1;
        const noteCounts={};
        while(starts<seconds-1.6){
          const result=generatePhrase(state,rows);
          state=result.state;
          const {phrase}=result;
          frames.push({style:phrase.style,genre:phrase.genre,mode:phrase.mode,tuning:phrase.tuning,tonic:phrase.tonic,arrangement:phrase.arrangement});
          for(const note of phrase.notes) {
            if(starts+note.time>seconds-1.6)continue;
            engine.note(note,starts+note.time,{nodes:new Set(),dry:input,wet:reverb});
            noteCounts[note.instrument]=(noteCounts[note.instrument]??0)+1;
          }
          starts+=phrase.duration;
        }
        const buffer=await context.startRendering();
        const left=buffer.getChannelData(0), right=buffer.getChannelData(1);
        const pcm=new Uint8Array(left.length*4);
        const view=new DataView(pcm.buffer);
        let peak=0,sum=0;
        for(let i=0;i<left.length;i++){
          peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
          sum+=left[i]**2+right[i]**2;
          const time=i/sampleRate;
          const gain=Math.max(0,Math.min(1,time/.34,(seconds-time)/1.4));
          view.setInt16(i*4,Math.round(Math.max(-1,Math.min(1,left[i]*gain))*32767),true);
          view.setInt16(i*4+2,Math.round(Math.max(-1,Math.min(1,right[i]*gain))*32767),true);
        }
        return {base64:pcm.toBase64(),result:{channel,program,frames,noteCounts,
          sampledInstruments:[...engine.bank.keys()],sampleRate,seconds,master,peak,rms:Math.sqrt(sum/(left.length*2))}};
      },{channel,program,enabledTrim:process.env.QA_TRIM!=='0',seconds:Number(process.env.QA_CLIP_SECONDS??30)});
      assert.ok(out.result.peak>0&&out.result.peak<1,JSON.stringify(out.result));
      const stem=channel+'--'+program;
      await writeFile(join(output,stem+'.s16le'),Buffer.from(out.base64,'base64'));
      report.push(out.result);
      await writeFile(join(output,'render-metrics.json'),JSON.stringify(report,null,2));
    }
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
