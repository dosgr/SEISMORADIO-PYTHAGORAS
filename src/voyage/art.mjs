// SPDX-License-Identifier: AGPL-3.0-only
export const palettes={
  ambient:['#0b172a','#76f1d8','#9abaf5','Αιθέρας','Aether'],
  symphony:['#19152b','#f2ca8b','#de92d5','Λύρα','Lyre'],
  space:['#0f102e','#94abff','#eb91fa','Κοσμικό πλέγμα','Cosmic lattice'],
  traditional:['#201924','#e6a976','#f2d89b','Μαίανδρος','Meander'],
  bouzouki:['#1b1422','#ffb776','#e1a3b1','Χορδές','Strings']
};
const TAU=Math.PI*2;
const point=(n,r)=>[450+Math.sin(n*TAU/12)*r,254-Math.cos(n*TAU/12)*r];
const chain=(pts,close=false)=>pts.length?'M'+pts.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join('L')+(close?'Z':''):'';
export function artwork(shape,active=[],rotation=0,grid=true) {
  const {family,tonic,chords,sequence,motif,edges,meter,energy}=shape;
  const [ink,primary,second]=palettes[family];
  const items=[];
  const path=(d,stroke=primary,width=2,opacity=1,fill='none')=>items.push(`<path d="${d}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" fill="${fill}" stroke-linejoin="round"/>`);
  const circle=(x,y,r,stroke,fill='none',opacity=1)=>items.push(`<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" fill="${fill}" opacity="${opacity}"/>`);
  const at=point;
  if(grid) {
    for(const radius of [108,158,198])circle(450,254,radius,second,'none',.25);
    for(let n=0;n<12;n++) {
      const [x,y]=at(n,210), [u,v]=at(n,199);
      path(chain([[x,y],[u,v]]),second,1,.6);
      if(active.includes(n))circle(x,y,5,primary,primary);
    }
  }
  if(shape.exact?.length>1) {
    const contour=shape.exact.map(event=>at(event.angle,72+event.phase*116));
    path(chain(contour),second,1.15,.62);
    contour.forEach(([x,y],i)=>circle(x,y,1.5+shape.exact[i].weight*2.7,primary,ink,.88));
  }
  for(const strike of shape.resonance??[]) {
    const pitch=strike.pitch+strike.cents/100;
    const distance=112+strike.phase*81;
    const [x,y]=at(pitch,distance);
    const radius=4+Math.min(11,strike.duration*2);
    const opacity=Math.min(.74,.22+strike.velocity/100);
    circle(x,y,radius,second,'none',opacity);
    circle(x,y,radius*.45,primary,ink,opacity);
  }
  if(family==='ambient') {
    motif.forEach((value,i)=>{
      const [x,y]=at(value+tonic,66+i*4);
      const [u,v]=at(value+tonic+3,130+energy*24);
      path(`M450,254 Q${u},${v} ${x},${y} Q${900-u},${508-v} 450,254Z`,i%2?primary:second,1.4,.67,ink);
    });
    circle(450,254,12,primary,ink);
  } else if(family==='symphony') {
    for(let i=0;i<5;i++){
      const radius=58+i*26;
      const voices=chords.map((n,j)=>at(n+motif[(i+j)%motif.length],radius));
      path(chain(voices,true),i%2?second:primary,1.9,.8);
      voices.forEach(([x,y])=>circle(x,y,3,primary,ink));
    }
  } else if(family==='space') {
    const nodes=motif.map((n,i)=>at(n+tonic+i*.31,55+(i%4)*36));
    for(const [a,b] of edges)path(chain([nodes[a],nodes[b]]),a%2?primary:second,1.5,.7);
    nodes.forEach(([x,y],i)=>circle(x,y,3+i%3,primary,ink));
  } else if(family==='traditional') {
    const sum=meter.reduce((a,b)=>a+b,0);
    for(let row=0;row<5;row++) {
      let x=265, y=158+row*48;
      const nodes=[[x,y]];
      for(const [i,n] of [...meter,...meter].entries()) {
        const height=12+motif[(row+i)%motif.length];
        const w=185*n/sum;
        nodes.push([x+w*.21,y],[x+w*.21,y-height],[x+w*.74,y-height],[x+w*.74,y],[x+w,y]);
        x+=w;
      }
      path(chain(nodes),row%2?second:primary,2,1);
    }
  } else {
    for(let row=0;row<6;row++) {
      const nodes=sequence.map((n,i)=>{
        const contour=n-sequence[0];
        const response=row===0?0:((motif[(i+row)%motif.length]+6)%12-6)*1.6;
        return [263+i*374/Math.max(1,sequence.length-1),158+row*38+contour*3+response];
      });
      path(chain(nodes),row%2?second:primary,2,.75);
      if(row%2===0)nodes.forEach(([x,y])=>circle(x,y,3,primary,ink));
    }
  }
  return `<g transform="rotate(${rotation*30} 450 254)">${items.join('')}</g>`;
}
export function image(layers,active=[],grid=true,mosaic=false) {
  const last=layers.at(-1), [ink,primary,second]=palettes[last.shape.family];
  const columns=layers.length>6?4:layers.length>3?3:2;
  const rows=Math.ceil(layers.length/columns);
  const grouping=layers.map((layer,i)=>{
    const scale=Math.min(1/columns,1/rows)*1.13;
    const x=(i%columns+.5)*900/columns-450*scale, y=(Math.floor(i/columns)+.5)*508/rows-254*scale;
    return mosaic?`<g transform="translate(${x} ${y}) scale(${scale})">${artwork(layer.shape,[],layer.rotation,true)}</g>`:
      `<g opacity="${i===layers.length-1?1:.36}">${artwork(layer.shape,active,layer.rotation,i===layers.length-1&&grid)}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="508" viewBox="0 0 900 508"><defs><radialGradient id="wash"><stop stop-color="${second}" stop-opacity=".16"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient><pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="${primary}" opacity=".085"/></pattern></defs><rect width="900" height="508" fill="${ink}"/><rect width="900" height="508" fill="url(#grid)"/><rect width="900" height="508" fill="url(#wash)"/>${grouping}</svg>`;
}
