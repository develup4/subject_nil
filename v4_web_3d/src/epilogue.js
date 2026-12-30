// 크레딧이 끝난 뒤의 짧은 영화. 두 사람은 싸울 때와 다른 옷을 입는다. 엔딩 '이름'은 함께 맞는 세 번째 봄, 엔딩 '무제'는 서로를 잊은 두 사람이 다시 만나는 날
import {G,cam,post,to,hold,tween,part,burst,light,rnd,THREE,wait as W} from './engine.js';
import {UI} from './ui.js';import {sfx,playBgm} from './audio.js';
import {A,stage,clear,out,inn,cine,KEYS} from './scenario.js';
const cut=(o,p,t=8,e=k=>k)=>{hold(cam,...KEYS);cam.raw=1;Object.assign(cam,{fov:30,...o});post.focus=null;return to(cam,p,t,e);};
const SY='#a9d0ff',RI='#ffb9cb',NIL='#8ff0cf';
let me='슈린츠';const s=(a,t,d)=>{const n=a.k==='syu2'?me:'리엘';if(!G.skip)a.talk=Math.min(3.4,t.replace(/[.\s]/g,'').length*.07);return UI.sub(n,t,{c:a.k==='syu2'?(me==='□'?NIL:SY):RI,p:a.k.slice(0,-1),d}).then(()=>{a.talk=0;});},note=(t,d)=>UI.sub('',t,{note:1,d});
// ---- props and small acting
const book=a=>{const g=new THREE.Group(),m=(c,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:.8,emissive:c,emissiveIntensity:e}),cv=m(0x2f5cc0,.12),pp=m(0xf6efdc,.18);for(const d of[-1,1]){const h=new THREE.Group(),c=new THREE.Mesh(new THREE.BoxGeometry(.125,.012,.18),cv),p=new THREE.Mesh(new THREE.BoxGeometry(.115,.016,.168),pp);c.position.set(d*.0635,0,0);p.position.set(d*.06,.012,0);h.add(c,p);h.rotation.z=d*.2;g.add(h);}g.userData.pose=()=>{const L=a.r.b.handL.getWorldPosition(new THREE.Vector3()),R=a.r.b.handR.getWorldPosition(new THREE.Vector3());g.position.copy(L).lerp(R,g.userData.k??.42);g.position.y+=.045;g.rotation.set(g.userData.rx??.55,a.yaw,0,'YXZ');};g.traverse(q=>{q.castShadow=true;});return g;};
const blush=a=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,70,80,1)');q.addColorStop(.5,'rgba(255,86,94,.55)');q.addColorStop(1,'rgba(255,110,110,0)');x.fillStyle=q;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});const f=a.k==='riel2';for(const d of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.044,.024),m);p.position.set(d*.040,.036,f?.0955:.0985);p.rotation.y=d*.42;p.renderOrder=2;a.r.b.head.add(p);}return(v,t=.8)=>to(m,{opacity:v},t);};
const fixTo=(a,f,t=1)=>{const o=a.fix||(a.fix={}),b=a.r.b,st={};for(const k in f){o[k]=o[k]||[b[k].rotation.x,b[k].rotation.y,b[k].rotation.z];st[k]=[...o[k]];}return tween(t,k=>{for(const n in f)o[n]=f[n].map((v,i)=>st[n][i]+(v-st[n][i])*k);});};
const head=a=>a.r.b.head.getWorldPosition(new THREE.Vector3());
const tears=(a,n=5)=>{if(G.skip)return;let i=0;const f=()=>{if(i++>=n||!G.actors.has(a))return;const h=head(a),q=a.yaw+(a.hy||0),d=i%2?1:-1;part({x:h.x+Math.sin(q)*.09+Math.cos(q)*.036*d,y:h.y+.035,z:h.z+Math.cos(q)*.09-Math.sin(q)*.036*d,vy:-.22,l:1.1,s:.03,r:.9,gg:1.3,b:2,k:3});W(.5).then(f);};f();};
const petals=(x,z,n=60,p=1)=>{if(!G.skip)for(let i=0;i<n;i++)part({x:x+rnd(-5,3),y:rnd(.2,2.6),z:z+rnd(-3,3),vx:rnd(1.2,3)*p,vy:rnd(-.2,.7),vz:rnd(-.6,.6),l:rnd(2.4,4.6),s:rnd(.05,.1),r:rnd(1,1.2),gg:rnd(1,1.25),b:rnd(1.05,1.3),k:4,w:rnd(6),fi:1,rv:rnd(-4,4)});};
const SIT={legL:[-1.02,0,.05],shinL:[1.0,0,0],legR:[-1.06,0,-.05],shinR:[1.05,0,0]},HOLD={armL:[-.78,0,.10],foreL:[-1.02,0,-.42],armR:[-.74,0,-.06],foreR:[-1.02,0,.40],spine:[.10,0,0],head:[.24,0,0]};
let live=[];const every=f=>{G.updaters.add(f);live.push(f);};
function pair(sx=-.27,rx=.27){const y=A(me,'syu2',sx,-1.12,0),r=A('리엘','riel2',rx,-1.12,0);for(const a of[y,r]){a.pose='sit';a.yaw=a.aim=0;}hush(y,r);return[y,r];}
const hush=(...l)=>{for(const a of l){a.arm(false);for(const w of[a.r.w,a.r.sh])if(w)w.visible=false;}};
const sit=a=>{a.path=null;a.z=-1.12;a.pose='sit';a.aim=0;a.free=0;};
function hold_(r){const b=book(r);r.g.parent.add(b);const f=()=>{if(!G.actors.has(r)){b.removeFromParent();G.updaters.delete(f);return;}b.userData.pose();};G.updaters.add(f);f();return b;}
const scribble=(r,on)=>{r.wr=on;if(r.wf)return;r.wf=1;every(()=>{if(!r.fix||!r.wr)return;const t=G.time*9;r.fix.foreR=[HOLD.foreR[0]+Math.sin(t)*.05,0,HOLD.foreR[2]+Math.sin(t*.37)*.07];r.fix.handR=[.2+Math.sin(t*1.3)*.08,0,0];});};
// one line down the cheek, slowly
const streak=(a,d=-1,t=2.4)=>{const f=a.k==='riel2',m=new THREE.MeshBasicMaterial({color:new THREE.Color(1.25,1.4,1.6),transparent:true,opacity:.78,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}),g=new THREE.Group(),l=new THREE.Mesh(new THREE.PlaneGeometry(.0042,1).translate(0,-.5,0),m),o=new THREE.Mesh(new THREE.CircleGeometry(.0048,12),m);g.add(l,o);g.position.set(d*.034,.050,f?.0985:.1010);g.rotation.y=d*.30;l.renderOrder=o.renderOrder=3;a.r.b.head.add(g);return tween(t,k=>{const L=.002+.042*k;l.scale.y=L;o.position.y=-L;o.scale.y=1.35;},k=>k*k);};
// a folded handkerchief in the right hand
const cloth=a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.075,.012,.075),new THREE.MeshStandardMaterial({color:0xfffaf0,roughness:.9,emissive:0xfff4e0,emissiveIntensity:.15}));m.castShadow=true;a.g.parent.add(m);const f=()=>{if(!G.actors.has(a)||a.noCloth){m.removeFromParent();G.updaters.delete(f);return;}m.position.copy(a.r.b.handR.getWorldPosition(new THREE.Vector3()));m.position.y+=.012;m.position.x-=.05;m.position.z+=.03;m.rotation.set(.35,.5,.1);};G.updaters.add(f);f();};
export async function epilogue(kind){
  G.skip=false;G.tears=0;UI.log.length=0;me=kind==='nil'?'□':'슈린츠';document.getElementById('ui').classList.add('film');post.fade=1;const adv=UI.adv;UI.adv=true;
  try{await(kind==='nil'?again:third)();await dusk(kind);}finally{UI.adv=adv;for(const f of live)G.updaters.delete(f);live=[];document.getElementById('ui').classList.remove('film');cam.raw=0;UI.sub();await out(1.2);G.skip=false;cine(false);clear();playBgm(null);}}
