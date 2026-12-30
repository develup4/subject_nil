import {THREE,scene,G,Actor,cam,post,hold,view,rnd,clamp,lerp,part,burst,light,slash,ring,pillar,bolt,trail,decal,project,pickGround,wait,to,tween} from './engine.js';
import {map,cell,toCell,loadMap} from './world.js';
import {sfx,playBgm} from './audio.js';
import {UI,opt,$} from './ui.js';
export let B=null;
const DIFF={easy:[.6,.8],normal:[1,1],hard:[1.4,1.18]};
export const DEF={
 syu:{n:'슈린츠',hp:150,mp:40,atk:27,sp:4.3,sk:['dash','spin','nil']},claude:{n:'클로드',hp:120,mp:44,atk:20,sp:4.2,sk:['aid','wind']},park:{n:'파크',hp:190,mp:26,atk:21,sp:3.5,sk:['taunt']},mael:{n:'마엘',hp:165,mp:30,atk:29,sp:3.4,sk:['quake']},roman:{n:'로만',hp:185,mp:30,atk:24,sp:3.4,sk:['taunt','quake']},
 kisisA:{n:'키시스',m:'kisis',hp:130,mp:46,atk:22,sp:4.5,sk:['fire']},filsA:{n:'필스',m:'fils',hp:170,mp:34,atk:27,sp:3.7,sk:['pierce','leap']},rena:{n:'레나',hp:115,mp:60,atk:15,sp:3.6,sk:['aid','pray']},riel:{n:'리엘',hp:115,mp:56,atk:23,sp:3.7,sk:['bolt','ice']},shmar:{n:'슈마르트',hp:195,mp:32,atk:25,sp:3.6,sk:['dash','taunt']},
 ghostice:{n:'눈보라 유령',hp:48,atk:14,sp:2.6,tp:275,ai:'caster',fan:2},slimeice:{n:'얼음 슬라임',hp:56,atk:13,sp:2.6,tp:300,ai:'leap'},warden:{n:'연구소의 파수',hp:620,atk:17,sp:2,tp:330,ai:'king',boss:1,scale:1.9,call:['mush','ghost']},sorrow:{n:'□',hp:880,atk:14,sp:2.1,tp:350,ai:'king',boss:1,scale:2.3,call:['ghost','ghostice']},
 ryumi:{n:'류미',hp:560,atk:14,sp:4.2,tp:340,ai:'ryumi',boss:1},ben:{n:'궁정마법사 벤',hp:640,atk:17,sp:2.8,tp:330,ai:'ben',boss:1},
 thug:{n:'괴한',hp:68,atk:15,sp:2.7,tp:300,ai:'melee'},mage:{n:'괴한 술사',hp:50,atk:19,sp:2.2,tp:255,ai:'caster'},ghost:{n:'유령',hp:46,atk:13,sp:3,tp:330,ai:'melee',reach:1},ghostred:{n:'화염 유령',hp:48,atk:16,sp:2.4,tp:285,ai:'caster',fan:2},slime:{n:'슬라임',hp:38,atk:11,sp:2.4,tp:300,ai:'leap'},slimeb:{n:'용암 슬라임',hp:58,atk:15,sp:2.6,tp:310,ai:'leap'},mush:{n:'독버섯',hp:62,atk:13,sp:1.7,tp:250,ai:'spore'},
 pirate:{n:'해적',hp:66,atk:13,sp:2.8,tp:290,ai:'melee'},bomber:{n:'폭탄 해적',m:'pirate',hp:50,atk:14,sp:2.4,tp:225,ai:'bomb'},fils:{n:'필스',hp:540,atk:14,sp:3.5,tp:330,ai:'spear',boss:1},
 kisis:{n:'키시스',hp:420,atk:19,sp:3.4,tp:400,ai:'kisis',boss:1},boss:{n:'망령의 우두머리',hp:760,atk:25,sp:2,tp:360,ai:'king',boss:1,scale:1.95}};
export const SK={dash:{n:'일섬',mp:8,tp:400,r:4,t:'line',d:'직선으로 베고 지나가요. 지나는 동안 무적'},spin:{n:'회천참',mp:10,tp:450,r:0,t:'self',d:'주위를 모두 베고 밀어내요'},nil:{n:'무제(無題)',mp:24,tp:800,r:5,t:'area',d:'필살기. 3×3칸을 여러 번 베어요'},
 fire:{n:'파이어볼',mp:8,tp:420,r:6,t:'dir',d:'곧게 날아가 터지는 불덩이'},pierce:{n:'관통',mp:7,tp:400,r:4,t:'dir',d:'네 칸을 한 번에 꿰뚫어요'},leap:{n:'도약',mp:12,tp:520,r:4,t:'area',d:'뛰어올라 십자 범위를 내리찍어요'},pray:{n:'기도',mp:16,tp:600,r:0,t:'self',d:'모든 동료를 회복해요'},bolt:{n:'낙뢰',mp:11,tp:500,r:5,t:'area',d:'3×3칸에 번개를 떨어뜨려요'},ice:{n:'빙결',mp:9,tp:450,r:5,t:'dir',d:'일직선의 적을 얼려 멈추게 해요'},
 aid:{n:'응급처치',mp:8,tp:400,r:4,t:'ally',d:'동료 한 명을 회복해요'},wind:{n:'바람 가르기',mp:7,tp:400,r:6,t:'dir',d:'적을 꿰뚫는 바람 칼날'},taunt:{n:'도발',mp:6,tp:350,r:0,t:'self',d:'적의 시선을 끌고 피해를 줄여요'},quake:{n:'대지 가르기',mp:10,tp:500,r:5,t:'dir',d:'땅을 갈라 일직선으로 공격'}};
const COST={step:55,atk:430,def:180,rest:260};
class Unit{
  constructor(k,cx,cz,team,o={}){const d=DEF[k];this.k=k;this.d=d;this.name=o.name||d.n;this.team=team;this.cx=cx;this.cz=cz;const[x,z]=cell(cx,cz);
    const lv=B.lv;const f=team?(1.5+.2*lv)*(d.boss?1:1+.36*(B.cfg.allies.length-1)):1+.12*lv;this.max=Math.round(d.hp*f*(o.hp||1));this.hp=this.max;this.mmp=(d.mp||0)+(team?0:lv*4);this.mp=this.mmp;this.atk=d.atk*(team?1.25+.13*lv:1+.12*lv);
    this.a=new Actor(d.m||k,x,z,{dir:team?0:1,scale:d.scale||1,armed:true,pose:'ready'});this.tp=team?rnd(0,350):600;this.path=[];this.order=null;this.busy=0;this.g=0;this.def=0;this.hit=0;this.rage=0;this.rageT=0;this.ph=0;this.lastMove=-9;this.lastPos=[x,z];this.stun=0;this.near=new Set();
    this.el=UI.bar(this);}
  get x(){return this.a.x;}get z(){return this.a.z;}get alive(){return this.hp>0;}
}
const blockedCell=(x,z)=>x<0||z<0||x>=map.w||z>=map.h||B.blk.has(x+','+z);
const occ=(x,z,me)=>B.u.find(u=>u.alive&&u!==me&&u.cx===x&&u.cz===z);
const dist=(a,b)=>Math.abs(a.cx-b.cx)+Math.abs(a.cz-b.cz);
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
function bfs(u,goal,max=99,ghostly){const q=[[u.cx,u.cz]],pr=new Map([[u.cx+','+u.cz,null]]),ds=new Map([[u.cx+','+u.cz,0]]);let end=null;
  while(q.length){const c=q.shift(),k=c+'';if(goal&&goal(c[0],c[1])){end=c;break;}const d=ds.get(k);if(d>=max)continue;for(const v of D4){const n=[c[0]+v[0],c[1]+v[1]],nk=n+'';if(pr.has(nk)||blockedCell(...n)||occ(n[0],n[1],u))continue;pr.set(nk,c);ds.set(nk,d+1);q.push(n);}}
  if(!goal)return ds;if(!end)return null;const p=[];for(let c=end;c;c=pr.get(c+''))p.unshift(c);p.shift();return p;}
