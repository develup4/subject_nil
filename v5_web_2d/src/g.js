// 2D engine: baked plates with per-pixel depth rows, indexed sprites, additive effects.
export const G={time:0,speed:1,actors:new Set(),tasks:[],updaters:new Set(),shake:0,hitstop:0,skip:false};
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
export const post={fade:0,flash:0,fc:'#fff',red:0,dim:0,memory:0};
export const cam={x:0,z:0};
export const view={W:640,H:360,k:2,s:1,portrait:false,pad:0,padT:0};
export let cv,c;
export function initEngine(el){cv=el;c=cv.getContext('2d');resize();addEventListener('resize',resize);if(window.visualViewport)visualViewport.addEventListener('resize',resize);}
export function resize(){const w=innerWidth,h=innerHeight,m=Math.min(w,h),base=m<620?360:m<800?420:480;const s=m/base;view.s=s;view.W=Math.round(w/s);view.H=Math.round(h/s);view.k=clamp(Math.ceil(s*Math.min(3,devicePixelRatio||1)-.15),1,view.cap||3);view.portrait=h>w;cv.width=view.W*view.k;cv.height=view.H*view.k;cv.style.width=w+'px';cv.style.height=h+'px';c.imageSmoothingEnabled=false;}
// ---- time
export function wait(s){return new Promise(r=>G.tasks.push({t:s,r}));}
export function tween(d,f,e=smooth){return new Promise(r=>{if(d<=0){f(1);r();return;}G.tasks.push({t:d,d,f,e,r});});}
export function to(o,p,d,e){const s={},id=(o._tw=o._tw||{}),me={};for(const k in p){s[k]=o[k];id[k]=me;}return tween(d,t=>{for(const k in p)if(id[k]===me)o[k]=lerp(s[k],p[k],t);},e);}
export const hold=(o,...k)=>{if(o._tw)for(const q of k)o._tw[q]=0;};
export function update(dt){dt*=G.speed;if(G.hitstop>0){G.hitstop-=dt;dt*=.08;}G.time+=dt;
  for(const t of[...G.tasks]){t.t-=G.skip?99:dt;if(t.f)t.f(t.e(clamp(1-t.t/t.d,0,1)));if(t.t<=0){G.tasks.splice(G.tasks.indexOf(t),1);t.r();}}
  for(const u of[...G.updaters])u(dt);for(const a of[...G.actors])a.update(dt);
  G.shake=Math.max(0,G.shake-dt*2.4);if(post.red>0&&!post.redHold)post.red=Math.max(0,post.red-dt*1.6);
  for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.t+=dt;if(p.t>=p.l){PT.splice(i,1);continue;}const d=Math.exp(-(p.dr||0)*dt);p.vx*=d;p.vy=p.vy*d-(p.g||0)*dt;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<0&&(p.g||0)>0){p.y=0;p.vy*=-.35;p.vx*=.6;p.vz*=.6;}}
  for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t>=f.d)FX.splice(i,1);}}