const field=async(o={})=>{await stage('mint','spring',{d:12,log:1,far:1,...o});cam.raw=1;};
// ===================================================================== 이름: 세 번째 봄
async function third(){
  await field({bgm:'dream'});const[y,r]=pair(-.27,.27),by=blush(y),br=blush(r);y.pose='stand';y.x=-2.3;y.z=.7;y.yaw=y.aim=2.7;y.fix={head:[.16,.1,0]};r.fix={...SIT,...HOLD};const bk=hold_(r);scribble(r,1);
  // 1. the field, two people apart
  cut({x:-1,y:4.6,z:-3,dist:17,pitch:.16,yaw:.75,fov:32},{x:-.95,y:1.0,z:-.4,dist:7.4,pitch:.07,yaw:.12},9,k=>1-(1-k)**2.4);await inn(2.4);UI.place('이스테니아','그리고, 세 번째 봄');await W(3.4);await note('봄. 이스테니아. 바람 좋음.',3.2);
  // 2. he comes over and sits down without a word
  y.fix=null;y.aim=undefined;cut({x:-.1,y:.98,z:-1,dist:4.9,pitch:.05,yaw:.3},{dist:4.2,yaw:.18},9);y.go([[-1.4,.5],[-.3,-.62]],1.5);await W(2.3);fixTo(r,{head:[.10,-.3,0]},.6);y.path=null;y.aim=0;await W(.7);y.pose='sit';y.x=-.27;tween(.5,k=>{y.z=-.62-.5*k;});await W(.8);fixTo(r,{head:HOLD.head},.8);await W(1.4);
  // 3. both look at the flowers
  cut({x:0,y:.95,z:-1.1,dist:4.3,pitch:.05,yaw:-.16},{dist:3.7,yaw:-.04},10);petals(-2,0,50);y.fix={head:[-.05,.05,0]};await W(1.6);await s(y,'......많군요.',2.2);await W(.3);await s(r,'또 그 말.',1.8);await W(.6);
  // 4. her profile, the pen
  cut({x:.27,y:1.03,z:-1.08,dist:2.0,pitch:.02,yaw:.95},{dist:1.75,yaw:.85},8);await W(.5);await UI.sub(me,'그리고.',{c:SY,p:'syu',d:1.6});r.wr=0;await W(.7);await fixTo(r,{head:[.10,-.05,0]},.6);await s(r,'......그리고?',1.8);
  // 5. he is not looking at the flowers
  y.aim=.42;y.fix={head:[.03,.55,.02]};cut({x:-.2,y:1.09,z:-1.1,dist:1.9,pitch:0,yaw:.02},{dist:1.6,yaw:-.06},8);await W(1.3);await s(y,'예쁩니다.',2.2);await W(.5);
  // 6. she looks down; the pen does not move
  cut({x:.28,y:1.03,z:-1.1,dist:1.8,pitch:.02,yaw:-.25},{dist:1.5,yaw:-.16},9);r.emo='wide';await W(.7);br(1,1.4);r.emo='';fixTo(r,{head:[.34,.10,0]},1.1);await W(1.7);await s(r,'......적어 둘게요.',2.4);await W(1);
  // 7. a tear he has not noticed
  y.aim=0;y.fix={head:[-.03,.05,0]};cut({x:-.26,y:1.11,z:-1.1,dist:1.8,pitch:0,yaw:-.18},{dist:1.5,yaw:-.08},9);by(.35);await W(.8);await streak(y,-1,2.6);await W(.4);cut({x:0,y:1.0,z:-1.1,dist:3.0,pitch:.04,yaw:.1},{dist:2.6,yaw:0},11);cloth(r);bk.userData.k=.12;r.fix.armL=[-.62,0,0];r.fix.foreL=[-.9,0,-.36];fixTo(r,{head:[.04,-.55,.03],armR:[-1.02,0,-.42],foreR:[-.55,0,.16],handR:[0,0,0]},.9);await W(.9);await s(r,'또 우네요.',2);fixTo(y,{head:[.05,.5,0]},.5);await W(.6);y.emo='smile';await s(y,'네.',1.3);await s(y,'좋아서요.',2.4);r.emo='smile';await W(1.6);}
