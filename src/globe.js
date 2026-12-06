// SPDX-License-Identifier: AGPL-3.0-only
const vs=`
  attribute vec2 point;
  varying vec2 uv;
  void main(){ uv=point; gl_Position=vec4(point,0.,1.); }
`;
const fs=`
  precision highp float;
  varying vec2 uv;
  uniform vec2 dimensions;
  uniform vec3 camera, right, upwards;
  uniform float radius, cloudsOn;
  uniform sampler2D day, night, cloud;
  vec2 map(vec3 q){return vec2(atan(q.z,q.x)/6.2831853+.5,.5-asin(clamp(q.y,-1.,1.))/3.14159265);}
  void main(){
    vec2 p=uv*dimensions/radius;
    float rr=dot(p,p);
    if(rr>1.){
      float glow=exp(-19.*(sqrt(rr)-1.))*.39;
      gl_FragColor=vec4(.098,.45,.68,glow*(1.-smoothstep(1.05,1.38,sqrt(rr))));
      return;
    }
    float z=sqrt(1.-rr);
    vec3 n=normalize(right*p.x+upwards*p.y+camera*z);
    vec2 coord=map(n);
    vec3 d=texture2D(day,coord).rgb;
    float nite=texture2D(night,coord).r;
    float cl=pow(texture2D(cloud,vec2(fract(coord.x+.018),coord.y)).r,1.8);
    vec3 sun=normalize(camera*.53-right*.68+upwards*.33);
    float facing=dot(n,sun);
    float dusk=smoothstep(-.30,.16,facing), light=max(0.,facing);
    vec3 land=d*(.13+.92*pow(light,.73));
    vec3 cloudColor=(.30+.7*light)*vec3(.69,.80,1.);
    land=mix(land,cloudColor,cl*dusk*.72*cloudsOn);
    vec3 cities=vec3(1.,.62,.21)*pow(nite,.9)*(1.-dusk)*1.12;
    vec3 haze=vec3(.10,.42,.71)*pow(1.-z,3.8)*(.44+.43*dusk);
    vec3 ocean=vec3(.040,.126,.22)*(.36+.51*light)*z;
    gl_FragColor=vec4(land+cities+haze+ocean,1.);
  }`;
const RAD=Math.PI/180;
const vector=(lat,lon)=>[Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const path=name=>new URL(`../assets/${name}`,import.meta.url).href;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));

function drawEngine(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power',premultipliedAlpha:false,preserveDrawingBuffer:false});
  if(!gl) return null;
  function shader(type,source) {
    const s=gl.createShader(type);
    gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const location=gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
  const uniforms=Object.fromEntries(['dimensions','camera','right','upwards','radius','cloudsOn','day','night','cloud']
    .map(name=>[name,gl.getUniformLocation(program,name)]));
  const textures=['day','night','clouds'].map((name,i)=>{
    const texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.uniform1i(uniforms[i===2?'cloud':name],i);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return {name,texture};
  });
  let revision=0;
  return {
    load(low) {
      const current=++revision;
      return Promise.all(textures.map(({name,texture},i)=>new Promise((resolve,reject)=>{
        const image=new Image();
        image.onload=()=>{
          if(current===revision){
            gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texture);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
          }
          resolve();
        };
        image.onerror=reject;image.src=path(`earth-${name}${low?'-low':''}.webp`);
      })));
    },
    render(w,h,basis,radius,clouds) {
      gl.viewport(0,0,w,h);
      gl.uniform2f(uniforms.dimensions,w/2,h/2);gl.uniform1f(uniforms.radius,radius);
      gl.uniform3fv(uniforms.camera,basis.camera);gl.uniform3fv(uniforms.right,basis.right);gl.uniform3fv(uniforms.upwards,basis.up);
      gl.uniform1f(uniforms.cloudsOn,clouds?1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    },
  };
}

// A small CPU-rendered orthographic planet preserves station focus and drag without WebGL.
function softwareEngine(canvas) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const side=224, surface=document.createElement('canvas');
  surface.width=surface.height=side;
  const projection=surface.getContext('2d'), frame=projection.createImageData(side,side), disk=[];
  let map, last=0;
  let ready=false;
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const u=x*2/(side-1)-1, v=1-y*2/(side-1), rr=u*u+v*v;
    if(rr<1)disk.push([4*(y*side+x),u,v,Math.sqrt(1-rr)]);
  }
  return {
    low:true,
    load() {
      if(ready)return Promise.resolve();
      const names=['earth-day-low.webp','earth-night-low.webp'];
      return Promise.all(names.map(name=>new Promise((resolve,reject)=>{
        const image=new Image();
        image.onload=()=>{
          const temp=document.createElement('canvas');temp.width=image.width;temp.height=image.height;
          const source=temp.getContext('2d',{willReadFrequently:true});
          source.drawImage(image,0,0);
          resolve(source.getImageData(0,0,temp.width,temp.height));
        };
        image.onerror=reject;image.src=path(name);
      }))).then(images=>{map=images;ready=true;});
    },
    render(w,h,basis,radius) {
      if(!ready||performance.now()-last<112)return;
      last=performance.now();
      const {camera,right,up}=basis, [days,nights]=map, width=days.width,height=days.height;
      const out=frame.data;
      for(const [index,u,v,z] of disk) {
        const a=right[0]*u+up[0]*v+camera[0]*z;
        const b=right[1]*u+up[1]*v+camera[1]*z;
        const c=right[2]*u+up[2]*v+camera[2]*z;
        const lon=Math.atan2(c,a), lat=Math.asin(clamp(b,-1,1));
        const col=Math.floor((lon/(Math.PI*2)+.5)*(width-1));
        const row=Math.floor((.5-lat/Math.PI)*(height-1));
        const origin=4*(row*width+col);
        const light=clamp(.17+.85*(.60*z-.75*u+.37*v),.16,1.1);
        const city=nights.data[origin]/255*Math.max(0,.39-light);
        const rim=.16*(1-z)**3.6;
        out[index]=days.data[origin]*light+city*255+rim*35;
        out[index+1]=days.data[origin+1]*light+city*164+rim*105;
        out[index+2]=days.data[origin+2]*light+city*53+rim*210+z*13;
        out[index+3]=255;
      }
      projection.putImageData(frame,0,0);
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(surface,w/2-radius,h/2-radius,2*radius,2*radius);
    }
  };
}