// ---- assets
const IM={},JS={};export const ASSET=n=>(window.EMB&&window.EMB[n])||'a/'+n+(window.AV?'?v='+window.AV:'');
// what does not arrive is asked for again a few times. When it still does not come, a scene that needs it waits for net.ask (the player is told and
// can try again) instead of stopping; with opt the caller goes on without it
export const net={ask:null};
const again=async f=>{for(let t=0;;t++)try{return await f();}catch(e){if(t>=3)throw e;await new Promise(r=>setTimeout(r,500*(t+1)));}};
const kept=(M,n,f)=>M[n]||(M[n]=again(f).catch(e=>{delete M[n];throw e;}));
const must=async f=>{for(;;)try{return await f();}catch(e){if(!net.ask)throw e;await net.ask();}};
const img1=n=>kept(IM,n,()=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('img '+n));i.src=ASSET(n);}));
const json1=n=>window.EMJ&&window.EMJ[n]?Promise.resolve(window.EMJ[n]):kept(JS,n,()=>fetch('a/'+n+(window.AV?'?v='+window.AV:'')).then(r=>{if(!r.ok)throw new Error('json '+n);return r.json();}));
export const img=(n,opt)=>opt?img1(n):must(()=>img1(n));
export const json=(n,opt)=>opt?json1(n):must(()=>json1(n));
const S={};// sprite sheets by key
export async function loadS(k){if(S[k])return S[k];const[i,j]=await Promise.all([img(`s_${k}.png`),json(`s_${k}.json`)]);const cc=mk(i.width,i.height);cc.x.drawImage(i,0,0);return S[k]={k,i:cc.c,j,t:{}};}
export const mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;const x=e.getContext('2d',{willReadFrequently:false});x.imageSmoothingEnabled=false;return{c:e,x};};
const tinted=(s,t)=>{if(!t)return s.i;if(s.t[t])return s.t[t];const o=mk(s.i.width,s.i.height);o.x.drawImage(s.i,0,0);o.x.globalCompositeOperation='multiply';o.x.fillStyle=t;o.x.fillRect(0,0,o.c.width,o.c.height);o.x.globalCompositeOperation='destination-in';o.x.drawImage(s.i,0,0);return s.t[t]=o.c;};
const B={};export const busts=B;export async function loadB(k){if(B[k])return B[k];const j=await json(`b_${k}.json`,1);const[i,f]=await Promise.all([img(`b_${k}.webp`,1),j.fw?img(`f_${k}.webp`,1):null]);return B[k]={i,f,j};}
// ---- plate
export let map=null;const TINT={night:'#7f8cc8',indoorNight:'#a4a0c0',dusk:'#ffd9b4',memory:'#f2dcc0',gray:'#c4cad8',forest:'#d4e4d0',day:'',indoor:'#f4e6d4'};
const ID={house:{indoor:'house',indoorNight:'housen'},cabin:{indoorNight:'cabin'},cemetery:{gray:'cemetery'},hill:{day:'hill',dusk:'hilld',night:'hilln'},market:{day:'market'},street:{dusk:'street'},harbor:{day:'harbor',dusk:'harbord'},plaza:{day:'plaza',dusk:'plazad'},forest:{forest:'forest',night:'forestn'},mountain:{memory:'mountain'}};
export async function loadMap(n,o={}){let id=ID[n][o.mood]||Object.values(ID[n])[0];const j=await json(`m_${id}.json`);const pl=await img(`m_${id}.webp`),z=await img(`z_${id}.png`);const a=mk(j.W,j.H);a.x.drawImage(pl,0,0);const px=a.x.getImageData(0,0,j.W,j.H).data;const b=mk(j.W,j.H);b.x.drawImage(z,0,0);const zd=b.x.getImageData(0,0,j.W,j.H).data,zz=new Uint8Array(j.W*j.H);for(let i=0;i<zz.length;i++)zz[i]=zd[i*4];
  map={...j,name:n,mood:o.mood,pl:a.c,px,zz,tint:TINT[o.mood]||'',pend:n==='house'&&o.pendant};PT.length=0;FX.length=0;if(n==='house'&&!o.pendant&&id==='house'){try{const p0=await img('m_house0.webp',1);a.x.drawImage(p0,0,0);map.px=a.x.getImageData(0,0,j.W,j.H).data;}catch(e){}}bakeLight(map);return map;}