// ===================================================================== 무제: 다시, 처음 뵙겠습니다
async function again(){
  await field({bgm:'dream'});const r=A('리엘','riel2',.1,8.4,1),y=A(me,'syu2',1.9,-3.4,1);hush(r,y);const by=blush(y),br=blush(r);y.visible=false;y.yaw=y.aim=2.7;
  cut({x:0,y:4.4,z:1,dist:16,pitch:.14,yaw:-.7,fov:32},{x:.1,y:1.1,z:3,dist:8,pitch:.05,yaw:-.1},9,k=>1-(1-k)**2.2);r.go([[-.1,1.5]],1.15);await inn(2.6);UI.place('이스테니아','그리고, 몇 번째인지 모를 봄');await W(2.6);await note('파란 책에 적힌 곳을 하나씩 걸어 보기로 했다.',3.4);await note('산장. 강가. 그리고, 여기.',3.2);
  cut({x:.05,y:1.35,z:2,dist:3.4,pitch:.02,yaw:2.6},{dist:2.9},7);await W(1.6);r.path=null;r.aim=Math.PI;r.fix={...HOLD};const b=hold_(r);await W(.8);if(!G.skip)await UI.book([['민트 꽃밭. □와 같이 봤다.','같이 봐서 다행이라고, □가 말함.']]);
  r.emo='sad';await s(r,'......이 사람은, 누구였을까.',2.8);r.emo='';
  // the wind, and a voice
  sfx('wave');petals(-2,1,90,1.3);r.x=-.1;r.z=1.4;y.visible=true;y.appear(.1);cut({x:-.05,y:1.42,z:1.4,dist:2.6,pitch:.02,yaw:2.75},{dist:2.2},6);await W(1.4);await UI.sub('□','......많군요.',{c:NIL,p:'syu',d:2.4});r.emo='wide';await fixTo(r,{head:[-.02,0,0]},.25);await W(1.2);
  cut({x:.9,y:1.2,z:-1,dist:7.6,pitch:.04,yaw:.16},{dist:6.2,yaw:.05},9);await W(1);r.aim=2.72;await W(1.2);petals(-1,-2,40);
  await s(r,'......방금, 뭐라고 했어요?');y.aim=-.35;await W(.9);cut({x:1.9,y:1.42,z:-3.4,dist:2.8,pitch:0,yaw:.28},{dist:2.3},7);await s(y,'꽃 말입니다. 많다고.');cut({x:-.1,y:1.40,z:1.4,dist:2.4,pitch:.02,yaw:2.45},{dist:2.1},6);r.emo='';await s(r,'......그리고?',2);await note('왜 그렇게 물었는지는, 나도 모르겠다.',3);
  cut({x:1.9,y:1.44,z:-3.4,dist:2.2,pitch:0,yaw:.1},{dist:1.8},8);await W(.8);await s(y,'......',1.4);await s(y,'그리고. 같이 봐서, 다행입니다.',3.2);cut({x:-.1,y:1.42,z:1.4,dist:2.1,pitch:.02,yaw:2.6},{dist:1.75},8);r.emo='sad';streak(r,-1,2.2);streak(r,1,3);await W(2.8);
  cut({x:.8,y:1.1,z:-.9,dist:6.4,pitch:.04,yaw:-.35},{x:.3,z:.2,dist:4.4,yaw:-.12},7);y.aim=undefined;y.go([[.5,.35]],1.5);await W(1.6);await s(y,'왜 우십니까?',1.8);r.aim=2.6;await s(r,'모르겠어요. ...하나도, 모르겠는데.',2.8);y.aim=-.52;
  await fixTo(y,{armR:[-1.05,0,.08],foreR:[-.7,0,0],spine:[.08,0,0]},.9);{const h=y.r.b.handR.getWorldPosition(new THREE.Vector3());if(!G.skip)burst(h.x,h.y,h.z,8,{r:.5,gg:1.6,b:.9,k:4,v:.6,g:-.2,s:.07,l:1.4});}cut({x:.5,y:1.38,z:.35,dist:2.6,pitch:0,yaw:.32},{dist:2.3},8);await s(y,'민트입니다. 씹으면 좀 나아요.');y.emo='smile';await s(y,'저도 툭하면 울거든요.');y.emo='';
  cut({x:.2,y:1.2,z:.9,dist:3.8,pitch:.03,yaw:1.0},{dist:3.4,yaw:.85},9);r.emo='smile';fixTo(y,{armR:[-.1,0,-.14],foreR:[-.2,0,0],spine:[0,0,0]},1);await s(r,'......이름이 뭐예요?');await s(y,'없습니다.');cut({x:.5,y:1.38,z:.35,dist:2.3,pitch:0,yaw:.2},{dist:2},8);await s(y,'눈을 떠 보니 이 꽃밭이었습니다. 그 앞은... 전부 빈칸이에요.',3.8);
  cut({x:-.1,y:1.38,z:1.4,dist:2.3,pitch:.02,yaw:2.45},{dist:1.95},9);r.emo='wide';await fixTo(r,{head:[.30,0,0]},.7);await W(1);r.emo='smile';fixTo(r,{head:[-.02,0,0]},.7);await s(r,'저한테, 빈칸만 잔뜩 있는 책이 한 권 있는데요.',3.2);await s(r,'......제가 적어도 돼요?',2.6);cut({x:.5,y:1.40,z:.35,dist:2.1,pitch:0,yaw:.12},{dist:1.85},6);await W(.7);y.emo='smile';await s(y,'네.',2);
  // on the log
  await out(.9);clear();G.stage=true;const[y2,r2]=pair(-.27,.27);r2.fix={...SIT,...HOLD};hold_(r2);scribble(r2,1);y2.fix={head:[.12,.42,.04],spine:[.1,.12,0]};post.fade=1;cut({x:0,y:.98,z:-1.1,dist:4.2,pitch:.05,yaw:.3},{dist:3.5,yaw:.12},12);await inn(.9);await W(1);await s(y2,'글씨가... 낯이 익습니다.');fixTo(r2,{head:[.05,-.4,.03]},.6);r2.wr=0;await s(r2,'저는, 목소리가요.',2.2);await W(.8);await s(y2,'뭐라고 적었습니까?',1.9);r2.emo='smile';if(!G.skip)await UI.book([['그의 이름은 □.'],['그의 이름은 슈린츠.']]);me='슈린츠';
  cut({x:-.27,y:1.10,z:-1.1,dist:2.2,pitch:0,yaw:.3},{dist:1.85},9);y2.emo='wide';await W(1.4);y2.emo='smile';await s(y2,'......좋은 이름이네요.',2.6);await s(y2,'누가 지었을까요.',2.2);cut({x:.28,y:1.04,z:-1.1,dist:2.2,pitch:.02,yaw:-.32},{dist:1.8},9);r2.emo='sad';tears(r2,6);await W(.8);r2.emo='joy';await s(r2,'글쎄요. 아주 많이 울던 사람이요.',3.2);
  cut({x:0,y:1.0,z:-1.1,dist:3.3,pitch:.04,yaw:-.12},{dist:2.9,yaw:.06},10);r2.emo='smile';y2.emo='sad';tears(y2,6);fixTo(r2,{head:[0,0,0]},1);fixTo(y2,{head:[0,0,0],spine:[.06,0,0]},1);await W(2);y2.emo='smile';await W(1.8);}