const foes=u=>B.u.filter(q=>q.alive&&q.team!==u.team);
const nearest=(u,l=foes(u))=>l.reduce((a,b)=>!a||dist(u,b)<dist(u,a)?b:a,null);
function moveTo(u,cx,cz){let p=bfs(u,(x,z)=>x===cx&&z===cz);if(!p){let best=null,bd=1e9;for(const k of bfs(u,null,40).keys()){const[x,z]=k.split(',').map(Number),d=Math.abs(x-cx)+Math.abs(z-cz);if(d<bd){bd=d;best=[x,z];}}if(best)p=bfs(u,(x,z)=>x===best[0]&&z===best[1]);}u.path=p||[];return u.path.length;}
// ---- damage
function hurt(t,amt,src,o={}){if(!t.alive||B.over)return;if(t.inv>0)return;
  if(t.def>0){if(t.def>t.dmax-.32&&!o.noparry){t.tp=Math.min(1000,t.tp+260);sfx('parry');G.hitstop=.09;ring(t.x,t.z,{c:[4,3.4,1.6],s:3.4,d:.4});light(t.x,1.2,t.z,0xffe0a0,40,.3);burst(t.x,1,t.z,22,{r:3,gg:2.3,b:1,k:1,s:.07,v:6});UI.pop(t,'받아치기!','gold');B.st.parry++;if(src&&dist(t,src)<=1&&src.alive){src.stun=1.1;src.tp=0;hurt(src,t.atk*1.3,t);}return 'parry';}amt*=.32;sfx('guard');ring(t.x,t.z,{c:[1,1.6,3],s:2,d:.3});}
  const crit=!o.nocrit&&Math.random()<(src&&!src.team?.13:.05);if(crit)amt*=1.6;if(t.guardT>0)amt*=.5;if(t.stun>0)amt*=1.25;amt=Math.max(1,Math.round(amt*rnd(.9,1.1)));t.hp-=amt;
  t.a.flash(1,t.team?1:.3,t.team?1:.3,.9);const dx=src?t.x-src.x:0,dz=src?t.z-src.z:0,dd=Math.hypot(dx,dz)||1;tween(.18,k=>{const q=Math.sin(k*Math.PI)*.2;t.a.lx=dx/dd*q;t.a.lz=dz/dd*q;},k=>k);
  UI.pop(t,amt,crit?'crit':t.team?'':'me');sfx(crit?'crit':t.team?'hit':'hurt');G.shake=Math.max(G.shake,crit?.75:t.team?.32:.5);if(!B.fast)G.hitstop=crit?.11:.05;
  burst(t.x,.95,t.z,crit?26:12,t.team?{r:1.6,gg:1.8,b:2.4,k:1,s:.09,v:7}:{r:2.6,gg:.3,b:.25,k:1,s:.09,v:6});light(t.x,1.2,t.z,t.team?0xffc080:0xff5040,crit?34:16,.22);
  if(t.resting){t.resting=0;t.busy=0;}
  if(!t.atkA&&t.busy<=.1&&!t.d.boss)t.a.play('hurt',.34);
  if(t.k==='syu'){rage(t,8);post.red=Math.max(post.red,.55);}if(src&&src.k==='syu')rage(src,5);
  if(t.hp<=0)die(t);return amt;}
function rage(u,n){if(B.noRage||u.rageT>0)return;u.rage=Math.min(100,u.rage+n);if(u.rage>=100)berserk(u);}
async function berserk(u){u.rageT=12;u.order=null;u.path=[];sfx('rage');UI.toast('버서커 폭주!','민트를 먹이면 진정됩니다');post.flashColor.setRGB(.7,0,.04);post.flash=.6;to(post,{flash:0},.6);G.shake=1.2;ring(u.x,u.z,{c:[5,.5,.4],s:7,d:.7});pillar(u.x,u.z,{c:[4,.4,.3],s:1,h:6,d:1});light(u.x,1,u.z,0xff3020,60,.7);u.a.glow(3,.25,.2);}
function calm(u,mint){u.rageT=0;u.rage=0;u.a.glow(0,0,0);if(!mint){u.tp=0;u.stun=1.6;UI.pop(u,'탈진...','me');}}
async function die(u){u.hp=0;u.path=[];u.order=null;u.a.dead=true;u.el.remove();sfx('die');u.a.glow(0,0,0);
  if(u.team){B.st.kill++;burst(u.x,.8,u.z,30,{r:1.4,gg:.7,b:2.6,v:3.4,g:-1,s:.2,l:1.1});if(['kisis','fils','ryumi','ben'].includes(u.k)){u.a.stop();u.a.pose='kneel';return;}u.a.stop();u.a.lean=1.4;if(u.d.boss){G.speed=.3;post.radial=1;to(post,{radial:0},.4);await wait(.35);G.speed=1;}await wait(.25);await u.a.dissolve(.7);u.a.remove();}
  else{u.a.stop();u.a.lean=1.4;u.a.eyes=0;burst(u.x,.5,u.z,20,{r:1,gg:.4,b:.6,v:3});}}
// ---- danger zones: resolved on impact against real positions, so stepping out always works
function danger(cells,t,src,mul,fx,o={}){const z={cells,t,d:t,src,mul,fx,o,in:new Map()};for(const[cx,cz]of cells){if(cx<0||cz<0||cx>=map.w||cz>=map.h)continue;const[x,zz]=cell(cx,cz);decal(x,zz,{d:t,c:src.team?[2.2,.16,.1]:[.1,.6,2.4]});}B.dz.push(z);return z;}
const inCell=(u,c)=>{const[x,z]=cell(c[0],c[1]);return Math.abs(u.x-x)<.56&&Math.abs(u.z-z)<.56;};
function dodge(u){if(u.dodgeT>0||!u.alive)return;u.dodgeT=.7;B.st.dodge++;u.tp=Math.min(1000,u.tp+260);UI.pop(u,'회피!','cyan');sfx('dodge');burst(u.x,.7,u.z,12,{r:.5,gg:1.6,b:2.6,v:3,g:0,k:3,s:.24});ring(u.x,u.z,{c:[.6,2,3.4],s:2.6,d:.35});if(u===B.sel&&!B.fast){G.speed=.4;setTimeout(()=>{if(B&&!B.over&&!B.paused)G.speed=B.sp;},190);}}
function zones(dt){for(const z of[...B.dz]){if(!z.src.alive&&!z.o.keep){B.dz.splice(B.dz.indexOf(z),1);continue;}z.t-=dt;for(const u of foes(z.src))if(z.cells.some(c=>inCell(u,c)))z.in.set(u,z.t);
    if(z.t<=0){B.dz.splice(B.dz.indexOf(z),1);z.fx&&z.fx();const hs=foes(z.src).filter(u=>z.cells.some(c=>inCell(u,c)));for(const u of hs)hurt(u,z.src.atk*z.mul*(z.src.team?B.df[0]:1),z.src,z.o);for(const[u,t]of z.in)if(!hs.includes(u)&&!u.team&&t<.6&&u.inv<=0)dodge(u);}}}
// ---- projectiles are real moving bodies
function shoot(src,ax,az,o={}){const d=Math.hypot(ax,az)||1;const p={x:src.x,z:src.z,vx:ax/d,vz:az/d,sp:o.sp??4.4,src,team:src.team,mul:o.mul??1,t:0,life:o.life??3.4,k:o.k||'fire',hit:new Set([src]),near:new Set(),r:o.r??.5};B.pj.push(p);sfx(p.k==='fire'?'fire':'swing');return p;}
function projs(dt){for(const p of[...B.pj]){p.t+=dt;p.x+=p.vx*p.sp*dt;p.z+=p.vz*p.sp*dt;const fire=p.k==='fire';
    if(!p.l&&fire){p.l=light(p.x,1,p.z,p.team?0xff7030:0xffe070,18,p.life);}if(p.l&&p.l.t>0){p.l.l.position.set(p.x,1,p.z);p.l.t=p.l.d;}
    for(let i=0;i<(fire?3:2);i++)part(fire?{x:p.x+rnd(-.12,.12),y:.85+rnd(-.12,.12),z:p.z,vx:-p.vx*1.2+rnd(-.3,.3),vy:rnd(.2,1.1),vz:-p.vz*1.2,l:.45,s:.62,s1:.1,r:p.refl?.4:1.5,gg:p.refl?.9:.42,b:p.refl?1.9:.06}:{x:p.x+rnd(-.2,.2),y:.8+rnd(-.5,.5),z:p.z+rnd(-.2,.2),vx:p.vx*2,vz:p.vz*2,l:.25,s:.35,r:.6,gg:2,b:1.6,k:3});
    if(fire)part({x:p.x,y:.85,z:p.z,l:.06,s:.8,s1:.75,r:2.4,gg:1.3,b:.35});
    const out=Math.abs(p.x)>map.w/2+1||Math.abs(p.z-map.oz)>map.h/2+1;let end=p.t>p.life||out;const[cx,cz]=toCell(p.x,p.z);if(B.blk.has(cx+','+cz))end=true;
    for(const u of B.u){if(!u.alive||p.hit.has(u))continue;const d=Math.hypot(u.x-p.x,u.z-p.z);
      if(d<p.r&&(u.team!==p.team||(fire&&p.t>.3))){p.hit.add(u);const r=hurt(u,p.src.atk*p.mul*(p.team&&!u.team?B.df[0]:1)*(u.team===p.team?.6:1),p.src,{});
        if(r==='parry'&&fire){const q=p.src.alive?p.src:nearest(u);if(q){const dx=q.x-u.x,dz=q.z-u.z,dd=Math.hypot(dx,dz)||1;p.vx=dx/dd;p.vz=dz/dd;}p.team=u.team;p.mul*=2.2;p.sp*=1.8;p.refl=1;p.src=u;p.hit=new Set([u]);p.t=0;continue;}
        if(fire){end=true;if(u.team&&p.team)UI.pop(u,'오폭!','gold');}}
      else if(d<1.3&&u.team!==p.team&&!u.team)p.near.add(u);
      else if(p.near.has(u)&&d>1.35){p.near.delete(u);if(G.time-u.lastMove<.9)dodge(u);}}
    if(end){B.pj.splice(B.pj.indexOf(p),1);if(p.l)p.l.t=.15;if(fire){sfx('boom');G.shake=Math.max(G.shake,.4);burst(p.x,.8,p.z,30,{r:2.8,gg:1.1,b:.3,v:5,s:.34});burst(p.x,.5,p.z,8,{k:2,r:.12,gg:.1,b:.1,a:.6,v:1.6,g:-.6,s:1,l:1.1});ring(p.x,p.z,{c:[4,1.6,.5],s:3,d:.4});light(p.x,1,p.z,0xff8040,50,.35);}}}}
