import {THREE,scene,G,rnd,clamp,lerp,post,part,rimColor,rimDir,cam} from './engine.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
let seed=1;const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const v=seed/2147483647;return b===undefined?v*a:a+v*(b-a);};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const toTex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
const hsl=(h,s,l)=>`hsl(${h},${s}%,${l}%)`;
const px=(x,c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a|0,b|0,w,h);};
// ---------- textures
const T={};
function mk(name,w,h,f){return T[name]||(T[name]=(()=>{const c=cv(w,h),x=c.getContext('2d');seed=name.length*977+w;f(x,w,h);return toTex(c,true);})());}
const wood=(n,h0,s,l)=>()=>mk('wood'+n,64,64,(x)=>{for(let i=0;i<4;i++){const b=l+R(-4,4);px(x,hsl(h0,s,b),0,i*16,64,16);for(let k=0;k<34;k++)px(x,hsl(h0+R(-4,4),s,b+R(-7,6)),R(64),i*16+R(1,15),R(4,18),1);px(x,hsl(h0,s,l*.42),0,i*16,64,1);px(x,hsl(h0,s,b+9),0,i*16+1,64,1);px(x,hsl(h0,s,l*.42),(i*27+9)%64,i*16,1,16);}});
const floorW=wood('a',22,46,27),darkW=wood('b',20,40,19),lightW=wood('c',30,48,40);
const stoneT=()=>mk('stone',64,64,(x)=>{px(x,'#3b3a40',0,0,64,64);for(let r=0;r<4;r++)for(let c=0;c<3;c++){const X=(c*22+(r%2)*11),l=R(42,60);for(const o of[0,-64]){px(x,hsl(38,10,l),X+o+1,r*16+1,20,14);px(x,hsl(40,14,l+10),X+o+1,r*16+1,20,2);px(x,hsl(36,10,l-14),X+o+1,r*16+13,20,2);for(let k=0;k<14;k++)px(x,hsl(38,10,l+R(-9,7)),X+o+2+R(17),r*16+3+R(9),2,1);}}});
const roofT=()=>mk('roof',64,64,(x)=>{px(x,'#2c130d',0,0,64,64);for(let r=0;r<8;r++)for(let c=0;c<9;c++){const X=c*8+(r%2)*4-4,l=R(26,42),h=R(8,18);px(x,hsl(h,56,l),X,r*8,7,7);px(x,hsl(h+4,60,l+13),X,r*8,7,1);px(x,hsl(h,55,l-12),X,r*8+5,7,2);if(R()<.1)px(x,hsl(80,30,30),X+1,r*8+2,4,2);}});
const roofB=()=>mk('roofb',64,64,(x)=>{px(x,'#101a2c',0,0,64,64);for(let r=0;r<8;r++)for(let c=0;c<9;c++){const X=c*8+(r%2)*4-4,l=R(26,40);px(x,hsl(4+R(8),62,l+6),X,r*8,7,7);px(x,hsl(10,66,l+18),X,r*8,7,1);px(x,hsl(0,60,l-10),X,r*8+5,7,2);}});
const barkT=()=>mk('bark',32,64,(x)=>{px(x,hsl(24,30,20),0,0,32,64);for(let i=0;i<190;i++)px(x,hsl(R(20,32),28,R(12,34)),R(32),R(64),1,R(3,12));});
const leafT=()=>mk('leaf',96,96,(x)=>{for(let i=0;i<520;i++){const a=R(6.28),r=Math.sqrt(R())*42,X=48+Math.cos(a)*r,Y=48+Math.sin(a)*r*.92,l=lerp(86,34,clamp((Y-6)/84,0,1))+R(-13,13);x.save();x.translate(X|0,Y|0);x.rotate(((R(4)|0)*Math.PI)/4);px(x,`hsl(0,0%,${l}%)`,-4,-2,8,4);px(x,`hsl(0,0%,${l+9}%)`,-3,-2,5,1);x.restore();}});
const grassT=()=>mk('tuft',32,32,(x)=>{for(let i=0;i<17;i++){const X=R(5,27),h=R(10,29),b=R(-5,5);for(let y=0;y<h;y++)px(x,`hsl(0,0%,${lerp(38,95,y/h)+R(-4,4)}%)`,X+b*(y/h)*(y/h),31-y,y<h*.6?2:1,1);}});
const flowerT=()=>mk('flower',32,32,(x)=>{for(let i=0;i<6;i++){const X=R(5,26)|0,h=R(9,24)|0;for(let y=0;y<h;y++)px(x,'#3f7d3a',X,31-y);const c=['#fff3f8','#ffd257','#ff8fb4','#b9a4ff'][R(4)|0];px(x,c,X-2,31-h,5,1);px(x,c,X,29-h,1,5);px(x,c,X-1,30-h,3,3);px(x,'#e09b20',X,31-h);}});
const plaster=(win)=>mk('pl'+win,96,96,(x)=>{px(x,'#b9a27c',0,0,96,96);for(let i=0;i<700;i++)px(x,hsl(R(32,42),R(22,36),R(50,68)),R(96),R(96),R(1,4),1);
  for(let r=0;r<12;r++)for(let c=0;c<9;c++)if(R()<.2){const l=R(44,58);px(x,hsl(34,16,l),c*11+(r%2)*5,r*8,9,6);px(x,hsl(34,16,l+8),c*11+(r%2)*5,r*8,9,1);}
  const bm=(a,b,w,h)=>{px(x,'#3a1d10',a,b,w,h);for(let k=0;k<w*h/9;k++)px(x,hsl(R(14,22),50,R(16,28)),a+R(w-1),b+R(h-1),w>h?3:1,w>h?1:3);px(x,'#6b3b20',a,b,w,1);px(x,'#1b0c07',a,b+h-1,w,1);};
  bm(0,0,96,7);bm(0,45,96,6);bm(0,89,96,7);bm(0,0,6,96);bm(90,0,6,96);bm(45,0,6,96);
  if(win){for(const a of[16,61]){px(x,'#2b150c',a-2,58,20,26);px(x,'#ffc76a',a,60,16,22);px(x,'#ffe7a8',a+1,61,6,9);px(x,'#2b150c',a+7,60,2,22);px(x,'#2b150c',a,70,16,2);}}});
