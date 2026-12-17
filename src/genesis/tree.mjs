// SPDX-License-Identifier: AGPL-3.0-only
// Camera-space rings, staggered facet skirts and spherical ornaments, projected on Canvas.
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin
const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
const states=new WeakMap()
export function tree(host,frame,time,seed,still,low){
 const f=frame.phrase,map=f.mapping||{},now=performance.now()
 let state=states.get(host)
 if(!state||host.firstChild!==state.el){
  const el=document.createElement('canvas')
  el.style.cssText='width:100%;height:100%;display:block'
  host.replaceChildren(el)
  state={el,c:el.getContext('2d',{alpha:false}),last:0,skip:0,angle:0,pulse:0,chroma:0,shine:0,lamps:new Float32Array(12)}
  states.set(host,state)
 }
 const s=state,c=s.c,el=s.el
 const dt=Math.max(0,Math.min(.25,time-(s.time??time)))
 const slow=low||navigator.hardwareConcurrency<=3||navigator.deviceMemory<=2||s.cost>13
 still=still||reduce?.matches
 if(now-s.last<(still?440:slow?125:50)&&s.frame===frame)return
 const w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 const dpi=Math.min(devicePixelRatio||1,(slow?900:1920)/w,2)
 const W=Math.round(w*dpi),H=Math.round(h*dpi)
 if(W!==el.width||H!==el.height){el.width=W;el.height=H}
 const step=1-Math.exp(-dt*5),beat=f.plan?.[0]?.bpm||90,phase=(time-frame.start)*beat/60
 const energy=map.energy??.4,colour=map.colour??.4
 const active=f.notes.filter(n=>Number.isFinite(n.pitch)&&n.instrument!=='drums'&&n.time<=time-frame.start&&time-frame.start<n.time+n.duration)
 const power=Math.min(1,active.reduce((a,n)=>a+n.velocity,0)/290)
 const pitch=active.map(n=>Math.round(n.pitch)%12)
 for(let j=0;j<12;j++)s.lamps[j]+=step*(Number(pitch.includes(j))-s.lamps[j])
 s.pulse+=step*(power-s.pulse)
 s.chroma+=step*((pitch[0]??5)-s.chroma)
 if(s.section!==f.section||s.frame?.generation!==frame.generation)s.shine=1
 s.shine*=Math.exp(-dt*.93)
 if(!still)s.angle+=dt*(.115+.035*energy+.025*s.pulse)
 s.last=now;s.time=time;s.section=f.section;s.frame=frame
 const t=still?0:time,angle=s.angle+seed%71,unit=Math.min(W/680,H/(w<620?755:600))
 c.setTransform(unit,0,0,unit,W/2,H*(w<620?.565:.5))
 const X=W/2/unit,Y=H*(w<620?.57:.5)/unit
 const dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 const glow=(x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.globalAlpha=a;dot(x,y,r,g);c.globalAlpha=1}
 function poly(points,k,edge){
  c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
  c.fillStyle=k;c.fill()
  if(edge){c.lineWidth=.72;c.strokeStyle=edge;c.stroke()}
 }
 const palette=['#ffd16a','#ff5262','#62edcd','#7cbeff','#f4faff']
 let r=seed>>>0
 const rand=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296)
 const hue=143+(seed%23)+colour*14+s.chroma*1.8+(f.degreeCents?.[2]||0)/44
 const bg=c.createLinearGradient(0,-Y,0,Y)
 bg.addColorStop(0,'#050b20');bg.addColorStop(.64,'#102847');bg.addColorStop(1,'#08172c')
 c.fillStyle=bg;c.fillRect(-X,-Y,2*X,2*Y)
 glow(0,-40,365,'#008484',.56)
 glow(-X*.76,130,220,'#2d7cc4',.43)
 for(let i=0;i<122;i++)dot((rand()*2-1)*X,rand()*Y*1.6-Y,.3+rand()*.95,'#bde9ff90')
 for(let j=0;j<3;j++){
  const pts=[[-X-20,Y]]
  for(let i=-X-25;i<=X+85;i+=65)pts.push([i,135+j*36-85*rand()-Math.abs(i)*.08])
  poly([...pts,[X+90,Y]],['#193559','#122a46','#0a1c35'][j])
 }
 for(let i=0;i<58;i++){
  const x=(rand()*2-1)*X,y=195+rand()*39,z=22+rand()*65
  for(let j=0;j<3;j++)poly([[x-z*.18-j*3,y-z*(.46-j*.22)],[x,y-z*(1-j*.21)],[x+z*.18+j*3,y-z*(.46-j*.22)]],'#07162c')
 }
 c.save();c.scale(1,.199);glow(0,1050,420,'#a8e9ff',.63);glow(0,1010,230,'#39ad94',.77);c.restore()
 // Vertical camera axis points downward. Foreshorten distance from the optical centre.
 const project=(a,y,R)=>{const z=R*cos(a),k=1060/(1060-z);return [R*sin(a)*k,(y+z*.111)*k,z,k]}
 const sides=16+2*(seed%4)
 for(let layer=6;layer>=0;layer--){
  const h0=-209+layer*49,R=(47+layer*21)*(1+.05*energy),base=h0+88
  const p=(j,top=false)=>project(angle+tau*(j+layer*.37)/sides,top?h0:base+(j%2?10:-4),top?layer*12:R*(1+.035*sin(3*j+layer)))
  const panels=[]
  for(let j=0;j<sides;j++){
   const a=p(j),b=p(j+1),u=p(j,true),v=p(j+1,true)
   panels.push({a,b,u,v,j,z:a[2]+b[2]})
  }
  for(const {a,b,u,v,j,z} of panels.sort((a,b)=>a.z-b.z)){
   const lit=16+8*cos(angle+j*tau/sides+.8)+s.pulse*5
   poly([u,a,b],'hsl('+hue+',65%,'+lit+'%)','#63f7d952')
   poly([u,v,b],'hsl('+(hue+6)+',69%,'+(lit+5)+'%)','#a8f4e533')
   if(z>0)poly([a,b,[b[0],b[1]-2.7]],'#d2f9ef99')
  }
  let prev
  const count=21+layer*6
  for(let j=0;j<=count;j++){
   const a=angle+tau*j/count+layer*1.41
   const pt=project(a,base-19+6*sin(3*a-3*angle+layer),R*.925)
   const [x,y,z,k]=pt
   if(z<0){prev=null;continue}
   if(prev){c.strokeStyle='#ffdc8799';c.lineWidth=1;c.beginPath();c.moveTo(...prev.slice(0,2));c.lineTo(x,y);c.stroke()}
   prev=pt
   const key=(j+layer*3+seed)%12,A=s.lamps[key],col=palette[(j+layer+seed+(f.tonic||0))%5]
   const b=.68+.12*sin(t*1.3+j)+.45*A
   if(!slow||j%2===0)glow(x,y,(10+9*A)*k,col,b*.67)
   dot(x,y,k*(2.25+A*1.5),col);dot(x,y,1.15*k,'#fffada')
  }
  for(let j=0;j<8+layer;j++){
   const a=angle+tau*j/(8+layer)+layer*.91
   const [x,y,z,k]=project(a,base+1.5*sin(phase*tau*.5+j)*(still?0:1),R*1.016)
   if(z<0)continue
   const radius=(5+layer*.46)*k,col=palette[(seed+j+layer)%5]
   c.save();c.translate(x,y);c.scale(radius,radius)
   c.fillStyle='#ffdc91';c.fillRect(-.22,-1.34,.44,.49)
   if(j%5===1){
    poly([[-1,.5],[-.65,-.72],[0,-1],[.66,-.72],[1,.5]],'#efab40')
    c.fillStyle='#ffe99a';c.fillRect(-1.04,.42,2.08,.24);dot(0,.82,.22,'#fff0c0')
   }else if(j%5===3){
    poly([[0,-1.35],[.86,0],[0,1.38],[-.86,0]],col);poly([[0,-1.35],[.86,0],[0,1.38]],'#0005')
   }else{
    const g=c.createRadialGradient(-.36,-.4,.05,0,0,1)
    g.addColorStop(0,'white');g.addColorStop(.34,col);g.addColorStop(1,'#471c3c')
    dot(0,0,1,g);dot(-.32,-.44,.14,'white')
   }
   c.restore()
  }
 }
 for(let i=0;i<9;i++){
  const x=(i-4)*43+sin(i)*10,y=213+12*sin(i*3)+23*(i%2),size=22+rand()*24
  c.save();c.translate(x,y);c.rotate(.06*cos(i));c.scale(size,size)
  c.fillStyle=palette[(i+seed)%4];c.fillRect(-.5,-1,1,1)
  poly([[.5,-1],[.77,-1.13],[.77,-.15],[.5,0]],'#9c5470')
  poly([[-.5,-1],[-.28,-1.13],[.77,-1.13],[.5,-1]],'#ffe0aa')
  c.fillStyle='#ffdd82';c.fillRect(-.08,-1,.16,1);c.fillRect(-.5,-.69,1,.12)
  for(const sign of [-1,1]){c.beginPath();c.ellipse(sign*.14,-1.1,.17,.08,sign*-.52,0,tau);c.lineWidth=.05;c.strokeStyle='#ffdda0';c.stroke()}
  c.restore()
  if(i===1||i===7){
   c.save();c.translate(x+21,y+7);c.rotate(i===1?-.3:.3)
   c.beginPath();c.moveTo(0,0);c.lineTo(0,-48);c.arc(8,-48,8,Math.PI,2*Math.PI)
   c.lineWidth=6;c.strokeStyle='#fffbec';c.stroke();c.setLineDash([5,6]);c.strokeStyle='#dd2545';c.stroke();c.restore()
  }
 }
 const y=-217
 glow(0,y,90+38*s.shine,'#ffb241',.62+.23*s.pulse)
 const pts=Array.from({length:10},(_,i)=>[sin(i*tau/10)*(i%2?14:32),y-cos(i*tau/10)*(i%2?14:32)])
 for(let j=0;j<10;j++)poly([[0,y],pts[j],pts[(j+1)%10]],j%2?'#ffbf43':'#fff4bf')
 glow(0,y,18,'#fffbe5',.86)
 for(let j=0;j<(slow?78:184);j++){
  const x=rand()*2*X-X+sin(t*.36+j)*12,v=rand()
  dot(x,((rand()*2*Y+t*(7+v*18))%(2*Y))-Y,.45+v*1.32,'#ecfaffad')
 }
 s.cost=.88*(s.cost||0)+.12*(performance.now()-now)
 el.dataset.notes=pitch.join(',');el.dataset.tempo=beat.toFixed(1);el.dataset.seed=seed
}
