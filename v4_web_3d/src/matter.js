// What a finely built place is made of. Every surface is worked out from one small cube of noise kept on the graphics chip, so wood, stone and wool
// carry their detail without a single picture to download: colour, height (which bends the light) and how polished it is.
import * as THREE from 'three';
import {gi} from './gi.js';
import {G} from './engine.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const S=64;
export const noise3=(()=>{let s=20031;const d=new Uint16Array(S*S*S),f=new Float32Array(S*S*S);for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;f[i]=s/2147483647;d[i]=THREE.DataUtils.toHalfFloat(f[i]);}const t=new THREE.Data3DTexture(d,S,S,S);t.format=THREE.RedFormat;t.type=THREE.HalfFloatType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;
 const at=(x,y,z)=>f[((z&63)*S+(y&63))*S+(x&63)];t.js=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),q=v=>v*v*(3-2*v),a=q(x-X),b=q(y-Y),c=q(z-Z),l=(p,r,k)=>p+(r-p)*k;return l(l(l(at(X,Y,Z),at(X+1,Y,Z),a),l(at(X,Y+1,Z),at(X+1,Y+1,Z),a),b),l(l(at(X,Y,Z+1),at(X+1,Y,Z+1),a),l(at(X,Y+1,Z+1),at(X+1,Y+1,Z+1),a),b),c);};return t;})();
