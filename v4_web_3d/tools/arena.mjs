// plays single fights over and over with a fixed seed and measures how well the auto hand does:
//   node tools/arena.mjs <runs> [fight,fight] [diff]
// idle: share of time a living companion stands with a full gauge. moved: tiles walked per minute. gap: seconds between changes of character
import {open} from './h.mjs';import {FIGHTS} from './fights.mjs';
const N=+process.argv[2]||4,only=process.argv[3]&&process.argv[3]!=='all'?process.argv[3].split(','):Object.keys(FIGHTS),diff=process.argv[4]||'normal',{b,p}=await open({w:480,h:300}),all={};
for(const f of only){const R=[];for(let s=1;s<=N;s++){const r=await p.evaluate(async([cfg,seed,diff])=>{let q=seed*7919;Math.random=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  Object.assign(SN.opt,{fast:true,diff,auto:true,qs:1,sw:1,crew:1});for(const a of[...SN.G.actors])a.remove();SN.BT.battle(cfg);const m={idle:0,full:0,sec:0,tile:0,sw:0,dealt:0,got:0,die:0,log:{},shape:{}};let B=null,hp=new Map(),pos=new Map(),sel=null,over=0;
  for(let i=0;i<9000;i++){SN.step(1/30);await 0;await 0;await 0;await 0;B=SN.B||B;if(!SN.B||B.busy||B.cine)continue;const us=B.u.filter(u=>!u.team);
    for(const u of B.u){const h=hp.get(u);if(h!==undefined&&u.hp<h)m[u.team?'dealt':'got']+=h-Math.max(0,u.hp);hp.set(u,Math.max(0,u.hp));}
    for(const u of us){if(!u.alive)continue;m.sec+=1/30;if(u.tp>=940&&!u.path.length&&u.busy<=0)m.idle+=1/30;const k=u.cx+','+u.cz;if(pos.has(u)&&pos.get(u)!==k)m.tile++;pos.set(u,k);}
    if(B.sel!==sel){sel=B.sel;m.sw++;}if(B.hand)m.log=B.hand.log;if(B.over){over=1;break;}}
  const us=B.u.filter(u=>!u.team),win=us[0].alive&&B.over&&!us.some(u=>!u.alive&&cfg.guard&&cfg.guard.includes(u.k));Object.assign(m,{win:+win,t:B.st.t,hp:us.reduce((a,u)=>a+Math.max(0,u.hp)/u.max,0)/us.length,die:us.filter(u=>!u.alive).length,dodge:B.st.dodge,parry:B.st.parry,mint:B.mint,use:B.st.use,over});
  B.skip=true;for(let i=0;i<400&&SN.B;i++){SN.step(1/20);await 0;await 0;await 0;const o=document.querySelector('#over');if(o.classList.contains('v')){const x=o.querySelector('.slip')||o.querySelector('.note button');x&&x.click();}}
  return m;},[FIGHTS[f],s,diff]);R.push(r);if(p.errs.length){console.log('ERR',p.errs);process.exit(1);}}
 const av=k=>R.reduce((a,r)=>a+r[k],0)/R.length,log={};for(const r of R)for(const k in r.log)log[k]=(log[k]||0)+r.log[k];const mn=av('t')/60,o=all[f]={win:av('win'),t:av('t'),hp:av('hp'),die:av('die'),mint:av('mint'),got:av('got'),dps:av('dealt')/av('t'),idle:av('idle')/av('sec'),moved:av('tile')/mn,dodge:av('dodge'),parry:av('parry'),gap:av('t')/av('sw')};
 console.log(f.padEnd(8),Object.entries(o).map(([k,v])=>k+' '+v.toFixed(['idle','win','hp','gap'].includes(k)?2:1)).join('  '));if(process.env.V)console.log('   ',Object.entries(log).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,v])=>k+(v/N).toFixed(1)).join(' '));}
console.log('JSON',JSON.stringify(all));await b.close();
