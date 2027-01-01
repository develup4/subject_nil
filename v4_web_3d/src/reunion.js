// 엔딩 '무제'의 후일담: 서로를 잊은 두 사람이 다시 만나는 날. 4.9.0 그대로 두고, 기댈 때의 손만 고쳤다.
import {G,cam,post,to,hold,tween,part,burst,light,rnd,THREE,wait as W} from './engine.js';
import {UI} from './ui.js';import {sfx,playBgm} from './audio.js';
import {A as A_,stage,clear,out,inn,cine,KEYS} from './scenario.js';
const A=(...q)=>{const a=A_(...q);a.r.sp.loose=1;return a;};
const cut=(o,p,t=8,e=k=>k)=>{hold(cam,...KEYS);cam.raw=1;Object.assign(cam,{fov:30,...o});post.focus=null;return to(cam,p,t,e);};
const SY='#a9d0ff',RI='#ffb9cb',NIL='#8ff0cf';
let me='슈린츠';const s=(a,t,d)=>{const n=a.k==='syu'?me:'리엘';if(!G.skip)a.talk=Math.min(3.4,t.replace(/[.\s]/g,'').length*.07);return UI.sub(n,t,{c:a.k==='syu'?(me==='□'?NIL:SY):RI,p:a.k==='syu'?'syu':'riel',d}).then(()=>{a.talk=0;});},note=(t,d)=>UI.sub('',t,{note:1,d});
// ---- props and small acting
const book=a=>{const g=new THREE.Group(),m=(c,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:.8,emissive:c,emissiveIntensity:e}),cv=m(0x2f5cc0,.12),pp=m(0xf6efdc,.18);for(const d of[-1,1]){const h=new THREE.Group(),c=new THREE.Mesh(new THREE.BoxGeometry(.125,.012,.18),cv),p=new THREE.Mesh(new THREE.BoxGeometry(.115,.016,.168),pp);c.position.set(d*.0635,0,0);p.position.set(d*.06,.012,0);h.add(c,p);h.rotation.z=d*.2;g.add(h);}g.userData.pose=()=>{const L=a.r.b.handL.getWorldPosition(new THREE.Vector3()),R=a.r.b.handR.getWorldPosition(new THREE.Vector3());g.position.copy(L).lerp(R,g.userData.k??.42);g.position.y+=g.userData.dy??.045;g.position.z+=g.userData.dz??0;g.rotation.set(g.userData.rx??.55,a.yaw,0,'YXZ');};g.traverse(q=>{q.castShadow=true;});return g;};
const blush=a=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,70,80,1)');q.addColorStop(.5,'rgba(255,86,94,.55)');q.addColorStop(1,'rgba(255,110,110,0)');x.fillStyle=q;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});const f=a.k==='riel';for(const d of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.044,.024),m);p.position.set(d*.040,.036,f?.0955:.0985);p.rotation.y=d*.42;p.renderOrder=2;a.r.b.head.add(p);}return(v,t=.8)=>to(m,{opacity:v},t);};
const fixTo=(a,f,t=1)=>{const o=a.fix||(a.fix={}),b=a.r.b,st={};for(const k in f){o[k]=o[k]||[b[k].rotation.x,b[k].rotation.y,b[k].rotation.z];st[k]=[...o[k]];}return tween(t,k=>{for(const n in f)o[n]=f[n].map((v,i)=>st[n][i]+(v-st[n][i])*k);});};
const head=a=>a.r.b.head.getWorldPosition(new THREE.Vector3());
const tears=(a,n=5)=>{if(G.skip)return;let i=0;const f=()=>{if(i++>=n||!G.actors.has(a))return;const h=head(a),q=a.yaw+(a.hy||0),d=i%2?1:-1;part({x:h.x+Math.sin(q)*.09+Math.cos(q)*.036*d,y:h.y+.035,z:h.z+Math.cos(q)*.09-Math.sin(q)*.036*d,vy:-.22,l:1.1,s:.03,r:.9,gg:1.3,b:2,k:3});W(.5).then(f);};f();};
const petals=(x,z,n=60,p=1)=>{if(!G.skip)for(let i=0;i<n;i++)part({x:x+rnd(-5,3),y:rnd(.2,2.6),z:z+rnd(-3,3),vx:rnd(1.2,3)*p,vy:rnd(-.2,.7),vz:rnd(-.6,.6),l:rnd(2.4,4.6),s:rnd(.05,.1),r:rnd(1,1.2),gg:rnd(1,1.25),b:rnd(1.05,1.3),k:4,w:rnd(6),fi:1,rv:rnd(-4,4)});};
const SIT={legL:[-1.02,0,.05],shinL:[1.0,0,0],legR:[-1.06,0,-.05],shinR:[1.05,0,0]},HOLD={armL:[-.78,0,.10],foreL:[-1.02,0,-.42],armR:[-.74,0,-.06],foreR:[-1.02,0,.40],spine:[.10,0,0],head:[.24,0,0]};
let live=[];const every=f=>{G.updaters.add(f);live.push(f);};
function pair(sx=-.27,rx=.27){const y=A(me,'syu',sx,-1.12,0),r=A('리엘','riel',rx,-1.12,0);for(const a of[y,r]){a.pose=a.gown||a.k==='riel2'?'sit':'low';a.yaw=a.aim=0;}hush(y,r);return[y,r];}
const hush=(...l)=>{for(const a of l){a.arm(false);for(const w of[a.r.w,a.r.sh])if(w)w.visible=false;}};
const sit=a=>{a.path=null;a.z=-1.12;a.pose=a.gown||a.k==='riel2'?'sit':'low';a.aim=0;a.free=0;};
function hold_(r){const b=book(r);r.g.parent.add(b);const f=()=>{if(!G.actors.has(r)){b.removeFromParent();G.updaters.delete(f);return;}b.userData.pose();};G.updaters.add(f);f();return b;}
const scribble=(r,on)=>{r.wr=on;if(r.wf)return;r.wf=1;every(()=>{if(!r.fix||!r.wr)return;const t=G.time*9;r.fix.foreR=[HOLD.foreR[0]+Math.sin(t)*.05,0,HOLD.foreR[2]+Math.sin(t*.37)*.07];r.fix.handR=[.2+Math.sin(t*1.3)*.08,0,0];});};
// one head on one shoulder; his hands on his knees, her hand over his (angles: tools/hands.mjs)
const HY={armL:[-0.262,-0.506,0.142],foreL:[-0.717,-0.886,-0.195],handL:[0.214,-0.238,0.895],armR:[-0.159,-0.111,0.109],foreR:[-1.071,1.227,0.363],handR:[0.022,0.521,-0.805]},
 HR={armL:[-0.077,0.252,-0.188],foreL:[-0.865,-1.013,-0.334],handL:[-0.371,-0.827,0.217],armR:[-0.176,0.518,-0.595],foreR:[-0.148,0.219,-0.371],handR:[0.072,0.311,-0.637]};
