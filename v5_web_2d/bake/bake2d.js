import * as THREE from 'three';import * as E from './engine.js';import {initWorld,loadMap,map} from './world.js';import {load,settled} from './model.js';import {CAST,MONS} from './chars.js';
const cv=document.createElement('canvas');document.body.append(cv);const{G,cam,post,Actor}=E;G.quality=2;
const TH=Math.asin(.8),S=40;let rend;
window.init=async()=>{E.initEngine(cv);initWorld();rend=E.renderer;for(const k in CAST)await load(k);window.READY2=1;};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qs.add(qm);
const rd=(m,w,h)=>{const t=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false});qm.material=m;rend.setRenderTarget(t);rend.render(qs,qc);const u=new Uint8Array(w*h*4);rend.readRenderTargetPixels(t,0,0,w,h,u);t.dispose();return u;};
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
// background plate: near-orthographic view, plus world height and depth of every pixel
window.bakeMap=async(name,mood,o={})=>{for(const a of[...G.actors])a.remove();loadMap(name,{mood,...(o.mo||{})});const[x0,x1,z0,z1]=o.rect;const W=Math.round((x1-x0)*S),H=Math.round(((z1-z0)*Math.sin(TH)+o.top*Math.cos(TH))*S);const k=o.ss||4;
 const wH=H/S,fov=2.4,D=wH/2/Math.tan(fov/2*Math.PI/180);window.innerWidth=W;Object.defineProperty(window,'innerWidth',{value:W,configurable:true});Object.defineProperty(window,'innerHeight',{value:H,configurable:true});Object.defineProperty(window,'devicePixelRatio',{value:k,configurable:true});
 E.resize();const sc=E.scene;const f=sc.fog;const sh=D-14;if(f){f.near+=sh+20;f.far+=sh+90;}sc.traverse(q=>{const u=q.material&&q.material.uniforms;if(u&&u.fd&&!q.userData.fx){u.fd.value+=D*1.4;q.userData.fx=1;}});
 // screen centre: ground point seen at the middle of the plate
 const cz=z1-(wH/2)/Math.sin(TH),cx=(x0+x1)/2;E.setCamOv(()=>{const c=E.camera;c.fov=fov;c.aspect=W/H;c.near=D-40;c.far=D+70;c.position.set(cx,Math.sin(TH)*D,cz+Math.cos(TH)*D);c.lookAt(cx,0,cz);c.updateProjectionMatrix();c.updateMatrixWorld();return D;});
 post.dof=0;post.vig=0;post.fade=0;post.flash=0;post.ink=0;post.red=0;for(let i=0;i<30;i++)E.update(1/30);E.render();E.renderer.setRenderTarget(null);E.render();
 const rt=E.getRT().main,w=rt.width,h=rt.height;const gl=rend.getContext();rend.setRenderTarget(null);const u=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,u);
 const c=E.camera;const dm=new THREE.ShaderMaterial({uniforms:{d:{value:rt.depthTexture},i:{value:c.projectionMatrixInverse},m:{value:c.matrixWorld},r:{value:new THREE.Vector2(-16,20)}},vertexShader:VS,fragmentShader:'varying vec2 v;uniform sampler2D d;uniform mat4 i,m;uniform vec2 r;void main(){vec4 p=i*vec4(vec3(v,texture2D(d,v).r)*2.-1.,1.);p/=p.w;p=m*p;float y=clamp((p.y+2.)/14.,0.,1.)*65535.,z=clamp((p.z-r.x)/(r.y-r.x),0.,1.)*65535.;gl_FragColor=vec4(floor(y/256.)/255.,mod(y,256.)/255.,floor(z/256.)/255.,mod(z,256.)/255.);}',depthTest:false,depthWrite:false});
 const dd=rd(dm,w,h);return{w,h,k,cx,cz,rgb:b64(u),dep:b64(dd),map:{w:map.w,h:map.h,oz:map.oz,block:map.block||[]}};};