export const noise=noise3.js;
export const nU={nT:{value:noise3}},tM={value:0};
// n3(p,l): value noise, one fetch, already smoothed by distance when l (the level) is given
export const N3=`uniform highp sampler3D nT;float n3l(vec3 p,float l){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(nT,(i+f+.5)/64.,l).r;}float n3(vec3 p){return n3l(p,0.);}\n`;
// kinds
export const K={plain:0,stone:2,clay:3,log:4,wool:5,fur:6,iron:7,snow:8,floor:9,end:10,leather:11,dressed:12,wood:1,far:13,hull:14,gilt:15};
const SURF=`varying vec4 vL;varying vec3 vMW;float mR=.85,mM=0.,mG=0.,mFw;
float q3(vec3 p,float f){return n3l(p,max(0.,log2(f*mFw*2.6+1e-6)));}
float wv(float x,float f){return (sin(x*f)*.5)*smoothstep(1.6,.5,mFw*f);}
vec2 mFur(vec3 p){/* hairs lie along the hide, a little tousled */vec2 q=vec2(p.x,p.y+p.z);q.y+=(q3(vec3(q*2.2,3.),2.2)-.5)*.16+(q3(vec3(q*7.,5.),7.)-.5)*.05;return vec2(q3(vec3(q.x*11.,q.y*130.,1.),130.),q3(vec3(q.x*6.,q.y*34.,2.),34.));}
float mH(vec3 p,int k){
 if(k==1||k==9){float w=q3(vec3(p.x*.45,p.yz*3.),3.)*1.6,r=length(p.yz*vec2(1.,1.4)+vec2(w*.10,3.1+w*.06));float a=q3(vec3(p.x*.55,r*34.+w*1.4,1.),34.),b=q3(vec3(p.x*2.6+9.,p.yz*95.),95.);float s=smoothstep(.10,.0,abs(q3(vec3(p.x*.7,p.yz*9.+4.),9.)-.5))*.5;return (a*.6+b*.4-s*.35)*.0030;}
 if(k==4){vec2 e=normalize(p.yz+1e-5);float w=q3(vec3(p.x*.5,e*1.3),3.);float s=q3(vec3(p.x*1.3+w,e*14.+w*2.),70.),f=q3(vec3(p.x*4.,e*44.+w*4.),210.);float c=smoothstep(.030,.0,abs(q3(vec3(p.x*.30,e*2.2+w*.4),8.)-.5))*smoothstep(.42,.6,q3(vec3(p.x*.9,e*1.1+5.),4.));return s*.0055+f*.0022-c*.016+w*.004;}
 if(k==10){float r=length(p.yz),a=atan(p.y,p.z),w=q3(vec3(p.yz*9.,2.),9.);float c=smoothstep(.10,.0,abs(fract(a*1.114+w*.10)-.5)*r*9.)*step(.3,q3(vec3(floor(a*1.114),3.,9.),1.));return (sin(r*330.+w*6.)*.5*smoothstep(1.4,.4,mFw*330.))*.0008-c*.006;}
 if(k==2){return (q3(p*5.,5.)*.52+q3(p*13.,13.)*.27+q3(p*34.,34.)*.14+q3(p*83.,83.)*.07)*.030;}
 if(k==3){return (q3(p*8.,8.)*.5+q3(p*27.,27.)*.32+q3(p*90.,90.)*.18)*.016;}
 if(k==5){float f=q3(vec3(p.x*190.,p.y*190.,p.z*190.),190.);return (wv(p.x,1100.)*wv(p.y,1100.)*4.+wv(p.x+p.y,620.)*.5)*.00026+f*.00050+q3(p*14.,14.)*.0045;}
 if(k==6){vec2 h=mFur(p);return h.x*.012+h.y*.020;}
 if(k==7){return q3(p*46.,46.)*.0022+q3(p*12.,12.)*.003;}
 if(k==8){return q3(p*9.,9.)*.012+q3(p*31.,31.)*.0022;}
 if(k==11){return q3(p*120.,120.)*.0010+q3(p*30.,30.)*.0026;}
 if(k==14){vec2 q=vec2(p.x*.42,p.y/.165);float r0=floor(q.y),e=min(fract(q.y),1.-fract(q.y))*.165,j=abs(fract(q.x+r0*.37+q3(vec3(r0,3.,1.),0.))-.5)/.42;return -smoothstep(.016,.0,e)*.014*smoothstep(.06,.012,mFw)-smoothstep(.014,.0,j)*.010*smoothstep(.06,.012,mFw)+q3(vec3(p.x*1.3,p.y*46.,r0),46.)*.0024;}
 if(k==15){return q3(p*30.,30.)*.0020+q3(p*9.,9.)*.004;}
 if(k==13){return q3(p*1.7,1.7)*.16+q3(p*5.,5.)*.07;}
 if(k==12){return q3(p*9.,9.)*.0050+q3(p*40.,40.)*.0016+q3(p*130.,130.)*.0006;}
 return q3(p*24.,24.)*.0024+q3(p*90.,90.)*.0006;}
void matter(inout vec3 c){int k=int(vL.w+.5);vec3 p=vL.xyz;vec3 fw=max(abs(dFdx(p)),abs(dFdy(p)));mFw=max(fw.x*(k==1||k==9||k==4?.15:1.),max(fw.y,fw.z));
 if(k==1||k==9){float g=mH(p,k)/.0030,b=q3(vec3(p.x*.9,p.yz*2.+5.),2.);c*=.66+.60*clamp(g,0.,1.);c=mix(c,c*vec3(.62,.54,.50),smoothstep(.32,.10,g)*.6);c*=.82+.34*b;mR=.74-.10*g;if(k==9){float wr=q3(vec3(vMW.xz*.9,4.),.9);mR=mix(.66,.36,smoothstep(.35,.7,wr))+.12*(1.-g);c*=.86+.2*wr;mG=.16*smoothstep(.3,.7,wr);}}
 else if(k==4){float a=atan(p.y,p.z);vec2 e=normalize(p.yz+1e-5);float w=q3(vec3(p.x*.5,e*1.3),3.),s=q3(vec3(p.x*1.3+w,e*14.+w*2.),70.),f=q3(vec3(p.x*4.,e*44.+w*4.),210.);float cr=smoothstep(.045,.0,abs(q3(vec3(p.x*.30,e*2.2+w*.4),8.)-.5))*smoothstep(.42,.6,q3(vec3(p.x*.9,e*1.1+5.),4.));c*=.58+.46*s+.34*f;c=mix(c,c*vec3(.80,.90,1.02),smoothstep(.5,.8,w)*.6);c=mix(c,c*vec3(1.16,.92,.74),smoothstep(.45,.2,w)*.5);c*=1.-.72*cr;
  float kx=floor(p.x*1.6),ky=(q3(vec3(kx,3.,8.),0.)-.5)*5.2;vec2 kd=vec2((fract(p.x*1.6)-.5)/1.6,(a-ky)*.2);float kr=length(kd*vec2(1.,1.3));float kn=step(.45,q3(vec3(kx,9.,1.),0.));c=mix(c,c*vec3(.42,.34,.30),kn*smoothstep(.034,.022,kr));c*=1.-kn*.25*(.5+.5*sin(kr*420.))*smoothstep(.07,.03,kr)*smoothstep(1.4,.4,mFw*420.);mR=.82-.12*s;}
 else if(k==10){float r=length(p.yz),w=q3(vec3(p.yz*9.,2.),9.);float rg=sin(r*330.+w*6.)*.5*smoothstep(1.4,.4,mFw*330.)+.5;c*=.70+.34*rg;c*=mix(1.12,.72,smoothstep(.05,.17,r));c*=.8+.35*q3(vec3(p.yz*60.,1.),60.);}
 else if(k==2){float a=q3(p*5.,5.),b=q3(p*17.+4.,17.),d=q3(p*70.,70.);c*=.50+.44*a+.34*b+.28*d;c=mix(c,c*vec3(1.10,1.02,.84),smoothstep(.55,.8,q3(p*2.2+9.,2.2))*.7);c=mix(c,c*vec3(.84,.94,1.12),smoothstep(.45,.2,a)*.5);c+=.05*step(.86,d)*c;mR=.88-.22*b;}
 else if(k==3){float a=q3(p*3.,3.),b=q3(p*27.,27.);c*=.66+.36*a+.30*b;mR=.95;}
 else if(k==5){float f=q3(p*190.,190.),a=q3(p*5.,5.);c*=.80+.24*a+.18*f+.14*wv(p.x+p.y,620.);mR=1.;}
 else if(k==6){vec2 h=mFur(p);c*=.34+.66*h.x+.56*h.y;c*=.8+.4*q3(p*3.,3.);mR=.95;}
 else if(k==7){float a=q3(p*16.,16.),b=q3(p*60.,60.);c*=.66+.5*a;c=mix(c,vec3(.20,.085,.035),smoothstep(.62,.85,a*.6+b*.4)*.55);mR=.42+.3*b;mM=.55;}
 else if(k==8){float a=q3(p*6.,6.);c*=.88+.2*a+.05*step(.80,q3(p*210.,210.));mR=.75;}
 else if(k==14){/* strakes of a hull: caulked seams, butts that never line up, tar and salt */vec2 q=vec2(p.x*.42,p.y/.165);float r0=floor(q.y),e=min(fract(q.y),1.-fract(q.y))*.165,jj=q.x+r0*.37+q3(vec3(r0,3.,1.),0.),j=abs(fract(jj)-.5)/.42,t=q3(vec3(floor(jj+.5),r0,5.)*1.7+.5,0.);float fa=smoothstep(.09,.02,mFw);c*=mix(1.,.74+.55*t,fa);float g=q3(vec3(p.x*1.3,p.y*46.,r0),46.);c*=.78+.40*g;c*=1.-.72*fa*max(smoothstep(.018,.002,e),smoothstep(.014,.002,j));c=mix(c,c*vec3(.72,.80,.92),smoothstep(.5,.8,q3(vec3(p.x*.7,p.y*.5,2.),1.))*.5);vec2 nq=vec2(j,abs(e-.05));c*=1.-.5*fa*smoothstep(.011,.006,length(vec2(j-.05,e-.045)));mR=.50+.22*g;}
 else if(k==15){/* gold leaf over carved wood */float a=q3(p*9.,9.),b=q3(p*48.,48.);c*=.62+.42*a+.26*b;c=mix(c,c*vec3(.52,.36,.24),smoothstep(.66,.84,b*.5+a*.5)*.7);mR=.34+.22*b;mM=.55;}
 else if(k==13){/* a wooded slope seen from far off */float a=q3(p*.42,.42),b=q3(p*1.9,1.9),d=q3(p*5.7,5.7);c*=.52+.42*a+.40*b+.30*d;c=mix(c,c*vec3(1.22,1.06,.66),smoothstep(.45,.8,q3(p*.23+4.,.23))*.5);mR=1.;}
 else if(k==12){/* stone that was cut and rubbed smooth */float a=q3(p*2.1,2.1),b=q3(p*11.,11.),d=q3(p*64.,64.);vec3 w=p*1.3+q3(p*2.7+3.,2.7)*1.4;float vn=smoothstep(.030,.0,abs(q3(w,1.5)-.5));c*=.80+.20*a+.14*b+.10*d;c=mix(c,c*vec3(.80,.82,.88),vn*.30);c=mix(c,c*vec3(.94,.88,.76),smoothstep(.55,.85,q3(p*1.1+7.,1.1))*.5);mR=.62+.16*b;}
 else if(k==11){float a=q3(p*22.,22.),b=q3(p*120.,120.);c*=.66+.34*a+.30*b;mR=.52+.2*b;}
 else{float a=q3(p*7.,7.),b=q3(p*60.,60.);c*=.80+.24*a+.14*b;mR=.72;}}
vec3 mBend(vec3 N,vec3 V){int k=int(vL.w+.5);vec3 p=vL.xyz;float h=mH(p,k);float hx=mH(p+dFdx(p),k)-h,hy=mH(p+dFdy(p),k)-h;vec3 sx=dFdx(V),sy=dFdy(V),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(hx*a+hy*b);float m=abs(d)*1.1,e=length(g);if(e>m)g*=m/max(e,1e-12);return normalize(abs(d)*N-g);}
`;
function dress(m,key,o={}){m.onBeforeCompile=s=>{gi(s);Object.assign(s.uniforms,nU,o.u||{});s.vertexShader='attribute vec4 aL;varying vec4 vL;varying vec3 vMW;\n'+(o.vh||'')+s.vertexShader.replace('#include <project_vertex>','vL=aL;vMW=(modelMatrix*vec4(transformed,1.)).xyz;'+(o.v||'')+'\n#include <project_vertex>');
  s.fragmentShader=s.fragmentShader.replace('void main() {',N3+SURF+(o.fh||'')+'void main() {').replace('#include <normal_fragment_begin>','matter(diffuseColor.rgb);'+(o.f||'')+'\n#include <normal_fragment_begin>').replace('#include <normal_fragment_maps>','normal=mBend(normal,-vViewPosition);').replace('#include <roughnessmap_fragment>','').replace('#include <metalnessmap_fragment>','').replace('#include <lights_physical_fragment>','float roughnessFactor=mR,metalnessFactor=mM;\n#include <lights_physical_fragment>').replace('#include <opaque_fragment>','{float y=dot(outgoingLight,vec3(.3,.59,.11)),ya=max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.02);outgoingLight=mix(outgoingLight,diffuseColor.rgb*y/ya,abs(vL.w-5.)<.5?.52:.12);}\n#include <opaque_fragment>').replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=1.-min(mG,.74);');
  if(!/vec3 vViewPosition|lights_lambert_pars/.test(s.fragmentShader))s.fragmentShader='varying vec3 vViewPosition;\n'+s.fragmentShader;};m.customProgramCacheKey=()=>'mt'+key;return m;}
