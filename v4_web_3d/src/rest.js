// Nights by a fire: whoever sleeps lies down under a blanket, whoever talks sits on something
import {THREE,tween,rnd,to,post,G} from './engine.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const hang=(a,o,x,y,z,ry)=>{o.position.set(x,y,z);o.rotation.y=ry;a.g.parent.add(o);if(!a._props){a._props=[];const rm=a.remove.bind(a);a.remove=()=>{drop(a);rm();};}a._props.push(o);return o;};
const drop=a=>{for(const o of a._props||[]){o.removeFromParent();o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});}if(a._props)a._props.length=0;};
const L=(g,c,o={})=>{const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c,...o}));m.castShadow=m.receiveShadow=true;return m;};
const YAW=[0,Math.PI,-Math.PI/2,Math.PI/2];
// a short log (or a block of stone) under someone; they face `face` ({x,z} or a direction) and their feet are on the ground
export const SEAT=.02;
export function seat(a,face,kind='log'){if(face&&face.x!==undefined)a.face(face);else if(face!==undefined)a.dir=face;const y=face&&face.x!==undefined?Math.atan2(face.x-a.x,face.z-a.z):YAW[a.dir];a.aim=undefined;a.yaw=y;a.free=y;a.path=null;drop(a);const g=new THREE.Group();
 if(kind==='log'){const b=L(new THREE.CylinderGeometry(.20,.215,1.02,12),0x6e4f39);b.rotation.z=Math.PI/2;g.add(b);for(const s of[-1,1]){const e=L(new THREE.CylinderGeometry(.165,.165,.02,12),0xb8966e);e.rotation.z=Math.PI/2;e.position.x=s*.512;g.add(e);}g.rotation.x=rnd(-.2,.2);}
 else{const b=L(new THREE.BoxGeometry(1.0,.40,.46),0x9a958c);b.position.y=.0;g.add(b);}
 const f=V(Math.sin(y),0,Math.cos(y));hang(a,g,a.x-f.x*.10,.20,a.z-f.z*.10,y);a.pose='low';a.y=SEAT;a.eyes=1;return a;}
// back to the feet: a step away from the seat, which stays where it is
export function up(a,d=.5){const y0=a.y,f=a.yaw,x0=a.x,z0=a.z;a.eyes=1;a.pose='stand';return tween(d,t=>{a.y=y0*(1-t);if(!a.path){a.x=x0+Math.sin(f)*.26*t;a.z=z0+Math.cos(f)*.26*t;}},t=>t*t*(3-2*t));}
// the cloth over a sleeper: a sheet that lies on the bones under it
const SEG=[['chest','hips',.15],['hips','legL',.15],['hips','legR',.15],['legL','shinL',.115],['legR','shinR',.115],['shinL','footL',.11],['shinR','footR',.11],['footL','footL',.19],['footR','footR',.19],['foreL','handL',.06],['foreR','handR',.06]];
function cover(a,c,y,from){const B=a.r.B,q=V(),cs=Math.cos(y),sn=Math.sin(y),g0=a.y,loc=n=>{const o=B[n]||a.r.b[n];if(!o)return null;o.getWorldPosition(q);const x=q.x-a.x,z=q.z-a.z;return[x*cs-z*sn,q.y-g0,x*sn+z*cs];};
 const S=[];for(const[n,m,r]of SEG){const p=loc(n),t=loc(m);if(p&&t)S.push([p,t,r*a.scale+.035,n]);}for(const q of['L','R']){const f=loc('fore'+q),h=loc('hand'+q);if(f&&h)S.push([h,h.map((v,i)=>v+(v-f[i])*.85),.175*a.scale+.05,'hand'+q]);} // the fingers go on past the wrist
 const toe=Math.max(...['footL','footR'].map(n=>(loc(n)||[0,0,.8])[2]))+.28,top=(loc('chest')||[0,0,-.35])[2]+from;
 for(let i=S.length;i--;)if(S[i][3].startsWith('hand')&&S[i][0][2]<top+.2)S.splice(i,1);
 // the body itself as it lies: where a cuff or a fingertip stands higher than the bones say, the sheet goes over it
 const body=[],sk=a.r.mesh;if(sk&&sk.isSkinnedMesh){a.g.updateMatrixWorld(true);sk.skeleton.bones.forEach(o=>o.updateWorldMatrix(true,false));const n=sk.geometry.attributes.position.count,v=V();for(let i=0;i<n;i+=3){sk.getVertexPosition(i,v).applyMatrix4(sk.matrixWorld);const x=v.x-a.x,z=v.z-a.z,s=x*sn+z*cs;if(s>top-.03&&s<toe)body.push([x*cs-z*sn,v.y-g0,s]);}}
 const nx=34,nz=46,W=.56,g=new THREE.PlaneGeometry(1,1,nx,nz),P=g.attributes.position,se=rnd(9);
 for(let i=0;i<P.count;i++){const u=P.getX(i)*2*W,k=P.getY(i)+.5,s=top+(toe-top)*k;let h=.02;for(const[p,t,r]of S){const dx=t[0]-p[0],dz=t[2]-p[2],l=dx*dx+dz*dz||1e-6,w=Math.max(0,Math.min(1,((u-p[0])*dx+(s-p[2])*dz)/l)),d=Math.hypot(u-p[0]-dx*w,s-p[2]-dz*w),yc=p[1]+(t[1]-p[1])*w;h=Math.max(h,d<r?yc+Math.sqrt(r*r-d*d)*.55+r*.45:yc+r*.45-(d-r)*1.9);}
  {let t=0;const X=u*(1+.04*Math.sin(s*9+se));for(const q of body)if(q[1]>t&&q[1]<h+.16&&Math.abs(q[0]-X)<.045&&Math.abs(q[2]-s)<.05)t=q[1];h=Math.max(h,t+.022);}
  h+=(.010*Math.sin(s*15+u*9+se)+.008*Math.sin(u*23+s*5+se*2))*(h>.05?1:.4)+.012;P.setXYZ(i,u*(1+.04*Math.sin(s*9+se)),h,s);}
 g.computeVertexNormals();const m=L(g,c,{side:THREE.DoubleSide});m.castShadow=false;return m;}
