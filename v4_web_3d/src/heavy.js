// Heavier sounds, with a body to them: metal whose overtones do not quite agree, air, and a low blow with enough dirt in it
// for a phone's small speaker. The finishing moves use all of them; the rest of the game only the ones named in ALL.
let ac,out,rev,nb;
const f=m=>440*Math.pow(2,(m-69)/12);
function nz(t,d,g,fr,ty='highpass',q=.7,f2,at=0){const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const l=ac.createBiquadFilter();l.type=ty;l.frequency.setValueAtTime(fr,t);if(f2)l.frequency.exponentialRampToValueAtTime(f2,t+d);l.Q.value=q;const a=ac.createGain();if(at){a.gain.setValueAtTime(.0008,t);a.gain.exponentialRampToValueAtTime(g,t+at);}else a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(l);l.connect(a);a.connect(out);s.start(t,Math.random()*.5);s.stop(t+d+.02);return a;}
function sw(t,a,b,d,g,w='sine',at=0){const s=ac.createOscillator(),v=ac.createGain();s.type=w;s.frequency.setValueAtTime(a,t);s.frequency.exponentialRampToValueAtTime(b,t+d);if(at){v.gain.setValueAtTime(.0008,t);v.gain.exponentialRampToValueAtTime(g,t+at);}else v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(v);v.connect(out);s.start(t);s.stop(t+d+.02);return v;}
const R=(g,a=.4)=>{const r=ac.createGain();r.gain.value=a;g.connect(r);r.connect(rev);};
// 쇠: 배음이 어긋난 여러 음이 높은 것부터 빨리 사라진다
const metal=(t,base,d,g,rv=.5)=>[[1,1,1],[1.506,.7,.8],[2.76,.55,.6],[4.07,.4,.42],[5.4,.3,.3],[8.93,.18,.16]].forEach(([r,a,l])=>{if(base*r<14000)R(sw(t,base*r*(1+Math.random()*.004),base*r,d*l,g*a),rv);});
// 몸통: 낮고 짧은 울림
// 폰 스피커는 아주 낮은 소리를 못 내서, 살짝 찌그러뜨려 윗소리를 섞는다
let curve;const body=(t,a,b,d,g)=>{if(!curve){curve=new Float32Array(257);for(let i=0;i<257;i++)curve[i]=Math.tanh((i/128-1)*4);}const s=ac.createOscillator(),h=ac.createWaveShaper(),v=ac.createGain();s.frequency.setValueAtTime(a,t);s.frequency.exponentialRampToValueAtTime(b,t+d);h.curve=curve;v.gain.setValueAtTime(g*.62,t);v.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(h);h.connect(v);v.connect(out);s.start(t);s.stop(t+d+.02);return v;};
// 줄이나 종을 튕긴 듯한 부드러운 음
const pluck=(t,m,d,g,rv=.5)=>{R(sw(t,f(m),f(m),d,g),rv);R(sw(t,f(m)*2.01,f(m)*2.01,d*.5,g*.3),rv);nz(t,.02,g*.5,2400,'bandpass',1);};
// how loud each of them is, so that none jumps out of the rest
const K={"charge": 0.37, "magic": 0.46, "zap": 0.6, "boom": 0.84, "cutin": 0.32, "tele": 0.24, "quake": 0.45, "hit": 0.96, "crit": 0.83, "swing": 1.14, "guard": 0.98, "get": 0.81, "heal": 1.0, "ready": 0.86, "flash": 0.5, "clink": 0.5, "ok": 0.55, "page": 0.8, "step": 1.3};
let foot=0;
// what is underfoot: wood answers, stone is dry, snow gives way, grass brushes past
const STEP={wood(t,a){body(t,128*a,70,.09,.42);nz(t,.03,.20,900*a,'bandpass',1.4);if(foot%3===0)sw(t+.03,190*a,172*a,.09,.018,'sawtooth');nz(t+.07,.05,.07,620,'bandpass',1);},
 stone(t,a){nz(t,.022,.42,1900*a,'bandpass',1.1);body(t,150*a,90,.045,.20);nz(t+.055,.04,.12,2600*a,'bandpass',.9);},
 snow(t,a){for(let i=0;i<5;i++)nz(t+i*.022,.035,.16+.05*(i%2),(1500+i*260)*a,'bandpass',1.3);nz(t,.14,.16,520,'lowpass');},
 grass(t,a){nz(t,.10,.16,2700*a,'bandpass',.8,1500,.03);nz(t,.07,.30,360*a,'lowpass');nz(t+.07,.07,.07,3600,'bandpass',1);}};