export const cell=(cx,cz)=>[cx-map.w/2+.5,cz-map.h/2+.5+map.oz],toCell=(x,z)=>[Math.floor(x+map.w/2),Math.floor(z-map.oz+map.h/2)];
// ---- scene light: bloom taken from the plate itself, moving shafts, cloud shade, haze and motes
const AMB={day:{ray:[255,244,206,.17],cloud:.20,mote:['#fff6d8',14,0],bl:.34},dusk:{ray:[255,176,96,.24],cloud:.16,mote:['#ffd08a',18,0],bl:.42,grade:'rgba(255,120,60,.13)'},night:{ray:[130,170,255,.13],cloud:.22,mote:['#c8ff9a',16,1],bl:.75,fog:.15,vig:.55},gray:{ray:[206,222,240,.12],cloud:.24,mote:['#dfe9f4',10,0],bl:.36,fog:.2,vig:.42},forest:{ray:[236,255,190,.24],cloud:.24,mote:['#f4ffc0',20,0],bl:.36,vig:.34},memory:{ray:[255,240,200,.16],cloud:0,mote:['#fff',22,0],bl:.14},indoor:{ray:[255,222,160,.22],cloud:0,mote:['#ffe8b8',14,0],bl:.55,vig:.45},indoorNight:{ray:[130,160,255,.14],cloud:0,mote:['#ffd8a0',8,0],bl:.5,vig:.6}};
function bakeLight(m){const w=m.W>>3,h=m.H>>3,a=mk(w,h);a.x.imageSmoothingEnabled=true;a.x.drawImage(m.pl,0,0,w,h);const id=a.x.getImageData(0,0,w,h),d=id.data,nt=/ight/.test(m.mood),lo=nt?118:m.mood==='dusk'?168:196;for(let i=0;i<d.length;i+=4){const l=Math.max(d[i],d[i+1],d[i+2]),warm=d[i]-d[i+2];let k=clamp((l-lo)/(255-lo),0,1);k=k*k*(warm>30?1.5:.6);d[i]=clamp(d[i]*k,0,255);d[i+1]=clamp(d[i+1]*k,0,255);d[i+2]=clamp(d[i+2]*k,0,255);}a.x.putImageData(id,0,0);let o=a.c;const out=mk(w,h);out.x.imageSmoothingEnabled=true;out.x.globalCompositeOperation='lighter';for(const[r,al]of[[2,.8],[4,.7],[9,.65]]){const t=mk(Math.max(2,Math.round(w/r)),Math.max(2,Math.round(h/r)));t.x.imageSmoothingEnabled=true;t.x.drawImage(o,0,0,t.c.width,t.c.height);out.x.globalAlpha=al;out.x.drawImage(t.c,0,0,w,h);}m.bloom=out.c;m.amb=AMB[m.mood]||AMB.day;
  const s=mk(256,256),x=s.x;for(let i=0;i<9;i++){const X=Math.random()*256,Y=Math.random()*256,R=46+Math.random()*50;for(const a of[-256,0,256])for(const b of[-256,0,256]){const v=x.createRadialGradient(X+a,Y+b,0,X+a,Y+b,R);v.addColorStop(0,'rgba(255,255,255,.55)');v.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=v;x.fillRect(X+a-R,Y+b-R,R*2,R*2);}}m.cl=s.c;const sh=mk(256,256);sh.x.drawImage(s.c,0,0);sh.x.globalCompositeOperation='source-in';sh.x.fillStyle=nt?'#02061c':'#0c1838';sh.x.fillRect(0,0,256,256);m.sh=sh.c;m.motes=[...Array(m.amb.mote[1])].map(()=>[rnd(),rnd(),rnd(.5,1.5),rnd(7)]);}
function cloudShade(g){const m=map,a=m.amb;if(!a||!a.cloud)return;g.save();g.imageSmoothingEnabled=true;g.globalAlpha=a.cloud*1.9;const S=620,X=(G.time*9)%S,Y=(G.time*4)%S;for(let i=-1;i<=Math.ceil(m.W/S);i++)for(let j=-1;j<=Math.ceil(m.H/S);j++){const x=i*S+X-ox,y=j*S+Y-oy;if(x<view.W&&y<view.H&&x+S>0&&y+S>0)g.drawImage(m.sh,x,y,S,S);}g.restore();}
function sceneLight(g){const m=map,a=m.amb;if(!a)return;const T=G.time,W=view.W,H=view.H;g.save();g.imageSmoothingEnabled=true;g.beginPath();g.rect(-ox,-oy,m.W,m.H);g.clip();
  if(a.fog){g.globalAlpha=a.fog;const S=780;for(const[v,o]of[[11,0],[-7,300]]){const X=(((T*v+o)%S)+S)%S;for(let i=-1;i<=Math.ceil(m.W/S);i++)for(let j=0;j<=Math.ceil(m.H/S*2);j++){const x=i*S+X-ox,y=j*S*.5-oy+(o?60:0);if(x<W&&y<H&&x+S>0&&y+S*.5>0)g.drawImage(m.cl,x,y,S,S*.5);}}}
  g.globalCompositeOperation='lighter';g.globalAlpha=a.bl*(1+.08*Math.sin(T*7.3)*Math.sin(T*3.1)+.10*Math.sin(T*1.3));g.drawImage(m.bloom,-ox,-oy,m.W,m.H);
  const[r,q,b,al]=a.ray;for(let i=0;i<6;i++){const w=46+(i*37%60),x=(i*m.W/5.2)-140+Math.sin(T*.11+i*1.7)*34-ox,k=al*(.55+.45*Math.sin(T*.42+i*2.1)),y0=-oy,L=Math.min(m.H,620);if(x>W+260||x+w+L*.55<-60)continue;const d=g.createLinearGradient(x,0,x+w,0);d.addColorStop(0,`rgba(${r},${q},${b},0)`);d.addColorStop(.35,`rgba(${r},${q},${b},1)`);d.addColorStop(.6,`rgba(${r},${q},${b},.55)`);d.addColorStop(1,`rgba(${r},${q},${b},0)`);g.save();g.transform(1,0,.48,1,-.48*y0,0);g.fillStyle=d;const n=8;for(let j=0;j<n;j++){g.globalAlpha=k*(1-j/n);g.fillRect(x,y0+j*L/n,w,L/n+.5);}g.restore();}
  for(const[x,y,v,p]of m.motes){const fl=a.mote[2],X=((x*m.W+(fl?Math.sin(T*.5*v+p)*46:T*9*v))%m.W)-ox,Y=((y*m.H+(fl?Math.cos(T*.4*v+p)*30:-T*5*v))%m.H+m.H)%m.H-oy;if(X<-10||Y<-10||X>W+10||Y>H+10)continue;const k=fl?Math.max(0,Math.sin(T*1.7*v+p)):.35+.65*Math.abs(Math.sin(T*.8*v+p));g.globalAlpha=k*(fl?.95:.6);const c1=parseInt(a.mote[0].length<5?'ffffff':a.mote[0].slice(1),16),s=glowS(c1>>16&255,c1>>8&255,c1&255),R=(fl?9:5)*v;g.drawImage(s,X-R,Y-R,R*2,R*2);}
  g.restore();if(a.grade){g.fillStyle=a.grade;g.fillRect(0,0,W,H);}
  if(a.vig){const v=g.createRadialGradient(W/2,H*.48,Math.min(W,H)*.34,W/2,H*.5,Math.max(W,H)*.66);v.addColorStop(0,'rgba(2,5,22,0)');v.addColorStop(1,`rgba(2,5,22,${a.vig})`);g.fillStyle=v;g.fillRect(0,0,W,H);}}