// ---- sprites
let L=null;const sprScene=()=>{const s=E.scene;for(const c of[...s.children]){if(!c.isPoints)s.remove(c);}s.background=null;s.fog=null;L={h:new THREE.HemisphereLight(0xdfe6fa,0xa08a84,1.22),d:new THREE.DirectionalLight(0xfff0d8,2.15)};L.d.position.set(-4,8,6);s.add(L.h,L.d,L.d.target);};
const OUT=t=>new THREE.ShaderMaterial({uniforms:{t:{value:t},e:{value:1}},vertexShader:VS,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform float e;vec3 tm(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec4 c=texture2D(t,v);vec3 k=c.rgb/max(c.a,.001);k=tm(k*e*.95);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.04);gl_FragColor=vec4(pow(max(k,0.),vec3(1./2.2)),c.a);}',depthTest:false,depthWrite:false,blending:THREE.NoBlending});
const shoot=(c,w,h)=>{const t=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4});rend.setRenderTarget(t);rend.setClearColor(0,0);rend.clear();rend.render(E.scene,c);const u=rd(OUT(t.texture),w,h);t.dispose();return u;};
const PH=24*Math.PI/180;
window.sprites=async(k,list,o={})=>{if(!L)sprScene();const px=o.px||256,FW=o.fw||2.6,FH=o.fh||2.5,w=Math.round(FW*px),h=Math.round(FH*px);const out=[];const sq=o.sq||.9;const c=new THREE.OrthographicCamera(-FW/2,FW/2,FH*.86/sq,-FH*.14/sq,.1,60);
 for(const[an,di,yaw]of list){for(const a of[...G.actors])a.remove();G.stage=false;const a=new Actor(k,0,0,{armed:an.armed??false,scale:o.scale});a.blob.visible=false;if(a.r.B){const hk=o.hk||1.52;a.r.B.head.scale.multiplyScalar(hk);a.r.u.uThick.value=1.5;}a.aim=yaw;a.yaw=yaw;a.blink=99;a.pose=an.pose||'stand';if(an.emo)a.emo=an.emo;if(an.dead){a.lean=1.4;a.eyes=0;}if(an.walk){a.walking=true;a.speed=an.walk;}await settled();
  const mv=an.walk||0,st=(n,dt)=>{for(let i=0;i<n;i++){a.x+=Math.sin(yaw)*mv*dt;a.z+=Math.cos(yaw)*mv*dt;a.blink=99;a.update(dt);}};const per=an.walk?2*Math.PI/(an.walk*(an.walk>2.2?3.5-(3.5-2.75)*Math.min(1,(an.walk-2.2)/1.6):3.5)/a.scale):an.per||2.85;
  if(an.act){st(40,1/60);a.play(an.act,an.dur);a.act.hold=true;}else st(an.walk?Math.round(per*3*60):120,1/60);
  const n=an.n;for(let i=0;i<n;i++){if(an.act){const tt=an.at?an.at[i]*an.dur:(i+.5)/n*an.dur;let g=0;while(a.act.t<tt&&g++<200)st(1,1/90);}
   c.position.set(a.x,Math.sin(PH)*30,a.z+Math.cos(PH)*30);c.lookAt(a.x,0,a.z);c.updateMatrixWorld();out.push(b64(shoot(c,w,h)));if(!an.act)st(Math.max(1,Math.round(per/n*60)),per/n/Math.max(1,Math.round(per/n*60)));}}
 return{w,h,f:out};};
window.bust=async(k,o)=>{if(!L)sprScene();for(const a of[...G.actors])a.remove();G.stage=false;const a=new Actor(k,0,0,{armed:!!o.armed});a.blob.visible=false;a.aim=a.yaw=o.yaw??.42;a.pose=o.pose||'stand';await settled();if(o.act)a.play(o.act,1),a.act.hold=true;for(let i=0;i<90;i++){a.blink=99;if(o.act)a.act.t=(o.at||.5);a.emo='';a.update(1/60);}
 L.d.position.set(...(o.key||[-3,5,7]));L.d.intensity=o.ki||2.4;L.h.intensity=o.hi||1.5;L.h.color.set(o.hc||0xe4ecff);L.d.color.set(o.kc||0xfff2dc);const p=a.r.b.head.getWorldPosition(new THREE.Vector3());const c=new THREE.PerspectiveCamera(o.fov||16,o.w/o.h,.1,60);const D=o.d||4.6;const t=o.t||[0,-.18,0];c.position.set(p.x+t[0]+Math.sin(o.cy||0)*D,p.y+t[1]+(o.up??.05),p.z+t[2]+Math.cos(o.cy||0)*D);c.lookAt(p.x+t[0],p.y+t[1],p.z+t[2]);if(o.roll)c.rotateZ(o.roll);c.updateMatrixWorld();
 const out=[];for(const[e,m,bl]of o.ex){for(let i=0;i<30;i++)a.r.express(1/8,e,bl?0:1,0,0);const F=a.r.face.morphTargetInfluences;F[7]=m;F[8]=0;F[9]=0;out.push(b64(shoot(c,o.w,o.h)));}return out;};
window.READY=1;