// ===================================================================== both films end on the same evening
async function dusk(kind){await out(1.4);await stage('mint','dusk',{d:12,log:1,far:1});const[y,r]=pair(-.225,.225);y.fix={head:[-.03,.10,-.02]};r.fix={...SIT,spine:[.06,0,.03],head:[-.02,-.10,.05],armL:[-.62,0,0],foreL:[-.9,0,-.36],armR:[-.62,0,0],foreR:[-.9,0,.34]};y.emo=r.emo='smile';post.fade=1;
  cut({x:0,y:1.05,z:-1.1,dist:3.6,pitch:.05,yaw:.42},{x:0,y:2.4,z:-2,dist:15,pitch:.10,yaw:-.12,fov:32},kind==='nil'?17:14,k=>k*k*(3-2*k));petals(-2,-1,60,.7);await inn(1.8);await W(2.6);
  if(kind==='nil'){await note('꽃이 많다고 함. 그리고, 같이 봐서 다행이라고 함.',4);await note('내일도 같이 보기로 했다.',4);petals(-3,-1,60,.8);await W(2);if(!G.skip)await UI.book([['다음 장부터는','빈칸이 없음.']]);}
  else{await W(1.6);await note('같이 봐서 다행이라고, 이번에는 내가 말했다.',4.6);petals(-3,-1,60,.8);await W(3);}await out(2.8);}
