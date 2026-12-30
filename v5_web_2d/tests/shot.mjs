import {open,SH} from './h.mjs';
for(const[n,w,h]of[['l',844,390],['p',390,844]]){const{b,p}=await open(w,h);const s=k=>p.screenshot({path:SH+n+k+'.png'});const W=t=>p.waitForTimeout(t);await W(2500);await s(0);
 await p.evaluate(()=>{SN.S.join('claude');SN.S.join('park');SN.S.join('mael');SN.play(1,1);while(SN.layers.length>1)SN.layers.pop();});await W(6500);await s(1);await p.mouse.click(w/2,h-40);await W(200);await p.mouse.click(w/2,h-40);await W(1800);await s(2);
 await b.close();}
