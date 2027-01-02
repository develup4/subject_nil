// 엔딩 '이름'의 후일담: 함께 맞는 세 번째 봄. 두 사람은 싸울 때와 다른 옷을 입는다. 엔딩 '무제'의 후일담은 reunion.js
import {G,cam,post,to,hold,tween,part,burst,light,rnd,THREE,wait as W} from './engine.js';
import {UI} from './ui.js';import {sfx,playBgm} from './audio.js';
import {reunion} from './reunion.js';
import {A,stage,clear,out,inn,cine,KEYS} from './scenario.js';
const cut=(o,p,t=8,e=k=>k)=>{hold(cam,...KEYS);cam.raw=1;Object.assign(cam,{fov:30,...o});post.focus=null;return to(cam,p,t,e);};
const SY='#a9d0ff',RI='#ffb9cb';
const me='슈린츠';const s=(a,t,d)=>{const n=a.k==='syu2'?me:'리엘';if(!G.skip)a.talk=Math.min(3.4,t.replace(/[.\s]/g,'').length*.07);return UI.sub(n,t,{c:a.k==='syu2'?SY:RI,p:a.k.slice(0,-1),d}).then(()=>{a.talk=0;});},note=(t,d)=>UI.sub('',t,{note:1,d});
// ---- props and small acting
const book=a=>{const g=new THREE.Group(),m=(c,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:.8,emissive:c,emissiveIntensity:e}),cv=m(0x2f5cc0,.12),pp=m(G.fine?0xcfc6b0:0xf6efdc,G.fine?.02:.18);for(const d of[-1,1]){const h=new THREE.Group(),c=new THREE.Mesh(new THREE.BoxGeometry(.125,.012,.18),cv),p=new THREE.Mesh(new THREE.BoxGeometry(.115,.016,.168),pp);c.position.set(d*.0635,0,0);p.position.set(d*.06,.012,0);h.add(c,p);h.rotation.z=d*.2;g.add(h);}g.userData.pose=()=>{const L=a.r.b.handL.getWorldPosition(new THREE.Vector3()),R=a.r.b.handR.getWorldPosition(new THREE.Vector3());g.position.copy(L).lerp(R,g.userData.k??.42);g.position.y+=.045;g.rotation.set(g.userData.rx??.55,a.yaw,0,'YXZ');};g.traverse(q=>{q.castShadow=true;});return g;};
const blush=a=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,70,80,1)');q.addColorStop(.5,'rgba(255,86,94,.55)');q.addColorStop(1,'rgba(255,110,110,0)');x.fillStyle=q;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});const f=a.k==='riel2';for(const d of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.044,.024),m);p.position.set(d*.040,.036,f?.0955:.0985);p.rotation.y=d*.42;p.renderOrder=2;a.r.b.head.add(p);}return(v,t=.8)=>to(m,{opacity:v},t);};
const fixTo=(a,f,t=1)=>{const o=a.fix||(a.fix={}),b=a.r.b,st={};for(const k in f){o[k]=o[k]||[b[k].rotation.x,b[k].rotation.y,b[k].rotation.z];st[k]=[...o[k]];}return tween(t,k=>{for(const n in f)o[n]=f[n].map((v,i)=>st[n][i]+(v-st[n][i])*k);});};
const petals=(x,z,n=60,p=1)=>{if(!G.skip)for(let i=0;i<n;i++)part({x:x+rnd(-5,3),y:rnd(.2,2.6),z:z+rnd(-3,3),vx:rnd(1.2,3)*p,vy:rnd(-.2,.7),vz:rnd(-.6,.6),l:rnd(2.4,4.6),s:rnd(.05,.1),r:rnd(1,1.2),gg:rnd(1,1.25),b:rnd(1.05,1.3),k:4,w:rnd(6),fi:1,rv:rnd(-4,4)});};
const SIT={legL:[-1.02,0,.05],shinL:[1.0,0,0],legR:[-1.06,0,-.05],shinR:[1.05,0,0]},HOLD={armL:[-.78,0,.10],foreL:[-1.02,0,-.42],armR:[-.74,0,-.06],foreR:[-1.02,0,.40],spine:[.10,0,0],head:[.24,0,0]};
let shut=null,live=[];const every=f=>{G.updaters.add(f);live.push(f);};
function pair(sx=-.27,rx=.27){const y=A(me,'syu2',sx,-1.12,0),r=A('리엘','riel2',rx,-1.12,0);for(const a of[y,r]){a.pose=a.gown||a.k==='riel2'?'sit':'low';a.yaw=a.aim=0;}hush(y,r);r.r.sp.fat=1.3;return[y,r];}
const hush=(...l)=>{for(const a of l){a.arm(false);for(const w of[a.r.w,a.r.sh])if(w)w.visible=false;}};
const sit=a=>{a.path=null;a.z=-1.12;a.pose=a.gown||a.k==='riel2'?'sit':'low';a.aim=0;a.free=0;};
function hold_(r){const b=book(r);r.g.parent.add(b);const f=()=>{if(!G.actors.has(r)){b.removeFromParent();G.updaters.delete(f);return;}b.userData.pose();};G.updaters.add(f);f();return b;}
const scribble=(r,on)=>{r.wr=on;if(r.wf)return;r.wf=1;every(()=>{if(!r.fix||!r.wr)return;const t=G.time*9;r.fix.foreR=[HOLD.foreR[0]+Math.sin(t)*.05,0,HOLD.foreR[2]+Math.sin(t*.37)*.07];r.fix.handR=[.2+Math.sin(t*1.3)*.08,0,0];});};
// one line down the cheek, slowly
const streak=(a,d=-1,t=2.4)=>{const f=a.k==='riel2',m=new THREE.MeshBasicMaterial({color:new THREE.Color(1.25,1.4,1.6),transparent:true,opacity:.78,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}),g=new THREE.Group(),l=new THREE.Mesh(new THREE.PlaneGeometry(.0042,1).translate(0,-.5,0),m),o=new THREE.Mesh(new THREE.CircleGeometry(.0048,12),m);g.add(l,o);g.position.set(d*.034,.050,f?.0985:.1010);g.rotation.y=d*.30;l.renderOrder=o.renderOrder=3;a.r.b.head.add(g);return tween(t,k=>{const L=.002+.042*k;l.scale.y=L;o.position.y=-L;o.scale.y=1.35;},k=>k*k);};
// a folded handkerchief in the right hand
const cloth=a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.075,.012,.075),new THREE.MeshStandardMaterial({color:0xfffaf0,roughness:.9,emissive:0xfff4e0,emissiveIntensity:.15}));m.castShadow=true;a.g.parent.add(m);const f=()=>{if(!G.actors.has(a)||a.noCloth){m.removeFromParent();G.updaters.delete(f);return;}m.position.copy(a.r.b.handR.getWorldPosition(new THREE.Vector3()));m.position.y+=.012;m.position.x-=.05;m.position.z+=.03;m.rotation.set(.35,.5,.1);};G.updaters.add(f);f();};
// his hands on his knees, hers folded on the closed book (angles: tools/hands.mjs 2)
const HY={armL:[-0.16,-0.013,-0.083],foreL:[-1.105,-1.404,-0.236],handL:[0.017,-0.289,0.587],armR:[-0.098,0.194,0.036],foreR:[-0.993,1.159,-0.012],handR:[0.062,0.362,-0.633]},
 HR={armL:[-0.076,-0.363,0.145],foreL:[-1.207,-0.819,-0.137],handL:[-0.82,-0.494,0.102],armR:[-0.65,0.655,-0.448],foreR:[-1.123,0.441,1.348],handR:[0.057,0.552,-1.01]};