// full: polished wood and iron answer the fire. Otherwise the same surface without the shine
export const stuff=(full,o={})=>{const p={vertexColors:o.vc!==false,side:o.side??THREE.FrontSide,...(o.map?{map:o.map}:{})};return dress(full?new THREE.MeshStandardMaterial(p):new THREE.MeshLambertMaterial(p),(full?'s':'l')+(o.key||''),o);};
const _o=new THREE.Object3D(),_c=new THREE.Color();
// gathers pieces of one place into a few meshes. Each piece remembers its own length, so grain runs along a board whichever way it lies
export class Pile{constructor(){this.l=[];this.s=1;}
 r(a=1,b){this.s=(this.s*16807+11)%2147483647;const v=this.s/2147483647;return b===undefined?v*a:a+v*(b-a);}
 // o: p position, r rotation (YXZ), s scale, k kind, c2 colour at the top, ax the long axis, f(p,n) shapes each vertex before it is placed
 add(geo,col,o={}){const q=geo.index?geo.toNonIndexed():geo.clone();for(const k in q.attributes)if(!['position','normal'].includes(k))q.deleteAttribute(k);const P=q.attributes.position,n=P.count,s=o.s===undefined?[1,1,1]:Array.isArray(o.s)?o.s:[o.s,o.s,o.s];
  if(o.smooth){const g=new Map(),N=q.attributes.normal;for(let i=0;i<n;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*2e3)).join();let a=g.get(k);if(!a)g.set(k,a=[0,0,0,[]]);a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i);a[3].push(i);}for(const a of g.values()){const l=Math.hypot(a[0],a[1],a[2])||1;for(const i of a[3])N.setXYZ(i,a[0]/l,a[1]/l,a[2]/l);}}
  q.computeBoundingBox();const bb=q.boundingBox,d=[bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z].map((v,i)=>v*s[i]),ax=o.ax??d.indexOf(Math.max(...d)),o1=(ax+1)%3,o2=(ax+2)%3,C=new Float32Array(n*3),L=new Float32Array(n*4),a=_c.set(col).multiplyScalar(o.v===0?1:1+this.r(-.07,.07)).toArray(),b=o.c2!==undefined?_c.set(o.c2).toArray():a,sd=this.r(40),A=P.array,cen=o.k===K.log||o.k===K.end?0:1;
  for(let i=0;i<n;i++){const k=o.c2!==undefined?Math.min(1,Math.max(0,(A[i*3+1]-bb.min.y)/(bb.max.y-bb.min.y||1))):0,w=o.ao?o.ao(A[i*3],A[i*3+1],A[i*3+2]):1;for(let j=0;j<3;j++)C[i*3+j]=(a[j]+(b[j]-a[j])*k)*w;L[i*4]=A[i*3+ax]*s[ax]+sd;L[i*4+1]=A[i*3+o1]*s[o1]+sd*.37*cen;L[i*4+2]=A[i*3+o2]*s[o2]+sd*.71*cen;L[i*4+3]=o.k||0;}
  q.setAttribute('color',new THREE.BufferAttribute(C,3));q.setAttribute('aL',new THREE.BufferAttribute(L,4));_o.position.set(...(o.p||[0,0,0]));_o.rotation.set(...(o.r||[0,0,0]),'YXZ');_o.scale.set(...s);_o.updateMatrix();q.applyMatrix4(_o.matrix);this.l.push(q);return q;}
 mesh(m,cast=true){if(!this.l.length)return null;const g=mergeGeometries(this.l);this.l.forEach(q=>q.dispose());this.l=[];const k=new THREE.Mesh(g,m);k.castShadow=cast;k.receiveShadow=true;return k;}}
