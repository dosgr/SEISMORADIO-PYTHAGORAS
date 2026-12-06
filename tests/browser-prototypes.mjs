import {mkdir} from 'node:fs/promises';
import {chromium,firefox,webkit,devices} from 'playwright';
const engines={chromium,firefox,webkit};
const launch=engine=>engines[engine].launch({headless:true});
const out=process.env.PY_TEST_RESULTS??'.qa-output';
await mkdir(out,{recursive:true});
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const testURL=process.env.PY_TEST_URL??'http://127.0.0.1:3000/';
const mobileProfiles={chromium:'Pixel 7',webkit:'iPhone 13',firefox:'iPhone 13'};
const results=[];
for(const engine of (process.env.PY_ENGINES??'chromium').split(',')){
  const browser=await launch(engine);
  try{
    for(const mobile of [false,true]){
      const context=await browser.newContext({...mobile?{viewport:devices[mobileProfiles[engine]].viewport,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:1366,height:900}},acceptDownloads:true});
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      const lang=mobile?'en/':'';
      const selector=s=>page.locator(s);
      try {
        await page.goto(testURL+lang+'?recordings=archive');
        await page.waitForFunction(()=>Number(document.querySelector('#total-count')?.textContent)>0);
        await selector('button[data-mode=player]').click();
        await page.waitForSelector('#py-art svg',{timeout:25000});
        await selector('#py-controls button').click();
        const clues=await selector('#py-inputs>p').first().textContent();
        for(const n of clues.split(' · '))await selector('#py-inputs .py-notes').getByRole('button',{name:n,exact:true}).click();
        await selector('#py-inputs>button').last().click();
        assert.match(await selector('#py-feedback').textContent(),/100%/);
        await selector('#py-mode').selectOption('memory');
        await selector('#py-controls button').click();
        const memory=await selector('#py-inputs>p').first().textContent();
        await selector('#py-inputs>button').last().click();
        for(const n of memory.split(' · '))await selector('#py-inputs .py-notes').getByRole('button',{name:n,exact:true}).click();
        await selector('#py-inputs>button').last().click();
        assert.match(await selector('#py-feedback').textContent(),/100%/);
        await selector('#py-mode').selectOption('quiz');
        await selector('#py-controls button').click();
        const chroma=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
        const [root,shift]=(await selector('#py-task').textContent()).match(/([A-G]♯?) \+ (\d+)/).slice(1);
        await selector('#py-inputs').getByRole('button',{name:chroma[(chroma.indexOf(root)+Number(shift))%12],exact:true}).click();
        assert.match(await selector('#py-feedback').textContent(),/100%/);
        await selector('#py-mode').selectOption('infinity');
        await selector('#py-level').fill('1000001');
        await selector('#py-controls button').click();
        assert.ok(await selector('#py-inputs li').count()>=20);
        const first=await selector('#py-task').textContent();
        const pair=first.match(/A=(\d+), B=(\d+)/).slice(1).map(Number);
        const answers=[];
        for(const row of await selector('#py-inputs li').allTextContents()){
          const [op,v,k]=row.match(/[TISM]|[AB]|\d+/g); const i=v==='B'?1:0;
          if(op==='S')pair.reverse();
          if(op==='T')pair[i]=(pair[i]+Number(k))%12;
          if(op==='I')pair[i]=(12+Number(k)-pair[i])%12;
          if(op==='M')pair[i]=(pair[i]+pair[1-i]+Number(k))%12;
          if(row.includes('◆'))answers.push(...pair);
        }
        await selector('#py-inputs input').fill([...answers,...pair].join(' '));
        await selector('#py-inputs button').click();
        assert.match(await selector('#py-feedback').textContent(),/100%/);
        await selector('#py-inputs button').click();
        assert.match(await selector('#py-task').textContent(),/2\/4/);
        await selector('#py-mode').selectOption('rhythm');
        await selector('#py-controls button').click();
        await page.waitForSelector('#py-tap');
        // Observe an audible-clock cue and exercise the real button/touch timing handler.
        await page.evaluate(()=>{
          const tap=document.querySelector('#py-tap');
          const tapped=new Set();
          const onBeat=()=>{
            const beat=tap.dataset.beat;
            if(beat&& !tapped.has(beat)){
              tapped.add(beat);tap.click();
            }
          };
          const observe=new MutationObserver(onBeat);
          observe.observe(tap,{attributeFilter:['data-beat']});
          onBeat();
        });
        await page.waitForFunction(()=>document.querySelector('#py-feedback').textContent.includes('100%'),null,{timeout:16000});
        await selector('button[data-mode=creation]').click();
        await selector('#py-controls button').first().click();
        await selector('#py-controls button').nth(1).click();
        await selector('#py-controls button').last().click();
        assert.equal(await selector('#py-inputs select option').count(),2);
        for(const ext of ['SVG','PNG','JSON']){
          const event=page.waitForEvent('download');await selector('#py-inputs').getByRole('button',{name:ext,exact:true}).click();
          assert.equal((await event).suggestedFilename(),'seismoradio-pythagoras.'+ext.toLowerCase());
        }
        await selector('button[data-mode=autopilot]').click();
        await page.waitForFunction(()=>document.querySelector('#py-records').textContent.match(/5 · .* [1-9]/));
        await selector('.py-settings summary').click();await selector('#save-odyssey').check();
        assert.equal(await selector('#continue-odyssey').isEnabled(),true);
        await selector('#continue-odyssey').click();
        await selector('#erase-odyssey').click();assert.equal(await selector('#continue-odyssey').isDisabled(),true);
        if(engine==='chromium'&&!mobile){
          await selector('button[data-mode=world]').click();
          for(const [ch,name] of [['ambient','Αιθέρας'],['symphony','Λύρα'],['space','Κοσμικό πλέγμα'],['traditional','Μαίανδρος'],['bouzouki','Χορδές']]){
            await selector('#channel').selectOption(ch);
            await page.waitForFunction(name=>document.querySelector('#py-art-name').textContent===name,name);
            await selector('#sea-window').screenshot({path:out+'/desktop-'+ch+'.png'});
            await selector('#sea-full').click();
            await page.waitForFunction(()=>document.fullscreenElement||document.querySelector('#sea-window').classList.contains('sea-expanded'));
            await selector('#sea-window').screenshot({path:out+'/fullscreen-'+ch+'.png'});
            await selector('#sea-full').click();
          }
        }
        if(engine==='chromium'&&mobile){
          await selector('button[data-mode=world]').click();
          for(const [ch,name] of [['ambient','Aether'],['symphony','Lyre'],['space','Cosmic lattice'],['traditional','Meander'],['bouzouki','Strings']]){
            await selector('#channel').selectOption(ch);
            await page.waitForFunction(name=>document.querySelector('#py-art-name').textContent===name,name);
            await selector('#sea-window').screenshot({path:out+'/mobile-'+ch+'.png'});
          }
        }
        assert.deepEqual(errors,[]);
        results.push({engine,mobile,status:'pass',tests:['archive decode and playback','harmony','memory','six timed rhythm cues and score','quiz','Infinity 1000001 with next page','creation exports','autopilot','save/restore/delete']});
      } catch(error){
        results.push({engine,mobile,status:'fail',error:String(error),errors});
        console.error(engine,mobile,error,errors);
        await page.screenshot({path:`${out}/fail-${engine}-${mobile}.png`,fullPage:true}).catch(()=>{});
      }
      await context.close();
    }
  }finally{await browser.close();}
  await writeFile(out+'/BROWSER-QA-'+engine+'.json',JSON.stringify(results.filter(row=>row.engine===engine),null,2));
}

if(results.some(r=>r.status==='fail'))process.exitCode=1;
