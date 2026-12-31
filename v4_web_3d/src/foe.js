// The other side of the board. Enemies share one mind: they agree on whom to press, come from different sides, take turns so that the
// second blow lands where the first one drives you, and get out of the way of what you throw at them.
// Two promises keep it fair: there is always a way out of what they do together (exits), and everything they do is shown before it lands.
import {G,rnd,clamp,ring,pillar,burst,part} from './engine.js';
import {sfx} from './audio.js';
import {UI,opt} from './ui.js';
const D4=[[1,0],[-1,0],[0,1],[0,-1]],WANT={melee:1,leap:3,spore:1,bomb:4,caster:4},BACK=['aid','pray','bolt','fire','haste'];
export class Foes{
  // iq grows with the difficulty and with the story: the first fights are against people who simply rush in
  constructor(B,A){this.B=B;this.A=A;const d={easy:.3,normal:.62,hard:.95}[opt.diff]??.62;this.iq=B.cfg.tut?.12:clamp(d+(B.lv-5)*.03,.15,1);this.spread=0;this.said={};this.st={flank:0,cut:0,dodge:0,guard:0,back:0,shield:0,punish:0,wait:0};}
  roll(k=1){return Math.random()<this.iq*k;}
  say(u,t){const n=G.time;if(this.said[t]>n)return;this.said[t]=n+7;UI.pop(u,t,'warn');}
  crew(){return this.B.u.filter(u=>u.alive&&u.team&&!u.d.boss);}
  us(){return this.B.u.filter(u=>u.alive&&!u.team);}
  // ---- whom to go for: the hurt, the healer, whoever is resting or out of breath. Nobody walks into someone who is raging
  target(u){const B=this.B,l=this.us();if(!l.length)return null;if(B.tauntT>0&&B.taunt.alive)return u.tgt=B.taunt;if(l.length<2)return u.tgt=l[0];let b=null,bs=-1e9;const iq=this.iq;
    for(const q of l){const on=B.u.filter(w=>w!==u&&w.alive&&w.team&&w.tgt===q).length;const v=-this.A.dist(u,q)*(u.d.boss?.32:.5)+(1-q.hp/q.max)*2*iq+(q.d.sk.some(s=>BACK.includes(s))?(u.k==='ghost'||u.d.boss?1.3:.7)*iq:0)+(q.resting>0?2:0)*iq+(q.stun>0?1.6:0)*iq+(q.tired?.7:0)*iq-(q.guardT>0?1:0)*iq-(q.inv>.4?1.5:0)-(q.rageT>0?1.6:0)*iq+(on<2?on*.45:-.7*(on-1))*iq+(u.tgt===q?.7:0)+(B.cfg.guard&&B.cfg.guard.includes(q.k)?1.1+iq:0)+(u.d.stab&&q.d.sk.some(s=>BACK.includes(s))?2.2:0);if(v>bs){bs=v;b=q;}}
    return u.tgt=b;}
  // ---- where a unit could still go to be safe from everything already on its way, plus what we are about to add
  exits(t,add=[]){const B=this.B,o=[],bad=c=>add.some(q=>q[0]===c[0]&&q[1]===c[1])||B.dz.some(z=>z.src.team&&z.t>0&&z.cells.some(q=>q[0]===c[0]&&q[1]===c[1]));for(const[k,d]of this.A.bfs(t,null,2)){const c=k.split(',').map(Number);if(!bad(c))o.push([c,d]);}return o;}
  fair(t,add){return this.exits(t,add).filter(e=>e[1]).length>=(this.iq<.5?2:1);}
  // the step they will most likely take: nearest, away from us
  escape(t){const f=this.B.u.filter(q=>q.alive&&q.team);let b=null,bs=-1e9;for(const[c,d]of this.exits(t)){if(d!==1)continue;const v=f.reduce((m,q)=>Math.min(m,Math.abs(q.cx-c[0])+Math.abs(q.cz-c[1])),9)+rnd(0,.5);if(v>bs){bs=v;b=c;}}return b;}
  under(t){return this.B.dz.some(z=>z.src.team&&z.t>.12&&z.t<.9&&z.cells.some(q=>q[0]===t.cx&&q[1]===t.cz));}
  busy(){const n=this.B.st.t;return this.crew().filter(u=>u.till>n).length;}
  max(){return(this.iq<.4?1:this.iq<.85?2:3)+(this.us().length>2?1:0)+(this.us().length>3?1:0)-(this.B.u.some(u=>u.alive&&u.d.boss)?1:0);}
  clear(u,c,t){const x=t.cx-c[0],z=t.cz-c[1],l=Math.hypot(x,z)||1;for(let i=1;i<l*4;i++)if(this.A.blocked(Math.round(c[0]+x*i/l/4),Math.round(c[1]+z*i/l/4)))return false;return !this.crew().some(q=>{if(q===u)return 0;const a=q.cx-c[0],b=q.cz-c[1],k=(a*x+b*z)/l;return k>.3&&k<l&&Math.abs(a*z-b*x)/l<.62;});}
  // ---- where to stand
  score(u,c,d,t,turn){const B=this.B,iq=this.iq,ai=u.d.ai,far=ai==='caster'||ai==='bomb',m=Math.abs(c[0]-t.cx)+Math.abs(c[1]-t.cz);let w=WANT[ai]??1;if(!far&&!turn)w=2.4;if(t.rageT>0&&!far)w=3+iq;if(u.back>B.st.t)w=6;let s=-Math.abs(m-w)*(m<w&&far?1.1:1.5)-d*.3;
    const mates=this.crew().filter(q=>q!==u);for(const q of mates){const g=q.goal||[q.cx,q.cz],e=Math.max(Math.abs(g[0]-c[0]),Math.abs(g[1]-c[1]));if(!e)s-=5;else if(e<2)s-=(.25+this.spread*.22)*iq;if(!far&&m<=2&&q.tgt===t&&Math.abs(g[0]-t.cx)+Math.abs(g[1]-t.cz)<=2){const dot=((g[0]-t.cx)*(c[0]-t.cx)+(g[1]-t.cz)*(c[1]-t.cz))/(Math.hypot(g[0]-t.cx,g[1]-t.cz)*Math.hypot(c[0]-t.cx,c[1]-t.cz)||1);s+=-dot*1.1*iq;}}
    if(far){for(const q of this.us()){const e=Math.abs(q.cx-c[0])+Math.abs(q.cz-c[1]);if(e<3)s-=(3-e)*1.5*(.4+iq);}if(m>7&&!u.mark)s-=2;if(ai==='caster'&&!this.clear(u,c,t))s-=2.2*iq;}
    else if(m===1){const v=[[0,1],[0,-1],[-1,0],[1,0]][t.a.dir]||[0,1];if((c[0]-t.cx)*v[0]+(c[1]-t.cz)*v[1]<0)s+=.7*iq;}
    // out of the row and column of anyone who is ready to throw something down it
    for(const q of this.us())if(q.tp>430&&(q.cx===c[0]||q.cz===c[1])){const e=Math.abs(q.cx-c[0])+Math.abs(q.cz-c[1]);if(e>1&&e<5&&q.d.sk.some(k=>{const S=this.A.SK[k];return(S.t==='dir'||S.t==='line')&&q.mp>=S.mp;}))s-=.55*iq;}
    return s;}
  move(u,t,turn){let b=null,bs=-1e9,cur=0;for(const[k,d]of this.A.bfs(u,null,u.back>this.B.st.t?5:4)){const c=k.split(',').map(Number),s=this.score(u,c,d,t,turn)+(d?rnd(0,.35):.55);if(!d)cur=s;if(s>bs){bs=s;b=c;}}
    if(!b||b[0]===u.cx&&b[1]===u.cz||bs<cur+.35)return false;const p=this.A.bfs(u,(x,z)=>x===b[0]&&z===b[1]);if(!p||!p.length)return false;u.path=p.slice(0,3);u.goal=u.path[u.path.length-1];u.tp-=80*u.path.length;return true;}
  // ---- the moment to strike
  swing(u,t,c,r,mul){u.till=this.B.st.t+r+.25;u.tp-=900;this.A.melee(u,t,mul,r,c);}
  strike(u,t){const B=this.B,A=this.A,d=A.dist(u,t),ai=u.d.ai,here=[t.cx,t.cz],hot=this.under(t);
    if(u.d.wakes&&!(u.wkT>B.st.t)&&this.wake(u))return true;
    if(u.d.stab&&d>1&&d<9&&!(u.stT>B.st.t)&&this.behind(u,t))return true;
    if(ai==='melee'){
      // someone is already swinging at them: cover the way out instead of the same tile
      if(hot&&this.roll(.9)){const e=this.escape(t);if(e&&Math.max(Math.abs(e[0]-u.cx),Math.abs(e[1]-u.cz))===1&&this.fair(t,[here,e])){this.st.cut++;this.say(u,'협공!');this.swing(u,t,e,.66,1);return true;}}
      if(d>1||hot&&this.iq>.5||!this.fair(t,[here]))return false;
      // do not swing into a raised guard. wait it out
      if(t.def>0&&this.roll(.95)){this.st.wait++;u.thk=.25;return true;}
      const slow=this.roll(.3);this.swing(u,t,here,slow?.86:.6,slow?1.25:1);
      if(!slow&&this.iq>.55&&B.lv>2&&this.roll(.45))A.wait(.86).then(()=>{if(B.over||!u.alive||u.stun>0||!t.alive||A.dist(u,t)>1||!this.fair(t,[[t.cx,t.cz]]))return;u.till=B.st.t+.75;u.tp=Math.max(0,u.tp-150);A.melee(u,t,.8,.5);});
      return true;}
    if(ai==='caster'){
      // the one who leads the pack stays behind it and keeps calling more
      if(u.mark&&!(u.callT>B.st.t)&&this.crew().length<5){u.callT=B.st.t+8;u.tp-=700;u.busy=1;u.a.face(t);u.a.play('cast',1);sfx('magic');ring(u.x,u.z,{c:[2.4,1,3.6],s:4,d:.7});A.spawn(B.cfg.call[Math.random()*B.cfg.call.length|0],u);return true;}
      const hurtMate=this.crew().find(q=>q!==u&&q.d.ai!=='caster'&&q.hp<q.max*.6&&!(q.guardT>0)&&A.dist(u,q)<=5);
      if(u.k==='mage'&&B.lv>2&&hurtMate&&!(u.aidT>B.st.t)&&this.roll(.8)){u.aidT=B.st.t+10;u.tp-=700;u.busy=.7;u.a.face(hurtMate);u.a.play('cast',.7);sfx('magic');hurtMate.guardT=4.5;this.st.shield++;UI.pop(hurtMate,'보호막','warn');pillar(hurtMate.x,hurtMate.z,{c:[2.4,1,3.4],s:.7,h:3.4});return true;}
      if(d>7||!this.clear(u,[u.cx,u.cz],t))return false;if(d<=2&&this.roll(.8)&&this.move(u,t,true))return true;
      const lead=hot&&this.roll(.8)?this.escape(t):null;if(lead)this.st.cut++;u.till=B.st.t+.8;u.tp-=960;A.castFire(u,t,u.d.fan||1,1.15,lead||(this.roll(.8)?'lead':null));return true;}
    if(ai==='leap'){if(d>4)return false;const g=this.us().filter(q=>A.dist(u,q)<=4).sort((a,b)=>this.near(b)-this.near(a))[0],q=g&&this.roll(.5)?g:t;if(!this.fair(q,[[q.cx,q.cz]]))return false;u.till=B.st.t+1;A.AI.leap(u,q);return true;}
    if(ai==='spore'){if(Math.max(Math.abs(t.cx-u.cx),Math.abs(t.cz-u.cz))>1)return false;u.till=B.st.t+1.2;A.AI.spore(u,t);return true;}
    if(ai==='bomb'){if(d<=1&&this.move(u,t,true))return true;if(d>6)return false;const c=[here,...D4.map(v=>[t.cx+v[0],t.cz+v[1]])];if(!this.fair(t,c))return false;u.till=B.st.t+1.2;if(d<=2)A.castFire(u,t,1,1.1,'lead');else A.AI.bomb(u,t);if(d<=2)u.tp-=960;return true;}
    return false;}
  // call one of the fallen back. It takes a while and any blow stops it
  wake(u){const B=this.B,A=this.A;B.fallen=B.fallen.filter(f=>B.st.t-f.t<14);const f=B.fallen.find(f=>!A.occ(f.cx,f.cz)&&!A.blocked(f.cx,f.cz)&&Math.abs(f.cx-u.cx)+Math.abs(f.cz-u.cz)<=9);if(!f)return false;B.fallen.splice(B.fallen.indexOf(f),1);const T=2.1,[x,z]=A.cell(f.cx,f.cz);u.wkT=B.st.t+7;u.tp-=900;u.busy=T+.1;u.till=B.st.t+T;u.waking=1;u.a.face({x,z});u.a.play('cast',T);u.a.glow(.5,1.8,2.6);sfx('charge');UI.pop(u,'깨우는 중','warn');
    const beat=n=>{if(B.over||!u.waking||!u.alive)return;ring(x,z,{c:[.7,2.6,3.6],s:3.4-n*.6,d:.6});if(n<3){A.wait(T/4).then(()=>beat(n+1));return;}A.wait(T/4).then(()=>{if(B.over||!u.waking||!u.alive)return;u.waking=0;u.a.glow(0,0,0);if(A.occ(f.cx,f.cz))return;const q=A.spawn(f.k,null,f.cx,f.cz);q.risen=1;q.hp=Math.round(q.max*.5);sfx('magic');pillar(x,z,{c:[.7,2.6,3.6],s:.9,h:5});});};beat(0);return true;}
  // step out of sight and come out at somebody's back. The tile glows first
  behind(u,t){const B=this.B,A=this.A,v=[[0,1],[0,-1],[-1,0],[1,0]][t.a.dir]||[0,1],c=[[-v[0],-v[1]],[v[1],v[0]],[-v[1],-v[0]]].map(q=>[t.cx+q[0],t.cz+q[1]]).find(q=>!A.blocked(...q)&&!A.occ(...q));if(!c||!this.fair(t,[[t.cx,t.cz]]))return false;const[x,z]=A.cell(...c),puff=()=>burst(u.x,.9,u.z,14,{k:2,r:.1,gg:.08,b:.16,a:.7,v:1.6,g:-.3,s:.7,l:.8});u.stT=B.st.t+6.5;u.tp-=820;u.busy=1.7;u.till=B.st.t+1.7;u.path=[];puff();sfx('tele');u.cx=c[0];u.cz=c[1];u.a.visible=false;u.inv=.5;ring(x,z,{c:[1.4,.5,2.6],s:2.4,d:.5});
    A.wait(.45).then(()=>{u.a.visible=true;if(B.over||!u.alive)return;u.a.x=x;u.a.z=z;puff();u.a.face(t);if(!t.alive)return;this.say(u,'등 뒤');A.melee(u,t,1.15,.72);u.back=B.st.t+2.6;});return true;}
  near(q){return this.us().filter(w=>w!==q&&Math.abs(w.cx-q.cx)<2&&Math.abs(w.cz-q.cz)<2).length;}
  // ---- one enemy's turn to think
  // sent to break something rather than somebody. They turn on whoever hits them or steps in their way
  smash(u){const B=this.B,n=B.st.t;if(u.d.boss||u.brk===undefined&&(this.nb=(this.nb||0)+1,u.brk=this.nb%3!==0)||!u.brk||B.tauntT>0||n-(u.hitT??-9)<2.6)return false;const l=B.stones.filter(q=>q.hp>0);if(!l.length)return false;if(this.us().some(q=>this.A.dist(q,u)<=1)&&u.tp<760)return false;
    if(!u.st||u.st.hp<=0){const c=q=>Math.abs(q.cx-u.cx)+Math.abs(q.cz-u.cz)+3*B.u.filter(w=>w!==u&&w.alive&&w.st===q).length;u.st=l.slice().sort((a,b)=>c(a)-c(b))[0];}const t=u.st;if(Math.abs(t.cx-u.cx)+Math.abs(t.cz-u.cz)>1){if(u.tp<130)return true;const p=this.A.bfs(u,(x,z)=>Math.abs(x-t.cx)+Math.abs(z-t.cz)<=1);if(!p)return false;u.tp-=130;u.path=p.slice(0,3);return true;}
    u.a.face(t);if(u.tp<760)return true;u.tp-=760;u.busy=1.1;u.a.play('windup',.8);UI.pop(u,'묘비를 노린다','warn');ring(t.x,t.z,{c:[4,.8,.4],s:2.2,d:.8});this.A.wait(.8).then(()=>{if(B.over||!u.alive||u.stun>0||t.hp<=0)return;u.a.play('strike',.4);t.hp--;sfx('guard');G.shake=Math.max(G.shake,.3);burst(t.x,.6,t.z,12,{r:1,gg:1,b:.9,v:3,g:7,k:1,s:.07});if(t.g){t.g.position.x=.05;setTimeout(()=>t.g.position.x=0,90);}
      if(t.hp===4)UI.pop(t,'금이 갔다','warn');if(t.hp<=0){sfx('boom');G.shake=.8;if(t.g)t.g.rotation.x=-1.25;burst(t.x,.5,t.z,30,{r:1.2,gg:1.2,b:1.1,v:4,g:7,k:1,s:.12});UI.toast('묘비가 쓰러졌습니다','');B.refresh();}});return true;}
  step(u,dt,still){if(!still||u.busy>0||u.stun>0)return;if(this.B.stones&&this.B.stones.length&&this.smash(u))return;u.thk=(u.thk??rnd(.1,.5))-dt;if(u.thk>0)return;u.thk=.16+rnd(0,.14)+(1-this.iq)*.4;const B=this.B,t=this.target(u);if(!t)return;u.goal=null;
    const open=t.resting>0||t.stun>0,turn=open||this.busy()<this.max();u.th=u.th||rnd(800,960);
    const chance=open&&this.roll()?.72:this.under(t)&&this.roll()?.7:1;if(u.tp>=u.th*chance&&turn&&!(u.back>B.st.t)&&this.strike(u,t)){if(open)this.st.punish++;u.th=rnd(800,960);u.tp=clamp(u.tp,0,1000);return;}
    if(u.tp>170&&!(u.hold>B.st.t)){if(this.move(u,t,turn&&u.tp>620)){const o=this.crew().filter(q=>q!==u&&q.tgt===t&&this.A.dist(q,t)<=2).length;if(o)this.st.flank++;return;}u.hold=B.st.t+.4;}
    u.a.face(t);}
  // ---- what comes at us. A thrown thing can be side-stepped; not every time, and never twice in a row
  dart(u,bad,why){const B=this.B;if(u.d.boss||u.busy>0||u.stun>0||u.dart>B.st.t||u.tp<140||u.path.length)return false;let b=null,bs=-1e9;for(const[k,d]of this.A.bfs(u,null,1)){if(!d)continue;const c=k.split(',').map(Number);if(bad(c))continue;const s=rnd(0,1)-this.crew().filter(q=>Math.max(Math.abs(q.cx-c[0]),Math.abs(q.cz-c[1]))<2).length*.3;if(s>bs){bs=s;b=c;}}
    if(!b)return false;u.path=[b];u.goal=b;u.tp-=140;u.dart=B.st.t+4;u.quick=.45;this.st.dodge++;this.say(u,why||'피했다!');sfx('dodge');return true;}
  watch(dt){for(const u of this.crew())if(u.d.stab&&u.a.visible&&Math.random()<dt*9)part({x:u.x+rnd(-.3,.3),y:rnd(.1,1.2),z:u.z+rnd(-.2,.2),vy:rnd(.2,.6),l:.8,s:rnd(.2,.4),s1:.6,r:.05,gg:.03,b:.1,a:.45,k:2});for(const u of this.crew())if(u.mark&&(u.rt=(u.rt||0)-dt)<0){u.rt=1.1;ring(u.x,u.z,{c:[4,2.4,.5],s:2.6,d:.9});}this.spread=Math.max(0,this.spread-dt*.35);for(const p of this.B.pj)if(!p.team&&!p.refl)for(const u of this.crew()){if(p.hit.has(u)||p.eyed?.has(u))continue;const dx=u.x-p.x,dz=u.z-p.z,q=dx*p.vx+dz*p.vz;if(q<.4||q/p.sp>.75||Math.abs(dx*p.vz-dz*p.vx)>.7)continue;(p.eyed=p.eyed||new Set()).add(u);if(this.roll(.42))this.dart(u,c=>{const[x,z]=this.A.cell(...c);return Math.abs((x-p.x)*p.vz-(z-p.z)*p.vx)<.72;});}}
  // a marked area is about to be hit (cannon, thunder)
  warn(cells){for(const u of this.crew())if(cells.some(q=>q[0]===u.cx&&q[1]===u.cz)&&this.roll(.38))this.dart(u,c=>cells.some(q=>q[0]===c[0]&&q[1]===c[1]));}
  // ---- being hit teaches: step apart after an area hit, raise a guard under a flurry, fall back when nearly dead
  hit(u,src){const B=this.B,n=B.st.t;if(!src||src.team)return;const l=this.log=(this.log||[]).filter(e=>n-e[0]<.25);l.push([n,u]);if(new Set(l.map(e=>e[1])).size>1)this.spread=Math.min(4,this.spread+1.5);if(!u.alive||u.d.boss||u.stun>0)return;
    u.taken=(n-(u.hitT??-9)<2.4?u.taken||0:0)+1;u.hitT=n;const ai=u.d.ai;
    if(u.hp<u.max*.32&&!u.fled&&this.crew().length>1&&this.roll(.4)){u.fled=1;u.back=n+2;u.thk=.05;u.quick=.8;this.st.back++;this.say(u,'물러선다');return;}
    if(ai==='melee'&&u.taken>1&&!(u.grd>n)&&u.busy<=0&&u.tp>200&&this.roll(.6)){u.grd=n+6;u.taken=0;u.tp-=150;u.def=1.1;u.dmax=9;u.busy=.5;u.a.play('guard',.9);this.st.guard++;UI.pop(u,'막기','warn');sfx('ok');ring(u.x,u.z,{c:[2.6,1,.6],s:2.2,d:.35});}}
  // ---- bosses pick the move that fits the moment. l: [value, weight]
  choose(l){let s=0;for(const e of l)s+=e[1]=Math.max(.05,e[1]);let r=Math.random()*s;for(const e of l)if((r-=e[1])<=0)return e[0];return l[0][0];}
  around(u,r=1){return this.us().filter(q=>Math.max(Math.abs(q.cx-u.cx),Math.abs(q.cz-u.cz))<=r).length;}
}