// an ordinary geometry (a seat, a blanket) given what the shader needs
export function coat(g,col,k,ax=0,sc=1){const P=g.attributes.position,n=P.count,C=new Float32Array(n*3),L=new Float32Array(n*4),c=new THREE.Color(col),o1=(ax+1)%3,o2=(ax+2)%3;for(let i=0;i<n;i++){C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;const q=[P.getX(i),P.getY(i),P.getZ(i)];L.set([q[ax]*sc,q[o1]*sc,q[o2]*sc,k],i*4);}g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aL',new THREE.BufferAttribute(L,4));return g;}
// a trunk lying along x: never quite round, never quite straight
export function trunk(len,r,seed=1,seg=14,step=.4,o={}){const nx=Math.max(1,Math.round(len/step)),p=[],id=[],b=o.bend??.02;for(let i=0;i<=nx;i++){const u=i/nx,x=(u-.5)*len;for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);let q=r*(1+(o.taper||0)*(u-.5))*(1+(noise(x*1.1+seed*7.3,ca*1.3+5,sa*1.3+seed)-.5)*(o.rough??.16)+(noise(x*3.1+seed,ca*3+5,sa*3+2)-.5)*(o.rough??.16)*.35);p.push(x,sa*q+(noise(x*.35+seed*3,1,seed)-.5)*b*2,ca*q+(noise(x*.35+seed*5,7,seed)-.5)*b*2);}}for(let i=0;i<nx;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,c=a+seg+1;id.push(a,c,a+1,a+1,c,c+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<=nx;i++){const a=i*(seg+1),c=a+seg;const v=[0,1,2].map(k=>N.array[a*3+k]+N.array[c*3+k]),l=Math.hypot(...v);for(const q of[a,c])N.setXYZ(q,v[0]/l,v[1]/l,v[2]/l);}return g;}
// the sawn face of that trunk
export const disc=(r,seg=14)=>{const g=new THREE.CircleGeometry(r,seg);g.rotateY(Math.PI/2);return g;};
// a field stone: a box that has been in a river
export function stone(w,h,d,seed,n=3,rough=.22){const g=new THREE.BoxGeometry(1,1,1,n,n,n),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i)*2,y=P.getY(i)*2,z=P.getZ(i)*2;const l=Math.pow(Math.abs(x)**5+Math.abs(y)**5+Math.abs(z)**5,1/5)||1;x/=l;y/=l;z/=l;const k=1-rough/2+rough*noise(x*1.4+seed*3.1,y*1.4+seed,z*1.4+seed*7.7)+rough*.4*(noise(x*3.3+seed,y*3.3,z*3.3+seed)-.5);P.setXYZ(i,x*k*w/2,y*k*h/2,z*k*d/2);}g.computeVertexNormals();return g;}
