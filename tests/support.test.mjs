import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {visibleMethods,destination} from '../src/support.js';

const window={};
const file=await readFile(new URL('../src/support-config.js',import.meta.url),'utf8');
runInNewContext(file,{window});
const config=window.SEISMORADIO_DONATE_CONFIG;

test('production donations preserve enabled methods and keep PayPal hidden',async()=>{
  assert.equal(config.paypal.enabled,false);
  assert.deepEqual(visibleMethods(config).map(method=>method.key),['bitcoin','revolut','facebook']);
  for(const name of ['bitcoin','revolut','paypal','facebook']){
    const qr=await readFile(new URL(`../${config[name].qr}`,import.meta.url));
    assert.deepEqual([...qr.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  }
});

test('one switch enables the existing production PayPal destination and QR',()=>{
  const ready={...config,paypal:{...config.paypal,enabled:true}};
  const method=visibleMethods(ready).find(method=>method.key==='paypal');
  assert.equal(method.url,new URL(config.paypal.url).href);
  assert.equal(method.qr,config.paypal.qr);
  assert.ok(!method.url.includes('sandbox'));
  assert.equal(visibleMethods({...ready,support:false}).length,0);
});

test('malformed or unexpected donation targets and remote QR sources are excluded',()=>{
  for(const url of ['http://paypal.me/path','https://paypal.me.example.com','https://secret@paypal.me/path','javascript:void(0)']) {
    assert.equal(destination(url,['paypal.me']),null);
  }
  assert.equal(visibleMethods({...config,paypal:{enabled:true,url:'https://example.org/'}}).some(m=>m.key==='paypal'),false);
  assert.equal(visibleMethods({...config,revolut:{...config.revolut,qr:'https://revolut.me/image.png'}}).find(m=>m.key==='revolut').qr,null);
});