export const YK=36;
export const wx=x=>(x-map.r[0])*40,wy=(z,y=0)=>map.H-(map.r[3]-z)*32-y*YK;
let ox=0,oy=0;export const off=()=>[ox,oy];
export const project=(x,y,z)=>({x:wx(x)-ox,y:wy(z,y)-oy});
export const pick=(sx,sy)=>[(sx+ox)/40+map.r[0],map.r[3]-(map.H-(sy+oy))/32];
function place(){const W=view.W,H=view.H,top=view.padT,bot=view.pad;let x=wx(cam.x)-W/2,y=wy(cam.z,.7)-(top+(H-top-bot)/2);x=map.W<=W?(map.W-W)/2:clamp(x,0,map.W-W);const mh=map.H;y=mh+bot+top<=H?(mh-H+bot-top)/2:clamp(y,-top,mh-H+bot);const s=G.shake;ox=Math.round(x+(s?(Math.random()-.5)*s*14:0));oy=Math.round(y+(s?(Math.random()-.5)*s*14:0));}
// ---- actors
const ACT={smash:'atk2',strike:'atk0',strikeH:'atk1'};
export class Actor{
  constructor(k,x,z,o={}){this.k=k;this.x=x;this.z=z;this.y=0;this.dir=o.dir??0;this.speed=o.speed??2.4;this.sc=k==='kid'?(o.scale&&o.scale<.7?.86:1):1;this.pose=o.pose||'stand';this.act=null;this.path=null;this.walking=false;this.lx=this.lz=0;this.hop=0;this.lean=0;this.eyes=1;this.emo='';this.talk=0;this.al=1;this.fl=null;this.t=rnd(9);this.armed=!!o.armed;this.visible=true;this.s=S[k];if(!this.s)loadS(k).then(s=>this.s=s);G.actors.add(this);}
  get mon(){return !!(this.s&&this.s.j.atk);}
  get h(){const f=this.s&&this.s.j.idle[0][0];return f?-f[5]/YK*this.sc:1.9;}
  arm(v){this.armed=v;}play(n,d=.5){this.act={n:ACT[n]||n,d,t:0};}stop(){this.act=null;}
  go(p,v){if(v)this.speed=v;if(this.pr){const r=this.pr;this.pr=null;r();}this.path=p.map(q=>[...q]);this.walking=true;return new Promise(r=>this.pr=r);}
  face(t){const dx=t.x-this.x,dz=t.z-this.z;if(Math.abs(dx)+Math.abs(dz)>.05)this.dir=Math.abs(dx)>Math.abs(dz)?(dx<0?2:3):(dz<0?1:0);}
  jump(h=.4,d=.35){return tween(d,k=>this.hop=k>=1?0:Math.sin(k*Math.PI)*h,k=>k);}
  flash(col='#fff',d=.16){this.fl={c:col,t:d,d};}
  glow(r,g,b){this.gl=r+g+b>0?[r,g,b]:null;}
  appear(d=.6){this.al=0;this.fl={c:'#c8b0ff',t:d*1.2,d:d*1.2};return tween(d,k=>this.al=k);}
  dissolve(d=.7){for(let i=0;i<34;i++)part({x:this.x+rnd(-.4,.4),y:rnd(0,this.h),z:this.z,vy:rnd(.4,1.8),vx:rnd(-.5,.5),l:rnd(.4,1.1),s:.16,r:1.2,gg:.7,b:2.4,k:3});return tween(d,k=>this.al=1-k);}
  remove(){G.actors.delete(this);if(this.pr){const r=this.pr;this.pr=null;r();}}
  update(dt){this.t+=dt;if(this.path){let st=this.speed*dt*(G.skip?400:1),g=0;while(this.path&&st>0&&g++<60){const p=this.path[0],dx=p[0]-this.x,dz=p[1]-this.z,d=Math.hypot(dx,dz);if(d>.01)this.dir=Math.abs(dx)>=Math.abs(dz)*.9?(dx<0?2:3):(dz<0?1:0);if(d<=st){this.x=p[0];this.z=p[1];st-=d;this.path.shift();if(this.onStep)this.onStep();if(!this.path.length){this.path=null;this.walking=false;const r=this.pr;this.pr=null;r&&r();}}else{this.x+=dx/d*st;this.z+=dz/d*st;st=0;}}}
    if(this.act){this.act.t+=dt;if(this.act.t>=this.act.d)this.act=null;}if(this.fl){this.fl.t-=dt;if(this.fl.t<=0)this.fl=null;}
    if(this.gl&&Math.random()<dt*26)part({x:this.x+rnd(-.35,.35),y:rnd(.1,1.7),z:this.z+.02,vy:rnd(.5,1.4),l:.6,s:.2,r:this.gl[0],gg:this.gl[1],b:this.gl[2]});}
  frame(){const j=this.s.j,mv=this.walking||this.path;let n='idle',f=0;const has=q=>j[q];
    if(this.act&&has(this.act.n)){n=this.act.n;f=Math.min(j[n][0].length-1,Math.floor(this.act.t/this.act.d*j[n][0].length));}
    else if(this.act&&this.mon&&/atk|windup|cast/.test(this.act.n)){n='atk';f=Math.min(3,Math.floor(this.act.t/this.act.d*4));}
    else if(this.dead||Math.abs(this.lean)>.7){n=has('dead')?'dead':has('hurt')?'hurt':'idle';}
    else if(mv){n=this.speed>3.1&&has('run')?'run':this.armed&&has('rwalk')?'rwalk':'walk';f=Math.floor(this.t*(this.speed*3.0+1))%j[n][0].length;}
    else{const p=this.pose;n=p!=='stand'&&p!=='ready'&&has(p)?p:(this.armed||p==='ready')&&has('ready')?'ready':'idle';if(this.frozen)f=0;else f=Math.floor(this.t*(this.mon?5:3.2))%j[n][0].length;}
    const d=[0,4,2,2][this.dir],fl=this.dir===2;return[j[n][d][f%j[n][d].length],fl];}
}
const tmp=mk(260,260);
function drawA(g,a){if(!a.s||!a.visible||a.al<=0)return;const X=wx(a.x+a.lx)-ox,Y=wy(a.z+a.lz)-oy;if(X<-150||X>view.W+150||Y<-60||Y>view.H+200)return;const[fr,fl]=a.frame();const[fx,fy,fw,fh,dx,dy]=fr;const s=a.sc;
  if(!a.noSh){g.globalAlpha=.34*a.al*clamp(1-a.hop*.35,.3,1);g.fillStyle='#04060c';g.beginPath();const sw=a.mon?a.k==='boss'?44:17:15;g.ellipse(Math.round(X),Math.round(Y),sw*s,sw*.38*s,0,0,7);g.fill();}
  const lift=(a.y+a.hop)*YK;const bx=Math.round(X+(fl?-(dx+fw):dx)*s),by=Math.round(Y+dy*s-lift);const sh=tinted(a.s,map.tint);
  const put=(src,q)=>{g.save();if(fl){g.translate(bx+fw*s,by);g.scale(-1,1);}else g.translate(bx,by);g.drawImage(src,...q,0,0,fw*s,fh*s);g.restore();};
  g.globalAlpha=a.al;put(sh,[fx,fy,fw,fh]);
  const W=a.fl||a.pulse;if(W&&fw<=260&&fh<=260){const x=tmp.x;x.globalCompositeOperation='source-over';x.clearRect(0,0,fw,fh);x.drawImage(a.s.i,fx,fy,fw,fh,0,0,fw,fh);x.globalCompositeOperation='source-in';x.fillStyle=W.c;x.fillRect(0,0,fw,fh);g.globalAlpha=a.fl?clamp(a.fl.t/a.fl.d*1.3,0,1)*.85*Math.max(a.al,.6):(.22+.2*Math.sin(G.time*7))*a.al;put(tmp.c,[0,0,fw,fh]);}
  g.globalAlpha=1;if(!a.over)occl(g,a.z+a.lz,bx,by,Math.ceil(fw*s),Math.ceil(fh*s));}
