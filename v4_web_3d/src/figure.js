// People seen by the fire. The same models and textures as everywhere else, lit the way a painter would: light wraps round skin and reddens where it gives out,
// hair catches it in a band across the strands, wool drinks it and shows its nap at the edge, and whatever is between a person and the lamp throws a shadow on them.
import * as THREE from 'three';
import {gi} from './gi.js';
import {G} from './engine.js';
import {N3,nU} from './matter.js';
import {softU} from './soft.js';
// what the rest of the room gives back to the side the fire does not reach
export const roomU={value:new THREE.Vector3()};
const PARS=`varying float vK;varying vec3 vMP,vRN;vec3 gT=vec3(0.,1.,0.);float gS=0.,gWool=0.,gMet=0.,gLea=0.,gOcc=1.;\n`;
const LIGHT=`uniform vec3 uRoom;varying vec3 vViewPosition;struct ToonMaterial{vec3 diffuseColor;};
float kk(vec3 t,vec3 h,float e){float d=dot(t,h);return pow(sqrt(max(0.,1.-d*d)),e);}
void RE_Direct_Toon(const in IncidentLight directLight,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 cn,const in ToonMaterial material,inout ReflectedLight r){
 vec3 L=directLight.direction,a=material.diffuseColor,I=directLight.color*RECIPROCAL_PI;float nl=dot(N,L),nv=clamp(dot(N,V),0.,1.);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.);
 float skin=step(.5,vK)*step(vK,1.5),hr=step(1.5,vK)*step(vK,2.5),ey=step(2.5,vK),cl=step(vK,.5);
 // the edge of the light: soft on skin, firmer on cloth, never a razor cut
 float s=mix(smoothstep(-.06,.50,nl)*.72+max(nl,0.)*.28,smoothstep(-.32,.58,nl),skin+ey);s=mix(s,smoothstep(-.30,.75,nl),hr);
 vec3 w=vec3(s);if(skin>.5)w=mix(vec3(s),vec3(pow(s,.66),pow(s,1.0),pow(s,1.12)),.7); // blood under the skin
 r.directDiffuse+=I*a*w;
 float up=smoothstep(0.,.35,nl);
 if(hr>.5){vec3 t1=normalize(gT+N*(.10+gS*.34)),t2=normalize(gT+N*(-.16+gS*.46));float hl=dot(a,vec3(.3,.59,.11));vec3 hc=a/max(hl,.03);r.directDiffuse+=I*up*(mix(vec3(1.),hc,.45)*kk(t1,H,210.)*.20*(.5+gS)+hc*(.10+hl)*kk(t2,H,34.)*.34)*smoothstep(.02,.4,nv+.25);}
 if(skin>.5)r.directDiffuse+=I*up*(pow(nh,24.)*.075+pow(nh,90.)*.06);
 if(ey>.5)r.directDiffuse+=I*pow(nh,220.)*.22;
 if(cl>.5){r.directDiffuse+=I*up*gLea*pow(nh,18.)*.28*vec3(1.,.94,.86);r.directDiffuse+=I*up*gMet*(pow(nh,46.)*2.0+pow(nh,9.)*.55)*mix(vec3(1.),a*1.6+.1,.7);}
 // light from behind slides round the edge: nap on wool, loose hairs, the rim of an ear
 float e=pow(1.-nv,2.6)*smoothstep(-.15,.75,nl+.30);r.directDiffuse+=I*e*(a*.85+.05)*(cl>.5?.85:hr>.5?1.1:.5);
}
void RE_IndirectDiffuse_Toon(const in vec3 irradiance,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 cn,const in ToonMaterial material,inout ReflectedLight r){
 float nv=clamp(dot(N,V),0.,1.);r.indirectDiffuse+=(irradiance+uRoom*(.55+.45*N.z+.15*N.y))*RECIPROCAL_PI*material.diffuseColor*gOcc*(1.+.35*pow(1.-nv,3.)*step(vK,.5));}
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;
const WEAR=`uniform float uSnow;float wH=0.,wF=0.,wL=0.,wM=0.;float fn(vec3 p,float f,float w){return n3l(p,max(0.,log2(f*w*2.4+1e-6)));}
vec3 vT(vec3 V,float h){vec3 sx=dFdx(V),sy=dFdy(V),N=normalize(cross(sx,sy)),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);return sign(d)*(dFdx(h)*a+dFdy(h)*b);}
void wear(inout vec3 c){vec3 p=vMP;float D=length(vViewPosition),fw=length(fwidth(p));wF=smoothstep(26.,7.,D);
 if(vK>1.5&&vK<2.5){/* hair */vec2 q=normalize(p.xz-vec2(0.,-.01)+1e-4);float y=p.y;float a=fn(vec3(q*26.,y*2.2),170.,fw),b=fn(vec3(q*62.,y*5.),400.,fw),m=fn(vec3(q*9.,y*1.4),60.,fw);gS=(a*.55+b*.25+m*.5)-.65;float l=dot(c,vec3(.3,.59,.11));
  /* the highlight painted into the texture is fixed: most of it gives way to the one the lamp makes */vec3 k=c/max(l,.02);float lc=l>.40?.40+(l-.40)*.50:l;c=mix(c,k*lc,.85*wF);c*=mix(1.,.70+.42*a+.22*b,wF);c=mix(c,c*c*1.9,smoothstep(.45,.2,m)*.28);gOcc=.72+.28*smoothstep(-.3,.6,vRN.y)*1.;wH=(a*.0009+b*.0005);return;}
 if(vK>.5)return;
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),st=(mx-mn)/max(mx,.001),l=dot(c,vec3(.3,.59,.11));
 wM=smoothstep(.45,.62,st)*step(c.b,c.g*.72)*step(c.g*.98,c.r)*smoothstep(.42,.58,c.g/max(c.r,.001))*smoothstep(.10,.22,l);
 wL=(1.-wM)*smoothstep(.25,.4,st)*step(c.b,c.g)*step(c.g,c.r)*smoothstep(.78,.66,c.g/max(c.r,.001))*smoothstep(.24,.36,c.g/max(c.r,.001))*smoothstep(.75,.58,c.b/max(c.g,.001))*smoothstep(.24,.14,l);
 float cl=(1.-wM)*(1.-wL);gMet=wM;gLea=wL;gWool=cl;
 float lo=smoothstep(1.02,.72,p.y),wv=n3(vec3(p.x*7.,p.y*2.,p.z*7.)),f1=n3(vec3(p.x*17.+wv*2.,p.y*mix(9.,2.2,lo),p.z*17.)),f2=n3(vec3(p.x*34.,p.y*mix(20.,4.6,lo)+7.,p.z*34.)),f3=fn(vec3(p.x*64.+f1*3.,p.y*mix(38.,10.,lo),p.z*64.),64.,fw);
 float an=atan(p.x,p.z+.02),hm=(1.-smoothstep(.45,.98,p.y))*smoothstep(.15,.22,length(p.xz)),pl=abs(sin(an*8.+wv*3.2+f1*.8));pl=mix(pl,abs(sin(an*13.5-wv*4.)),.35);pl=smoothstep(.05,.95,pl);
 float arm=smoothstep(.17,.24,abs(p.x))*smoothstep(.95,1.05,p.y),rg=n3(vec3(abs(p.x)*26.,p.y*7.+p.z*5.,3.)),el=0.;
 float fd=smoothstep(.15,.85,f1*.60+f2*.28+f3*.12);fd=mix(fd,pl*.86+f3*.14,hm*.85);fd=mix(fd,smoothstep(.2,.8,rg*.8+f3*.2),arm*.7);
 wH+=cl*fd*mix(.0075,.017,hm);c*=mix(1.,mix(.66,1.08,fd),cl*wF*mix(.55,.90,hm));c=mix(c,c*vec3(.88,.90,1.06),cl*wF*(1.-fd)*.5);gOcc*=mix(1.,.66+.34*fd,cl*wF);
 /* cloth up close: yarn, not a printed pattern */vec2 q=abs(vRN.x)>.68?p.zy:abs(vRN.y)>.68?p.xz:p.xy;float tw=sin((q.x+q.y)*820.),th=sin((q.x-q.y)*820.),fa=smoothstep(1.5,.45,fw*820.);float y1=fn(vec3(p.x*230.,p.y*230.,p.z*230.),230.,fw),y2=fn(p*88.,88.,fw);float yarn=(tw*.34+th*.18)*fa+(y1-.5)*.9+(y2-.5)*.5;c*=1.+cl*wF*yarn*.13;wH+=cl*yarn*.00026;
 float gr=fn(p*130.,130.,fw)*.55+fn(p*46.,46.,fw)*.45,ck=smoothstep(.10,.0,abs(fn(vec3(p.x*22.,p.y*40.,p.z*22.),40.,fw)-.5));wH+=wL*(gr*.0010-ck*.0006);c*=mix(1.,.72+.50*gr-.20*ck,wL*wF);c*=mix(1.,.80+.34*fn(p*34.,34.,fw),wM*wF);}
