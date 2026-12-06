// SPDX-License-Identifier: AGPL-3.0-only
import {client,solve} from './reference.mjs';
const request=client(process.env.PYTHAGORAS_API||'http://127.0.0.1:8765',process.env.PYTHAGORAS_TOKEN);
const mode=process.argv[2]??'infinity',level=process.argv[3]??'1000000';
const {id}=await request('POST','/sessions',{mode,level,channel:'bouzouki'});
const path='/sessions/'+id;
try{
  const c=await request('GET',path+'/next');
  console.log(await request('POST',path+'/submit',{id:c.id,answer:solve(c)}));
  console.log(await request('GET',path+'/checkpoint'));
}finally{await request('DELETE',path);}
