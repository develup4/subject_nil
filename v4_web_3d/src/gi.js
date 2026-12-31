// Light that has already bounced. tools/bake/gi.cjs follows the sun and the lamps around every place beforehand and leaves a coarse grid of
// what arrives at each point from every side (irradiance, first-order: an average and a direction per colour). The hemisphere light then only
// speaks where the grid has nothing to say: outside it, on low quality, and in the untouched after-story film.
import * as THREE from 'three';
const tex=(d,x,y,z)=>{const t=new THREE.Data3DTexture(d,x,y,z);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t;};
const nil=tex(new Uint16Array(4),1,1,1);
export const giU={giR:{value:nil},giG:{value:nil},giB:{value:nil},giO:{value:new THREE.Vector3()},giS:{value:new THREE.Vector3(1,1,1)},giN:{value:new THREE.Vector3(1,1,1)},giK:{value:0}};
const HEAD=`uniform highp sampler3D giR,giG,giB;uniform vec3 giO,giS,giN;uniform float giK;
vec3 giMix(vec3 E,vec3 n,vec3 vp){if(giK<=0.)return E;mat3 r=transpose(mat3(viewMatrix));vec3 wn=r*n,w=r*(vp-viewMatrix[3].xyz),q=(w+wn*.35-giO)*giS;vec3 e=min(q,1.-q)*giN;float k=giK*smoothstep(-.4,1.4,min(e.x,min(e.z,q.y>.5?e.y+1.:2.)));if(k<=0.)return E;
q=(clamp(q,0.,1.)*(giN-1.)+.5)/giN;vec4 a=vec4(1.,wn),R=texture(giR,q),G=texture(giG,q),B=texture(giB,q);vec3 A=vec3(R.x,G.x,B.x);return mix(E,max(vec3(dot(R,a),dot(G,a),dot(B,a)),A*.22),k);}
`;
const CH=THREE.ShaderChunk.lights_fragment_begin,M='#pragma unroll_loop_end',i0=CH.indexOf('getHemisphereLightIrradiance'),i1=CH.indexOf('#endif',i0)+6;
const BODY=CH.slice(0,i1)+'\nirradiance=giMix(irradiance,geometryNormal,geometryPosition);\n'+CH.slice(i1);
if(i0<0)console.warn('gi: light chunk changed');
export function gi(s){Object.assign(s.uniforms,giU);s.fragmentShader=HEAD+s.fragmentShader.replace('#include <lights_fragment_begin>',BODY);}
export const giKey=(n,o)=>n+'_'+(o.mood||'day')+(o.lodge?'_l':'')+(o.far?'_f':'')+(o.bars?'_b':'')+(o.log&&!o.far?'_g':'');
const cache=new Map();let want='',amt=0;
const bytes=async k=>{const e=globalThis.ASSETS&&globalThis.ASSETS['gi_'+k];if(e){const b=atob(e),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}const r=await fetch((globalThis.ABASE||'a/')+'gi_'+k+'.bin?v='+(globalThis.AV||''));if(!r.ok)throw 0;return new Uint8Array(await r.arrayBuffer());};
export async function giLoad(k){want=k;amt=0;giU.giK.value=0;let g=cache.get(k);if(g===undefined){try{const u=await bytes(k),h=new Float32Array(u.buffer.slice(u.byteOffset,u.byteOffset+40)),[X,Y,Z]=h,n=X*Y*Z,T=[0,1,2].map(()=>new Uint16Array(n*4)),hf=THREE.DataUtils.toHalfFloat;
    // three bytes of average, then nine of direction, each plane stored on its own so that it packs well
    for(let c=0;c<3;c++)for(let i=0;i<n;i++){const a=(u[40+c*n+i]/255)**2*h[9];T[c][i*4]=hf(a);for(let d=0;d<3;d++)T[c][i*4+1+d]=hf((u[40+(3+c*3+d)*n+i]/127.5-1)*2*a);}
    g={t:T.map(d=>tex(d,X,Y,Z)),o:[h[3],h[4],h[5]],s:[1/h[6],1/h[7],1/h[8]],n:[X,Y,Z]};}catch(e){g=null;}cache.set(k,g);if(cache.size>6){const f=cache.keys().next().value;if(f!==k){cache.get(f)?.t.forEach(t=>t.dispose());cache.delete(f);}}}
  if(want!==k||!g)return;giU.giR.value=g.t[0];giU.giG.value=g.t[1];giU.giB.value=g.t[2];giU.giO.value.set(...g.o);giU.giS.value.set(...g.s);giU.giN.value.set(...g.n);amt=1;}
export const giOn=v=>{giU.giK.value=v?amt:0;};