const lean=(y,r,t=1.6)=>Promise.all([fixTo(r,{spine:[.07,0,.15],head:[.03,-.12,.40]},t),fixTo(y,{spine:[.05,0,-.03],head:[.05,.12,-.15]},t*1.2)]);
export async function reunion(){const kind='nil';
  G.skip=false;G.tears=0;UI.log.length=0;me=kind==='nil'?'□':'슈린츠';document.getElementById('ui').classList.add('film');post.fade=1;const adv=UI.adv;UI.adv=true;
  try{await again();await dusk(kind);}finally{UI.adv=adv;for(const f of live)G.updaters.delete(f);live=[];document.getElementById('ui').classList.remove('film');cam.raw=0;UI.sub();await out(1.2);G.skip=false;cine(false);clear();playBgm(null);}}
const field=async(o={})=>{await stage('mint','spring',{d:12,log:1,far:1,...o});cam.raw=1;};
// ===================================================================== 무제: 다시, 처음 뵙겠습니다
async function again(){
  await field({bgm:'dream'});const r=A('리엘','riel',.1,8.4,1),y=A(me,'syu',1.9,-3.4,1);hush(r,y);const by=blush(y),br=blush(r);y.visible=false;y.yaw=y.aim=2.7;
  cut({x:0,y:4.4,z:1,dist:16,pitch:.14,yaw:-.7,fov:32},{x:.1,y:1.1,z:3,dist:8,pitch:.05,yaw:-.1},9,k=>1-(1-k)**2.2);r.go([[-.1,1.5]],1.15);await inn(2.6);UI.place('이스테니아','그리고, 몇 번째인지 모를 봄');await W(2.6);await note('파란 책에 적힌 곳을 하나씩 걸어 보기로 했다.',3.4);await note('산장. 강가. 그리고, 여기.',3.2);
  cut({x:.05,y:1.35,z:2,dist:3.4,pitch:.02,yaw:2.6},{dist:2.9},7);await W(1.6);r.path=null;r.aim=Math.PI;r.fix={...HOLD};const b=hold_(r);await W(.8);if(!G.skip)await UI.book([['민트 꽃밭. □와 같이 봤다.','같이 봐서 다행이라고, □가 말함.']]);
  r.emo='sad';await s(r,'......이 사람은, 누구였을까.',2.8);r.emo='';
  // the wind, and a voice
  sfx('wave');petals(-2,1,90,1.3);r.x=-.1;r.z=1.4;y.visible=true;y.appear(.1);cut({x:-.05,y:1.42,z:1.4,dist:2.6,pitch:.02,yaw:2.75},{dist:2.2},6);await W(1.4);await UI.sub('□','......많군요.',{c:NIL,p:'syu',d:2.4});r.emo='wide';await fixTo(r,{head:[-.02,0,0]},.25);await W(1.2);
  cut({x:.9,y:1.2,z:-1,dist:7.6,pitch:.04,yaw:.16},{dist:6.2,yaw:.05},9);await W(1);r.aim=2.72;await W(1.2);petals(-1,-2,40);
  await s(r,'......방금, 뭐라고 했어요?');y.aim=-.35;await W(.9);cut({x:1.9,y:1.42,z:-3.4,dist:2.8,pitch:0,yaw:.28},{dist:2.3},7);await s(y,'꽃 말입니다. 많다고.');cut({x:-.1,y:1.40,z:1.4,dist:2.4,pitch:.02,yaw:2.45},{dist:2.1},6);r.emo='';await s(r,'......그리고?',2);await note('왜 그렇게 물었는지는, 나도 모르겠다.',3);
  cut({x:1.9,y:1.44,z:-3.4,dist:2.2,pitch:0,yaw:.1},{dist:1.8},8);await W(.8);await s(y,'......',1.4);await s(y,'그리고. 같이 봐서, 다행입니다.',3.2);cut({x:-.1,y:1.42,z:1.4,dist:2.1,pitch:.02,yaw:2.6},{dist:1.75},8);r.emo='sad';tears(r,12);await W(2.6);
  cut({x:.8,y:1.1,z:-.9,dist:6.4,pitch:.04,yaw:-.35},{x:.3,z:.2,dist:4.4,yaw:-.12},7);y.aim=undefined;y.go([[.5,.35]],1.5);await W(1.6);await s(y,'왜 우십니까?',1.8);r.aim=2.6;await s(r,'모르겠어요. ...하나도, 모르겠는데.',2.8);y.aim=-.52;
  await fixTo(y,{armR:[-1.05,0,.08],foreR:[-.7,0,0],spine:[.08,0,0]},.9);{const h=y.r.b.handR.getWorldPosition(new THREE.Vector3());if(!G.skip)burst(h.x,h.y,h.z,8,{r:.5,gg:1.6,b:.9,k:4,v:.6,g:-.2,s:.07,l:1.4});}cut({x:.5,y:1.38,z:.35,dist:2.6,pitch:0,yaw:.32},{dist:2.3},8);await s(y,'민트입니다. 씹으면 좀 나아요.');y.emo='smile';await s(y,'저도 툭하면 울거든요.');y.emo='';
  cut({x:.2,y:1.2,z:.9,dist:3.8,pitch:.03,yaw:1.0},{dist:3.4,yaw:.85},9);r.emo='smile';fixTo(y,{armR:[-.1,0,-.14],foreR:[-.2,0,0],spine:[0,0,0]},1);await s(r,'......이름이 뭐예요?');await s(y,'없습니다.');cut({x:.5,y:1.38,z:.35,dist:2.3,pitch:0,yaw:.2},{dist:2},8);await s(y,'눈을 떠 보니 이 꽃밭이었습니다. 그 앞은... 전부 빈칸이에요.',3.8);
  cut({x:-.1,y:1.38,z:1.4,dist:2.3,pitch:.02,yaw:2.45},{dist:1.95},9);r.emo='wide';await fixTo(r,{head:[.30,0,0]},.7);await W(1);r.emo='smile';fixTo(r,{head:[-.02,0,0]},.7);await s(r,'저한테, 빈칸만 잔뜩 있는 책이 한 권 있는데요.',3.2);await s(r,'......제가 적어도 돼요?',2.6);cut({x:.5,y:1.40,z:.35,dist:2.1,pitch:0,yaw:.12},{dist:1.85},6);await W(.7);y.emo='smile';await s(y,'네.',2);
  // on the log
  await out(.9);clear();G.stage=true;const[y2,r2]=pair(-.27,.27),by2=blush(y2),br2=blush(r2);r2.fix={...SIT,...HOLD};const b2=hold_(r2);scribble(r2,1);y2.fix={head:[.12,.42,.04],spine:[.1,.12,0]};post.fade=1;cut({x:0,y:.98,z:-1.1,dist:4.2,pitch:.05,yaw:.3},{dist:3.5,yaw:.12},12);await inn(.9);await W(1);await s(y2,'글씨가... 낯이 익습니다.');fixTo(r2,{head:[.05,-.4,.03]},.6);r2.wr=0;await s(r2,'저는, 목소리가요.',2.2);br2(.6);await W(.8);await s(y2,'뭐라고 적었습니까?',1.9);r2.emo='smile';if(!G.skip)await UI.book([['그의 이름은 □.'],['그의 이름은 슈린츠.']]);me='슈린츠';
  cut({x:-.27,y:1.10,z:-1.1,dist:2.2,pitch:0,yaw:.3},{dist:1.85},9);y2.emo='wide';await W(1.4);y2.emo='smile';await s(y2,'......좋은 이름이네요.',2.6);await s(y2,'누가 지었을까요.',2.2);cut({x:.28,y:1.04,z:-1.1,dist:2.2,pitch:.02,yaw:-.32},{dist:1.8},9);r2.emo='sad';tears(r2,6);await W(.8);r2.emo='joy';await s(r2,'글쎄요. 아주 많이 울던 사람이요.',3.2);
  cut({x:0,y:1.0,z:-1.1,dist:3.1,pitch:.04,yaw:-.12},{dist:2.6,yaw:.1},11);r2.emo='smile';y2.emo='sad';tears(y2,8);r2.x=.225;y2.x=-.235;r2.wr=0;tween(2,k=>Object.assign(b2.userData,{k:.42*(1-k),dy:.045-.080*k,dz:.05*k,rx:.55-.1*k}));fixTo(y2,HY,1.6);fixTo(r2,HR,2.2);await W(.8);await lean(y2,r2,1.8);r2.eyes=0;by2(.8);y2.emo='smile';await W(2.2);}