// redraw plate pixels that stand in front of the thing just drawn
let pat=null;
function occl(g,z,bx,by,w,h){const m=map,q=Math.floor((z+16)*4)+2;let x0=Math.max(0,bx+ox),y0=Math.max(0,by+oy),x1=Math.min(m.W,bx+ox+w),y1=Math.min(m.H,by+oy+h);const ww=x1-x0,hh=y1-y0;if(ww<=0||hh<=0)return;let any=false;const zz=m.zz;for(let y=y0;y<y1&&!any;y+=2)for(let x=x0;x<x1;x+=2)if(zz[y*m.W+x]>q){any=true;break;}if(!any)return;
  if(!pat)pat=mk(320,320);const id=pat.x.createImageData(ww,hh),d=id.data,p=m.px;for(let y=0;y<hh;y++){let i=(y0+y)*m.W+x0,o=y*ww*4;for(let x=0;x<ww;x++,i++,o+=4)if(zz[i]>q){d[o]=p[i*4];d[o+1]=p[i*4+1];d[o+2]=p[i*4+2];d[o+3]=255;}}if(ww>320||hh>320)return;pat.x.clearRect(0,0,ww,hh);pat.x.putImageData(id,0,0);g.drawImage(pat.c,0,0,ww,hh,x0-ox,y0-oy,ww,hh);}