// ---- actions
function lunge(u,t){const dx=t.x-u.x,dz=t.z-u.z,d=Math.hypot(dx,dz)||1;u.a.face(t);return tween(.26,k=>{const q=k<.3?-k*.5:Math.sin((k-.3)/.7*Math.PI)*.55;u.a.lx=dx/d*q;u.a.lz=dz/d*q;},k=>k);}
export function attack(u,t){if(u.tp<COST.atk||u.busy>0||u.stun>0||dist(u,t)>1)return false;u.tp-=COST.atk;u.busy=.32;u.path=[];lunge(u,t);sfx('swing');u.combo=((u.combo||0)+1)%3;u.a.play('atk'+[2,0,1][u.combo],.36);
  wait(.11).then(()=>{if(!t.alive)return;const rg=u.rageT>0;slash(t.x,.95,t.z+.1,{s:u.combo===0?3.1:2.4,rot:[.4,2.6,4.4][u.combo],flip:u.combo===1,c:rg?[4,.5,.4]:u.k==='claude'?[.3,2,1]:u.k==='mael'?[1.6,.4,.6]:u.k==='park'?[.4,1.8,2]:[.25,.8,3]});hurt(t,u.atk*(u.combo===0?1.3:1)*(rg?1.7:1),u);});return true;}
export function guard(u){if(u.tp<COST.def||u.busy>0||u.stun>0)return;u.tp-=COST.def;u.dmax=u.def=1;u.busy=.55;u.path=[];u.order=null;sfx('ok');u.a.play('guard',.9);ring(u.x,u.z,{c:[.5,1,3],s:2.2,d:.35});}
export function rest(u){if(u.tp<COST.rest||u.busy>0||u.stun>0)return;u.tp-=COST.rest;u.path=[];u.order=null;u.busy=1.5;u.resting=1.5;u.a.stop();u.a.pose='kneel';}
export function mint(u){if(B.mint<=0||!u.alive)return sfx('no');B.mint--;const h=Math.round(u.max*.3);u.hp=Math.min(u.max,u.hp+h);UI.pop(u,'+'+h,'heal');sfx('heal');if(u.rageT>0)calm(u,1);else u.rage=Math.max(0,u.rage-60);pillar(u.x,u.z,{c:[.6,3.4,1.6],s:.8,h:4});burst(u.x,1,u.z,26,{r:.5,gg:2.2,b:1.1,v:2.6,g:-1.5,k:4,s:.16,l:1.3});u.stun=0;}
export async function skill(u,id,cx,cz){const s=SK[id];if(u.tp<s.tp||u.mp<s.mp||u.busy>0||u.stun>0){sfx('no');return false;}
  const dx=cx-u.cx,dz=cz-u.cz;const ax=Math.abs(dx)>=Math.abs(dz);const vx=ax?Math.sign(dx):0,vz=ax?0:Math.sign(dz);const pw=u.rageT>0?1.7:1;
  if((s.t==='line'||s.t==='dir')&&!vx&&!vz)return false;
  if(id==='dash'){let n=0,ex=u.cx,ez=u.cz;for(let i=1;i<=s.r;i++){const X=u.cx+vx*i,Z=u.cz+vz*i;if(blockedCell(X,Z))break;if(!occ(X,Z,u)){n=i;ex=X;ez=Z;}}if(!n){sfx('no');return false;}
    use();u.busy=.5;u.inv=.5;u.a.dir=ax?(vx<0?2:3):(vz<0?1:0);u.a.yaw=[0,Math.PI,-Math.PI/2,Math.PI/2][u.a.dir];u.a.play('dash',.45);const x0=u.x,z0=u.z,[x1,z1]=cell(ex,ez);const tg=foes(u).filter(q=>{for(let i=0;i<=n;i++){const[X,Z]=cell(u.cx+vx*i,u.cz+vz*i);if(Math.hypot(q.x-X,q.z-Z)<.75)return 1;}});u.cx=ex;u.cz=ez;u.lastMove=G.time;sfx('cutin');for(let i=0;i<14;i++)part({x:x0,y:rnd(.2,1.6),z:z0,vx:vx*rnd(2,9),vz:vz*rnd(2,9),l:.4,s:.2,r:.8,gg:1.4,b:3,k:3});
    trail(x0,z0,x1,z1);light(x1,1,z1,0x90b8ff,46,.4);tween(.1,k=>{u.a.x=lerp(x0,x1,k);u.a.z=lerp(z0,z1,k);},k=>k);G.shake=.5;await wait(.2);for(const t of tg){slash(t.x,1,t.z+.1,{s:3.2,rot:.3});hurt(t,u.atk*1.75*pw,u);}return true;}
  if(id==='spin'){use();u.busy=.55;sfx('charge');ring(u.x,u.z,{c:[1.4,2.2,5],s:3,d:.3});u.a.play('strikeH',.55);tween(.5,k=>{u.a.spin=k>=1?0:-k*12.566;u.a.hop=Math.sin(k*3.14)*.3;},k=>k);await wait(.16);sfx('crit');for(let i=0;i<3;i++)slash(u.x,.8,u.z,{s:5.2,rot:i*2.1,tilt:-.5,d:.4});ring(u.x,u.z,{c:[2,3,6],s:5.6,d:.5});G.shake=.7;light(u.x,1,u.z,0x90b8ff,50,.4);
    for(const t of foes(u))if(Math.hypot(t.x-u.x,t.z-u.z)<2.1){hurt(t,u.atk*1.5*pw,u);knock(t,u);}return true;}
  if(id==='nil'){use();u.busy=1.9;u.inv=2.2;u.a.face({x:cell(cx,cz)[0],z:cell(cx,cz)[1]});const[X,Z]=cell(cx,cz);
    B.cine=1;const w0={x:cam.x,y:cam.y,z:cam.z,dist:cam.dist,pitch:cam.pitch,yaw:cam.yaw};const fy=[.35,1.0,-.8,.8][u.a.dir];if(u.a.dir===1){u.a.aim=Math.PI*.6;u.a.look=-.4;}u.a.pose='ready';u.a.emo='angry';UI.hud(false);hold(cam,'x','y','z','dist','pitch','yaw');cam.raw=1;Object.assign(cam,{x:u.x+(u.a.dir===2?-.2:u.a.dir===3?.2:0),y:1.42,z:u.z,dist:2.5,pitch:.04,yaw:fy});to(cam,{dist:1.9,yaw:fy*.8},.8);post.ap=1.2;post.ink=1;sfx('cutin');light(u.x,1.6,u.z+1,0x4080ff,16,.9);UI.ult('무제');await wait(.8);
    u.a.aim=undefined;u.a.look=0;u.a.emo='';cam.raw=0;Object.assign(cam,{x:X,z:Z,y:.8,dist:10.5,pitch:.5,yaw:.3});to(cam,{yaw:-.15,dist:9.5},1.6);post.ap=.42;
    ring(X,Z,{c:[3,3,4],s:6,d:.8});sfx('charge');for(let i=0;i<34;i++){const a=rnd(6.28),r=rnd(2,4);part({x:X+Math.cos(a)*r,y:rnd(0,3),z:Z+Math.sin(a)*r,vx:-Math.cos(a)*r*1.8,vz:-Math.sin(a)*r*1.8,l:.5,s:.2,r:2,gg:2,b:3});}u.a.visible=false;await wait(.35);
    const T=()=>foes(u).filter(t=>Math.abs(t.x-X)<1.7&&Math.abs(t.z-Z)<1.7);for(const t of T())t.stun=1.2;
    for(let i=0;i<7;i++){const x=X+rnd(-1.2,1.2),z=Z+rnd(-1,1);slash(x,rnd(.7,1.3),z,{s:rnd(3,4.6),c:i%2?[2.4,2.4,2.6]:[.2,.7,3.4],d:.3});trail(x-rnd(1,2.4),z-rnd(-1,1),x+rnd(1,2.4),z+rnd(-1,1),i%2?[2,2,2.2]:[.2,.7,3.2]);sfx('swing');G.shake=.5;for(const t of T())if(i%2)hurt(t,u.atk*.55*pw,u,{nocrit:1});await wait(.085);}
    await wait(.2);post.flashColor.setRGB(1,1,1);post.flash=1;to(post,{flash:0},.5);post.ca=1.6;to(post,{ca:0},.6);sfx('boom');sfx('crit');G.shake=1.5;ring(X,Z,{c:[4,3.6,6],s:9,d:.8});pillar(X,Z,{c:[3,2.6,6],s:1.7,h:8,d:.9});light(X,1.5,Z,0xd0c0ff,110,.7);for(const t of T())hurt(t,u.atk*2*pw,u);u.a.visible=true;u.a.play('strike',.5);to(post,{ink:0},.35);await wait(.35);to(cam,w0,.5);UI.hud(true);B.cine=0;return true;}
  if(id==='aid'){const t=B.u.filter(q=>q.alive&&!q.team&&dist(q,u)<=s.r).sort((a,b)=>(a.cx===cx&&a.cz===cz?-1:0)-(b.cx===cx&&b.cz===cz?-1:0)||a.hp/a.max-b.hp/b.max)[0];if(!t)return false;use();u.busy=.5;u.a.play('cast',.5);const h=Math.round(46+u.atk*.9);t.hp=Math.min(t.max,t.hp+h);UI.pop(t,'+'+h,'heal');sfx('heal');pillar(t.x,t.z,{c:[.8,3,1.4],s:.8,h:4});burst(t.x,.8,t.z,20,{r:.7,gg:2.2,b:1,v:2,g:-1.5,k:3,s:.24,l:1});return true;}
  const face4=()=>{u.a.dir=ax?(vx<0?2:3):(vz<0?1:0);},line=()=>{const c=[];for(let i=1;i<=s.r;i++){const q=[u.cx+vx*i,u.cz+vz*i];if(blockedCell(...q))break;c.push(q);}return c;};
  if(id==='fire'){use();u.busy=.45;face4();u.a.play('cast',.45);shoot(u,vx,vz,{mul:1.9*pw,sp:8,life:1.1,r:.65});return true;}
  if(id==='pierce'){use();u.busy=.55;face4();const c=line();u.a.play('strike',.5);sfx('cutin');const[X,Z]=cell(...(c[c.length-1]||[u.cx,u.cz]));trail(u.x,u.z,X,Z,[4,1.8,.6]);G.shake=.5;for(const t of foes(u))if(c.some(q=>inCell(t,q)))hurt(t,u.atk*1.7*pw,u);return true;}
  if(id==='ice'){use();u.busy=.6;face4();u.a.play('cast',.55);sfx('magic');for(const q of line()){const[X,Z]=cell(...q);pillar(X,Z,{c:[1.2,2.6,4],s:.55,h:2.4,d:.55});burst(X,.4,Z,12,{r:.8,gg:1.4,b:2.4,k:1,s:.1,v:3});for(const t of foes(u))if(inCell(t,q)){hurt(t,u.atk*1.15*pw,u);t.stun=Math.max(t.stun,t.d.boss?.6:1.7);}await wait(.06);}return true;}
  if(id==='bolt'){use();u.busy=.7;u.a.face({x:cell(cx,cz)[0],z:cell(cx,cz)[1]});u.a.play('cast',.7);sfx('charge');u.a.glow(1.4,2.4,1.6);const[X,Z]=cell(cx,cz);ring(X,Z,{c:[1,3,2],s:4.4,d:.45});await wait(.35);u.a.glow(0,0,0);sfx('zap');G.shake=.7;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(!blockedCell(cx+i,cz+j)&&(i*j===0))bolt(...cell(cx+i,cz+j),[1.2,4,2.4]);light(X,1.2,Z,0x80ffc0,50,.35);for(const t of foes(u))if(Math.abs(t.x-X)<1.6&&Math.abs(t.z-Z)<1.6)hurt(t,u.atk*1.65*pw,u);return true;}
  if(id==='pray'){use();u.busy=.8;u.a.play('cast',.8);sfx('heal');ring(u.x,u.z,{c:[3,2.8,1.4],s:9,d:.8});for(const t of B.u)if(t.alive&&!t.team){const h=Math.round(t.max*.22+u.atk);t.hp=Math.min(t.max,t.hp+h);UI.pop(t,'+'+h,'heal');pillar(t.x,t.z,{c:[3,2.8,1.2],s:.7,h:4});}return true;}
  if(id==='leap'){let L=null;for(const v of[[0,0],...D4]){const X=cx+v[0],Z=cz+v[1];if(blockedCell(X,Z)||occ(X,Z,u))continue;const e=Math.abs(X-u.cx)+Math.abs(Z-u.cz);if(!L||e<L[2]||(!v[0]&&!v[1]))L=[X,Z,!v[0]&&!v[1]?-1:e];}if(!L){sfx('no');return false;}use();u.busy=.75;u.inv=.7;const x0=u.x,z0=u.z,[x1,z1]=cell(L[0],L[1]),[X,Z]=cell(cx,cz);u.cx=L[0];u.cz=L[1];u.lastMove=G.time;u.a.play('windup',.5);sfx('swing');await tween(.45,k=>{u.a.x=lerp(x0,x1,k);u.a.z=lerp(z0,z1,k);u.a.hop=Math.sin(k*Math.PI)*2.6;},k=>k);u.a.hop=0;u.a.play('smash',.3);sfx('boom');G.shake=.8;ring(X,Z,{c:[4,1.8,.5],s:4.2,d:.4});for(const t of foes(u))if(Math.abs(t.x-X)+Math.abs(t.z-Z)<1.6)hurt(t,u.atk*1.6*pw,u);return true;}
  if(id==='wind'){use();u.busy=.4;u.a.dir=ax?(vx<0?2:3):(vz<0?1:0);sfx('magic');u.a.play('strikeH',.4);const p=shoot(u,vx,vz,{k:'wind',sp:10,mul:1.5*pw,life:.75,r:.7});return true;}
  if(id==='taunt'){use();u.busy=.4;u.guardT=6;B.taunt=u;B.tauntT=6;sfx('rage');u.a.play('cast',.5);UI.pop(u,'이쪽이다!','gold');ring(u.x,u.z,{c:[4,2.6,.8],s:9,d:.7});G.shake=.4;return true;}
  if(id==='quake'){use();u.busy=.7;u.a.dir=ax?(vx<0?2:3):(vz<0?1:0);u.a.jump(.9,.35);u.a.play('smash',.6);await wait(.33);sfx('boom');G.shake=.9;for(let i=1;i<=s.r;i++){const c=[u.cx+vx*i,u.cz+vz*i];if(blockedCell(...c))break;const[X,Z]=cell(...c);pillar(X,Z,{c:[4,1.9,.6],s:.5,h:2.6,d:.5});burst(X,.2,Z,14,{r:.5,gg:.36,b:.22,k:1,s:.14,v:4});light(X,.8,Z,0xffa050,26,.25);for(const t of foes(u))if(inCell(t,c)){hurt(t,u.atk*1.7*pw,u);t.stun=Math.max(t.stun,.7);}await wait(.07);}return true;}
  function use(){u.tp-=s.tp;u.mp-=s.mp;u.path=[];u.order=null;}
}
function knock(t,u){if(!t.alive||t.d.boss)return;const dx=t.cx-u.cx,dz=t.cz-u.cz,vx=Math.abs(dx)>=Math.abs(dz)?Math.sign(dx):0,vz=vx?0:Math.sign(dz);const X=t.cx+vx,Z=t.cz+vz;if(blockedCell(X,Z)||occ(X,Z,t))return;t.path=[];t.cx=X;t.cz=Z;t.busy=.25;const x0=t.x,z0=t.z,[x1,z1]=cell(X,Z);tween(.18,k=>{t.a.x=lerp(x0,x1,k);t.a.z=lerp(z0,z1,k);});}
// ---- AI
const tgtOf=u=>{if(u.team&&B.tauntT>0&&B.taunt.alive)return B.taunt;const f=foes(u);return nearest(u,f);};
const melee=(u,t,mul,r=.62)=>{u.busy=r+.2;u.a.face(t);const c=[t.cx,t.cz];u.atkA=1;u.a.play('windup',r+.05);
  danger([c],r,u,mul,()=>{const[x,z]=cell(...c);lunge(u,{x,z});u.a.play('strike',.34);slash(x,.9,z+.1,{s:2.2,c:[2.4,.35,.2]});sfx('swing');});wait(r+.2).then(()=>{u.atkA=0;});};
