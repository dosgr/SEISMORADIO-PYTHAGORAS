import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile,mkdtemp,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve,extname,sep} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const root=new URL('../../',import.meta.url).pathname;
const baseDir=resolve(root);
const output=resolve(process.argv[2]??'continuation/firefox');
const browserProcess=process.env.FIREFOX;
assert.ok(browserProcess);
await mkdir(output,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'io-ff-profile-'));
const mimes={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css',
  '.html':'text/html','.json':'application/json','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav'};
const server=createServer(async(req,res)=>{
  try{
    const path=resolve(baseDir,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!path.startsWith(baseDir+sep))return res.writeHead(404).end();
    const file=path.endsWith('.html')||extname(path)?path:join(path,'index.html');
    res.setHeader('content-type',mimes[extname(file)]??'application/octet-stream');
    res.end(await readFile(file));
  }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const child=spawn(browserProcess,['--headless','--profile',profile,'--remote-debugging-port','18967','about:blank'],
  {stdio:['ignore','ignore','pipe']});
try {
  await new Promise((ok,fail)=>{
    let log='';
    const timer=setTimeout(()=>fail(Error('Firefox remote endpoint did not start '+log)),12000);
    child.stderr.on('data',chunk=>{
      log+=chunk;
      if(/WebDriver BiDi listening/i.test(log)){clearTimeout(timer);ok();}
    });
    child.on('exit',code=>{clearTimeout(timer);fail(Error(`Firefox exited ${code} ${log}`));});
  });
  const socket=new WebSocket('ws://127.0.0.1:18967/session');
  await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail;});
  let counter=0;
  const waiting=new Map();
  socket.onmessage=event=>{
    const data=JSON.parse(event.data);
    const handler=waiting.get(data.id);
    if(!handler)return;
    waiting.delete(data.id);
    data.type==='success'?handler.resolve(data.result):handler.reject(Error(JSON.stringify(data)));
  };
  const command=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++counter;
    waiting.set(id,{resolve,reject});
    socket.send(JSON.stringify({id,method,params}));
  });
  const session=await command('session.new',{capabilities:{alwaysMatch:{acceptInsecureCerts:false}}});
  const result=[];
  for(const app of ['radio','pythagoras']){
    const {context}=await command('browsingContext.create',{type:'tab'});
    await command('browsingContext.setViewport',{context,viewport:{width:1280,height:850}});
    await command('browsingContext.navigate',{context,url:base+'/'+app+'/en/?recordings=archive',wait:'complete'});
    const evalPage=async expression=>{
      const reply=await command('script.evaluate',{expression,target:{context},awaitPromise:true});
      if(reply.type!=='success')throw Error(JSON.stringify(reply));
      return reply.result.value;
    };
    for(let i=0;i<60;i++){
      if(await evalPage("Boolean(document.querySelector('[data-share-panel] h2')) && document.querySelectorAll('#orchestra-program option').length===5"))break;
      await new Promise(resolve=>setTimeout(resolve,200));
    }
    assert.equal(await evalPage("document.querySelector('[data-share-panel] h2')?.textContent"),'Share the experience!');
    const position=JSON.parse(await evalPage(`JSON.stringify((()=>{
      const play=document.querySelector('#play');play.scrollIntoView();
      const bounds=play.getBoundingClientRect();return [Math.round(bounds.x+bounds.width/2),Math.round(bounds.y+bounds.height/2)];
    })())`));
    await command('input.performActions',{context,actions:[{type:'pointer',id:'mouse',parameters:{pointerType:'mouse'},actions:[
      {type:'pointerMove',x:position[0],y:position[1],origin:'viewport'},{type:'pointerDown',button:0},{type:'pointerUp',button:0}]}]});
    for(let i=0;i<60;i++){
      if(await evalPage("document.querySelector('#play').getAttribute('aria-label')==='Pause'"))break;
      await new Promise(resolve=>setTimeout(resolve,200));
    }
    assert.equal(await evalPage("document.querySelector('#play').getAttribute('aria-label')"),'Pause');
    const capture=await command('browsingContext.captureScreenshot',{context});
    await writeFile(join(output,app+'.png'),Buffer.from(capture.data,'base64'));
    result.push({app,locale:'en',sharedPanel:true,installedPrograms:5,playbackControl:'Pause'});
    await command('browsingContext.close',{context});
  }
  console.log(JSON.stringify({browser:session.capabilities.browserVersion,mechanism:'Firefox Headless with WebDriver BiDi',result},null,2));
  await command('session.end');
  socket.close();
}finally{
  child.kill();
  server.close();
}
