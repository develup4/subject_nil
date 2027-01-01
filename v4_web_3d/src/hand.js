// Auto battle is one invisible player with one hand, played like a professional: a few linked moves on one character, a beat,
// then a decisive change to the next. Only danger breaks that rhythm. It may only do what a person can do: move the cursor, pick a character,
// drag an order, press a button. So it has to choose what to look at, and that choice is what the viewer gets to watch.
import {G,clamp,project} from './engine.js';
import {map,cell} from './world.js';
import {UI,$,el} from './ui.js';
import {sfx} from './audio.js';
// skills that hit whoever stands around: pointless with nobody there
const HIT=new Set(['spin','cross','sweep','cleave','swing']);
const BACK=new Set(['riel','rena','claude','kisisA']),TANK=new Set(['park','roman','shmar','mael']);
export class Hand{
  constructor(B,A){this.B=B;this.A=A;this.x=innerWidth*.6;this.y=innerHeight*.7;this.q=[];this.gap=.4;this.job=null;this.resume=null;this.home=null;this.saver=null;this.ultAt=B.st.t+1;this.log={};this.parries=0;
    const e=this.e=el('div');e.id='hand';e.innerHTML='<svg><line/></svg><i></i><b></b>';$('#fx').before(e);this.i=e.children[1];this.b=e.children[2];this.ln=e.querySelector('line');}
  off(){this.drop();this.e.remove();for(const u of this.B.u)u.oh=0;this.B.hand=null;}
  drop(){const B=this.B;this.q=[];this.job=null;B.aim=null;B.drag=null;B.cur=null;this.from=null;this.e.classList.remove('down');}
  say(u,t){this.log[t]=(this.log[t]||0)+1;this.b.textContent=t;this.b.style.setProperty('--c',({riel:'#ffb0c4',fils:'#ffc890',filsA:'#ffc890',kisisA:'#dcb8ff'})[u.k]||'#bfe4ff');this.e.classList.add('t');this.sayT=1.1;}
  // ---- a small script of cursor moves. at: live screen position, then: what happens on arrival, till: hold until true
  go(job,steps){this.job=job;this.q=steps;this.begin(job.u);}
  onU=u=>()=>{const p=project(u.x,.85*u.a.scale,u.z);return[p.x,p.y];};
  onC=(x,z)=>()=>{const c=cell(x,z),p=project(c[0],0,c[1]);return[p.x,p.y];};
  onE=f=>()=>{const e=f();if(!e||!e.isConnected)return[this.x,this.y];const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];};
  pick(u){return u===this.B.sel?[]:[{at:this.onU(u),then:()=>{this.click();this.A.select(u);}}];}
  click(e){this.i.animate&&this.i.animate([{transform:'scale(.6)'},{transform:'scale(1)'}],160);const r=el('u');r.style.left=this.x+'px';r.style.top=this.y+'px';this.e.append(r);setTimeout(()=>r.remove(),420);if(e){e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),140);}}
  drag(u,at,cellOf,act,till){return[{at:this.onU(u),then:()=>{this.click();if(this.B.sel!==u)this.A.select(u);this.from=this.onU(u);this.e.classList.add('down');this.B.drag={u,ai:1};}},{at,cur:cellOf,till,then:()=>{this.drop1();this.click();act();}}];}
  drop1(){this.from=null;this.B.drag=null;this.B.cur=null;this.B.aim=null;this.e.classList.remove('down');}
  btn(f,act,till){return{at:this.onE(f),till,then:()=>{this.click(f());act();}};}
  // links inside a combo are quick; between characters there is a breath
  tempo(){this.gap=this.B.sel===this.last?.12+Math.random()*.14:.2+Math.random()*.16;}
  begin(u){if(this.last!==u){this.last=u;this.acts=0;this.held=this.B.st.t;}this.acts++;}
  // restless clicks on the ground the character is already heading for
  fidget(dt){const u=this.B.sel;if(!u||!u.alive||this.q.length||!u.path.length)return;this.fz=(this.fz||0)-dt;if(this.fz>0)return;this.fz=.34+Math.random()*.34;const e=u.path.length?u.path[u.path.length-1]:u.order?[u.order.cx,u.order.cz]:[u.cx,u.cz],[x,y]=this.onC(e[0]+(Math.random()-.5)*.8,e[1]+(Math.random()-.5)*.8)();if(Math.hypot(x-this.x,y-this.y)>260)return;this.x+=(x-this.x)*.7;this.y+=(y-this.y)*.7;this.click();}
  // ---- the hand's own clock
  step(dt){const B=this.B,A=this.A;if(this.sayT>0&&(this.sayT-=dt)<=0)this.e.classList.remove('t');
    if(G.time-(B.userT??-9)<2.5){if(this.q.length)this.drop();this.e.style.opacity=0;return;}this.e.style.opacity=1;
    const j=this.job;if(j&&(!j.u.alive||j.u.stun>0||j.u.rageT>0&&j.k!=='mint'))this.drop();
    {const h=B.u[0];if(B.mint>0&&h.alive&&h.hp<h.max*.26&&!(this.sip>B.st.t)&&(!this.job||this.job.k!=='mint')){this.sip=B.st.t+2;this.drop();this.plan();}}
    // someone is about to be hit: let go of whatever this was, and remember it
    if(!this.job||this.job.k!=='save'){const w=this.worst();if(w&&w.eta<(this.job?.72:1)){if(this.job&&this.job.k==='skill')this.resume={...this.job,t:B.st.t};const from=B.sel;this.drop();this.rescue(w);if(this.job){if(!this.home&&from!==w.u)this.home=from;this.gap=0;}}}
    if(!this.q.length){this.job=null;this.gap-=dt;if(this.gap<=0){this.tempo();const g=this.sure;this.sure=null;if(g&&g.alive&&g.tp>=380&&g.busy<=.05&&g.stun<=0&&!(g.rageT>0)){const s=A.think(g,.4,q=>!A.SK[q].u);if(s){this.skill(g,s);return this.draw();}}this.plan();}else{this.fidget(dt);return this.draw();}}
    const s=this.q[0];if(s){const[X,Y]=s.at();if(s.k===undefined){s.k=0;s.x=this.x;s.y=this.y;s.d=clamp(Math.hypot(X-this.x,Y-this.y)/1750+.09,.13,.4)*(this.job&&this.job.k==='save'?.55:1);}
      s.k=Math.min(1,s.k+dt/s.d);const e=1-(1-s.k)**3,bow=Math.sin(e*Math.PI)*Math.min(26,Math.hypot(X-s.x,Y-s.y)*.09);this.x=s.x+(X-s.x)*e;this.y=s.y+(Y-s.y)*e-bow;if(s.cur)B.cur=s.cur();
      if(s.k>=1&&s.till&&(s.wait=(s.wait||0)+dt)>1.3)this.drop();else if(s.k>=1&&(!s.till||s.till())){this.q.shift();s.then&&s.then();}}
    this.draw();}
  draw(){const e=this.i;e.style.translate=`${this.x}px ${this.y}px`;const up=this.y>innerHeight-70?-52:26;this.b.style.translate=`${clamp(this.x,70,innerWidth-70)}px ${this.y+up}px`;const f=this.from&&this.from();if(f){this.ln.setAttribute('x1',f[0]);this.ln.setAttribute('y1',f[1]);this.ln.setAttribute('x2',this.x);this.ln.setAttribute('y2',this.y);}}
  // ---- reading the field
  crew(){return this.B.u.filter(u=>u.alive&&!u.team);}
  foes(){return this.B.u.filter(u=>u.alive&&u.team);}
  eta(c,u){let m=9,f=null;for(const z of this.B.dz)if(z.src.team&&z.t>0&&z.t<m&&z.cells.some(q=>q[0]===c[0]&&q[1]===c[1])){m=z.t;f=z;}const[x,z]=cell(...c);for(const p of this.B.pj){if(!p.team||p.k!=='fire'||p.hit.has(u))continue;const dx=x-p.x,dz=z-p.z,q=dx*p.vx+dz*p.vz;if(q<-.2||q>6||Math.abs(dx*p.vz-dz*p.vx)>.74)continue;const t=Math.max(0,q-.45)/p.sp;if(t<m){m=t;f=p;}}return[m,f];}
  worst(){let b=null;for(const u of this.crew()){if(u.inv>.35||u.stun>0||u.rageT>0||u.def>.2)continue;const end=u.path.length?u.path[u.path.length-1]:[u.cx,u.cz];const[eta,by]=this.eta(end,u);if(eta<1&&eta>.06&&(!b||eta<b.eta)&&!(u.given>this.B.st.t))b={u,eta,by};}return b;}
  open(u,n,score){let b=null,bs=-1e9;for(const[k,d]of this.A.bfs(u,null,Math.min(n,Math.floor(u.tp/this.A.COST.step)))){if(!d)continue;const c=k.split(',').map(Number);if(this.eta(c,u)[0]<1.3)continue;const v=score(c,d)+Math.random()*.4;if(v>bs){bs=v;b=c;}}return b;}
  near(c,l=this.foes()){return l.reduce((m,q)=>Math.min(m,Math.abs(q.cx-c[0])+Math.abs(q.cz-c[1])),99);}
  can(u,id){const k=this.A.SK[id];return u.d.sk.includes(id)&&u.tp>=k.tp&&u.mp>=k.mp&&u.busy<=0&&u.stun<=0&&!(u.rageT>0);}
  // ---- saving someone: hide everybody, turn the blow, or drag them out of the way at the last moment
  rescue(w){const B=this.B,A=this.A,u=w.u,fire=!!w.by.sp,left=()=>this.eta(u.path.length?u.path[u.path.length-1]:[u.cx,u.cz],u)[0];u.given=B.st.t+w.eta+.1;
    const many=this.crew().filter(q=>q!==u&&this.eta([q.cx,q.cz],q)[0]<.95&&q.inv<=0);if(many.length&&w.eta>.45)for(const[k,id]of[['kisisA','smoke'],['park','wall']]){const s=this.crew().find(q=>q.k===k&&this.can(q,id));if(s){for(const q of many)q.given=u.given;return this.skill(s,[id,s.cx,s.cz],id==='smoke'?'모두 숨기':'모두 막기','save');}}
    const c=this.open(u,2,(c,d)=>-d*3-(BACK.has(u.k)?-Math.min(4,this.near(c)):this.near(c))*.5);
    const parry=u.tp>=A.COST.def&&u.busy<=.1&&w.eta>.3&&(!c||Math.random()<(fire?.42:.24)+(this.parries?0:.2));
    if(parry){this.parries++;this.say(u,'받아치기');return this.go({k:'save',u},[...this.pick(u),this.btn(()=>UI.b&&UI.b.df,()=>{if(left()<.7){A.command(u);A.guard(u);}},()=>left()<.2||left()>5)]);}
    if(c&&u.busy<=w.eta){this.say(u,fire?'파이어볼 피하기':'피하기');return this.go({k:'save',u},this.drag(u,this.onC(...c),()=>c,()=>A.orderCell([u],...c),()=>left()<.5||left()>5));}}
  // ---- everything else, in the order a careful player would think
  plan(){const B=this.B,A=this.A,us=this.crew(),en=this.foes(),hero=B.u[0];if(!us.length)return;const boss=en.find(q=>q.d.boss),t=B.st.t;
    if(this.saver&&(!this.saver.alive||t-this.saveT>7||this.saver.rageT>0))this.saver=null;
    if(B.mint>0&&hero.alive&&(hero.rageT>0?(hero.hp<hero.max*.45||hero.rageT<(B.u.filter(u=>u.alive&&u.team).length>2&&!B.u.some(u=>u.alive&&u.team&&u.d.boss)?4:10.5)):hero.hp<hero.max*.4)){this.say(hero,hero.rageT>0?'폭주 붙잡기':'민트');return this.go({k:'mint',u:hero},[this.btn(()=>UI.b&&UI.b.mt,()=>{A.mint(hero);UI.cmd();})]);}
    const free=us.filter(u=>u.busy<=.05&&u.stun<=0&&!(u.rageT>0)&&!u.resting);
    // back to what was interrupted
    if(this.resume){const r=this.resume;this.resume=null;if(t-r.t<3&&free.includes(r.u)&&this.can(r.u,r.id)){this.home=null;const s=A.think(r.u,1.1);if(s)return this.skill(r.u,s);}}
    const home=this.home;this.home=null;
    // heal whoever needs it most
    for(const u of free)for(const id of['u_rena','pray','aid','ward'])if(this.can(u,id)){const s=A.think(u,.6,q=>q===id);if(s)return this.skill(u,s,{u_rena:'일으켜 세우기',ward:'지켜 주기'}[id]||'회복');}
    // the finishing move: one person saves up while the others buy time
    const worth=boss?boss.hp>boss.max*.12:en.length>2||en.length>1&&us.length===1;
    if(worth&&t-this.ultAt>9){for(const u of free){const id=u.d.sk.find(i=>A.SK[i].u);if(id&&id!=='u_rena'&&(u!==this.lastUlt||us.length<2||t-this.ultAt>20)&&this.can(u,id)){const s=A.think(u,.6,q=>q===id);if(s){const pre=this.setup(u,free,s);if(pre)return pre;this.ultAt=t;this.lastUlt=u;this.saver=null;return this.skill(u,s,'필살기');}}}
      if(!this.saver){const u=us.filter(u=>!(u.rageT>0)&&u.k!=='rena').map(u=>[u,u.d.sk.find(i=>A.SK[i].u)]).filter(([u,id])=>id&&u.mp>=A.SK[id].mp&&u.tp>300).sort((a,b)=>b[0].tp-a[0].tp+(a[0]===this.lastUlt?700:0)-(b[0]===this.lastUlt?700:0)+(Math.random()-.5)*300)[0];if(u){this.saver=u[0];this.saveT=t;u[0].order=null;this.say(u[0],'TP 모으기');}}
      if(this.saver){const s=us.find(q=>q!==this.saver&&this.can(q,'haste'));if(s&&this.saver.tp<620&&A.dist(s,this.saver)<=6)return this.skill(s,['haste',this.saver.cx,this.saver.cz],'TP 넘겨주기');const g=us.find(q=>q!==this.saver&&this.can(q,'taunt'));if(g&&!(B.tauntT>0))return this.skill(g,['taunt',g.cx,g.cz],'시선 끌기');}}
    // wounded or out of MP: fall back, then rest. Never more than half of the party at once
    const down=us.filter(u=>u.resting||u.back>t).length,rest=(u)=>{this.say(u,'휴식');u.back=t+2;return this.go({k:'rest',u},[...this.pick(u),{at:UI.b&&UI.b.rs||u!==B.sel?()=>this.onE(()=>UI.b&&UI.b.rs)():this.onU(u),then:()=>{this.click(UI.b&&UI.b.rs);A.command(u);u.order=null;A.rest(u);}}]);};
    if(us.length<2||down<us.length/2)for(const u of free.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)){const least=Math.min(...u.d.sk.map(i=>A.SK[i].mp)),dry=u.mp<least+2,hurt=u.hp<u.max*.5||u.fell>t&&u.hp<u.max*.8;if(!dry&&!hurt||u===this.saver&&!hurt)continue;const d=this.near([u.cx,u.cz]);
      if(d>=(en.some(q=>q.d.ai!=='melee')?3:4)&&u.tp>=A.COST.rest&&!B.pj.length&&this.eta([u.cx,u.cz],u)[0]>2)return rest(u);
      if(d<3&&u.tp>=320&&!(u.fell>t)&&u.hp<u.max*.34){const g=us.find(q=>q!==u&&this.can(q,'taunt'));if(g&&!(B.tauntT>0))return this.skill(g,['taunt',g.cx,g.cz],'시선 끌기');const c=this.open(u,3,(c,d)=>Math.min(5,this.near(c))*1.2-d*.7);if(c&&this.near(c)>d+1){u.fell=t+7;u.order=null;this.say(u,'후퇴');return this.go({k:'move',u},this.drag(u,this.onC(...c),()=>c,()=>A.orderCell([u],...c)));}}}
    // casters step away from a blade, but only while a spell is left in the gauge afterwards: every tile costs
    for(const u of free)if(BACK.has(u.k)&&us.length>1&&u.tp>=720&&this.near([u.cx,u.cz])<=1&&!(u.kite>t)&&u.hp<u.max*.75){const c=this.open(u,2,(c,d)=>Math.min(3,this.near(c))-d*.6);if(c&&this.near(c)>2){u.kite=t+7;u.order=null;this.say(u,'거리 벌리기');return this.go({k:'move',u},this.drag(u,this.onC(...c),()=>c,()=>A.orderCell([u],...c)));}}
    // the best skill anyone has right now; switching characters keeps the chain alive
    let b=null;for(const u of free){if(u===this.saver||u.tp<380||u.back>t)continue;const s=A.think(u,.62,q=>!A.SK[q].u);if(s){const stay=u.tp-A.SK[s[0]].tp<110&&B.pj.length?.25:0,v=s[3]+this.bond(u,us)+(u===home?.5:0)+(u.tp>850?.4:0)-stay;if(!b||v>b[1])b=[u,v,s];}}
    if(b&&(b[1]>1||b[0].tp>780))return this.skill(b[0],b[2]);
    // a blow somebody can reach right now, walk included. Nobody sets out who would arrive with an empty gauge
    const able=free.filter(u=>!u.order&&!u.path.length&&u!==this.saver&&!(u.fell>t)&&u.tp>=A.COST.atk&&(!BACK.has(u.k)||us.length<2||u.tp>=700));let w=null,wv=1e9;
    for(const u of able)for(const g of en){const n=this.walk(u,g);if(n===null||n*A.COST.step+A.COST.atk>u.tp+n*30)continue;const v=this.want(g,u)+n*.6-(TANK.has(u.k)?.4:0)-u.tp/700-this.bond(u,us);if(v<wv){wv=v;w=[u,g];}}
    if(w){const[u,g]=w;this.say(u,this.focus===g&&us.length>1?'함께 치기':'공격');this.focus=g;return this.go({k:'hit',u},this.drag(u,this.onU(g),()=>[g.cx,g.cz],()=>{if(g.alive){A.orderFoe([u],g);u.oh=u.tp>=this.walk(u,g)*A.COST.step+A.COST.atk*2?2:1;}}));}
    // too far for that: with a full gauge, close in and keep enough for the first move there
    for(const u of able.filter(u=>u.tp>=900).sort((a,b)=>b.tp-a.tp)){const d=this.near([u.cx,u.cz]),keep=BACK.has(u.k)?3:1;if(d<=keep+1||u.near1>t)continue;const c=this.open(u,3,(c,n)=>-Math.abs(this.near(c)-keep)*1.5-n*.4);if(c&&this.near(c)<d){u.near1=t+3;this.say(u,'다가가기');return this.go({k:'move',u},this.drag(u,this.onC(...c),()=>c,()=>A.orderCell([u],...c)));}}
    // nothing worth spending on: walk nobody, waste nothing
    const idle=free.find(u=>u.hp<u.max*.85&&u.tp>700&&this.near([u.cx,u.cz])>4&&!B.pj.length);if(idle&&down<1)return rest(idle);this.gap=.22;}
  // tiles to walk before u stands next to g
  walk(u,g){const p=this.A.dist(u,g)<=1?[]:this.A.bfs(u,(x,z)=>Math.abs(x-g.cx)+Math.abs(z-g.cz)<=1);return p?p.length:null;}
  // the target left: something else from the same character, at once
  again(u){this.gap=0;this.sure=u;}
  bond(u,us){if(us.length<2)return 0;const n=this.acts||0,mine=u===this.last;return mine?(n<2?1.6:n<3?.5:-1.1):(n>=2?.6:0);}
  want(q,w){return this.A.dist(q,w)*.5+q.hp/q.max*2.2-(q===this.focus?1.4:0)-(q.mark?3:0)-(q.d.ai==='caster'||q.d.ai==='bomb'?1:0)-(q.stun>0?.8:0);}
  // stun or gather them just before the big one
  setup(u,free,s){const A=this.A;for(const q of free){if(q===u)continue;for(const id of['ice','quake'])if(this.can(q,id)){const k=A.think(q,.6,i=>i===id);if(k)return this.skill(q,k,'묶어 두기');}}return null;}
  skill(u,s,why,kind='skill'){const A=this.A,B=this.B,[id,x,z]=s,k={...A.SK[id],...(u.d.alt||{})[id]},n=u.d.sk.indexOf(id),f=()=>UI.sb&&UI.sb[n]&&UI.sb[n][0];this.say(u,why&&why!==k.n?`${why}: ${k.n}`:k.n);const job={k:kind,u,id};u.last=id;const w=u.worn||(u.worn={});for(const i in w)w[i]*=.75;w[id]=(w[id]||0)+1;
    // the field moves while the hand does: look once more before letting go, and keep the TP if nobody is left there
    const heal=k.t==='ally'||!!k.u,still=()=>heal?[id,x,z]:A.think(u,.01,q=>q===id);
    if(k.t==='self'){return this.go(job,[...this.pick(u),this.btn(f,()=>{if(HIT.has(id)&&!still())return this.again(u);A.cast(u,id,u.cx,u.cz);})]);}
    const foe=this.foes().find(q=>q.cx===x&&q.cz===z);let last=[x,z],look=0;const aim=()=>{if(heal){if(foe&&foe.alive&&k.t==='area')return[foe.cx,foe.cz];return last;}if(G.time-look<.08)return last;look=G.time;if(k.t==='area'&&foe&&foe.alive&&A.dist(foe,u)<=k.r)return last=[foe.cx,foe.cz];const n=still();if(n)last=[n[1],n[2]];return last;};
    this.go(job,[...this.pick(u),this.btn(f,()=>{B.aim=id;this.from=this.onE(f);this.e.classList.add('down');}),{at:()=>this.onC(...aim())(),cur:aim,then:()=>{look=0;const c=aim(),ok=heal||!!still();this.drop1();this.click();if(ok)A.cast(u,id,...c);else this.again(u);}}]);}
}
