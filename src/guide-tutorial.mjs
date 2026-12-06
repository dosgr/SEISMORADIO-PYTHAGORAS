export function mountGuide(root,lang=document.documentElement.lang){
  if(!root)return;
  const en=lang==='en';
  const word=(el,enText)=>en?enText:el;
  const route=[1,5,9];
  let step=0;
  const status=document.createElement('p');
  status.setAttribute('role','status');
  status.textContent=word('Δοκίμασε 1 → 5 → 9.','Try 1 → 5 → 9.');
  const controls=document.createElement('div');
  controls.className='tutorial-controls';
  const buttons=[1,5,9].map(n=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=n;
    button.setAttribute('aria-label',word('Σημείο ','Point ')+n);
    button.setAttribute('aria-pressed','false');
    controls.append(button);
    button.addEventListener('click',()=>{
      if(step===route.length)return;
      if(n!==route[step]){
        step=0;update(word('Η διαδρομή άλλαξε. Ξεκίνα πάλι από το 1.','The route changed. Start again at 1.'));return;
      }
      step++;
      update(step===route.length?word('Σωστά! Ένωσες 1 → 5 → 9.','Correct! You connected 1 → 5 → 9.'):
        word('Επόμενο σημείο ','Next point ')+route[step]);
    });
    return button;
  });
  const reset=document.createElement('button');
  reset.type='button';reset.textContent=word('Επανάληψη','Reset');
  reset.onclick=()=>{step=0;update(word('Δοκίμασε 1 → 5 → 9.','Try 1 → 5 → 9.'));};
  controls.append(reset);root.replaceChildren(controls,status);
  function update(message){
    buttons.forEach((b,index)=>b.setAttribute('aria-pressed',String(index<step)));
    status.textContent=message;
  }
}

mountGuide(document.querySelector('[data-guide-tutorial]'));
