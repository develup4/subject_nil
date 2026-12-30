import {open,SH} from './h.mjs';const[w=844,h=390,n='l']=process.argv.slice(2);const{b,p}=await open(+w,+h);const s=k=>p.screenshot({path:SH+n+k+'.png'});const W=t=>p.waitForTimeout(t);await W(600);
await p.evaluate(()=>{for(const k of['claude','park','mael'])SN.S.join(k,6);SN.S.p.syu.lv=6;SN.S.p.syu.ep=500;SN.S.gold=1500;SN.S.p.syu.ab.spin=2;SN.layers.length=1;SN.worldmap(6);});await W(2500);await s(0);
await p.evaluate(()=>{SN.party();});await W(900);await s(1);await p.evaluate(()=>{SN.layers.pop();});
const press=async t=>{await p.evaluate(t=>{const L=SN.layers[SN.layers.length-1];L.hits[t].fn();},t);};
await press(8);await W(900);await s(2);await p.evaluate(()=>{SN.layers.pop();});await press(9);await W(500);await s(3);await p.evaluate(()=>{SN.layers.pop();});await press(11);await W(500);await s(4);
await p.evaluate(()=>{SN.layers.length=1;SN.G.updaters;localStorage.setItem('sn2_open','6');localStorage.setItem('sn2_save',JSON.stringify({ch:5}));SN.title();});await W(2500);await s(5);
await p.evaluate(()=>{const L=SN.layers[SN.layers.length-1];L.hits[2].fn();});await W(500);await s(6);
await p.evaluate(()=>{SN.layers.length=1;SN.UI.card('펜던트','1화');});await W(2200);await s(7);await b.close();
