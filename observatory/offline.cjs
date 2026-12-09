const assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/cua_node/lib/node_modules/playwright');
const {createServer}=require('node:http');
const {readFile,mkdir}=require('node:fs/promises');
const {resolve,extname,sep}=require('node:path');
const root=resolve(process.argv[2]||'.');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css','.mseed':'application/octet-stream','.wav':'audio/wav','.png':'image/png','.webp':'image/webp','.xml':'application/xml','.svg':'image/svg+xml'};
const api=Object.fromEntries(['EMSC','USGS-HIST'].map(name=>[name,require('node:fs').readFileSync('observatory/upstream/'+name+'.data','utf8')]));
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    let path=resolve(root,'.'+url.pathname);
    if(!path.startsWith(root+sep))return res.writeHead(404).end();
    if(url.pathname.endsWith('/'))path=resolve(path,'index.html');
    res.setHeader('content-type',types[extname(path)]??'application/octet-stream');
    res.end(await readFile(path));
  }catch{res.writeHead(404).end();}
});

(async()=>{
  await mkdir('observatory/proof/screens',{recursive:true});
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const port=server.address().port,base='http://127.0.0.1:'+port;
  const browser=await chromium.launch({executablePath:resolve('polish/chromium'),args:['--no-sandbox']});
  const evidence={};
  try{
    for(const app of ['radio','pythagoras']){
      const context=await browser.newContext({viewport:{width:app==='radio'?1100:410,height:850},hasTouch:app==='pythagoras'});
      let fail=false,calls=[];
      await context.route('**/*',route=>{
        const url=new URL(route.request().url());
        if(url.origin===base)return route.continue();
        const key=url.hostname==='www.seismicportal.eu'?'EMSC':url.hostname==='earthquake.usgs.gov'?'USGS-HIST':null;
        if(!key)return route.abort();
        calls.push(key);
        return route.fulfill({status:fail?503:200,body:api[key],contentType:'application/json'});
      });
      const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.clock.setFixedTime(new Date('2025-02-10T22:04:00Z'));
      await page.goto(base+'/'+app+'/en/?recordings=archive#greece-seismology');
      const status=page.locator('.quake-status');
      await status.getByText(/Recently published catalogue/).waitFor();
      await page.locator('#settings summary').click();
      await page.locator('[data-prepare]').click();
      await page.locator('[data-offline-storage] output').getByText(/ready for use/i).waitFor({timeout:50000});
      await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
      const scope=await page.evaluate(async()=> {
        const registrations=await navigator.serviceWorker.getRegistrations();
        return registrations.map(r=>new URL(r.scope).pathname);
      });
      assert.deepEqual(scope,['/'+app+'/']);
      const requested=calls.length;
      await context.setOffline(true);
      await page.reload();
      await status.getByText(/Saved data/).waitFor();
      await page.locator('.quake-table button').first().waitFor();
      await page.locator('.quake-map canvas').first().waitFor();
      assert.equal(calls.length,requested);
      const docs=page.locator('#channels > summary');
      await docs.click();
      assert.ok(await page.locator('#catalogue-channels').isVisible());
      assert.deepEqual(errors,[]);
      evidence[app]={completeOfflineManifest:true,realOfflineBrowserReload:true,savedRecentEvents:true,
        localBasemap:true,noProviderCallsWhileOffline:true,scope};
      await context.close();
    }
  }finally{await browser.close();server.close();}
  console.log(JSON.stringify(evidence,null,2));
})().catch(err=>{console.error(err);process.exitCode=1;});