// ---- effects
export const PT=[],FX=[];export const clearFx=()=>{PT.length=0;FX.length=0;};
export function part(o){if(PT.length>900)PT.shift();PT.push({vx:0,vy:0,vz:0,l:.6,s:.3,r:1,gg:1,b:1,k:0,t:0,rot:rnd(6),...o});}
export function burst(x,y,z,n,o={}){const v=o.v||3;for(let i=0;i<n;i++){const a=rnd(6.283),e=rnd(-.4,1),q=v*rnd(.3,1);part({x,y,z:z+.05,vx:Math.cos(a)*q,vz:Math.sin(a)*q*.5,vy:e*q,g:4,dr:1.5,l:rnd(.3,.75),...o,s:(o.s||.14)*rnd(.7,1.4)});}}
const GL={};const hue=(r,g,b)=>{const m=Math.max(r,g,b,.001),q=v=>Math.round(clamp(v/m,0,1)*6)/6*255|0;return[q(r),q(g),q(b)];};
const glowS=(r,g,b)=>{const[R,GG,BB]=hue(r,g,b),k=R+','+GG+','+BB;if(GL[k])return GL[k];const e=mk(64,64),d=e.x.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.18,`rgba(${(R+255)>>1},${(GG+255)>>1},${(BB+255)>>1},.85)`);d.addColorStop(.45,`rgba(${k},.32)`);d.addColorStop(1,`rgba(${k},0)`);e.x.fillStyle=d;e.x.fillRect(0,0,64,64);return GL[k]=e.c;};
export const css=(c,a=1)=>{const[r,g,b]=hue(...c);return`rgba(${r},${g},${b},${a})`;};
const smoke=(()=>{let s;return()=>{if(s)return s;const e=mk(48,48),d=e.x.createRadialGradient(24,24,2,24,24,24);d.addColorStop(0,'rgba(40,34,44,.6)');d.addColorStop(1,'rgba(40,34,44,0)');e.x.fillStyle=d;e.x.fillRect(0,0,48,48);return s=e.c;};})();
function drawP(g){for(const p of PT){const f=1-p.t/p.l,x=wx(p.x)-ox,y=wy(p.z,p.y)-oy;const s=(p.s1!==undefined?lerp(p.s1,p.s,f):p.s*(.4+.6*f))*40;const I=clamp(Math.max(p.r,p.gg,p.b)/2.2,.3,1.2);
    if(p.k===2){g.globalCompositeOperation='source-over';g.globalAlpha=f*(p.a||.6);g.drawImage(smoke(),x-s/2,y-s/2,s,s);continue;}g.globalCompositeOperation='lighter';g.globalAlpha=clamp(f*1.6,0,1)*Math.min(1,I);const sp=glowS(p.r,p.gg,p.b);
    if(p.k===1){const vx=p.vx*40,vy=-(p.vy*YK)+p.vz*32,L=Math.hypot(vx,vy)||1,q=clamp(L*.05,2,22);g.strokeStyle=css([p.r,p.gg,p.b]);g.lineWidth=Math.max(1,s*.28);g.beginPath();g.moveTo(x,y);g.lineTo(x-vx/L*q,y-vy/L*q);g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x-vx/L*q*.4,y-vy/L*q*.4);g.stroke();}
    else if(p.k===3||p.k===4){const q=Math.max(1.5,s*.5);g.fillStyle=css([p.r,p.gg,p.b]);g.beginPath();g.moveTo(x,y-q*1.6);g.lineTo(x+q*.45,y);g.lineTo(x,y+q*1.6);g.lineTo(x-q*.45,y);g.fill();g.beginPath();g.moveTo(x-q*1.6,y);g.lineTo(x,y+q*.45);g.lineTo(x+q*1.6,y);g.lineTo(x,y-q*.45);g.fill();g.fillStyle='#fff';g.fillRect(x-.8,y-.8,1.6,1.6);}
    else{const z=s*1.5;g.drawImage(sp,x-z/2,y-z/2,z,z);}}g.globalAlpha=1;g.globalCompositeOperation='source-over';}
