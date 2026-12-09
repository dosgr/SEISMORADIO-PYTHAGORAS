const {createServer} = require('node:http');
const {readFile, stat, mkdir} = require('node:fs/promises');
const {resolve, extname, sep} = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = resolve(__dirname, '../..');
const output = resolve(__dirname, 'results');
const mimes = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.wav':'audio/wav'};
const server = createServer(async (req,res) => {
  try {
    let path = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!path.startsWith(root + sep)) return res.writeHead(404).end();
    if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
    res.setHeader('content-type', mimes[extname(path)] ?? 'application/octet-stream');
    res.end(await readFile(path));
  } catch {res.writeHead(404).end();}
});

(async()=>{
  await mkdir(output,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port;
  const results=[];
  try {
    for(const test of [
      {app:'radio',lang:'en',channel:'universal',viewport:{width:1366,height:900}},
      {app:'pythagoras',lang:'el',channel:'laboratory',viewport:{width:375,height:844},mobile:true},
      {app:'pythagoras',lang:'en',channel:'ancient',viewport:{width:800,height:1050},mobile:true},
      {app:'radio',lang:'en',channel:'greekFolk',viewport:{width:1920,height:1080}},
    ]){
      const page=await browser.newPage({viewport:test.viewport,isMobile:Boolean(test.mobile),hasTouch:Boolean(test.mobile),
        acceptDownloads:true});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      let externalCount=0;
      await page.route('**/*',route=>{
        const url=route.request().url();
        if(url.startsWith(base))return route.continue();
        if(url.startsWith('https://www.seismicportal.eu/fdsnws/event/1/query')){
          externalCount++;
          return route.fulfill({json:{type:'FeatureCollection',features:[{type:'Feature',properties:{
            time:'2026-12-09T01:00:00Z',mag:1.9,depth:9.7,flynn_region:'TEST GREECE'
          }}]}});
        }
        return route.abort();
      });
      const langPath=test.lang==='en'?'en/':'';
      await page.goto(base+'/'+test.app+'/'+langPath+'?recordings=archive&channel='+test.channel);
      const channel=page.locator('#channel');
      assert.equal(await channel.inputValue(),test.channel);
      assert.equal(await channel.locator('option').count(),36);
      assert.equal(externalCount,0);
      await page.locator('#play').click();
      await page.waitForFunction(()=>['Pause','Παύση'].includes(document.querySelector('#play').getAttribute('aria-label')));
      await page.locator('a[href="#greece-seismology"]').first().click();
      await page.locator('[data-recent-events] button').click();
      await page.locator('[data-recent-events] li').getByText(/TEST GREECE/).waitFor();
      assert.equal(externalCount,1);
      await page.locator('#settings summary').click();
      const rest=page.locator('[data-rest-controls]');
      await rest.locator('input[type=checkbox]').check();
      assert.ok(await page.locator('body').evaluate(body=>body.classList.contains('night-listening')));
      await rest.locator('select').selectOption('15');
      await rest.locator('output').getByText(/^(15:00|14:59)$/).waitFor();
      await rest.locator('select').selectOption('custom');
      await rest.locator('input[type=number]').fill('2');
      await rest.locator('input[type=number]').press('Tab');
      await rest.locator('output').getByText(/^(2:00|1:59)$/).waitFor();
      await page.screenshot({path:resolve(output,'atlas-night-'+test.app+'.png')});
      await rest.locator('select').selectOption('0');
      await rest.locator('input[type=checkbox]').uncheck();
      const sharing=page.locator('[data-share-panel]');
      await sharing.locator('details summary').click();
      assert.equal(await sharing.getByRole('link',{name:'Facebook'}).locator('svg').count(),1);
      assert.match(await sharing.getByRole('link',{name:'Pinterest'}).getAttribute('href'),/pinterest\.com/);
      const shareDownload=page.waitForEvent('download');
      await sharing.getByRole('button',{name:test.lang==='en'?'Download image':'Λήψη εικόνας'}).click();
      assert.match((await shareDownload).suggestedFilename(),/\.png$/);
      const certificate={...test,channels:36,playbackControl:true,earthquakeOptIn:true,nightAndTimer:true,shareImage:true};
      if(test.app==='pythagoras'){
        await page.locator('button[data-mode=player]').click();
        await page.locator('#py-mode').selectOption('melody');
        await page.locator('#py-difficulty').selectOption('master');
        const actions=page.locator('#a1-actions');
        await actions.locator('[data-action=start]').click();
        const grid=page.locator('#a1-board.a1-tuned #a1-points');
        await grid.waitFor({timeout:30000});
        const entry=page.locator('#a1-field[data-phase=entry]');
        await entry.waitFor({timeout:18000});
        await actions.locator('[data-action=help]').click();
        const positions=await grid.locator('button').count();
        assert.ok(positions>=5&&positions<=15);
        const box=await grid.locator('button').first().boundingBox();
        assert.ok(box.height>=44);
        await page.screenshot({path:resolve(output,'atlas-'+test.channel+'.png')});
        for(let i=0;i<16;i++){
          if(await page.locator('#a1-field').getAttribute('data-phase')==='won')break;
          const answer=grid.locator('button.glow');
          if(test.mobile)await answer.tap();else await answer.click();
        }
        await page.locator('#a1-field[data-phase=won]').waitFor({timeout:3000});
        certificate.tuningDegrees=positions;
        certificate.masterMelodySolved=true;
        certificate.controlHeight=box.height;
        if(test.lang==='en'){
          await page.locator('button[data-mode=world]').click();
          await page.locator('#py-art svg').waitFor();
          await page.locator('button[data-mode=autopilot]').click();
          await page.getByText(/Autopilot solves puzzles from the score/).waitFor();
          await page.locator('button[data-mode=creation]').click();
          await page.getByRole('button',{name:'Capture layer'}).click();
          const art=page.waitForEvent('download');
          await page.locator('#py-inputs').getByRole('button',{name:'JSON',exact:true}).click();
          const downloaded=await art;
          const file=JSON.parse(await readFile(await downloaded.path(),'utf8'));
          assert.equal(file.format,'pythagoras art v1');
          assert.ok(file.layers.length);
          certificate.livingGeometry=true;certificate.pilotUI=true;certificate.artExportLayers=file.layers.length;
          await page.locator('button[data-mode=player]').click();
          await page.locator('#py-mode').selectOption('infinity');
          await page.locator('#py-level').fill('256');
          await actions.locator('[data-action=start]').click();
          await page.locator('#a1-route').getByText(/mod [0-9]+/).waitFor();
          certificate.infinity=true;
        }
      }
      assert.deepEqual(errors,[]);
      results.push(certificate);
      await page.close();
    }
    console.log(JSON.stringify({version:browser.version(),results},null,2));
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
