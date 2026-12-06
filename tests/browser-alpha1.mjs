import {chromium,firefox,webkit} from 'playwright';
const engines={chromium,firefox,webkit};
const launch=engine=>engines[engine].launch({headless:true});
import {writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {solution} from '../future/agent/sdk.mjs';
const requestPort=process.env.QA_PORT??8788;
const root='http://127.0.0.1:'+requestPort+'/pythagoras/alpha1/';
const engine=process.env.QA_ENGINE??'chromium';
const b=await launch(engine);
const tests=[];
const out=process.env.QA_OUTPUT??'./qa-results';
await mkdir(out,{recursive:true});
for(const mobile of [false,true]){
  const context=await b.newContext({viewport:mobile?{width:390,height:844}:{width:1400,height:940},hasTouch:mobile,acceptDownloads:true});
  const p=await context.newPage();const errors=[];const passed=[];
  p.on('pageerror',e=>errors.push(e.stack??String(e)));
  const l=s=>p.locator(s);
  const mark=x=>passed.push(x);
  const fixture=async(s='')=>p.evaluate((prefix)=>[...document.querySelectorAll(prefix)].map(n=>n.getAttribute('data-point')),s);
  const point=async n=>l(`#a1-points [data-point="${n}"]`).boundingBox();
  async function hit(n,{touch=false,keyboard=false}={}){
    const button=l(`#a1-points [data-point="${n}"]`);
    if(touch)await button.tap();else if(keyboard)await button.press('Enter');else await button.click();
  }
  async function start(){await l('#a1-actions button').first().click();}
  async function expected(){await p.waitForFunction(()=>/Σωστά|Correct|σύνδεσες|connected/i.test(document.querySelector('#a1-task').textContent),null,{timeout:4000});}
  async function pressBy(text){await l('#a1-actions').getByRole('button',{name:text}).click();}
  const lang=mobile?'en/':'';
  try{
    await p.goto(root+lang+'?recordings=archive');
    await p.waitForFunction(()=>Number(document.querySelector('#total-count')?.textContent)>0);
    await l('button[data-mode=player]').click();
    await p.waitForSelector('#a1-field');
    await p.waitForSelector('#py-art svg');
    assert.match(await l('#a1-name').getAttribute('placeholder'),/Guest|Επισκέπτης/);
    await l('#a1-name').fill(mobile?'QA Σύλβια ς':'QA Άνθρωπος Ω');
    await l('#a1-tutorial').click();
    await p.waitForSelector('#a1-field[data-phase=entry]');
    if(mobile){
      for(const number of [0,4,8])await hit(number,{touch:true});
      mark('Tutorial touch input');
    }else{
      const positions=await Promise.all([0,4,8].map(point));
      await p.mouse.move(positions[0].x+positions[0].width/2,positions[0].y+positions[0].height/2);
      await p.mouse.down();
      for(const pos of positions.slice(1))await p.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);
      await p.mouse.up();
      mark('Tutorial mouse drag');
    }
    await expected();
    await l('#a1-home').click();
    await l('#py-mode').selectOption('copy');await start();
    await p.waitForSelector('#a1-field[data-phase=demo]');
    await p.evaluate(()=>{
      window.a1Seen=[];
      const save=()=>{
        const key=document.querySelector('#a1-points .glow');
        if(key&&document.querySelector('#a1-field').dataset.phase==='demo'&&window.a1Seen.at(-1)!==Number(key.dataset.point))window.a1Seen.push(Number(key.dataset.point));
      };
      new MutationObserver(save).observe(document.querySelector('#a1-points'),{subtree:true,attributes:true,attributeFilter:['class']});
      save();
    });
    await p.waitForSelector('#a1-field[data-phase=entry]');
    const path=await p.evaluate(()=>window.a1Seen);
    assert.ok(path.length>=2);
    for(const n of path)await hit(n,{keyboard:!mobile,touch:mobile});
    await expected();mark('Score-derived shape copy and reward');
    if(engine==='chromium')await l('#sea-window').screenshot({path:out+(mobile?'/mobile-copy.png':'/desktop-copy.png')});
    await l('#a1-home').click();await l('#py-mode').selectOption('complete');await start();
    await p.waitForSelector('#a1-field[data-phase=entry] #a1-lines .given');
    assert.equal(await l('#a1-lines .hint').count(),0);
    await pressBy(mobile?'Hint':'Βοήθεια');
    await p.waitForSelector('#a1-lines .hint');
    if(engine==='chromium'&&!mobile)await l('#sea-window').screenshot({path:out+'/desktop-complete.png'});
    const missing=await p.evaluate(()=>{
      const svg=document.querySelector('#a1-lines');
      const nodes=[...document.querySelectorAll('#a1-points button')].map(e=>[Number(e.dataset.point),parseFloat(e.style.getPropertyValue('--x'))*.94,parseFloat(e.style.getPropertyValue('--y'))*.94]);
      const nearest=(x,y)=>nodes.reduce((a,b)=>Math.hypot(a[1]-x,a[2]-y)<Math.hypot(b[1]-x,b[2]-y)?a:b)[0];
      return [...svg.querySelectorAll('.hint')].flatMap(e=>{
        const values=e.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number);
        return [nearest(...values.slice(0,2)),nearest(...values.slice(-2))];
      });
    });
    assert.ok(missing.length>=2);
    for(const n of missing)await hit(n,{keyboard:!mobile,touch:mobile});
    await pressBy(mobile?'Check':'Έλεγχος');await expected();mark('Complete geometry with hidden clues and on-demand hint');
    await l('#a1-home').click();await l('#py-mode').selectOption('melody');await start();
    await p.waitForSelector('#a1-field[data-phase=demo]',{timeout:25000});
    await p.waitForSelector('#a1-points button.glow',{timeout:15000});
    await p.waitForSelector('#a1-field[data-phase=entry]',{timeout:20000});
    await pressBy(mobile?'Hint':'Βοήθεια');assert.ok(await l('#a1-lines .hint').count());
    // Use playback-sheet accessibility labels rather than insert click handlers into the game.
    let played=0;
    while(await l('#a1-field[data-phase=entry]').count()&&played++<10){
      const glowing=await l('#a1-points button.glow').first().getAttribute('data-point');
      await hit(Number(glowing),{keyboard:!mobile,touch:mobile});
    }
    await expected();mark('Melody cue from the actual committed phrase and sequence answer');
    await l('#a1-home').click();await l('#py-mode').selectOption('infinity');await l('#py-level').fill('1000001');await start();
    await p.waitForSelector('#a1-route .a1-moves button');
    assert.ok(await l('#a1-route .a1-moves button').count()>2);
    if(engine==='chromium')await l('#sea-window').screenshot({path:out+(mobile?'/mobile-infinity.png':'/desktop-infinity.png')});
    await pressBy(mobile?'Hint':'Βοήθεια');
    assert.match(await l('#a1-route strong').textContent(),/13\/14/);
    mark('Infinity at 1000001 with branching and reachable last row');
    await l('#sea-full').click();
    await p.waitForFunction(()=>document.fullscreenElement||document.querySelector('#sea-window').classList.contains('sea-expanded'));
    assert.equal(await l('.py-signatures a').count(),2);
    await l('#sea-full').click();mark('Fullscreen stage and branding');
    await l('#a1-home').click();await l('#py-mode').selectOption('copy');await l('#py-difficulty').selectOption('normal');
    await pressBy(mobile?'Leaderboard run':'Γύρος κατάταξης');
    await p.waitForSelector('#a1-field[data-phase=demo]');
    const probe=await p.request.post(root+'rank/sessions.php',{data:{actor:'agent',challenge:'copy'}});
    const {token}=await probe.json();
    const item=await (await p.request.get(root+'rank/next.php',{headers:{Authorization:'Bearer '+token}})).json();
    await p.waitForSelector('#a1-field[data-phase=entry]');
    for(const n of solution(item.puzzle))await hit(n,{keyboard:!mobile,touch:mobile});
    await expected();await pressBy(mobile?'Publish my score':'Δημοσίευσε την επίδοσή μου');
    await p.waitForFunction(()=>/Δημοσιεύτηκε|Published/.test(document.querySelector('#a1-task').textContent));
    mark('Ranked browser round verifiably published');
    const board=await p.request.get(root+'rank/leaderboard.php?actor=human&challenge=copy');
    assert.ok((await board.json()).rows.some(row=>row.name===(mobile?'QA Σύλβια ς':'QA Άνθρωπος Ω')));
    await l('button[data-mode=creation]').click();
    const dl=p.waitForEvent('download');await l('#py-inputs').getByRole('button',{name:'SVG',exact:true}).click();
    assert.equal((await dl).suggestedFilename(),'seismoradio-pythagoras.svg');mark('Mosaic SVG export');
    await p.goto(root+'leaderboard.html?lang='+(mobile?'en':'el'));
    await p.waitForSelector('.top-grid table');
    if(engine==='chromium')await p.screenshot({path:out+(mobile?'/mobile-top10.png':'/desktop-top10.png'),fullPage:true});
    mark('Public filtered Top 10 view');
    assert.deepEqual(errors,[]);
    tests.push({engine,mobile,status:'pass',tests:passed});
  }catch(error){
    tests.push({engine,mobile,status:'fail',tests:passed,error:String(error).replaceAll(/\u001b\[[0-9;]*m/g,''),errors});
    console.log(engine,mobile,error,errors);
    await p.screenshot({path:out+`/fail-${engine}-${mobile}.png`,fullPage:true}).catch(()=>{});
  }finally{await context.close();}
}
await b.close();
await writeFile(out+'/browser-'+engine+'.json',JSON.stringify(tests,null,2)+'\n');

if(tests.some(r=>r.status==='fail'))process.exitCode=1;
