const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {createServer}=require('node:http');
const {readFile,stat}=require('node:fs/promises');
const {existsSync,writeFileSync}=require('node:fs');
const {resolve,extname,sep}=require('node:path');
const root=resolve(process.env.QA_ROOT??resolve(__dirname,'../..'));
const decoder={
  '.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.html':'text/html',
  '.css':'text/css','.png':'image/png','.webp':'image/webp','.wav':'audio/wav',
};
const server=createServer(async(req,res)=>{
  try {
    const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!path.startsWith(root+sep))return res.writeHead(404).end();
    const file=(await stat(path)).isDirectory()?resolve(path,'index.html'):path;
    res.setHeader('content-type',decoder[extname(file)]??'application/octet-stream');
    res.end(await readFile(file));
  }catch{res.writeHead(404).end();}
});

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port;
  const seconds=Number(process.env.QA_SECONDS||120);
  const pages=[];
  const flags=process.env.QA_NETWORK==='1';
  const checkpoint=process.env.QA_CHECKPOINT;
  const finishFile=process.env.QA_FINISH_FILE;
  const runMetrics=[];
  try {
    for(const app of ['radio','pythagoras']){
      const page=await browser.newPage();
      const pageErrors=[];
      page.on('pageerror',error=>pageErrors.push(error.message));
      await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
      await page.addInitScript(()=>{
        const prior=AudioContext.prototype.createAnalyser;
        AudioContext.prototype.createAnalyser=function(){
          const observer=prior.apply(this,arguments);
          window.qaAnalyser={observer,context:this};
          return observer;
        };
        window.qaAudioSample=()=>{
          if(!window.qaAnalyser)return null;
          const {observer,context}=window.qaAnalyser;
          const data=new Float32Array(observer.fftSize);
          observer.getFloatTimeDomainData(data);
          return {time:context.currentTime,state:context.state,peak:data.reduce((a,b)=>Math.max(a,Math.abs(b)),0)};
        };
      });
      const channel=app==='radio'?(process.env.QA_RADIO_CHANNEL||'ambient'):(process.env.QA_PY_CHANNEL||'ambient');
      await page.goto(base+'/'+app+'/en/?recordings=archive&channel='+encodeURIComponent(channel));
      assert.equal(await page.locator('#channel').inputValue(),channel);
      await page.locator('#orchestra-program').selectOption(app==='radio'?'wind':'meditation');
      await page.locator('#play').click();
      await page.waitForFunction(()=>window.qaAudioSample()?.peak>.0001,null,{timeout:20000});
      const devtools=await page.context().newCDPSession(page);
      await devtools.send('Performance.enable');
      pages.push({page,app,pageErrors,channel,devtools});
    }
    const monitor=await browser.newBrowserCDPSession();
    async function metrics() {
      const tabs=await Promise.all(pages.map(async({app,devtools})=>{
        const values=await devtools.send('Performance.getMetrics');
        const base=Object.fromEntries(values.metrics.map(({name,value})=>[name,value]));
        return {app,jsHeapBytes:base.JSHeapUsedSize,nodes:base.Nodes,taskSeconds:base.TaskDuration};
      }));
      const {processInfo}=await monitor.send('SystemInfo.getProcessInfo');
      let rssSum=0;
      for(const entry of processInfo){
        const flags=await readFile('/proc/'+entry.id+'/status','utf-8').catch(()=>null);
        rssSum+=Number(flags?.match(/VmRSS:\s+(\d+)/)?.[1]??0);
      }
      runMetrics.push({seconds:Math.round((Date.now()-start)/1000),tabs,processes:processInfo.length,
        summedRssKiB:rssSum,reportedCpuSeconds:processInfo.reduce((sum,p)=>sum+p.cpuTime,0)});
    }
    const start=Date.now();
    await metrics();
    const timeSeries=await Promise.all(pages.map(async({page,app,pageErrors,channel})=>{
      const values=[];
      const events=[];
      let stage=0;
      const switching=app==='radio';
      await page.waitForFunction(()=>window.qaAudioSample()?.context!=='suspended');
      while(Date.now()-start<seconds*1000&&!(finishFile&&existsSync(finishFile))){
        const elapsed=(Date.now()-start)/1000;
        if(flags&&stage===0&&elapsed>=25){
          await page.context().setOffline(true);stage++;
          events.push({elapsed,event:'network offline'});
        }
        if(flags&&stage===1&&elapsed>=65){
          await page.context().setOffline(false);stage++;
          events.push({elapsed,event:'network restored'});
        }
        if(flags&&stage===2&&elapsed>=85){
          const selected=switching?'meditation':'seismicHandpan';
          await page.locator('#channel').selectOption(selected);stage++;
          await page.waitForFunction(()=>window.qaAudioSample()?.peak>.0001,null,{timeout:20000});
          events.push({elapsed,event:'channel changed',selected});
        }
        if(flags&&stage===3&&elapsed>=110){
          await page.locator('#play').click();
          await page.waitForTimeout(1400);
          await page.locator('#play').click();stage++;
          await page.waitForFunction(()=>window.qaAudioSample()?.peak>.0001,null,{timeout:20000});
          events.push({elapsed,event:'paused and resumed'});
        }
        const sample=await page.evaluate(()=>window.qaAudioSample());
        values.push({...sample,elapsed,stage});
        if(switching&&values.length%100===0){
          await metrics();
          if(checkpoint)writeFileSync(checkpoint,JSON.stringify({elapsed,runMetrics},null,2));
        }
        await new Promise(resolve=>setTimeout(resolve,300));
      }
      const audible=values.filter(x=>x.peak>.0001).length;
      assert.deepEqual(pageErrors,[]);
      assert.ok(values.every(x=>x.state==='running'));
      assert.ok(audible>values.length*.75);
      assert.ok(values.at(-1).time-values[0].time>values.at(-1).elapsed*.85);
      const duringOffline=values.filter(x=>x.stage===1);
      const afterResume=values.filter(x=>x.stage===4);
      if(flags){
        assert.ok(duringOffline.length>80);
        assert.ok(duringOffline.filter(x=>x.peak>.0001).length/duringOffline.length>.85);
        assert.ok(afterResume.length>15);
      }
      return {app,channel,indexedSamples:values.length,audioContextSeconds:values.at(-1).time-values[0].time,
        framesWithSignal:audible,offlineSamples:duringOffline.length,offlineWithSignal:duringOffline.filter(x=>x.peak>.0001).length,events,allRunning:true,pageErrors,
        minPeak:Math.min(...values.map(x=>x.peak)),maxPeak:Math.max(...values.map(x=>x.peak))};
    }));
    console.log(JSON.stringify({browser:browser.version(),wallClockSeconds:(Date.now()-start)/1000,
      method:'300 ms probes via the original output analyser, two simultaneous Chromium pages, archival mode',runMetrics,timeSeries},null,2));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
