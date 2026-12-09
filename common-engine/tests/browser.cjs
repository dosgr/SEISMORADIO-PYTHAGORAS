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
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--no-sandbox']});
  const base = 'http://127.0.0.1:' + server.address().port;
  const results = [];
  try {
    for (const app of ['radio','pythagoras']) {
      const page = await browser.newPage({viewport:{width:1366,height:900}});
      const errors = [];
      page.on('pageerror', e=>errors.push(e.message));
      // The local page and the packaged seismic archive run without network access.
      let releaseCalls=0;
      const repository=app==='radio'?'SEISMORADIO':'SEISMORADIO-PYTHAGORAS';
      await page.route('**/*', route=>{
        const url=route.request().url();
        if(url.startsWith(base))return route.continue();
        if(url==='https://api.github.com/repos/dosgr/'+repository+'/releases/latest') {
          releaseCalls++;
          return route.fulfill({json:{tag_name:'v99.0.0',draft:false,prerelease:false,assets:[]}});
        }
        return route.abort();
      });
      await page.goto(base + '/' + app + '/en/?recordings=archive', {waitUntil:'domcontentloaded'});
      const programs = page.getByLabel('Performance program');
      await programs.locator('option').first().waitFor({state:'attached'});
      assert.equal(await programs.locator('option').count(), 5);
      await programs.selectOption('wind');
      await page.locator('#play').click();
      await page.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-label')==='Pause');
      for (const name of ['meditation','sleep','focus','wind']) {
        await programs.selectOption(name);
        assert.equal(await programs.inputValue(), name);
        await page.waitForTimeout(1200);
      }
      await page.waitForFunction(()=>document.querySelector('.project-updates summary')?.textContent.includes('v99.0.0'));
      assert.equal(releaseCalls,1);
      await page.getByRole('link',{name:'Sponsors & Supporters'}).first().click();
      await page.locator('#supporters-information').getByRole('link',{name:'dOs.Gr',exact:true}).waitFor();
      await page.locator('#greece-seismology').scrollIntoViewIfNeeded();
      await page.getByRole('link',{name:/Earthquakes in Greece/}).first().click();
      await page.locator('#greece-seismology[open]').waitFor();
      await page.getByRole('button',{name:'QR code',exact:true}).click();
      await page.locator('[data-share-panel] canvas').waitFor();
      const png=page.waitForEvent('download');
      await page.getByRole('button',{name:'Download image',exact:true}).click();
      assert.match((await png).suggestedFilename(),/\.png$/);
      await page.getByRole('link',{name:'EL',exact:true}).click();
      await page.getByRole('heading',{name:'Μοιραστείτε την εμπειρία!',exact:true}).waitFor();
      await page.getByRole('link',{name:'EN',exact:true}).click();
      await page.getByRole('heading',{name:'Share the experience!',exact:true}).waitFor();
      await page.locator('#channel').scrollIntoViewIfNeeded();
      await page.screenshot({path:resolve(output,app+'-chromium.png')});
      await page.reload({waitUntil:'domcontentloaded'});
      await programs.locator('option').first().waitFor({state:'attached'});
      assert.equal(await programs.inputValue(),'wind');
      await page.waitForFunction(()=>document.querySelector('.project-updates summary')?.textContent.includes('v99.0.0'));
      assert.equal(releaseCalls,1);
      assert.deepEqual(errors,[]);
      results.push({app,locale:'en',viewport:'1366x900',programs:5,pauseControlAfterPlay:true,persistence:true,releaseFixtureAndCache:true,localSponsorAndSeismology:true,errors});
      if(app==='pythagoras'){
        for(const width of [320,360,375,390,414,430]){
        const mobile=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true});
        await mobile.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
        await mobile.goto(base + '/pythagoras/?recordings=archive');
        await mobile.getByText('Παιχνίδι',{exact:true}).first().tap();
        await mobile.getByText('Γύρος κατάταξης',{exact:true}).waitFor({state:'visible'});
        if(width===390)await mobile.screenshot({path:resolve(output,'pythagoras-chromium-390.png')});
        results.push({app,locale:'el',viewport:width+'x844',mobileEmulated:true,gameSetupVisible:true});
        await mobile.close();
        }
      }
      await page.close();
    }

    if (process.env.QA_ODYSSEY === '1') {
      const odyssey = await browser.newPage({viewport:{width:1366,height:900}});
      await odyssey.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
      await odyssey.goto(base+'/pythagoras/en/?recordings=archive');
      await odyssey.locator('button[data-mode=player]').click();
      await odyssey.locator('#py-difficulty').selectOption('relax');
      await odyssey.locator('#orchestra-program').selectOption('meditation');
      const actions=odyssey.locator('#a1-actions');
      await actions.getByRole('button',{name:'Start',exact:true}).click();
      const completed=[];
      const t=Date.now();
      for(let i=0;i<100;i++){
        const plate=odyssey.locator('#a1-field');
        await odyssey.locator('#a1-field[data-phase=entry]').waitFor({timeout:15000});
        const kind=await plate.getAttribute('data-kind');
        await actions.getByRole('button',{name:'Hint',exact:true}).click();
        const hits=odyssey.locator('#a1-points button');
        if(kind==='complete') {
          const edges=await odyssey.locator('#a1-lines .hint').evaluateAll(lines=>{
            const buttons=[...document.querySelectorAll('#a1-points button')].map(button=>({
              x:parseFloat(button.style.getPropertyValue('--x'))*.94,
              y:parseFloat(button.style.getPropertyValue('--y'))*.94
            }));
            return lines.flatMap(line=>{
              const matches=line.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number);
              return [[matches[0],matches[1]],matches.slice(-2)].map(([x,y])=>buttons.reduce((best,candidate,n)=>{
                const d=(candidate.x-x)**2+(candidate.y-y)**2;
                return d<best.d?{d,n}:best;
              },{d:Infinity,n:-1}).n);
            });
          });
          assert.ok(edges.length>=2);
          for(const n of edges)await hits.nth(n).click();
        } else {
          for(let n=0;n<16;n++){
            if(await plate.getAttribute('data-phase')==='won')break;
            await odyssey.locator('#a1-points button.glow').click();
          }
        }
        await odyssey.locator('#a1-field[data-phase=won]').waitFor({timeout:3000});
        const task=await odyssey.locator('#a1-task').innerText();
        assert.match(task,/Correct/);
        completed.push({round:i+1,kind,elapsedMs:Date.now()-t});
        await require('node:fs/promises').writeFile(resolve(output,'odyssey-assisted.json'),JSON.stringify(completed,null,2));
        if(i!==99)await actions.getByRole('button',{name:'Next',exact:true}).click();
      }
      await odyssey.screenshot({path:resolve(output,'pythagoras-odyssey-100.png')});
      await odyssey.close();
    }

    if (process.env.QA_UNASSISTED === '1') {
      const odyssey=await browser.newPage({viewport:{width:1366,height:900}});
      await odyssey.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
      await odyssey.goto(base+'/pythagoras/en/?recordings=archive');
      await odyssey.locator('button[data-mode=player]').click();
      await odyssey.locator('#py-difficulty').selectOption('relax');
      await odyssey.locator('#orchestra-program').selectOption('wind');
      await odyssey.evaluate(()=>{
        const panel=document.querySelector('#a1-field');
        const text=document.querySelector('#a1-score');
        const notes=new Map();
        const read=()=>{
          if(panel.dataset.phase!=='demo')return;
          const frame=/ · (\d+)\/\d+$/.exec(text.textContent);
          const key=panel.querySelector('#a1-points .glow');
          if(frame&&key&&Number(frame[1])>0)notes.set(Number(frame[1]),Number(key.dataset.point));
        };
        new MutationObserver(read).observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
        window.qaReadDisplay=()=>[...notes].sort((a,b)=>a[0]-b[0]).map(frame=>frame[1]);
        window.qaClearDisplay=()=>notes.clear();
      });
      const actions=odyssey.locator('#a1-actions');
      await actions.getByRole('button',{name:'Start',exact:true}).click();
      const completed=[];
      for(let i=0;i<9;i++){
        const plate=odyssey.locator('#a1-field');
        await odyssey.locator('#a1-field[data-phase=entry]').waitFor({timeout:15000});
        const kind=await plate.getAttribute('data-kind');
        let points;
        if(kind==='complete') {
          points=await odyssey.locator('#a1-lines .given').evaluateAll(lines=>{
            const buttons=[...document.querySelectorAll('#a1-points button')].map(button=>({
              x:parseFloat(button.style.getPropertyValue('--x'))*.94,
              y:parseFloat(button.style.getPropertyValue('--y'))*.94
            }));
            const degrees=Array(12).fill(0);
            for(const line of lines){
              const data=line.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number);
              for(const [x,y] of [data.slice(0,2),data.slice(-2)]){
                const n=buttons.reduce((best,candidate,n)=>{
                  const d=(candidate.x-x)**2+(candidate.y-y)**2;
                  return d<best.d?{d,n}:best;
                },{d:Infinity,n:-1}).n;
                degrees[n]++;
              }
            }
            return degrees.flatMap((degree,n)=>degree===1?[n]:[]);
          });
        } else {
          points=await odyssey.evaluate(()=>window.qaReadDisplay());
        }
        assert.ok(points.length>=2);
        for(const n of points)await odyssey.locator('#a1-points button').nth(n).click();
        if(kind==='complete')await actions.getByRole('button',{name:'Check',exact:true}).click();
        await odyssey.locator('#a1-field[data-phase=won]').waitFor({timeout:3000});
        assert.match(await odyssey.locator('#a1-task').innerText(),/Correct/);
        completed.push({round:i+1,kind,noHint:true});
        await require('node:fs/promises').writeFile(resolve(output,'odyssey-unassisted.json'),JSON.stringify(completed,null,2));
        if(i!==8){
          await odyssey.evaluate(()=>window.qaClearDisplay());
          await actions.getByRole('button',{name:'Next',exact:true}).click();
        }
      }
      await odyssey.close();
    }

    const probe = await browser.newPage();
    await probe.goto(base + '/radio/en/?recordings=archive');
    const render = await probe.evaluate(async () => {
      const {renderOrchestraNote} = await import('/engine/src/orchestra-audio.mjs');
      const {resonators, soundscapes} = await import('/engine/src/orchestra-catalog.mjs');
      const evidence = {};
      for (const [instrument, models] of [['resonator', resonators], ['soundscape', soundscapes]]) {
        for(const name of Object.keys(models)) {
          const context = new OfflineAudioContext(2, 4*48000, 48000);
          const dry=context.createGain(), wet=context.createGain();
          dry.connect(context.destination);
          const note = {instrument, material:name, scene:name, pan:.2, duration:3, pitch:63,
            cents:-11, velocity:35, seed:1554647491, grain:.8};
          renderOrchestraNote(context,note,.1,{dry,wet,nodes:new Set()});
          const output = (await context.startRendering()).getChannelData(0);
          let max=0, sum=0;
          for(const sample of output){max=Math.max(max,Math.abs(sample));sum+=sample**2;}
          evidence[instrument + '/' + name] = {samplePeak:max,rms:Math.sqrt(sum/output.length)};
        }
      }
      return evidence;
    });
    for (const {samplePeak,rms} of Object.values(render)) {
      assert.ok(samplePeak>0 && samplePeak<1 && rms>0);
    }
    console.log(JSON.stringify({chromium:browser.version(),results,render},null,2));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