const SND={charge(t){body(t,46,92,.9,.5);sw(t,55,110,.9,.10,'sawtooth',.6);nz(t,.9,.34,220,'bandpass',1.1,1500,.75);},
 magic(t){nz(t,1,.16,900,'bandpass',1.4,3600,.45);[45,52,59].forEach(k=>R(sw(t,f(k),f(k)*1.005,1.1,.13,'sine',.3),.9));metal(t+.42,1560,.8,.022,1);},
 zap(t){for(const[k,g]of[[0,.9],[.045,.35],[.07,.6],[.13,.3],[.19,.45],[.3,.18]])nz(t+k,.035,g,2600+k*3000);nz(t,.9,.7,1400,'lowpass',.7,70);body(t+.02,120,30,.7,.8);},
 boom(t){nz(t,.05,.9,3800,'lowpass');R(nz(t,1.3,.9,720,'lowpass',.7,55),.6);body(t,105,25,1.1,1);body(t+.06,62,28,.9,.5);for(let i=0;i<6;i++)nz(t+.3+i*.11,.06,.12/(1+i*.4),700+i*110,'bandpass',1.4);},
 cutin(t){nz(t,.34,.5,260,'bandpass',.8,3200,.28);body(t+.32,110,30,.9,.95);nz(t+.32,.4,.5,900,'lowpass',.7,100);metal(t+.32,740,1.5,.07,1);},
 tele(t){nz(t,.42,.44,300,'bandpass',1.2,4200,.38);body(t+.4,95,36,.35,.6);R(nz(t+.4,.25,.25,1800,'bandpass',.8,300),.9);},
 quake(t){R(nz(t,1.5,.9,150,'lowpass',1.2,48,.18),.3);body(t,44,27,1.4,.8);body(t+.28,52,30,.7,.5);for(let i=0;i<8;i++)nz(t+.15+i*.13,.07,.20,420+(i*271%7)*80,'bandpass',1.6);},
 hit(t){nz(t,.035,.7,2600,'lowpass');nz(t,.16,.5,520,'lowpass',.7,160);body(t,150,46,.2,.9);metal(t,1450,.16,.035,.3);},
 crit(t){nz(t,.04,.8,4200,'lowpass');nz(t+.01,.42,.7,900,'lowpass',.7,120);body(t,170,34,.5,1);body(t+.09,92,38,.4,.5);metal(t,980,.9,.07,.8);R(nz(t,.12,.2,3400,'bandpass',.8),.8);},
 swing(t){nz(t,.2,.5,420,'bandpass',.9,2100,.07);nz(t+.03,.14,.14,3800,'bandpass',1.2,6500,.05);},
 guard(t){nz(t,.03,.5,3000,'bandpass',.8);metal(t,620,.38,.10,.5);body(t,160,70,.14,.55);},
 get(t){[0,7,12].forEach((k,i)=>pluck(t+i*.1,67+k,.8,.15,.7));},
 heal(t){[0,7,14].forEach((k,i)=>R(sw(t+i*.1,f(64+k),f(64+k),1,.11,'sine',.12),.9));nz(t,.9,.05,2400,'bandpass',.8,5200,.3);},
 ready(t){pluck(t,69,.8,.12,.7);},
 flash(t){R(nz(t,1,.5,3800,'bandpass',.6,420),.8);metal(t,1320,1.5,.07,1);body(t,120,38,.5,.6);},
 clink(t){nz(t,.015,.3,4200,'bandpass',1);metal(t,2050,.5,.07,.8);},
 // a sword going home
 ok(t){nz(t,.16,.22,2600,'bandpass',2.2,5200,.12);nz(t+.16,.02,.5,1900,'bandpass',1.2);body(t+.16,190,90,.06,.3);metal(t+.16,1480,.55,.05,.9);},
 tap(t){nz(t,.03,.10,2100,'bandpass',2);R(sw(t,f(81+[0,3,7,10][foot++%4]),f(81),.5,.05),.9);},
 page(t){nz(t,.13,.20,2100,'bandpass',.7,4600,.08);nz(t+.11,.09,.14,3400,'bandpass',.9,1700);},
 step(t,p,g){foot++;(STEP[g]||STEP.stone)(t,(foot%2?1:.9)*(1+(Math.random()-.5)*.1));}};
SND.text=SND.tap;
export const ALL=['charge','cutin','zap','boom','magic','tele','quake','flash','page','step'];
// everything inside is scheduled before this returns, so the bus can be swapped for the length of one call
export function heavy(n,c,p,g){if(!SND[n])return false;({ac,rev,nb}=c);const b=ac.createGain();b.gain.value=K[n]??.8;b.connect(c.out);out=b;SND[n](ac.currentTime,p,g);setTimeout(()=>b.disconnect(),4000);return true;}