vec3 wbend(vec3 N,vec3 V){vec3 sx=dFdx(V),sy=dFdy(V),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(wH)*a+dFdy(wH)*b);g*=1.-smoothstep(.02,.12,fwidth(gWool)+fwidth(gMet)+fwidth(vK));float m=abs(d)*.75,e=length(g);if(e>m)g*=m/max(e,1e-9);return normalize(abs(d)*N-g*wF);}
// whoever came through the door last still carries the storm on their shoulders
void frost(inout vec3 c,vec3 n,mat4 vm){if(uSnow<=0.||vK>2.5)return;float u=dot(n,vm[1].xyz),q=n3(vMP*9.)*.5+n3(vMP*31.)*.3+n3(vMP*90.)*.2;float k=smoothstep(.72,.98,q*.55+u*.62+uSnow*.22-.05)*.92*min(1.,uSnow*1.6)*(vK>.5&&vK<1.5?.35:1.);c=mix(c,vec3(.80,.86,.95),k);gOcc=mix(gOcc,1.,k);}
`;
export function fineMat(map,u,face,L){const m=new THREE.MeshToonMaterial({map,side:face?THREE.FrontSide:THREE.DoubleSide,transparent:!!face,alphaTest:face?.03:.45});
 m.onBeforeCompile=s=>{gi(s);Object.assign(s.uniforms,u,nU,{uRim:L.rim,uRoom:roomU,uSoft:softU});s.vertexShader='attribute vec2 aFx;varying float vK;varying vec3 vMP,vRN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aFx.x;vMP=position;vRN=normal;');
 s.fragmentShader=PARS+s.fragmentShader.replace('#include <lights_toon_pars_fragment>',LIGHT).replace('void main() {','uniform vec4 uFlash;uniform vec3 uRim,uGlow,uOwn;uniform float uDis,uFade,uSoft;'+N3+WEAR+'void main() {').replace('#include <map_fragment>','#include <map_fragment>\nwear(diffuseColor.rgb);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(wF>0.)normal=wbend(normal,-vViewPosition);frost(diffuseColor.rgb,normal,viewMatrix);if(vK>1.5&&vK<2.5){vec3 t=vT(-vViewPosition,vMP.y),y=viewMatrix[1].xyz;t=t*900.+(y-normal*dot(y,normal))*.15;float tl=length(t);gT=tl>1e-4&&tl<1e6?t/tl:y;}').replace('#include <opaque_fragment>',`
  if(uFade<1.&&fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)>uFade)discard;
  vec3 nn=normalize(normal),vv=normalize(vViewPosition);float fr=1.-clamp(dot(nn,vv),0.,1.),skin=step(.5,vK)*step(vK,1.5),ey=step(2.5,vK);vec3 alb=diffuseColor.rgb;
  /* firelight would turn a fair face to brick: skin keeps part of its own colour */if(skin>.5){float y=dot(outgoingLight,vec3(.3,.59,.11)),ya=max(dot(alb,vec3(.3,.59,.11)),.05);float k=clamp(y/ya,0.,1.);outgoingLight=mix(outgoingLight,alb*(y/ya)*mix(vec3(1.13,.93,.86),vec3(1.02,1.,.97),smoothstep(.18,.62,k)),.50)*1.10;}
  if(vK>1.5&&vK<2.5){float y=dot(outgoingLight,vec3(.3,.59,.11)),ya=max(dot(alb,vec3(.3,.59,.11)),.03);outgoingLight=mix(outgoingLight,alb*y/ya,.42);}
  /* both eyes see the same room: no shadow edge runs through one of them */if(ey>.5){float y=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(outgoingLight,alb*clamp(y/max(dot(alb,vec3(.3,.59,.11)),.05),.46,.60),.86);}
  if(vK<.5){float y=dot(outgoingLight,vec3(.3,.59,.11)),ya=max(dot(alb,vec3(.3,.59,.11)),.02);outgoingLight=mix(outgoingLight,alb*y/ya,.28);}
  outgoingLight+=uRim*smoothstep(.62,.86,fr*(.62+.38*nn.y+.28*nn.x))*(.16-.07*skin)*(alb+.10)*(1.-ey);
  {float m=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(m>.66)outgoingLight*=(.66+.50*(m-.66)/(m-.66+.60))/m;}
  /* soft focus: in a scene skin glows and lights what is next to it. Only the light is lifted, never the drawing, so eyes and mouth stay as clear as they were */
  if(uSoft>0.){vec3 w3=vec3(.3,.59,.11);float y=dot(outgoingLight,w3),ya=max(dot(alb,w3),.04),k=clamp(y/ya,0.,1.4),ln=smoothstep(.10,.55,ya);
   if(skin>.5)outgoingLight=mix(outgoingLight,alb*mix(vec3(1.17,.95,.88),vec3(1.10,.985,.92),clamp(k,0.,1.))*(1.13+.60*k)*mix(.55,1.,ln),uSoft*.92);
   else if(ey>.5){vec3 e=max(vec3(0.),mix(vec3(dot(alb,w3)),alb,2.1));outgoingLight=mix(outgoingLight,e*max(k,.60)*.86,uSoft*.94);}
   else if(vK>1.5)outgoingLight*=1.+uSoft*(.28+.6*smoothstep(.25,.75,y));
   else outgoingLight=max(vec3(0.),mix(vec3(y),outgoingLight,1.+.16*uSoft))*(1.+uSoft*(.62+.60*smoothstep(.30,.70,y))*(1.-.85*smoothstep(.50,.82,y)));
   /* under a strong lamp the glow is already there: it stops before white cloth and skin lose their drawing */
   float z=dot(outgoingLight,w3),zk=skin>.5?.92:.80;if(z>zk)outgoingLight*=(zk+.30*(1.-exp(-(z-zk)/.55)))/z;}
  outgoingLight+=uGlow*pow(fr,1.6);
  if(uDis>0.){float n=n3(vMP*9.)*.75+vMP.y*.14;if(n<uDis)discard;outgoingLight+=vec3(1.2,1.6,2.4)*smoothstep(uDis+.09,uDis,n)*1.6;}
  /* a strand seen end on has no direction: never let that reach the picture */if(!(dot(outgoingLight,vec3(1.))<900.))outgoingLight=alb*.4;
  outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);
  #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'fg'+(face?1:0);return m;}
