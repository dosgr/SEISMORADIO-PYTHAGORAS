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
      const map=page.locator('.quake-map');
      await page.locator('.quake-status').getByText(/Recently published catalogue/).waitFor();
      console.error(app,'primary ready',JSON.stringify(errors));
      await map.locator('.leaflet-pane.leaflet-overlay-pane canvas').waitFor();console.error(app,'map visible');
      assert.equal(await page.locator('[data-filter=zone]').inputValue(),'greece');
      assert.equal(await page.locator('[data-filter=period]').inputValue(),'24');
      assert.ok(await page.locator('#play-cue').isVisible());
      const first=page.locator('.quake-table button').first();
      if(app==='pythagoras')await first.tap();
      else{await first.focus();await first.press('Enter');}
      assert.match(await page.locator('.quake-detail').textContent(),/12.4 km/);
      assert.match(await page.locator('.quake-detail a').getAttribute('href'),/seismicportal/);console.error(app,'table selected');
      await page.locator('[data-filter=magnitude]').selectOption('4');
      const count=await page.locator('.quake-table tbody tr').count();assert.ok(count>0&&count<20);
      await page.locator('[data-filter=depth]').selectOption('70:300');
      assert.equal(await page.locator('.quake-table tbody tr').count(),0);
      await page.locator('[data-filter=depth]').selectOption('all');
      await page.locator('[data-filter=magnitude]').selectOption('all');
      await page.locator('.quake-layers input').first().check();
      await page.locator('.quake-layers input').nth(1).check();
      const full=page.locator('[data-action=fullscreen]');
      await full.click();
      await page.waitForFunction(()=>document.querySelector('[data-action=fullscreen]').getAttribute('aria-pressed')==='true');
      await full.click();
      await page.waitForFunction(()=>document.querySelector('[data-action=fullscreen]').getAttribute('aria-pressed')==='false');
      await page.locator('[data-action=reset]').click();console.error(app,'filters and layers');
      await page.locator('[data-filter=zone]').selectOption('world');console.error(app,'world selected');
      await page.locator('.quake-status').getByText(/USGS/).waitFor();
      await page.locator('[data-filter=region]').selectOption('europe');
      assert.ok(await page.locator('.quake-table tbody tr').count()>0);
      await page.locator('[data-filter=region]').selectOption('antarctica');
      assert.equal(await page.locator('.quake-table tbody tr').count(),0);
      await page.locator('[data-filter=zone]').selectOption('greece');console.error(app,'back Greece');
      await page.locator('.quake-status').getByText(/EMSC/).waitFor();
      await page.locator('#language-el').click();console.error(app,'locale switched');
      await page.locator('#greece-seismology > summary').getByText(/στον κόσμο/).waitFor();
      await page.locator('[data-action=refresh]').getByText('Ανανέωση',{exact:true}).waitFor();
      const beforeOffline=calls.length;
      await page.locator('#settings summary').click();
      await page.locator('#network-mode').selectOption('offline');console.error(app,'offline selected');
      await page.locator('.quake-status').getByText(/Αποθηκευμένα δεδομένα/).waitFor();console.error(app,'cached status verified');
      await page.locator('[data-action=refresh]').click();
      assert.equal(calls.length,beforeOffline);
      await page.locator('#network-mode').selectOption('online');
      await page.locator('#play').click();
      await page.locator('#play-cue').waitFor({state:'hidden',timeout:30000});
      if(app==='pythagoras'){
        await page.locator('[data-mode=player]').click();
        await page.locator('#a1-field').waitFor();
      }
      console.error(app,'playback active');
      fail=true;
      await page.locator('[data-filter=period]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);
      await page.locator('[data-filter=period]').selectOption('48');
      await page.locator('.quake-status').getByText(/Αδυναμία ενημέρωσης/).waitFor();
      assert.equal(await page.locator('.quake-table tbody tr').count(),0);
      fail=false;await page.locator('[data-filter=period]').selectOption('24');
      await page.locator('.quake-status').getByText(/EMSC/).waitFor();
      await map.scrollIntoViewIfNeeded();
      await page.screenshot({path:'observatory/proof/screens/'+app+'-greece.png'});
      assert.deepEqual(errors,[]);
      evidence[app]={beforePlay:true,filtration:true,touchEmulation:app==='pythagoras',viewSwitch:true,
        keyboardTableSelection:app==='radio',touchTableSelection:app==='pythagoras',fullScreenControl:true,offlineNoRemoteCalls:true,catalogueFailure:true,
        usesActualArchivedFixtures:true,playbackStarted:true,gameOpened:app==='pythagoras'};
      await context.close();
    }
  }finally{await browser.close();server.close();}
  console.log(JSON.stringify(evidence,null,2));
})().catch(err=>{console.error(err);process.exitCode=1;});