// what they carry lies next to them
function lay(a,w,y,s){if(!w)return;const c=w.clone(true);c.visible=true;c.scale.setScalar(a.scale);const g=new THREE.Group();g.add(c);c.rotation.set(0,Math.PI,0);c.position.set(0,0,.15);c.traverse(m=>{if(m.isMesh){m.geometry=m.geometry.clone();m.material=m.material.clone();}});g.userData.kit=1;hang(a,g,a.x+Math.cos(y)*.68*s,a.y+.03,a.z-Math.sin(y)*.68*s,y);}
const CL={syu:0x5a6f92,kisis:0x6d5688,fils:0x7a5240,rena:0xa9b4c4,riel:0x8a4a58,shmar:0x56688c};
// bed(a,dir): asleep on the ground with the feet towards dir. o.side: on the side, o.y: on something, o.bare: no mat
export function bed(a,dir=a.dir,o={}){drop(a);a.path=null;a.gz=null;a.aim=undefined;a.dir=dir;a.lying=undefined;a.yaw=YAW[dir];a.free=undefined;a.pose='stand';a.lean=1.4;a.sleep=o.side?'side':'lie';a.eyes=0;a.y=o.y||.03;const y=YAW[dir];a.r.sp&&(a.r.sp.wrap=true,a.r.sp.fresh=true);a.cur={};a.hy=a.hp=a.look=0;a.update(0);a.g.updateMatrixWorld(true);if(!a.armed){const r=a.r;a.hid=[r.w,r.sh].filter(q=>q&&q.visible);a.hid.forEach(q=>q.visible=false);if(!o.bare&&a.hid.length)lay(a,a.hid.includes(r.sh)?r.sh:r.w,y,o.by||-1);}const c=o.c||CL[a.k]||0x6c6458;
 if(!o.bare){const m=L(new THREE.BoxGeometry(.98,.035,2.0),new THREE.Color(c).multiplyScalar(.45));hang(a,m,a.x+Math.sin(y)*.08,(o.y||0)+.018,a.z+Math.cos(y)*.08,y);const p=L(new THREE.CapsuleGeometry(.075,.34,4,10),0xb9ab92);p.rotation.z=Math.PI/2;const g=new THREE.Group();g.add(p);hang(a,g,a.x-Math.sin(y)*.66,(o.y||0)+.075,a.z-Math.cos(y)*.66,y);}
 if(o.cover!==0)a.quilt=hang(a,cover(a,c,y,o.from??.10),a.x,a.y,a.z,y);return a;}
const risen=a=>{a.eyes=1;a.sleep=undefined;a.lean=0;if(a.r.sp)a.r.sp.wrap=false;if(a.hid){a.hid.forEach(q=>q.visible=true);a.hid=null;for(const o of(a._props||[]).slice())if(o.userData.kit){o.removeFromParent();a._props.splice(a._props.indexOf(o),1);}}};
// woken: the blanket slides off, and the sleeper comes up to sit
export async function wake(a,d=.55,pose){if(a.quilt){const q=a.quilt;a.quilt=null;const f=a.gown?1.02:.34,z=a.gown?.66:.45;tween(d,t=>{q.scale.y=1-.9*t;q.scale.z=1-z*t;const y=a.yaw;q.position.x=a.x+Math.sin(y)*f*t;q.position.z=a.z+Math.cos(y)*f*t;});}
 risen(a);a.pose=pose||(a.gown?'down':'rest');const y=a.y;if(!pose)await tween(d,t=>{a.y=y*(1-t);});}

// pull the blanket up over the chest
export function tuck(a){if(a.quilt){const q=a.quilt;q.removeFromParent();a.quilt=hang(a,cover(a,CL[a.k]||0x6c6458,a.yaw,.06),a.x,a.y,a.z,a.yaw);}}
// a moment passes: the picture goes dark while people change places
export async function dim(f){if(!G.skip)await to(post,{fade:1},.5);f();if(!G.skip)await new Promise(r=>setTimeout(r,250));await to(post,{fade:0},.7);}

// a child asleep on the back of whoever carries it
export function piggy(k,a){k.pose='piggy';k.eyes=0;k.path=null;k.gz=null;if(!a.armed)a.ges='carry';const u=()=>{if(!G.actors.has(a)||!G.actors.has(k)){G.updaters.delete(u);if(G.actors.has(k))k.remove();return;}const y=a.yaw,l=.05*a.wk;k.aim=k.free=y;k.yaw=y;k.x=a.x-Math.sin(y)*(.19+l)-Math.cos(y)*.07;k.z=a.z-Math.cos(y)*(.19+l)+Math.sin(y)*.07;k.y=.66+(a.y||0)+(a.hop||0)+Math.abs(Math.sin(a.ph||0))*.03*a.wk;};G.updaters.add(u);u();return k;}