function approach(u,t,want=1){const p=bfs(u,(x,z)=>Math.abs(x-t.cx)+Math.abs(z-t.cz)<=want);if(p)u.path=p.slice(0,want>1?2:3);}
function castFire(u,t,n=1,mul=1.15){u.busy=.85;u.a.face(t);u.a.play('cast',.8);u.a.glow(2.2,.7,.2);ring(u.x,u.z,{c:[3.4,1.2,.3],s:2.2,d:.7});UI.pop(u,'!','warn');for(let i=0;i<12;i++){const a=rnd(6.28);part({x:u.x+Math.cos(a),y:rnd(.3,1.8),z:u.z+Math.sin(a),vx:-Math.cos(a)*1.6,vz:-Math.sin(a)*1.6,l:.6,s:.22,r:2.6,gg:1,b:.3});}
  wait(.65).then(()=>{u.a.glow(0,0,0);if(!u.alive||u.stun>0||!t.alive||B.over)return;const a=Math.atan2(t.z-u.z,t.x-u.x);for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*.36;shoot(u,Math.cos(q),Math.sin(q),{mul,sp:4.2+B.lv*.12});}});}
const AI={
 melee(u,t){if(dist(u,t)<=1){u.tp-=1000;melee(u,t,1);}else{u.tp-=460;approach(u,t);}},
 caster(u,t){const d=dist(u,t);if(d<=2){const c=[...bfs(u,null,3).keys()].map(k=>k.split(',').map(Number)).sort((a,b)=>(Math.abs(b[0]-t.cx)+Math.abs(b[1]-t.cz))-(Math.abs(a[0]-t.cx)+Math.abs(a[1]-t.cz)))[0];u.tp-=520;if(c&&Math.random()<.7){moveTo(u,...c);return;}castFire(u,t,u.d.fan||1);}else if(d<=7){u.tp-=1000;castFire(u,t,u.d.fan||1);}else{u.tp-=450;approach(u,t,5);}},
 leap(u,t){const d=dist(u,t);if(d>4){u.tp-=460;approach(u,t,3);return;}u.tp-=1000;const c=[t.cx,t.cz];u.busy=.95;u.a.face(t);const x0=u.x,z0=u.z;danger([c],.8,u,1.1,()=>{const[x,z]=cell(...c);ring(x,z,{c:u.k==='slime'?[.6,3,1.6]:[4,1.4,.4],s:2.6,d:.35});burst(x,.3,z,16,u.k==='slime'?{r:.4,gg:1.6,b:.9,k:1,s:.12}:{r:2.6,gg:.9,b:.2,k:1,s:.12});G.shake=Math.max(G.shake,.3);});
   let L=null;for(const v of D4.concat([[0,0]])){const X=c[0]+v[0],Z=c[1]+v[1];if(!blockedCell(X,Z)&&!occ(X,Z,u)&&(!L||Math.hypot(...cell(X,Z).map((q,i)=>q-[x0,z0][i]))<L[2]))L=[X,Z,Math.hypot(...cell(X,Z).map((q,i)=>q-[x0,z0][i]))];}if(L){u.cx=L[0];u.cz=L[1];}const[x1,z1]=cell(u.cx,u.cz);wait(.35).then(()=>tween(.45,k=>{u.a.x=lerp(x0,x1,k);u.a.z=lerp(z0,z1,k);u.a.hop=Math.sin(k*Math.PI)*1.3;u.a.sq=1+Math.sin(k*6.28)*.18;},k=>k)).then(()=>{u.a.hop=0;u.a.sq=1;});},
 spore(u,t){const d=dist(u,t);if(d>2){u.tp-=420;approach(u,t,1);return;}u.tp-=1000;u.busy=1.3;const c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)c.push([u.cx+i,u.cz+j]);tween(1,k=>{u.a.sq=1-.22*Math.sin(k*Math.PI*3)*k;},k=>k).then(()=>u.a.sq=1);danger(c,1,u,1.25,()=>{sfx('boom');for(let i=0;i<46;i++)part({x:u.x,y:.8,z:u.z,vx:rnd(-3,3),vy:rnd(.4,2),vz:rnd(-3,3),dr:2,l:rnd(.6,1.5),s:.9,s1:1.4,r:.5,gg:.2,b:.62,a:.35,k:2});ring(u.x,u.z,{c:[2.4,.8,3],s:4.4,d:.5});});},
 kisis(u,t){const f=u.hp/u.max;if(u.ph===0&&f<.66||u.ph===1&&f<.33){u.ph++;u.tp-=700;u.busy=1;UI.shout(u,u.ph===1?'에잇, 나와라 얘들아!':'이익! 진짜 화났어!');sfx('magic');for(let i=0;i<2;i++)spawn('ghost',u);return;}
   if(dist(u,t)<=1||Math.random()<.18){u.tp-=420;blink(u,t);return;}const r=Math.random();u.tp-=1000;if(r<.5)castFire(u,t,u.ph>=1?3:2,1);else{u.busy=1;sfx('charge');u.a.play('cast',1);u.a.glow(1.2,1,3);wait(.9).then(()=>u.a.glow(0,0,0));const c=[];for(const q of foes(u)){c.push([q.cx,q.cz]);for(let i=0;i<4+u.ph*2;i++)c.push([q.cx+Math.round(rnd(-2.4,2.4)),q.cz+Math.round(rnd(-2,2))]);}danger(uniq(c),.95,u,1.3,()=>{sfx('zap');G.shake=.7;for(const q of uniq(c))if(!blockedCell(...q)){const[x,z]=cell(...q);bolt(x,z);}});}},
 // a lit powder keg on an arc: the marked cells are where it will land
 bomb(u,t){const d=dist(u,t);if(d<=2&&Math.random()<.65||d>6){AI.caster(u,d>6?t:t);return;}u.tp-=1000;u.busy=.75;u.a.face(t);u.a.play('smash',.7);UI.pop(u,'!','warn');const c=[[t.cx,t.cz],...D4.map(v=>[t.cx+v[0],t.cz+v[1]])],[x,z]=cell(t.cx,t.cz),x0=u.x,z0=u.z;
   danger(c,1.15,u,1.15,()=>{sfx('boom');G.shake=Math.max(G.shake,.7);burst(x,.6,z,40,{r:2.8,gg:1.1,b:.3,v:6,s:.36});burst(x,.5,z,12,{k:2,r:.12,gg:.1,b:.1,a:.6,v:1.8,g:-.6,s:1.1,l:1.2});ring(x,z,{c:[4,1.6,.5],s:4.6,d:.45});light(x,1,z,0xff8040,56,.35);},{keep:1});
   wait(.35).then(()=>{sfx('swing');tween(.78,k=>{const X=lerp(x0,x,k),Z=lerp(z0,z,k),Y=1.3+Math.sin(k*Math.PI)*2.4-k*1;part({x:X,y:Y,z:Z,l:.07,s:.5,s1:.46,r:.12,gg:.1,b:.12,k:2});part({x:X+rnd(-.06,.06),y:Y+.22,z:Z,vy:rnd(.4,1.2),vx:rnd(-.6,.6),l:.3,s:.2,r:3,gg:1.6,b:.4});},k=>k);});},
 spear(u,t){const f=u.hp/u.max;if(u.ph===0&&f<.66||u.ph===1&&f<.33){u.ph++;u.tp-=500;u.busy=.9;UI.shout(u,u.ph===1?'제법이군, 꼬마!':'...그 눈, 마음에 안 들어.');sfx('charge');u.a.play('cast',.8);ring(u.x,u.z,{c:[4,1.8,.5],s:6,d:.6});return;}
   const d=dist(u,t),al=u.cx===t.cx||u.cz===t.cz,r=Math.random();if(d>5||(!al&&d>2&&r<.55)){u.tp-=420;approach(u,t,2);return;}u.tp-=1000-u.ph*110;
   if(al&&d<=4&&r<.62)thrust(u,t,1+u.ph,.72);
   else if(d<=2&&r<.8){u.busy=1.1;u.a.face(t);u.a.play('windup',.8);const c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)c.push([u.cx+i,u.cz+j]);danger(c,.82,u,1.2,()=>{u.a.play('strikeH',.5);tween(.34,k=>{u.a.spin=k>=1?0:-k*6.283;},k=>k);sfx('swing');for(let i=0;i<3;i++)slash(u.x,.85,u.z,{s:4.2,rot:i*2.1,tilt:-.5,d:.32,c:[3,1.5,.5]});G.shake=.5;});}
   else{u.busy=1.35;u.a.face(t);const c=[[t.cx,t.cz],...D4.map(v=>[t.cx+v[0],t.cz+v[1]])],[x,z]=cell(t.cx,t.cz),x0=u.x,z0=u.z;let L=null;for(const v of D4){const X=t.cx+v[0],Z=t.cz+v[1];if(blockedCell(X,Z)||occ(X,Z,u))continue;const q=cell(X,Z),e=Math.hypot(q[0]-x0,q[1]-z0);if(!L||e<L[2])L=[X,Z,e];}danger(c,1.05,u,1.4,()=>{sfx('boom');G.shake=.9;u.a.play('smash',.3);ring(x,z,{c:[4,1.8,.5],s:4.4,d:.45});pillar(x,z,{c:[4,1.8,.5],s:.7,h:4,d:.5});burst(x,.4,z,26,{r:2.6,gg:1.1,b:.4,k:1,s:.12,v:7});light(x,1,z,0xffa050,46,.3);});if(L){u.cx=L[0];u.cz=L[1];}const[x1,z1]=cell(u.cx,u.cz);wait(.3).then(()=>tween(.74,k=>{u.a.x=lerp(x0,x1,k);u.a.z=lerp(z0,z1,k);u.a.hop=Math.sin(k*Math.PI)*3;},k=>k)).then(()=>{u.a.hop=0;});}},
 // the mother fights with the same three moves she once taught; she never speaks
 ryumi(u,t){const f=u.hp/u.max;if(u.ph===0&&f<.66||u.ph===1&&f<.33){u.ph++;u.tp-=400;u.busy=.7;UI.shout(u,'......');u.a.play('guard',.7);u.def=u.dmax=1.2;ring(u.x,u.z,{c:[.6,1.2,3.4],s:5,d:.6});return;}
   const d=dist(u,t),al=u.cx===t.cx||u.cz===t.cz,r=Math.random();if(d>5||(!al&&d>2&&r<.45)){u.tp-=380;approach(u,t,2);return;}u.tp-=1000-u.ph*100;
   if(al&&r<.55){const ax=u.cz===t.cz,vx=ax?Math.sign(t.cx-u.cx):0,vz=ax?0:Math.sign(t.cz-u.cz),c=[];let E=null;for(let i=1;i<=5;i++){const q=[u.cx+vx*i,u.cz+vz*i];if(blockedCell(...q))break;c.push(q);if(!occ(...q,u)&&i>1)E=q;}u.busy=1;u.a.aim=undefined;u.a.dir=ax?(vx<0?2:3):(vz<0?1:0);u.a.play('windup',.62);u.a.glow(.5,.9,2.6);danger(c,.62,u,1.2,()=>{u.a.glow(0,0,0);const x0=u.x,z0=u.z;if(E&&!occ(...E,u)){u.cx=E[0];u.cz=E[1];}const[x1,z1]=cell(u.cx,u.cz);u.a.play('dash',.4);sfx('cutin');trail(x0,z0,x1,z1,[.5,1,3.4]);tween(.1,k=>{u.a.x=lerp(x0,x1,k);u.a.z=lerp(z0,z1,k);},k=>k);G.shake=.4;});}
   else if(d<=2&&r<.8){u.busy=1;u.a.face(t);u.a.play('windup',.72);const c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)c.push([u.cx+i,u.cz+j]);danger(c,.74,u,1.15,()=>{u.a.play('strikeH',.5);tween(.4,k=>{u.a.spin=k>=1?0:-k*12.566;},k=>k);sfx('crit');for(let i=0;i<3;i++)slash(u.x,.8,u.z,{s:4.6,rot:i*2.1,tilt:-.5,d:.36});});}
   else{u.busy=1.6;u.a.face(t);u.a.play('cast',1.1);sfx('charge');const c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)c.push([t.cx+i,t.cz+j]);const[x,z]=cell(t.cx,t.cz);danger(c,1.15,u,1.5,()=>{sfx('crit');G.shake=.9;for(let i=0;i<7;i++)slash(x+rnd(-1.1,1.1),rnd(.7,1.3),z+rnd(-1,1),{s:rnd(3,4.4),c:i%2?[2.4,2.4,2.6]:[.2,.7,3.4],d:.3});ring(x,z,{c:[1.4,2,5],s:5.4,d:.5});light(x,1,z,0x90b0ff,56,.4);});}},
 ben(u,t){const f=u.hp/u.max;if(u.ph===0&&f<.66||u.ph===1&&f<.33){u.ph++;u.tp-=700;u.busy=1.1;UI.shout(u,u.ph===1?'울지 않아도 되는 나라다.':'그것이 그리도 나쁜가!');sfx('magic');ring(u.x,u.z,{c:[2,.8,4],s:10,d:.9});for(const k of['thug','mage'])spawn(k,u);return;}
   if(dist(u,t)<=1||Math.random()<.12){u.tp-=420;blink(u,t);return;}const r=Math.random();u.tp-=1000;if(r<.36)castFire(u,t,3+u.ph,1);
   else if(r<.7){u.busy=1.1;sfx('charge');u.a.play('cast',1.1);u.a.glow(1.6,.8,3);wait(1).then(()=>u.a.glow(0,0,0));const o=(u.wv=(u.wv||0)+1)%2,c=[];for(let x=0;x<map.w;x++)for(let z=0;z<map.h;z++)if((x+z)%2===o&&Math.abs(x-t.cx)+Math.abs(z-t.cz)<5)c.push([x,z]);danger(c,1.1,u,1.25,()=>{sfx('zap');G.shake=.8;for(const q of c)if(!blockedCell(...q)&&Math.random()<.5){const[x,z]=cell(...q);bolt(x,z,[2.4,1.4,5]);}});}
   else{u.busy=1.4;u.a.play('cast',1.2);sfx('charge');const[x0,z0]=[t.cx,t.cz];for(let n=0;n<3;n++)wait(n*.38).then(()=>{if(!u.alive||B.over||!t.alive)return;const c=[[t.cx,t.cz],...D4.map(v=>[t.cx+v[0],t.cz+v[1]])],[x,z]=cell(t.cx,t.cz);danger(c,.85,u,1.1,()=>{sfx('boom');G.shake=.5;pillar(x,z,{c:[2.4,1,4.4],s:1.1,h:5,d:.5});light(x,1,z,0xa070ff,40,.3);});});}},
 king(u,t){const f=u.hp/u.max;if(u.ph===0&&f<.6||u.ph===1&&f<.28){u.ph++;u.tp-=600;u.busy=1.2;sfx('rage');G.shake=1;ring(u.x,u.z,{c:[4,.6,1.4],s:12,d:1});UI.pop(u,'그오오오!','warn');for(const k of u.d.call||(u.ph===1?['slimeb','ghostred']:['ghost','ghostred']))spawn(k,u);return;}
   const d=dist(u,t),r=Math.random();if(d>4&&r<.5){u.tp-=520;approach(u,t,2);return;}u.tp-=1000;if(r<.45){const c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)c.push([t.cx+i,t.cz+j]);const[x,z]=cell(t.cx,t.cz);u.busy=1.3;u.a.play('smash',1.5);tween(1.05,k=>{u.a.hop=Math.sin(k*Math.PI)*.5;},k=>k);danger(c,1.05,u,1.5,()=>{sfx('boom');G.shake=1.1;ring(x,z,{c:[4,.7,2],s:6,d:.6});pillar(x,z,{c:[3,.4,2.4],s:1.6,h:5});burst(x,.4,z,36,{r:2,gg:.4,b:1.8,v:7});light(x,1,z,0xff4080,60,.4);});}
   else if(r<.75){u.busy=1.2;sfx('charge');u.a.play('cast',1.1);u.a.glow(3,.4,.8);UI.pop(u,'!!','warn');wait(.8).then(()=>{u.a.glow(0,0,0);if(!u.alive)return;const n=u.ph>1?12:8,o=rnd(1);for(let i=0;i<n;i++){const a=o+i/n*6.283;shoot(u,Math.cos(a),Math.sin(a),{mul:.9,sp:3.4});}});}
   else{u.busy=1.2;u.a.play('smash',1.6);const h=Math.abs(t.cx-u.cx)>Math.abs(t.cz-u.cz),c=[];for(let i=0;i<(h?map.w:map.h);i++)c.push(h?[i,t.cz]:[t.cx,i]);danger(c,1.1,u,1.35,()=>{sfx('zap');G.shake=.9;for(const q of c)if(!blockedCell(...q)){const[x,z]=cell(...q);pillar(x,z,{c:[3.4,.5,1.6],s:.55,h:4,d:.5});}});}}
};
// spear thrust along a line; later phases follow up at once in the direction you dodged to
function thrust(u,t,n,r){if(!u.alive||u.stun>0||!t.alive||B.over)return;const dx=t.cx-u.cx,dz=t.cz-u.cz,ax=Math.abs(dx)>=Math.abs(dz),vx=ax?Math.sign(dx):0,vz=ax?0:Math.sign(dz);if(!vx&&!vz)return;u.busy=r+.3;u.a.aim=undefined;u.a.dir=ax?(vx<0?2:3):(vz<0?1:0);u.a.play('windup',r+.05);const c=[];for(let i=1;i<=4;i++){const q=[u.cx+vx*i,u.cz+vz*i];if(blockedCell(...q))break;c.push(q);}
  const[x1,z1]=cell(u.cx+vx*4,u.cz+vz*4);danger(c,r,u,1.1,()=>{lunge(u,{x:x1,z:z1});u.a.play('strike',.34);trail(u.x,u.z,x1,z1,[4,1.8,.6]);sfx('swing');G.shake=Math.max(G.shake,.3);});if(n>1)wait(r+.24).then(()=>thrust(u,t,n-1,.5));}