const plasterE=()=>mk('plE',96,96,(x)=>{px(x,'#000',0,0,96,96);for(const a of[16,61]){px(x,'#ffb14a',a,60,16,22);px(x,'#ffd98a',a+1,61,6,9);px(x,'#000',a+7,60,2,22);px(x,'#000',a,70,16,2);}});
const whiteT=()=>mk('white',96,96,(x)=>{px(x,'#ddd6c8',0,0,96,96);for(let i=0;i<500;i++)px(x,hsl(R(30,44),R(10,20),R(76,90)),R(96),R(96),R(2,6),1);for(let i=0;i<16;i++)px(x,'#a99d8a',R(96),R(96),R(3,9),2);px(x,'#8f8474',0,86,96,10);for(let i=0;i<8;i++)px(x,'#b6ab9a',i*12+1,87,10,8);for(const a of[16,61]){px(x,'#6f4a2c',a-2,34,22,26);px(x,'#3c5f86',a,36,18,22);px(x,'#8fc1e6',a+1,37,7,9);px(x,'#e9e2d2',a+8,36,2,22);px(x,'#e9e2d2',a,46,18,2);px(x,'#9c3b2c',a-7,35,5,24);px(x,'#9c3b2c',a+20,35,5,24);px(x,'#4f8a3e',a-1,60,20,4);for(let k=0;k<7;k++)px(x,['#ff7a93','#ffd45e','#fff'][k%3],a+k*3,58+k%2,2,2);}});
const clothT=(a,b)=>mk('cl'+a+b,32,32,(x)=>{for(let i=0;i<4;i++){px(x,i%2?a:b,i*8,0,8,32);}for(let i=0;i<120;i++)px(x,'rgba(0,0,0,.08)',R(32),R(32),R(5),1);px(x,'rgba(0,0,0,.25)',0,28,32,4);});
const doorT=()=>mk('door',32,48,(x)=>{px(x,'#241009',0,0,32,48);for(let i=0;i<4;i++){px(x,hsl(20,50,24+i%2*4),2+i*7,2,6,46);for(let k=0;k<8;k++)px(x,hsl(18,45,R(16,32)),2+i*7+R(5),R(48),1,6);}px(x,'#8b7a50',2,10,28,3);px(x,'#8b7a50',2,34,28,3);px(x,'#f2c95e',24,24,3,4);});
// ---------- material batching
const matC=new Map();
export const mat=(tex,color=0xffffff,o={})=>{const k=(tex?tex.uuid:'')+color+JSON.stringify(o,(q,v)=>v&&v.isTexture?v.uuid:v);if(!matC.has(k)){const m=new THREE.MeshLambertMaterial({map:tex||null,color,...o});m.userData.keep=1;matC.set(k,m);}return matC.get(k);};
class Batch{constructor(g){this.g=g;this.m=new Map();}
  add(geo,m,x=0,y=0,z=0,ry=0,s=1,rx=0,rz=0){const q=geo.index?geo.toNonIndexed():geo.clone();const e=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),Array.isArray(s)?new THREE.Vector3(...s):new THREE.Vector3(s,s,s));q.applyMatrix4(e);for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(!this.m.has(m))this.m.set(m,[]);this.m.get(m).push(q);}
  box(w,h,d,m,x,y,z,ry=0,uv=1,rx=0,rz=0){const g=new THREE.BoxGeometry(w,h,d);if(uv){const u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++){const a=Math.abs(n.getX(i))>.5?d:w,b=Math.abs(n.getY(i))>.5?d:h;u.setXY(i,u.getX(i)*a*uv,u.getY(i)*b*uv);}}this.add(g,m,x,y+h/2,z,ry,1,rx,rz);}
  end(){for(const[m,l]of this.m){const g=mergeGeometries(l);l.forEach(q=>q.dispose());const k=new THREE.Mesh(g,m);k.castShadow=!m.userData.nocast;k.receiveShadow=true;this.g.add(k);}}}
// ---------- foliage
const windU={value:0};
const swayMat=(map,k)=>{const m=new THREE.MeshLambertMaterial({map,alphaTest:.45,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.wt=windU;s.vertexShader='uniform float wt;\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(wt*1.6+ip.x*.9+ip.z*.7)*${k}*(position.y+.5);transformed.y+=sin(wt*2.1+ip.x)*${k}*.4;\n#include <project_vertex>`);};m.customProgramCacheKey=()=>'sw'+k;return m;};
function instanced(geo,m,list,cast=true){const im=new THREE.InstancedMesh(geo,m,list.length);const o=new THREE.Object3D(),c=new THREE.Color();list.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(q[4]||0,q[5]||0,q[6]||0);Array.isArray(q[3])?o.scale.set(...q[3]):o.scale.setScalar(q[3]);o.updateMatrix();im.setMatrixAt(i,o.matrix);c.set(q[7]||0xffffff);im.setColorAt(i,c);});im.castShadow=cast;im.receiveShadow=true;im.frustumCulled=false;return im;}
const leafG=new THREE.PlaneGeometry(1,1);{const n=leafG.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,.8,.6);}
const tuftG=new THREE.PlaneGeometry(1,1);tuftG.translate(0,.5,0);{const n=tuftG.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,.1);}
class Flora{constructor(){this.l=[];this.t=[];this.g=[];this.f=[];}
  tree(x,z,s=1,pal=[96,34,30]){const h=R(1.5,2.1)*s;this.t.push([x,h/2,z,[.34*s,h,.34*s],0,R(6),R(-.05,.05)]);const n=15;for(let i=0;i<n;i++){const a=R(6.28),k=i/n,r=Math.sin((k*.75+.2)*Math.PI)*1.05*s*R(.55,1),y=h*.78+k*1.75*s;const l=pal[2]*(.55+k*.75)+R(-3,3);this.l.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r*.8,R(1.35,1.9)*s,-.35,R(-.5,.5),R(6.28),new THREE.Color().setHSL((pal[0]+R(-9,9)-k*10)/360,pal[1]/100,clamp(l,6,80)/100)]);}}
  tuft(x,z,s=.5,h=100,sa=.38,l=.3){this.g.push([x,0,z,[s,s*R(.7,1.2),s],-.25,R(-.4,.4),0,new THREE.Color().setHSL((h+R(-14,14))/360,sa,l*R(.75,1.25))]);}
  flower(x,z,s=.5){this.f.push([x,0,z,s,-.25,0,0]);}
  end(g){if(this.t.length)g.add(instanced(new THREE.CylinderGeometry(.55,.85,1,7),mat(barkT(),0xb59a86),this.t));
    if(this.l.length)g.add(instanced(leafG,this.lm||(this.lm=swayMat(leafT(),.05)),this.l));if(this.g.length)g.add(instanced(tuftG,swayMat(grassT(),.09),this.g,false));if(this.f.length)g.add(instanced(tuftG,swayMat(flowerT(),.08),this.f,false));}}
// ---------- ground painting
function ground(g,W,H,f,o={}){const S=32,c=cv(W*S,H*S),x=c.getContext('2d');f(x,W*S,H*S,S);const t=toTex(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(o.x||0,o.y||0,o.z||0);m.receiveShadow=true;g.add(m);return m;}
const noiseG=(()=>{const p=[];let s=7;for(let i=0;i<4096;i++){s=(s*16807)%2147483647;p.push(s/2147483647);}const n=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(i,j)=>p[((i&63)+(j&63)*64)];return lerp(lerp(q(X,Y),q(X+1,Y),a),lerp(q(X,Y+1),q(X+1,Y+1),a),b);};return(x,y)=>n(x,y)*.55+n(x*2.1+7,y*2.1)*.3+n(x*4.3,y*4.3+3)*.15;})();
function grass(x,W,H,h=100,s=32,l=26,v=9){const st=4;for(let j=0;j<H;j+=st)for(let i=0;i<W;i+=st){const n=noiseG(i/70,j/70);px(x,hsl(h+(n-.5)*34,s,l+(n-.5)*v*2+R(-2,2)),i,j,st,st);}for(let i=0;i<W*H/150;i++){const a=R(W),b=R(H),n=noiseG(a/70,b/70);px(x,hsl(h+R(-10,16),s+6,l+(n-.5)*v*2+R(-7,11)),a,b,1,R(2,5));}}
function pathDirt(x,W,H,inside,h=36,s=22,l=46){const st=2;for(let j=0;j<H;j+=st)for(let i=0;i<W;i+=st){const n=noiseG(i/22+40,j/22);const d=inside(i,j)+(n-.5)*26;if(d>0){const e=clamp(d/14,0,1);x.globalAlpha=.35+.65*e;px(x,hsl(h+(n-.5)*10,s,l*(.72+.28*e)+(n-.5)*12+R(-3,3)),i,j,st,st);x.globalAlpha=1;}}
  for(let i=0;i<W*H/900;i++){const a=R(W),b=R(H);if(inside(a,b)>8){const w=R(3,8);px(x,hsl(h,12,l-20),a,b+w*.5,w,2);px(x,hsl(h,14,l+R(2,16)),a,b,w,w*.6);px(x,hsl(h,14,l+22),a,b,w*.7,1);}}}