const SP=[.05,0,-.03];
export async function epilogue(kind){
  if(kind==='nil')return reunion();
  G.skip=false;G.tears=0;UI.log.length=0;document.getElementById('ui').classList.add('film');post.fade=1;const adv=UI.adv;UI.adv=true;
  try{await third();await dusk();}finally{UI.adv=adv;for(const f of live)G.updaters.delete(f);live=[];document.getElementById('ui').classList.remove('film');cam.raw=0;UI.sub();await out(1.2);G.skip=false;cine(false);clear();shut?.removeFromParent();shut=null;playBgm(null);}}
const field=async(o={})=>{await stage('mint','spring',{d:12,log:1,far:1,...o});cam.raw=1;};
// ===================================================================== 이름: 세 번째 봄
async function third(){
  await field({bgm:'dream'});const[y,r]=pair(-.27,.27),by=blush(y),br=blush(r);y.pose='stand';y.x=-2.3;y.z=.7;y.yaw=y.aim=2.7;y.fix={head:[.16,.1,0]};r.fix={...SIT,...HOLD};const bk=hold_(r);scribble(r,1);
  // 1. the field, two people apart
  cut({x:-1,y:4.6,z:-3,dist:17,pitch:.16,yaw:.75,fov:32},{x:-.95,y:1.0,z:-.4,dist:7.4,pitch:.07,yaw:.12},9,k=>1-(1-k)**2.4);await inn(2.4);UI.place('이스테니아','그리고, 세 번째 봄');await W(3.4);await note('봄. 이스테니아. 바람 좋음.',3.2);
  // 2. he comes over and sits down without a word
  y.fix=null;y.aim=undefined;cut({x:-.1,y:.98,z:-1,dist:4.9,pitch:.05,yaw:.3},{dist:4.2,yaw:.18},9);y.go([[-1.4,.5],[-.3,-.62]],1.5);await W(2.3);fixTo(r,{head:[.10,-.3,0]},.6);y.path=null;y.aim=0;await W(.7);y.pose='low';y.x=-.27;tween(.5,k=>{y.z=-.62-.5*k;});fixTo(y,{...HY,spine:SP},.9);await W(.8);fixTo(r,{head:HOLD.head},.8);await W(1.4);
  // 3. both look at the flowers
  cut({x:0,y:.95,z:-1.1,dist:4.3,pitch:.05,yaw:-.16},{dist:3.7,yaw:-.04},10);petals(-2,0,50);y.fix={...HY,spine:SP,head:[-.05,.05,0]};await W(1.6);await s(y,'......많군요.',2.2);await W(.3);await s(r,'또 그 말.',1.8);await W(.6);
  // 4. her profile, the pen
  cut({x:.27,y:1.03,z:-1.08,dist:2.0,pitch:.02,yaw:.95},{dist:1.75,yaw:.85},8);await W(.5);await UI.sub(me,'그리고.',{c:SY,p:'syu',d:1.6});r.wr=0;await W(.7);await fixTo(r,{head:[.10,-.05,0]},.6);await s(r,'......그리고?',1.8);
  // 5. he is not looking at the flowers
  y.aim=.42;y.fix={...HY,spine:SP,head:[.03,.55,.02]};cut({x:-.2,y:1.09,z:-1.1,dist:1.9,pitch:0,yaw:.02},{dist:1.6,yaw:-.06},8);await W(1.3);await s(y,'예쁩니다.',2.2);await W(.5);
  // 6. she looks down; the pen does not move
  cut({x:.28,y:1.03,z:-1.1,dist:1.8,pitch:.02,yaw:-.25},{dist:1.5,yaw:-.16},9);r.emo='wide';await W(.7);br(1,1.4);r.emo='';fixTo(r,{head:[.34,.10,0]},1.1);await W(1.7);await s(r,'......적어 둘게요.',2.4);await W(1);
  // 7. a tear he has not noticed
  y.aim=0;y.fix={...HY,spine:SP,head:[-.03,.05,0]};cut({x:-.26,y:1.11,z:-1.1,dist:1.8,pitch:0,yaw:-.18},{dist:1.5,yaw:-.08},9);by(.35);await W(.8);await streak(y,-1,2.6);await W(.4);cut({x:0,y:1.0,z:-1.1,dist:3.0,pitch:.04,yaw:.1},{dist:2.6,yaw:0},11);cloth(r);bk.userData.k=.12;r.fix.armL=[-.62,0,0];r.fix.foreL=[-.9,0,-.36];fixTo(r,{head:[.04,-.55,.03],armR:[-1.02,0,-.42],foreR:[-.55,0,.16],handR:[0,0,0]},.9);await W(.9);await s(r,'또 우네요.',2);fixTo(y,{head:[.05,.5,0]},.5);await W(.6);y.emo='smile';await s(y,'네.',1.3);await s(y,'좋아서요.',2.4);r.emo='smile';await W(1.6);}