// ===================================================================== both films end on the same evening
async function dusk(kind){await out(1.4);await stage('mint','dusk',{d:12,log:1,far:1});const[y,r]=pair(-.235,.225);y.fix={spine:[.05,0,-.03],head:[.05,.12,-.15],...HY};r.fix={...SIT,spine:[.07,0,.15],head:[.03,-.12,.40],...HR};r.eyes=0;y.emo=r.emo='smile';blush(y)(.5,0);blush(r)(.5,0);post.fade=1;
  cut({x:0,y:1.05,z:-1.1,dist:3.4,pitch:.05,yaw:.5},{x:0,y:2.4,z:-2,dist:15,pitch:.10,yaw:-.12,fov:32},17,k=>k*k*(3-2*k));petals(-2,-1,60,.7);await inn(1.8);await W(2.4);
  const L=kind==='nil'?['‘꽃이 많다고 함. 그리고, 같이 봐서 다행이라고 함.’','‘내일도 같이 보기로 했다.’']:['‘세 번째 봄. 꽃이 많았음. 그리고 예뻤다고 함.’','‘같이 봐서 다행이라고, 이번에는 내가 말했다.’'];for(const t of L)await note(t.slice(1,-1),4);petals(-3,-1,60,.8);await W(2);if(!G.skip)await UI.book([kind==='nil'?['다음 장부터는','빈칸이 없음.']:['다음 장부터는','둘이 같이 적기로 함.']]);await out(2.6);}
