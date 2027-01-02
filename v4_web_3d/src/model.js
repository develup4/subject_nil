// Skinned anime characters: loader, toon material, pose mapping and cloth / hair springs.
import {gi} from './gi.js';
import * as THREE from 'three';
import {G} from './engine.js';
import {fineMat} from './figure.js';
import {softU} from './soft.js';
const lib={},V3=THREE.Vector3,Q4=THREE.Quaternion,SKIN={};
export const has=k=>!!lib[k];
const bytes=async(k,on)=>{const e=window.ASSETS&&window.ASSETS[k];if(e){const b=atob(e),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}const r=await fetch((window.ABASE||'a/')+k+'.bin?v='+(window.AV||''));if(!r.ok)throw new Error(k+' '+r.status);return new Uint8Array(await r.arrayBuffer());};
// Textures are decoded when a character first appears and dropped once nobody on stage uses them.
export const texScale={v:1};const blank=()=>{const d=document.createElement('canvas');d.width=d.height=4;return d;};
const tex=(b,w)=>{const t=new THREE.Texture(blank());t.userData={b:new Blob([b],{type:'image/webp'}),n:0,on:0,w};t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;};
const busy=new Set();export const settled=()=>Promise.all([...busy]);
const use=t=>{const u=t.userData;u.n++;if(u.on)return;u.on=1;const o={premultiplyAlpha:'none',colorSpaceConversion:'none'};if(texScale.v<1){o.resizeWidth=o.resizeHeight=u.w*texScale.v;o.resizeQuality='high';}const p=createImageBitmap(u.b,o).then(im=>{if(!u.on){im.close();return;}t.dispose();t.image=im;t.needsUpdate=true;}).finally(()=>busy.delete(p));busy.add(p);};
export function sweep(){for(const k in lib)for(const t of[lib[k].bt,lib[k].ft]){const u=t.userData;if(u.n<=0&&u.on){u.on=0;if(t.image.close)t.image.close();t.image=blank();t.dispose();}}}
function geom(buf,o,m){const n=m.n,g=new THREE.BufferGeometry();const at=(name,A,s,norm)=>{const a=new A(buf,o,n*s);o+=a.byteLength;return[name,a,s,norm];};
 const [,q]=at('p',Uint16Array,3),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=m.lo[i%3]+q[i]/65535*(m.hi[i%3]-m.lo[i%3]);g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const [,oc]=at('n',Int16Array,2),N=new Float32Array(n*3);for(let i=0;i<n;i++){let x=oc[i*2]/32767,y=oc[i*2+1]/32767,z=1-Math.abs(x)-Math.abs(y);const t=Math.max(-z,0);x+=x>=0?-t:t;y+=y>=0?-t:t;const l=Math.hypot(x,y,z)||1;N[i*3]=x/l;N[i*3+1]=y/l;N[i*3+2]=z/l;}g.setAttribute('normal',new THREE.BufferAttribute(N,3));
 let a=at('uv',Uint16Array,2);g.setAttribute('uv',new THREE.BufferAttribute(a[1],2,true));a=at('j',Uint8Array,4);g.setAttribute('skinIndex',new THREE.BufferAttribute(a[1],4));a=at('w',Uint8Array,4);g.setAttribute('skinWeight',new THREE.BufferAttribute(a[1],4,true));
 a=at('x',Uint8Array,2);const F=new Float32Array(n*2);for(let i=0;i<n;i++){F[i*2]=a[1][i*2];F[i*2+1]=a[1][i*2+1]/100;}g.setAttribute('aFx',new THREE.BufferAttribute(F,2));
 g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,o,m.i),1));o+=m.i*2;let g2=null;if(m.i2){g2=new THREE.BufferGeometry();for(const k in g.attributes)g2.setAttribute(k,g.attributes[k]);g2.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,o,m.i2),1));}return[g,g2];}
export async function load(k){if(lib[k])return lib[k];const u=await bytes(k);const jl=new DataView(u.buffer,u.byteOffset).getUint32(0,true);const js=JSON.parse(new TextDecoder().decode(u.subarray(4,4+jl)));let o=4+jl;const cut=n=>{const s=u.slice(o,o+n);o+=n;return s;};const z=cut(js.s[0]),b=cut(js.s[1]),f=cut(js.s[2]);
 const raw=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const bt=tex(b,js.tw||2048),ft=tex(f,1024);const[bg,bg2]=geom(raw,0,js.b),[fg]=geom(raw,js.fo,js.f);
 const n=js.f.n*3,mo=new Int16Array(raw,js.mo,n*js.mn);fg.morphAttributes.position=[];fg.morphTargetsRelative=true;for(let i=0;i<js.mn;i++){const A=new Float32Array(n);for(let j=0;j<n;j++)A[j]=mo[i*n+j]/32767*js.ms;fg.morphAttributes.position.push(new THREE.BufferAttribute(A,3));}
 return lib[k]={js,bg,bg2,fg,bt,ft};}
