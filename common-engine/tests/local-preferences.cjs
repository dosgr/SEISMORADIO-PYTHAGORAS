const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const {resolve,extname,sep}=require('node:path');
const root=resolve(process.env.QA_ROOT??resolve(__dirname,'../..'));
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css'};
const local=createServer(async(req,res)=>{
  try{
    let path=resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);
    if(!path.startsWith(root+sep))return res.writeHead(404).end();
    if(req.url.split('?')[0].endsWith('/'))path=resolve(path,'index.html');
    res.setHeader('content-type',types[extname(path)]??'application/octet-stream');
    res.end(await readFile(path));
  }catch{res.writeHead(404).end();}
});

(async()=>{
  await new Promise(done=>local.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    const context=await browser.newContext();
    const base='http://127.0.0.1:'+local.address().port;
    await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
    const page=await context.newPage();
    await page.goto(base+'/radio/en/?recordings=archive');
    const night=page.getByRole('checkbox',{name:'Night listening'});
    await page.locator('#settings summary').click();
    await night.check();
    await page.locator('#orchestra-program').selectOption('wind');
    await page.locator('#channel').selectOption('rock');
    await page.goto(base+'/pythagoras/en/?recordings=archive');
    await page.locator('#settings summary').click();
    assert.equal(await night.isChecked(),false);
    assert.equal(await page.locator('#orchestra-program').inputValue(),'original');
    assert.equal(await page.locator('#channel').inputValue(),'ambient');
    await page.locator('#orchestra-program').selectOption('focus');
    await page.goto(base+'/radio/en/?recordings=archive');
    await page.locator('#settings summary').click();
    assert.equal(await night.isChecked(),true);
    assert.equal(await page.locator('#orchestra-program').inputValue(),'wind');
    assert.equal(await page.locator('#channel').inputValue(),'rock');
    console.log(JSON.stringify({sameOrigin:true,localNightPreferenceIsolated:true,programmeIsolated:true,radioChannelPersisted:true}));
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>local.close());