export function fx(d,draw,o={}){FX.push({t:0,d,draw,...o});}
export function light(x,y,z,col,i,d=.4){const n=typeof col==='number'?[col>>16&255,col>>8&255,col&255]:col;fx(d,(g,k)=>{const p=project(x,y,z),r=(60+i*2.2)*(1-k*.3);g.globalAlpha=clamp(i/50,.15,.75)*(1-k);g.drawImage(glowS(...n),p.x-r,p.y-r*.8,r*2,r*1.6);},{add:1});}
export function slash(x,y,z,o={}){const col=o.c||[.5,1.1,3],s=(o.s||2.4)*17,rot=o.rot??rnd(6.28);fx(o.d||.24,(g,k)=>{const p=project(x,y,z);g.save();g.translate(p.x,p.y);g.rotate(rot);if(o.flip)g.scale(1,-1);g.scale(1,o.tilt?.42:.62);const a0=-2.2+k*2.4,sp=2.2*(1-k*.5);for(const[w,c2,al]of[[1,css(col),.8],[.55,'#fff',1]]){g.globalAlpha=(1-k)*al;g.fillStyle=c2;g.beginPath();for(let i=0;i<=14;i++){const a=a0+sp*i/14;g.lineTo(Math.cos(a)*s,Math.sin(a)*s);}for(let i=14;i>=0;i--){const a=a0+sp*i/14,q=s*(1-Math.sin(i/14*Math.PI)*.34*w);g.lineTo(Math.cos(a)*q,Math.sin(a)*q);}g.fill();}g.restore();},{add:1});}
export function ring(x,z,o={}){const col=o.c||[.6,1,3],s=(o.s||3)*20;fx(o.d||.5,(g,k)=>{const p=project(x,0,z),r=s*(1-(1-k)*(1-k));g.globalAlpha=1-k;g.strokeStyle=css(col);g.lineWidth=5*(1-k)+1;g.beginPath();g.ellipse(p.x,p.y,r,r*.6,0,0,7);g.stroke();g.strokeStyle='#fff';g.lineWidth=1.4;g.beginPath();g.ellipse(p.x,p.y,r*.97,r*.58,0,0,7);g.stroke();},{add:1});}
export function pillar(x,z,o={}){const col=o.c||[.6,1,3],w=(o.s||.8)*34,h=(o.h||4)*40;fx(o.d||.7,(g,k)=>{const p=project(x,0,z),e=Math.sin(Math.min(1,k*4)*1.57)*(1-k*k),W=w*(1-k*.6);const gr=g.createLinearGradient(p.x-W,0,p.x+W,0);gr.addColorStop(0,css(col,0));gr.addColorStop(.3,css(col,.55));gr.addColorStop(.5,'rgba(255,255,255,1)');gr.addColorStop(.7,css(col,.55));gr.addColorStop(1,css(col,0));g.globalAlpha=e;g.fillStyle=gr;for(let i=0;i<8;i++){g.globalAlpha=e*(1-i/8);g.fillRect(p.x-W,p.y-h*(i+1)/8,W*2,h/8);}g.globalAlpha=e*.8;g.drawImage(glowS(...col),p.x-W*1.4,p.y-W*.6,W*2.8,W*1.2);},{add:1});}
export function bolt(x,z,col=[1.6,1.8,5]){const P=[];let px=rnd(-14,14);for(let i=0;i<=12;i++)P.push([i===12?0:px+=rnd(-15,15)*(1-i/14),i/12]);fx(.34,(g,k)=>{const p=project(x,0,z);const top=p.y-300;g.globalAlpha=(1-k)*(Math.random()<.25?.4:1);for(const[w,c2]of[[9,css(col,.35)],[4,css(col,.9)],[1.6,'#fff']]){g.strokeStyle=c2;g.lineWidth=w;g.lineJoin='bevel';g.beginPath();for(const[a,b]of P)g.lineTo(p.x+a*(1-b*.4),lerp(top,p.y,b));g.stroke();}},{add:1});light(x,.6,z,col,40,.3);burst(x,.1,z,12,{r:col[0],gg:col[1],b:col[2],k:1,v:4});}
export function trail(x0,z0,x1,z1,col=[.4,1,3.4]){fx(.36,(g,k)=>{const a=project(x0,.9,z0),b=project(x1,.9,z1),dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;for(const[w,c2]of[[13,css(col,.6)],[5,'#fff']]){const q=w*(1-k);g.globalAlpha=1-k;g.fillStyle=c2;g.beginPath();g.moveTo(a.x+dx*k*.6,a.y+dy*k*.6);g.lineTo(a.x+dx*.6+nx*q,a.y+dy*.6+ny*q);g.lineTo(b.x,b.y);g.lineTo(a.x+dx*.6-nx*q,a.y+dy*.6-ny*q);g.fill();}},{add:1});}
// ---- frame
export const under=[];export const overW=[];
export function renderWorld(){const g=c;g.setTransform(view.k,0,0,view.k,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,view.W,view.H);if(!map)return;place();
  g.drawImage(map.pl,-ox,-oy);cloudShade(g);for(const f of under)f(g);
  if(post.dim>0){g.fillStyle=`rgba(2,4,14,${post.dim})`;g.fillRect(0,0,view.W,view.H);}
  const L=[...G.actors].sort((a,b)=>a.z+a.lz-b.z-b.lz);for(const a of L)drawA(g,a);
  sceneLight(g);
  g.globalCompositeOperation='source-over';for(const f of FX){if(f.add)g.globalCompositeOperation='lighter';g.globalAlpha=1;f.draw(g,f.t/f.d);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
  drawP(g);for(const f of overW)f(g);
  if(map.mood==='memory'){g.save();g.beginPath();g.rect(-ox,-oy,map.W,map.H);g.clip();g.globalCompositeOperation='soft-light';g.fillStyle='rgba(214,170,110,.5)';g.fillRect(0,0,view.W,view.H);g.globalCompositeOperation='source-over';const v=g.createRadialGradient(view.W/2,view.H/2,view.H*.35,view.W/2,view.H/2,Math.max(view.W,view.H)*.62);v.addColorStop(0,'rgba(255,240,210,0)');v.addColorStop(1,'rgba(255,240,214,.8)');g.fillStyle=v;g.fillRect(0,0,view.W,view.H);g.restore();}
  if(post.red>0){const v=g.createRadialGradient(view.W/2,view.H/2,view.H*.3,view.W/2,view.H/2,Math.max(view.W,view.H)*.6);v.addColorStop(0,'rgba(190,0,20,0)');v.addColorStop(1,`rgba(190,0,20,${clamp(post.red,0,.8)})`);g.fillStyle=v;g.fillRect(0,0,view.W,view.H);}}
export function renderPost(){const g=c;if(post.fade>0){g.globalAlpha=clamp(post.fade,0,1);g.fillStyle='#000';g.fillRect(0,0,view.W,view.H);}if(post.flash>0){g.globalAlpha=clamp(post.flash,0,1);g.fillStyle=post.fc;g.fillRect(0,0,view.W,view.H);}g.globalAlpha=1;}
