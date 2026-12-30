// hands-on controls: key + mouse, then touch drags
import {open} from './h.mjs';
const boot=async(p,c)=>{await p.go();await p.evaluate(c=>{Object.assign(SN.opt,{fast:true,qs:1,auto:false,help:false});SN.play(c)},c);for(let i=0;i<500;i++){await p.evaluate(async()=>{const c=document.querySelector('#choice');if(c.classList.contains('v'))c.children[0].click();if(!SN.B)document.querySelector('#skip').click();await STEP(4)});await p.waitForTimeout(3);if(await p.evaluate(()=>SN.B&&!SN.B.busy))break;}await p.st(20,1/60);await p.evaluate(()=>{for(const u of SN.B.u){if(!u.team){u.hp=u.max=9999;}else{u.hp=u.max=9999;u.tp=-1e9;}}SN.B.u.filter(u=>!u.team).forEach(u=>u.tp=1000);SN.B.u.filter(u=>!u.team).forEach(u=>u.mp=u.mmp);});};
const cxy=(p,x,z,h=0)=>p.evaluate(([x,z,h])=>{SN.draw();const c=SN.cell(x,z),q=SN.project(c[0],h,c[1]);return[q.x,q.y];},[x,z,h]);
const un=(p,i)=>p.evaluate(i=>{SN.draw();const u=SN.B.u[i],q=SN.project(u.x,.9*u.a.scale,u.z);return[q.x,q.y];},i);
const st=p=>p.evaluate(()=>{const B=SN.B;return JSON.stringify({sel:B.sel.name,aim:B.aim,chain:B.chain,cmd:B.st.cmd,use:B.st.use,al:B.u.filter(u=>!u.team).map(u=>[u.name,u.cx,u.cz,Math.round(u.tp),u.order?u.order.name:0,u.q?u.q[0]:0])});});
const ch=+process.argv[2]||16;
{const{b,p}=await open({w:1280,h:620});await boot(p,ch);console.log('start',await st(p));await p.shot('m_pc0');
await p.keyboard.press('Tab');console.log('Tab',await st(p));await p.keyboard.press('KeyQ');await p.keyboard.press('KeyE');console.log('E',await st(p));
const nA=await p.evaluate(()=>SN.B.u.filter(u=>!u.team).length);const e=await un(p,nA);
await p.keyboard.press('KeyQ');await p.mouse.move(...e);await p.keyboard.down('Digit1');await p.st(3,1/60);await p.shot('m_pc1');console.log('hold1',await st(p));await p.keyboard.up('Digit1');await p.st(4,1/60);console.log('up1',await st(p));
await p.keyboard.press('KeyW');await p.mouse.click(...e,{button:'right'});await p.st(4,1/60);console.log('W rclick foe',await st(p));
await p.keyboard.press('KeyE');const c=await p.evaluate(()=>{const u=SN.B.sel;return[u.cx,u.cz+1];});await p.mouse.click(...await cxy(p,...c));await p.st(30,1/60);console.log('E lclick ground',c,await st(p));
await p.keyboard.press('Space');await p.st(4,1/60);await p.shot('m_pc2');console.log('space',await st(p),'errs',p.errs);await b.close();}
for(const[w,h,n]of[[844,390,'l'],[390,844,'p']]){const{b,p}=await open({w,h,t:true});await boot(p,ch);await p.shot('m_'+n+'0');
const T=await p.context().newCDPSession(p);const t=(ty,x,y)=>T.send('Input.dispatchTouchEvent',{type:ty,touchPoints:ty==='touchEnd'?[]:[{x,y}]});const drag=async(a,z,sh)=>{await t('touchStart',...a);for(let i=1;i<=6;i++)await t('touchMove',a[0]+(z[0]-a[0])*i/6,a[1]+(z[1]-a[1])*i/6);if(sh){await p.st(2,1/60);await p.shot(sh);}await t('touchEnd');await p.st(4,1/60);};
const nA=await p.evaluate(()=>SN.B.u.filter(u=>!u.team).length);
const c=await p.evaluate(()=>{const u=SN.B.u[1];return[u.cx-1,u.cz];});await drag(await un(p,1),await cxy(p,...c),'m_'+n+'1');console.log(n,'drag ally->tile',c,await st(p));
const r=s=>p.evaluate(s=>{const r=document.querySelectorAll(s[0])[s[1]].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];},s);
await drag(await r(['.pc',0]),await un(p,nA));console.log(n,'drag card->foe',await st(p));
await drag(await r(['.cb.c-sk',0]),await un(p,nA),'m_'+n+'2');console.log(n,'drag skill->foe',await st(p));
await p.st(60,1/60);await p.evaluate(()=>SN.B.u.filter(u=>!u.team).forEach(u=>u.tp=1000));const q=await r(['.pc',1]);await t('touchStart',...q);await t('touchEnd');const s=await r(['.cb.sk',1]);await t('touchStart',...s);await t('touchEnd');await p.st(4,1/60);console.log(n,'tap card, tap skill',await st(p),'errs',p.errs);await p.evaluate(()=>{SN.B.u[1].warn=1;SN.B.chain=5;});await p.shot('m_'+n+'3');await b.close();}