const uniq=c=>[...new Map(c.map(q=>[q+'',q])).values()];
function blink(u,t){const o=[];for(let x=0;x<map.w;x++)for(let z=0;z<map.h;z++){const d=Math.abs(x-t.cx)+Math.abs(z-t.cz);if(d>=4&&d<=7&&!blockedCell(x,z)&&!occ(x,z,u))o.push([x,z]);}const c=o[Math.random()*o.length|0];if(!c)return;sfx('tele');u.busy=.5;u.path=[];const fx=()=>{pillar(u.x,u.z,{c:[2.6,1,4],s:.7,h:5,d:.5});burst(u.x,1,u.z,20,{r:1.8,gg:.6,b:2.6,v:3,g:0,k:3});};fx();u.cx=c[0];u.cz=c[1];[u.a.x,u.a.z]=cell(...c);fx();}
export function spawn(k,near,cx,cz){if(cx===undefined){const o=[];for(let x=0;x<map.w;x++)for(let z=0;z<map.h;z++)if(!blockedCell(x,z)&&!occ(x,z)){const d=Math.abs(x-near.cx)+Math.abs(z-near.cz);if(d>0&&d<4)o.push([x,z]);}[cx,cz]=o[Math.random()*o.length|0]||[0,0];}else for(let i=0;i<9&&(occ(cx,cz)||blockedCell(cx,cz));i++)cx=(cx+1)%map.w;
  const u=new Unit(k,cx,cz,1);B.u.push(u);u.a.appear(.7);u.busy=.8;pillar(u.x,u.z,{c:[1.6,.7,3.4],s:.7,h:4});u.a.face(nearest(u)||{x:0,z:0});return u;}