// ===================================================================== the same evening
async function dusk(){await out(1.4);await stage('mint','dusk',{d:12,log:1,far:1});const[y,r]=pair(-.235,.175);y.fix={spine:[.05,0,-.03],head:[.05,.12,-.15],...HY};r.fix={...SIT,spine:[.07,0,.15],head:[.03,-.12,.40],...HR};r.eyes=0;y.emo=r.emo='smile';post.fade=1;
  {const g=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,emissive:c,emissiveIntensity:.12}),b=(w,h,d,c,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(c));q.position.set(x,y,z);q.castShadow=true;g.add(q);};b(.19,.007,.15,0x2f5cc0,0,.0135,0);b(.19,.007,.15,0x2f5cc0,0,-.0135,0);b(.008,.034,.15,0x2f5cc0,-.095,0,0);b(.178,.020,.140,0xf6efdc,.002,0,0);g.position.set(.175,.524,-.870);g.rotation.x=.22;r.g.parent.add(g);shut=g;}
  cut({x:0,y:1.05,z:-1.1,dist:3.6,pitch:.05,yaw:.42},{x:0,y:2.4,z:-2,dist:15,pitch:.10,yaw:-.12,fov:32},14,k=>k*k*(3-2*k));petals(-2,-1,60,.7);await inn(1.8);await W(2.6);
  await W(1.6);await note('같이 봐서 다행이라고, 이번에는 내가 말했다.',4.6);petals(-3,-1,60,.8);await W(3);await out(2.8);}
