import {createServer} from 'node:http';
import {readFile,mkdir,writeFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const work=resolve(new URL('../../',import.meta.url).pathname);
const dest=resolve(process.argv[2]??'final-work/webkit');
await mkdir(dest,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript',
  '.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.wav':'audio/wav'};
const root=createServer(async(req,res)=>{
  try{
    let path=resolve(work,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
    if(!path.startsWith(work+sep))return res.writeHead(404).end();
    if((await stat(path)).isDirectory())path=resolve(path,'index.html');
    res.setHeader('content-type',mime[extname(path)]??'application/octet-stream');
    res.end(await readFile(path));
  }catch{res.writeHead(404).end();}
});
await new Promise(ok=>root.listen(0,'127.0.0.1',ok));
const address='http://127.0.0.1:'+root.address().port;
const driver='http://127.0.0.1:18975';
async function call(route,method='GET',body){
  const r=await fetch(driver+'/'+route,{method,signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json'},
    ...(body?{body:JSON.stringify(body)}:{})});
  const data=await r.json();
  if(!r.ok)throw Error(JSON.stringify(data));
  return data.value;
}
let session;
try{
  session=await call('session','POST',{capabilities:{alwaysMatch:{browserName:'MiniBrowser',pageLoadStrategy:'eager'}}});
  const base='session/'+session.sessionId+'/';
  const results=[];
  for(const [app,channel] of [['radio','universal'],['pythagoras','laboratory']]){
    await call(base+'url','POST',{url:address+'/'+app+'/en/?recordings=archive&channel='+channel});
    const js=(script)=>call(base+'execute/sync','POST',{script,args:[]});
    for(let i=0;i<50;i++){
      if(await js("return document.querySelectorAll('#channel option').length===36"))break;
      await new Promise(ok=>setTimeout(ok,200));
    }
    const selected=await js("return document.querySelector('#channel').value");
    assert.equal(selected,channel);
    const play=await call(base+'element','POST',{using:'css selector',value:'#play'});
    await call(base+'element/'+Object.values(play)[0]+'/click','POST',{});
    assert.equal(await js("return document.querySelector('#play').getAttribute('aria-label')"),'Pause');
    const capture=await call(base+'screenshot');
    await writeFile(resolve(dest,app+'.png'),Buffer.from(capture,'base64'));
    results.push({app,channel,options:36,playbackControl:'Pause'});
  }
  console.log(JSON.stringify({version:session.capabilities.browserVersion,mechanism:'WebKitGTK MiniBrowser / WebDriver',results},null,2));
}finally{
  if(session)await call('session/'+session.sessionId,'DELETE').catch(()=>{});
  root.close();
}
