import {open,SH} from './h.mjs';let{b,p,errs}=await open(390,844,{touch:true});const W=t=>p.waitForTimeout(t);await W(1200);
const hitAt=async i=>{const q=await p.evaluate(i=>{const L=SN.layers[SN.layers.length-1],h=L.hits[i];return[(h.x+h.w/2)*SN.view.s,(h.y+h.h/2)*SN.view.s];},i);await p.touchscreen.tap(...q);};
// map, upgrade, buy, train in live mode
await p.evaluate(()=>{SN.layers.length=1;SN.S.p.syu.ep=300;SN.S.gold=900;SN.opt.flow='live';SN.worldmap(5);});await W(1800);
await hitAt(7);await W(400);const n0=await p.evaluate(()=>JSON.stringify(SN.S.p.syu.ab));await hitAt(2);await W(200);console.log('upgrade',n0,'->',await p.evaluate(()=>JSON.stringify(SN.S.p.syu.ab)));await hitAt(1);await W(300);
await hitAt(8);await W(400);await hitAt(1);await W(200);console.log('gold',await p.evaluate(()=>SN.S.gold+' '+JSON.stringify(SN.S.it)));await hitAt(0);await W(300);
await hitAt(10);await W(400);await hitAt(1);await W(6000);console.log('train',await p.evaluate(()=>SN.B&&SN.B.title));
await p.waitForFunction('SN.BT.bot.sel&&SN.BT.bot.sel.r',{timeout:20000});const tp0=await p.evaluate(()=>SN.B.u.filter(u=>u.team).map(u=>u.tp|0).join());await W(1200);console.log('live',tp0,'->',await p.evaluate(()=>SN.B&&SN.B.u.filter(u=>u.team).map(u=>u.tp|0).join()));
await p.setViewportSize({width:844,height:390});await W(500);await p.screenshot({path:SH+'l0.png'});
await p.evaluate(()=>{SN.G.speed=8;SN.B.u.forEach(u=>{if(u.team)u.hp=1;});SN.B.auto=true;SN.BT.bot.cmd({t:'auto'});});
for(let i=0;i<40;i++){await W(700);const s=await p.evaluate(()=>({b:!!SN.B,w:SN.B&&SN.B.over,n:SN.layers.length,h:SN.layers[SN.layers.length-1].hits.length}));if(s.w==='win'&&s.h===1&&s.n>2){await p.screenshot({path:SH+'l1.png'});await hitAt(0);await W(2500);break;}}
console.log('back on map',await p.evaluate(()=>SN.B?'no':SN.layers[SN.layers.length-1].hits.length+' hits, fade '+SN.post.fade));await p.screenshot({path:SH+'l2.png'});
await p.evaluate(()=>{localStorage.setItem('sn2_save',JSON.stringify({ch:9,gold:777,it:{mint:1,band:1,tonic:0,stone:0},p:SN.S.p}));});await p.reload();await p.waitForFunction('window.READY');await W(1500);await hitAt(0);await W(3500);console.log('continue ch',await p.evaluate(()=>SN.S.ch+' '+SN.S.gold));await p.screenshot({path:SH+'l3.png'});
await p.evaluate(()=>{window.BOT=1;window.FAST=6;SN.opt.fast=true;SN.layers[SN.layers.length-1].hits[6].fn();});for(let i=0;i<120;i++){await W(1000);if(await p.evaluate(()=>SN.S.ch>=11&&SN.layers[SN.layers.length-1].hits.length>=3)){console.log('ended back at title');break;}}
console.log('errs',errs.length);await b.close();