const NZ='float h31(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float n31(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}';
// what they wear: folds that hang from the waist and gather at the sleeve, a weave seen up close, the grain of leather, the shine of a buckle
export const wearU={value:1};
const WEAR=`uniform float uWear;varying vec3 vRN;float wH=0.,wF=0.,wL=0.,wM=0.;
void wear(inout vec3 c){if(vK>.5||uWear<.5)return;float D=length(vViewPosition);wF=smoothstep(26.,7.,D);if(wF<=0.)return;
float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),st=(mx-mn)/max(mx,.001),l=dot(c,vec3(.3,.59,.11));
wM=smoothstep(.45,.62,st)*step(c.b,c.g*.72)*step(c.g*.98,c.r)*smoothstep(.42,.58,c.g/max(c.r,.001))*smoothstep(.10,.22,l);
wL=(1.-wM)*smoothstep(.25,.4,st)*step(c.b,c.g)*step(c.g,c.r)*smoothstep(.78,.66,c.g/max(c.r,.001))*smoothstep(.24,.36,c.g/max(c.r,.001))*smoothstep(.75,.58,c.b/max(c.g,.001))*smoothstep(.24,.14,l);
float cl=(1.-wM)*(1.-wL);vec3 p=vMP;
float lo=smoothstep(1.02,.72,p.y);float wv=n31(vec3(p.x*7.,p.y*2.,p.z*7.));float f1=n31(vec3(p.x*17.+wv*2.,p.y*mix(9.,2.2,lo),p.z*17.)),f2=n31(vec3(p.x*34.,p.y*mix(20.,4.6,lo)+7.,p.z*34.));
float an=atan(p.x,p.z+.02),hm=(1.-smoothstep(.45,.98,p.y))*smoothstep(.15,.22,length(p.xz));float pl=abs(sin(an*8.+wv*3.2+f1*.8));pl=mix(pl,abs(sin(an*13.5-wv*4.)),.35);pl=smoothstep(.05,.95,pl);
float arm=smoothstep(.17,.24,abs(p.x))*smoothstep(.95,1.05,p.y);float rg=n31(vec3(abs(p.x)*26.,p.y*7.+p.z*5.,3.));
float fd=smoothstep(.15,.85,f1*.68+f2*.32);fd=mix(fd,pl,hm*.85);fd=mix(fd,smoothstep(.2,.8,rg),arm*.7);wH+=cl*fd*mix(.008,.020,hm);
c*=mix(1.,mix(.50,1.15,fd),cl*wF*mix(.52,.95,hm));c=mix(c,c*vec3(.90,.92,1.10),cl*wF*(1.-fd)*.6);
vec2 q=abs(vRN.x)>.68?p.zy:abs(vRN.y)>.68?p.xz:p.xy;float nr=smoothstep(4.6,1.7,D);if(nr>0.){vec2 g=q*520.;float tw=sin(g.x+g.y)*.5+.5,th=sin(g.x-g.y)*.5+.5;float w=tw*.65+th*.35;c*=mix(1.,.90+.18*w,cl*nr*.8);wH+=cl*nr*w*.00022;}
float gr=n31(p*vec3(120.))*.55+n31(p*46.)*.45,cr=smoothstep(.10,.0,abs(n31(vec3(p.x*22.,p.y*40.,p.z*22.))-.5));wH+=wL*(gr*.0012-cr*.0004);c*=mix(1.,.76+.46*gr-.16*cr,wL*wF);
c*=mix(1.,.86+.26*n31(p*30.),wM*wF);}
vec3 wbend(vec3 N,vec3 V){vec3 sx=dFdx(V),sy=dFdy(V),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(wH)*a+dFdy(wH)*b);float m=abs(d)*.75,e=length(g);if(e>m)g*=m/max(e,1e-9);return normalize(abs(d)*N-g*wF);}
`;
let L=null,ramp;export function setup(l,r){L=l;ramp=r;}
function mat(map,u,face){if(G.fine&&G.quality>0)return fineMat(map,u,face,L);const m=new THREE.MeshToonMaterial({map,gradientMap:ramp,side:face?THREE.FrontSide:THREE.DoubleSide,transparent:!!face,alphaTest:face?.03:.45});
 m.onBeforeCompile=s=>{gi(s);Object.assign(s.uniforms,u,{uRim:L.rim,uWear:wearU,uSoft:softU});s.vertexShader='attribute vec2 aFx;varying float vK;varying vec3 vMP,vRN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aFx.x;vMP=position;vRN=normal;');
 s.fragmentShader='varying float vK;varying vec3 vMP;uniform vec4 uFlash;uniform vec3 uRim,uGlow,uOwn;uniform float uDis,uFade,uSoft;'+NZ+'\n'+s.fragmentShader.replace('void main() {',WEAR+'void main() {').replace('#include <map_fragment>','#include <map_fragment>\nwear(diffuseColor.rgb);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(wF>0.)normal=wbend(normal,-vViewPosition);').replace('#include <opaque_fragment>',`
  if(uFade<1.&&h31(vec3(gl_FragCoord.xy,1.))>uFade)discard;
  vec3 nn=normalize(normal),vv=normalize(vViewPosition);float fr=1.-clamp(dot(nn,vv),0.,1.);float skin=step(.5,vK)*step(vK,1.5),hr=step(1.5,vK)*step(vK,2.5),ey=step(2.5,vK);
  vec3 alb=diffuseColor.rgb;float lm=dot(outgoingLight,vec3(.33))/max(dot(alb,vec3(.33)),.02);
  float sh=smoothstep(.85,.35,lm);outgoingLight*=mix(vec3(1.),mix(vec3(.90,.92,1.12),vec3(1.10,.90,.92),skin),sh);
  outgoingLight=mix(outgoingLight,max(outgoingLight,alb*.62),ey*.8);
  outgoingLight+=uRim*smoothstep(.60,.78,fr*(.62+.38*nn.y+.28*nn.x))*(.42-.2*skin)*(alb+.14)*(1.-ey);
  if(wF>0.){vec3 hv=normalize(vv+normalize(vec3(-.35,.75,.55)));float ns=max(dot(nn,hv),0.);outgoingLight+=wF*(wL*pow(ns,22.)*.20*vec3(1.,.9,.8)*lm+wM*(pow(ns,38.)*1.1+pow(ns,7.)*.22)*vec3(1.,.86,.55)*lm);}
  // however near a lamp is, a person stays below the point where the picture burns out and starts to glow. The colour of the light is kept
  {float m=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(m>.72)outgoingLight*=(.72+.40*(m-.72)/(m-.72+.55))/m;}
  /* soft focus: in a scene skin glows and lights what is next to it. Only the light is lifted, never the drawing, so eyes and mouth stay as clear as they were */
  if(uSoft>0.){vec3 w3=vec3(.3,.59,.11);float y=dot(outgoingLight,w3),ya=max(dot(alb,w3),.04),k=clamp(y/ya,0.,1.4),ln=smoothstep(.10,.55,ya);
   if(skin>.5)outgoingLight=mix(outgoingLight,alb*mix(vec3(1.17,.95,.88),vec3(1.10,.985,.92),clamp(k,0.,1.))*(1.13+.60*k)*mix(.55,1.,ln),uSoft*.92);
   else if(ey>.5){vec3 e=max(vec3(0.),mix(vec3(dot(alb,w3)),alb,2.1));outgoingLight=mix(outgoingLight,e*max(k,.60)*.86,uSoft*.94);}
   else if(vK>1.5)outgoingLight*=1.+uSoft*(.28+.6*smoothstep(.25,.75,y));
   else outgoingLight=max(vec3(0.),mix(vec3(y),outgoingLight,1.+.16*uSoft))*(1.+uSoft*(.24+.60*smoothstep(.30,.70,y))*(1.-.85*smoothstep(.50,.82,y)));
   /* under a strong lamp the glow is already there: it stops before white cloth and skin lose their drawing */
   float z=dot(outgoingLight,w3),zk=skin>.5?.92:.80;if(z>zk)outgoingLight*=(zk+.30*(1.-exp(-(z-zk)/.55)))/z;}
  outgoingLight+=uOwn*(gl_FrontFacing?smoothstep(.42,.86,fr):.10)*smoothstep(6.,10.,length(vViewPosition))*(1.-ey); // in a fight, seen from above: one of ours in dark clothes
  outgoingLight+=uGlow*pow(fr,1.6);
  if(uDis>0.){float n=n31(vMP*9.)*.75+vMP.y*.14;if(n<uDis)discard;outgoingLight+=vec3(1.2,1.6,2.4)*smoothstep(uDis+.09,uDis,n)*1.6;}
  outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);
  #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'vr'+(face?1:0);return m;}
function hull(map,u){const m=new THREE.MeshBasicMaterial({map,side:THREE.BackSide,alphaTest:.45});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uLine:L.line});s.vertexShader='attribute vec2 aFx;uniform float uThick;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec3 on=normalize(transformedNormal);float d=max(-mvPosition.z,.1);gl_Position.xy+=on.xy*vec2(projectionMatrix[0][0],projectionMatrix[1][1])*aFx.y*uThick*min(.0052,.0007+.0005*d);}');s.fragmentShader='uniform vec3 uLine;uniform float uDis,uFade;\n'+s.fragmentShader.replace('#include <opaque_fragment>','if(uDis>.02||uFade<1.)discard;outgoingLight=mix(uLine,diffuseColor.rgb*.30,.62);\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'vl';return m;}
// spring chains -----------------------------------------------------------
const a=new V3(),b=new V3(),c=new V3(),d=new V3(),q=new Q4(),q2=new Q4(),pq=new Q4(),sc=new V3(),pv=new V3(),wd=new V3(),ta=new V3(),b2=new V3(),tL=new V3(),tR=new V3(),up=new V3(0,1,0),od=new V3(),hq=new Q4();
const COL={body:[['hips',0,.02,.0,.125],['chest',0,.04,0,.125],['uchest',0,.02,0,.13],['head',0,.08,.0,.115],['legL',0,-.2,0,.075],['legR',0,-.2,0,.075]],legs:[['hips',0,-.04,0,.125],['legL',0,-.05,.01,.098],['legL',0,-.15,.01,.096],['legL',0,-.27,0,.084],['legL',0,-.40,0,.066],['legR',0,-.05,.01,.098],['legR',0,-.15,.01,.096],['legR',0,-.27,0,.084],['legR',0,-.40,0,.066],['shinL',0,-.1,0,.062],['shinL',0,-.24,-.01,.058],['shinL',0,-.38,0,.05],['shinR',0,-.1,0,.062],['shinR',0,-.24,-.01,.058],['shinR',0,-.38,0,.05]],boot:[],head:[['head',0,.09,.0,.10],['neck',0,.02,0,.06],['uchest',0,.02,0,.125],['shL',.07,-.02,0,.07],['shR',-.07,-.02,0,.07]]};
// what somebody sits on, for their clothes: a log {x,y,z,ux,uz,fx,fz,r,h} or a bench {lo,hi,fx,fz}. Leaves in p the way out for a point inside it
function rest(p,j,s,m){if(s.lo){const t=s.hi[1]+m-p.y;if(t<=0||p.x<s.lo[0]-m||p.x>s.hi[0]+m||p.z<s.lo[2]-m||p.z>s.hi[2]+m)return false;const f=(s.fx>0?s.hi[0]-p.x:p.x-s.lo[0])+m;if(j.bz>.02&&f<t)p.set(s.fx*f,0,0);else p.set(0,t,0);return true;}
 const x=p.x-s.x,y=p.y-s.y,z=p.z-s.z,k=x*s.ux+z*s.uz;if(Math.abs(k)>s.h)return false;let f=x*s.fx+z*s.fz;const r=Math.hypot(f,y),R=s.r+m;if(r>=R)return false;let F=f,Y=y;if(j.bz<-.01&&F>-.02){F=-Math.max(.02,Math.abs(F));Y=Math.max(Y,.06);}else if(j.bz>.03&&F<.04)F=Math.max(.04,Math.abs(F));const l=Math.hypot(F,Y)||1;F=F/l*R-f;Y=Y/l*R-y;p.set(s.fx*F,Y,s.fz*F);return true;}
class Springs{constructor(js,B,g){this.B=B;this.g=g;this.j=[];this.on=true;const P={};js.bones.forEach(x=>P[x[0]]=new V3(x[2],x[3],x[4]));
  for(const h of js.ch){const pts=[...h.b.map(n=>P[n]),new V3(...h.e)];let run=0;h.b.forEach((n,i)=>{const ax=pts[i+1].clone().sub(pts[i]),l=ax.length();if(l<1e-4)return;const o=B[n];this.j.push({o,p:o.parent,ax:ax.normalize(),l,st:h.s,g:h.g,d:h.d,r:h.r,c:h.c,cur:new V3(),prv:new V3(),pos:o.position,k:i,lap:h.c==='legs'&&P.hips?Math.max(0,Math.min(1,(pts[0].z-P.hips.z)/.07))*Math.max(0,Math.min(1,(.40-run)/.12)):0,sx:pts[0].x,bz:P.hips?pts[0].z-P.hips.z:0,fr:h.c==='legs'&&P.hips?Math.max(0,Math.min(1,(pts[0].z-P.hips.z)/.07)):0,far:Math.max(0,Math.min(1,(run+l*.5-.33)/.10)),od:js.lg&&h.c==='legs'&&pts[0].z<P.hips.z+.05?new V3(pts[0].x-P.hips.x,0,pts[0].z-P.hips.z).normalize():null});run+=l;});}
  this.col={};for(const k in COL)this.col[k]=COL[k].filter(x=>B[x[0]]).map(x=>({o:B[x[0]],v:new V3(x[1],x[2],x[3]),r:x[4],w:new V3(),wr:0}));if(js.k==='syu'&&B.uchest)for(let i=0;i<14;i++){const s=i*.05;this.col.body.push({o:B.uchest,v:new V3(.15-.581*s,.10-.814*s,-.146-.049*s),r:.062,w:new V3(),wr:0});}/* the long scabbard on his back: the scarf falls over it */this.lg=js.lg;if(js.lg)for(const s of'LR')this.col.boot.push(...this.col.legs.filter(x=>x.o===B['leg'+s]||x.o===B['shin'+s]),...[[.0,-.01,.062],[-.46,-.02,.05]].map(q=>({o:B['shin'+s],v:new V3(0,q[0],q[1]),r:q[2],w:new V3(),wr:0})));this.fresh=true;this.lp=new V3();this.ly=null;this.hp=1/60;}
 // steps are at most a sixtieth long and weighed by their length, so cloth hangs the same on a 30, 60 or 120 Hz screen and does not twitch when a frame comes late
 run(dt,wind,t,yaw=null){const g=this.g;g.updateWorldMatrix(true,true);a.setFromMatrixPosition(this.B.hips.matrixWorld);if(a.distanceToSquared(this.lp)>.8)this.fresh=true;const mx=a.x-this.lp.x,mz=a.z-this.lp.z;this.lp.copy(a);
  let dy=this.ly===null||yaw===null?0:Math.atan2(Math.sin(yaw-this.ly),Math.cos(yaw-this.ly));this.ly=yaw;
  if(Math.abs(dy)<7.5*dt)dy*=.72;if(!this.fresh&&dy){const cs=Math.cos(dy),sn=Math.sin(dy);for(const j of this.j)for(const p of[j.cur,j.prv]){const x=p.x-a.x,z=p.z-a.z;p.x=a.x+x*cs+z*sn;p.z=a.z+z*cs-x*sn;}} // in a scene the cloth goes round with the body: all the way on a cut to a new angle, most of the way when someone turns to look
  if(this.fresh){this.step(0,0,t,0,0);this.fresh=false;for(let i=0;i<40;i++)this.step(1/60,0,t,0,0);for(const j of this.j)j.prv.copy(j.cur);return;} // whoever appears is already dressed: nothing drops into place on screen
  if(!dt){this.step(0,wind,t,0,0);return;}const T=Math.min(dt,.05),n=Math.max(1,Math.ceil(T*60-.25));for(let i=0;i<n;i++)this.step(T/n,wind,t-T+T*(i+1)/n,mx/n,mz/n);}
 step(dt,wind,t,mvx,mvz){const g=this.g,S=g.matrixWorld.getMaxScaleOnAxis();
  for(const k in this.col)for(const x of this.col[k]){x.w.copy(x.v).applyMatrix4(x.o.matrixWorld);x.wr=x.r*S*(x.o.scale.x||1)*(k==='legs'&&(this.fat||this.lap&&1.16)||1);}
  const h=dt,f=h*60,vs=h?h/this.hp:1;if(h)this.hp=h;const wx=(Math.sin(t*1.7)+Math.sin(t*3.1+1)*.6)*.5*wind,wz=Math.sin(t*2.3+2)*.35*wind;
  // sitting or kneeling, the front of a skirt lies over the thigh instead of sliding off it
  let bL=0,bR=0;if(this.lap){const B=this.B,f=(u,v,o)=>{o.setFromMatrixPosition(v.matrixWorld).sub(c.setFromMatrixPosition(u.matrixWorld)).normalize();return Math.max(0,Math.min(1,(.72-d.dot(o))/.5));};B.hips.matrixWorld.decompose(pv,pq,sc);d.set(0,-1,0).applyQuaternion(pq);bL=f(B.legL,B.shinL,tL);bR=f(B.legR,B.shinR,tR);}
  this.B.hips.getWorldQuaternion(hq);if(this.wrap){this.B.hips.getWorldQuaternion(q);wd.set(0,-1,0).applyQuaternion(q);}
  for(const j of this.j){const o=j.o,p=j.p;o.quaternion.identity();o.matrix.compose(o.position,o.quaternion,o.scale);o.matrixWorld.multiplyMatrices(p.matrixWorld,o.matrix);o.matrixWorld.decompose(pv,pq,sc);const len=j.l*sc.x;a.copy(j.ax).applyQuaternion(pq);
   if(this.wrap&&j.c==='legs'){j.cur.copy(pv).addScaledVector(wd,len);j.prv.copy(j.cur);} // under a blanket: a skirt lies along the legs
   else if(this.fresh||!dt){if(this.fresh){j.cur.copy(pv).addScaledVector(a,len);j.prv.copy(j.cur);}}
   else{const kf=this.loose?0:j.c==='legs'?.90:.74,fx=mvx*kf,fz=mvz*kf;j.cur.x+=fx;j.cur.z+=fz;j.prv.x+=fx;j.prv.z+=fz; // most of the walk is carried along; what is left over is the breeze of walking, so a gown sways instead of flying
    b.copy(j.cur).sub(j.prv).multiplyScalar(Math.pow(1-j.d,f*.9)*vs);const m=len*.35;if(b.lengthSq()>m*m)b.setLength(m);c.copy(j.cur).add(b);
    const H=h*f;    let st=j.st;ta.copy(a);if(G.fine&&j.fr&&j.far&&(bL||bR)){const w=Math.max(0,Math.min(1,.5+j.sx/.08)),bn=j.fr*j.far*(bL*w+bR*(1-w));if(bn>.01){b2.set(0,-1,0).addScaledVector(tL,.16*w).addScaledVector(tR,.16*(1-w)).normalize();ta.lerp(b2,bn).normalize();st=j.st+(1.0-j.st)*bn;}}if(j.lap&&(bL||bR)){const w=Math.max(0,Math.min(1,.5+j.sx/.08)),bn=j.lap*(bL*w+bR*(1-w));if(bn>.01){b2.copy(tL).multiplyScalar(w).addScaledVector(tR,1-w).normalize();ta.lerp(b2,bn).normalize();st=j.st+(1.1-j.st)*bn;}}
    c.addScaledVector(ta,st*H*1.9*len*4);c.y-=j.g*H*.55;c.x+=wx*H*.10*(1-j.st*.6)*(1+j.k*.5);c.z+=wz*H*.10*(1-j.st*.6);
    b.copy(c).sub(pv).setLength(len);c.copy(pv).add(b);
    for(const x of this.col[j.c]||[]){const R=x.wr+j.r*S;b.copy(c).sub(x.w);const e=b.lengthSq();if(e<R*R&&e>1e-9){c.copy(x.w).addScaledVector(b,R/Math.sqrt(e));b.copy(c).sub(pv).setLength(len);c.copy(pv).add(b);}
     if(len>.09){d.copy(c).add(pv).multiplyScalar(.5);b.copy(d).sub(x.w);const e2=b.lengthSq();if(e2<R*R&&e2>1e-9){const pu=R-Math.sqrt(e2);c.addScaledVector(b.normalize(),pu*1.2);b.copy(c).sub(pv).setLength(len);c.copy(pv).add(b);}}}
    // a long coat: a leg that steps back lifts the strips either side of it together, so the boot cannot come out between two of them
    if(j.od){od.copy(j.od).applyQuaternion(hq);od.y=0;od.normalize();for(const x of this.col.boot){const R=x.wr*(x.o===this.B.shinL||x.o===this.B.shinR?this.lg:1.12)+j.r*S;b.copy(c).sub(x.w);const rr=R*R-b.y*b.y;if(rr<=0)continue;const ra=b.x*od.x+b.z*od.z,tg=Math.max(0,Math.abs(b.x*od.z-b.z*od.x)-.07*S),h2=rr-tg*tg;if(h2<=0)continue;const pu=Math.sqrt(h2)-ra;if(pu>0&&pu<.5*S){c.addScaledVector(od,pu);b.copy(c).sub(pv).setLength(len);c.copy(pv).add(b);}}}
    if(this.seat&&j.c!=='head')for(let w=0;w<3;w++){let hit=0;for(const u of len>.07?[1,.66,.33]:[1]){d.copy(c).sub(pv).multiplyScalar(u).add(pv);if(rest(d,j,this.seat,j.r*S*.5)){hit=1;c.addScaledVector(d,1/Math.max(.5,u));}}if(!hit)break;b.copy(c).sub(pv);if(b.lengthSq()<1e-8)break;b.setLength(len);c.copy(pv).add(b);}
    const fl=(j.c==='legs'?this.tuck?.088:.065:.03)*S;if(c.y<fl){c.y=fl;c.x+=(j.cur.x-c.x)*.35;c.z+=(j.cur.z-c.z)*.35;}
    j.prv.copy(j.cur);j.cur.copy(c);}
   b.copy(j.cur).sub(pv).normalize();q.setFromUnitVectors(a,b);q2.copy(pq).invert().multiply(q).multiply(pq);o.quaternion.copy(q2);o.matrix.compose(o.position,o.quaternion,o.scale);o.matrixWorld.multiplyMatrices(p.matrixWorld,o.matrix);}
  }}
const ZU=new V3(0,0,1),UPR=new V3(.89,.40,.24).normalize();
const EM={'':{},angry:{1:.85},smile:{4:1,0:.0},joy:{0:1},sad:{2:.9},wide:{3:.6}};
export function rigOf(k){const m=lib[k],js=m.js;use(m.bt);use(m.ft);const u={uFlash:{value:new THREE.Vector4(1,1,1,0)},uGlow:{value:new V3()},uOwn:{value:new V3()},uDis:{value:0},uFade:{value:1},uThick:{value:1},uT:{value:0},uSnow:{value:0}};
 const g=new THREE.Group(),root=new THREE.Bone();g.add(root);const bs=js.bones.map(x=>{const o=new THREE.Bone();o.name=x[0];return o;});js.bones.forEach((x,i)=>{const p=x[1]<0?null:js.bones[x[1]];bs[i].position.set(x[2]-(p?p[2]:0),x[3]-(p?p[3]:0),x[4]-(p?p[4]:0));(p?bs[x[1]]:root).add(bs[i]);});g.updateMatrixWorld(true);
 const sk=new THREE.Skeleton(bs),I=new THREE.Matrix4(),bm=mat(m.bt,u,0),fm=mat(m.ft,u,1),lm=hull(m.bt,u);const mesh=new THREE.SkinnedMesh(m.bg,bm),line=new THREE.SkinnedMesh(m.bg,lm),face=new THREE.SkinnedMesh(m.fg,fm);
 for(const x of[mesh,line,face]){x.bind(sk,I);x.frustumCulled=false;g.add(x);}mesh.castShadow=true;mesh.receiveShadow=face.receiveShadow=G.fine===2;face.renderOrder=1;face.morphTargetInfluences=new Array(js.mn).fill(0);
 const B=Object.fromEntries(js.bones.map((x,i)=>[x[0],bs[i]]));const hipY=B.hips.position.y;const pose={};for(const n of['spine','chest','neck','head','hips','legL','shinL','legR','shinR'])pose[n]=B[n];
 // pose space has the arms hanging; the mesh is modelled as a T
 const A=1.49,D={L:new Q4().setFromEuler(new THREE.Euler(0,0,-A)),R:new Q4().setFromEuler(new THREE.Euler(0,0,A))},Di={L:D.L.clone().invert(),R:D.R.clone().invert()};const vb={};for(const s of'LR')for(const n of['arm','fore','hand'])vb[n+s]=pose[n+s]=new THREE.Object3D();
 const grip={};for(const s of'LR'){const e=new THREE.Object3D(),sg=s==='L'?1:-1;e.quaternion.copy(Di[s]);e.position.set(sg*.066,-.030,.012);B['hand'+s].add(e);grip[s]=e;}
 const b={...B,...pose,root,handL:grip.L,handR:grip.R};if(js.headK)B.head.scale.setScalar(js.headK);if(js.wide){B.hips.scale.set(1,1,1);}
 const sp=new Springs(js,B,g),mv=new Array(js.mn).fill(0);const fist={L:0,R:0};
 const r={g,mesh,line,face,mat:bm,lm,u,b,pose,B,js,k:hipY/.88,wp:[],fs:{eye:'',open:1,mouth:0},sp,fist,near:true};
 r.post=(dt,o)=>{for(const s of'LR'){const sg=s==='L'?1:-1;B['arm'+s].quaternion.copy(vb['arm'+s].quaternion).multiply(D[s]);B['fore'+s].quaternion.copy(Di[s]).multiply(vb['fore'+s].quaternion).multiply(D[s]);B['hand'+s].quaternion.copy(Di[s]).multiply(vb['hand'+s].quaternion).multiply(D[s]);
   const ar=vb['arm'+s].rotation;const lift=Math.max(0,-ar.x-.9)*.16;B['sh'+s].rotation.set(0,sg*-Math.min(.25,Math.max(0,-ar.x)*.10),sg*(lift+(o.br||0)*.035));
   const f=o.fist[s]*(o.fist[s]>.9?1.18:1)+(o.fq?(.05*Math.sin(o.t*.7+o.fq*9+sg)+.03*Math.sin(o.t*1.9+sg*2))*(o.fist[s]>.9?.2:1):0);B['fi1'+s].rotation.set(0,0,-sg*(.28+f*1.15));B['fi2'+s].rotation.set(0,0,-sg*(.34+f*1.35));B['th1'+s].rotation.set(sg*0,-sg*-(.15+f*.35),-sg*(.12+f*.45));B['th2'+s].rotation.set(0,sg*(.1+f*.6),0);
   const lx=B['leg'+s].rotation.x+B['shin'+s].rotation.x;B['foot'+s].rotation.x=o.tuck?.95:o.flat*Math.max(-.5,Math.min(.8,-lx));B['foot'+s].scale.setScalar(o.tuck?.01:1);B['shin'+s].scale.setScalar(o.tuck?.78:1);}
  for(const e of[B.eyeL,B.eyeR])if(e)e.rotation.set(-(o.ep||0)*.42,(o.ey||0)*.42,0);
  B.uchest.rotation.set(B.chest.rotation.x*.4,B.spine.rotation.y*.25,0);const lod=o.far&&m.bg2?m.bg2:m.bg;if(mesh.geometry!==lod){mesh.geometry=lod;line.geometry=lod;}
  if(r.pole){const w=r.w;w.quaternion.setFromUnitVectors(ZU,UPR);g.updateWorldMatrix(true,false);root.updateWorldMatrix(false,true);w.parent.getWorldQuaternion(q);q.invert();a.set(r.px||0,1,r.pz||0).normalize().applyQuaternion(q);q2.setFromUnitVectors(ZU,a);w.quaternion.slerp(q2,r.pole*.86);}
  if(o.sim){sp.lap=o.lap;sp.tuck=o.tuck;sp.run(dt,o.wind,o.t,o.yaw);}else sp.fresh=true;};
 r.paint=()=>{};r.express=(dt,emo,open,mouth,t)=>{wearU.value=G.quality>0&&!G.plain?1:0;const E=EM[emo]||EM[''];const e=1-Math.exp(-dt*14);for(let i=0;i<js.mn;i++){let v=E[i]||0;mv[i]+=(v-mv[i])*(dt?e:1);face.morphTargetInfluences[i]=mv[i];}const cl=(emo==='joy'?0:1-open);face.morphTargetInfluences[5]=Math.max(0,Math.min(1-mv[0],cl));const ph=(t*7|0)%3,mm=mouth*(emo==='wide'?.5:.85);face.morphTargetInfluences[7]=ph===0?mm:mm*.25;face.morphTargetInfluences[8]=ph===1?mm*.7:0;face.morphTargetInfluences[9]=ph===2?mm*.8:0;};
 r.dispose=()=>{m.bt.userData.n--;m.ft.userData.n--;bm.dispose();fm.dispose();lm.dispose();sk.dispose();r.wp.forEach(w=>w.userData.mats.forEach(m=>m.dispose()));};return r;}
