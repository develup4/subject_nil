// How one shot becomes the next. A black fade is kept for the end of a chapter; everything else is a cut made out of the last picture:
// dissolve - the old shot melts into the new one. clash - the old shot is cut in two and slides apart, and the fight is already behind it
import {G,post,to,render,renderer} from './engine.js';
import {sfx} from './audio.js';
let box=null,kind='';
const still=()=>{render();const s=renderer.domElement,k=Math.min(1,1280/Math.max(s.width,s.height)),c=document.createElement('canvas');c.width=Math.max(1,s.width*k|0);c.height=Math.max(1,s.height*k|0);c.getContext('2d').drawImage(s,0,0,c.width,c.height);return c;};
export const shown=()=>!!box;
export function drop(){if(box){box.remove();box=null;}}
export function freeze(k='dissolve'){drop();if(G.skip||post.fade>.5)return false;kind=k;box=document.createElement('div');box.className='cutaway '+k;const c=still();box.append(c);
  if(k==='clash'){const d=document.createElement('canvas');d.width=c.width;d.height=c.height;d.getContext('2d').drawImage(c,0,0);box.append(d,document.createElement('i'));sfx('cutin');}
  document.getElementById('ui').before(box);return true;}
// the new picture is ready: let the old one go
export function lift(t=.6){if(!box)return Promise.resolve();const b=box,ms=G.skip?0:t*1000;box=null;if(!ms){b.remove();return Promise.resolve();}const o={duration:ms,fill:'forwards',easing:'cubic-bezier(.45,0,.2,1)'};let a;
  if(kind==='clash'){const[p,q]=b.querySelectorAll('canvas'),l=b.querySelector('i');l.animate([{transform:'rotate(-24deg) scaleX(0)',opacity:1},{transform:'rotate(-24deg) scaleX(1)',opacity:1,offset:.3},{transform:'rotate(-24deg) scaleX(1)',opacity:0}],o);const m={...o,easing:'cubic-bezier(.7,0,.3,1)',delay:ms*.22,duration:ms*.78};p.animate([{transform:'none'},{transform:'translate(-34%,-70%)',opacity:.9}],m);a=q.animate([{transform:'none'},{transform:'translate(34%,70%)',opacity:.9}],m);}
  else a=b.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.045)'}],o);
  return a.finished.catch(()=>0).then(()=>b.remove());}

// the picture itself breaks: cut into shards along random lines, thrown apart, with the real scene behind
export function shatter(ms=760){if(G.skip||post.fade>.5)return;const c=still(),v=document.createElement('canvas'),W=v.width=c.width,H=v.height=c.height;const wrap=document.createElement('div');wrap.className='cutaway';wrap.append(v);document.getElementById('ui').before(wrap);
  let P=[[[0,0],[W,0],[W,H],[0,H]]];for(let i=0;i<7;i++){const a=i*.55+Math.random()*.5,nx=Math.cos(a),ny=Math.sin(a),d=nx*(W*(.5+(Math.random()-.5)*.34))+ny*(H*(.5+(Math.random()-.5)*.34)),N=[];for(const p of P){const A=[],B=[];for(let j=0;j<p.length;j++){const q=p[j],r=p[(j+1)%p.length],s=q[0]*nx+q[1]*ny-d,t=r[0]*nx+r[1]*ny-d;(s>=0?A:B).push(q);if(s*t<0){const k=s/(s-t),m=[q[0]+(r[0]-q[0])*k,q[1]+(r[1]-q[1])*k];A.push(m);B.push(m);}}if(A.length>2)N.push(A);if(B.length>2)N.push(B);}P=N;}
  const S=P.map(p=>{const x=p.reduce((a,q)=>a+q[0],0)/p.length,y=p.reduce((a,q)=>a+q[1],0)/p.length,dx=x-W/2,dy=y-H/2,l=Math.hypot(dx,dy)||1;return{p,x,y,vx:dx/l*(.5+Math.random())*W*.5,vy:dy/l*(.4+Math.random())*H*.5+H*.12,r:(Math.random()-.5)*2.4,d:Math.random()*.12};}),g=v.getContext('2d'),t0=performance.now();
  const f=()=>{const t=(performance.now()-t0)/ms;if(t>=1){wrap.remove();return;}g.clearRect(0,0,W,H);for(const s of S){const k=Math.max(0,(t-.10-s.d)/(.9-s.d)),e=k*k*(1.6-.6*k);g.save();g.globalAlpha=Math.max(0,1-k*1.1);g.translate(s.x+s.vx*e,s.y+s.vy*e);g.rotate(s.r*e);g.scale(1-.35*e,1-.35*e);g.translate(-s.x,-s.y);g.beginPath();s.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.save();g.clip();g.drawImage(c,0,0);g.restore();g.lineWidth=Math.max(1.5,W/520);g.strokeStyle='rgba(235,245,255,.95)';g.stroke();g.restore();}requestAnimationFrame(f);};f();}