function allyAI(u){ // unattended companions, auto mode, and berserk
  const r=u.rageT>0;if(!r){const T=B.dz.find(z=>z.src.team!==u.team&&z.t<.5&&z.t>.12&&z.cells.some(c=>inCell(u,c)));const P=!T&&B.pj.find(p=>p.team!==u.team&&p.k==='fire'&&(()=>{const dx=u.x-p.x,dz=u.z-p.z,q=dx*p.vx+dz*p.vz;return q>0&&q<2.6&&Math.abs(dx*p.vz-dz*p.vx)<.55;})());const th=T||P;if(th&&u.saw!==th){u.saw=th;if(Math.random()<(B.auto?.42:.4)&&u.tp>COST.step){const c=D4.map(v=>[u.cx+v[0],u.cz+v[1]]).filter(c=>!blockedCell(...c)&&!occ(...c,u)&&!B.dz.some(z=>z.cells.some(q=>q[0]===c[0]&&q[1]===c[1]))).sort((a,b)=>P?Math.abs((cell(...b)[0]-P.x)*P.vz-(cell(...b)[1]-P.z)*P.vx)-Math.abs((cell(...a)[0]-P.x)*P.vz-(cell(...a)[1]-P.z)*P.vx):Math.random()-.5)[0];if(c){u.path=[c];return;}}else if(u.tp>COST.def&&Math.random()<.3){guard(u);return;}}
    if((u.k==='claude'||u.k==='rena')&&u.mp>=8&&u.tp>=400&&B.u.some(q=>q.alive&&!q.team&&q.hp<q.max*.5&&dist(q,u)<=4)){skill(u,'aid',-1,-1);return;}
    if(u.hp<u.max*.3&&u.tp>COST.rest&&!foes(u).some(q=>dist(q,u)<4)&&B.pj.length===0){rest(u);return;}}
  const t=nearest(u);if(!t||u.path.length)return;if(u.tp>=(r?430:560)&&Math.random()<.35){
    if(u.k==='syu'){if(u.mp>=24&&u.tp>=800&&!r){const g=foes(u).filter(q=>dist(q,u)<=5).map(q=>[q,foes(u).filter(w=>Math.abs(w.cx-q.cx)<2&&Math.abs(w.cz-q.cz)<2).length+(q.d.boss?2:0)]).sort((a,b)=>b[1]-a[1])[0];if(g&&g[1]>=2){skill(u,'nil',g[0].cx,g[0].cz);return;}}if(u.mp>=10&&foes(u).filter(q=>dist(q,u)<=2).length>=2){skill(u,'spin',0,0);return;}if(u.mp>=8&&(t.cx===u.cx||t.cz===u.cz)&&dist(t,u)<=3&&u.mp>30){skill(u,'dash',t.cx,t.cz);return;}}
    if(u.k==='rena'||u.k==='riel'||u.k==='kisisA'||u.k==='filsA'||u.k==='shmar'){const al=t.cx===u.cx||t.cz===u.cz,d=dist(t,u);if(u.k==='rena'){if(u.mp>=16&&B.u.filter(q=>q.alive&&!q.team&&q.hp<q.max*.6).length>1){skill(u,'pray',0,0);return;}}
      for(const id of u.d.sk){const k=SK[id];if(['aid','pray','taunt'].includes(id)||u.mp<k.mp||u.tp<k.tp)continue;if(k.t==='area'?d<=k.r:al&&d<=k.r){skill(u,id,t.cx,t.cz);return;}}if(u.k==='shmar'&&u.mp>=6&&!(B.tauntT>0)){skill(u,'taunt',0,0);return;}}
    if((u.k==='park'||u.k==='roman'&&u.mp>16)&&u.mp>=6&&!(B.tauntT>0)){skill(u,'taunt',0,0);return;}if((u.k==='mael'||u.k==='roman'||u.k==='claude'&&u.mp>18)&&(t.cx===u.cx||t.cz===u.cz)&&dist(t,u)<=5){skill(u,u.k==='claude'?'wind':'quake',t.cx,t.cz);return;}}
  if(dist(u,t)<=1)attack(u,t);else if(u.tp>(r?120:300)){const p=bfs(u,(x,z)=>Math.abs(x-t.cx)+Math.abs(z-t.cz)<=1);if(p)u.path=p.slice(0,3);}}