function cobble(x,X,Y,W,H,h=262,s=12,l=44,bw=22,bh=11){px(x,hsl(h,s+6,l*.36),X,Y,W,H);let r=0;for(let j=Y;j<Y+H;j+=bh,r++)for(let i=X-(r%2)*bw/2;i<X+W;i+=bw){const q=l+R(-8,8)+(noiseG(i/80,j/80)-.5)*18,hh=h+R(-16,16);const a=Math.max(X,i+1),w=Math.min(X+W,i+bw-1)-a;if(w<=0)continue;px(x,hsl(hh,s,q),a,j+1,w,bh-2);px(x,hsl(hh,s,q+13),a,j+1,w,1);px(x,hsl(hh,s,q-12),a,j+bh-3,w,2);for(let k=0;k<5;k++)px(x,hsl(hh,s,q+R(-7,7)),a+R(w-2),j+2+R(bh-5),2,1);}}
// ---------- props
const P={
 house(b,x,z,w,d,h,o={}){const wl=mat(o.white?whiteT():plaster(1),0xffffff,o.white?{}:{emissive:0xffffff,emissiveMap:plasterE(),emissiveIntensity:o.lit??.0});
   const g=new THREE.BoxGeometry(w,h,d);const u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++){const a=Math.abs(n.getX(i))>.5?d:w;u.setXY(i,u.getX(i)*Math.max(1,Math.round(a/3)),u.getY(i)*Math.max(1,Math.round(h/3)));}b.add(g,wl,x,h/2,z);
   const rh=o.rh??d*.55,sl=Math.hypot(d/2+.35,rh),an=Math.atan2(rh,d/2+.35);const rm=mat(o.white?roofB():roofT());
   for(const s of[-1,1])b.box(w+.7,.16,sl,rm,x,h+rh/2-.08,z+s*(d/4+.17),0,.5,s*an);
   const tri=new THREE.BufferGeometry();const X=w/2;tri.setAttribute('position',new THREE.Float32BufferAttribute([X,h,d/2,X,h,-d/2,X,h+rh,0,-X,h,-d/2,-X,h,d/2,-X,h+rh,0],3));tri.setAttribute('uv',new THREE.Float32BufferAttribute([0,.1,1,.1,.5,.4,0,.1,1,.1,.5,.4],2));tri.computeVertexNormals();b.add(tri,mat(o.white?whiteT():plaster(0)),x,0,z);
   if(o.chim!==0){b.box(.6,1.5,.6,mat(stoneT()),x+w*.28,h+rh*.35,z-d*.12,0,.5);}
   if(o.door!==0){const D=new THREE.PlaneGeometry(1.1,1.75);b.add(D,mat(doorT()),x+(o.dx||0),.9,z+d/2+.02);b.box(1.5,.18,.6,mat(stoneT()),x+(o.dx||0),0,z+d/2+.3,0,.5);b.box(1.6,.12,.7,rm,x+(o.dx||0),1.95,z+d/2+.3,0,.5,.3);}},
 tomb(b,x,z,s=1,ry=0){const m=mat(stoneT(),R()<.4?0x9aa79a:0xb4bab8);b.box(.95*s,.16,.6*s,m,x,0,z,ry,.6);b.box(.68*s,.62*s,.22,m,x,.16,z,ry,.6);const g=new THREE.CylinderGeometry(.34*s,.34*s,.22,12,1);b.add(g,m,x,.16+.62*s,z,ry,1,Math.PI/2);if(R()<.35){b.box(.1,.55*s,.1,m,x,.16+.9*s,z,ry);b.box(.4*s,.1,.1,m,x,.36+.95*s,z,ry);}},
 fence(b,x0,z0,x1,z1,m){m=m||mat(darkW(),0xc0a890);const d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(d/1.1)),a=-Math.atan2(z1-z0,x1-x0);for(let i=0;i<=n;i++){const t=i/n;b.box(.13,R(.75,.92),.13,m,lerp(x0,x1,t),0,lerp(z0,z1,t),a+R(-.1,.1),1,R(-.06,.06),R(-.06,.06));}for(const y of[.3,.6])b.box(d,.08,.06,m,(x0+x1)/2,y,(z0+z1)/2,a,1,0,R(-.02,.02));},
 barrel(b,x,z,s=1){const m=mat(lightW(),0xc09068);b.add(new THREE.CylinderGeometry(.34*s,.3*s,.75*s,10),m,x,.375*s,z);const r=mat(null,0x4c4a50);for(const y of[.18,.55])b.add(new THREE.CylinderGeometry(.36*s,.36*s,.05,10),r,x,y*s,z);},
 crate(b,x,z,s=.7,y=0,ry=0){b.box(s,s,s,mat(lightW()),x,y,z,ry,1.2);const e=mat(darkW());for(const q of[-1,1]){b.box(.07,s+.02,.07,e,x+q*s/2*Math.cos(ry),y,z+s/2,ry,0);b.box(s+.04,.07,.05,e,x,y+(q>0?s-.07:0),z+s/2,ry,0);}},
 lamp(b,x,z,L,o={}){const m=mat(null,0x2c2a34);b.box(.12,2.3,.12,m,x,0,z);b.box(.34,.08,.34,m,x,2.62,z);b.box(.22,.3,.22,mat(null,0xffdca0,{emissive:0xffb050,emissiveIntensity:o.off?.1:3.2}),x,2.3,z);if(!o.off&&L)L.push([x,2.4,z+.3,0xffb060,o.i??14,8]);},
 stall(b,x,z,c1='#b98a4e',c2='#a9783e'){const w=mat(darkW()),c=mat(clothT(c1,c2),0xffffff,{side:THREE.DoubleSide});for(const a of[-1.05,1.05])for(const q of[-.6,.6])b.box(.1,q<0?2.1:1.75,.1,w,x+a,0,z+q);b.box(2.6,.06,1.75,c,x,1.88,z,0,.5,.24);b.box(2.6,.22,.04,c,x,1.5,z+.86,0,.5);b.box(2.1,.75,.7,mat(lightW()),x,0,z+.25,0,1);
   const cols=[0xe8502e,0xf7a32b,0x7fb53a,0xf4d43c];for(let i=0;i<4;i++){const X=x-.78+i*.52;for(let k=0;k<9;k++)b.add(new THREE.IcosahedronGeometry(.095,0),mat(null,cols[i]),X+R(-.17,.17),.8+R(.1),z+.25+R(-.22,.22),R(3));}},
 basket(b,x,z,c){b.add(new THREE.CylinderGeometry(.34,.25,.35,10),mat(lightW(),0xd8a060),x,.175,z);for(let k=0;k<12;k++)b.add(new THREE.IcosahedronGeometry(.1,0),mat(null,c),x+R(-.2,.2),.36+R(.1),z+R(-.2,.2));},
 bench(b,x,z,ry=0){const m=mat(lightW());b.box(1.5,.09,.45,m,x,.4,z,ry);b.box(1.5,.35,.07,m,x-Math.sin(ry)*.2,.55,z-Math.cos(ry)*.2,ry);for(const s of[-.6,.6])b.box(.1,.4,.4,mat(null,0x3a3a44),x+Math.cos(ry)*s,0,z-Math.sin(ry)*s,ry,0);},
 rock(b,x,z,s=.5){b.add(new THREE.DodecahedronGeometry(s,0),mat(stoneT(),0x9a9a98),x,s*.35,z,R(6),[1,R(.6,.9),1]);},
 bed(b,x,z){const w=mat(lightW());b.box(1.7,.35,2.5,w,x,0,z);b.box(1.7,1,.14,w,x,0,z-1.25);b.box(1.5,.22,2.2,mat(null,0xf0e6d4),x,.35,z+.05);b.box(1.56,.2,1.4,mat(clothT('#e0b978','#d6aa66')),x,.42,z+.45,0,.6);b.box(1,.2,.5,mat(null,0xffffff),x,.55,z-.8);},
 table(b,x,z,w=2.4,d=1.6){const m=mat(lightW());b.box(w,.12,d,m,x,.78,z);for(const a of[-1,1])for(const q of[-1,1])b.box(.13,.78,.13,mat(darkW()),x+a*(w/2-.12),0,z+q*(d/2-.12));},
 chair(b,x,z,ry=0){const m=mat(lightW());b.box(.6,.08,.6,m,x,.45,z,ry);b.box(.6,.7,.08,m,x-Math.sin(ry)*.28,.5,z-Math.cos(ry)*.28,ry);for(const a of[-.22,.22])for(const q of[-.22,.22])b.box(.07,.45,.07,m,x+a,0,z+q);}
};
function water(g,x,z,w,h,c1=0x1d6fa0,c2=0x0a2c52,y=-.12){const m=new THREE.ShaderMaterial({uniforms:{t:windU,a:{value:new THREE.Color(c1)},b:{value:new THREE.Color(c2)},s:{value:1}},vertexShader:'varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 p;uniform float t,s;uniform vec3 a,b;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 q=floor(p.xz*14.)/14.;float w=n(q*1.3+vec2(t*.35,t*.2))+.5*n(q*3.1-vec2(t*.5,-t*.3));float v=w/1.5;vec3 c=mix(b,a,v);float g=smoothstep(.70,.74,n(q*vec2(1.2,4.)+vec2(t*.6,sin(t*.3)))*.7+v*.3);c+=vec3(.55,.8,.95)*g*.9;float sp=step(.985,h(floor(q*7.)+floor(t*3.)))*step(.55,v);c+=vec3(3.,2.7,2.)*sp;gl_FragColor=vec4(c*s,1.);}`});const k=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);k.rotation.x=-Math.PI/2;k.position.set(x,y,z);g.add(k);return k;}
function shaft(g,x,y,z,w,h,rz,c=0xffe2a8,i=.16,ry=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:windU,c:{value:new THREE.Color(c)},i:{value:i}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t,i;uniform vec3 c;void main(){float a=smoothstep(0.,.35,v.x)*smoothstep(1.,.65,v.x)*smoothstep(0.,.5,v.y)*(.6+.4*sin(v.x*17.+t*.4)*sin(v.x*31.-t*.3));gl_FragColor=vec4(c*a*i*3.,a);}'}));m.position.set(x,y,z);m.rotation.set(0,ry,rz);m.renderOrder=12;g.add(m);}
// ---------- moods
const MOOD={
 night:{hs:0x5a70c8,hg:0x2a2c50,hi:2.6,sc:0xa8bcff,si:3.2,sp:[-7,13,5],fog:0x0d1230,n:16,f:44,sat:1.05,con:1.1,tint:[.92,.98,1.16],rim:[.75,.95,1.7],rd:[-1.2,1.4],bloom:1.1,exp:1.45},
 dusk:{hs:0xd0acc4,hg:0x605060,hi:2.4,sc:0xffa860,si:3.2,sp:[-10,7,4],fog:0x6a4058,n:18,f:52,sat:1.12,con:1.08,tint:[1.08,.98,.98],rim:[1.9,1.0,.55],rd:[-1.3,1.2],bloom:1.05,exp:1.12},
 day:{hs:0xc8dcff,hg:0x5a5040,hi:1.45,sc:0xfff0d0,si:3.3,sp:[7,14,8],fog:0xa8c4dc,n:24,f:70,sat:1.12,con:1.05,tint:[1.03,1.01,.98],rim:[1.3,1.2,.95],rd:[1.2,1.4],bloom:.8,exp:1.05},
 gray:{hs:0xb0c0c4,hg:0x4a5048,hi:2,sc:0xdfe6d8,si:2.0,sp:[-5,14,6],fog:0x5d6d6c,n:12,f:40,sat:.92,con:1.08,tint:[.97,1.02,1.0],rim:[.95,1.15,1.15],rd:[-1.2,1.4],bloom:.95,exp:1.15},
 forest:{hs:0x98c0b0,hg:0x38402c,hi:1.9,sc:0xfff0b8,si:3.0,sp:[-6,13,3],fog:0x24443c,n:14,f:42,sat:1.12,con:1.1,tint:[1,1.03,.97],rim:[1.5,1.6,.9],rd:[-1.2,1.4],bloom:1.05,exp:1.12},
 indoor:{hs:0xa090b0,hg:0x584030,hi:1.9,sc:0xffdca8,si:2.1,sp:[-6,11,5],fog:0x070510,n:22,f:46,sat:1.08,con:1.08,tint:[1.05,1,.95],rim:[1.6,1.15,.7],rd:[-1.2,1.3],bloom:1.05,exp:1.15},
 indoorNight:{hs:0x5060a8,hg:0x2c2844,hi:2.1,sc:0x8fa6ff,si:1.8,sp:[-6,11,5],fog:0x04040c,n:22,f:46,sat:1.02,con:1.1,tint:[.96,.98,1.12],rim:[1.7,1.1,.6],rd:[1.2,1.3],bloom:1.2,exp:1.25},
 memory:{hs:0xfff0d8,hg:0x8a7048,hi:1.7,sc:0xffe0a8,si:2.8,sp:[8,10,-2],fog:0xf0d8a8,n:14,f:46,sat:.9,con:.96,tint:[1.08,1,.86],rim:[2,1.6,1],rd:[1.3,1.4],bloom:1.5,exp:1.1}
};
// ---------- maps: grid is w*h cells, world origin at its centre
const MAPS={
 house(g,b,F,L,o){const night=o.mood==='indoorNight';
  ground(g,15,11,(x,W,H,S)=>{for(let j=0;j<H;j+=16)for(let i=-((j/16%3)*30);i<W;i+=96){const l=R(20,29);px(x,hsl(20,44,l),i,j,95,15);for(let k=0;k<16;k++)px(x,hsl(R(16,24),44,l+R(-6,6)),i+R(80),j+R(14),R(5,18),1);px(x,hsl(22,46,l+9),i,j,95,1);}
   const cx=(4.5*S)|0,cy=(3.5*S)|0,cw=6*S,ch=4.4*S;px(x,'#142256',cx-6,cy-6,cw+12,ch+12);px(x,'#c9a24a',cx-3,cy-3,cw+6,ch+6);px(x,'#1f3f9a',cx,cy,cw,ch);for(let i=0;i<900;i++)px(x,hsl(224,60,R(26,42)),cx+R(cw),cy+R(ch),3,1);for(let i=0;i<cw;i+=16){px(x,'#7fd0c0',cx+i+4,cy+5,8,4);px(x,'#7fd0c0',cx+i+4,cy+ch-9,8,4);}for(let j=0;j<ch;j+=16){px(x,'#7fd0c0',cx+5,cy+j+4,4,8);px(x,'#7fd0c0',cx+cw-9,cy+j+4,4,8);}});
  const st=mat(stoneT(),0xe8d8bc),dw=mat(darkW());b.box(15,3,.3,st,0,0,-5.65,0,.5);for(const x of[-7.3,-3.6,0,3.6,7.3])b.box(.34,3.1,.4,dw,x,0,-5.5);b.box(15,.3,.45,dw,0,2.9,-5.5);b.box(15,.22,.36,dw,0,0,-5.48);b.box(.3,1.1,11.3,st,-7.65,0,0,0,.5);b.box(.3,1.1,11.3,st,7.65,0,0,0,.5);b.box(.36,.14,11.3,dw,-7.65,1.1,0);b.box(.36,.14,11.3,dw,7.65,1.1,0);
  const win=mat(null,night?0x9fc0ff:0xffe8b0,{emissive:night?0x5878d8:0xffc870,emissiveIntensity:night?1.2:2.4});for(const x of[-5.4,1.8,5.4]){b.box(1.3,1,.1,win,x,1.4,-5.48,0,0);b.box(1.5,.12,.2,dw,x,2.4,-5.45);b.box(1.5,.12,.2,dw,x,1.3,-5.45);b.box(.08,1.05,.16,dw,x,1.38,-5.42);}
  b.box(1.5,2.2,.16,dw,-1.8,0,-5.46);b.box(1.3,.08,.5,dw,-1.8,1.1,-5.3);
  P.bed(b,6,-3.6);P.bed(b,6,.6);P.table(b,0,.1,2.6,1.7);P.chair(b,-2.1,.1,Math.PI/2);P.chair(b,2.1,.1,-Math.PI/2);
  b.box(2,.85,.8,mat(lightW()),-6.3,0,-3.2);for(let i=0;i<4;i++)b.add(new THREE.CylinderGeometry(.08,.1,.34,7),mat(null,[0x3f8f5a,0x9c4a2c,0x4a68a8,0xd8c890][i]),-6.9+i*.36,1.02,-3.2);b.box(1.7,.08,.4,dw,-6,1.75,-5.35);for(let i=0;i<5;i++)b.box(.14,.34,.24,mat(null,[0x8c3a34,0x3a5a8c,0x4f7a44,0xb08a44,0x6a4a80][i]),-6.5+i*.17,1.83,-5.35);
  P.barrel(b,-6.7,4.2);P.crate(b,-5.8,4.5,.6);
  if(o.pendant){const p=new THREE.Mesh(new THREE.OctahedronGeometry(.14),new THREE.MeshBasicMaterial({color:new THREE.Color(1.2,3.4,1.8)}));p.position.set(.5,1.08,0);g.add(p);g.userData.pendant=p;const u=dt=>{p.rotation.y+=dt*1.4;p.position.y=1.08+Math.sin(G.time*2)*.04;if(p.visible&&Math.random()<dt*7)part({x:.5+rnd(-.2,.2),y:1.05,z:rnd(-.1,.1),vy:.5,l:1,s:.12,r:.4,gg:1.5,b:.7,k:0});};g.userData.up.push(u);}
  if(!night){for(const x of[-5.4,1.8,5.4])shaft(g,x+1.5,1.5,-3.2,1.6,5,.72,0xffd898,.13);}else for(const x of[1.8,5.4])shaft(g,x+1.4,1.5,-3.2,1.6,5,.7,0x86a4ff,.12);
  L.push([0,1.9,.2,0xffa04c,night?15:9,8]);b.add(new THREE.CylinderGeometry(.06,.08,.22,6),mat(null,0xfff2d8,{emissive:0xffa040,emissiveIntensity:2}),-.6,1.0,-.3);
  g.userData.amb='dust';return{w:15,h:11,block:[[6,5],[7,5],[8,5],[6,6],[7,6],[8,6],[13,1],[13,2],[13,3],[13,5],[13,6]],clamp:[2.4,1.6]};},
 cemetery(g,b,F,L,o){
  ground(g,44,34,(x,W,H)=>{grass(x,W,H,118,20,o.mood==='night'?21:24,8);pathDirt(x,W,H,(i,j)=>44-Math.abs(i-W/2+Math.sin(j/90)*9),46,20,50);});
  for(let z=-15;z<14;z+=2.3)for(const s of[-1,1]){const x=s*R(7.6,9.6);if(R()<.9)P.tomb(b,x-s*1.4,z,R(.85,1.15),R(-.12,.12));F.tree(x+s*R(1.2,3),z+R(-1,1),R(1,1.4),[112,30,24]);F.tree(x+s*R(4.5,8),z+R(-1,1),R(1.1,1.6),[120,26,18]);}
  P.tomb(b,-4.5,-2.5);P.tomb(b,4.5,-1.5);P.tomb(b,-4.5,2.5,1.1);P.tomb(b,3.5,-5.5,1.1);
  P.fence(b,-6.4,-14,-6.4,-6);P.fence(b,-6.4,-3,-6.4,1);P.fence(b,6.4,-10,6.4,-2);P.fence(b,6.4,1,6.4,8);P.fence(b,-6.4,4,-6.4,10);
  for(let i=0;i<420;i++){const x=R(-17,17),z=R(-15,13);if(Math.abs(x)>1.7)F.tuft(x,z,R(.25,.6),118,.24,.24);}
  P.lamp(b,-2.4,-6.5,L,{i:16});P.lamp(b,3.5,4.5,L,{i:16});g.userData.amb=o.mood==='night'?'wisp':'mist';return{w:12,h:12,block:[[1,3],[10,4],[1,8],[9,0],[9,10]],clamp:[2,3.5]};},
 hill(g,b,F,L,o){
  ground(g,44,34,(x,W,H)=>{grass(x,W,H,104,30,o.mood==='night'||o.mood==='dusk'?24:28,9);pathDirt(x,W,H,(i,j)=>36-Math.abs(i-W/2-Math.sin(j/110)*20)-(j<W*.24?100:0));});
  const st=mat(stoneT(),0xb8b09a);const gm=mat(null,0x4d6a34);
  b.box(18,1.3,9,mat(null,0x567238),0,0,-11.6,0,0);b.box(18.1,1.05,.3,st,0,0,-7.05,0,.5);for(let i=0;i<4;i++)b.box(2.6,.325*(i+1),.5,st,0,0,-5.35-i*.45+0,0,.5);
  const b2={add:(ge,m,x,y,z,...r)=>b.add(ge,m,x,y+1.3,z,...r),box:(w,h,d,m,x,y,z,...r)=>b.box(w,h,d,m,x,y+1.3,z,...r)};P.house(b2,0,-10.8,7,4.2,2.7,{lit:o.mood==='day'?.2:2.2,dx:0});P.fence(b2,-8.6,-7.4,-2.2,-7.4);P.fence(b2,2.2,-7.4,8.6,-7.4);P.barrel(b2,4.4,-8.2);P.barrel(b2,5.1,-8.4,.9);
  if(o.mood!=='day'){L.push([0,3.1,-7.6,0xffa858,26,11]);}
  for(let i=0;i<34;i++){const s=i%2?1:-1,x=s*R(8.4,18),z=R(-15,13);F.tree(x,z,R(1,1.5),[104,38,o.mood==='day'?34:27]);}
  for(let i=0;i<8;i++)F.tree(R(-18,18),R(-17,-14.5),R(1.3,1.7),[108,36,26]);
  for(let i=0;i<480;i++){const x=R(-17,17),z=R(-6.6,13);if(Math.abs(x)>1.8)F.tuft(x,z,R(.25,.6),102,.4,.3);}for(let i=0;i<70;i++){const x=R(-9,9);if(Math.abs(x)>1.9)F.flower(x,R(-6,9),R(.35,.55));}
  P.rock(b,-5.6,-3.4,.6);P.rock(b,5.5,2.4,.5);P.rock(b,-5.4,3.6,.45);g.userData.amb=o.mood==='day'?'leaf':'firefly';return{w:12,h:11,block:[[0,2],[11,7],[0,9]],clamp:[2,3]};},
 market(g,b,F,L,o){
  ground(g,44,34,(x,W,H)=>{cobble(x,0,0,W,H,264,13,42);});
  P.house(b,-8.6,-7.6,5.4,4.4,3.2,{lit:.5});P.house(b,-2.6,-8.6,5,4,3.8,{lit:.5,dx:-1});P.house(b,3.4,-8,5.4,4.2,3.1,{lit:.5,dx:1});P.house(b,9.6,-8.4,5.6,4.4,3.7,{lit:.5});
  for(const s of[-1,1]){P.house(b,s*12.6,-1.4,4.4,5.4,3,{lit:.5,door:0});P.house(b,s*13,5.4,4.6,5.2,3.3,{lit:.5,door:0});}
  P.stall(b,-5,-4.6);P.stall(b,2.2,-4.8,'#c25a44','#e6d3a8');P.stall(b,7,-4.4,'#4a78b0','#e6d9b4');
  P.basket(b,-3.3,-3.9,0xf09a30);P.basket(b,-6.8,-3.8,0xd8402c);P.basket(b,4.2,-4,0x7fb53a);P.basket(b,8.9,-3.6,0xf4c43c);P.barrel(b,-8.2,-4.4);P.barrel(b,-8.9,-3.9);P.crate(b,9.8,-4.6);P.crate(b,9.9,-4.6,.5,.7,.3);P.crate(b,-10,1,.8);P.barrel(b,10,3.4);P.crate(b,10,4.4,.7);
  P.lamp(b,-10,-2.6,null,{off:1});P.lamp(b,10.1,-1.6,null,{off:1});for(const x of[-9.9,10.2])for(let i=0;i<5;i++)F.flower(x+R(-.3,.3),R(5,8),.55);
  shaft(g,-4,3,-1,3,12,.6,0xfff0c8,.07);shaft(g,5,3,1,4,12,.6,0xfff0c8,.06);g.userData.amb='leaf';return{w:16,h:10,block:[],clamp:[4,2.6]};},
 street(g,b,F,L,o){
  ground(g,44,38,(x,W,H,S)=>{cobble(x,0,0,W,H,16,30,34,26,12);cobble(x,W/2-S*2.6,0,S*5.2,H,40,8,52,28,14);});
  for(const s of[-1,1])for(let z=-15;z<14;z+=6){P.house(b,s*(s<0?9.4:9.2),z+(s<0?0:2),5,5,3+R(.8),{lit:.4,door:0});}
  for(let z=-14;z<14;z+=4.6)for(const s of[-1,1]){F.tree(s*4.8,z,R(.85,1.05),[104,48,36]);b.box(1.2,.25,1.2,mat(stoneT()),s*4.8,0,z,0,.6);}
  for(const z of[-9,0,9])for(const s of[-1,1]){P.lamp(b,s*3.2,z+1.9,null,{off:1});}P.bench(b,-5.4,1.8,Math.PI/2);P.bench(b,5.4,-2.8,-Math.PI/2);
  shaft(g,-1,3,0,4,14,.5,0xffe8c0,.08);g.userData.amb='leaf';return{w:10,h:16,block:[],clamp:[1.5,6]};},
 harbor(g,b,F,L,o){
  ground(g,44,14,(x,W,H)=>{cobble(x,0,0,W,H,34,12,50,26,13);},{z:8.4});
  ground(g,44,4.8,(x,W,H)=>{for(let i=0;i<W;i+=14){const l=R(34,44);px(x,hsl(28,34,l),i,0,13,H);px(x,hsl(28,34,l*.4),i+13,0,1,H);px(x,hsl(28,38,l+9),i,0,1,H);for(let k=0;k<22;k++)px(x,hsl(28,30,l+R(-8,6)),i+R(12),R(H),1,R(4,16));px(x,'#2a1a10',i+5,6,2,2);px(x,'#2a1a10',i+5,H-8,2,2);}},{z:-1,y:.01});
  water(g,0,-22,90,37.2,0x2a86b8,0x0c3a68,-.55);const dw=mat(darkW()),lw=mat(lightW());b.box(44,.55,.25,dw,0,-.55,-3.45);
  for(let x=-19.6;x<=20;x+=2.8){b.box(.3,1.5,.3,dw,x,-.85,-3.3);b.box(.38,.1,.38,mat(null,0xb0a078),x,.65,-3.3);if(x<18)b.box(2.8,.05,.05,mat(null,0xc8b080),x+1.4,.42,-3.3);}
  // ship moored behind the quay
  const hull=mat(floorW(),0xd09a6c),X=o.ship??5.4,Z=-7.6;const s=new THREE.Shape();s.moveTo(-5.2,2.3);s.lineTo(-4.3,-.8);s.lineTo(4,-.8);s.lineTo(6.2,2.6);s.lineTo(4.2,2);s.lineTo(-3,1.8);s.lineTo(-5.2,2.3);const eg=new THREE.ExtrudeGeometry(s,{depth:2.6,bevelEnabled:false});const u=eg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.35,u.getY(i)*.5);b.add(eg,hull,X,0,Z);
  b.box(9.6,.16,.12,mat(null,0xe8c060),X-.1,1.5,Z+2.66,0,0);b.box(9.2,.14,.1,mat(null,0x8c2c2c),X-.1,1,Z+2.66,0,0);for(let i=0;i<5;i++)b.box(.4,.4,.06,mat(null,0x1a1010),X-3+i*1.5,.35,Z+2.66,0,0);b.box(8,.14,2.3,lw,X-.2,1.7,Z+1.3);b.box(2.4,1.4,2.2,hull,X-3.4,1.8,Z+1.3,0,.5);b.box(2.7,.14,2.5,lw,X-3.4,3.2,Z+1.3);
  const cl=mat(clothT('#f6efe0','#e9dcc4'),0xffffff,{side:THREE.DoubleSide});for(const[mx,mh,sw]of[[X-.6,8.4,4.4],[X+2.6,7,3.4]]){b.box(.24,mh,.24,dw,mx,1.6,Z+1.3);b.box(sw+.4,.15,.15,dw,mx,mh+.6,Z+1.5);b.box(sw+.4,.13,.13,dw,mx,mh-3,Z+1.6);const sg=new THREE.PlaneGeometry(sw,3.5,8,6);const p=sg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.cos(p.getX(i)/sw*3)*Math.cos(p.getY(i)/3.5*2.6)*.7);sg.computeVertexNormals();b.add(sg,cl,mx,mh-1.15,Z+1.75);}b.box(1.1,.6,.03,mat(null,0xc03a3a),X-.05,9.8,Z+1.3,0,0);
  b.box(1.4,.1,3.4,lw,X+.6,.85,-4.2,0,1,.42);
  P.house(b,-12.4,3.4,4.6,5.4,3.1,{white:1,door:0});P.house(b,-12.8,10,4.6,5.4,3.5,{white:1,door:0});P.house(b,12.6,4.4,4.6,5.4,3.3,{white:1,door:0});P.house(b,12.8,11,4.6,5.4,3.1,{white:1,door:0});
  P.crate(b,-9,-2.2,.9);P.crate(b,-8.1,-2.4,.7);P.crate(b,-8.8,-2.2,.6,.9,.3);P.barrel(b,9.2,-2.2);P.barrel(b,9.9,-1.8);P.barrel(b,9.1,5.2);P.crate(b,-9.3,5.6,.8);P.lamp(b,-6.6,-2.9,null,{off:1});P.lamp(b,8.6,-2.9,null,{off:1});P.rock(b,-15,-6.4,1.4);P.rock(b,-17,-9,2);
  g.userData.amb='sea';return{w:16,h:8,block:[],oz:1.8,clamp:[4,2]};},
 plaza(g,b,F,L,o){
  ground(g,44,36,(x,W,H,S)=>{cobble(x,0,0,W,H,38,10,64,20,11);const cx=W/2,cy=H/2-S*.5;for(let r=6.4*S;r>0;r-=11){x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();const q=(r/11|0)%4;px(x,q===0?'#a8645a':hsl(38,14,60+q*3),cx-r,cy-r,r*2,r*2);x.restore();}for(let a=0;a<48;a++){x.save();x.translate(cx,cy);x.rotate(a*Math.PI/24);px(x,'rgba(60,40,40,.28)',S*1.5,0,S*4.9,1.5);x.restore();}});
  const st=mat(stoneT(),0xe8e4e0);b.add(new THREE.CylinderGeometry(1.9,2.05,.55,24,1,true),mat(stoneT(),0xe8e4e0,{side:THREE.DoubleSide}),0,.275,-.5);b.add(new THREE.TorusGeometry(1.95,.13,6,24),st,0,.55,-.5,0,1,Math.PI/2);b.add(new THREE.CylinderGeometry(.22,.34,1.5,10),st,0,.75,-.5);b.add(new THREE.CylinderGeometry(.85,.25,.3,16),st,0,1.55,-.5);b.add(new THREE.CylinderGeometry(.1,.16,.6,8),st,0,1.95,-.5);
  const w=water(g,0,-.5,3.8,3.8,0x5fb8e0,0x2a6ea8,.42);w.geometry.dispose();w.geometry=new THREE.CircleGeometry(1.88,24);
  g.userData.up.push(dt=>{for(let i=0;i<2;i++){if(Math.random()<dt*46){const a=rnd(6.28);part({x:0,y:2.2,z:-.5,vx:Math.cos(a)*1.1,vy:2.4,vz:Math.sin(a)*1.1,g:6.5,l:1,s:.12,r:.55,gg:.85,b:1.15,k:0});}}});
  for(const[x,z]of[[-9.4,-8],[9.4,-8],[-10.2,7],[10.2,7]])P.house(b,x,z,7,5,3.4,{white:1});P.house(b,-3.2+0,-13,5,4,3.2,{white:1});P.house(b,4.4,-13.4,5,4,3.8,{white:1});
  for(const s of[-1,1]){P.bench(b,s*3.9,-.5,-s*Math.PI/2);P.lamp(b,s*4.8,-4.4,o.mood==='dusk'?L:null,{off:o.mood!=='dusk'});F.tree(s*5.6,-4.8,1.05,[106,46,38]);F.tree(s*6,4.4,1.1,[100,46,38]);b.box(1.6,.4,1.6,st,s*5.6,0,-4.8,0,.5);for(let i=0;i<10;i++)F.flower(s*6+R(-1.1,1.1),4.4+R(-.9,.9),.5);}
  g.userData.amb='leaf';return{w:12,h:10,block:[],clamp:[2.5,2]};},
 forest(g,b,F,L,o){
  ground(g,48,34,(x,W,H)=>{grass(x,W,H,102,36,22,10);pathDirt(x,W,H,(i,j)=>36-Math.abs(j-H/2-Math.sin(i/120)*26),34,26,34);});
  for(let i=0;i<30;i++){const x=R(-20,20);F.tree(x,R(-7,-6)-R(R(7)),R(1.3,2),[100,42,28]);}for(let i=0;i<9;i++)F.tree(R(-20,20),R(9.5,13),R(1.1,1.5),[104,40,16]);for(const s of[-1,1])for(let i=0;i<9;i++)F.tree(s*R(9.8,17),R(-6,8),R(1.2,1.7),[98,42,24]);
  for(let i=0;i<620;i++)F.tuft(R(-18,18),R(-8,10),R(.28,.75),98,.45,.26);for(let i=0;i<70;i++)F.flower(R(-10,10),R(-5.6,6),R(.35,.55));
  for(const[x,z]of[[-4.5,-3.5],[2.5,2.5],[5.5,-2.5]]){P.rock(b,x,z,.55);P.rock(b,x+.4,z+.2,.35);}
  b.add(new THREE.CylinderGeometry(.42,.5,2.6,9),mat(barkT()),-6,.42,3.9,.3,1,0,Math.PI/2);
  for(const x of[-9,-3,3,9])shaft(g,x+2,4.2,-2,3.2,13,.5,0xe8ffb0,.11);g.userData.amb='pollen';return{w:16,h:10,block:[[3,1],[10,7],[13,2]],clamp:[4,2]};},
 mountain(g,b,F,L,o){
  ground(g,48,34,(x,W,H)=>{grass(x,W,H,66,36,42,8);pathDirt(x,W,H,(i,j)=>30-Math.abs(j-H/2-20-Math.sin(i/140)*24),38,32,58);});
  for(let i=0;i<9;i++){const s=R(4,8);b.add(new THREE.ConeGeometry(s,s*1.5,5),mat(stoneT(),0xc8b090),R(-24,24),s*.5-1,R(-17,-13),R(6));}
  F.tree(-4.4,-3,1.9,[50,48,44]);F.tree(7,-5,1.5,[44,50,46]);F.tree(-10,-5,1.7,[56,44,42]);F.tree(11,2,1.4,[48,46,44]);
  for(let i=0;i<620;i++)F.tuft(R(-16,16),R(-9,9),R(.3,.8),58,.5,.5);for(let i=0;i<130;i++)F.flower(R(-12,12),R(-7,7),R(.35,.6));P.rock(b,4,-3,.9);P.rock(b,5.1,-2.6,.5);
  shaft(g,3,4,-1,6,14,-.5,0xffe8b0,.2);shaft(g,-5,4,-1,4,14,-.5,0xffe8b0,.16);g.userData.amb='petal';return{w:12,h:8,block:[],clamp:[2,1.5]};},
 cabin(g,b,F,L,o){
  ground(g,9,7,(x,W,H)=>{for(let j=0;j<H;j+=14)for(let i=-((j/14%2)*40);i<W;i+=90){const l=R(24,32);px(x,hsl(26,44,l),i,j,89,13);for(let k=0;k<14;k++)px(x,hsl(26,40,l+R(-6,6)),i+R(76),j+R(12),R(5,16),1);px(x,hsl(28,46,l+9),i,j,89,1);}});
  const wm=mat(floorW(),0xb89878),dw=mat(darkW());b.box(9,2.8,.25,wm,0,0,-3.6,0,.5);for(const x of[-4.4,-1.6,1.6,4.4])b.box(.26,2.9,.36,dw,x,0,-3.5);b.box(9,.26,.4,dw,0,2.7,-3.5);for(const s of[-1,1]){b.box(.25,1,7,wm,s*4.6,0,0,0,.5);b.box(.32,.14,7,dw,s*4.6,1,0);}
  const gl=mat(null,0x88b0ff,{emissive:0x4a70d8,emissiveIntensity:1.5});for(const x of[-3,3]){b.add(new THREE.CylinderGeometry(.48,.48,.1,18),gl,x,1.75,-3.42,0,1,Math.PI/2);b.add(new THREE.TorusGeometry(.5,.09,6,18),mat(null,0xc89a4c),x,1.75,-3.38);}b.add(new THREE.PlaneGeometry(1.2,2),mat(doorT()),0,1,-3.46);
  P.bed(b,-3.2,-1.6);P.table(b,3,-1.6,1.6,1);P.chair(b,3,-.4,Math.PI);P.crate(b,3.8,2.5,.8);P.barrel(b,-3.8,2.6);b.box(.1,.3,.1,mat(null,0xffe0a0,{emissive:0xffa040,emissiveIntensity:3}),3,.9,-1.6);L.push([2.4,1.7,-.8,0xffa050,17,8]);shaft(g,-2,1.2,-1.6,1.1,4.6,.6,0x86a4ff,.16);shaft(g,4,1.2,-1.6,1.1,4.6,.6,0x86a4ff,.1);
  g.userData.up.push(()=>{cam.yaw=Math.sin(G.time*.7)*.018;});g.userData.amb='dust';return{w:9,h:7,block:[],clamp:[1,.8]};}
};
export let map=null;let cur=null,lights=[];
const hemi=new THREE.HemisphereLight(),sun=new THREE.DirectionalLight();let ptl=[];
export function initWorld(){scene.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=-15;c.right=15;c.top=14;c.bottom=-14;c.near=1;c.far=50;sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;sun.shadow.radius=2;for(let i=0;i<2;i++){const l=new THREE.PointLight(0xffffff,0,8,1.4);scene.add(l);ptl.push(l);}
  G.updaters.add(dt=>{windU.value+=dt;if(cur){for(const u of cur.userData.up)u(dt);ambient(cur.userData.amb,dt);}lights.forEach((q,i)=>{if(ptl[i])ptl[i].intensity=q[4]*(1+Math.sin(G.time*9+i*3)*.05+Math.sin(G.time*23+i)*.03);});
   const sp=map?map.mood.sp:[5,12,5];sun.position.set(cam.x+sp[0],sp[1],cam.z+sp[2]);sun.target.position.set(cam.x,0,cam.z);sun.target.updateMatrixWorld();});}
function ambient(k,dt){const X=cam.x+rnd(-9,9),Z=cam.z+rnd(-6,6);const c=(r,f)=>{if(Math.random()<dt*r)part(f());};
  if(k==='dust')c(7,()=>({x:X*.7,y:rnd(.5,3),z:Z*.7,vx:rnd(-.15,.15),vy:rnd(-.06,.1),l:5,s:.07,r:1.2,gg:.95,b:.6,a:.7,fi:1}));
  else if(k==='wisp'){c(5,()=>({x:X,y:rnd(.3,2),z:Z,vy:.25,l:4,s:.2,s1:.1,r:.35,gg:.9,b:1.7,a:.75,fi:1,w:rnd(6),tw:1}));c(3,()=>({x:X,y:.4,z:Z,vx:.35,l:7,s:4,s1:6,r:.3,gg:.4,b:.6,a:.06,k:2,fi:1}));}
  else if(k==='mist'){c(3.4,()=>({x:X,y:.5,z:Z,vx:.4,l:7,s:4,s1:6.5,r:.62,gg:.7,b:.7,a:.08,k:2,fi:1}));c(2.4,()=>({x:X,y:4,z:Z,vx:.7,vy:-.6,l:6,s:.13,r:.3,gg:.36,b:.14,k:4,w:rnd(6)}));}
  else if(k==='firefly')c(6,()=>({x:X,y:rnd(.3,1.8),z:Z,vy:rnd(-.1,.2),l:4,s:.17,r:1.2,gg:1.5,b:.35,fi:1,w:rnd(6),tw:1}));
  else if(k==='leaf')c(1.9,()=>({x:X-3,y:4.5,z:Z,vx:1.1,vy:-.7,l:6,s:.15,r:.45,gg:.55,b:.12,k:4,w:rnd(6)}));
  else if(k==='pollen')c(9,()=>({x:X,y:rnd(.3,3.4),z:Z,vx:.12,vy:.1,l:5,s:.09,r:1.2,gg:1.4,b:.6,a:.8,fi:1,w:rnd(6),tw:1}));
  else if(k==='petal')c(9,()=>({x:X-3,y:rnd(2,5),z:Z,vx:1.3,vy:-.5,l:6,s:.14,r:1.05,gg:.7,b:.55,k:4,w:rnd(6),fi:1}));
  else if(k==='sea')c(5,()=>({x:X,y:rnd(.1,.5),z:rnd(-13,-4),vy:.2,l:1.6,s:.12,r:1.2,gg:1.3,b:1.4,k:3,fi:1}));}
export function setMood(n){const m=MOOD[n];hemi.color.set(m.hs);hemi.groundColor.set(m.hg);hemi.intensity=m.hi;sun.color.set(m.sc);sun.intensity=m.si;scene.background=new THREE.Color(m.fog);scene.fog=new THREE.Fog(m.fog,m.n+4,m.f);Object.assign(post,{sat:m.sat,contrast:m.con,bloom:m.bloom,exposure:m.exp});post.tint.setRGB(...m.tint);rimColor.setRGB(...m.rim);rimDir.set(...m.rd);if(map)map.mood=m;return m;}
export function loadMap(name,o={}){
  if(cur){scene.remove(cur);cur.traverse(q=>{if(q.geometry)q.geometry.dispose();const m=q.material;if(m&&!m.userData.keep){if(m.map&&!Object.values(T).includes(m.map))m.map.dispose();m.dispose();}if(q.isInstancedMesh)q.dispose();});}
  seed=name.length*131+17;const g=new THREE.Group();g.userData={up:[],amb:null};const b=new Batch(g),F=new Flora(),L=[];o.mood=o.mood||'day';
  const m=MAPS[name](g,b,F,L,o);b.end();F.end(g);scene.add(g);cur=g;map={name,group:g,oz:0,...m};setMood(o.mood);
  lights=L.slice(0,2);ptl.forEach((l,i)=>{const q=L[i];l.intensity=0;if(q){l.position.set(q[0],q[1],q[2]);l.color.set(q[3]);l.distance=q[5];}});
  cam.yaw=0;return map;}
export const cell=(cx,cz)=>[cx-map.w/2+.5,cz-map.h/2+.5+map.oz];
export const toCell=(x,z)=>[Math.floor(x+map.w/2),Math.floor(z-map.oz+map.h/2)];
