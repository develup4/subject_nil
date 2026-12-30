// real-input check plus a look through every scene
import {open,SH,fs} from './h.mjs';const{b,p,errs}=await open(844,390,{touch:true});const W=t=>p.waitForTimeout(t);await W(1500);
const tap=(x,y)=>p.touchscreen.tap(x,y);const k=844/780;let n=0;const s=async()=>p.screenshot({path:SH+'w'+(n++).toString().padStart(2,'0')+'.jpg',type:'jpeg',quality:70});
await tap(422,Math.round((360*.58)*1.083));await W(500);
globalThis.c=0;const t0=Date.now();let seen=new Set();while(Date.now()-t0<330000&&errs.length<3){const st=await p.evaluate(()=>{const B=SN.B;const q=SN.BT.bot.sel;return{b:B?B.title+B.wave:'',r:!!(q&&q.r),n:SN.layers.length,ch:SN.S.ch,f:SN.post.fade,p:SN.G.actors.size};});if(st.ch>=+(process.argv[2]||4))break;
 if(st.b){if(!seen.has(st.b)){seen.add(st.b);if(st.r){await s();}else seen.delete(st.b);}
  if(st.r){// attack through real taps
   const r=await p.evaluate(()=>{const q=SN.BT.bot.sel,m=SN;const L=m.layers[m.layers.length-1];if(q.fc){const h=L.hits.find(h=>h.w===68&&h.h===34);return h?[h.x+20,h.y+15]:null;}const P=q.u.a;const t=[...q.hit.keys()][0];if(!t){const h=L.hits.find(h=>h.w===60);if(h)return[h.x+20,h.y+12];const e=L.hits.length;return[5,200];}const o=document;return['c',t.cx,t.cz];});
   if(r&&r[0]==='c'){const xy=await p.evaluate(([x,z])=>{const a=SN.cell(x,z),q=SN.project(a[0],.3,a[1]);return[q.x,q.y];},[r[1],r[2]]);await tap(xy[0]*k,xy[1]*k);}else if(r)await tap(r[0]*k,r[1]*k);await W(250);}
  else{const h=await p.evaluate(()=>{const L=SN.layers[SN.layers.length-1];return L.modal&&L.hits.length===1?[L.hits[0].x+10,L.hits[0].y+10]:null;});if(h)await tap(h[0]*k,h[1]*k);await W(400);}continue;}
 const h=await p.evaluate(()=>{const L=SN.layers[SN.layers.length-1];return L.nav&&L.hits.length?[L.hits[L.hits.length>8?6:0].x+20,L.hits[L.hits.length>8?6:0].y+12]:null;});if(h){await s();await tap(h[0]*k,h[1]*k);await W(900);continue;}
 if(++globalThis.c%9===0)await s();await tap(500,300);await W(420);}
console.log('done',n,errs.length,await p.evaluate(()=>SN.S.ch),(Date.now()-t0)/1000|0);await b.close();