export class Globe {
  constructor(stage,canvas,markers,onSelect) {
    this.stage=stage;this.canvas=canvas;this.surface=canvas;this.markers=markers;this.onSelect=onSelect;
    this.software=document.createElement('canvas');this.software.id='earth-software';this.software.hidden=true;
    this.software.setAttribute('aria-hidden','true');canvas.after(this.software);
    this.lat=38*RAD;this.lon=24*RAD;this.zoom=1;
    this.rotate=true;this.low=false;this.visible=true;this.effects=true;
    this.elements=new Map();this.rows=[];
    this.pointer=null;this.lastFrame=0;
    this.resize=new ResizeObserver(()=>{this.dirty=true;if(!this.frame&&this.visible&&!this.paused)this.draw(0);}); this.resize.observe(stage);
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();this.makeFallback();});
    canvas.addEventListener('webglcontextrestored',()=>{this.engine=null;this.setup();});
    stage.addEventListener('pointerdown',event=>{
      if(!this.engine||event.target!==this.surface||!event.isPrimary||event.button!==0) return;
      this.pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
      this.target=null;this.surface.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointermove',event=>{
      if(this.pointer?.id!==event.pointerId) return;
      this.lon+=.0055*(this.pointer.x-event.clientX)/this.zoom;
      this.lat=clamp(this.lat+.0055*(event.clientY-this.pointer.y)/this.zoom,-1.47,1.47);
      this.pointer={id:event.pointerId,x:event.clientX,y:event.clientY};this.hold=performance.now()+9000;this.dirty=true;
    });
    for(const ev of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(ev,event=>{if(this.pointer?.id===event.pointerId)this.pointer=null;});
    stage.addEventListener('wheel',event=>{
      if(!this.engine||!event.ctrlKey&&document.activeElement!==canvas) return;
      event.preventDefault();this.changeZoom(event.deltaY>0?.92:1.085);
    },{passive:false});
    canvas.addEventListener('keydown',event=>{
      const delta={ArrowLeft:[0,-.10],ArrowRight:[0,.10],ArrowUp:[.10,0],ArrowDown:[-.10,0]}[event.key];
      if(!delta) return;
      event.preventDefault();
      this.focus((this.lat+delta[0])/RAD,(this.lon+delta[1])/RAD);
    });
  }
  makeFallback(){
    this.canvas.hidden=true;
    this.surface=this.software;
    this.engine=softwareEngine(this.software);
    this.stage.classList.add('fallback');
    this.stage.dataset.render='fallback';
    if(!this.engine){this.draw(0);return;}
    this.engine.load().then(()=>{
      this.software.hidden=false;this.stage.classList.remove('fallback');
      this.stage.dataset.render='canvas';this.draw(0);
    }).catch(()=>{this.engine=null;this.draw(0);});
  }
  setup(){
    try {
      this.engine=drawEngine(this.canvas);
      if(!this.engine){this.makeFallback();return;}
      this.surface=this.canvas;
      this.engine.load(this.low).then(()=>{
        this.canvas.hidden=false;this.software.hidden=true;this.stage.classList.remove('fallback');
        this.stage.dataset.render='webgl';this.draw(0);
      }).catch(()=>this.makeFallback());
    } catch {this.makeFallback();}
  }
  focus(lat,lon){
    if(!this.engine)return;
    this.target={lat:lat*RAD,lon:lon*RAD};this.hold=performance.now()+14000;this.dirty=true;
  }
  changeZoom(factor){this.zoom=clamp(this.zoom*factor,.72,1.56);this.dirty=true;}
  setSettings({rotate,graphics,effects,low}){
    this.visible=graphics;this.rotate=rotate;this.effects=effects;
    this.stage.classList.toggle('graphics-off',!graphics);
    const qualityChanged=low!==this.low;
    this.low=low;
    if(graphics&&!this.engine&&!this.stage.classList.contains('fallback')) this.setup();
    else if(qualityChanged&&this.engine) this.engine.load(low).then(()=>this.dirty=true).catch(()=>this.makeFallback());
    if(!graphics) {cancelAnimationFrame(this.frame);this.frame=0;}
    else if(!this.frame&&!this.paused) this.draw(0);
  }
  setStations(rows,active) {
    this.rows=rows;
    const ids=new Set(rows.map(item=>item.id));
    for(const [id,button] of this.elements) if(!ids.has(id)){button.remove();this.elements.delete(id);}
    for(const item of rows) {
      if(!this.elements.has(item.id)){
        const button=document.createElement('button');
        button.type='button';button.className='pin';button.setAttribute('aria-label',item.id);
        button.title=item.id;button.dataset.id=item.id;
        button.addEventListener('click',()=>this.onSelect(item.id));
        this.markers.append(button);this.elements.set(item.id,button);
      }
      this.elements.get(item.id).classList.toggle('selected',item.id===active);
    }
    this.dirty=true;
  }
  draw(stamp) {
    cancelAnimationFrame(this.frame);this.frame=0;
    if(!this.visible||this.paused) return;
    if(this.lastFrame&&stamp&&stamp-this.lastFrame<(this.low||this.engine?.low?78:29)){
      this.frame=requestAnimationFrame(time=>this.draw(time));return;
    }
    const dt=stamp&&this.lastFrame?Math.min(90,stamp-this.lastFrame):33;this.lastFrame=stamp;
    if(this.engine){
      if(this.target){
        const d=wrap(this.target.lon-this.lon), a=this.target.lat-this.lat;
        this.lon+=d*.084;this.lat+=a*.084;
        if(Math.abs(d)+Math.abs(a)<.003) this.target=null;
      } else if(this.rotate&&!this.pointer&&performance.now()>(this.hold||0)) this.lon+=dt*.000045;
    }
    const lat=this.engine?this.lat:38*RAD,lon=this.engine?this.lon:24*RAD;
    const basis={camera:vector(lat,lon),right:[-Math.sin(lon),0,Math.cos(lon)],
      up:[-Math.sin(lat)*Math.cos(lon),Math.cos(lat),-Math.sin(lat)*Math.sin(lon)]};
    const w=this.stage.clientWidth,h=this.stage.clientHeight, zoom=this.engine?this.zoom:1;
    const radius=Math.min(.432*w,.446*h)*zoom;
    if(this.engine){
      const size=Math.min(devicePixelRatio,this.low||this.engine?.low?1:1.45);
      const width=Math.round(w*size),height=Math.round(h*size);
      if(this.surface.width!==width||this.surface.height!==height){this.surface.width=width;this.surface.height=height;}
      if(width&&height)this.engine.render(width,height,basis,radius*size,this.effects);
    }
    for(const row of this.rows){
      const mark=this.elements.get(row.id),n=vector(row.row.lat*RAD,row.row.lon*RAD);
      const x=w*.5+radius*dot(n,basis.right),y=h*.5-radius*dot(n,basis.up);
      mark.hidden=dot(n,basis.camera)<.036||x<0||x>w||y<0||y>h;
      mark.style.left=`${x}px`;mark.style.top=`${y}px`;
      mark.style.setProperty('--pulse',this.effects?(this.activity?.get(row.id)||0):0);
    }
    this.frame=requestAnimationFrame(time=>this.draw(time));
  }
  setPaused(value){
    if(this.paused===value)return;
    this.paused=value;this.lastFrame=0;
    if(value){cancelAnimationFrame(this.frame);this.frame=0;}
    else if(!this.frame&&this.visible)this.draw(0);
  }
}
