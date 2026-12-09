// SPDX-License-Identifier: AGPL-3.0-only
export function mountRestControls(pause,scope) {
  const panel=document.querySelector('[data-rest-controls]');
  if(!panel)return;
  const storageKey='seismoradio-night:'+scope;
  const night=panel.querySelector('input[type=checkbox]');
  const custom=panel.querySelector('input[type=number]');
  const duration=panel.querySelector('select');
  const output=panel.querySelector('output');
  let deadline=0,refresh=0;
  try {night.checked=localStorage.getItem(storageKey)==='1';} catch {}
  const appearance=()=>document.body.classList.toggle('night-listening',night.checked);
  appearance();
  night.addEventListener('change',()=>{
    appearance();
    try {localStorage.setItem(storageKey,night.checked?'1':'0');} catch {}
    document.dispatchEvent(new Event('nightappearance'));
  });
  const update=()=>{
    if(!deadline)return;
    const remaining=Math.ceil((deadline-Date.now())/1000);
    if(remaining>0){
      output.textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
      return;
    }
    deadline=0;duration.value='0';output.textContent='';
    custom.closest('label').hidden=true;
    clearInterval(refresh);pause();
  };
  function arm(){
    clearInterval(refresh);
    const isCustom=duration.value==='custom';
    custom.closest('label').hidden=!isCustom;
    const minutes=isCustom?custom.valueAsNumber:Number(duration.value);
    deadline=Number.isInteger(minutes)&&minutes>0&&minutes<=1440?Date.now()+minutes*60000:0;
    if(deadline){update();refresh=setInterval(update,1000);}
    else output.textContent='';
  }
  duration.addEventListener('change',()=>{
    arm();
    if(duration.value==='custom')custom.focus();
  });
  custom.addEventListener('change',arm);
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pageshow',update);
}
