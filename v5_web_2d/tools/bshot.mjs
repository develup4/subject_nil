import {open,SH} from './h.mjs';
const cfg={map:'forest',mood:'forest',lv:6,title:'숲의 잔존 세력',allies:[['syu',5,5],['claude',4,6],['park',6,3],['mael',5,2]],waves:[[['slimeb',9,3],['ghostred',9,6],['mush',10,5],['thug',8,4]]]};
for(const[n,w,h]of[['l',844,390],['p',390,844]]){const{b,p}=await open(w,h);const s=k=>p.screenshot({path:SH+n+k+'.png'});const W=t=>p.waitForTimeout(t);await W(800);
 await p.evaluate(cfg=>{const{S,BT}=SN;for(const k of['syu','claude','park','mael']){S.join(k,7);for(const a of({syu:['spin','nil'],mael:['abyss'],park:['hammer'],claude:['gale']})[k])S.p[k].ab[a]=1;}SN.layers.length=1;BT.battle(cfg);},cfg);
 const ready=()=>p.waitForFunction('SN.BT.bot.sel&&SN.BT.bot.sel.r',{timeout:60000});await ready();await W(500);await s(0);
 await p.evaluate(()=>{const q=SN.BT.bot.sel;q.ring=true;q.u.soul=130;});await W(500);await s(1);
 await p.evaluate(()=>{const q=SN.BT.bot.sel;q.ring=false;q.list='ab';});await W(300);await s(2);
 await p.evaluate(()=>{const q=SN.BT.bot.sel;q.list=null;const t=[...q.hit.keys()][0];if(t)SN.BT.bot.tapCell(t.cx,t.cz);});await W(300);await s(3);
 const ult=await p.evaluate(()=>{const q=SN.BT.bot.sel,u=q.u;const id=u.ab[u.ab.length-1][0];const f=SN.B.u.filter(t=>t.team)[0];u.tp=230;const X=f.cx,Z=f.cz;SN.BT.bot.cmd({t:'ab',id,x:X,z:Z});return id;});await W(1700);await s(4);await W(600);await s(5);await W(1400);await s(6);await W(800);await s(7);await b.close();}
