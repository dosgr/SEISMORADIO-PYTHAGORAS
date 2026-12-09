// SPDX-License-Identifier: AGPL-3.0-only
const application=new URL('../../',import.meta.url);
export const endpoint=new URL('rank/',application);

export function rankUrl(path,base=endpoint) {
  const relative=new URL(path,base);
  if (!relative.pathname.endsWith('/')&&!/\.[a-z]+$/i.test(relative.pathname)) relative.pathname+='.php';
  return relative;
}
export async function rankRequest(path,{method='GET',token,body}={}) {
  if(typeof document!=='undefined'&&(document.body?.dataset.networkMode==='offline'||navigator.onLine===false))throw Error('offline_ranking');
  const response=await fetch(rankUrl(path),{method,signal:AbortSignal.timeout(8500),cache:'no-store',
    headers:{Accept:'application/json',...(token?{Authorization:'Bearer '+token,'X-Pythagoras-Token':token}:{}),
      ...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}).catch(()=>{throw Error('offline_ranking');});
  if (!response.headers.get('content-type')?.includes('application/json')) throw Error(response.status>=500?'service_busy':'ranking_unavailable');
  const result=await response.json();
  if (!response.ok) throw Error(result.error??'ranking_unavailable');
  return result;
}