// ---- unit step
function stepU(u,dt){const a=u.a;u.inv=Math.max(0,(u.inv||0)-dt);u.dodgeT=Math.max(0,(u.dodgeT||0)-dt);u.busy=Math.max(0,u.busy-dt);u.def=Math.max(0,u.def-dt);u.guardT=Math.max(0,(u.guardT||0)-dt);if(u.stun>0){u.stun-=dt;if(Math.random()<dt*8)part({x:u.x+rnd(-.4,.4),y:1.9*a.scale,z:u.z,vy:.3,l:.5,s:.22,r:2,gg:1.8,b:.6,k:3});}
  if(!u.resting&&u.a.pose==='kneel'&&u.alive)u.a.pose='ready';if(u.resting<0)u.resting=0;if(u.stun>0&&u.alive)u.a.pose='down';else if(u.a.pose==='down')u.a.pose='ready';
  if(u.resting>0){u.resting-=dt;u.hp=Math.min(u.max,u.hp+u.max*.11*dt);u.mp=Math.min(u.mmp,u.mp+6*dt);if(Math.random()<dt*7)part({x:u.x+rnd(-.5,.5),y:.3,z:u.z,vy:1,l:.9,s:.2,r:.5,gg:1.8,b:1,k:3});}
  if(u.team===0){u.mp=Math.min(u.mmp,u.mp+.55*dt);if(u.k==='syu'&&!B.noRage){if(u.rageT>0){u.rageT-=dt;u.hp=Math.max(1,u.hp-u.max*.022*dt);part({x:u.x+rnd(-.4,.4),y:rnd(0,1.4),z:u.z,vy:rnd(1,2.4),l:.5,s:.34,r:2.4,gg:.3,b:.2});post.red=Math.max(post.red,.35+.15*Math.sin(G.time*8));if(u.rageT<=0)calm(u);}else rage(u,1.05*dt);}}
  if(u.stun<=0&&!u.resting)u.tp=Math.min(1000,u.tp+dt*(u.team?u.d.tp*B.df[1]*(.75):255)*(u.rageT>0?2:1));else if(u.resting)u.tp=Math.min(1000,u.tp+dt*120);
  if(u.leapHold)return;
  // movement: the grid cell is claimed on departure, orders may change at every cell
  const[tx,tz]=cell(u.cx,u.cz);let dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);const can=u.stun<=0&&(u.busy<=0||d>.02);
  if(d>.01&&u.busy<=.001&&can){const tired=!u.team&&u.tired;const sp=u.d.sp*(tired?.5:1)*(u.rageT>0?1.5:1)*(u.team?.85+.05*B.lv:1);const s=Math.min(d,sp*dt);a.x+=dx/d*s;a.z+=dz/d*s;a.dir=Math.abs(dx)>Math.abs(dz)?(dx<0?2:3):(dz<0?1:0);a.walking=true;a.speed=sp*.8;u.lastMove=G.time;}
  else if(d<=.01){if(u.path.length&&u.busy<=0&&u.stun<=0){const n=u.path[0];if(blockedCell(...n)||occ(n[0],n[1],u)){if(u.team||u.path.length<2)u.path=[];else{const e=u.path[u.path.length-1];u.path=[];moveTo(u,...e);if(u.path.length>14)u.path=[];}}else{u.path.shift();u.cx=n[0];u.cz=n[1];if(!u.team){u.tired=u.tp<COST.step;u.tp=Math.max(0,u.tp-COST.step);if(u.tired)UI.pop(u,'헉헉','me');sfx('step');}}}else a.walking=false;}
  if(u.busy>0||u.stun>0)return;
  if(u.team){if(u.tp>=1000&&!u.path.length&&d<=.02){const t=tgtOf(u);if(t)AI[u.d.ai](u,t);u.tp=clamp(u.tp,0,1000);}else if(!u.path.length&&d<=.02&&u.tp>520&&u.d.ai==='melee'){const t=tgtOf(u);if(t&&dist(u,t)>1&&Math.random()<dt*1.4){u.tp-=200;approach(u,t);}}return;}
  const manual=(u===B.sel||B.all)&&!B.auto&&u.rageT<=0;
  if(u.order&&u.rageT<=0){const t=u.order;if(!t.alive){u.order=null;u.path=[];}else if(dist(u,t)<=1){u.path=[];if(d<=.02)attack(u,t);}else if(!u.path.length&&d<=.02){const p=bfs(u,(x,z)=>Math.abs(x-t.cx)+Math.abs(z-t.cz)<=1);if(p)u.path=p;}else if(u.path.length){const e=u.path[u.path.length-1];if(Math.abs(e[0]-t.cx)+Math.abs(e[1]-t.cz)>1&&d<=.02)u.path=[];}return;}
  if(!manual&&d<=.02&&!u.path.length||(!manual&&B.dz.length+B.pj.length&&d<=.02&&!(G.time-(u.man||-9)<3)))if(!(G.time-(u.man||-9)<2.5)||B.auto||u.rageT>0)allyAI(u);
}
// ---- tiles
let tiles,grid;
function initTiles(){const g=new THREE.PlaneGeometry(.94,.94);g.rotateX(-Math.PI/2);tiles=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec2 v;varying vec3 c;varying vec3 w;void main(){v=uv;c=instanceColor;vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec2 v;varying vec3 c;varying vec3 w;uniform float t;void main(){vec2 b=abs(v-.5)*2.-.76;float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.18;float f=smoothstep(.02,-.03,d);float e=smoothstep(.05,0.,abs(d+.04));float a=f*(.36+.06*sin(t*2.4-w.x*.7-w.z*.7))+e*.35;gl_FragColor=vec4(min(c,vec3(1.)),a);}'}),160);tiles.count=0;tiles.setColorAt(0,new THREE.Color());tiles.frustumCulled=false;tiles.renderOrder=3;scene.add(tiles);
  const gg=new THREE.PlaneGeometry(1,1);gg.rotateX(-Math.PI/2);grid=new THREE.Mesh(gg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{s:{value:new THREE.Vector2(1,1)}},vertexShader:'varying vec2 v;uniform vec2 s;void main(){v=uv*s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){vec2 f=abs(fract(v-.5)-.5);float l=1.-smoothstep(.0,.035,min(f.x,f.y));gl_FragColor=vec4(1.,1.,1.,l*.13);}'}));grid.renderOrder=2;scene.add(grid);}
const _m=new THREE.Matrix4(),_c=new THREE.Color();
function drawTiles(){tiles.material.uniforms.t.value=G.time;const L=[];const u=B.sel;if(u&&u.alive&&!B.cine&&u.rageT<=0){
    if(B.aim){const s=SK[B.aim];const col=[1,.62,.05];if(s.t==='line'||s.t==='dir')for(const v of D4)for(let i=1;i<=s.r;i++){const c=[u.cx+v[0]*i,u.cz+v[1]*i];if(blockedCell(...c))break;L.push([c,col]);}else for(let x=0;x<map.w;x++)for(let z=0;z<map.h;z++)if(!blockedCell(x,z)&&Math.abs(x-u.cx)+Math.abs(z-u.cz)<=s.r)L.push([[x,z],s.t==='ally'?[.05,.7,.35]:col]);}
    else if(!B.auto){const n=Math.min(4,Math.floor(u.tp/COST.step));if(n>0&&u.stun<=0)for(const k of bfs(u,null,n).keys()){const c=k.split(',').map(Number);L.push([c,[.03,.13,.85]]);}if(u.path.length){const e=u.path[u.path.length-1];L.push([e,[.6,.85,1]]);}if(u.order)L.push([[u.order.cx,u.order.cz],[.85,.05,.03]]);}}
  tiles.count=Math.min(160,L.length);L.slice(0,160).forEach(([c,k],i)=>{const[x,z]=cell(...c);_m.makeTranslation(x,.04,z);tiles.setMatrixAt(i,_m);tiles.setColorAt(i,_c.setRGB(...k));});tiles.instanceMatrix.needsUpdate=true;tiles.instanceColor.needsUpdate=true;}
