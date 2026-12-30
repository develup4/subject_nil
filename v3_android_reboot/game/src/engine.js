import * as THREE from 'three';
export const G={time:0,speed:1,actors:new Set(),tasks:[],updaters:new Set(),quality:1,shake:0,hitstop:0};
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
let renderer,scene,camera,W=1,H=1,rt={},quad,quadScene,quadCam,mats={};
export const post={bloom:.85,dof:1,sat:1.08,contrast:1.06,tint:new THREE.Color(1,1,1),vig:.42,flash:0,flashColor:new THREE.Color(1,1,1),fade:0,sepia:0,ca:0,radial:0,rx:.5,ry:.5,red:0,exposure:1.05};
export const cam={x:0,y:.7,z:0,dist:15,pitch:.62,yaw:0,t:null};
const ease={};
export function initEngine(canvas){
  renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false,stencil:false});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.NoToneMapping;
  renderer.info.autoReset=false;
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(30,16/9,.5,120);
  quadScene=new THREE.Scene();quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  quad=new THREE.Mesh(g);quad.frustumCulled=false;quadScene.add(quad);
  const vs='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  const mk=(fs,u)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false});
  mats.down=mk(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=texture2D(t,v+px*vec2(-1,-1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px*vec2(1,1)).rgb;c=min(c*.25,vec3(12.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.7,l);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}});
  mats.up=mk(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb;gl_FragColor=vec4(c/16.+texture2D(b,v).rgb,1.);}`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}});
  mats.comp=mk(`uniform sampler2D t,blr,blm;uniform float bloom,dof,sat,con,vig,flash,fade,sepia,ca,radial,red,time,expo;uniform vec3 tint,fc;uniform vec2 rc;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 uv=v;vec3 c;
   if(ca>.001){vec2 d=(uv-.5)*ca*.02;c=vec3(texture2D(t,uv+d).r,texture2D(t,uv).g,texture2D(t,uv-d).b);}else c=texture2D(t,uv).rgb;
   if(radial>.001){vec3 r=c;for(int i=1;i<8;i++){r+=texture2D(t,mix(uv,rc,float(i)*.02*radial)).rgb;}c=r/8.;}
   float a=smoothstep(.2,.5,abs(uv.y-.46))*dof;c=mix(c,texture2D(blr,uv).rgb,clamp(a,0.,.95));
   c+=texture2D(blm,uv).rgb*bloom;
   c=aces(c*expo*tint);
   float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=(c-.42)*con+.42;c=c*.985+.012*tint;
   c=mix(c,vec3(l*1.12+.06,l*.93+.03,l*.68),sepia);
   vec2 q=uv-.5;float vg=dot(q,q);c*=1.-vig*smoothstep(.12,.62,vg*1.6);
   c=mix(c,vec3(.75,.02,.05),red*.62*smoothstep(.12,.6,vg*1.3));
   c=pow(max(c,0.),vec3(1./2.2));c+=(h(uv+fract(time))-.5)*.022;
   c=mix(c,fc,flash);c=mix(c,vec3(0.),fade);gl_FragColor=vec4(c,1.);}`,
   {t:{value:null},blr:{value:null},blm:{value:null},bloom:{value:1},dof:{value:1},sat:{value:1},con:{value:1},vig:{value:.4},flash:{value:0},fade:{value:0},sepia:{value:0},ca:{value:0},radial:{value:0},red:{value:0},time:{value:0},expo:{value:1},tint:{value:new THREE.Vector3(1,1,1)},fc:{value:new THREE.Vector3(1,1,1)},rc:{value:new THREE.Vector2(.5,.5)}});
  resize();addEventListener('resize',resize);initFx();
  return {renderer,scene,camera};
}
export function setQuality(q){G.quality=q;resize();}
export function resize(){
  W=innerWidth;H=innerHeight;if(!W||!H)return;
  const cap=[1,1.5,2.2][G.quality];let pr=Math.min(devicePixelRatio||1,cap);const maxPx=[7e5,1.5e6,2.6e6][G.quality];
  if(W*H*pr*pr>maxPx)pr=Math.sqrt(maxPx/(W*H));
  renderer.setPixelRatio(1);renderer.setSize(Math.round(W*pr),Math.round(H*pr),false);
  const w=Math.round(W*pr),h=Math.round(H*pr);
  Object.values(rt).forEach(r=>r.dispose());rt={};
  const hf=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  const o={type:hf?THREE.HalfFloatType:THREE.UnsignedByteType,depthBuffer:false};
  rt.main=new THREE.WebGLRenderTarget(w,h,{...o,depthBuffer:true,samples:G.quality>0?4:0});
  rt.d1=new THREE.WebGLRenderTarget(w>>1,h>>1,o);rt.d2=new THREE.WebGLRenderTarget(w>>2,h>>2,o);rt.d3=new THREE.WebGLRenderTarget(w>>3,h>>3,o);rt.u2=new THREE.WebGLRenderTarget(w>>2,h>>2,o);
  for(let i=2;i<7;i++){rt['b'+i]=new THREE.WebGLRenderTarget(Math.max(2,w>>i),Math.max(2,h>>i),o);rt['c'+i]=new THREE.WebGLRenderTarget(Math.max(2,w>>i),Math.max(2,h>>i),o);}
  camera.aspect=W/H;camera.updateProjectionMatrix();
}
function pass(m,target){quad.material=m;renderer.setRenderTarget(target);renderer.render(quadScene,quadCam);}
function down(src,dst,th=0){mats.down.uniforms.t.value=src.texture;mats.down.uniforms.px.value.set(.5/dst.width,.5/dst.height);mats.down.uniforms.th.value=th;pass(mats.down,dst);}
function up(src,add,dst){const u=mats.up.uniforms;u.t.value=src.texture;u.b.value=add?add.texture:black;u.px.value.set(1/src.width,1/src.height);pass(mats.up,dst);}
const black=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;
export function render(){
  const s=G.shake,c=cam;const sh=()=>(Math.random()-.5)*s*.35;
  const cp=Math.cos(c.pitch),sp=Math.sin(c.pitch);
  camera.position.set(c.x+Math.sin(c.yaw)*cp*c.dist+sh(),c.y+sp*c.dist+sh(),c.z+Math.cos(c.yaw)*cp*c.dist);
  camera.lookAt(c.x+sh()*.5,c.y,c.z);
  renderer.info.reset();
  renderer.setRenderTarget(rt.main);renderer.render(scene,camera);
  down(rt.main,rt.d1);down(rt.d1,rt.d2);down(rt.d2,rt.d3);up(rt.d3,null,rt.u2);
  down(rt.d1,rt.b2,.95);for(let i=3;i<7;i++)down(rt['b'+(i-1)],rt['b'+i]);
  let prev=rt.b6;for(let i=5;i>=2;i--){up(prev,rt['b'+i],rt['c'+i]);prev=rt['c'+i];}
  const u=mats.comp.uniforms,p=post;u.t.value=rt.main.texture;u.blr.value=rt.u2.texture;u.blm.value=prev.texture;
  u.bloom.value=p.bloom*.28;u.dof.value=p.dof;u.sat.value=p.sat;u.con.value=p.contrast;u.vig.value=p.vig;u.flash.value=p.flash;u.fade.value=p.fade;u.sepia.value=p.sepia;u.ca.value=p.ca;u.radial.value=p.radial;u.red.value=p.red;u.time.value=G.time%10;u.expo.value=p.exposure;u.tint.value.set(p.tint.r,p.tint.g,p.tint.b);u.fc.value.set(p.flashColor.r,p.flashColor.g,p.flashColor.b);u.rc.value.set(p.rx,p.ry);
  pass(mats.comp,null);
}
export function project(x,y,z,o={}){const v=new THREE.Vector3(x,y,z).project(camera);o.x=(v.x*.5+.5)*W;o.y=(-v.y*.5+.5)*H;return o;}
const ray=new THREE.Raycaster(),gp=new THREE.Plane(new THREE.Vector3(0,1,0),0);
export function pickGround(px,py){ray.setFromCamera(new THREE.Vector2(px/W*2-1,-(py/H)*2+1),camera);const o=new THREE.Vector3();return ray.ray.intersectPlane(gp,o)?o:null;}
// ---- time / tweens
export function wait(s){return new Promise(r=>G.tasks.push({t:s,r}));}
export function tween(d,f,e=smooth){return new Promise(r=>{if(d<=0){f(1);r();return;}G.tasks.push({t:d,d,f,e,r});});}
export function to(obj,props,d,e){const s={};for(const k in props)s[k]=obj[k];return tween(d,t=>{for(const k in props)obj[k]=lerp(s[k],props[k],t);},e);}
export function update(dt){
  dt*=G.speed;G.time+=dt;
  if(G.hitstop>0){G.hitstop-=dt;updTasks(dt);return;}
  updTasks(G.skip?1e3:dt);G.shake=Math.max(0,G.shake-dt*2.6*Math.max(.4,G.shake));
  for(const u of [...G.updaters])u(dt);
  for(const a of [...G.actors])a.update(dt);
  updFx(dt);
}
function updTasks(dt){const T=G.tasks;G.tasks=[];const keep=[];for(const k of T){k.t-=dt;if(k.f)k.f(k.e(clamp(1-k.t/k.d,0,1)));if(k.t<=0)k.r();else keep.push(k);}G.tasks=keep.concat(G.tasks);}
export function clearTasks(){G.tasks=[];}
// ---- textures
const loader=new Map();
export function loadTex(name,url){return new Promise((r,j)=>{const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;loader.set(name,{t,w:i.width,h:i.height,img:i});r();};i.onerror=j;i.src=url;});}
export const tex=n=>loader.get(n);
// ---- actors
const PH=1.95,PW=PH*55/90;
const planeG=new THREE.PlaneGeometry(PW,PH);planeG.translate(0,PH/2,0);{const n=planeG.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,.62,.78);}
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.6,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const blobG=new THREE.PlaneGeometry(1.25,.7);blobG.rotateX(-Math.PI/2);
export const rimColor=new THREE.Color(.8,.9,1.3);export const rimDir=new THREE.Vector2(1.2,1.4);
export class Actor{
  constructor(sheet,x,z,o={}){
    const s=tex(sheet);this.sheet=sheet;this.n=Math.round(s.w/55);this.x=x;this.z=z;this.y=0;this.dir=o.dir??0;this.scale=o.scale??1;this.kind=this.n===27?'ghost':this.n===16?'man':this.n===4?'mon':'one';
    this.t=rnd(3);this.walking=false;this.frame=null;this.bob=o.bob;this.speed=o.speed??2.6;
    this.map=s.t.clone();this.map.repeat.set(1/this.n,1);this.map.needsUpdate=true;
    const trans=this.kind==='ghost'&&sheet!=='boss';
    this.mat=new THREE.MeshLambertMaterial({map:this.map,alphaTest:.5,emissive:0xffffff,emissiveMap:this.map,emissiveIntensity:trans?.34:.16,side:THREE.DoubleSide});
    this.u={uFlash:{value:new THREE.Vector4(1,1,1,0)},uDis:{value:0},uTime:{value:0},uRimC:{value:rimColor},uRimD:{value:new THREE.Vector2()},uGlow:{value:new THREE.Vector3(0,0,0)}};
    this.mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,this.u);
      sh.fragmentShader='uniform vec4 uFlash;uniform float uDis,uTime;uniform vec3 uRimC,uGlow;uniform vec2 uRimD;float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q=vMapUv;float ra=1.-texture2D(map,q+uRimD).a;float rb=1.-texture2D(map,q+vec2(uRimD.x,0.)).a;
      outgoingLight+=uRimC*max(ra,rb)*.55*(diffuseColor.rgb+.12);
      float e=min(texture2D(map,q+vec2(abs(uRimD.x),0.)).a,min(texture2D(map,q-vec2(abs(uRimD.x),0.)).a,min(texture2D(map,q+vec2(0.,uRimD.y)).a,texture2D(map,q-vec2(0.,uRimD.y)).a)));
      outgoingLight+=uGlow*(1.-e);
      if(uDis>0.){float n=hh(floor(q*vec2(${55*this.n}.,90.)/2.))*.8+q.y*.2;if(n<uDis)discard;outgoingLight+=vec3(1.6,.9,2.6)*smoothstep(uDis+.12,uDis,n);}
      outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);
      #include <opaque_fragment>`);};
    this.mat.customProgramCacheKey=()=>'act'+this.n;
    this.mesh=new THREE.Mesh(planeG,this.mat);this.mesh.castShadow=true;this.mesh.rotation.order='YXZ';
    this.blob=new THREE.Mesh(blobG,new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}));this.blob.renderOrder=1;
    this.g=new THREE.Group();this.g.add(this.mesh,this.blob);scene.add(this.g);G.actors.add(this);this.path=null;this.lx=0;this.lz=0;this.sq=1;this.lean=0;this.hop=0;this.float=this.kind==='ghost'?.25:0;this.update(0);
  }
  update(dt){
    this.t+=dt;
    if(this.path){let step=this.speed*dt*(G.skip?400:1);let gd=0;while(this.path&&step>0&&gd++<50){const p=this.path[0],dx=p[0]-this.x,dz=p[1]-this.z,d=Math.hypot(dx,dz);
        if(d>.01)this.dir=Math.abs(dx)>Math.abs(dz)?(dx<0?2:3):(dz<0?1:0);
        if(d<=step){this.x=p[0];this.z=p[1];step-=d;this.path.shift();if(!this.path.length){this.path=null;this.walking=false;const r=this.pr;this.pr=null;r&&r();}}
        else{this.x+=dx/d*step;this.z+=dz/d*step;step=0;}}}
    let f=0;const w=this.path||this.walking;const wt=Math.floor(this.t*this.speed*2.4)%4;
    if(this.kind==='man')f=this.dir*4+(this.frame??(w?wt:0));
    else if(this.kind==='mon')f=Math.floor(this.t*(w?9:4.5))%4;
    else if(this.kind==='ghost')f=this.frame??([0,3,6,9][this.dir]+[0,1,2,1][Math.floor(this.t*4)%4]);
    this.map.offset.x=f/this.n;
    const br=this.dead?1:1+Math.sin(this.t*2.6)*.012;
    let y=this.y+this.hop;if(this.kind==='ghost'&&!this.dead)y+=this.float+Math.sin(this.t*2.2)*.09;if(this.kind==='one'&&w)y+=Math.abs(Math.sin(this.t*11))*.1;
    this.g.position.set(this.x+this.lx,0,this.z+this.lz);this.mesh.position.y=y;
    const s=this.scale;this.mesh.scale.set(s*(2-this.sq)*(this.flip?-1:1),s*this.sq*br,s);
    this.mesh.rotation.y=cam.yaw;this.mesh.rotation.x=-cam.pitch*.38;this.mesh.rotation.z=this.lean+(this.kind==='one'&&w?Math.sin(this.t*11)*.06:0);
    this.blob.position.y=.03+this.y*.0;this.blob.scale.setScalar(s*clamp(1-y*.25,.3,1));this.blob.material.opacity=(1-this.u.uDis.value)*clamp(1-y*.2,.2,1);
    this.u.uRimD.value.set(rimDir.x/(55*this.n),rimDir.y/90);
    if(this.u.uFlash.value.w>0&&!this.hold)this.u.uFlash.value.w=Math.max(0,this.u.uFlash.value.w-dt*5);
  }
  flash(r=1,g=1,b=1,a=1){this.u.uFlash.value.set(r,g,b,a);}
  glow(r,g,b){this.u.uGlow.value.set(r,g,b);}
  go(pts,speed){if(this.pr){const r=this.pr;this.pr=null;r();}if(speed)this.speed=speed;this.path=pts.map(p=>[...p]);return new Promise(r=>this.pr=r);}
  face(o){const dx=o.x-this.x,dz=o.z-this.z;this.dir=Math.abs(dx)>Math.abs(dz)*1.05?(dx<0?2:3):(dz<0?1:0);}
  jump(h=.6,d=.35){return tween(d,t=>{this.hop=Math.sin(t*Math.PI)*h;},t=>t);}
  dissolve(d=.9){return tween(d,t=>{this.u.uDis.value=t*1.15;},t=>t);}
  appear(d=.8){this.u.uDis.value=1.1;return tween(d,t=>{this.u.uDis.value=(1-t)*1.1;},t=>t);}
  remove(){if(this.pr){const r=this.pr;this.pr=null;r();}G.actors.delete(this);scene.remove(this.g);this.mat.dispose();this.map.dispose();this.blob.material.dispose();}
}
// ---- fx: particles
const MAX=1400;let P=[],pGeo,pMat,fxL=[],pool=[],fxGroup;
function initFx(){
  pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(MAX*3),3).setUsage(35048));pGeo.setAttribute('col',new THREE.BufferAttribute(new Float32Array(MAX*4),4).setUsage(35048));pGeo.setAttribute('sz',new THREE.BufferAttribute(new Float32Array(MAX*2),2).setUsage(35048));
  pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{hh:{value:400}},
   vertexShader:'attribute vec4 col;attribute vec2 sz;varying vec4 c;varying float k;uniform float hh;void main(){c=col;k=sz.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;if(sz.y>1.5&&sz.y<2.5){vec4 z=projectionMatrix*(p+vec4(0.,0.,min(5.,-p.z*.4),0.));gl_Position.z=z.z/z.w*gl_Position.w;}gl_PointSize=sz.x*hh/-p.z;}',
   fragmentShader:'varying vec4 c;varying float k;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.,a;int m=int(k+.1);float ad=1.;if(m==0){a=pow(max(0.,1.-d),2.);ad=0.;}else if(m==1){a=step(max(abs(q.x),abs(q.y)),.42);ad=0.;}else if(m==2){a=smoothstep(1.,.2,d)*.6;}else if(m==3){float s=max(0.,1.-abs(q.x)*14.)*max(0.,1.-abs(q.y)*2.)+max(0.,1.-abs(q.y)*14.)*max(0.,1.-abs(q.x)*2.);a=min(1.,s+pow(max(0.,1.-d),5.));ad=0.;}else{a=step(abs(q.x)+abs(q.y)*1.7,.46);}a*=c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*a,a*ad);}'});
  const m=new THREE.Points(pGeo,pMat);m.frustumCulled=false;m.renderOrder=20;scene.add(m);fxGroup=new THREE.Group();scene.add(fxGroup);
  for(let i=0;i<2;i++){const l=new THREE.PointLight(0xffffff,0,9,1.6);scene.add(l);fxL.push({l,t:0,d:1,i:0});}
}
// type 0 glow 1 pixel 2 smoke 3 star 4 leaf
export function part(o){if(P.length>=MAX)P.shift();P.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,dr:0,s:.2,s1:0,l:1,a:1,r:1,gg:1,b:1,k:0,t:0},o));}
export function burst(x,y,z,n,o={}){for(let i=0;i<n;i++){const a=rnd(6.28),v=rnd(.3,1)*(o.v??4),e=rnd(-.2,1);part({x,y,z,vx:Math.cos(a)*v,vy:e*v*(o.up??.9),vz:Math.sin(a)*v*.7,g:o.g??7,dr:o.dr??1.5,s:rnd(.5,1)*(o.s??.22),l:rnd(.4,1)*(o.l??.7),r:o.r??1,gg:o.gg??1,b:o.b??1,k:o.k??0,a:o.a??1,...(o.o||{})});}}
export function light(x,y,z,color,i,d=.4){let f=fxL[0].t<=0?fxL[0]:fxL[1];f.l.position.set(x,y,z);f.l.color.set(color);f.i=i;f.t=f.d=d;return f;}
function updFx(dt){
  let n=0;const p=pGeo.attributes.position.array,c=pGeo.attributes.col.array,s=pGeo.attributes.sz.array;const Q=[];
  for(const q of P){q.t+=dt;if(q.t>=q.l)continue;const k=q.t/q.l;const f=Math.max(0,1-q.dr*dt);q.vx*=f;q.vy=q.vy*f-q.g*dt;q.vz*=f;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.w)q.x+=Math.sin(q.t*3+q.w)*dt*.6;if(q.y<.03&&q.g>0){q.y=.03;q.vy*=-.35;q.vx*=.6;q.vz*=.6;}
    const i=n++;p[i*3]=q.x;p[i*3+1]=q.y;p[i*3+2]=q.z;const a=q.a*(q.fi?Math.min(1,k*5):1)*(1-k*k);c[i*4]=q.r;c[i*4+1]=q.gg;c[i*4+2]=q.b;c[i*4+3]=a;s[i*2]=lerp(q.s,q.s1||q.s*.35,k)*(q.tw?.6+.4*Math.sin(q.t*9+q.w):1);s[i*2+1]=q.k;Q.push(q);}
  P=Q;pGeo.setDrawRange(0,n);for(const a of Object.values(pGeo.attributes))a.needsUpdate=true;
  pMat.uniforms.hh.value=(rt.main?rt.main.height:400)/(2*Math.tan(camera.fov*Math.PI/360));
  for(const f of fxL){f.t-=dt;f.l.intensity=f.t>0?f.i*(f.t/f.d):0;}
  for(let i=pool.length-1;i>=0;i--){const e=pool[i];e.t+=dt;const k=e.t/e.d;if(k>=1){fxGroup.remove(e.m);e.m.material.dispose();if(e.own)e.m.geometry.dispose();pool.splice(i,1);e.r&&e.r();}else e.f(k,e.m);}
}
export function clearFx(){P=[];for(const e of pool){fxGroup.remove(e.m);e.r&&e.r();}pool=[];}
function add(m,d,f,own){return new Promise(r=>{fxGroup.add(m);m.renderOrder=15;f(0.001,m);pool.push({m,d,f,t:0,own,r});});}
const addMat=(c,frag,o={})=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},c:{value:new THREE.Color(c[0]*.62,c[1]*.62,c[2]*.62)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;uniform vec3 c;'+frag,...o});
const uq=new THREE.PlaneGeometry(1,1),uf=uq.clone();uf.rotateX(-Math.PI/2);const cylG=new THREE.CylinderGeometry(1,1,1,24,1,true);cylG.translate(0,.5,0);
export function slash(x,y,z,o={}){const m=new THREE.Mesh(uq,addMat(o.c||[1.6,2.2,4],`void main(){vec2 q=(v-.5)*2.;float r=length(q),a=atan(q.y,q.x);float s=(a+3.1416)/6.2832;float hd=k*1.5;float tr=smoothstep(hd-.62,hd,s)*step(s,hd)*step(s,.86);float w=mix(.02,.32,tr*sin(clamp(s/.86,0.,1.)*3.1416));float ring=smoothstep(w,0.,abs(r-.78+w*.5));float a2=ring*tr*(1.-smoothstep(.55,1.,k));gl_FragColor=vec4((c+vec3(1.4)*pow(ring,4.))*a2,a2);}`));
  m.position.set(x,y,z);const s=o.s??2.4;m.rotation.set(-cam.pitch+(o.tilt??.5),0,o.rot??rnd(6.28));m.scale.set((o.flip?-1:1)*s,s,s);return add(m,o.d??.28,(k,m)=>{m.material.uniforms.k.value=k;});}
export function ring(x,z,o={}){const m=new THREE.Mesh(uf,addMat(o.c||[2,2.4,4],`void main(){vec2 q=(v-.5)*2.;float r=length(q);float e=1.-pow(1.-k,3.);float w=.22*(1.-k)+.02;float a=smoothstep(w,0.,abs(r-e*.95))*(1.-k);a+=smoothstep(.0,1.,r)*step(r,e)*.25*(1.-k);gl_FragColor=vec4(c*a,a);}`));m.position.set(x,.08+(o.y||0),z);m.scale.setScalar(o.s??4);return add(m,o.d??.5,(k,m)=>{m.material.uniforms.k.value=k;});}
export function pillar(x,z,o={}){const m=new THREE.Mesh(cylG,addMat(o.c||[1.5,2,4],`float h(float n){return fract(sin(n*91.7)*4375.5);}void main(){float s=h(floor(v.x*40.));float a=pow(1.-v.y,1.6)*(.35+.65*s)*sin(min(k*1.4,1.)*3.1416);a*=step(fract(v.y*1.5+s-k*2.),.8);gl_FragColor=vec4(c*a,a);}`));m.position.set(x,0,z);return add(m,o.d??.8,(k,m)=>{m.material.uniforms.k.value=k;const w=(o.s??.8)*(1.1-k*.6);m.scale.set(w,(o.h??5)*Math.min(1,k*4),w);});}
export function bolt(x,z,c=[2.4,2.2,5]){const pts=[];let px=rnd(-1,1),pz=rnd(-.3,.3);for(let y=7;y>=0;y-=.5){const f=y/7;pts.push([px*f+rnd(-.28,.28)*(y>0),y,pz*f]);}
  const pos=[],uv=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],w=.1;pos.push(a[0]-w,a[1],a[2],a[0]+w,a[1],a[2],b[0]-w,b[1],b[2],b[0]-w,b[1],b[2],a[0]+w,a[1],a[2],b[0]+w,b[1],b[2]);uv.push(0,0,1,0,0,1,0,1,1,0,1,1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const m=new THREE.Mesh(g,addMat(c,'void main(){float a=(1.-abs(v.x-.5)*2.)*(1.-k)*step(.25,fract(k*7.+.6));gl_FragColor=vec4(c*2.*a,a);}'));m.position.set(x,0,z);light(x,1.5,z,0xb0a0ff,60,.3);burst(x,.2,z,16,{r:1.8,gg:1.6,b:3.4,v:5,k:1,s:.08});return add(m,.32,(k,m)=>{m.material.uniforms.k.value=k;},true);}
export function trail(x0,z0,x1,z1,c=[1.6,2.4,5]){const d=Math.hypot(x1-x0,z1-z0);const m=new THREE.Mesh(uq,addMat(c,'void main(){float y=abs(v.y-.5)*2.;float a=pow(1.-y,3.)*smoothstep(0.,.5,v.x)*(1.-k);gl_FragColor=vec4((c+vec3(2.)*pow(1.-y,14.))*a,a);}'));m.position.set((x0+x1)/2,.85,(z0+z1)/2);m.rotation.set(0,-Math.atan2(z1-z0,x1-x0),0);m.scale.set(d+1.4,1.5,1);return add(m,.4,(k,m)=>{m.material.uniforms.k.value=k;m.scale.y=1.5*(1-k*.7);});}
export function decal(x,z,o={}){const m=new THREE.Mesh(uf,addMat(o.c||[2.6,.5,.2],`void main(){vec2 q=(v-.5)*2.;float r=max(abs(q.x),abs(q.y));float e=smoothstep(.82,.9,r)*step(r,.96);float f=step(r,.9)*step(max(abs(q.x),abs(q.y)),k)*.45;float a=(e+f+.12)*(.75+.25*sin(k*40.))*step(r,.96);gl_FragColor=vec4(c*a,a);}`));m.position.set(x,.05,z);m.scale.setScalar(o.s??1);return add(m,o.d??1,(k,m)=>{m.material.uniforms.k.value=k;});}
export {scene,camera,renderer,THREE};
