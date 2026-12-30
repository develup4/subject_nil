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