// ---- battle flow
export async function battle(cfg){
  for(;;){const r=await run(cfg);if(r)return r;}}
async function run(cfg){
  for(const a of[...G.actors])a.remove();if(cfg.map)loadMap(cfg.map,{mood:cfg.mood,...cfg.mo});G.skip=false;
  B={u:[],dz:[],pj:[],lv:cfg.lv||0,df:DIFF[opt.diff]||DIFF.normal,mint:3,st:{t:0,dodge:0,parry:0,kill:0},sel:null,all:false,auto:opt.auto,sp:1,blk:new Set((map.block||[]).map(q=>q+'')),px:0,pz:0,noRage:!!cfg.noRage,over:false,tauntT:0,cfg,fast:opt.fast};if(!tiles)initTiles();tiles.visible=grid.visible=true;grid.scale.set(map.w,1,map.h);grid.position.set(0,.03,map.oz);grid.material.uniforms.s.value.set(map.w,map.h);
  cfg.allies.forEach(([k,x,z])=>B.u.push(new Unit(k,x,z,0)));B.sel=B.u[0];cam.yaw=0;cam.raw=0;hold(cam,'x','y','z','dist','pitch','yaw');cam.fov=30;cam.pitch=.76;cam.dist=view.portrait?16:17;cam.x=B.sel.x;cam.z=B.sel.z-1;cam.y=.6;post.fade=0;
  let wave=0;const next=()=>{const w=cfg.waves[wave++];for(const[k,x,z]of w)spawn(k,null,x,z);UI.obj(cfg.goal||'적을 모두 물리치세요',wave,cfg.waves.length);};
  playBgm(cfg.bgm||'battle');UI.battle(true,B);post.dof=1;post.ap=.2;post.focus=null;post.ink=0;next();const bs=B.u.find(u=>u.d.boss);if(bs)UI.boss(bs);
  B.busy=true;await UI.banner(cfg.title||'전투');B.busy=false;
  if(cfg.tut)tutorial(cfg);
  return new Promise(res=>{let done=false;const T=dt=>{if(!B||done)return;if(B.paused)return;
      if(B.busy){UI.bars(B);return;}B.st.t+=dt;B.tauntT=Math.max(0,B.tauntT-dt);if(!B.cine){for(const u of B.u)if(u.alive)stepU(u,dt);zones(dt);projs(dt);}
      for(const u of B.u)if(u.team&&u.d.boss&&!B.bossUI&&u.alive){UI.boss(u);}
      const s=B.sel;if(s&&!B.cine){const cx=clamp(s.x+B.px,-map.clamp[0]-1,map.clamp[0]+1),cz=clamp(s.z+B.pz-(view.portrait?.6:1.7),map.oz-map.clamp[1]-1.6,map.oz+map.clamp[1]+1);const k=1-Math.exp(-dt*4);cam.x+=(cx-cam.x)*k;cam.z+=(cz-cam.z)*k;}
      if(!s||!s.alive){const n=B.u.find(u=>u.alive&&!u.team);if(n)B.sel=n;B.aim=null;}
      post.red=Math.max(s&&s.hp<s.max*.25?.25:0,post.red-dt*1.3);drawTiles();UI.bars(B);
      const hero=B.u[0];const en=B.u.some(u=>u.alive&&u.team);
      if(!hero.alive){done=true;fin(false);}else if(!en){if(wave<cfg.waves.length){next();UI.toast('적 증원!',wave+' / '+cfg.waves.length);sfx('charge');}else{done=true;fin(true);}}};
    async function fin(win){B.over=true;B.aim=null;G.updaters.delete(T);B.dz=[];B.pj=[];tiles.count=0;for(const u of B.u){u.a.walking=false;u.a.glow(0,0,0);u.path=[];}G.speed=win?.35:.5;await wait(.35);G.speed=1;to(post,{red:0},.5);await wait(.7);UI.battle(false);tiles.visible=grid.visible=false;
      if(win){playBgm('title');for(const u of B.u)if(!u.team&&u.alive){u.a.dir=0;}{const h=B.u[0];h.a.stop();h.a.lean=0;h.a.pose='stand';h.a.dir=0;to(cam,{x:h.x,z:h.z,y:1,dist:6.5,pitch:.22,yaw:.3},1.1);post.ap=.7;}for(const u of B.u)if(!u.team&&u.alive&&u.k!=='syu')u.a.pose='victory';sfx('get');await UI.result(B.st,cfg);}
      else{await UI.lose();}
      for(const u of B.u)u.el.remove();const st=B.st;const pos=B.u.filter(u=>!u.team).map(u=>[u.x,u.z]);B=null;post.dof=1;post.ap=.42;cam.yaw=0;cam.pitch=.5;cam.dist=14;for(const a of[...G.actors])a.remove();res(win?{...st,pos}:null);}
    G.updaters.add(T);B.T=T;});
}
async function tutorial(cfg){const b=B;const step=(h,f)=>new Promise(r=>{UI.hint(h);const i=setInterval(()=>{if(B!==b||b.over){clearInterval(i);UI.hint('');r(1);}else if(f()){clearInterval(i);sfx('ok');r(0);}},120);});const s=b.sel,x0=s.cx,z0=s.cz;
  if(await step('파란 칸을 눌러 이동하세요. 걸으면 TP를 씁니다.',()=>s.cx!==x0||s.cz!==z0||b.auto))return;if(await step('적을 누르면 다가가 공격합니다.',()=>b.st.kill>0||s.combo))return;
  if(await step('시간은 멈추지 않아요! 붉은 칸이 차오르기 전에 비켜서면 회피, TP를 돌려받습니다.',()=>b.st.dodge>0||b.st.kill>1))return;if(await step('파이어볼은 실제로 날아옵니다. 옆 칸으로 피하거나, 맞기 직전에 방어를 눌러 되돌려 보내세요.',()=>b.st.parry>0||b.st.dodge>2||b.st.kill>3))return;UI.hint('');}
// ---- input
export function tap(px,py){if(!B||B.over||B.busy||B.cine||B.paused)return;const s=B.sel;let hit=null,bd=46;for(const u of B.u){if(!u.alive)continue;const h=1.0*u.a.scale;const q=project(u.x,h*.9,u.z);const d=Math.hypot((q.x-px),(q.y-py)*.72);if(d<bd*Math.max(1,u.a.scale*.9)){bd=d;hit=u;}}
  const g=pickGround(px,py);if(!g)return;let[cx,cz]=toCell(g.x,g.z);
  if(B.aim){const k=SK[B.aim];if(hit){cx=hit.cx;cz=hit.cz;}const id=B.aim;if(k.t==='area'&&Math.abs(cx-s.cx)+Math.abs(cz-s.cz)>k.r){sfx('no');UI.toast('사거리 밖이에요','');return;}B.aim=null;UI.cmd();skill(s,id,cx,cz);s.man=G.time;return;}
  if(!s||!s.alive)return;const grp=B.all?B.u.filter(u=>u.alive&&!u.team):[s];
  if(hit&&!hit.team&&hit!==s){if(Math.hypot(...[g.x-hit.x,g.z-hit.z])<1.7){B.sel=hit;B.all=false;B.px=B.pz=0;sfx('tap');UI.cmd();ring(hit.x,hit.z,{c:[1,2.4,3.4],s:2,d:.3});return;}}
  if(s.rageT>0&&!B.all){UI.toast('폭주 중엔 말을 듣지 않아요','민트로 진정시키세요');return;}
  if(hit&&hit.team){for(const u of grp){u.order=hit;u.path=[];u.man=G.time;}sfx('tap');ring(hit.x,hit.z,{c:[4,.7,.4],s:2.2,d:.35});return;}
  if(cx<0||cz<0||cx>=map.w||cz>=map.h)return;let i=0;for(const u of grp){u.order=null;const o=[[0,0],[1,0],[-1,0],[0,1]][i++];if(u.resting){u.resting=0;u.busy=0;}moveTo(u,clamp(cx+o[0],0,map.w-1),clamp(cz+o[1],0,map.h-1));u.man=G.time;}
  const[X,Z]=cell(cx,cz);ring(X,Z,{c:[.6,1.8,3.4],s:1.5,d:.3});sfx('tap');B.px=B.pz=0;}
export function pan(dx,dy){if(!B)return;B.px=clamp(B.px-dx*.02,-7,7);B.pz=clamp(B.pz-dy*.025,-6,6);}
export function zoom(k){cam.dist=clamp(cam.dist*k,9,23);}
export const cost=COST;

export const testFire=(u,t)=>castFire(u,t);

export function step1(dx,dz){const s=B&&B.sel;if(!s||!s.alive||B.busy||B.cine||B.paused||s.rageT>0)return;const e=s.path.length?s.path[0]:[s.cx,s.cz];const X=e[0]+dx,Z=e[1]+dz;s.order=null;s.man=G.time;if(s.resting){s.resting=0;s.busy=0;}const h=B.u.find(u=>u.alive&&u.team&&u.cx===s.cx+dx&&u.cz===s.cz+dz);if(h){s.order=h;s.path=[];return;}moveTo(s,clamp(X,0,map.w-1),clamp(Z,0,map.h-1));B.px=B.pz=0;}
